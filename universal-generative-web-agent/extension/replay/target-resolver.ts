import { INTERACTIVE_SELECTOR } from '../shared/constants';
import { describeTarget, getAccessibleName } from '../shared/target-descriptor';
import type { RecorderAction, ReplayCandidate, StepRecord, TargetDescriptor } from '../shared/types';

export class TargetResolutionError extends Error {
  constructor(
    message: string,
    readonly reason: 'not-found' | 'ambiguous',
    readonly candidates: ReplayCandidate[] = [],
    readonly elements: Element[] = []
  ) {
    super(message);
    this.name = 'TargetResolutionError';
  }
}

export function resolveTarget(action: RecorderAction, step: StepRecord, root: Document = document): Element {
  const descriptor = action.targetDescriptor ?? descriptorFromSnapshot(action, step);
  const interactiveCandidates = Array.from(root.querySelectorAll(INTERACTIVE_SELECTOR))
    .filter(isAvailable)
    .filter((element) => action.type !== 'click' || isSemanticClickCandidate(element));
  const customClickCandidates = action.type === 'click' && descriptor?.customClickTarget
    ? getCustomClickCandidates(root, descriptor)
    : [];
  const submitCandidates = action.type === 'submit'
    ? Array.from(root.querySelectorAll('form, button, input'))
      .filter(isAvailable)
      .filter(isSubmitActionCandidate)
    : [];
  const candidates = action.type === 'scroll'
    ? getScrollableCandidates(root, descriptor)
    : action.type === 'submit'
      ? submitCandidates
      : [...interactiveCandidates, ...customClickCandidates];

  if (action.target && action.target !== 'unknown') {
    const currentSnapshotMatch = currentSnapshotTarget(action.target, step, candidates, root);
    if (currentSnapshotMatch) return currentSnapshotMatch;
  }

  if (action.type === 'click' && descriptor?.role === 'dialog') {
    throw new TargetResolutionError(
      'La grabación apuntó al diálogo completo, no al plato. Vuelve a grabar haciendo click sobre el contenido del plato.',
      'not-found'
    );
  }

  const ranked = candidates
    .map((element) => ({ element, score: scoreCandidate(element, descriptor, action) }))
    .filter((entry) => entry.score > 0)
    .sort((left, right) => right.score - left.score);

  if (ranked.length === 0) {
    if (action.type === 'scroll') {
      const scroller = root.scrollingElement ?? root.documentElement;
      if (scroller) return scroller;
    }
    throw new TargetResolutionError(`No se encontró el objetivo "${action.label ?? action.target}".`, 'not-found');
  }
  const equallyRanked = ranked.filter((candidate) => candidate.score === ranked[0].score);
  if (equallyRanked.length > 1) {
    throw new TargetResolutionError(
      `El objetivo "${action.label ?? action.target}" coincide con varios elementos. No se ejecutó la acción.`,
      'ambiguous',
      equallyRanked.map(({ element }, index) => candidateSummary(element, index)),
      equallyRanked.map(({ element }) => element)
    );
  }

  return ranked[0].element;
}

function getCustomClickCandidates(root: Document, descriptor: TargetDescriptor): Element[] {
  if (!descriptor.tag || !/^[a-z][a-z0-9-]*$/i.test(descriptor.tag)
    || descriptor.role === 'dialog' || ['body', 'html'].includes(descriptor.tag.toLowerCase())) return [];
  const expectedText = normalize(descriptor.text ?? '');
  const expectedName = normalize(descriptor.accessibleName ?? descriptor.label ?? '');
  if (!expectedText && !expectedName) return [];

  return Array.from(root.querySelectorAll(descriptor.tag))
    .filter(isAvailable)
    .filter((element) => !isSemanticClickCandidate(element))
    .filter((element) => !element.matches('body, html, [role="dialog"], [aria-modal="true"]'))
    .filter((element) => {
      const currentText = normalize((element.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 180));
      const currentName = normalize(getAccessibleName(element) ?? '');
      const currentStableText = normalizeDynamicCount(currentText);
      const matchesRecordedText = expectedText
        && currentStableText === normalizeDynamicCount(expectedText);
      const matchesRecordedName = expectedName && (
        currentStableText === normalizeDynamicCount(expectedName)
        || normalizeDynamicCount(currentName) === normalizeDynamicCount(expectedName)
      );
      if (!matchesRecordedText && !matchesRecordedName) return false;
      if (!descriptor.ancestorContext?.length) return true;

      const currentContext = describeTarget(element).ancestorContext ?? [];
      return descriptor.ancestorContext.some((expected) =>
        currentContext.some((actual) => contextsMatch(expected, actual))
      );
    });
}

