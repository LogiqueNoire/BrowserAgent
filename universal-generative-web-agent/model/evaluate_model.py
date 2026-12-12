"""Evaluate action format and semantic coherence on the untouched test split."""

from __future__ import annotations

import json
import argparse
import re
import unicodedata
from pathlib import Path

import torch
import yaml
from peft import PeftModel, PeftConfig
from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig

from prompt_format import DOM_MARKER, compact_messages

ROOT = Path(__file__).resolve().parent
CONFIG = yaml.safe_load((ROOT / "config.yaml").read_text(encoding="utf-8"))
ACTION_TYPES = {"click", "input", "select", "submit", "scroll"}


def extract_json(text: str):
    match = re.search(r"\{.*\}", text, re.DOTALL)
    if not match:
        return None
    try:
        return json.loads(match.group(0))
    except json.JSONDecodeError:
        return None


def normalize_text(value: str) -> str:
    decomposed = unicodedata.normalize("NFD", value.lower())
    return "".join(char for char in decomposed if unicodedata.category(char) != "Mn")


def get_dom(content: str) -> dict:
    marker = DOM_MARKER.search(content)
    if not marker:
        return {"elements": []}
    try:
        value, _ = json.JSONDecoder().raw_decode(content, marker.end())
        return value if isinstance(value, dict) else {"elements": []}
    except json.JSONDecodeError:
        return {"elements": []}


def resolve_predicted_element(action: dict, elements: list[dict]) -> dict | None:
    target = action.get("target")
    if isinstance(target, str) and target.startswith("e"):
        found = next((element for element in elements if element.get("id") == target), None)
        if found:
            return found
    descriptor = action.get("targetDescriptor") or action.get("target_descriptor") or {}
    if not isinstance(descriptor, dict):
        return None
    tag = str(descriptor.get("tag", "")).lower()
    labels = [descriptor.get(key) for key in ("accessibleName", "ariaLabel", "label", "text")]
    labels = [normalize_text(str(label).strip()) for label in labels if isinstance(label, str) and label.strip()]
    context = descriptor.get("ancestorContext") if isinstance(descriptor.get("ancestorContext"), list) else []
    matches = []
    for element in elements:
        if tag and str(element.get("tag", "")).lower() != tag:
            continue
        actual = [element.get(key) for key in ("accessibleName", "ariaLabel", "label", "text")]
        actual = [normalize_text(str(value).strip()) for value in actual if isinstance(value, str) and value.strip()]
        label_match = any(expected == candidate or (len(expected) >= 12 and candidate.startswith(expected))
                          for expected in labels for candidate in actual)
        context_values = element.get("ancestorContext") if isinstance(element.get("ancestorContext"), list) else []
        context_match = any(
            normalize_text(str(expected))[:60] in normalize_text(str(candidate))
            or normalize_text(str(candidate))[:60] in normalize_text(str(expected))
            for expected in context for candidate in context_values
        )
        if label_match and (not context or context_match):
            matches.append(element)
    return matches[0] if len(matches) == 1 else None


def target_matches_reference(predicted: dict, expected: dict, element: dict | None) -> bool:
    if element is None:
        return False
    descriptor = expected.get("targetDescriptor") or expected.get("target_descriptor") or {}
    if not isinstance(descriptor, dict):
        return False
    if descriptor.get("tag") and str(descriptor["tag"]).lower() != str(element.get("tag", "")).lower():
        return False
    expected_labels = [descriptor.get(key) for key in ("accessibleName", "label", "text", "ariaLabel")]
    actual_labels = [element.get(key) for key in ("accessibleName", "label", "text", "ariaLabel")]
    expected_labels = [normalize_text(str(value).strip()) for value in expected_labels if isinstance(value, str) and value.strip()]
    actual_labels = [normalize_text(str(value).strip()) for value in actual_labels if isinstance(value, str) and value.strip()]
    if not any(
        left == right or (len(left) >= 20 and right.startswith(left)) or (len(right) >= 20 and left.startswith(right))
        for left in expected_labels for right in actual_labels
    ):
        return False
    expected_context = descriptor.get("ancestorContext") if isinstance(descriptor.get("ancestorContext"), list) else []
    actual_context = element.get("ancestorContext") if isinstance(element.get("ancestorContext"), list) else []
    if not expected_context:
        return True
    return any(
        normalize_text(str(left))[:60] in normalize_text(str(right))
        or normalize_text(str(right))[:60] in normalize_text(str(left))
        for left in expected_context for right in actual_context
    )


