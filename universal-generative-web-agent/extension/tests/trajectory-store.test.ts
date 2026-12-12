import {
  appendStep,
  clearSavedTrajectories,
  deleteSavedTrajectory,
  listSavedTrajectories,
  readReplayState,
  readState,
  readSession,
  saveSession,
  saveTrajectoryToLibrary,
  writeState
} from '../storage/trajectory-store';
import type { TrajectorySession } from '../shared/types';
import { STORAGE_KEYS } from '../shared/constants';

describe('trajectory store', () => {
  let store: Map<string, unknown>;

  beforeEach(() => {
    store = new Map<string, unknown>();
    Object.defineProperty(globalThis, 'chrome', {
      value: {
        runtime: { lastError: undefined },
        storage: {
          local: {
            get: (keys: string | string[], callback: (items: Record<string, unknown>) => void) => {
              const list = Array.isArray(keys) ? keys : [keys];
              const result: Record<string, unknown> = {};
              for (const key of list) {
                if (store.has(key)) result[key] = store.get(key);
              }
              callback(result);
            },
            set: (items: Record<string, unknown>, callback: () => void) => {
              Object.entries(items).forEach(([key, value]) => store.set(key, value));
              callback();
            },
            remove: (keys: string | string[], callback: () => void) => {
              const list = Array.isArray(keys) ? keys : [keys];
              list.forEach((key) => store.delete(key));
              callback();
            }
          }
        }
      },
      configurable: true
    });
  });

  it('stores and reads a trajectory session', async () => {
    const session: TrajectorySession = {
      session_id: 'session_123',
      started_at: new Date().toISOString(),
      ended_at: null,
      steps: [
        {
          step_id: 1,
          timestamp: new Date().toISOString(),
          observation_before: { elements: [] },
          action: {
            type: 'click',
            target: 'e1',
            label: 'Nuevo cliente',
            text: 'Nuevo cliente',
            timestamp: new Date().toISOString()
          },
          observation_after: { elements: [] },
          change_summary: ['Interaction observed']
        }
      ]
    };

    await saveSession(session);
    const result = await readSession();

    expect(result).toMatchObject({ session_id: 'session_123' });
  });

  it('appends a new step to a stored session', async () => {
    const initial = {
      session_id: 'session_001',
      started_at: new Date().toISOString(),
      ended_at: null,
      steps: []
    };

    await saveSession(initial);
    await appendStep({
      step_id: 1,
      timestamp: new Date().toISOString(),
      observation_before: { elements: [] },
      action: {
        type: 'submit',
        target: 'e2',
        label: 'Guardar',
        text: 'Guardar',
        timestamp: new Date().toISOString()
      },
      observation_after: { elements: [] },
      change_summary: ['Interaction observed']
    });

    const result = await readSession();
    expect(result?.steps).toHaveLength(1);
  });

  it('persists imported trajectories in the local library', async () => {
    const trajectory: TrajectorySession = {
      session_id: 'imported-session',
      started_at: new Date().toISOString(),
      ended_at: null,
      steps: []
    };

    await saveTrajectoryToLibrary(trajectory);

    expect(await listSavedTrajectories()).toEqual([trajectory]);
  });

  it('deletes only the selected saved trajectory', async () => {
    const first: TrajectorySession = {
      session_id: 'first-session',
      started_at: new Date().toISOString(),
      ended_at: null,
      steps: []
    };
    const second: TrajectorySession = {
      session_id: 'second-session',
      started_at: new Date().toISOString(),
      ended_at: null,
      steps: []
    };

    await saveTrajectoryToLibrary(first);
    await saveTrajectoryToLibrary(second);
    await deleteSavedTrajectory(first.session_id);

    expect(await listSavedTrajectories()).toEqual([second]);
  });

  it('clears the saved trajectory library without touching the current session', async () => {
    const saved: TrajectorySession = {
      session_id: 'saved-session',
      started_at: new Date().toISOString(),
      ended_at: null,
      steps: []
    };
    const current: TrajectorySession = {
      session_id: 'current-session',
      started_at: new Date().toISOString(),
      ended_at: null,
      steps: []
    };
    await saveTrajectoryToLibrary(saved);
    await saveSession(current);

    await clearSavedTrajectories();

    expect(await listSavedTrajectories()).toEqual([]);
    expect(await readSession()).toEqual(current);
  });

  it('stores the tab associated with an active recording and clears it on stop', async () => {
    await writeState({ recording: true, recordingTabId: 17, status: 'recording' });
    expect(await readState()).toMatchObject({ recording: true, recordingTabId: 17 });

    await writeState({ recording: false, recordingTabId: null, status: 'stopped' });
    expect(await readState()).toMatchObject({ recording: false, recordingTabId: null });
  });

  it('fills defaults when reading a replay state saved by an older extension version', async () => {
    store.set(STORAGE_KEYS.replay, {
      status: 'failed',
      sessionId: 'old-replay',
      currentStep: 3,
      totalSteps: 8,
      completedSteps: 3
    });

    const state = await readReplayState();

    expect(state).toMatchObject({
      status: 'failed',
      sessionId: 'old-replay',
      currentStep: 3,
      totalSteps: 8,
      candidateTargets: [],
      approvalRequired: false
    });
  });
});