function isSemanticClickCandidate(element: Element): boolean {
  const tag = element.tagName.toLowerCase();
  const role = element.getAttribute('role');
  if (['button', 'a', 'select', 'textarea'].includes(tag)) return true;
  if (tag === 'input') return !['hidden', 'file'].includes((element.getAttribute('type') ?? '').toLowerCase());
  return ['button', 'link', 'menuitem', 'option', 'tab'].includes(role ?? '');
}

function isSubmitActionCandidate(element: Element): boolean {
  const tag = element.tagName.toLowerCase();
  const type = element.getAttribute('type')?.toLowerCase();
  if (tag === 'form') return true;
  if (tag === 'button') return !type || type === 'submit';
  return tag === 'input' && ['submit', 'image'].includes(type ?? '');
}

function getScrollableCandidates(root: Document, descriptor: TargetDescriptor | undefined): Element[] {
  const tag = descriptor?.tag && /^[a-z][a-z0-9-]*$/i.test(descriptor.tag) ? descriptor.tag : '*';
  const candidates = Array.from(root.querySelectorAll(tag)).filter(isAvailable);
  return candidates.filter((element) =>
    isScrollable(element) || hasMatchingStableAttribute(element, descriptor)
  );
}

function isScrollable(element: Element): boolean {
  if (!(element instanceof HTMLElement)) return false;
  const style = window.getComputedStyle(element);
  const scrollY = ['auto', 'scroll', 'overlay'].includes(style.overflowY) && element.scrollHeight > element.clientHeight;
  const scrollX = ['auto', 'scroll', 'overlay'].includes(style.overflowX) && element.scrollWidth > element.clientWidth;
  return scrollY || scrollX;
}

function hasMatchingStableAttribute(element: Element, descriptor: TargetDescriptor | undefined): boolean {
  return Object.entries(descriptor?.stableAttributes ?? {}).some(([name, value]) => element.getAttribute(name) === value);
}

export function isAvailable(element: Element): boolean {
  if (!element.isConnected || element.closest('[hidden], [aria-hidden="true"], [inert]')) return false;
  if (element instanceof HTMLElement && (element.matches(':disabled') || element.getAttribute('aria-disabled') === 'true')) return false;
  const style = window.getComputedStyle(element);
  const rect = element.getBoundingClientRect();
  return style.display !== 'none' && style.visibility !== 'hidden' && style.visibility !== 'collapse'
    && rect.width > 0 && rect.height > 0;
}

function descriptorFromSnapshot(action: RecorderAction, step: StepRecord): TargetDescriptor | undefined {
  const elements = step.observation_before.elements;
  let element = action.target && action.target !== 'unknown'
    ? elements.find((candidate) => candidate.id === action.target)
    : undefined;

  const label = action.label?.trim();
  if (!element && label) {
    const matches = elements.filter((candidate) =>
      [candidate.accessibleName, candidate.ariaLabel, candidate.label, candidate.text, candidate.placeholder]
        .some((value) => value?.trim() === label)
    );
    if (matches.length === 1) element = matches[0];
  }
  if (!element) return undefined;

  return {
    id: element.id,
    tag: element.tag,
    role: element.role,
    accessibleName: element.accessibleName ?? element.ariaLabel,
    label: element.label,
    text: element.text,
    placeholder: element.placeholder,
    type: element.type,
    name: element.name,
    stableAttributes: element.stableAttributes,
    ancestorContext: element.ancestorContext
  };
}

function currentSnapshotTarget(targetId: string, step: StepRecord, candidates: Element[], root: Document): Element | undefined {
  const recorded = step.observation_before.elements.find((candidate) => candidate.id === targetId);
  if (!recorded) return undefined;
  const allCurrent = Array.from(root.querySelectorAll(INTERACTIVE_SELECTOR))
    .filter((element) => !element.closest('[hidden], [aria-hidden="true"]'));
  const current = allCurrent.find((_candidate, index) => `e${index + 1}` === targetId);
  if (current && !candidates.includes(current)) return undefined;
  if (!current) return undefined;

  const descriptor = describeTarget(current);
  const recordedName = recorded.accessibleName ?? recorded.ariaLabel ?? recorded.label;
  const currentName = getAccessibleName(current) ?? descriptor.label;
  return descriptor.tag === recorded.tag && (!recordedName || currentName === recordedName)
    ? current
    : undefined;
}

