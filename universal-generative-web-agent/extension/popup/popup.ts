import {
  clearSavedTrajectories,
  clearSession,
  deleteSavedTrajectory,
  listSavedTrajectories,
  readReplayState,
  readState,
  saveTrajectoryToLibrary,
  writeReplayState
} from '../storage/trajectory-store';
import { downloadJson } from '../storage/export-manager';
import { loadTrajectory } from '../replay/trajectory-loader';
import { transcribeWithGroq } from '../ai/groq-transcription';
import type { ReplayRuntimeState, TrajectorySession } from '../shared/types';

const LOCAL_AGENT_URL = 'http://127.0.0.1:8765';
function agentUrl(): string { return localStorage.getItem('agent-remote-url') || LOCAL_AGENT_URL; }
function agentHeaders(): Record<string, string> {
  const token = localStorage.getItem('agent-remote-token');
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (agentUrl().includes('.ngrok')) headers['ngrok-skip-browser-warning'] = 'true';
  return headers;
}
const statusPill = document.getElementById('status-pill');
const message = document.getElementById('message');
const messageText = document.getElementById('message-text');
const dismissMessageBtn = document.querySelector<HTMLButtonElement>('#dismiss-message-btn');
const actionCount = document.getElementById('action-count');
const recordingTime = document.getElementById('recording-time');
const startBtn = document.querySelector<HTMLButtonElement>('#start-btn');
const stopBtn = document.querySelector<HTMLButtonElement>('#stop-btn');
const exportBtn = document.querySelector<HTMLButtonElement>('#export-btn');
const clearBtn = document.querySelector<HTMLButtonElement>('#clear-btn');
const trajectoryList = document.querySelector<HTMLSelectElement>('#trajectory-list');
const deleteTrajectoryBtn = document.querySelector<HTMLButtonElement>('#delete-trajectory-btn');
const deleteAllTrajectoriesBtn = document.querySelector<HTMLButtonElement>('#delete-all-trajectories-btn');
const trajectoryFile = document.querySelector<HTMLInputElement>('#trajectory-file');
const authorizeDomain = document.querySelector<HTMLButtonElement>('#authorize-domain');
const replayOptions = document.querySelector<HTMLDivElement>('#replay-options');
const replayAuthorization = document.querySelector<HTMLDivElement>('#replay-authorization');
const playBtn = document.querySelector<HTMLButtonElement>('#play-btn');
const pauseBtn = document.querySelector<HTMLButtonElement>('#pause-btn');
const stopReplayBtn = document.querySelector<HTMLButtonElement>('#stop-replay-btn');
const retryBtn = document.querySelector<HTMLButtonElement>('#retry-btn');
const approveSensitiveBtn = document.querySelector<HTMLButtonElement>('#approve-sensitive-btn');
const trajectoryCount = document.getElementById('trajectory-count');
const candidateLabel = document.getElementById('candidate-label');
const candidateList = document.querySelector<HTMLSelectElement>('#candidate-list');
const chooseCandidateBtn = document.querySelector<HTMLButtonElement>('#choose-candidate-btn');
const replayProgress = document.querySelector<HTMLProgressElement>('#replay-progress');
const replayProgressLabel = document.getElementById('replay-progress-label');
const replayCurrent = document.getElementById('replay-current');
const replayResult = document.getElementById('replay-result');
const replayLog = document.getElementById('replay-log');
const aiComposer = document.querySelector<HTMLFormElement>('#ai-composer');
const aiModelSelect = document.querySelector<HTMLSelectElement>('#ai-model');
const aiPrompt = document.querySelector<HTMLTextAreaElement>('#ai-prompt');
const aiMicBtn = document.querySelector<HTMLButtonElement>('#ai-mic-btn');
const aiSendBtn = document.querySelector<HTMLButtonElement>('#ai-send-btn');
const aiRunBtn = document.querySelector<HTMLButtonElement>('#ai-run-btn');
const aiStopBtn = document.querySelector<HTMLButtonElement>('#ai-stop-btn');
const aiFeedback = document.getElementById('ai-feedback');
const aiConversation = document.getElementById('ai-conversation');
const micSettingsBtn = document.querySelector<HTMLButtonElement>('#mic-settings-btn');
const themeToggle = document.querySelector<HTMLButtonElement>('#theme-toggle');
type MicState = 'ready' | 'requesting' | 'recording' | 'transcribing';
let micState: MicState = 'ready';
let geminiReady = false;
let agentRunning = false;
let agentStopRequested = false;
let agentTabId: number | null = null;
let agentReplaySessionId: string | null = null;
let agentFetchController: AbortController | null = null;
const MAX_AGENT_STEPS = 20;
const EVALUATION_KEY = 'browseragent_inference_evaluations';
type InferenceStep = { step: number; action: unknown; domMs: number; modelMs: number; replayMs: number; verified: boolean; result: string };
type InferenceEvaluation = {
  id: string; instruction: string; model: string; startedAt: string; endedAt?: string;
  durationMs?: number; status: 'running' | 'model_finished' | 'stopped' | 'failed';
  humanSuccess: boolean | null; error?: string; steps: InferenceStep[];
};

function saveInferenceEvaluation(record: InferenceEvaluation): void {
  const records = JSON.parse(localStorage.getItem(EVALUATION_KEY) || '[]') as InferenceEvaluation[];
  const index = records.findIndex((item) => item.id === record.id);
  if (index >= 0) records[index] = record;
  else records.push(record);
  localStorage.setItem(EVALUATION_KEY, JSON.stringify(records.slice(-100)));
}

function showInferenceReview(record: InferenceEvaluation): void {
  const phaseTotals = record.steps.reduce((total, step) => ({
    dom: total.dom + step.domMs, model: total.model + step.modelMs, replay: total.replay + step.replayMs
  }), { dom: 0, model: 0, replay: 0 });
  const timings = `DOM ${formatDuration(phaseTotals.dom)}, modelo/red ${formatDuration(phaseTotals.model)}, ejecución ${formatDuration(phaseTotals.replay)}, total ${formatDuration(record.durationMs ?? 0)}`;
  const bubble = appendAiMessage('assistant', `Evaluación: ${record.steps.length} paso(s). ${timings}. Comprueba el estado final en la página.`);
  if (!bubble) return;
  for (const [label, success] of [['Cumplió objetivo', true], ['No cumplió', false]] as const) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'ai-refresh-agent';
    button.textContent = label;
    button.addEventListener('click', () => {
      record.humanSuccess = success;
      saveInferenceEvaluation(record);
      bubble.firstElementChild!.textContent = `Evaluación guardada: ${success ? 'éxito' : 'fallo'}; ${record.steps.length} paso(s). ${timings}.`;
    });
    bubble.appendChild(button);
  }
}

function formatDuration(ms: number): string { return `${(ms / 1000).toFixed(1)} s`; }

function isSingleClickRequest(instruction: string): boolean {
  const text = instruction.trim().replace(/[.!?]+$/, '');
  return /^(?:(?:haz|da|dale)\s+)?(?:clic|click)\s+(?:en|sobre|a)\s+.+$|^(?:pulsa|presiona)\s+.+$/i.test(text)
    && !/[;,]|\b(?:y|luego|despu[eé]s|entonces)\b/i.test(text);
}

function actionKey(action: Record<string, unknown>): string {
  return `${String(action.type)}:${String(action.label ?? action.target ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()}`;
}

function isNavigationClick(action: Record<string, unknown>): boolean {
  const label = String(action.label ?? '');
  return action.type === 'click' && !/\b(?:agregar|agrega|añadir|añade|sumar|más|add|more)\b|^\s*\+\s*$/i.test(label);
}

