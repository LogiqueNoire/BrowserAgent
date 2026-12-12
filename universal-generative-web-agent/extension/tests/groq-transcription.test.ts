import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { transcribeWithGroq } from '../ai/groq-transcription';

const fetchMock = vi.fn<typeof fetch>();

describe('Groq transcription', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
    fetchMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('sends audio to the local Whisper proxy and returns its transcript', async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ text: '  Hola, mundo.  ' }), { status: 200 }));

    const transcript = await transcribeWithGroq(new Blob(['audio'], { type: 'audio/webm' }), 'recording.webm');
    const [url, options] = fetchMock.mock.calls[0];
    const formData = options?.body as FormData;

    expect(url).toBe('http://127.0.0.1:8765/transcribe');
    expect(options?.headers).toBeUndefined();
    expect(formData.get('file')).toBeInstanceOf(File);
    expect(transcript).toBe('Hola, mundo.');
  });

  it('reports Groq API failures with their HTTP status and detail', async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ error: 'Groq no pudo transcribir (HTTP 401): invalid API key' }), { status: 401 }));

    await expect(transcribeWithGroq(new Blob(['audio']), 'recording.webm'))
      .rejects.toThrow('Groq no pudo transcribir (HTTP 401): invalid API key');
  });
});
