import { DomRecorder, attachRecorderListeners } from './recorder';
import { serializeDom } from './dom-serializer';
import { readState } from '../storage/trajectory-store';
import { ReplayController } from '../replay/replay-controller';

const recorder = new DomRecorder();
const replayController = new ReplayController();

attachRecorderListeners(recorder);

const initialized = readState().then(async (state) => {
  if (state.recording) {
    await recorder.start(state.recordingTabId ?? undefined, true);
  }
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  const operation = initialized.then(async () => {
    if (message.type === 'toggle-recording') {
      if (message.enabled) {
        if (replayController.getState().status === 'running') {
          throw new Error('Detén la reproducción antes de iniciar una grabación.');
        }
        await recorder.start(typeof message.tabId === 'number' ? message.tabId : undefined);
        return { ok: true, status: 'recording' };
      }
      await recorder.stop();
      return { ok: true, status: 'stopped' };
    }

    if (message.type === 'get-status') {
      return { ok: true, status: recorder.getStatus() ? 'recording' : 'stopped', snapshot: serializeDom() };
    }

    if (message.type === 'clear-session') {
      await replayController.stop();
      await recorder.clear();
      return { ok: true };
    }

    if (message.type === 'replay-start') {
      const state = await readState();
      if (state.recording) throw new Error('Detén la grabación antes de iniciar una reproducción.');
      const replay = await replayController.start(
        message.trajectory,
        message.authorizedOrigin,
        message.userAuthorized === true,
        typeof message.tabId === 'number' ? message.tabId : undefined
      );
      return { ok: true, replay };
    }

    if (message.type === 'replay-pause') {
      return { ok: true, replay: await replayController.pause() };
    }

    if (message.type === 'replay-resume') {
      return { ok: true, replay: await replayController.resume() };
    }

    if (message.type === 'replay-stop') {
      return { ok: true, replay: await replayController.stop() };
    }

    if (message.type === 'replay-retry') {
      return { ok: true, replay: await replayController.retry() };
    }

    if (message.type === 'replay-authorize-sensitive') {
      return { ok: true, replay: await replayController.authorizeSensitiveStepOnce() };
    }

    if (message.type === 'replay-select-candidate') {
      if (typeof message.candidateIndex !== 'number' || !Number.isInteger(message.candidateIndex)) {
        throw new Error('Selecciona uno de los objetivos ambiguos.');
      }
      return { ok: true, replay: await replayController.selectAmbiguousCandidate(message.candidateIndex) };
    }

    if (message.type === 'replay-get-status') {
      return { ok: true, replay: replayController.getState() };
    }

    return { ok: false, error: 'Unsupported message' };
  });

  operation.then(sendResponse).catch((error: unknown) => {
    sendResponse({ ok: false, error: error instanceof Error ? error.message : String(error) });
  });

  return true;
});
