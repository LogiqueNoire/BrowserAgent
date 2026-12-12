"""Rebuild training data from recordings and synthetic accounting tasks.

Legacy T3, T4, and T6 exports contain copied T2 actions, so they are not part
of the curated source list. Consecutive keystroke snapshots for the same field
are collapsed to the final recorded value.
"""

import json
from pathlib import Path
from typing import Any, Dict, List

from prepare_dataset import _make_example, _sanitize_action
from synthetic_accounting import TRANSACTIONS, generate_accounting_examples
from utils import dump_jsonl


RAW_DIR = Path(__file__).resolve().parent / "data" / "raw"
DATASET_DIR = Path(__file__).resolve().parent / "dataset"

RECORDINGS = [
    (
        "T1_LLEVAR 4 CUARTOS_2026-11-14T04-00-57-341Z.json",
        "Registra para llevar 4 unidades de 1/4 Pollo a la Brasa y 1 Mostrito Especial; total S/ 115.10; envía el pedido a cocina.",
    ),
    (
        "T2_PEDIDO MESA 2_2026-11-14T17-14-25-808Z.json",
        "En la mesa 2 registra 1 unidad de 1/2 Pollo a la Brasa y 3 porciones de Arroz Chaufa de Pollo; confirma el pedido para enviarlo a cocina.",
    ),
    (
        "T7_ASIENTOS 2_2026-11-14T21-39-53-232Z.json",
        "Registra un asiento contable con concepto «Ejemplo número 0»: cuenta 40 Tributos por Pagar - IGV con debe 8, cuenta 50 Capital con debe 2 y cuenta 60 Compras con haber 10.",
    ),
    (
        "T5 MESA 1 3 TEQUEÑOS _2026-11-28T22-59-49-240Z.json",
        "En la mesa 1 pide 3 unidades de Tequeños Brasa (8 unidades), a S/ 16.00 cada una; total S/ 48.00; envía la comanda a cocina.",
    ),
    (
        "T8 COBRAR MESA 1_2026-11-28T23-01-40-764Z.json",
        "Cobra en efectivo el consumo de la mesa 1 por S/ 48.00 y libera la mesa.",
    ),
    (
        "T9 LLEVAR 1 CUARTO 1 INKA.json",
        "Prepara para llevar 1 unidad de 1/4 Pollo a la Brasa (S/ 21.90) y 1 Inca Kola 1.5L (S/ 10.00), bien fría; total S/ 31.90; envía a cocina.",
    ),
    (
        "T10 MESA 11 1 CHAUFA 2 TEQUEÑOS 1 MARACUYA.json",
        "En la mesa 11 pide 1 Arroz Chaufa de Pollo (S/ 14.00), 2 Tequeños Brasa de 8 unidades (S/ 16.00 cada uno) y 1 Jarra de Maracuyá 1L (S/ 12.00), bien fría; total S/ 58.00.",
    ),
    (
        "T11 COBRAR MESA 11.json",
        "Cobra en efectivo el consumo de la mesa 11 por S/ 58.00; registra S/ 200.00 recibidos y libera la mesa.",
    ),
]


