"""Create clearly synthetic journal-entry demonstrations from the supplied chart of accounts."""

from typing import Any, Dict, List

from prepare_dataset import _make_example


ACCOUNTS = {
    "101": "Caja",
    "102": "Billeteras Digitales (Yape)",
    "104": "Bancos - Cuentas Corrientes",
    "121": "Cuentas por Cobrar Comerciales - Terceros",
    "141": "Adelantos de Remuneraciones al Personal",
    "167": "Tributos por Acreditar - IGV",
    "20": "Mercaderías",
}

# Every pair is balanced: the debit and credit use the same amount.
TRANSACTIONS = [
    ("Retiro S/ 350.00 del banco para reponer caja chica", "Reposición de caja chica", "101", "104", "350.00"),
    ("Traslado S/ 86.50 de Caja a la billetera Yape", "Traslado de efectivo a Yape", "102", "101", "86.50"),
    ("Transferencia de S/ 1,240.75 desde Yape a la cuenta bancaria", "Transferencia de Yape al banco", "104", "102", "1240.75"),
    ("Cliente paga S/ 1,850.00 de su deuda mediante transferencia bancaria", "Cobro de factura por banco", "104", "121", "1850.00"),
    ("Cliente paga S/ 275.50 de su deuda en efectivo", "Cobro de cliente en efectivo", "101", "121", "275.50"),
    ("Entrega S/ 420.00 en efectivo como adelanto de remuneración al personal", "Adelanto de remuneración en efectivo", "141", "101", "420.00"),
    ("Registra la devolución en efectivo de S/ 120.00 de un adelanto al personal", "Devolución parcial de adelanto", "101", "141", "120.00"),
    ("Compra mercaderías por S/ 968.40 y paga desde Caja", "Compra de mercaderías pagada en efectivo", "20", "101", "968.40"),
    ("Compra mercaderías por S/ 2,450.00 y paga desde la cuenta corriente", "Compra de mercaderías pagada por banco", "20", "104", "2450.00"),
    ("Registra el pago en efectivo de S/ 154.80 de IGV acreditable", "Pago de IGV acreditable en efectivo", "167", "101", "154.80"),
    ("Cliente paga S/ 90.00 de su deuda mediante Yape", "Cobro de cliente por Yape", "102", "121", "90.00"),
    ("Deposita S/ 3,075.25 de Caja en la cuenta corriente del banco", "Depósito de efectivo en banco", "104", "101", "3075.25"),
]

PAGE_URL = "https://www.polleriaerp.tech/accounting/entries"


def element(
    element_id: str,
    label: str,
    tag: str,
    role: str,
    *,
    placeholder: str = "",
    value: str = "",
    element_type: str = "",
) -> Dict[str, Any]:
    item: Dict[str, Any] = {
        "id": element_id,
        "tag": tag,
        "role": role,
        "label": label,
        "accessibleName": label,
        "placeholder": placeholder,
        "enabled": True,
        "visible": True,
        "required": False,
        "stableAttributes": {"id": element_id},
    }
    if value:
        item["value"] = value
    if element_type:
        item["type"] = element_type
        item["stableAttributes"]["type"] = element_type
    return item


def _target(element_id: str, label: str, tag: str, role: str, **kwargs: str) -> Dict[str, Any]:
    target: Dict[str, Any] = {
        "accessibleName": label,
        "id": element_id,
        "label": label,
        "role": role,
        "stableAttributes": {"id": element_id},
        "tag": tag,
    }
    if kwargs.get("placeholder"):
        target["placeholder"] = kwargs["placeholder"]
    if kwargs.get("element_type"):
        target["type"] = kwargs["element_type"]
        target["stableAttributes"]["type"] = kwargs["element_type"]
    return target


