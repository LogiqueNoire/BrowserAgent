export type ActionType = 'click' | 'input' | 'select' | 'submit' | 'scroll';
export type RecordingStatus = 'idle' | 'recording' | 'stopped';

export interface InteractiveElement {
  id: string;
  tag: string;
  role: string;
  label: string;
  text?: string;
  placeholder?: string;
  type?: string;
  enabled: boolean;
  visible: boolean;
  required?: boolean;
  accessibleName?: string;
  ariaLabel?: string;
  value?: string;
  name?: string;
  description?: string;
  stableAttributes?: Record<string, string>;
  ancestorContext?: string[];
}

export interface TargetDescriptor {
  id?: string;
  tag: string;
  role?: string;
  customClickTarget?: boolean;
  accessibleName?: string;
  label?: string;
  text?: string;
  placeholder?: string;
  type?: string;
  name?: string;
  stableAttributes?: Record<string, string>;
  ancestorContext?: string[];
}

export interface ReplayCandidate {
  index: number;
  tag: string;
  label: string;
  context?: string;
}

export interface DomSnapshot {
  page: {
    url: string;
    title: string;
  };
  elements: InteractiveElement[];
}

export interface RecorderAction {
  type: ActionType;
  target: string;
  targetDescriptor?: TargetDescriptor;
  value?: string;
  label?: string;
  text?: string;
  timestamp: string;
  scrollPosition?: { x: number; y: number };
  valueRedacted?: boolean;
}

export interface ObservationFrame {
  elements: InteractiveElement[];
}

export interface StepRecord {
  step_id: number;
  timestamp: string;
  observation_before: ObservationFrame;
  action: RecorderAction;
  observation_after: ObservationFrame;
  change_summary: string[];
}

export interface TrajectorySession {
  session_id: string;
  name?: string;
  started_at: string;
  ended_at: string | null;
  page_url?: string;
  steps: StepRecord[];
}

export type ReplayStatus = 'idle' | 'running' | 'paused' | 'awaiting-approval' | 'failed' | 'stopped' | 'completed';

export interface ReplayRuntimeState {
  status: ReplayStatus;
  sessionId: string | null;
  tabId: number | null;
  currentStep: number;
  totalSteps: number;
  completedSteps: number;
  verifiedSteps: number;
  currentAction: string | null;
  error: string | null;
  lastResult: string | null;
  candidateTargets: ReplayCandidate[];
  approvalRequired: boolean;
  updatedAt: string;
}

export interface ChromeStorageState {
  session: TrajectorySession | null;
  recording: boolean;
  recordingTabId: number | null;
  startedAt: string | null;
  status: RecordingStatus;
  lastUpdated: string | null;
}