def specific_instruction(filename: str, index: int, goal: str) -> str:
    """Describe both the complete request and the exact action for this row."""
    if filename.startswith("T1_"):
        steps = [
            "Abre el flujo «Para Llevar».",
            "Agrega 1 unidad de «1/4 Pollo a la Brasa».",
            "Pulsa «+» junto a «1/4 Pollo a la Brasa» para subir la cantidad de 1 a 2.",
            "Pulsa «+» junto a «1/4 Pollo a la Brasa» para subir la cantidad de 2 a 3.",
            "Pulsa «+» junto a «1/4 Pollo a la Brasa» para subir la cantidad de 3 a 4.",
            "Agrega 1 unidad de «Mostrito Especial».",
            "Confirma el pedido para enviarlo a cocina.",
        ]
    elif filename.startswith("T2_"):
        steps = [
            "Abre la comanda de la mesa 2 con «Tomar Pedido».",
            "Agrega 1 unidad de «1/2 Pollo a la Brasa».",
            "Agrega 1 porción de «Arroz Chaufa de Pollo».",
            "Pulsa «+» junto a «Arroz Chaufa de Pollo» para subir la cantidad de 1 a 2.",
            "Pulsa «+» junto a «Arroz Chaufa de Pollo» para subir la cantidad de 2 a 3.",
            "Confirma el pedido de la mesa 2 para enviarlo a cocina.",
        ]
    elif filename.startswith("T5 "):
        steps = [
            "Abre la comanda de la mesa 1 con «Tomar Pedido».",
            "Agrega 1 unidad de «Tequeños Brasa (8 unidades)» (S/ 16.00).",
            "Pulsa «+» junto a «Tequeños Brasa (8 unidades)» para subir de 1 a 2 unidades.",
            "Pulsa «+» junto a «Tequeños Brasa (8 unidades)» para subir de 2 a 3 unidades.",
            "Confirma la comanda de 3 Tequeños Brasa para enviarla a cocina.",
        ]
    elif filename.startswith("T8 "):
        steps = [
            "Abre «Cobrar en Mesa (Mozo)» para cobrar la mesa 1, cuyo total es S/ 48.00.",
            "Selecciona «Efectivo» como medio de pago de los S/ 48.00 de la mesa 1.",
            "Confirma el cobro en efectivo de S/ 48.00 y libera la mesa 1.",
        ]
    elif filename.startswith("T9 "):
        steps = [
            "Abre el flujo «Para Llevar».",
            "Agrega 1 unidad de «1/4 Pollo a la Brasa» (S/ 21.90).",
            "Abre la categoría «Bebidas» para añadir la Inca Kola al pedido.",
            "Agrega 1 botella de «Inca Kola 1.5L» (S/ 10.00).",
            "Selecciona la opción «Refrigerada / bien fría» para la Inca Kola 1.5L.",
            "Confirma el pedido para llevar de S/ 31.90 y envíalo a cocina.",
        ]
    elif filename.startswith("T10 "):
        steps = [
            "Desplázate para dejar visible «Tomar Pedido» de la mesa 11.",
            "Abre la comanda de la mesa 11 con «Tomar Pedido».",
            "Desplázate por la comanda de la mesa 11 para mostrar la lista de productos.",
            "Agrega 1 porción de «Arroz Chaufa de Pollo» (S/ 14.00).",
            "Agrega 1 «Tequeños Brasa (8 unidades)» (S/ 16.00).",
            "Pulsa «+» junto a los Tequeños Brasa para subir de 1 a 2 unidades (S/ 32.00 en total).",
            "Abre la categoría «Bebidas» para la comanda de la mesa 11.",
            "Desplázate por la lista de bebidas hasta mostrar «Jarra de Maracuyá 1L».",
            "Agrega 1 «Jarra de Maracuyá 1L» (S/ 12.00).",
            "Selecciona «Refrigerada / bien fría» para la jarra de maracuyá.",
            "Confirma y envía a cocina la comanda de la mesa 11 por S/ 58.00.",
        ]
    elif filename.startswith("T11 "):
        steps = [
            "Desplázate para dejar visible la opción de cobro de la mesa 11.",
            "Abre «Cobrar en Mesa (Mozo)» para cobrar el total de S/ 58.00 de la mesa 11.",
            "Selecciona «Efectivo» como medio de pago de la mesa 11.",
            "Indica que recibiste S/ 200.00 en efectivo para cobrar los S/ 58.00.",
            "Confirma el cobro en efectivo y libera la mesa 11.",
        ]
    else:
        steps = [
            "Abre el formulario para crear un asiento contable nuevo.",
            "Escribe exactamente «Ejemplo número 0» en el campo Concepto (glosa).",
            "En la línea 1, busca la cuenta contable con código 40.",
            "Selecciona «40 Tributos por Pagar - IGV» para la línea 1.",
            "En la línea 2, busca la cuenta contable con código 50.",
            "Selecciona «50 Capital» para la línea 2.",
            "Agrega una tercera línea al asiento.",
            "En la línea 3, busca la cuenta contable con código 60.",
            "Selecciona «60 Compras» para la línea 3.",
            "Escribe 8 en el Debe de la línea 1 (cuenta 40 Tributos por Pagar - IGV).",
            "Escribe 2 en el Debe de la línea 2 (cuenta 50 Capital).",
            "Escribe 10 en el Haber de la línea 3 (cuenta 60 Compras).",
            "Registra el asiento contable.",
        ]
    if index >= len(steps):
        raise ValueError(f"No hay instrucción concreta para {filename}, paso {index}")
    return f"Objetivo: {goal}\nAcción para este paso: {steps[index]}"


