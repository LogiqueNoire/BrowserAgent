import { MAX_SAVED_TRAJECTORIES, STORAGE_KEYS } from '../shared/constants';
import type { ChromeStorageState, ReplayRuntimeState, TrajectorySession } from '../shared/types';

function getChromeStorage(): typeof chrome.storage.local {
  if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.local) {
    throw new Error('chrome.storage.local is not available in this environment');
  }

  return chrome.storage.local;
}

export async function readSession(): Promise<TrajectorySession | null> {
  const storage = getChromeStorage();

  return new Promise((resolve, reject) => {
    storage.get(STORAGE_KEYS.session, (items: Record<string, unknown>) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }
      const value = items[STORAGE_KEYS.session] as TrajectorySession | undefined;
      resolve(value ?? null);
    });
  });
}

export async function saveSession(session: TrajectorySession): Promise<void> {
  const storage = getChromeStorage();

  await new Promise<void>((resolve, reject) => {
    storage.set({ [STORAGE_KEYS.session]: session }, () => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }
      resolve();
    });
  });
}

export async function appendStep(step: TrajectorySession['steps'][number]): Promise<TrajectorySession> {
  const session = (await readSession()) ?? createEmptySession();
  const nextSession: TrajectorySession = {
    ...session,
    ended_at: null,
    steps: [...session.steps, step]
  };

  await saveSession(nextSession);
  return nextSession;
}

export async function clearSession(): Promise<void> {
  const storage = getChromeStorage();

  await new Promise<void>((resolve, reject) => {
    storage.remove([
      STORAGE_KEYS.session,
      STORAGE_KEYS.recording,
      STORAGE_KEYS.recordingTabId,
      STORAGE_KEYS.startedAt,
      STORAGE_KEYS.status,
      STORAGE_KEYS.lastUpdated
    ], () => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }
      resolve();
    });
  });
}

export async function listSavedTrajectories(): Promise<TrajectorySession[]> {
  const storage = getChromeStorage();
  return new Promise((resolve, reject) => {
    storage.get(STORAGE_KEYS.trajectories, (items: Record<string, unknown>) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }
      const entries = items[STORAGE_KEYS.trajectories];
      resolve(Array.isArray(entries) ? entries as TrajectorySession[] : []);
    });
  });
}

export async function saveTrajectoryToLibrary(session: TrajectorySession): Promise<void> {
  const storage = getChromeStorage();
  const existing = await listSavedTrajectories();
  const next = [session, ...existing.filter((item) => item.session_id !== session.session_id)]
    .slice(0, MAX_SAVED_TRAJECTORIES);

  await new Promise<void>((resolve, reject) => {
    storage.set({ [STORAGE_KEYS.trajectories]: next }, () => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }
      resolve();
    });
  });
}

export async function deleteSavedTrajectory(sessionId: string): Promise<void> {
  const storage = getChromeStorage();
  const existing = await listSavedTrajectories();
  const next = existing.filter((item) => item.session_id !== sessionId);

  await new Promise<void>((resolve, reject) => {
    storage.set({ [STORAGE_KEYS.trajectories]: next }, () => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }
      resolve();
    });
  });
}

export async function clearSavedTrajectories(): Promise<void> {
  const storage = getChromeStorage();

  await new Promise<void>((resolve, reject) => {
    storage.remove(STORAGE_KEYS.trajectories, () => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }
      resolve();
    });
  });
}

export async function readReplayState(): Promise<ReplayRuntimeState | null> {
  const storage = getChromeStorage();
  return new Promise((resolve, reject) => {
    storage.get(STORAGE_KEYS.replay, (items: Record<string, unknown>) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }
      resolve(normalizeReplayState(items[STORAGE_KEYS.replay]));
    });
  });
}