function remainingProductObjective(instruction: string): string {
  const match = /\b(?:agrega|agregar|añade|anade|añadir|anadir)\b[\s\S]*/i.exec(instruction);
  return match?.[0] ?? instruction;
}
const savedTheme = localStorage.getItem('agent-recorder-theme');
const initialTheme = savedTheme === 'light' || savedTheme === 'dark'
  ? savedTheme
  : window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
setTheme(initialTheme);
themeToggle?.addEventListener('click', () => {
  const nextTheme = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  localStorage.setItem('agent-recorder-theme', nextTheme);
  setTheme(nextTheme);
});

function setTheme(theme: 'light' | 'dark'): void {
  document.documentElement.dataset.theme = theme;
  if (!themeToggle) return;
  themeToggle.querySelector('span')!.textContent = theme === 'dark' ? 'Claro' : 'Oscuro';
  const icon = themeToggle.querySelector('svg');
  if (icon) icon.innerHTML = theme === 'dark'
    ? '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>'
    : '<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5 8.5 8.5 0 1 0 20.5 14.5Z"/>';
  themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Activar tema claro' : 'Activar tema oscuro');
  themeToggle.setAttribute('aria-pressed', String(theme === 'light'));
  themeToggle.title = themeToggle.getAttribute('aria-label') ?? '';
}
let mediaRecorder: MediaRecorder | null = null;
let microphoneStream: MediaStream | null = null;
let audioChunks: Blob[] = [];
let trajectories: TrajectorySession[] = [];
let recordingSessionId: string | null = null;
let lastReplayUpdate = '';
let lastCandidateSignature = '';
let uiSyncInProgress = false;
const tabButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[role="tab"]'));

authorizeDomain?.addEventListener('click', () => {
  if (replayOptions) replayOptions.hidden = false;
  if (replayAuthorization) replayAuthorization.hidden = true;
});

dismissMessageBtn?.addEventListener('click', () => setMessage(''));

for (const [index, tab] of tabButtons.entries()) {
  tab.addEventListener('click', () => activateTab(tab));
  tab.addEventListener('keydown', (event) => {
    let nextIndex: number | undefined;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabButtons.length;
    if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabButtons.length) % tabButtons.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = tabButtons.length - 1;
    if (nextIndex === undefined) return;
    event.preventDefault();
    activateTab(tabButtons[nextIndex], true);
  });
}

aiPrompt?.addEventListener('input', () => {
  const empty = aiPrompt.value.trim().length === 0;
  if (aiSendBtn) aiSendBtn.disabled = empty || agentRunning;
  if (aiRunBtn) aiRunBtn.disabled = empty || agentRunning;
});

setMicButtonState('ready');
const savedAiModel = localStorage.getItem('agent-selected-model');
if (aiModelSelect && savedAiModel && Array.from(aiModelSelect.options).some((option) => option.value === savedAiModel)) {
  aiModelSelect.value = savedAiModel;
}
const welcomeMessage = appendAiMessage('assistant', 'Comprobando conexión con el modelo local…');
const refreshAgentBtn = document.createElement('button');
refreshAgentBtn.type = 'button';
refreshAgentBtn.className = 'ai-refresh-agent';
refreshAgentBtn.textContent = '↻ Refrescar conexión';
welcomeMessage?.appendChild(refreshAgentBtn);
const configureRemoteBtn = document.createElement('button');
configureRemoteBtn.type = 'button';
configureRemoteBtn.className = 'ai-refresh-agent';
configureRemoteBtn.textContent = 'Configurar Colab';
configureRemoteBtn.addEventListener('click', () => {
  const current = localStorage.getItem('agent-remote-url') || '';
  const entered = window.prompt('URL HTTPS de Colab (vacío para usar el modelo local):', current);
  if (entered === null) return;
  const url = entered.trim().replace(/\/$/, '');
  if (url && !/^https:\/\/[a-z0-9-]+\.(?:trycloudflare\.com|ngrok-free\.(?:app|dev)|ngrok\.(?:app|dev))$/i.test(url)) {
    setTextIfChanged(aiFeedback, 'Introduce la URL HTTPS que mostró Colab.');
    return;
  }
  if (url) {
    const token = window.prompt('Clave de acceso que mostró Colab:');
    if (!token?.trim()) return;
    localStorage.setItem('agent-remote-url', url);
    localStorage.setItem('agent-remote-token', token.trim());
  } else {
    localStorage.removeItem('agent-remote-url');
    localStorage.removeItem('agent-remote-token');
  }
  void checkLocalAgent();
});
welcomeMessage?.appendChild(configureRemoteBtn);
const exportEvaluationsBtn = document.createElement('button');
exportEvaluationsBtn.type = 'button';
exportEvaluationsBtn.className = 'ai-refresh-agent';
exportEvaluationsBtn.textContent = 'Exportar evaluaciones JSON';
exportEvaluationsBtn.addEventListener('click', () => {
  const records = JSON.parse(localStorage.getItem(EVALUATION_KEY) || '[]');
  const blob = new Blob([JSON.stringify(records, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `browseragent_inference_${new Date().toISOString().slice(0, 10)}.json`;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 500);
});
welcomeMessage?.appendChild(exportEvaluationsBtn);

async function checkLocalAgent(): Promise<void> {
  refreshAgentBtn.disabled = true;
  const healthStarted = performance.now();
  setTextIfChanged(welcomeMessage?.firstElementChild as HTMLElement | null, 'Comprobando conexión con el modelo local…');
  try {
    const response = await fetch(`${agentUrl()}/health`, {
      cache: 'no-store',
      headers: (() => {
        const headers: Record<string, string> = {};
        const token = localStorage.getItem('agent-remote-token');
        if (token) headers.Authorization = `Bearer ${token}`;
        if (agentUrl().includes('.ngrok')) headers['ngrok-skip-browser-warning'] = 'true';
        return headers;
      })()
    });
    if (!response.ok) throw new Error(`Servidor HTTP ${response.status}.`);
    const contentType = response.headers.get('Content-Type') || '';
    if (!contentType.includes('application/json')) throw new Error('El túnel devolvió una página HTML en vez de la API.');
    const health = await response.json() as { ok?: boolean; model?: string; gemini?: boolean; whisper?: boolean };
    geminiReady = health.gemini === true;
    if (!response.ok) throw new Error('No se pudo consultar el servidor local.');
    const usingGemini = aiModelSelect?.value === 'gemini-3.5-flash-lite';
    if (usingGemini && !health.gemini) throw new Error('Falta GEMINI_API_KEY en model/.env.local. Reinicia el servidor tras configurarla.');
    if (!usingGemini && !health.ok) throw new Error('No hay un adaptador entrenado disponible.');
    setTextIfChanged(welcomeMessage?.firstElementChild as HTMLElement | null,
      `${usingGemini ? 'Gemini 3.5 Flash-Lite listo.' : `Modelo local listo (${health.model}).`} Conexión ${formatDuration(performance.now() - healthStarted)}. ${health.whisper ? 'Whisper de Groq listo.' : 'No se encontró GROQ_API_KEY en extension/.env.local.'}`);
  } catch (error) {
    geminiReady = false;
    const detail = error instanceof Error ? error.message : String(error);
    setTextIfChanged(welcomeMessage?.firstElementChild as HTMLElement | null,
      detail.startsWith('Falta GEMINI_API_KEY') || detail === 'No hay un adaptador entrenado disponible.'
        ? detail : `No pude conectar con ${agentUrl() === LOCAL_AGENT_URL ? 'el servidor local' : 'Colab'}: ${detail}`);
  } finally {
    refreshAgentBtn.disabled = false;
  }
}

refreshAgentBtn.addEventListener('click', () => void checkLocalAgent());
aiModelSelect?.addEventListener('change', () => {
  localStorage.setItem('agent-selected-model', aiModelSelect.value);
  void checkLocalAgent();
});
void checkLocalAgent();

aiMicBtn?.addEventListener('click', () => {
  if (micState === 'recording' && mediaRecorder?.state === 'recording') {
    setMicButtonState('transcribing');
    setTextIfChanged(aiFeedback, 'Preparando audio…');
    mediaRecorder.stop();
    return;
  }
  if (micState === 'ready') void startVoiceRecording();
});

micSettingsBtn?.addEventListener('click', () => {
  chrome.tabs.create({ url: chrome.runtime.getURL('microphone-permission.html') });
});

aiComposer?.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!aiPrompt?.value.trim() || agentRunning) return;
  const instruction = aiPrompt.value.trim();
  appendAiMessage('user', instruction);
  aiPrompt.value = '';
  aiPrompt.dispatchEvent(new Event('input', { bubbles: true }));
  void generateNextAction(instruction);
});