function scoreCandidate(element: Element, descriptor: TargetDescriptor | undefined, action: RecorderAction): number {
  const current = describeTarget(element);
  const actionLabel = normalize(action.label ?? action.text ?? '');
  const stableActionLabel = normalizeDynamicCount(action.label ?? action.text ?? '');
  const candidateNames = [
    getAccessibleName(element),
    element.getAttribute('aria-label'),
    element.getAttribute('placeholder'),
    current.label
  ].filter((value): value is string => Boolean(value)).map(normalize);
  const candidateText = normalize(element.textContent ?? '');
  let score = 0;
  let identityEvidence = false;

  if (descriptor) {
    if (current.tag === descriptor.tag.toLowerCase()) score += 12;
    else score -= 50;
    if (descriptor.role && current.role === descriptor.role) score += 20;
    if (descriptor.accessibleName && candidateNames.includes(normalize(descriptor.accessibleName))) {
      score += 55;
      identityEvidence = true;
    } else if (descriptor.accessibleName && candidateNames.some((name) =>
      normalizeDynamicCount(name) === normalizeDynamicCount(descriptor.accessibleName!)
    )) {
      score += 28;
      identityEvidence = true;
    }
    if (descriptor.label && candidateNames.includes(normalize(descriptor.label))) {
      score += 45;
      identityEvidence = true;
    } else if (descriptor.label && candidateNames.some((name) =>
      normalizeDynamicCount(name) === normalizeDynamicCount(descriptor.label!)
    )) {
      score += 24;
      identityEvidence = true;
    }
    if (descriptor.placeholder && normalize(element.getAttribute('placeholder') ?? '') === normalize(descriptor.placeholder)) {
      score += 40;
      identityEvidence = true;
    }
    if (descriptor.name && element.getAttribute('name') === descriptor.name) {
      score += 42;
      identityEvidence = true;
    }
    const currentContexts = current.ancestorContext ?? [];
    for (const [index, context] of (descriptor.ancestorContext ?? []).entries()) {
      if (currentContexts[index] && contextsMatch(context, currentContexts[index])) {
        score += 32;
        identityEvidence = true;
      }
    }
    if (descriptor.text && candidateText === normalize(descriptor.text)) {
      score += 25;
      identityEvidence = true;
    } else if (descriptor.text && normalizeDynamicCount(candidateText) === normalizeDynamicCount(descriptor.text)) {
      score += 15;
      identityEvidence = true;
    }
    if (descriptor.type && element.getAttribute('type') === descriptor.type) score += 12;

    for (const [name, value] of Object.entries(descriptor.stableAttributes ?? {})) {
      if (element.getAttribute(name) === value) {
        score += name === 'data-testid' ? 100 : 55;
        identityEvidence = true;
      }
    }
  }

  if (actionLabel && candidateNames.includes(actionLabel)) {
    score += 50;
    identityEvidence = true;
  } else if (stableActionLabel && candidateNames.some((name) => normalizeDynamicCount(name) === stableActionLabel)) {
    score += 25;
    identityEvidence = true;
  }
  if (actionLabel && candidateText === actionLabel) {
    score += 25;
    identityEvidence = true;
  } else if (stableActionLabel && normalizeDynamicCount(candidateText) === stableActionLabel) {
    score += 15;
    identityEvidence = true;
  }
  if (!identityEvidence) return 0;

  if ((action.type === 'input' || action.type === 'select') && (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement || element instanceof HTMLSelectElement)) {
    score += 5;
  }
  return score;
}

function candidateSummary(element: Element, index: number): ReplayCandidate {
  const descriptor = describeTarget(element);
  return {
    index,
    tag: descriptor.tag,
    label: descriptor.accessibleName ?? descriptor.label ?? descriptor.text ?? descriptor.tag,
    context: descriptor.ancestorContext?.[0]
  };
}

function contextsMatch(expected: string, actual: string): boolean {
  const normalizedExpected = normalizeDynamicCount(expected);
  const normalizedActual = normalizeDynamicCount(actual);
  if (normalizedExpected === normalizedActual) return normalizedExpected.length > 0;
  const expectedTokens = new Set(normalizedExpected.split(' ').filter((token) => token.length > 1));
  const actualTokens = new Set(normalizedActual.split(' ').filter((token) => token.length > 1));
  if (expectedTokens.size === 0 || actualTokens.size === 0) return false;
  const overlap = Array.from(expectedTokens).filter((token) => actualTokens.has(token)).length;
  const union = new Set([...expectedTokens, ...actualTokens]).size;
  return overlap / union >= 0.85;
}

function normalize(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
}

function normalizeDynamicCount(value: string): string {
  return normalize(value).replace(/\s*[·•]\s*\d+(?:[.,]\d+)?(?=\s|$)/g, '').replace(/\s+/g, ' ').trim();
}
