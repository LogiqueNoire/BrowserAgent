# Generative model

This component is separate from the Chrome extension in `../extension/`.

- `data/raw/`: source browser trajectories.
- `dataset/`: prepared train, validation, and test JSONL files.
- `colab/`: Colab notebook and upload bundle.
- `runs/`: local timestamped training runs and checkpoints.
- `adapters/`: downloaded LoRA adapters.
- Top-level Python files and `config.yaml`: data preparation and training code.
- `prompt_format.py`: compact prompts shared by training, evaluation and live inference.
- `serve_local.py`: localhost API used by the extension for local BrowserAgent or Gemini 3.5 Flash-Lite inference and Groq Whisper.
- `evaluate_model.py`: held-out action quality metrics.

After Colab training, upload `dataset/test.jsonl` and `evaluate_model.py` (both are also in the input ZIP) if they are not already in `/content`, then run:

```bash
python /content/evaluate_model.py --adapter /content/LLM_training/<run_timestamp>/final_adapter --test /content/dataset/test.jsonl --output /content/test_metrics.json
```

The script reports JSON validity, action type accuracy, DOM target grounding and reference accuracy, value accuracy, and joint action coherence on the reserved test split. These are offline next-action metrics; task completion and latency require a separate browser replay benchmark.

The local profile fine-tunes Qwen2.5-0.5B-Instruct with QLoRA. Start `start_local_agent.bat` after training. Gemini uses `GEMINI_API_KEY` from `model/.env.local` and returns one JSON action at a time through the same grounded replay path. Voice transcription always uses Groq's `whisper-large-v3-turbo` API with the `GROQ_API_KEY` stored in `extension/.env.local`. No local Whisper model is installed or downloaded.

Model checkpoints and adapters are ignored by Git because they can be large.