aiPrompt?.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter' || event.shiftKey || event.ctrlKey || event.altKey || event.metaKey || event.isComposing) return;
  event.preventDefault();
  if (aiPrompt.value.trim() && !agentRunning) aiComposer?.requestSubmit();
});

aiRunBtn?.addEventListener('click', () => {
  if (!aiPrompt?.value.trim() || agentRunning) return;
  const instruction = aiPrompt.value.trim();
  appendAiMessage('user', instruction);
  aiPrompt.value = '';
  aiPrompt.dispatchEvent(new Event('input', { bubbles: true }));
  void runAgentTask(instruction);
});

aiStopBtn?.addEventListener('click', () => {
  agentStopRequested = true;
  agentFetchController?.abort();
  if (agentTabId !== null && agentReplaySessionId !== null) {
    void sendToTab(agentTabId, { type: 'replay-stop' }).catch(() => undefined);
  }
  setTextIfChanged(aiFeedback, 'Deteniendo tarea…');
});

function appendAiMessage(role: 'user' | 'assistant', content: string, rawAction?: unknown): HTMLElement | null {
  const emptyState = document.querySelector<HTMLElement>('.ai-empty-state');
  if (emptyState) emptyState.hidden = true;
  if (!aiConversation) return null;
  const message = document.createElement('div');
  message.className = `ai-chat-message ai-chat-message--${role}`;
  const text = document.createElement('div');
  text.textContent = content;
  message.appendChild(text);
  if (rawAction !== undefined) {
    const details = document.createElement('details');
    details.className = 'ai-action-details';
    const summary = document.createElement('summary');
    summary.textContent = 'Ver acción del modelo';
    const pre = document.createElement('pre');
    pre.textContent = JSON.stringify(rawAction, null, 2);
    details.append(summary, pre);
    message.appendChild(details);
  }
  aiConversation.appendChild(message);
  aiConversation.scrollTop = aiConversation.scrollHeight;
  return message;
}

function showThinkingMessage(label: string): { update: (next: string) => void; remove: () => void } {
  const bubble = appendAiMessage('assistant', `${label}.`);
  const content = bubble?.firstElementChild as HTMLElement | null;
  let currentLabel = label;
  let dots = 1;
  let phaseStarted = performance.now();
  const timer = window.setInterval(() => {
    dots = dots % 3 + 1;
    setTextIfChanged(content, `${currentLabel}${'.'.repeat(dots)} ${formatDuration(performance.now() - phaseStarted)}`);
  }, 550);
  return {
    update(next: string) {
      currentLabel = next;
      dots = 1;
      phaseStarted = performance.now();
      setTextIfChanged(content, `${next}. ${formatDuration(0)}`);
      if (bubble && aiConversation) {
        aiConversation.appendChild(bubble);
        aiConversation.scrollTop = aiConversation.scrollHeight;
      }
    },
    remove() { clearInterval(timer); bubble?.remove(); }
  };
}

async function generateNextAction(instruction: string): Promise<void> {
  const selectedModel = aiModelSelect?.value ?? 'browseragent-local';
  const requestStarted = performance.now();
  let domMs = 0;
  let modelMs = 0;
  if (aiSendBtn) aiSendBtn.disabled = true;
  setTextIfChanged(aiFeedback, '');
  const thinking = showThinkingMessage('Leyendo el DOM y generando una acción');
  let lastModelAction: unknown = undefined;
  try {
    if (selectedModel === 'gemini-3.5-flash-lite' && !geminiReady) {
      throw new Error('Gemini no está disponible en el servidor local. Refresca la conexión tras reiniciarlo.');
    }
    const tab = await getActiveTab();
    const domStarted = performance.now();
    const status = await sendToTab(tab.id, { type: 'get-status' });
    domMs = performance.now() - domStarted;
    if (!status.ok || !status.snapshot) throw new Error(status.error ?? 'No se pudo leer el DOM de la pestaña.');
    thinking.update('DOM leído; esperando respuesta del modelo');
    const modelStarted = performance.now();
    const response = await fetch(`${agentUrl()}/generate`, {
      method: 'POST',
      headers: agentHeaders(),
      body: JSON.stringify({ instruction, snapshot: status.snapshot, model: selectedModel })
    });
    const result = await response.json() as { action?: Record<string, unknown>; raw?: string; finished?: boolean; error?: string };
    modelMs = performance.now() - modelStarted;
    if (response.ok && result.finished) {
      appendAiMessage('assistant', 'El modelo respondió que la tarea terminó sin ejecutar ninguna acción. Revisa la instrucción o vuelve a intentarlo; no se verificó ningún resultado.');
      setTextIfChanged(aiFeedback, 'No se ejecutó ninguna acción.');
      return;
    }
    lastModelAction = result.action ?? (result.raw ? { raw: result.raw } : undefined);
    if (!response.ok || !result.action) throw new Error(result.error ?? `El modelo respondió HTTP ${response.status}.`);
    const replayAction = Object.fromEntries(Object.entries(result.action).filter(([, value]) => value !== null));

    const snapshot = status.snapshot as { page?: { url?: string }; elements?: unknown[] };
    const now = new Date().toISOString();
    const session = loadTrajectory(JSON.stringify({
      session_id: `model_${Date.now()}`,
      name: `IA · ${instruction.slice(0, 60)}`,
      started_at: now,
      ended_at: now,
      page_url: snapshot.page?.url,
      steps: [{
        step_id: 1,
        timestamp: now,
        observation_before: { elements: snapshot.elements ?? [] },
        action: { ...replayAction, timestamp: now },
        observation_after: { elements: snapshot.elements ?? [] },
        change_summary: []
      }]
    }));
    await saveTrajectoryToLibrary(session);
    await refreshTrajectoryList(session);
    if (trajectoryList) trajectoryList.value = session.session_id;
    const reply = `Primera acción: ${String(result.action.type)} · ${String(result.action.label ?? result.action.target ?? 'objetivo')}. Ejecuta la tarea para continuar con la misma instrucción.`;
    const bubble = appendAiMessage('assistant', reply, result.action);
    if (bubble) addExecuteTaskButton(bubble, instruction, replayAction, tab.id, snapshot.page?.url, selectedModel);
    setTextIfChanged(aiFeedback, 'Respuesta lista.');
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    appendAiMessage('assistant', `No pude preparar la acción: ${detail}`, lastModelAction);
    setTextIfChanged(aiFeedback, 'No se preparó ninguna acción.');
  } finally {
    thinking.remove();
    appendAiMessage('assistant', `Tiempos de preparación: DOM ${formatDuration(domMs)}, modelo/red ${formatDuration(modelMs)}, total ${formatDuration(performance.now() - requestStarted)}.`);
    if (aiSendBtn) aiSendBtn.disabled = !(aiPrompt?.value.trim());
  }
}

