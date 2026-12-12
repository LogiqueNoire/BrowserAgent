const TRANSCRIPTIONS_URL = 'http://127.0.0.1:8765/transcribe';
const MAX_AUDIO_BYTES = 25 * 1024 * 1024;

export async function transcribeWithGroq(audio: Blob, filename: string): Promise<string> {
  if (audio.size === 0) throw new Error('No se grabó audio. Inténtalo de nuevo.');
  if (audio.size > MAX_AUDIO_BYTES) throw new Error('El audio supera el límite de 25 MB de Groq.');

  const formData = new FormData();
  formData.append('file', audio, filename);

  const response = await fetch(TRANSCRIPTIONS_URL, {
    method: 'POST',
    body: formData
  });
  if (!response.ok) {
    let detail = (await response.text()).trim();
    try {
      const parsed: unknown = JSON.parse(detail);
      if (isRecord(parsed) && typeof parsed.error === 'string') detail = parsed.error;
    } catch { /* Keep the plain-text response. */ }
    throw new Error(detail || `No se pudo transcribir el audio (HTTP ${response.status}).`);
  }

  const result: unknown = await response.json();
  if (!isRecord(result) || typeof result.text !== 'string' || !result.text.trim()) {
    throw new Error('Groq respondió sin texto de transcripción.');
  }
  return result.text.trim();
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
