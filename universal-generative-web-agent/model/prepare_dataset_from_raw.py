# model/prepare_dataset_from_raw.py
"""
Conversor rápido que crea ejemplos a partir de los archivos JSON de sesiones
registradas en el proyecto (como T1_LLEVAR 4 CUARTOS_2026-11-14T04-00-57-341Z.json).
Cada paso se transforma en un registro con los campos requeridos:
- instruction: "Ejecutar paso {idx}" (placeholder, no inventamos contenido)
- dom: snapshot del DOM después del paso (campo "observation_after")
- history: lista de acciones previas (solo los campos "action" de pasos anteriores)
- action: acción esperada del asistente (campo "action" del paso actual)

Este script no crea datos ficticios, solo reutiliza la información ya presente
en los archivos de registro.
"""
import json
import argparse
from pathlib import Path
from typing import List, Dict, Any

from utils import dump_jsonl, load_jsonl

SYSTEM_PROMPT = (
    "Eres un agente de automatización web basado en DOM. "
    "Genera una única acción JSON válida."
)


def extract_examples_from_file(path: Path) -> List[Dict[str, Any]]:
    """Extrae ejemplos de un archivo de sesión JSON.
    Cada paso del campo "steps" produce un ejemplo.
    """
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except Exception as e:
        print(f"[WARN] No se pudo cargar {path}: {e}")
        return []

    steps = data.get("steps", [])
    examples = []
    history_actions = []
    for idx, step in enumerate(steps, start=1):
        # Acción del paso (lo que el agente debería predecir)
        action = step.get("action", {})
        if not action:
            continue
        # DOM después del paso (usado como observación actual)
        dom_snapshot = step.get("observation_after", {})
        # Construir registro
        user_content = (
            f"Instrucción: Ejecutar paso {idx}\n"
            f"DOM: {json.dumps(dom_snapshot, ensure_ascii=False)}\n"
            f"Historial: {json.dumps(history_actions, ensure_ascii=False)}"
        )
        example = {
            "messages": [
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_content},
                {"role": "assistant", "content": json.dumps(action, ensure_ascii=False)},
            ]
        }
        examples.append(example)
        # actualizar historial con la acción actual para los próximos pasos
        history_actions.append(action)
    return examples


def main() -> None:
    parser = argparse.ArgumentParser(description="Genera dataset JSONL a partir de los archivos de sesión.")
    parser.add_argument("--input", type=Path, required=True, help="Carpeta con los archivos .json de sesiones.")
    parser.add_argument("--output", type=Path, required=True, help="Carpeta donde se escribirá el JSONL resultante.")
    args = parser.parse_args()

    all_examples: List[Dict[str, Any]] = []
    for file_path in args.input.rglob("*.json"):
        # excluir node_modules y .git directories
        if "node_modules" in file_path.parts or ".git" in file_path.parts:
            continue
        all_examples.extend(extract_examples_from_file(file_path))

    # deduplicar y dividir como en prepare_dataset.py
    # (re‑usar funciones de ese módulo)
    from prepare_dataset import deduplicate

def split_by_domain(data, seed: int = 42):
    """Same logic as in prepare_dataset.py – split preserving domain."""
    from collections import defaultdict
    import random, json
    domain_groups = defaultdict(list)
    for item in data:
        try:
            dom_json = json.loads(item["messages"][1]["content"].split("DOM: ")[1].split("\n")[0])
        except Exception:
            dom_json = {}
        domain = dom_json.get("metadata", {}).get("domain", "unknown")
        domain_groups[domain].append(item)
    random.Random(seed).shuffle(list(domain_groups.values()))
    train, val, test = [], [], []
    for examples in domain_groups.values():
        n = len(examples)
        train_end = int(0.8 * n)
        val_end = int(0.9 * n)
        train.extend(examples[:train_end])
        val.extend(examples[train_end:val_end])
        test.extend(examples[val_end:])
    return {"train": train, "validation": val, "test": test}


    all_examples = deduplicate(all_examples)
    splits = split_by_domain(all_examples)

    for split_name, data in splits.items():
        out_path = args.output / f"{split_name}.jsonl"
        dump_jsonl(data, out_path)
        print(f"{split_name.title():<10}: {len(data)} ejemplos → {out_path}")

    print(f"Total procesado: {len(all_examples)} ejemplos")

if __name__ == "__main__":
    main()