function addExecuteTaskButton(bubble: HTMLElement, instruction: string, firstAction: Record<string, unknown>, tabId: number, pageUrl: string | undefined, selectedModel: string): void {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'ai-execute-action';
  button.textContent = 'Ejecutar tarea';
  bubble.appendChild(button);
  const status = document.createElement('div');
  status.className = 'ai-execute-status';
  status.setAttribute('role', 'status');
  bubble.appendChild(status);
  button.addEventListener('click', async () => {
    if (button.dataset.running === 'true') {
      agentStopRequested = true;
      agentFetchController?.abort();
      if (agentTabId !== null && agentReplaySessionId !== null) {
        void sendToTab(agentTabId, { type: 'replay-stop' }).catch(() => undefined);
      }
      button.disabled = true;
      button.textContent = 'Deteniendo…';
      return;
    }
    button.dataset.running = 'true';
    button.textContent = 'Detener tarea';
    status.textContent = '';
    const outcome = await runAgentTask(instruction, { action: firstAction, tabId, pageUrl }, selectedModel);
    button.dataset.running = 'false';
    button.disabled = true;
    button.textContent = outcome === 'completed' ? 'Tarea finalizada' : outcome === 'failed' ? 'Tarea falló' : 'Tarea detenida';
  });
}

async function runAgentTask(
  instruction: string,
  prepared?: { action: Record<string, unknown>; tabId: number; pageUrl?: string },
  selectedModel = aiModelSelect?.value ?? 'browseragent-local'
): Promise<'completed' | 'stopped' | 'failed'> {
  if (agentRunning) return 'failed';
  agentRunning = true;
  agentStopRequested = false;
  aiSendBtn && (aiSendBtn.disabled = true);
  aiRunBtn && (aiRunBtn.disabled = true);
  if (aiStopBtn) aiStopBtn.hidden = false;
  const history: string[] = [];
  let repeatSignature = '';
  let repeatCount = 0;
  const completedNavigation = new Set<string>();
  let lastModelAction: unknown = undefined;
  const thinking = showThinkingMessage('Leyendo el DOM y generando una acción');
  const startedAtMs = Date.now();
  const evaluation: InferenceEvaluation = {
    id: `inference_${startedAtMs}`, instruction, model: selectedModel,
    startedAt: new Date(startedAtMs).toISOString(), status: 'running', humanSuccess: null, steps: []
  };
  try {
    if (selectedModel === 'gemini-3.5-flash-lite' && !geminiReady) {
      throw new Error('Gemini no está disponible en el servidor local. Refresca la conexión tras reiniciarlo.');
    }
    const tab = await getActiveTab();
    if (prepared && (tab.id !== prepared.tabId || (prepared.pageUrl && tab.url !== prepared.pageUrl))) {
      throw new Error('Vuelve a la pestaña donde se preparó la acción antes de ejecutar la tarea.');
    }
    const origin = getHttpOrigin(tab.url);
    const replay = await readReplayState();
    if (replay && ['running', 'paused', 'awaiting-approval'].includes(replay.status)) {
      throw new Error('Hay una reproducción activa. Detenla antes de ejecutar una tarea nueva.');
    }
    agentTabId = tab.id;
    for (let stepNumber = 1; stepNumber <= MAX_AGENT_STEPS; stepNumber += 1) {
      if (agentStopRequested) throw new Error('Tarea detenida.');
      const currentTab = await chrome.tabs.get(tab.id);
      if (getHttpOrigin(currentTab.url) !== origin) throw new Error('La pestaña cambió de dominio; se detuvo la tarea.');
      thinking.update(`Paso ${stepNumber}: leyendo el DOM`);
      const domStarted = performance.now();
      const status = await sendToTab(tab.id, { type: 'get-status' });
      const domMs = Math.round(performance.now() - domStarted);
      assertSuccessfulResponse(status);
      if (!status.snapshot || typeof status.snapshot !== 'object') throw new Error('No se pudo leer el DOM actual.');
      const snapshot = status.snapshot as { page?: { url?: string }; elements?: unknown[] };
      let result: { action?: Record<string, unknown>; raw?: string; finished?: boolean; error?: string };
      let modelMs = 0;
      if (stepNumber === 1 && prepared) {
        result = { action: prepared.action };
      } else {
        thinking.update(`Paso ${stepNumber}: generando una acción`);
        result = {};
        for (let attempt = 0; attempt < 2; attempt += 1) {
          const controller = new AbortController();
          agentFetchController = controller;
          let modelTimedOut = false;
          const modelTimer = setTimeout(() => {
            modelTimedOut = true;
            controller.abort();
          }, 300_000);
          try {
            const modelStarted = performance.now();
            const focusedInstruction = attempt === 0 ? instruction : remainingProductObjective(instruction);
            const retryHistory = attempt === 0 ? history.slice(-4) : [
              ...history.slice(-3),
              'La última acción de navegación ya se ejecutó. Elige el producto o el siguiente control; no repitas esa navegación.'
            ];
            const response = await fetch(`${agentUrl()}/generate`, {
              method: 'POST',
              headers: agentHeaders(),
              body: JSON.stringify({ instruction: focusedInstruction, snapshot, history: retryHistory, model: selectedModel }),
              signal: controller.signal
            });
            result = await response.json() as typeof result;
            modelMs += performance.now() - modelStarted;
            lastModelAction = result.action ?? (result.raw ? { raw: result.raw } : undefined);
            if (!response.ok) throw new Error(result.error ?? `El modelo respondió HTTP ${response.status}.`);
          } catch (error) {
            if (modelTimedOut) throw new Error('El modelo tardó más de cinco minutos en responder. Se detuvo la tarea.');
            throw error;
          } finally {
            clearTimeout(modelTimer);
            agentFetchController = null;
          }
          if (!result.action || !isNavigationClick(result.action) || !completedNavigation.has(actionKey(result.action))) break;
          if (attempt === 1) {
            throw new Error(`El modelo volvió a elegir ${String(result.action.label ?? result.action.target)}. Se detuvo antes de repetir un clic que ya se ejecutó.`);
          }
        }
      }
      if (agentStopRequested) throw new Error('Tarea detenida.');
      if (result.finished) {
        if (history.length === 0) throw new Error('El modelo indicó fin antes de ejecutar una acción. No se verificó la tarea; vuelve a intentarlo.');
        evaluation.status = 'model_finished';
        appendAiMessage('assistant', `El modelo indicó que terminó tras ${stepNumber - 1} paso(s). Revisa la página para confirmar el resultado.`);
        setTextIfChanged(aiFeedback, 'Tarea terminada.');
        return 'completed';
      }
      if (!result.action) throw new Error('El modelo no devolvió una acción para el siguiente paso.');
      lastModelAction = result.action;
      const replayAction = Object.fromEntries(Object.entries(result.action).filter(([, value]) => value !== null));
      const signature = JSON.stringify([
        result.action.type, result.action.target, result.action.targetDescriptor,
        result.action.label, result.action.value
      ]);
      repeatCount = signature === repeatSignature ? repeatCount + 1 : 1;
      repeatSignature = signature;
      if (repeatCount > 4) throw new Error('El modelo repitió la misma acción cinco veces; se detuvo la tarea.');
      const now = new Date().toISOString();
      const trajectory = loadTrajectory(JSON.stringify({
        session_id: `agent_${Date.now()}_${stepNumber}`,
        name: `Agente · ${instruction.slice(0, 50)} · paso ${stepNumber}`,
        started_at: now,
        ended_at: now,
        page_url: snapshot.page?.url,
        steps: [{
          step_id: 1,
          timestamp: now,
          observation_before: { elements: snapshot.elements ?? [] },
          action: { ...replayAction, timestamp: now },
          observation_after: { elements: snapshot.elements ?? [] },
          change_summary: []
        }]
      }));
      thinking.update(`Paso ${stepNumber}: ejecutando ${String(result.action.type)}`);
      const replayStarted = performance.now();
      const started = await sendToTab(tab.id, {
        type: 'replay-start', trajectory, authorizedOrigin: origin, userAuthorized: true, tabId: tab.id
      });
      assertSuccessfulResponse(started);
      agentReplaySessionId = trajectory.session_id;
      const outcome = await waitForAgentReplay(trajectory.session_id);
      evaluation.steps.push({ step: stepNumber, action: result.action, domMs, modelMs: Math.round(modelMs),
        replayMs: Math.round(performance.now() - replayStarted), verified: outcome.verifiedSteps > 0,
        result: outcome.lastResult ?? outcome.error ?? outcome.status });
      if (outcome.status !== 'completed') throw new Error(outcome.error ?? `El paso ${stepNumber} no se completó.`);
      agentReplaySessionId = null;
      if (outcome.verifiedSteps < 1) {
        throw new Error(`El paso ${stepNumber} no produjo un cambio verificable; se detuvo la tarea.`);
      }
      history.push(`${String(result.action.type)} ${String(result.action.label ?? result.action.target ?? '')}: ${outcome.lastResult ?? 'ejecutado'}`);
      if (isNavigationClick(result.action)) completedNavigation.add(actionKey(result.action));
      await syncReplayUi();
      appendAiMessage('assistant', `Paso ${stepNumber}: ${String(result.action.type)} · ${String(result.action.label ?? result.action.target ?? 'objetivo')}. ${outcome.lastResult ?? ''} Tiempos: DOM ${formatDuration(domMs)}, modelo/red ${stepNumber === 1 && prepared ? 'acción preparada' : formatDuration(modelMs)}, ejecución ${formatDuration(evaluation.steps.at(-1)!.replayMs)}.`, result.action);
      if (stepNumber === 1 && isSingleClickRequest(instruction) && result.action.type === 'click') {
        evaluation.status = 'model_finished';
        appendAiMessage('assistant', `Clic ejecutado en ${String(result.action.label ?? result.action.target ?? 'el elemento')}.`);
        return 'completed';
      }
    }
    appendAiMessage('assistant', `Se alcanzó el límite de ${MAX_AGENT_STEPS} pasos. Revisa la página antes de continuar.`);
    evaluation.status = 'stopped';
    setTextIfChanged(aiFeedback, 'Límite de pasos alcanzado.');
    return 'stopped';
  } catch (error) {
    const stopped = agentStopRequested || (error instanceof DOMException && error.name === 'AbortError');
    const detail = stopped ? 'Tarea detenida.' : error instanceof Error ? error.message : String(error);
    evaluation.status = stopped ? 'stopped' : 'failed';
    evaluation.error = detail;
    appendAiMessage('assistant', detail, lastModelAction);
    setTextIfChanged(aiFeedback, detail);
    if (!stopped && agentTabId !== null && agentReplaySessionId !== null) {
      void sendToTab(agentTabId, { type: 'replay-stop' }).catch(() => undefined);
    }
    return stopped ? 'stopped' : 'failed';
  } finally {
    thinking.remove();
    evaluation.endedAt = new Date().toISOString();
    evaluation.durationMs = Date.now() - startedAtMs;
    saveInferenceEvaluation(evaluation);
    showInferenceReview(evaluation);
    agentRunning = false;
    agentStopRequested = false;
    agentTabId = null;
    agentReplaySessionId = null;
    agentFetchController = null;
    if (aiStopBtn) aiStopBtn.hidden = true;
    aiPrompt?.dispatchEvent(new Event('input', { bubbles: true }));
  }
}