def _entry_steps(transaction: tuple) -> List[Dict[str, Any]]:
    request, concept, debit_code, credit_code, amount = transaction
    debit_name, credit_name = ACCOUNTS[debit_code], ACCOUNTS[credit_code]
    goal = (
        f"Registra un asiento contable por «{concept}»: {request}. "
        f"Debe: cuenta {debit_code} {debit_name}, S/ {amount}; "
        f"haber: cuenta {credit_code} {credit_name}, S/ {amount}."
    )
    account_options = [
        element(
            f"account-option-{code}", f"{code} {name}", "div", "option",
        )
        for code, name in ACCOUNTS.items()
    ]

    def form_dom(stage: str, values: Dict[str, str] | None = None) -> Dict[str, Any]:
        values = values or {}
        if stage == "new":
            elements = [element("new-entry", "Nuevo", "button", "button", element_type="button")]
        else:
            elements = [
                element("entry-description", "Concepto (glosa)", "input", "textbox", placeholder="Ej. Ajuste contable", value=values.get("concept", ""), element_type="text"),
                element("entry-account-1", "Cuenta de la línea 1", "input", "combobox", placeholder="Seleccionar cuenta", value=values.get("debit_code", ""), element_type="text"),
                element("entry-debit-1", "Debe de la línea 1", "input", "spinbutton", placeholder="0.00", value=values.get("debit", ""), element_type="number"),
                element("entry-credit-1", "Haber de la línea 1", "input", "spinbutton", placeholder="0.00", element_type="number"),
                element("entry-account-2", "Cuenta de la línea 2", "input", "combobox", placeholder="Seleccionar cuenta", value=values.get("credit_code", ""), element_type="text"),
                element("entry-debit-2", "Debe de la línea 2", "input", "spinbutton", placeholder="0.00", element_type="number"),
                element("entry-credit-2", "Haber de la línea 2", "input", "spinbutton", placeholder="0.00", value=values.get("credit", ""), element_type="number"),
                element("register-entry", "Registrar asiento", "button", "button", element_type="submit"),
            ]
            if stage in {"debit-option", "credit-option"}:
                elements.extend(account_options)
        return {"page": {"url": PAGE_URL}, "elements": elements}

    steps: List[Dict[str, Any]] = []
    history: List[Dict[str, Any]] = []

    def add(instruction: str, dom: Dict[str, Any], action: Dict[str, Any]) -> None:
        steps.append(_make_example(instruction, dom, history, action))
        history.append(action)

    new_target = _target("new-entry", "Nuevo", "button", "button", element_type="button")
    add(
        f"Objetivo: {goal}\nAcción para este paso: abre el formulario de asiento nuevo con «Nuevo».",
        form_dom("new"),
        {"type": "click", "target": "unknown", "targetDescriptor": new_target, "label": "Nuevo", "text": "Nuevo"},
    )

    concept_target = _target("entry-description", "Concepto (glosa)", "input", "textbox", placeholder="Ej. Ajuste contable", element_type="text")
    add(
        f"Objetivo: {goal}\nAcción para este paso: escribe exactamente «{concept}» en Concepto (glosa).",
        form_dom("form"),
        {"type": "input", "target": "unknown", "targetDescriptor": concept_target, "label": "Concepto (glosa)", "text": concept, "value": concept},
    )

    for line_no, code, name, side in [
        (1, debit_code, debit_name, "debit"),
        (2, credit_code, credit_name, "credit"),
    ]:
        field_id = f"entry-account-{line_no}"
        field_label = f"Cuenta de la línea {line_no}"
        input_action = {
            "type": "input", "target": "unknown", "label": field_label, "text": field_label, "value": code,
            "targetDescriptor": _target(field_id, field_label, "input", "combobox", placeholder="Seleccionar cuenta", element_type="text"),
        }
        add(
            f"Objetivo: {goal}\nAcción para este paso: en la línea {line_no}, busca el código {code} para seleccionar {code} {name}.",
            form_dom("form", {"concept": concept}),
            input_action,
        )
        option_label = f"{code} {name}"
        add(
            f"Objetivo: {goal}\nAcción para este paso: selecciona la opción «{option_label}» para la línea {line_no}.",
            form_dom(
                "debit-option" if side == "debit" else "credit-option",
                {"concept": concept, "debit_code": debit_code, "credit_code": credit_code if line_no == 2 else ""},
            ),
            {
                "type": "click", "target": "unknown", "label": option_label, "text": option_label,
                "targetDescriptor": _target(f"account-option-{code}", option_label, "div", "option"),
            },
        )

    amount_label = "Debe de la línea 1"
    add(
        f"Objetivo: {goal}\nAcción para este paso: escribe {amount} en el Debe de la línea 1 para la cuenta {debit_code} {debit_name}.",
        form_dom("form", {"concept": concept, "debit_code": debit_code, "credit_code": credit_code}),
        {
            "type": "input", "target": "unknown", "label": amount_label, "text": amount_label, "value": amount,
            "targetDescriptor": _target("entry-debit-1", amount_label, "input", "spinbutton", placeholder="0.00", element_type="number"),
        },
    )
    amount_label = "Haber de la línea 2"
    add(
        f"Objetivo: {goal}\nAcción para este paso: escribe {amount} en el Haber de la línea 2 para la cuenta {credit_code} {credit_name}.",
        form_dom("form", {"concept": concept, "debit_code": debit_code, "credit_code": credit_code, "debit": amount}),
        {
            "type": "input", "target": "unknown", "label": amount_label, "text": amount_label, "value": amount,
            "targetDescriptor": _target("entry-credit-2", amount_label, "input", "spinbutton", placeholder="0.00", element_type="number"),
        },
    )
    register_label = "Registrar asiento"
    add(
        f"Objetivo: {goal}\nAcción para este paso: registra el asiento contable equilibrado.",
        form_dom("form", {"concept": concept, "debit_code": debit_code, "credit_code": credit_code, "debit": amount, "credit": amount}),
        {
            "type": "click", "target": "unknown", "label": register_label, "text": register_label,
            "targetDescriptor": _target("register-entry", register_label, "button", "button", element_type="submit"),
        },
    )
    return steps


def generate_accounting_examples() -> List[Dict[str, Any]]:
    examples: List[Dict[str, Any]] = []
    for transaction in TRANSACTIONS:
        examples.extend(_entry_steps(transaction))
    return examples


if __name__ == "__main__":
    print(f"Ejemplos contables sintéticos generados: {len(generate_accounting_examples())}")
