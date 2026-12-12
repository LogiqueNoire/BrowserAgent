# model/utils.py
"""
Utilidades comunes para el pipeline de entrenamiento del agente de automatización web.
"""

import json
from pathlib import Path
from typing import List, Dict, Any


def load_jsonl(path: Path) -> List[Dict[str, Any]]:
    """Carga un archivo JSONL y devuelve una lista de diccionarios."""
    data = []
    with path.open("r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line:
                continue
            data.append(json.loads(line))
    return data


def dump_jsonl(data: List[Dict[str, Any]], path: Path) -> None:
    """Escribe una lista de diccionarios en formato JSONL."""
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8") as f:
        for item in data:
            f.write(json.dumps(item, ensure_ascii=False) + "\n")


def canonicalize_whitespace(text: str) -> str:
    """Normaliza espacios y saltos de línea para comparaciones."""
    return " ".join(text.split())
