"""
Convierte trayectorias del recorder o registros legacy a conversaciones JSONL.
"""

import argparse
import json
import random
import re
import unicodedata
from collections import defaultdict
from pathlib import Path
from typing import Any, Dict, List, Optional
from urllib.parse import urlsplit, urlunsplit

from utils import dump_jsonl, load_jsonl

SYSTEM_PROMPT = (
    "Eres un agente de automatización web basado en DOM. "
    "Genera una única acción JSON válida."
)

PRIVATE_CONTEXT_PATTERN = re.compile(
    r"\b(password|passwd|secret|token|credit.?card|card.?number|cvv|cvc|ssn|"
    r"social.?security|contrase(?:n|ñ)a|tarjeta|clave|email|e-mail|correo|"
    r"phone|tel|mobile|celular|tel[eé]fono|user.?name|full.?name|first.?name|"
    r"last.?name|name|nombre|address|direcci[oó]n|dni|passport|national.?id)\b",
    re.IGNORECASE,
)
EMAIL_PATTERN = re.compile(r"\b[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}\b")
DOM_ELEMENT_FIELDS = (
    "id",
    "tag",
    "role",
    "label",
    "text",
    "placeholder",
    "type",
    "enabled",
    "visible",
    "required",
    "accessibleName",
    "ariaLabel",
    "value",
    "name",
    "description",
    "stableAttributes",
    "ancestorContext",
)


def _normalize_text(value: str) -> str:
    decomposed = unicodedata.normalize("NFD", value)
    return "".join(char for char in decomposed if unicodedata.category(char) != "Mn").lower()


def _is_private_context(value: Any) -> bool:
    if not isinstance(value, str):
        return False
    return bool(PRIVATE_CONTEXT_PATTERN.search(_normalize_text(value)))


def _clean_text(value: str) -> str:
    return EMAIL_PATTERN.sub("[REDACTED_EMAIL]", value)


def _clean_url(value: str) -> str:
    parts = urlsplit(value)
    hostname = parts.hostname or ""
    if ":" in hostname and not hostname.startswith("["):
        hostname = f"[{hostname}]"
    if parts.port is not None:
        hostname = f"{hostname}:{parts.port}"
    return urlunsplit((parts.scheme, hostname, parts.path, "", ""))


def _sanitize_value(value: Any, key: str = "") -> Any:
    if _is_private_context(key):
        return "[REDACTED]"
    if isinstance(value, dict):
        return {
            child_key: _sanitize_value(child_value, child_key)
            for child_key, child_value in value.items()
        }
    if isinstance(value, list):
        return [_sanitize_value(item) for item in value]
    if isinstance(value, str):
        if key.lower() in {"url", "page_url"}:
            return _clean_url(value)
        return _clean_text(value)
    return value


def _element_has_private_value(element: Dict[str, Any]) -> bool:
    context_fields = (
        "type",
        "name",
        "label",
        "text",
        "placeholder",
        "accessibleName",
        "ariaLabel",
        "id",
    )
    if any(_is_private_context(element.get(field)) for field in context_fields):
        return True
    attributes = element.get("stableAttributes")
    return isinstance(attributes, dict) and any(
        _is_private_context(value) for value in attributes.values()
    )


def _sanitize_dom(dom: Any) -> Any:
    if not isinstance(dom, dict):
        return _sanitize_value(dom)

    elements = dom.get("elements")
    if not isinstance(elements, list):
        return _sanitize_value(dom)

    sanitized_elements = []
    for element in elements:
        if not isinstance(element, dict):
            continue
        sanitized = {
            field: _sanitize_value(element[field], field)
            for field in DOM_ELEMENT_FIELDS
            if field in element
        }
        if _element_has_private_value(element):
            sanitized.pop("value", None)
            sanitized.pop("text", None)
            for field in ("label", "accessibleName", "ariaLabel"):
                if field in sanitized and not _is_private_context(element.get(field)):
                    sanitized.pop(field)
        sanitized_elements.append(sanitized)

    result: Dict[str, Any] = {"elements": sanitized_elements}
    page = dom.get("page")
    if isinstance(page, dict):
        result["page"] = _sanitize_value(page)
    return result


