# model/train.py
"""
Entrenamiento QLoRA (4‑bit) del modelo base para generar acciones JSON.
Este script está pensado para ejecutarse en Google Colab con GPU T4, pero funciona
también en CPU (aunque será mucho más lento).
"""

import os
import yaml
from pathlib import Path

import torch
from transformers import AutoTokenizer, AutoModelForCausalLM, BitsAndBytesConfig, TrainingArguments
from datasets import load_dataset
from peft import LoraConfig, get_peft_model, prepare_model_for_kbit_training
from trl import SFTTrainer


def main():
    # ------------------------------------------------------------------
    # 1️⃣ Cargar configuración (config.yaml)
    # ------------------------------------------------------------------
    cfg_path = Path(__file__).with_name("config.yaml")
    cfg = yaml.safe_load(cfg_path.read_text())
    model_name = cfg["model_name"]
    lora_cfg = cfg["lora"]
    train_cfg = cfg["training"]

    # ------------------------------------------------------------------
    # 2️⃣ Tokenizer y modelo base (cuantización 4‑bit)
    # ------------------------------------------------------------------
    bnb_cfg = BitsAndBytesConfig(
        load_in_4bit=True,
        bnb_4bit_compute_dtype=torch.float16 if train_cfg.get("fp16", True) else torch.bfloat16,
        bnb_4bit_quant_type=train_cfg.get("quantization", "nf4"),
        bnb_4bit_use_double_quant=train_cfg.get("double_quant", True),
    )

    tokenizer = AutoTokenizer.from_pretrained(model_name, use_fast=True)
    # algunos modelos no tienen token de pad → usamos eos como pad
    tokenizer.pad_token = tokenizer.eos_token

    model = AutoModelForCausalLM.from_pretrained(
        model_name,
        device_map="auto",
        torch_dtype=torch.float16,
        quantization_config=bnb_cfg,
    )

    # Preparar modelo para entrenamiento k‑bit (gradient checkpointing, etc.)
    model = prepare_model_for_kbit_training(model, use_gradient_checkpointing=True)

    # ------------------------------------------------------------------
    # 3️⃣ Configuración de LoRA (target_modules se deja a None → autoselect)
    # ------------------------------------------------------------------
    peft_cfg = LoraConfig(
        r=lora_cfg["r"],
        lora_alpha=lora_cfg["alpha"],
        lora_dropout=lora_cfg["dropout"],
        bias="none",
        task_type="CAUSAL_LM",
    )
    model = get_peft_model(model, peft_cfg)

    # ------------------------------------------------------------------
    # 4️⃣ Cargar datasets (JSONL → huggingface Dataset)
    # ------------------------------------------------------------------
    data_dir = Path(__file__).parent / "data" / "processed"
    data_files = {
        "train": str(data_dir / "train.jsonl"),
        "validation": str(data_dir / "validation.jsonl"),
    }
    raw_datasets = load_dataset("json", data_files=data_files, field="messages")

    # Función de formateo: concatenar los mensajes con el chat template del tokenizer
    system_prompt = "Eres un agente de automatización web basado en DOM. Genera una única acción JSON válida."
    def format_chat(example):
        chat = [{"role": m["role"], "content": m["content"]} for m in example["messages"]]
        return tokenizer.apply_chat_template(chat, tokenize=False, add_generation_prompt=False)

    tokenized_datasets = raw_datasets.map(
        lambda x: {"text": format_chat(x)},
        remove_columns=raw_datasets["train"].column_names,
    )

    def tokenize_fn(example):
        tokenized = tokenizer(
            example["text"],
            truncation=True,
            max_length=train_cfg.get("max_seq_length", 2048),
            padding="max_length",
        )
        tokenized["labels"] = tokenized["input_ids"].copy()
        return tokenized

    tokenized_datasets = tokenized_datasets.map(tokenize_fn, batched=False)

    # ------------------------------------------------------------------
    # 5️⃣ Argumentos de entrenamiento (TRL SFTTrainer)
    # ------------------------------------------------------------------
    output_dir = Path(train_cfg.get("output_dir", "./outputs"))
    training_args = TrainingArguments(
        output_dir=str(output_dir),
        per_device_train_batch_size=train_cfg.get("per_device_batch_size", 1),
        gradient_accumulation_steps=train_cfg.get("gradient_accumulation_steps", 16),
        learning_rate=float(train_cfg.get("learning_rate", 1e-4)),
        num_train_epochs=train_cfg.get("epochs", 2),
        fp16=train_cfg.get("fp16", True),
        bf16=train_cfg.get("bf16", False),
        logging_steps=train_cfg.get("logging_steps", 10),
        eval_steps=train_cfg.get("eval_steps", 100),
        save_steps=train_cfg.get("save_steps", 200),
        evaluation_strategy="steps",
        save_total_limit=2,
        gradient_checkpointing=train_cfg.get("gradient_checkpointing", True),
        report_to="none",
    )

    # ------------------------------------------------------------------
    # 6️⃣ Trainer
    # ------------------------------------------------------------------
    trainer = SFTTrainer(
        model=model,
        tokenizer=tokenizer,
        args=training_args,
        train_dataset=tokenized_datasets["train"],
        eval_dataset=tokenized_datasets["validation"],
        dataset_text_field="text",
        max_seq_length=train_cfg.get("max_seq_length", 2048),
        packing=False,
        peft_config=peft_cfg,
    )

    trainer.train()
    # Guardar adaptador LoRA por separado
    final_adapter_path = output_dir / "final_adapter"
    trainer.model.save_pretrained(final_adapter_path)
    print(f"✅ Entrenamiento completado. Adaptador guardado en {final_adapter_path}")


if __name__ == "__main__":
    main()
