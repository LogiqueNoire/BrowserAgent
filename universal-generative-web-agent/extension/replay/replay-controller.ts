import { serializeDom } from '../content/dom-serializer';
import { writeReplayState } from '../storage/trajectory-store';
import type { ReplayCandidate, ReplayRuntimeState, StepRecord, TrajectorySession } from '../shared/types';
import { executeAction, SensitiveActionError } from './action-executor';
import { loadTrajectory } from './trajectory-loader';
import { isAvailable, resolveTarget, TargetResolutionError } from './target-resolver';
import { validateActionResult } from './result-validator';
import { waitForDomSettled } from './wait-strategy';

const TARGET_WAIT_MS = 2500;

export class ReplayController {
  private trajectory: TrajectorySession | null = null;
  private allowedOrigin = '';
  private nextIndex = 0;
  private pauseRequested = false;
  private stopRequested = false;
  private sensitiveApprovalIndex: number | null = null;
  private ambiguousElements: Element[] = [];
  private selectedCandidate: { stepIndex: number; element: Element } | null = null;
  private running = false;
  private runPromise: Promise<void> | null = null;
  private settleAbortController: AbortController | null = null;

  private state: ReplayRuntimeState = {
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
    updatedAt: new Date().toISOString()
  };

  async start(source: unknown, authorizedOrigin: string, userAuthorized: boolean, tabId: number | undefined): Promise<ReplayRuntimeState> {
    if (!userAuthorized) throw new Error('Autoriza explícitamente el dominio actual antes de reproducir.');
    if (this.runPromise) {
      if (!this.stopRequested) throw new Error('Ya hay una reproducción en curso.');
      await this.runPromise;
    }
    if (authorizedOrigin !== window.location.origin) {
      throw new Error('La pestaña activa cambió de origen. Vuelve a seleccionar la trayectoria en el dominio autorizado.');
    }

    const trajectory = loadTrajectory(source);
    if (trajectory.page_url) {
      const recordedOrigin = new URL(trajectory.page_url).origin;
      if (recordedOrigin !== authorizedOrigin) {
        throw new Error(`La trayectoria pertenece a ${recordedOrigin}, no al dominio actual ${authorizedOrigin}.`);
      }
    }

    this.trajectory = trajectory;
    this.allowedOrigin = authorizedOrigin;
    this.nextIndex = 0;
    this.pauseRequested = false;
    this.stopRequested = false;
    this.sensitiveApprovalIndex = null;
    this.ambiguousElements = [];
    this.selectedCandidate = null;
    this.state = {
      status: 'running',
      sessionId: trajectory.session_id,
      tabId: tabId ?? null,
      currentStep: 0,
      totalSteps: trajectory.steps.length,
      completedSteps: 0,
      verifiedSteps: 0,
      currentAction: null,
      error: null,
      lastResult: null,
      candidateTargets: [],
      approvalRequired: false,
      updatedAt: new Date().toISOString()
    };
    await this.publish();
    this.launchRun();
    return this.state;
  }

  async pause(): Promise<ReplayRuntimeState> {
    if (this.state.status !== 'running') return this.state;
    this.pauseRequested = true;
    if (!this.running) {
      this.state.status = 'paused';
      await this.publish();
    }
    return this.state;
  }

  async resume(): Promise<ReplayRuntimeState> {
    if (this.state.status !== 'paused') return this.state;
    this.pauseRequested = false;
    this.state.status = 'running';
    await this.publish();
    this.launchRun();
    return this.state;
  }

  async stop(): Promise<ReplayRuntimeState> {
    if (['idle', 'completed', 'stopped'].includes(this.state.status)) return this.state;
    this.stopRequested = true;
    this.pauseRequested = false;
    this.settleAbortController?.abort();
    this.state.status = 'stopped';
    this.state.currentAction = null;
    this.state.approvalRequired = false;
    this.state.error = null;
    this.state.candidateTargets = [];
    this.ambiguousElements = [];
    this.selectedCandidate = null;
    await this.publish();
    return this.state;
  }

  async retry(): Promise<ReplayRuntimeState> {
    if (this.state.status !== 'failed') return this.state;
    this.state.status = 'running';
    this.state.error = null;
    this.pauseRequested = false;
    await this.publish();
    this.launchRun();
    return this.state;
  }

  async authorizeSensitiveStepOnce(): Promise<ReplayRuntimeState> {
    if (this.state.status !== 'awaiting-approval') return this.state;
    this.sensitiveApprovalIndex = this.nextIndex;
    this.state.status = 'running';
    this.state.approvalRequired = false;
    this.state.error = null;
    await this.publish();
    this.launchRun();
    return this.state;
  }

