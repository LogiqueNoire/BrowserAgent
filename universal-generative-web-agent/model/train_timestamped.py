# model/train_timestamped.py
"""
Entrenamiento QLoRA (4-bit) con trl >= 0.9 (SFTConfig) y transformers >= 4.40.
Checkpoints guardados en model/runs/<timestamp>/.
"""

import yaml
from pathlib import Path
from datetime import datetime
import inspect

import torch
from transformers import AutoTokenizer, AutoModelForCausalLM, BitsAndBytesConfig
from datasets import load_dataset
from peft import LoraConfig, prepare_model_for_kbit_training
from trl import SFTTrainer, SFTConfig
from prompt_format import compact_messages


def main():
    # ------------------------------------------------------------------
    # 1️⃣  Configuración
    # ------------------------------------------------------------------
    cfg_path  = Path(__file__).with_name("config.yaml")
    cfg       = yaml.safe_load(cfg_path.read_text())
    model_name = cfg["model_name"]
    lora_cfg   = cfg["lora"]
    train_cfg  = cfg["training"]
    max_seq    = train_cfg.get("max_seq_length", 2048)

    # QLoRA 4-bit needs a CUDA-enabled PyTorch build and a compatible GPU.
    if not torch.cuda.is_available():
        raise RuntimeError(
            "No se detectó CUDA. Este entrenamiento QLoRA requiere PyTorch con CUDA. "
            "Comprueba torch.cuda.is_available() e instala el wheel CUDA de PyTorch; "
            "en CPU, bitsandbytes/QLoRA no es una configuración viable."
        )

    # ------------------------------------------------------------------
    # 2️⃣  Tokenizer y modelo 4-bit
    # ------------------------------------------------------------------
    bnb_cfg = BitsAndBytesConfig(
        load_in_4bit=True,
        bnb_4bit_compute_dtype=torch.float16 if train_cfg.get("fp16", True) else torch.bfloat16,
        bnb_4bit_quant_type=train_cfg.get("quantization", "nf4"),
        bnb_4bit_use_double_quant=train_cfg.get("double_quant", True),
    )

    tokenizer = AutoTokenizer.from_pretrained(model_name, use_fast=True)
    tokenizer.pad_token = tokenizer.eos_token

    model = AutoModelForCausalLM.from_pretrained(
        model_name,
        device_map="auto",
        dtype=torch.float16,
        quantization_config=bnb_cfg,
        use_kernels=False,
    )
    model = prepare_model_for_kbit_training(model, use_gradient_checkpointing=True)

    # ------------------------------------------------------------------
    # 3️⃣  LoRA config  (SFTTrainer aplica PEFT internamente)
    # ------------------------------------------------------------------
    peft_cfg = LoraConfig(
        r=lora_cfg["r"],
        lora_alpha=lora_cfg["alpha"],
        lora_dropout=lora_cfg["dropout"],
        bias="none",
        task_type="CAUSAL_LM",
    )

    # ------------------------------------------------------------------
    # 4️⃣  Dataset
    # ------------------------------------------------------------------
    # Train and evaluate on the curated splits used by the Colab workflow.
    # data/processed is only a tiny smoke-test fixture and must not be used for
    # a real training run.
    data_dir   = Path(__file__).parent / "dataset"
    data_files = {
        "train":      str(data_dir / "train.jsonl"),
        "validation": str(data_dir / "validation.jsonl"),
    }
    raw_datasets = load_dataset("json", data_files=data_files)

    def format_chat(example):
        chat = compact_messages([{"role": m["role"], "content": m["content"]} for m in example["messages"]])
        prompt = tokenizer.apply_chat_template(chat[:-1], tokenize=False, add_generation_prompt=True)
        completion = chat[-1]["content"] + tokenizer.eos_token
        return {"prompt": prompt, "completion": completion}

    formatted = raw_datasets.map(
        format_chat,
        remove_columns=raw_datasets["train"].column_names,
    )

    # ------------------------------------------------------------------
    # 5️⃣  SFTConfig  (combina TrainingArguments + parámetros SFT)
    # ------------------------------------------------------------------
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    output_dir = Path(train_cfg.get("output_dir", "./outputs")) / timestamp
    output_dir.mkdir(parents=True, exist_ok=True)

    # TRL cambió el nombre de este parámetro: versiones antiguas usan
    # max_seq_length y las recientes usan max_length.
    sft_parameters = inspect.signature(SFTConfig.__init__).parameters
    sft_args_kwargs = dict(
        # --- directorio de salida ---
        output_dir=str(output_dir),
        # --- hiperparámetros de entrenamiento ---
        per_device_train_batch_size=train_cfg.get("per_device_batch_size", 1),
        gradient_accumulation_steps=train_cfg.get("gradient_accumulation_steps", 16),
        # YAML 1.1 may parse scientific notation like 1e-4 as a string.
        learning_rate=float(train_cfg.get("learning_rate", 1e-4)),
        num_train_epochs=train_cfg.get("epochs", 2),
        fp16=train_cfg.get("fp16", True),
        bf16=train_cfg.get("bf16", False),
        # --- logging / eval / save ---
        logging_steps=train_cfg.get("logging_steps", 10),
        eval_steps=train_cfg.get("eval_steps", 100),
        save_steps=train_cfg.get("save_steps", 200),
        eval_strategy="epoch",
        save_strategy="epoch",
        save_total_limit=5,
        report_to="none",
        packing=False,
        completion_only_loss=True,
    )
    if "max_length" in sft_parameters:
        sft_args_kwargs["max_length"] = max_seq
    elif "max_seq_length" in sft_parameters:
        sft_args_kwargs["max_seq_length"] = max_seq
    else:
        raise RuntimeError(
            "La versión instalada de TRL no admite max_length ni max_seq_length "
            "en SFTConfig. Actualiza TRL con: pip install -U trl"
        )
    sft_args = SFTConfig(**sft_args_kwargs)

    # ------------------------------------------------------------------
    # 6️⃣  Trainer
    # ------------------------------------------------------------------
    trainer_kwargs = dict(
        model=model,
        args=sft_args,
        train_dataset=formatted["train"],
        eval_dataset=formatted["validation"],
        peft_config=peft_cfg,
    )
    trainer_parameters = inspect.signature(SFTTrainer.__init__).parameters
    if "processing_class" in trainer_parameters:
        trainer_kwargs["processing_class"] = tokenizer
    elif "tokenizer" in trainer_parameters:
        trainer_kwargs["tokenizer"] = tokenizer
    trainer = SFTTrainer(**trainer_kwargs)

    # Keep LoRA weights and their gradients in FP32. This avoids a Windows
    # GradScaler failure when PEFT inherits BF16 dtypes from the base model.
    for parameter in trainer.model.parameters():
        if parameter.requires_grad and parameter.dtype != torch.float32:
            parameter.data = parameter.data.float()

    trainer.train()

    # Guardar adaptador LoRA final
    final_path = output_dir / "final_adapter"
    trainer.model.save_pretrained(final_path)
    tokenizer.save_pretrained(final_path)
    print(f"\nEntrenamiento completado. Adaptador guardado en: {final_path}")


if __name__ == "__main__":
    main()
