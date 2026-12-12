import type { ReplayRuntimeState } from '../shared/types';

void chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch((error: unknown) => {
  console.error('No se pudo configurar la apertura del panel lateral.', error);
});

chrome.tabs.onRemoved.addListener((tabId) => {
  chrome.storage.local.get('dom_agent_replay', (items: Record<string, unknown>) => {
    if (chrome.runtime.lastError) {
      console.error('No se pudo leer el estado de reproducción al cerrar una pestaña.', chrome.runtime.lastError.message);
      return;
    }
    const state = items.dom_agent_replay as ReplayRuntimeState | undefined;
    if (!state || state.tabId !== tabId || !['running', 'paused', 'awaiting-approval'].includes(state.status)) return;
    chrome.storage.local.set({
      dom_agent_replay: {
        ...state,
        status: 'stopped',
        tabId: null,
        currentAction: null,
        error: 'La pestaña que ejecutaba la reproducción se cerró.',
        candidateTargets: [],
        approvalRequired: false,
        updatedAt: new Date().toISOString()
      }
    }, () => {
      if (chrome.runtime.lastError) {
        console.error('No se pudo marcar la reproducción como detenida.', chrome.runtime.lastError.message);
      }
    });
  });
});

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.set({
    dom_agent_recording: false,
    dom_agent_status: 'idle',
    dom_agent_started_at: null,
    dom_agent_last_updated: null
  });
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'start-recording') {
    chrome.storage.local.set({
      dom_agent_recording: true,
      dom_agent_status: 'recording',
      dom_agent_started_at: new Date().toISOString(),
      dom_agent_last_updated: new Date().toISOString()
    }, () => {
      sendResponse({ ok: true, status: 'recording' });
    });
    return true;
  }

  if (message.type === 'stop-recording') {
    chrome.storage.local.set({
      dom_agent_recording: false,
      dom_agent_status: 'stopped',
      dom_agent_last_updated: new Date().toISOString()
    }, () => {
      sendResponse({ ok: true, status: 'stopped' });
    });
    return true;
  }

  if (message.type === 'clear-session') {
    chrome.storage.local.remove([
      'dom_agent_session',
      'dom_agent_recording',
      'dom_agent_status',
      'dom_agent_started_at',
      'dom_agent_last_updated'
    ], () => {
      sendResponse({ ok: true });
    });
    return true;
  }

  return false;
});