def main() -> None:
    parser = argparse.ArgumentParser(description="Métricas offline sobre un conjunto de prueba reservado.")
    parser.add_argument("--adapter", type=Path, help="Directorio final_adapter; por defecto, el último run local")
    parser.add_argument("--test", type=Path, default=ROOT / "dataset" / "test.jsonl")
    parser.add_argument("--output", type=Path, help="Archivo JSON de resultados")
    args = parser.parse_args()
    adapters = sorted(ROOT.joinpath("runs").glob("*/final_adapter"), key=lambda p: p.stat().st_mtime, reverse=True)
    adapter = args.adapter or (adapters[0] if adapters else None)
    if adapter is None or not adapter.is_dir():
        raise SystemExit("Indica un directorio final_adapter válido con --adapter.")
    base_name = PeftConfig.from_pretrained(adapter).base_model_name_or_path
    tokenizer = AutoTokenizer.from_pretrained(adapter, use_fast=True)
    quantization = BitsAndBytesConfig(
        load_in_4bit=True,
        bnb_4bit_compute_dtype=torch.float16,
        bnb_4bit_quant_type="nf4",
        bnb_4bit_use_double_quant=True,
    )
    base = AutoModelForCausalLM.from_pretrained(
        base_name, device_map="auto", dtype=torch.float16,
        quantization_config=quantization, use_kernels=False,
    )
    model = PeftModel.from_pretrained(base, adapter).eval()
    records = [json.loads(line) for line in args.test.read_text(encoding="utf-8").splitlines() if line.strip()]
    totals = {key: 0 for key in ("valid_json", "native_action", "type_correct", "target_grounded", "target_correct", "value_applicable", "value_correct", "exact_action", "coherent_action")}
    predicted_types: dict[str, int] = {}
    for record in records:
        original_messages = record["messages"]
        original_dom = get_dom(original_messages[1]["content"])
        messages = compact_messages(original_messages)
        expected = extract_json(messages[-1]["content"])
        prompt = tokenizer.apply_chat_template(
            messages[:-1], add_generation_prompt=True, tokenize=True,
            truncation=True, max_length=1024, return_tensors="pt",
        )["input_ids"].to(model.device)
        with torch.inference_mode():
            output = model.generate(prompt, max_new_tokens=180, do_sample=False, eos_token_id=tokenizer.eos_token_id)
        raw = tokenizer.decode(output[0, prompt.shape[-1]:], skip_special_tokens=True).strip()
        predicted = extract_json(raw)
        if not isinstance(predicted, dict):
            predicted_types["invalid_json"] = predicted_types.get("invalid_json", 0) + 1
            continue
        totals["valid_json"] += 1
        action_type = predicted.get("type") or predicted.get("action")
        if action_type == "fill":
            action_type = "input"
        if action_type not in ACTION_TYPES:
            predicted_types["missing_type"] = predicted_types.get("missing_type", 0) + 1
            continue
        predicted_types[action_type] = predicted_types.get(action_type, 0) + 1
        totals["native_action"] += 1
        type_ok = action_type == expected.get("type")
        totals["type_correct"] += int(type_ok)
        elements = original_dom.get("elements", [])
        candidate = resolve_predicted_element(predicted, elements)
        target_grounded = candidate is not None
        target_ok = target_matches_reference(predicted, expected, candidate)
        totals["target_grounded"] += int(target_grounded)
        totals["target_correct"] += int(target_ok)
        if expected.get("value") is not None:
            totals["value_applicable"] += 1
            totals["value_correct"] += int(str(predicted.get("value", "")) == str(expected.get("value", "")))
        exact = predicted == expected
        totals["exact_action"] += int(exact)
        totals["coherent_action"] += int(type_ok and target_ok)

    count = len(records)
    def rate(key: str, denominator: int = count) -> float | None:
        return totals[key] / denominator if denominator else None

    metrics = {
        "adapter": str(adapter),
        "base_model": base_name,
        "test_file": str(args.test),
        "test_examples": count,
        "valid_json": totals["valid_json"],
        "valid_json_rate": rate("valid_json"),
        "native_action_format": totals["native_action"],
        "action_type_correct": totals["type_correct"],
        "action_type_accuracy": rate("type_correct"),
        "targets_grounded_in_dom": totals["target_grounded"],
        "target_reference_correct": totals["target_correct"],
        "target_reference_accuracy": rate("target_correct"),
        "values_correct": totals["value_correct"],
        "value_examples": totals["value_applicable"],
        "value_accuracy": rate("value_correct", totals["value_applicable"]),
        "coherent_actions_type_and_target": totals["coherent_action"],
        "coherent_action_rate": rate("coherent_action"),
        "exact_action_match": totals["exact_action"],
        "exact_action_match_rate": rate("exact_action"),
        "predicted_action_types": predicted_types,
    }
    destination = args.output or adapter.parent / "test_metrics.json"
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_text(json.dumps(metrics, indent=2, ensure_ascii=False), encoding="utf-8")
    print(json.dumps(metrics, indent=2, ensure_ascii=False))
    print(f"Métricas guardadas en {destination}")


if __name__ == "__main__":
    main()