async function waitForAgentReplay(sessionId: string): Promise<ReplayRuntimeState> {
  let deadline = Date.now() + 45_000;
  let needsAttention = false;
  while (Date.now() < deadline) {
    if (agentStopRequested) throw new Error('Tarea detenida.');
    const state = await readReplayState();
    if (state?.sessionId === sessionId) {
      if (state.status === 'completed' || state.status === 'stopped') return state;
      const ambiguous = state.status === 'failed' && state.candidateTargets.length > 1;
      if (state.status === 'awaiting-approval' || ambiguous) {
        if (!needsAttention) {
          needsAttention = true;
          deadline = Date.now() + 10 * 60_000;
          appendAiMessage('assistant', state.status === 'awaiting-approval'
            ? 'El siguiente paso requiere tu aprobación. Revísalo en Trayectorias para continuar.'
            : 'Hay varios objetivos posibles. Elige el correcto en Trayectorias para continuar.');
          activateTab(document.querySelector<HTMLButtonElement>('#tab-replay')!);
        }
      } else if (state.status === 'failed') {
        return state;
      }
    }
    await new Promise<void>((resolve) => setTimeout(resolve, 300));
  }
  throw new Error('El reproductor no confirmó el paso a tiempo; la tarea se detuvo.');
}

async function startVoiceRecording(): Promise<void> {
  if (micState !== 'ready') return;
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
    setTextIfChanged(aiFeedback, 'Este navegador no permite grabar audio desde la extensión.');
    return;
  }

  try {
    setMicButtonState('requesting');
    setTextIfChanged(aiFeedback, 'Esperando permiso para usar el micrófono…');
    microphoneStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (micSettingsBtn) micSettingsBtn.hidden = true;
    const mimeType = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4']
      .find((type) => MediaRecorder.isTypeSupported(type));
    const recorder = mimeType ? new MediaRecorder(microphoneStream, { mimeType }) : new MediaRecorder(microphoneStream);
    mediaRecorder = recorder;
    audioChunks = [];
    let captureFailed = false;

    recorder.addEventListener('dataavailable', (event) => {
      if (event.data.size > 0) audioChunks.push(event.data);
    });
    recorder.addEventListener('error', () => {
      captureFailed = true;
      releaseMicrophone();
      mediaRecorder = null;
      audioChunks = [];
      setMicButtonState('ready');
      setTextIfChanged(aiFeedback, 'Falló la grabación de audio. Revisa el micrófono e inténtalo de nuevo.');
    }, { once: true });
    recorder.addEventListener('stop', () => {
      const audio = new Blob(audioChunks, { type: recorder.mimeType || 'audio/webm' });
      audioChunks = [];
      releaseMicrophone();
      mediaRecorder = null;
      if (captureFailed) return;
      void transcribeVoice(audio);
    }, { once: true });
    recorder.start();
    setMicButtonState('recording');
    setTextIfChanged(aiFeedback, 'Grabando… pulsa el micrófono otra vez para detener y transcribir.');
  } catch (error) {
    releaseMicrophone();
    mediaRecorder = null;
    audioChunks = [];
    setMicButtonState('ready');
    const name = error instanceof DOMException ? error.name : '';
    const detail = name === 'NotAllowedError' || name === 'PermissionDeniedError'
      ? 'Chrome no mostró el permiso desde el panel. Abre la página de permiso de la extensión y pulsa “Permitir micrófono”.'
      : name === 'NotFoundError' || name === 'DevicesNotFoundError'
        ? 'No se encontró un micrófono conectado.'
        : error instanceof Error ? error.message : String(error);
    if (micSettingsBtn) micSettingsBtn.hidden = name !== 'NotAllowedError' && name !== 'PermissionDeniedError';
    setTextIfChanged(aiFeedback, detail);
  }
}

