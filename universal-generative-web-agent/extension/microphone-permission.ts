export {};

const grantButton = document.querySelector<HTMLButtonElement>('#grant-microphone');
const settingsButton = document.querySelector<HTMLButtonElement>('#open-settings');
const status = document.querySelector<HTMLParagraphElement>('#status');

settingsButton?.addEventListener('click', () => {
  const extensionOrigin = chrome.runtime.getURL('').replace(/\/$/, '');
  const settingsUrl = `chrome://settings/content/siteDetails?site=${encodeURIComponent(extensionOrigin)}`;
  chrome.tabs.create({ url: settingsUrl });
});

grantButton?.addEventListener('click', async () => {
  grantButton.disabled = true;
  if (status) {
    status.dataset.kind = '';
    status.textContent = 'Esperando la respuesta de Chrome…';
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    for (const track of stream.getTracks()) track.stop();
    if (status) {
      status.dataset.kind = 'success';
      status.textContent = 'Permiso concedido. Vuelve al panel de BrowserAgent y pulsa el micrófono para grabar.';
    }
    grantButton.textContent = 'Permiso concedido';
  } catch (error) {
    const name = error instanceof DOMException ? error.name : '';
    const detail = name === 'NotAllowedError' || name === 'PermissionDeniedError'
      ? 'Chrome rechazó la solicitud. Revisa el permiso de micrófono específico de BrowserAgent.'
      : name === 'NotFoundError' || name === 'DevicesNotFoundError'
        ? 'No se encontró un micrófono conectado.'
        : error instanceof Error ? error.message : String(error);
    if (status) {
      status.dataset.kind = 'error';
      status.textContent = detail;
    }
    if (settingsButton) settingsButton.hidden = name !== 'NotAllowedError' && name !== 'PermissionDeniedError';
    grantButton.disabled = false;
  }
});
