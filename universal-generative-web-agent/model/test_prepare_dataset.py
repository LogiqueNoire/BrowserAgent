import json

from prepare_dataset import (
    convert_record,
    convert_trajectory,
    load_source_file,
    split_by_session,
)


def _session(session_id, actions):
    return {
        "session_id": session_id,
        "name": "Registrar un pedido de prueba",
        "page_url": "https://user:secret@example.test/orders?token=private",
        "steps": [
            {
                "observation_before": {
                    "elements": [
                        {
                            "id": "e1",
                            "tag": "input",
                            "role": "textbox",
                            "label": "Cantidad",
                            "value": "1",
                        }
                    ]
                },
                "action": action,
            }
            for action in actions
        ],
    }


def test_loads_multiline_json_and_jsonl(tmp_path):
    session = _session(
        "session-1",
        [{"type": "click", "target": "e1", "label": "Agregar"}],
    )
    json_path = tmp_path / "session.json"
    json_path.write_text(json.dumps(session, indent=2), encoding="utf-8")
    jsonl_path = tmp_path / "sessions.jsonl"
    jsonl_path.write_text(json.dumps(session) + "\n", encoding="utf-8")

    assert load_source_file(json_path) == [session]
    assert load_source_file(jsonl_path) == [session]


def test_preserves_legacy_record_conversion():
    example = convert_record(
        {
            "instruction": "Abrir un pedido",
            "dom": {
                "elements": [
                    {"tag": "button", "label": "Nuevo pedido", "enabled": True}
                ]
            },
            "history": [],
            "action": {"type": "click", "target": "e1", "label": "Nuevo pedido"},
        }
    )

    assert example is not None
    assert json.loads(example["messages"][2]["content"])["type"] == "click"


def test_converts_each_step_with_previous_actions_as_history():
    examples = convert_trajectory(
        _session(
            "session-1",
            [
                {"type": "click", "target": "e1", "label": "Abrir pedido"},
                {"type": "input", "target": "e1", "label": "Cantidad", "value": "2"},
            ],
        ),
        "fallback instruction",
    )

    assert len(examples) == 2
    first_user = examples[0]["messages"][1]["content"]
    second_user = examples[1]["messages"][1]["content"]
    assert "Instrucción: Registrar un pedido de prueba" in first_user
    assert '"url": "https://example.test/orders"' in first_user
    assert "secret@example.test" not in first_user
    assert '"value": "1"' in first_user
    assert "\nHistorial: []" in first_user
    assert '"type": "click"' in second_user
    assert '"value": "2"' in examples[1]["messages"][2]["content"]


def test_redacts_private_input_values_and_omits_that_training_step():
    session = _session(
        "session-1",
        [
            {
                "type": "input",
                "target": "e1",
                "label": "Correo electrónico",
                "value": "test@example.test",
            },
            {
                "type": "input",
                "target": "e1",
                "label": "Texto de búsqueda",
                "value": "test@example.test",
            },
            {"type": "click", "target": "e1", "label": "Guardar"},
        ],
    )
    session["steps"][0]["observation_before"]["elements"][0].update(
        {"label": "Correo electrónico", "value": "test@example.test"}
    )

    examples = convert_trajectory(session, "fallback instruction")

    assert len(examples) == 1
    content = json.dumps(examples, ensure_ascii=False)
    assert "test@example.test" not in content
    assert "token=private" not in content
    assert "[REDACTED]" not in content


def test_redacts_values_from_phone_fields():
    session = _session(
        "session-1",
        [
            {
                "type": "input",
                "target": "e1",
                "label": "Teléfono",
                "value": "555-010-2040",
            },
            {"type": "click", "target": "e1", "label": "Continuar"},
        ],
    )
    session["steps"][0]["observation_before"]["elements"][0].update(
        {"label": "Teléfono", "type": "tel", "value": "555-010-2040"}
    )

    examples = convert_trajectory(session, "fallback instruction")

    assert len(examples) == 1
    assert "555-010-2040" not in json.dumps(examples, ensure_ascii=False)


def test_redacts_person_name_input_values():
    session = _session(
        "session-1",
        [
            {"type": "input", "target": "e1", "label": "Name", "value": "Test Person"},
            {"type": "click", "target": "e1", "label": "Continue"},
        ],
    )
    session["steps"][0]["observation_before"]["elements"][0].update(
        {"name": "name", "label": "Test Person", "value": "Test Person"}
    )

    examples = convert_trajectory(session, "fallback instruction")

    assert len(examples) == 1
    assert "Test Person" not in json.dumps(examples, ensure_ascii=False)


def test_redacts_password_fallback_text_from_dom():
    session = _session(
        "session-1",
        [{"type": "click", "target": "e1", "label": "Continuar"}],
    )
    session["steps"][0]["observation_before"]["elements"][0].update(
        {"type": "password", "label": "SecretValue123", "text": "SecretValue123", "value": "SecretValue123"}
    )

    examples = convert_trajectory(session, "fallback instruction")

    assert len(examples) == 1
    assert "SecretValue123" not in json.dumps(examples, ensure_ascii=False)


def test_splits_keep_all_steps_from_a_session_together():
    examples = []
    for session_index in range(5):
        examples.extend(
            dict(example, _session_id=f"session-{session_index}")
            for example in convert_trajectory(
                _session(
                    f"session-{session_index}",
                    [
                        {"type": "click", "target": "e1", "label": "First"},
                        {"type": "click", "target": "e1", "label": "Second"},
                    ],
                ),
                "fallback instruction",
            )
        )

    splits = split_by_session(examples, seed=3)
    sessions_by_split = {
        name: {item["_session_id"] for item in items}
        for name, items in splits.items()
    }

    assert sessions_by_split["train"].isdisjoint(sessions_by_split["validation"])
    assert sessions_by_split["train"].isdisjoint(sessions_by_split["test"])
    assert sessions_by_split["validation"].isdisjoint(sessions_by_split["test"])
    assert all(len(items) % 2 == 0 for items in splits.values())


def test_largest_session_is_kept_in_training_split():
    examples = [
        {"messages": [{"role": "assistant", "content": str(index)}], "_session_id": "small"}
        for index in range(1)
    ]
    examples.extend(
        {"messages": [{"role": "assistant", "content": str(index)}], "_session_id": "large"}
        for index in range(5)
    )
    examples.extend(
        {"messages": [{"role": "assistant", "content": str(index)}], "_session_id": "medium"}
        for index in range(3)
    )

    splits = split_by_session(examples)

    assert {item["_session_id"] for item in splits["train"]} == {"large"}