def trajectory_signature(raw: Dict[str, Any]) -> str:
    """Detect copied exports even if their session ID, timestamps, or DOM differ."""
    semantic_steps = []
    for step in raw.get("steps", []):
        action = step.get("action", {})
        semantic_steps.append(
            (
                action.get("type"),
                " ".join(str(action.get("label", "")).split()).casefold(),
                action.get("value"),
                action.get("scrollPosition"),
            )
        )
    return json.dumps(semantic_steps, ensure_ascii=False, sort_keys=True)


def collapse_typing(steps: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """Keep only the last snapshot in each consecutive run of field typing."""
    result: List[Dict[str, Any]] = []
    for step in steps:
        action = step.get("action", {})
        descriptor = action.get("targetDescriptor", {})
        key = descriptor.get("id") or descriptor.get("accessibleName")
        if action.get("type") == "input" and key and result:
            previous = result[-1].get("action", {})
            previous_descriptor = previous.get("targetDescriptor", {})
            previous_key = previous_descriptor.get("id") or previous_descriptor.get("accessibleName")
            if previous.get("type") == "input" and previous_key == key:
                result[-1] = step
                continue
        result.append(step)
    return result


def main() -> None:
    output_path = DATASET_DIR / "train.jsonl"
    # Rebuild from the curated recordings so mislabeled legacy rows do not
    # survive alongside the corrected natural-language instructions.
    existing: List[Dict[str, Any]] = []
    seen = set()
    added = 0

    for filename, goal in RECORDINGS:
        source_path = RAW_DIR / filename
        if not source_path.exists():
            raise FileNotFoundError(f"No se encontró la grabación: {source_path}")
        raw = json.loads(source_path.read_text(encoding="utf-8"))
        steps = collapse_typing(raw.get("steps", []))
        history: List[Dict[str, Any]] = []
        for step_index, step in enumerate(steps):
            action = _sanitize_action(step.get("action"))
            observation = step.get("observation_before", {})
            if action is None or not isinstance(observation, dict):
                continue
            example = _make_example(
                specific_instruction(filename, step_index, goal),
                {
                    "page": {"url": raw.get("page_url", "")},
                    "elements": observation.get("elements", []),
                },
                history,
                action,
            )
            key = json.dumps(example["messages"], sort_keys=True, ensure_ascii=False)
            if key not in seen:
                existing.append(example)
                seen.add(key)
                added += 1
            history.append(action)

    synthetic_examples = generate_accounting_examples()
    recorded_examples = added
    for example in synthetic_examples:
        key = json.dumps(example["messages"], sort_keys=True, ensure_ascii=False)
        if key not in seen:
            existing.append(example)
            seen.add(key)
            added += 1

    dump_jsonl(existing, output_path)
    preview_path = DATASET_DIR / "train_prompts.md"
    preview_lines = [
        "# Vista legible de los prompts de entrenamiento",
        "",
        "El archivo `train.jsonl` guarda cada conversación en una sola línea. "
        "Esta vista muestra la instrucción y la acción objetivo de cada ejemplo.",
        "",
    ]
    for index, item in enumerate(existing, start=1):
        messages = item["messages"]
        instruction = messages[1]["content"].split("\nDOM:", 1)[0]
        action = json.loads(messages[2]["content"])
        preview_lines.extend(
            [
                f"## Ejemplo {index}",
                "",
                instruction,
                "",
                f"Acción esperada: `{json.dumps(action, ensure_ascii=False)}`",
                "",
            ]
        )
    preview_path.write_text("\n".join(preview_lines), encoding="utf-8")
    print(
        f"Dataset regenerado: {recorded_examples} pasos grabados + "
        f"{len(synthetic_examples)} pasos sintéticos = {len(existing)} ejemplos en {output_path}"
    )
    print(f"Los ejemplos sintéticos cubren {len(TRANSACTIONS)} asientos balanceados.")
    print(f"Vista legible: {preview_path}")


if __name__ == "__main__":
    main()