def _sanitize_action(action: Any) -> Optional[Dict[str, Any]]:
    if not isinstance(action, dict) or action.get("valueRedacted"):
        return None

    action_type = action.get("type")
    descriptor = action.get("targetDescriptor", {})
    descriptor = descriptor if isinstance(descriptor, dict) else {}
    context = " ".join(
        str(value)
        for value in (
            action.get("target"),
            action.get("label"),
            action.get("text"),
            descriptor.get("accessibleName"),
            descriptor.get("label"),
            descriptor.get("text"),
            descriptor.get("name"),
            descriptor.get("type"),
            descriptor.get("placeholder"),
            *(
                descriptor.get("stableAttributes", {}).values()
                if isinstance(descriptor.get("stableAttributes"), dict)
                else []
            ),
        )
        if value is not None
    )
    if action_type in {"input", "select"} and _is_private_context(context):
        return None
    value = action.get("value")
    if action_type in {"input", "select"} and isinstance(value, str) and EMAIL_PATTERN.search(value):
        return None
    if action_type in {"input", "select"} and "value" not in action:
        return None

    return {
        key: _sanitize_value(value, key)
        for key, value in action.items()
        if key not in {"timestamp", "valueRedacted"}
    }


def _make_example(
    instruction: str,
    dom: Any,
    history: List[Dict[str, Any]],
    action: Dict[str, Any],
) -> Dict[str, Any]:
    user_content = (
        f"Instrucción: {_clean_text(instruction)}\n"
        f"DOM: {json.dumps(_sanitize_dom(dom), ensure_ascii=False)}\n"
        f"Historial: {json.dumps(history, ensure_ascii=False)}"
    )
    return {
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": user_content},
            {"role": "assistant", "content": json.dumps(action, ensure_ascii=False)},
        ]
    }