function normalizeReplayState(value: unknown): ReplayRuntimeState | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const state = value as Partial<ReplayRuntimeState>;
  const validStatuses: ReplayRuntimeState['status'][] = [
    'idle', 'running', 'paused', 'awaiting-approval', 'failed', 'stopped', 'completed'
  ];
  const candidateTargets = Array.isArray(state.candidateTargets)
    ? state.candidateTargets.filter((candidate) =>
        candidate && Number.isInteger(candidate.index)
        && typeof candidate.tag === 'string'
        && typeof candidate.label === 'string'
      ).map((candidate) => ({
        index: candidate.index,
        tag: candidate.tag,
        label: candidate.label,
        context: typeof candidate.context === 'string' ? candidate.context : undefined
      }))
    : [];

  return {
    status: validStatuses.includes(state.status as ReplayRuntimeState['status']) ? state.status! : 'idle',
    sessionId: typeof state.sessionId === 'string' ? state.sessionId : null,
    tabId: typeof state.tabId === 'number' ? state.tabId : null,
    currentStep: finiteNumberOr(state.currentStep, 0),
    totalSteps: finiteNumberOr(state.totalSteps, 0),
    completedSteps: finiteNumberOr(state.completedSteps, 0),
    verifiedSteps: finiteNumberOr(state.verifiedSteps, 0),
    currentAction: typeof state.currentAction === 'string' ? state.currentAction : null,
    error: typeof state.error === 'string' ? state.error : null,
    lastResult: typeof state.lastResult === 'string' ? state.lastResult : null,
    candidateTargets,
    approvalRequired: state.approvalRequired === true,
    updatedAt: typeof state.updatedAt === 'string' ? state.updatedAt : ''
  };
}

function finiteNumberOr(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

export async function writeReplayState(state: ReplayRuntimeState): Promise<void> {
  const storage = getChromeStorage();
  await new Promise<void>((resolve, reject) => {
    storage.set({ [STORAGE_KEYS.replay]: state }, () => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }
      resolve();
    });
  });
}

export function createEmptySession(pageUrl?: string): TrajectorySession {
  const startedAt = new Date().toISOString();

  return {
    session_id: `session_${Date.now()}`,
    started_at: startedAt,
    ended_at: null,
    page_url: pageUrl,
    steps: []
  };
}

export async function readState(): Promise<ChromeStorageState> {
  const storage = getChromeStorage();

  return new Promise((resolve, reject) => {
    storage.get([
      STORAGE_KEYS.session,
      STORAGE_KEYS.recording,
      STORAGE_KEYS.recordingTabId,
      STORAGE_KEYS.startedAt,
      STORAGE_KEYS.status,
      STORAGE_KEYS.lastUpdated
    ], (items: Record<string, unknown>) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }
      const recordingTabId = items[STORAGE_KEYS.recordingTabId];
      resolve({
        session: (items[STORAGE_KEYS.session] as TrajectorySession | undefined) ?? null,
        recording: Boolean(items[STORAGE_KEYS.recording]),
        recordingTabId: typeof recordingTabId === 'number' ? recordingTabId : null,
        startedAt: (items[STORAGE_KEYS.startedAt] as string | undefined) ?? null,
        status: ((items[STORAGE_KEYS.status] as string | undefined) ?? 'idle') as ChromeStorageState['status'],
        lastUpdated: (items[STORAGE_KEYS.lastUpdated] as string | undefined) ?? null
      });
    });
  });
}

export async function writeState(partial: Partial<ChromeStorageState>): Promise<void> {
  const storage = getChromeStorage();
  const nextState = { ...await readState(), ...partial };

  await new Promise<void>((resolve, reject) => {
    storage.set({
      [STORAGE_KEYS.recording]: nextState.recording,
      [STORAGE_KEYS.recordingTabId]: nextState.recordingTabId,
      [STORAGE_KEYS.startedAt]: nextState.startedAt,
      [STORAGE_KEYS.status]: nextState.status,
      [STORAGE_KEYS.lastUpdated]: nextState.lastUpdated ?? new Date().toISOString(),
      [STORAGE_KEYS.session]: nextState.session
    }, () => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }
      resolve();
    });
  });
}
