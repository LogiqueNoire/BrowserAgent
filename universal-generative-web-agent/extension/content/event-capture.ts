import { resolveInteractiveTarget } from './target-resolver';
import { describeTarget } from '../shared/target-descriptor';
import { isSensitiveValueTarget } from '../shared/safety-policy';
import type { ActionType, RecorderAction } from '../shared/types';

export interface CapturedAction {
  type: ActionType;
  label: string;
  value?: string;
  target: Element | null;
  raw: Event;
}

function isElementLike(value: unknown): value is Element {
  return !!value && typeof value === 'object' && 'nodeType' in (value as Record<string, unknown>) && (value as Record<string, unknown>).nodeType === 1 && 'tagName' in (value as Record<string, unknown>);
}

function isInputLikeElement(target: EventTarget | null): target is Element {
  if (!isElementLike(target)) return false;
  const tagName = (target as Element).tagName?.toLowerCase?.();
  return tagName === 'input' || tagName === 'textarea' || tagName === 'select';
}

export function getActionType(event: Event): ActionType | null {
  const target = event.target as Element | null;

  if (event.type === 'click') return 'click';
  if (event.type === 'input' && isInputLikeElement(target) && target.tagName.toLowerCase() !== 'select') return 'input';
  if (event.type === 'change' && isInputLikeElement(target) && target.tagName.toLowerCase() === 'select') return 'select';
  if (event.type === 'submit') return 'submit';
  if (event.type === 'scroll') return 'scroll';

  return null;
}

export function captureUserAction(event: Event, target?: Element | null): CapturedAction | null {
  const eventTarget = event.type === 'submit'
    ? getSubmitterTarget(event)
    : resolveInteractiveTarget(event);
  const interactiveTarget = target ?? eventTarget
    ?? (event.type === 'scroll' ? document.scrollingElement : null);
  if (!interactiveTarget) return null;

  const actionType = getActionType(event);
  if (!actionType) return null;
  if (actionType === 'click' && isNonActionableFormControl(interactiveTarget)) return null;

  const value = getTargetValue(interactiveTarget);
  const label = actionType === 'scroll' ? 'Page scroll' : getLabel(interactiveTarget);

  return {
    type: actionType,
    label,
    value,
    target: interactiveTarget,
    raw: event
  };
}

export function getSubmitterTarget(event: Event): Element | null {
  if (event.type !== 'submit') return null;
  const submitter = (event as SubmitEvent).submitter;
  if (isElementLike(submitter)) return submitter;

  const form = event.target;
  return isElementLike(form) && form.tagName.toLowerCase() === 'form'
    ? form
    : null;
}

function isCustomClickTarget(target: Element): boolean {
  const isSemanticControl = target.matches(
    'button, a[href], input, textarea, select, [role="button"], [role="textbox"], [role="combobox"], [role="link"], [role="menuitem"], [role="option"], [role="tab"]'
  );
  if (isSemanticControl || target.matches('body, html, [role="dialog"], [aria-modal="true"]')) return false;
  const text = target.textContent?.trim().replace(/\s+/g, ' ') ?? '';
  return Boolean(target.getAttribute('aria-label')?.trim() || target.getAttribute('title')?.trim()
    || (text.length > 0 && text.length <= 300));
}

function isNonActionableFormControl(target: Element): boolean {
  const tag = target.tagName.toLowerCase();
  if (tag === 'select' || tag === 'textarea') return true;
  if (tag !== 'input') return false;
  return !['button', 'submit', 'reset', 'image'].includes((target.getAttribute('type') || 'text').toLowerCase());
}

export function buildRecorderAction(event: Event, target: Element | null): RecorderAction | null {
  const action = captureUserAction(event, target);
  if (!action) return null;
  const scrollTarget = target instanceof HTMLElement ? target : null;
  const isDocumentScroll = !scrollTarget || scrollTarget === document.body || scrollTarget === document.documentElement;
  const targetDescriptor = action.type === 'scroll' && !isDocumentScroll
    ? { ...describeTarget(action.target!), role: 'scroll area' }
    : action.type === 'scroll'
      ? { tag: 'html', role: 'scroll area', label: action.label }
      : {
          ...describeTarget(action.target!),
          customClickTarget: action.type === 'click' && isCustomClickTarget(action.target!)
            ? true
            : undefined
        };

  return {
    type: action.type,
    target: action.target?.getAttribute('data-id') ?? 'unknown',
    targetDescriptor,
    value: isSensitiveValueTarget(action.target!) ? undefined : action.value,
    valueRedacted: isSensitiveValueTarget(action.target!) || undefined,
    label: action.label,
    text: action.label,
    timestamp: new Date().toISOString(),
    scrollPosition: event.type === 'scroll'
      ? {
          x: isDocumentScroll ? window.scrollX : scrollTarget.scrollLeft,
          y: isDocumentScroll ? window.scrollY : scrollTarget.scrollTop
        }
      : undefined
  };
}

function getLabel(target: Element): string {
  const ariaLabel = target.getAttribute('aria-label');
  if (ariaLabel) return ariaLabel;

  const text = target.textContent?.trim();
  if (text) return text.replace(/\s+/g, ' ').slice(0, 120);

  const value = (target as HTMLInputElement).value;
  if (value) return String(value);

  return target.getAttribute('placeholder') || target.tagName.toLowerCase();
}

function getTargetValue(target: Element): string | undefined {
  const tagName = target.tagName?.toLowerCase?.();
  if (tagName === 'input' || tagName === 'textarea' || tagName === 'select') {
    return (target as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement).value;
  }

  const value = target.getAttribute('value');
  if (value) return value;

  return undefined;
}
