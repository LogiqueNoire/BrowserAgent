import { MAX_TRAJECTORY_BYTES, MAX_TRAJECTORY_STEPS } from '../shared/constants';
import type { InteractiveElement, RecorderAction, StepRecord, TargetDescriptor, TrajectorySession } from '../shared/types';

const REPLAYABLE_ACTIONS = new Set(['click', 'input', 'fill', 'select', 'scroll', 'submit']);

export class TrajectoryFormatError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TrajectoryFormatError';
  }
}

export function loadTrajectory(source: string | unknown): TrajectorySession {
  let value: unknown = source;
  if (typeof source === 'string') {
    if (new TextEncoder().encode(source).byteLength > MAX_TRAJECTORY_BYTES) {
      throw new TrajectoryFormatError('El archivo supera el límite de 2 MB.');
    }
    try {
      value = JSON.parse(source) as unknown;
    } catch {
      throw new TrajectoryFormatError('El archivo no contiene JSON válido.');
    }
  }

  if (!isRecord(value) || typeof value.session_id !== 'string' || !Array.isArray(value.steps)) {
    throw new TrajectoryFormatError('El JSON no tiene el formato de una trayectoria.');
  }
  if (value.steps.length === 0 || value.steps.length > MAX_TRAJECTORY_STEPS) {
    throw new TrajectoryFormatError(`La trayectoria debe tener entre 1 y ${MAX_TRAJECTORY_STEPS} pasos.`);
  }
  if (value.page_url !== undefined && !isHttpUrl(value.page_url)) {
    throw new TrajectoryFormatError('La URL de origen de la trayectoria no es válida.');
  }

  const steps: StepRecord[] = [];
  for (const [index, rawStep] of value.steps.entries()) {
    const step = normalizeStep(rawStep, index);
    const previousStep = steps[steps.length - 1];
    if (previousStep && isRedundantSubmitStep(previousStep, step)) continue;
    steps.push(step);
  }
  const name = typeof value.name === 'string' ? value.name.trim().slice(0, 200) : '';
  return {
    session_id: value.session_id.slice(0, 200),
    name: name || undefined,
    started_at: typeof value.started_at === 'string' ? value.started_at : new Date(0).toISOString(),
    ended_at: typeof value.ended_at === 'string' ? value.ended_at : null,
    page_url: typeof value.page_url === 'string' ? value.page_url : undefined,
    steps
  };
}

function isRedundantSubmitStep(previous: StepRecord, current: StepRecord): boolean {
  if (current.action.type !== 'submit' || previous.action.type !== 'click') return false;
  const descriptor = previous.action.targetDescriptor;
  if (!descriptor) return false;
  const tag = descriptor.tag.toLowerCase();
  const type = descriptor.type?.toLowerCase();
  const isSubmitControl = (tag === 'button' && (!type || type === 'submit'))
    || (tag === 'input' && ['submit', 'image'].includes(type ?? ''));
  if (!isSubmitControl) return false;

  const previousTime = Date.parse(previous.action.timestamp);
  const submitTime = Date.parse(current.action.timestamp);
  return Number.isFinite(previousTime)
    && Number.isFinite(submitTime)
    && submitTime >= previousTime
    && submitTime - previousTime <= 1000;
}

function normalizeStep(value: unknown, index: number): StepRecord {
  if (!isRecord(value) || !isRecord(value.action)) {
    throw new TrajectoryFormatError(`El paso ${index + 1} está incompleto.`);
  }
  const actionValue = value.action;
  if (typeof actionValue.type !== 'string' || !REPLAYABLE_ACTIONS.has(actionValue.type)) {
    throw new TrajectoryFormatError(`La acción del paso ${index + 1} no es compatible con replay.`);
  }
  if (actionValue.value !== undefined && typeof actionValue.value !== 'string') {
    throw new TrajectoryFormatError(`El valor del paso ${index + 1} debe ser texto.`);
  }
  if (actionValue.valueRedacted === true) {
    throw new TrajectoryFormatError(`El paso ${index + 1} contiene un valor sensible omitido.`);
  }

  const rawTargetDescriptor = actionValue.targetDescriptor
    ?? actionValue.target_descriptor
    ?? (isRecord(actionValue.target) ? actionValue.target : undefined);
  const targetDescriptor = normalizeDescriptor(rawTargetDescriptor);
  const actionType = actionValue.type === 'fill' ? 'input' : actionValue.type;
  const action: RecorderAction = {
    type: actionType as RecorderAction['type'],
    target: typeof actionValue.target === 'string' ? actionValue.target.slice(0, 200) : 'unknown',
    targetDescriptor,
    value: actionValue.value as string | undefined,
    label: typeof actionValue.label === 'string' ? actionValue.label.slice(0, 300) : undefined,
    text: typeof actionValue.text === 'string' ? actionValue.text.slice(0, 300) : undefined,
    timestamp: typeof actionValue.timestamp === 'string' ? actionValue.timestamp : ''
  };

  if (actionValue.scrollPosition !== undefined) {
    if (!isRecord(actionValue.scrollPosition) || !isFiniteNumber(actionValue.scrollPosition.x) || !isFiniteNumber(actionValue.scrollPosition.y)) {
      throw new TrajectoryFormatError(`La posición de scroll del paso ${index + 1} no es válida.`);
    }
    action.scrollPosition = { x: actionValue.scrollPosition.x, y: actionValue.scrollPosition.y };
  }

  if ((action.type === 'input' || action.type === 'select') && action.value === undefined) {
    throw new TrajectoryFormatError(`El paso ${index + 1} no contiene un valor reproducible.`);
  }
  if (action.type === 'scroll' && !action.scrollPosition) {
    throw new TrajectoryFormatError(`El paso ${index + 1} no tiene posición de scroll; vuelve a grabar esa acción.`);
  }

  return {
    step_id: typeof value.step_id === 'number' ? value.step_id : index + 1,
    timestamp: typeof value.timestamp === 'string' ? value.timestamp : '',
    observation_before: { elements: getSnapshotElements(value.observation_before) },
    action,
    observation_after: { elements: getSnapshotElements(value.observation_after) },
    change_summary: Array.isArray(value.change_summary)
      ? value.change_summary.filter((entry): entry is string => typeof entry === 'string').slice(0, 30)
      : []
  };
}

