import { createMutationSummary, setupMutationTracker } from './mutation-tracker';
import { serializeDom } from './dom-serializer';
import { buildRecorderAction, captureUserAction, getSubmitterTarget } from './event-capture';
import { createEmptySession, readSession, readState, saveSession, writeState } from '../storage/trajectory-store';
import type { StepRecord, TrajectorySession } from '../shared/types';

export class DomRecorder {
  private isRecording = false;
  private session: TrajectorySession | null = null;
  private mutationObserver: MutationObserver | null = null;
  private stepCounter = 0;
  private recordQueue: Promise<void> = Promise.resolve();
  private pendingMutations: MutationRecord[] = [];
  private pendingInputs = new Map<Element, { event: Event; timer: ReturnType<typeof setTimeout> }>();
  private recentClickTarget: Element | null = null;
  private recentClickTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.session = createEmptySession(window.location.href);
  }

  async start(recordingTabId?: number, resumeExistingSession = false): Promise<void> {
    this.session = resumeExistingSession
      ? (await readSession()) ?? createEmptySession(window.location.href)
      : createEmptySession(window.location.href);
    this.session.page_url ??= window.location.href;
    this.stepCounter = this.session.steps.length + 1;
    this.ensureMutationObserver();
    this.isRecording = true;
    const state = await readState();
    await writeState({
      recording: true,
      recordingTabId: recordingTabId ?? state.recordingTabId,
      status: 'recording',
      startedAt: new Date().toISOString(),
      lastUpdated: new Date().toISOString(),
      session: this.session
    });
  }

  async stop(): Promise<void> {
    await this.flushPendingInputs();
    await this.recordQueue;
    this.isRecording = false;
    this.clearRecentClickTarget();
    if (this.mutationObserver) {
      this.mutationObserver.disconnect();
      this.mutationObserver = null;
    }
    if (this.session) this.session.ended_at = new Date().toISOString();
    await writeState({
      recording: false,
      recordingTabId: null,
      status: 'stopped',
      lastUpdated: new Date().toISOString(),
      session: this.session
    });
  }

  async clear(): Promise<void> {
    this.isRecording = false;
    this.stepCounter = 0;
    for (const pending of this.pendingInputs.values()) clearTimeout(pending.timer);
    this.pendingInputs.clear();
    await this.recordQueue;
    this.pendingMutations = [];
    this.clearRecentClickTarget();
    this.session = null;
    if (this.mutationObserver) {
      this.mutationObserver.disconnect();
      this.mutationObserver = null;
    }
    await saveSession(createEmptySession(window.location.href));
  }

  handleEvent(event: Event): void {
    if (!this.isRecording) {
      return;
    }

    const possibleAction = captureUserAction(event);
    if (!possibleAction || !possibleAction.target) {
      return;
    }
    if (event.type === 'submit' && getSubmitterTarget(event) === this.recentClickTarget) {
      return;
    }
    if (event.type === 'click') this.rememberRecentClickTarget(possibleAction.target);
    if (event.type === 'input' && isTextEntryTarget(possibleAction.target)) {
      this.queueInput(possibleAction.target, event);
      return;
    }

    const action = buildRecorderAction(event, possibleAction.target);
    if (!action) return;
    this.enqueueRecord(event, possibleAction, action, serializeDom());
  }

  private queueInput(target: Element, event: Event): void {
    const previous = this.pendingInputs.get(target);
    if (previous) clearTimeout(previous.timer);
    const timer = setTimeout(() => {
      this.pendingInputs.delete(target);
      const action = captureUserAction(event, target);
      if (!action) return;
      const recorderAction = buildRecorderAction(event, target);
      if (recorderAction) this.enqueueRecord(event, action, recorderAction, serializeDom());
    }, 400);
    this.pendingInputs.set(target, { event, timer });
  }

  private async flushPendingInputs(): Promise<void> {
    const pending = Array.from(this.pendingInputs.values());
    for (const entry of pending) clearTimeout(entry.timer);
    this.pendingInputs.clear();
    for (const { event } of pending) {
      const action = captureUserAction(event);
      if (!action?.target) continue;
      const recorderAction = buildRecorderAction(event, action.target);
      if (recorderAction) this.enqueueRecord(event, action, recorderAction, serializeDom());
    }
    await this.recordQueue;
  }

  private enqueueRecord(
    event: Event,
    captured: NonNullable<ReturnType<typeof captureUserAction>>,
    action: NonNullable<ReturnType<typeof buildRecorderAction>>,
    before: ReturnType<typeof serializeDom>
  ): void {
    this.recordQueue = this.recordQueue.then(async () => {
      if (!this.isRecording) return;
      await new Promise((resolve) => setTimeout(resolve, 50));
      const after = serializeDom();
      const mutations = this.pendingMutations.splice(0);
      const record: StepRecord = {
        step_id: this.stepCounter,
        timestamp: action.timestamp,
        observation_before: { elements: before.elements },
        action,
        observation_after: { elements: after.elements },
        change_summary: [
          `Target: ${captured.target?.tagName.toLowerCase() ?? 'unknown'}`,
          ...createMutationSummary(mutations)
        ]
      };

      this.stepCounter += 1;
      this.session = this.session ?? createEmptySession(window.location.href);
      this.session.steps.push(record);
      this.session.ended_at = null;
      await Promise.all([
        saveSession(this.session),
        writeState({
          lastUpdated: new Date().toISOString(),
          session: this.session,
          status: 'recording'
        })
      ]);
    }).catch((error: unknown) => {
      console.error('Failed to record a browser interaction.', error);
    });
  }

  private ensureMutationObserver(): void {
    if (this.mutationObserver) return;
    this.mutationObserver = setupMutationTracker((records) => {
      if (!this.isRecording) return;
      this.pendingMutations.push(...records);
    });
  }

  getStatus(): boolean {
    return this.isRecording;
  }

  private rememberRecentClickTarget(target: Element): void {
    if (this.recentClickTimer) clearTimeout(this.recentClickTimer);
    this.recentClickTarget = target;
    this.recentClickTimer = setTimeout(() => {
      this.recentClickTarget = null;
      this.recentClickTimer = null;
    }, 0);
  }

  private clearRecentClickTarget(): void {
    if (this.recentClickTimer) clearTimeout(this.recentClickTimer);
    this.recentClickTimer = null;
    this.recentClickTarget = null;
  }
}

