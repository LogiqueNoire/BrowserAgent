"""QLoRA training entry point for Google Colab GPU runtimes."""

import inspect
import gc
import os
from datetime import datetime
from pathlib import Path

import torch
import yaml
from datasets import load_dataset
from peft import LoraConfig, prepare_model_for_kbit_training
from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig
from trl import SFTConfig, SFTTrainer
from prompt_format import compact_messages


def count_logical_parameters(model: torch.nn.Module) -> int:
    """Count original model parameters, including packed 4-bit linear weights."""
    packed_parameter_ids = set()
    total = 0
    for module in model.modules():
        if module.__class__.__name__ == "Linear4bit":
            total += module.in_features * module.out_features
            packed_parameter_ids.add(id(module.weight))
            if module.bias is not None:
                total += module.bias.numel()
                packed_parameter_ids.add(id(module.bias))

    seen = set(packed_parameter_ids)
    for parameter in model.parameters():
        if id(parameter) not in seen:
            total += parameter.numel()
            seen.add(id(parameter))
    return total


def main() -> None:
    config_path = Path(__file__).with_name("config.yaml")
    config = yaml.safe_load(config_path.read_text(encoding="utf-8"))
    model_name = config["model_name"]
    lora_config = config["lora"]
    train_config = config["training"]
    max_seq_length = train_config.get("max_seq_length", 1024)

    if not torch.cuda.is_available():
        raise RuntimeError(
            "Colab no detecta una GPU. Ve a Entorno de ejecución > "
            "Cambiar tipo de entorno de ejecución y selecciona GPU."
        )

    bnb_config = BitsAndBytesConfig(
        load_in_4bit=True,
        bnb_4bit_compute_dtype=(torch.float16 if train_config.get("fp16", True) else torch.bfloat16),
        bnb_4bit_quant_type=train_config.get("quantization", "nf4"),
        bnb_4bit_use_double_quant=train_config.get("double_quant", True),
    )

    tokenizer = AutoTokenizer.from_pretrained(model_name, use_fast=True)
    if tokenizer.pad_token is None:
        tokenizer.pad_token = tokenizer.eos_token

    # Colab notebooks can retain allocations from a previous failed run.
    gc.collect()
    torch.cuda.empty_cache()
    model = AutoModelForCausalLM.from_pretrained(
        model_name,
        device_map="auto",
        torch_dtype=torch.float16,
        quantization_config=bnb_config,
        low_cpu_mem_usage=True,
    )
    model_parameter_count = count_logical_parameters(model)
    print(
        f"Parámetros reales del modelo base: {model_parameter_count:,} "
        f"({model_parameter_count / 1e9:.3f} mil millones)."
    )

    quantized_layers = sum(
        module.__class__.__name__ == "Linear4bit" for module in model.modules()
    )
    if not getattr(model, "is_loaded_in_4bit", False) or quantized_layers == 0:
        raise RuntimeError(
            "El modelo no quedó cargado en 4 bits. Revisa que bitsandbytes esté "
            "instalado para CUDA y reinicia el entorno de Colab antes de reintentar."
        )

    torch.cuda.empty_cache()
    free_bytes, total_bytes = torch.cuda.mem_get_info()
    free_gib = free_bytes / (1024**3)
    total_gib = total_bytes / (1024**3)
    footprint_gib = model.get_memory_footprint() / (1024**3)
    print(
        f"Modelo cuantizado: {quantized_layers} capas Linear4bit; "
        f"huella {footprint_gib:.2f} GiB; GPU libre {free_gib:.2f}/{total_gib:.2f} GiB."
    )
    if free_gib < train_config.get("minimum_free_gpu_gib", 4.0):
        raise RuntimeError(
            f"Quedan {free_gib:.2f} GiB libres antes de preparar QLoRA; se necesitan "
            "al menos 4 GiB para preparar y entrenar este modelo. En Colab, reinicia "
            "el entorno de ejecución, ejecuta solo la celda de entrenamiento y confirma "
            "que no haya otro modelo cargado en la GPU. Si persiste, usa una GPU con "
            "más memoria o un modelo base más pequeño."
        )

    model = prepare_model_for_kbit_training(
        model,
        use_gradient_checkpointing=train_config.get("gradient_checkpointing", True),
    )

    script_dir = Path(__file__).parent
    data_dir = script_dir / "dataset"
    # Colab users may upload the four required files directly into /content.
    if not (data_dir / "train.jsonl").is_file():
        data_dir = script_dir
    data_files = {
        "train": str(data_dir / "train.jsonl"),
        "validation": str(data_dir / "validation.jsonl"),
    }
    missing_files = [path for path in data_files.values() if not Path(path).is_file()]
    if missing_files:
        raise FileNotFoundError(
            "Faltan archivos del dataset: " + ", ".join(missing_files)
        )
    datasets = load_dataset("json", data_files=data_files)

    def format_chat(example: dict) -> dict[str, str]:
        messages = compact_messages([
            {"role": message["role"], "content": message["content"]}
            for message in example["messages"]
        ])
        return {
            "text": tokenizer.apply_chat_template(
                messages,
                tokenize=False,
                add_generation_prompt=False,
            )
        }

    formatted_datasets = datasets.map(
        format_chat,
        remove_columns=datasets["train"].column_names,
    )

    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    drive_root = os.getenv("DRIVE_ROOT")
    output_root = Path(drive_root) if drive_root else Path(train_config.get("output_dir", "./outputs"))
    output_dir = output_root / timestamp
    output_dir.mkdir(parents=True, exist_ok=True)

    sft_parameters = inspect.signature(SFTConfig.__init__).parameters
    training_args = {
        "output_dir": str(output_dir),
        "per_device_train_batch_size": train_config.get("per_device_batch_size", 1),
        "gradient_accumulation_steps": train_config.get("gradient_accumulation_steps", 16),
        "learning_rate": float(train_config.get("learning_rate", 1e-4)),
        "num_train_epochs": train_config.get("epochs", 2),
        "fp16": train_config.get("fp16", True),
        "bf16": train_config.get("bf16", False),
        "gradient_checkpointing": train_config.get("gradient_checkpointing", True),
        "logging_steps": train_config.get("logging_steps", 10),
        "eval_steps": train_config.get("eval_steps", 100),
        "save_steps": train_config.get("save_steps", 200),
        "save_strategy": "steps",
        "save_total_limit": 5,
        "report_to": "none",
        "packing": False,
        "dataset_text_field": "text",
    }
    if "eval_strategy" in sft_parameters:
        training_args["eval_strategy"] = "steps"
    else:
        training_args["evaluation_strategy"] = "steps"
    if "optim" in sft_parameters:
        training_args["optim"] = train_config.get("optimizer", "paged_adamw_8bit")
    if "max_length" in sft_parameters:
        training_args["max_length"] = max_seq_length
    elif "max_seq_length" in sft_parameters:
        training_args["max_seq_length"] = max_seq_length
    else:
        raise RuntimeError("La versión instalada de TRL no admite max_length ni max_seq_length en SFTConfig.")

    peft_config = LoraConfig(
        r=lora_config["r"],
        lora_alpha=lora_config["alpha"],
        lora_dropout=lora_config["dropout"],
        bias="none",
        task_type="CAUSAL_LM",
    )
    trainer_args = {
        "model": model,
        "args": SFTConfig(**training_args),
        "train_dataset": formatted_datasets["train"],
        "eval_dataset": formatted_datasets["validation"],
        "peft_config": peft_config,
    }
    trainer_parameters = inspect.signature(SFTTrainer.__init__).parameters
    if "processing_class" in trainer_parameters:
        trainer_args["processing_class"] = tokenizer
    elif "tokenizer" in trainer_parameters:
        trainer_args["tokenizer"] = tokenizer

    trainer = SFTTrainer(**trainer_args)
    trainable_parameters = sum(
        parameter.numel() for parameter in trainer.model.parameters() if parameter.requires_grad
    )
    print(f"Parámetros entrenables de LoRA: {trainable_parameters:,} ({trainable_parameters / 1e6:.2f} millones)")

    # Some PEFT/model revisions initialize LoRA weights in bf16 even when
    # Trainer uses fp16 on a T4. GradScaler cannot unscale bf16 gradients on
    # CUDA there, so keep only the small trainable adapters in fp32.
    cast_adapter_count = 0
    for parameter in trainer.model.parameters():
        if parameter.requires_grad and parameter.dtype in (torch.float16, torch.bfloat16):
            parameter.data = parameter.data.to(torch.float32)
            cast_adapter_count += 1
    print(f"Parámetros LoRA de baja precisión convertidos a float32: {cast_adapter_count}")

    trainer.train()

    adapter_dir = output_dir / "final_adapter"
    trainer.model.save_pretrained(adapter_dir)
    tokenizer.save_pretrained(adapter_dir)
    print(f"Entrenamiento completado. Adaptador guardado en: {adapter_dir}")


if __name__ == "__main__":
    main()