function normalizeDescriptor(value: unknown): TargetDescriptor | undefined {
  if (!isRecord(value) || typeof value.tag !== 'string') return undefined;
  const stableAttributes: Record<string, string> = {};
  const attributes = value.stableAttributes ?? value.stable_attributes ?? value.attributes;
  if (isRecord(attributes)) {
    for (const [name, entry] of Object.entries(attributes)) {
      if (['data-testid', 'name', 'id', 'type', 'autocomplete'].includes(name) && typeof entry === 'string') {
        stableAttributes[name] = entry.slice(0, 200);
      }
    }
  }
  const ancestorContext = value.ancestorContext ?? value.ancestor_context;
  return {
    id: typeof value.id === 'string' ? value.id.slice(0, 200) : undefined,
    tag: value.tag.toLowerCase().slice(0, 40),
    role: shortString(value.role),
    customClickTarget: value.customClickTarget === true,
    accessibleName: shortString(value.accessibleName ?? value.accessible_name),
    label: shortString(value.label),
    text: shortString(value.text),
    placeholder: shortString(value.placeholder),
    type: shortString(value.type),
    name: shortString(value.name),
    stableAttributes: Object.keys(stableAttributes).length > 0 ? stableAttributes : undefined,
    ancestorContext: Array.isArray(ancestorContext)
      ? ancestorContext.filter((entry): entry is string => typeof entry === 'string').slice(0, 4).map((entry) => entry.slice(0, 160))
      : undefined
  };
}

function getSnapshotElements(value: unknown): StepRecord['observation_before']['elements'] {
  if (!isRecord(value) || !Array.isArray(value.elements)) return [];
  return value.elements.slice(0, 100).map((entry, index) => {
    if (!isRecord(entry) || typeof entry.tag !== 'string') {
      throw new TrajectoryFormatError(`El elemento ${index + 1} del snapshot no es válido.`);
    }

    const ancestorContext = entry.ancestorContext ?? entry.ancestor_context;
    return {
      id: typeof entry.id === 'string' ? entry.id.slice(0, 200) : `snapshot-${index + 1}`,
      tag: entry.tag.toLowerCase().slice(0, 40),
      role: typeof entry.role === 'string' ? entry.role.slice(0, 80) : entry.tag.toLowerCase().slice(0, 40),
      label: typeof entry.label === 'string' ? entry.label.slice(0, 300) : entry.tag.toLowerCase().slice(0, 40),
      text: shortString(entry.text),
      placeholder: shortString(entry.placeholder),
      type: shortString(entry.type),
      enabled: entry.enabled !== false,
      visible: entry.visible !== false,
      required: typeof entry.required === 'boolean' ? entry.required : undefined,
      accessibleName: shortString(entry.accessibleName ?? entry.accessible_name),
      ariaLabel: shortString(entry.ariaLabel ?? entry.aria_label),
      value: shortString(entry.value),
      name: shortString(entry.name),
      description: shortString(entry.description),
      stableAttributes: normalizeStableAttributes(entry.stableAttributes ?? entry.stable_attributes),
      ancestorContext: Array.isArray(ancestorContext)
        ? ancestorContext.filter((context): context is string => typeof context === 'string').slice(0, 4).map((context) => context.slice(0, 160))
        : undefined
    } satisfies InteractiveElement;
  });
}

function normalizeStableAttributes(value: unknown): Record<string, string> | undefined {
  if (!isRecord(value)) return undefined;
  const attributes: Record<string, string> = {};
  for (const [name, entry] of Object.entries(value)) {
    if (['data-testid', 'name', 'id', 'type', 'autocomplete'].includes(name) && typeof entry === 'string') {
      attributes[name] = entry.slice(0, 200);
    }
  }
  return Object.keys(attributes).length > 0 ? attributes : undefined;
}

function isHttpUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

function shortString(value: unknown): string | undefined {
  return typeof value === 'string' ? value.slice(0, 300) : undefined;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