async function transcribeVoice(audio: Blob): Promise<void> {
  setMicButtonState('transcribing');
  setTextIfChanged(aiFeedback, 'Transcribiendo audio con Whisper de Groq…');
  try {
    const extension = audio.type.includes('mp4') ? 'm4a' : 'webm';
    const transcript = await transcribeWithGroq(audio, `recording.${extension}`);
    if (aiPrompt) {
      aiPrompt.value = [aiPrompt.value.trim(), transcript].filter(Boolean).join(' ');
      aiPrompt.dispatchEvent(new Event('input', { bubbles: true }));
    }
    setTextIfChanged(aiFeedback, 'Transcripción lista. Revisa el texto antes de enviarlo.');
  } catch (error) {
    setTextIfChanged(aiFeedback, error instanceof Error ? error.message : String(error));
  } finally {
    setMicButtonState('ready');
  }
}

function releaseMicrophone(): void {
  for (const track of microphoneStream?.getTracks() ?? []) track.stop();
  microphoneStream = null;
}

function setMicButtonState(state: MicState): void {
  micState = state;
  if (!aiMicBtn) return;
  const label = state === 'recording'
    ? 'Detener grabación'
    : state === 'requesting' ? 'Esperando permiso del micrófono'
    : state === 'transcribing'
      ? 'Transcribiendo audio'
      : 'Grabar voz';
  aiMicBtn.disabled = state === 'requesting' || state === 'transcribing';
  aiMicBtn.classList.toggle('is-recording', state === 'recording');
  aiMicBtn.setAttribute('aria-label', label);
  aiMicBtn.title = label;
}

async function syncUi(): Promise<void> {
  if (uiSyncInProgress) return;
  uiSyncInProgress = true;
  try {
    const state = await readState();
    const recording = Boolean(state.recording);
    const status = recording ? 'recording' : (state.status ?? 'idle');

    statusPill?.classList.toggle('recording', status === 'recording');
    statusPill?.classList.toggle('stopped', status === 'stopped');
    if (status === 'recording') {
      setTextIfChanged(statusPill, 'Grabando');
    } else if (status === 'stopped') {
      setTextIfChanged(statusPill, 'Detenida');
    } else {
      setTextIfChanged(statusPill, 'Lista');
    }

    setTextIfChanged(actionCount, String(state.session?.steps.length ?? 0));

    const startedAt = state.startedAt ? new Date(state.startedAt).getTime() : null;
    if (recording && startedAt) {
      const seconds = Math.floor((Date.now() - startedAt) / 1000);
      setTextIfChanged(recordingTime, formatTime(seconds));
    } else {
      setTextIfChanged(recordingTime, '00:00');
    }

    startBtn!.disabled = recording;
    stopBtn!.disabled = !recording;
    clearBtn!.disabled = recording || !(state.session?.steps.length);
    exportBtn!.disabled = !(state.session?.steps.length || selectedTrajectory());
    await syncReplayUi();
  } finally {
    uiSyncInProgress = false;
  }
}

async function toggleRecording(enabled: boolean): Promise<void> {
  setMessage('');
  try {
    const activeTab = await getActiveTab();
    const state = enabled ? null : await readState();
    const tabId = !enabled && state?.recordingTabId !== null && state?.recordingTabId !== undefined
      ? state.recordingTabId
      : activeTab.id;
    const response = await sendToTab(tabId, { type: 'toggle-recording', enabled, tabId: activeTab.id });
    assertSuccessfulResponse(response);
    if (!enabled) {
      const state = await readState();
      if (state.session && state.session.steps.length > 0) {
        await saveTrajectoryToLibrary(state.session);
        await refreshTrajectoryList(state.session);
        setMessage(`Grabación guardada con ${state.session.steps.length} acciones.`, 'success');
      } else {
        setMessage('Grabación detenida. No se registraron acciones.', 'success');
      }
    } else {
      await refreshTrajectoryList();
      setMessage('Grabación iniciada en la pestaña activa.', 'success');
    }
    await syncUi();
  } catch (error) {
    setMessage(error instanceof Error ? error.message : String(error));
  }
}

startBtn?.addEventListener('click', () => {
  void toggleRecording(true);
});

stopBtn?.addEventListener('click', () => {
  void toggleRecording(false);
});