  async selectAmbiguousCandidate(candidateIndex: number): Promise<ReplayRuntimeState> {
    if (this.state.status !== 'failed' || this.state.candidateTargets.length < 2) {
      throw new Error('No hay objetivos ambiguos pendientes para elegir.');
    }
    const element = this.ambiguousElements[candidateIndex];
    if (!element || !isAvailable(element)) {
      throw new Error('El elemento seleccionado ya no está disponible. Reintenta el paso para volver a buscarlo.');
    }
    this.selectedCandidate = { stepIndex: this.nextIndex, element };
    return this.retry();
  }

  getState(): ReplayRuntimeState {
    return { ...this.state };
  }

  private launchRun(): void {
    this.runPromise = this.run();
  }

  private async run(): Promise<void> {
    if (this.running || !this.trajectory) return;
    this.running = true;
    try {
      while (this.nextIndex < this.trajectory.steps.length) {
        if (this.stopRequested) return;
        if (this.pauseRequested) {
          this.state.status = 'paused';
          await this.publish();
          return;
        }
        if (window.location.origin !== this.allowedOrigin) {
          throw new Error('La reproducción se detuvo porque la pestaña cambió de origen.');
        }

        const step = this.trajectory.steps[this.nextIndex];
        this.state.currentStep = this.nextIndex + 1;
        this.state.currentAction = `${step.action.type}: ${step.action.label ?? step.action.target}`;
        this.state.error = null;
        await this.publish();

        const selected = this.selectedCandidate?.stepIndex === this.nextIndex
          ? this.selectedCandidate.element
          : null;
        const target = selected ?? await this.resolveWhenAvailable(step);
        if (selected) this.selectedCandidate = null;
        if (selected) this.state.candidateTargets = [];
        if (!target && this.stopRequested) return;
        if (!target && this.pauseRequested) {
          this.state.status = 'paused';
          await this.publish();
          return;
        }
        if (!target) throw new Error('No se pudo resolver el objetivo de la acción.');
        const approved = this.sensitiveApprovalIndex === this.nextIndex;
        const execution = executeAction(step.action, target, this.allowedOrigin, approved);
        if (approved) this.sensitiveApprovalIndex = null;

        const settleAbortController = new AbortController();
        this.settleAbortController = settleAbortController;
        const settleResult = await waitForDomSettled(document.body, { signal: settleAbortController.signal });
        if (this.settleAbortController === settleAbortController) this.settleAbortController = null;
        if (this.stopRequested) return;
        const after = serializeDom();
        if (settleResult.timedOut) {
          throw new Error('La página no se estabilizó a tiempo después de la acción.');
        }
        const validation = validateActionResult(step.action, target, step, after, settleResult.changed);
        if (!validation.valid) throw new Error(validation.message);

        this.nextIndex += 1;
        this.state.completedSteps = this.nextIndex;
        if (validation.verified) this.state.verifiedSteps += 1;
        this.state.lastResult = `${validation.message} ${execution.evidence.join(' ')}`;
        this.state.error = null;
        this.state.candidateTargets = [];
        await this.publish();

        if (this.pauseRequested || this.stopRequested) continue;
      }

      if (!this.stopRequested) {
        this.state.status = 'completed';
        this.state.currentAction = null;
        this.state.lastResult = `${this.state.completedSteps} acciones ejecutadas; ${this.state.verifiedSteps} con efecto observable verificado. Revisa la página para confirmar el resultado de la tarea.`;
      }
    } catch (error) {
      if (this.stopRequested) return;
      if (error instanceof SensitiveActionError) {
        this.state.status = 'awaiting-approval';
        this.state.approvalRequired = true;
      } else {
        this.state.status = 'failed';
        this.state.approvalRequired = false;
        if (error instanceof TargetResolutionError && error.reason === 'ambiguous') {
          this.ambiguousElements = error.elements;
          this.state.candidateTargets = error.candidates;
        }
      }
      this.state.error = error instanceof Error ? error.message : String(error);
    } finally {
      this.running = false;
      try {
        await this.publish();
      } finally {
        this.runPromise = null;
      }
    }
  }

  private async resolveWhenAvailable(step: StepRecord): Promise<Element | null> {
    const started = Date.now();
    let lastError: TargetResolutionError | null = null;
    while (Date.now() - started <= TARGET_WAIT_MS) {
      if (this.stopRequested || this.pauseRequested) return null;
      try {
        return resolveTarget(step.action, step);
      } catch (error) {
        if (!(error instanceof TargetResolutionError)) throw error;
        if (error.reason === 'ambiguous') throw error;
        lastError = error;
        await delay(100);
      }
    }
    throw lastError ?? new Error('No se pudo resolver el objetivo de la acción.');
  }

  private async publish(): Promise<void> {
    this.state.updatedAt = new Date().toISOString();
    await writeReplayState(this.state);
  }
}

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}
