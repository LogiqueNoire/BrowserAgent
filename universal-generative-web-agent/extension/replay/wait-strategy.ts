export interface WaitOptions {
  timeoutMs?: number;
  quietMs?: number;
  signal?: AbortSignal;
}

export interface WaitResult {
  changed: boolean;
  timedOut: boolean;
}

export function waitForDomSettled(root: Node = document.body, options: WaitOptions = {}): Promise<WaitResult> {
  const timeoutMs = options.timeoutMs ?? 2500;
  const quietMs = options.quietMs ?? 250;

  return new Promise((resolve) => {
    if (options.signal?.aborted) {
      resolve({ changed: false, timedOut: false });
      return;
    }

    let changed = false;
    let quietTimer: ReturnType<typeof setTimeout> | null = null;
    let timeoutTimer: ReturnType<typeof setTimeout> | null = null;
    let finished = false;

    const observer = new MutationObserver(() => {
      changed = true;
      if (quietTimer !== null) clearTimeout(quietTimer);
      quietTimer = setTimeout(() => finish(false), quietMs);
    });

    function finish(timedOut: boolean): void {
      if (finished) return;
      finished = true;
      if (quietTimer !== null) clearTimeout(quietTimer);
      if (timeoutTimer !== null) clearTimeout(timeoutTimer);
      observer.disconnect();
      options.signal?.removeEventListener('abort', onAbort);
      resolve({ changed, timedOut });
    }

    const onAbort = (): void => finish(false);
    observer.observe(root, { subtree: true, childList: true, attributes: true, characterData: true });
    quietTimer = setTimeout(() => finish(false), quietMs);
    timeoutTimer = setTimeout(() => finish(true), timeoutMs);
    options.signal?.addEventListener('abort', onAbort, { once: true });
    if (options.signal?.aborted) onAbort();
  });
}