exportBtn?.addEventListener('click', async () => {
  const session = selectedTrajectory() ?? (await readState()).session;
  if (!session) return;

  const filename = `trajectory_${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
  downloadJson(filename, session);
});

clearBtn?.addEventListener('click', async () => {
  if (!window.confirm('¿Limpiar la sesión actual? Las trayectorias guardadas no se eliminarán.')) return;
  setMessage('');
  try {
    const response = await sendToActiveTab({ type: 'clear-session' });
    assertSuccessfulResponse(response);
    await clearSession();
    await syncUi();
  } catch (error) {
    setMessage(error instanceof Error ? error.message : String(error));
  }
});

trajectoryFile?.addEventListener('change', async () => {
  const files = Array.from(trajectoryFile.files ?? []);
  if (files.length === 0) return;
  setMessage('');
  let imported = 0;
  let alreadyImported = 0;
  let lastImported: TrajectorySession | undefined;
  const errors: string[] = [];
  try {
    for (const file of files) {
      try {
        if (file.size > 2 * 1024 * 1024) throw new Error('el archivo supera el límite de 2 MB');
        const loadedTrajectory = loadTrajectory(await file.text());
        const fileName = file.name.replace(/\.json$/i, '').trim();
        let trajectory: TrajectorySession = {
          ...loadedTrajectory,
          // Exported files can contain a stale session name; the actual file
          // name is the reliable label when importing a JSON file.
          name: fileName || loadedTrajectory.name || undefined
        };
        const saved = await listSavedTrajectories();
        const sameContent = saved.find((entry) => JSON.stringify(entry.steps) === JSON.stringify(trajectory.steps));
        if (sameContent) {
          const namedEntry = trajectory.name && trajectory.name !== sameContent.name
            ? { ...sameContent, name: trajectory.name }
            : sameContent;
          if (namedEntry !== sameContent) await saveTrajectoryToLibrary(namedEntry);
          alreadyImported += 1;
          lastImported = namedEntry;
          continue;
        }
        if (saved.some((entry) => entry.session_id === trajectory.session_id)) {
          const baseId = trajectory.session_id.slice(0, 160);
          let suffix = Date.now();
          while (saved.some((entry) => entry.session_id === `${baseId}_import_${suffix}`)) suffix += 1;
          trajectory = { ...trajectory, session_id: `${baseId}_import_${suffix}` };
        }
        await saveTrajectoryToLibrary(trajectory);
        imported += 1;
        lastImported = trajectory;
      } catch (error) {
        errors.push(`${file.name}: ${error instanceof Error ? error.message : String(error)}`);
      }
    }
    await refreshTrajectoryList(lastImported);
    if (lastImported && trajectoryList) trajectoryList.value = lastImported.session_id;
    const summary = `${imported} importada(s), ${alreadyImported} ya existente(s), ${errors.length} con error.`;
    setMessage(errors.length > 0 ? `${summary} ${errors.join(' | ')}` : summary, errors.length > 0 ? 'error' : 'success');
  } catch (error) {
    setMessage(error instanceof Error ? error.message : String(error));
  } finally {
    trajectoryFile.value = '';
  }
});

trajectoryList?.addEventListener('change', () => {
  exportBtn!.disabled = !selectedTrajectory();
  deleteTrajectoryBtn!.disabled = !selectedTrajectory() || isCurrentRecordingTrajectory();
  void syncReplayUi();
});

deleteTrajectoryBtn?.addEventListener('click', async () => {
  const trajectory = selectedTrajectory();
  if (!trajectory || isCurrentRecordingTrajectory()) return;
  if (!window.confirm('¿Borrar esta trayectoria guardada? Esta acción no se puede deshacer.')) return;
  setMessage('');
  try {
    await deleteSavedTrajectory(trajectory.session_id);
    await refreshTrajectoryList();
    setMessage('Trayectoria borrada.', 'success');
  } catch (error) {
    setMessage(error instanceof Error ? error.message : String(error));
  }
});

deleteAllTrajectoriesBtn?.addEventListener('click', async () => {
  if (deleteAllTrajectoriesBtn.disabled) return;
  if (!window.confirm('¿Borrar todas las trayectorias guardadas? Esta acción no se puede deshacer.')) return;
  setMessage('');
  try {
    await clearSavedTrajectories();
    await refreshTrajectoryList();
    setMessage('Se borraron todas las trayectorias guardadas.', 'success');
  } catch (error) {
    setMessage(error instanceof Error ? error.message : String(error));
  }
});

playBtn?.addEventListener('click', async () => {
  if (playBtn.dataset.command === 'replay-resume') {
    await runReplayCommand('replay-resume');
    return;
  }
  setMessage('');
  try {
    const trajectory = selectedTrajectory();
    if (!trajectory) throw new Error('Selecciona o importa una trayectoria primero.');
    const tab = await getActiveTab();
    const origin = getHttpOrigin(tab.url);
    const response = await sendToTab(tab.id, {
      type: 'replay-start',
      trajectory,
      authorizedOrigin: origin,
      userAuthorized: true,
      tabId: tab.id
    });
    assertSuccessfulResponse(response);
    await syncReplayUi();
  } catch (error) {
    setMessage(error instanceof Error ? error.message : String(error));
  }
});

pauseBtn?.addEventListener('click', () => void runReplayCommand('replay-pause'));
stopReplayBtn?.addEventListener('click', () => void runReplayCommand('replay-stop'));
retryBtn?.addEventListener('click', () => void runReplayCommand('replay-retry'));
approveSensitiveBtn?.addEventListener('click', () => void runReplayCommand('replay-authorize-sensitive'));
chooseCandidateBtn?.addEventListener('click', () => {
  const candidateIndex = Number(candidateList?.value);
  if (!Number.isInteger(candidateIndex)) {
    setMessage('Selecciona el elemento correcto antes de continuar.');
    return;
  }
  void runReplayCommand('replay-select-candidate', { candidateIndex });
});

setInterval(() => {
  void syncUi().catch((error: unknown) => setMessage(error instanceof Error ? error.message : String(error)));
}, 1000);

void Promise.all([syncUi(), refreshTrajectoryList()]).catch((error: unknown) =>
  setMessage(error instanceof Error ? error.message : String(error))
);

function formatTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function setMessage(text: string, type: 'error' | 'success' = 'error'): void {
  if (!message || !messageText) return;
  setTextIfChanged(messageText, text);
  message.hidden = text.length === 0;
  message.classList.toggle('is-success', type === 'success');
}

function setTextIfChanged(element: HTMLElement | null, text: string): void {
  if (element && element.textContent !== text) element.textContent = text;
}

function activateTab(selectedTab: HTMLButtonElement, moveFocus = false): void {
  for (const tab of tabButtons) {
    const isSelected = tab === selectedTab;
    tab.setAttribute('aria-selected', String(isSelected));
    tab.tabIndex = isSelected ? 0 : -1;
    const panelId = tab.getAttribute('aria-controls');
    const panel = panelId ? document.getElementById(panelId) : null;
    if (panel) panel.hidden = !isSelected;
  }
  if (moveFocus) selectedTab.focus();
}

async function sendToActiveTab(payload: Record<string, unknown>): Promise<{ ok?: boolean; error?: string; replay?: ReplayRuntimeState }> {
  const tab = await getActiveTab();
  return sendToTab(tab.id, payload);
}

async function getActiveTab(): Promise<{ id: number; url?: string }> {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (typeof tab?.id !== 'number') throw new Error('No se encontró una pestaña activa.');
  return { id: tab.id, url: tab.url };
}

function tabExists(tabId: number): Promise<boolean> {
  return new Promise((resolve, reject) => {
    chrome.tabs.get(tabId, (tab) => {
      const error = chrome.runtime.lastError;
      if (error) {
        const message = error.message ?? 'No se pudo consultar la pestaña.';
        if (message.startsWith('No tab with id:')) {
          resolve(false);
          return;
        }
        reject(new Error(message));
        return;
      }
      resolve(typeof tab?.id === 'number');
    });
  });
}

function getHttpOrigin(url: string | undefined): string {
  if (!url) throw new Error('No se puede reproducir en esta página del navegador.');
  const parsed = new URL(url);
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Solo se permite reproducir en páginas HTTP/HTTPS autorizadas.');
  }
  return parsed.origin;
}

async function sendToTab(tabId: number, payload: Record<string, unknown>): Promise<{ ok?: boolean; error?: string; replay?: ReplayRuntimeState; snapshot?: unknown }> {
  let response: { ok?: boolean; error?: string } | undefined;
  try {
    response = await sendMessage(tabId, payload);
  } catch {
    await injectContentScript(tabId);
    response = await sendMessage(tabId, payload);
  }

  return response ?? {};
}

function assertSuccessfulResponse(response: { ok?: boolean; error?: string }): void {
  if (!response.ok) throw new Error(response.error ?? 'La pestaña no respondió a la extensión.');
}

function sendMessage(tabId: number, payload: Record<string, unknown>): Promise<{ ok?: boolean; error?: string; replay?: ReplayRuntimeState; snapshot?: unknown } | undefined> {
  return new Promise((resolve, reject) => {
    chrome.tabs.sendMessage(tabId, payload, (response) => {
      const error = chrome.runtime.lastError;
      if (error) {
        reject(new Error(error.message));
        return;
      }
      resolve(response);
    });
  });
}

async function runReplayCommand(type: string, extra: Record<string, unknown> = {}): Promise<void> {
  setMessage('');
  try {
    const state = await readReplayState();
    // A failed replay has already left the controller's run loop. Clear the
    // pending ambiguity locally instead of waiting for a page message that
    // may never be needed (or answered).
    if (type === 'replay-stop' && state?.status === 'failed') {
      await writeReplayState({
        ...state,
        status: 'stopped',
        currentAction: null,
        error: null,
        candidateTargets: [],
        approvalRequired: false,
        updatedAt: new Date().toISOString()
      });
      await syncReplayUi();
      return;
    }
    if (type === 'replay-stop' && state?.tabId !== null && state?.tabId !== undefined
      && !(await tabExists(state.tabId))) {
      await writeReplayState({
        ...state,
        status: 'stopped',
        tabId: null,
        currentAction: null,
        error: 'La pestaña que ejecutaba la reproducción se cerró.',
        candidateTargets: [],
        approvalRequired: false,
        updatedAt: new Date().toISOString()
      });
      setMessage('La pestaña de reproducción ya se cerró; la reproducción quedó marcada como detenida.');
      await syncReplayUi();
      return;
    }
    const tab = state?.tabId !== null && state?.tabId !== undefined
      ? state.tabId
      : (await getActiveTab()).id;
    const response = await sendToTab(tab, { type, ...extra });
    assertSuccessfulResponse(response);
    if (type === 'replay-stop' && state && response.replay?.status === 'idle') {
      // La página recargó su content script: el controlador nuevo está idle,
      // pero el último estado de la reproducción antigua sigue guardado.
      const latest = await readReplayState();
      if (latest?.sessionId === state.sessionId && !['completed', 'stopped'].includes(latest.status)) {
        await writeReplayState({
          ...latest,
          status: 'stopped',
          currentAction: null,
          error: null,
          candidateTargets: [],
          approvalRequired: false,
          updatedAt: new Date().toISOString()
        });
      }
    }
    await syncReplayUi();
  } catch (error) {
    setMessage(error instanceof Error ? error.message : String(error));
  }
}

async function refreshTrajectoryList(preferred?: TrajectorySession): Promise<void> {
  const [saved, current] = await Promise.all([listSavedTrajectories(), readState()]);
  recordingSessionId = current.recording ? current.session?.session_id ?? null : null;
  const entries = [...saved];
  if (current.recording && current.session && current.session.steps.length > 0) {
    entries.unshift(current.session);
  }
  if (preferred) entries.unshift(preferred);
  trajectories = Array.from(new Map(entries.map((entry) => [entry.session_id, entry])).values())
    .slice(0, 20);
  if (trajectoryCount) trajectoryCount.textContent = String(trajectories.length);
  deleteAllTrajectoriesBtn!.disabled = saved.length === 0 || current.recording;
  if (!trajectoryList) return;

  const previous = trajectoryList.value;
  trajectoryList.replaceChildren();
  if (trajectories.length === 0) {
    const emptyOption = document.createElement('option');
    emptyOption.value = '';
    emptyOption.textContent = 'No hay trayectorias guardadas';
    emptyOption.disabled = true;
    emptyOption.selected = true;
    trajectoryList.appendChild(emptyOption);
    deleteTrajectoryBtn!.disabled = true;
    return;
  }
  for (const trajectory of trajectories) {
    const option = document.createElement('option');
    option.value = trajectory.session_id;
    option.textContent = `${trajectory.name || trajectory.session_id} — ${trajectory.steps.length} pasos`;
    trajectoryList.appendChild(option);
  }
  if (trajectories.some((entry) => entry.session_id === previous)) {
    trajectoryList.value = previous;
  } else {
    trajectoryList.value = trajectories[0].session_id;
  }
  deleteTrajectoryBtn!.disabled = !selectedTrajectory() || isCurrentRecordingTrajectory();
  exportBtn!.disabled = !(current.session?.steps.length || selectedTrajectory());
}

function selectedTrajectory(): TrajectorySession | undefined {
  return trajectories.find((entry) => entry.session_id === trajectoryList?.value);
}

function isCurrentRecordingTrajectory(): boolean {
  return selectedTrajectory()?.session_id === recordingSessionId;
}

async function syncReplayUi(): Promise<void> {
  const state = await readReplayState();
  const current: ReplayRuntimeState = state ?? {
    status: 'idle',
    sessionId: null,
    tabId: null,
    currentStep: 0,
    totalSteps: 0,
    completedSteps: 0,
    verifiedSteps: 0,
    currentAction: null,
    error: null,
    lastResult: null,
    candidateTargets: [],
    approvalRequired: false,
    updatedAt: ''
  };
  const inProgress = current.status === 'running';
  const isPaused = current.status === 'paused';
  const candidateTargets = Array.isArray(current.candidateTargets) ? current.candidateTargets : [];
  const progressMax = Math.max(1, current.totalSteps);
  if (replayProgress) {
    if (replayProgress.max !== progressMax) replayProgress.max = progressMax;
    if (replayProgress.value !== current.completedSteps) replayProgress.value = current.completedSteps;
  }
  const statusLabels: Record<ReplayRuntimeState['status'], string> = {
    idle: 'Lista para reproducir',
    running: 'Reproduciendo',
    paused: 'En pausa',
    'awaiting-approval': 'Esperando autorización',
    failed: 'Detenida por error',
    stopped: 'Detenida',
    completed: 'Finalizada'
  };
  const progressLabel = current.totalSteps > 0
    ? `${statusLabels[current.status]} · ${current.completedSteps} / ${current.totalSteps} pasos · ${current.verifiedSteps} verificados`
    : statusLabels[current.status];
  setTextIfChanged(replayProgressLabel, progressLabel);
  setTextIfChanged(replayCurrent, current.currentAction ? `Acción actual: ${current.currentAction}` : '');
  setTextIfChanged(replayResult, current.lastResult ?? '');
  setTextIfChanged(replayLog, current.error ?? '');
  playBtn!.dataset.command = isPaused ? 'replay-resume' : 'replay-start';
  playBtn!.setAttribute('aria-label', isPaused ? 'Continuar reproducción' : 'Reproducir');
  playBtn!.title = isPaused ? 'Continuar' : 'Reproducir';
  const candidateSignature = JSON.stringify(candidateTargets);
  if (candidateSignature !== lastCandidateSignature) {
    lastCandidateSignature = candidateSignature;
    candidateList!.replaceChildren();
    for (const candidate of candidateTargets) {
      const option = document.createElement('option');
      option.value = String(candidate.index);
      option.textContent = [
        `${candidate.index + 1}. <${candidate.tag}> ${candidate.label}`,
        candidate.context ? `Contexto: ${candidate.context}` : ''
      ].filter(Boolean).join(' — ');
      candidateList!.appendChild(option);
    }
  }
  candidateLabel!.parentElement?.classList.toggle('has-candidates', candidateTargets.length > 1);
  playBtn!.disabled = inProgress || current.status === 'awaiting-approval'
    || !selectedTrajectory();
  pauseBtn!.disabled = !inProgress;
  stopReplayBtn!.disabled = ['idle', 'completed', 'stopped'].includes(current.status);
  retryBtn!.hidden = current.status !== 'failed' || candidateTargets.length > 1;
  chooseCandidateBtn!.disabled = current.status !== 'failed' || candidateTargets.length < 2;
  approveSensitiveBtn!.hidden = !current.approvalRequired;
  startBtn!.disabled = startBtn!.disabled || inProgress || current.status === 'awaiting-approval';
  if (current.updatedAt && current.updatedAt !== lastReplayUpdate) {
    lastReplayUpdate = current.updatedAt;
    if (current.status === 'completed') {
      setMessage('Reproducción finalizada. El resultado de la tarea requiere inspección en la página.');
    }
  }
}

function injectContentScript(tabId: number): Promise<void> {
  return new Promise((resolve, reject) => {
    chrome.scripting.executeScript({ target: { tabId }, files: ['content/index.js'] }, () => {
      const error = chrome.runtime.lastError;
      if (error) {
        reject(new Error(`No se puede grabar en esta página: ${error.message}`));
        return;
      }
      resolve();
    });
  });
}