def convert_record(raw: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    """Convierte un registro legacy con instrucción, DOM, historial y acción."""
    instruction = raw.get("instruction")
    dom = raw.get("dom")
    action = _sanitize_action(raw.get("action"))
    if not instruction or dom is None or action is None:
        return None

    history = raw.get("history", [])
    if not isinstance(history, list):
        history = []
    sanitized_history = [
        sanitized
        for item in history
        if (sanitized := _sanitize_action(item)) is not None
    ]
    return _make_example(str(instruction), dom, sanitized_history, action)


def convert_trajectory(
    raw: Dict[str, Any],
    fallback_instruction: str,
) -> List[Dict[str, Any]]:
    """Convierte cada paso de una sesión del recorder en un ejemplo de acción."""
    instruction = raw.get("name") or raw.get("instruction") or fallback_instruction
    steps = raw.get("steps")
    if not isinstance(steps, list):
        return []

    examples = []
    history: List[Dict[str, Any]] = []
    for step in steps:
        if not isinstance(step, dict):
            continue
        action = _sanitize_action(step.get("action"))
        observation = step.get("observation_before", {})
        if action is None or not isinstance(observation, dict):
            continue
        examples.append(
            _make_example(
                str(instruction),
                {
                    "page": {"url": raw.get("page_url", "")},
                    "elements": observation.get("elements", []),
                },
                history,
                action,
            )
        )
        history.append(action)
    return examples


def load_source_file(path: Path) -> List[Dict[str, Any]]:
    """Lee un JSON completo, una lista JSON o un archivo JSONL."""
    if path.suffix.lower() == ".jsonl":
        return load_jsonl(path)

    payload = json.loads(path.read_text(encoding="utf-8"))
    if isinstance(payload, dict):
        return [payload]
    if isinstance(payload, list):
        return [record for record in payload if isinstance(record, dict)]
    raise ValueError(f"El archivo JSON debe contener un objeto o una lista: {path}")


def deduplicate(data: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    seen = set()
    unique = []
    for item in data:
        key = json.dumps(item["messages"], sort_keys=True, ensure_ascii=False)
        if key not in seen:
            seen.add(key)
            unique.append(item)
    return unique


def split_by_session(
    data: List[Dict[str, Any]], seed: int = 42
) -> Dict[str, List[Dict[str, Any]]]:
    """Asigna sesiones completas a splits para evitar fugas entre pasos."""
    session_groups: Dict[str, List[Dict[str, Any]]] = defaultdict(list)
    for item in data:
        session_id = str(item.get("_session_id", "unknown"))
        session_groups[session_id].append(item)

    sessions_by_size: Dict[int, List[str]] = defaultdict(list)
    for session_id, items in session_groups.items():
        sessions_by_size[len(items)].append(session_id)
    session_ids = []
    rng = random.Random(seed)
    for size in sorted(sessions_by_size, reverse=True):
        same_size_ids = sorted(sessions_by_size[size])
        rng.shuffle(same_size_ids)
        session_ids.extend(same_size_ids)
    count = len(session_ids)
    validation_count = 1 if count >= 2 else 0
    test_count = 1 if count >= 3 else 0
    train_count = count - validation_count - test_count

    train_ids = set(session_ids[:train_count])
    validation_ids = set(session_ids[train_count : train_count + validation_count])
    test_ids = set(session_ids[train_count + validation_count :])

    return {
        "train": [
            item for session_id in session_ids if session_id in train_ids
            for item in session_groups[session_id]
        ],
        "validation": [
            item for session_id in session_ids if session_id in validation_ids
            for item in session_groups[session_id]
        ],
        "test": [
            item for session_id in session_ids if session_id in test_ids
            for item in session_groups[session_id]
        ],
    }


def _load_examples(input_dir: Path) -> List[Dict[str, Any]]:
    examples: List[Dict[str, Any]] = []
    for path in sorted(input_dir.rglob("*")):
        if path.suffix.lower() not in {".json", ".jsonl"}:
            continue
        records = load_source_file(path)
        for record_index, raw in enumerate(records):
            if isinstance(raw.get("steps"), list):
                group_id = str(raw.get("session_id") or f"{path.resolve()}#{record_index}")
                instruction = str(raw.get("name") or path.stem)
                converted = convert_trajectory(raw, instruction)
                examples.extend(
                    dict(example, _session_id=group_id) for example in converted
                )
            else:
                converted = convert_record(raw)
                if converted is not None:
                    group_id = str(raw.get("session_id") or f"{path.resolve()}#{record_index}")
                    examples.append(dict(converted, _session_id=group_id))
    return examples


def main() -> None:
    parser = argparse.ArgumentParser(description="Prepara el dataset para QLoRA.")
    parser.add_argument("--input", type=Path, required=True, help="Carpeta con trayectorias crudas.")
    parser.add_argument("--output", type=Path, required=True, help="Carpeta donde escribir JSONL.")
    args = parser.parse_args()
    if not args.input.is_dir():
        parser.error(f"La carpeta de entrada no existe: {args.input}")

    examples = deduplicate(_load_examples(args.input))
    if not examples:
        parser.error(
            "No se encontraron sesiones del recorder ni registros legacy válidos en la entrada."
        )
    splits = split_by_session(examples)

    for split_name, split_data in splits.items():
        out_path = args.output / f"{split_name}.jsonl"
        public_data = [{"messages": item["messages"]} for item in split_data]
        dump_jsonl(public_data, out_path)
        print(f"{split_name.title():<10}: {len(split_data)} ejemplos -> {out_path}")

    total = sum(len(items) for items in splits.values())
    print(f"Total procesado: {total} ejemplos de {len({item['_session_id'] for item in examples})} sesiones")


if __name__ == "__main__":
    main()