function isTextEntryTarget(target: Element): boolean {
  if (target instanceof HTMLTextAreaElement) return true;
  if (target instanceof HTMLInputElement) {
    return !['button', 'submit', 'reset', 'checkbox', 'radio', 'range', 'file', 'hidden', 'color'].includes(target.type);
  }
  return target.getAttribute('role') === 'textbox' || target.getAttribute('contenteditable') === 'true';
}

export function attachRecorderListeners(recorder: DomRecorder): () => void {
  const listeners: Array<['click' | 'input' | 'change' | 'submit', (event: Event) => void]> = [
    ['click', (event) => recorder.handleEvent(event)],
    ['input', (event) => recorder.handleEvent(event)],
    ['change', (event) => recorder.handleEvent(event)],
    ['submit', (event) => recorder.handleEvent(event)]
  ];

  for (const [type, handler] of listeners) {
    document.addEventListener(type, handler, true);
  }

  const lastRecordedPosition = new WeakMap<Element, { x: number; y: number }>();
  const scrollTimers = new WeakMap<Element, ReturnType<typeof setTimeout>>();
  const activeScrollTimers = new Set<ReturnType<typeof setTimeout>>();
  const scrollHandler = (event: Event): void => {
    const target = event.target instanceof Element ? event.target : document.scrollingElement;
    if (!target) return;
    const isDocumentScroll = target === document.body || target === document.documentElement;
    const position = {
      x: isDocumentScroll ? window.scrollX : (target as HTMLElement).scrollLeft,
      y: isDocumentScroll ? window.scrollY : (target as HTMLElement).scrollTop
    };
    const existingTimer = scrollTimers.get(target);
    if (existingTimer) {
      clearTimeout(existingTimer);
      activeScrollTimers.delete(existingTimer);
    }
    const timer = setTimeout(() => {
      activeScrollTimers.delete(timer);
      const previous = lastRecordedPosition.get(target) ?? { x: 0, y: 0 };
      if (Math.abs(position.x - previous.x) >= 100 || Math.abs(position.y - previous.y) >= 100) {
        lastRecordedPosition.set(target, position);
        recorder.handleEvent(event);
      }
    }, 250);
    scrollTimers.set(target, timer);
    activeScrollTimers.add(timer);
  };
  document.addEventListener('scroll', scrollHandler, true);

  return () => {
    for (const [type, handler] of listeners) document.removeEventListener(type, handler, true);
    document.removeEventListener('scroll', scrollHandler, true);
    for (const timer of activeScrollTimers) clearTimeout(timer);
    activeScrollTimers.clear();
  };
}
