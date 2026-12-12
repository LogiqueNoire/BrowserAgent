export const STORAGE_KEYS = {
  session: 'dom_agent_session',
  trajectories: 'dom_agent_trajectories',
  recording: 'dom_agent_recording',
  recordingTabId: 'dom_agent_recording_tab_id',
  status: 'dom_agent_status',
  startedAt: 'dom_agent_started_at',
  lastUpdated: 'dom_agent_last_updated',
  replay: 'dom_agent_replay'
} as const;

export const MAX_TRAJECTORY_BYTES = 2 * 1024 * 1024;
export const MAX_TRAJECTORY_STEPS = 500;
export const MAX_SAVED_TRAJECTORIES = 20;

export const INTERACTIVE_SELECTOR = [
  'button',
  'a[href]',
  'input:not([type="hidden"])',
  'textarea',
  'select',
  '[role="button"]',
  '[role="textbox"]',
  '[role="combobox"]',
  '[role="link"]',
  '[role="menuitem"]',
  '[role="option"]',
  '[tabindex]:not([tabindex="-1"])',
  '[aria-label]',
  '[aria-labelledby]',
  '[data-testid^="producto-"]'
].join(', ');

export const RELEVANT_MUTATION_ATTRIBUTES = [
  'aria-label',
  'aria-expanded',
  'aria-live',
  'class',
  'id',
  'placeholder',
  'role',
  'style',
  'value',
  'data-state',
  'hidden',
  'disabled'
];
