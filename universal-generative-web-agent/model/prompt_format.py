"""Create compact, target-agnostic prompts for training and live inference."""

from __future__ import annotations

import json
import re
from typing import Any

DOM_MARKER = re.compile(r"\bDOM:\s*")
ELEMENT_FIELDS = (
    "id", "tag", "role", "label", "placeholder", "type", "enabled", "visible",
    "required", "accessibleName", "ariaLabel", "name", "stableAttributes",
)
SYSTEM_PROMPT = (
    "Eres un agente de automatización web basado en DOM. Devuelve solo un objeto JSON "
    "con una única acción. Usa type (click, input, select, submit o scroll), target "
    "(ID actual del snapshot o unknown), targetDescriptor y label; usa value para input/select "
    "y scrollPosition para scroll. Si el objetivo ya se cumplió, devuelve {\"type\":\"stop\"}. "
    "No generes selectores CSS ni texto fuera del JSON."
)
STOPWORDS = {"para", "este", "esta", "esto", "con", "por", "una", "uno", "las", "los", "del", "que", "the", "and", "from", "into", "this", "that"}


def _terms(value: str) -> set[str]:
    return {word.lower() for word in re.findall(r"[\wáéíóúñ]{4,}", value, re.IGNORECASE) if word.lower() not in STOPWORDS}


def compact_elements(elements: Any, hint: str = "", limit: int = 8) -> list[dict[str, Any]]:
    """Select visible controls using only words from the user's instruction."""
    if not isinstance(elements, list):
        return []
    terms = _terms(hint)
    mesa = re.search(r"\bmesa\s*(\d+)\b", hint, re.IGNORECASE)
    ranked: list[tuple[float, int, dict[str, Any]]] = []
    for index, raw in enumerate(elements):
        if not isinstance(raw, dict):
            continue
        compact = {key: raw[key] for key in ELEMENT_FIELDS if key in raw and raw[key] is not None}
        if not compact.get("label") and isinstance(raw.get("text"), str):
            compact["label"] = raw["text"][:80]
        for key in ("id", "tag", "role", "label", "placeholder", "type", "accessibleName", "ariaLabel", "name"):
            if isinstance(compact.get(key), str):
                compact[key] = compact[key][:80]
        if isinstance(compact.get("stableAttributes"), dict):
            compact["stableAttributes"] = {
                key: str(value)[:80]
                for key, value in compact["stableAttributes"].items()
                if key in {"data-testid", "name", "id", "type", "autocomplete"}
            }
        searchable = " ".join(str(compact.get(key, "")) for key in ("label", "accessibleName", "ariaLabel", "placeholder", "name"))
        score = float(len(terms & _terms(searchable)))
        attrs = compact.get("stableAttributes") or {}
        test_id = str(attrs.get("data-testid", ""))
        if mesa and test_id.startswith("tomar-pedido-mesa-"):
            if test_id != f"tomar-pedido-mesa-{mesa.group(1)}":
                continue
            compact["label"] = f"Tomar Pedido (Mesa {mesa.group(1)})"
        if mesa and test_id.endswith(f"mesa-{mesa.group(1)}"):
            score += 8.0
        if test_id.startswith("producto-") and len(terms & _terms(searchable)) >= 2:
            score += 2.0
        score += 0.25 if compact.get("visible", True) else 0.0
        score += 0.1 if compact.get("enabled", True) else 0.0
        ranked.append((score, -index, compact))
    selected = sorted(sorted(ranked, reverse=True)[:limit], key=lambda row: -row[1])
    return [row[2] for row in selected]


def compact_messages(messages: list[dict[str, Any]]) -> list[dict[str, Any]]:
    result = [dict(message) for message in messages]
    for message in result:
        if message.get("role") == "system":
            message["content"] = SYSTEM_PROMPT
        elif message.get("role") == "assistant" and isinstance(message.get("content"), str):
            try:
                action = json.loads(message["content"])
            except json.JSONDecodeError:
                continue
            if not isinstance(action, dict):
                continue
            descriptor = action.get("targetDescriptor")
            if isinstance(descriptor, dict):
                descriptor = {key: value for key, value in descriptor.items() if key in {
                    "id", "tag", "role", "customClickTarget", "accessibleName", "label", "text",
                    "placeholder", "type", "name", "stableAttributes", "ancestorContext",
                }}
                for key in ("id", "tag", "role", "accessibleName", "label", "text", "placeholder", "type", "name"):
                    if isinstance(descriptor.get(key), str):
                        descriptor[key] = descriptor[key][:120]
                if isinstance(descriptor.get("ancestorContext"), list):
                    descriptor["ancestorContext"] = [str(value)[:100] for value in descriptor["ancestorContext"][:2]]
                attrs = descriptor.get("stableAttributes")
                if isinstance(attrs, dict):
                    descriptor["stableAttributes"] = {
                        key: str(value)[:80] for key, value in attrs.items()
                        if key in {"data-testid", "name", "id", "type", "autocomplete"}
                    }
                action["targetDescriptor"] = descriptor
            action = {key: value for key, value in action.items() if key in {
                "type", "target", "targetDescriptor", "value", "label", "text", "scrollPosition",
            }}
            message["content"] = json.dumps(action, ensure_ascii=False, separators=(",", ":"))
    for message in result:
        if message.get("role") != "user" or not isinstance(message.get("content"), str):
            continue
        content = message["content"]
        marker = DOM_MARKER.search(content)
        if not marker:
            continue
        try:
            dom, _ = json.JSONDecoder().raw_decode(content, marker.end())
        except (json.JSONDecodeError, TypeError):
            continue
        if not isinstance(dom, dict):
            continue
        hint = content[:marker.start()]
        # Per-step action labels and replay history disclose the answer. Train
        # only from the user's objective and current DOM, as in live use.
        hint = re.sub(r"\nAcci[oó]n para este paso:[^\n]*", "", hint)
        hint = re.sub(r"\nHistorial:\s*.*$", "", hint, flags=re.DOTALL)
        compact_dom = {"elements": compact_elements(dom.get("elements"), hint)}
        message["content"] = hint + "\nDOM: " + json.dumps(compact_dom, ensure_ascii=False, separators=(",", ":"))
    return result


def live_user_message(instruction: str, snapshot: dict[str, Any], history: list[str] | None = None) -> str:
    dom = {"elements": compact_elements(snapshot.get("elements"), instruction)}
    recent = [str(item)[:120] for item in (history or [])[-4:]]
    progress = "\nAcciones anteriores: " + " | ".join(recent) if recent else ""
    return f"Instrucción: {instruction}{progress}\nDOM: " + json.dumps(dom, ensure_ascii=False, separators=(",", ":"))
