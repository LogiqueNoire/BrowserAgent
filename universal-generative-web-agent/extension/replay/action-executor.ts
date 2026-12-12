import { isSensitiveAction } from '../shared/safety-policy';
import { describeTarget, getAccessibleName } from '../shared/target-descriptor';
import type { RecorderAction, TargetDescriptor } from '../shared/types';

export class SensitiveActionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SensitiveActionError';
  }
}

export interface ActionExecutionResult {
  target: TargetDescriptor;
  evidence: string[];
}

export function executeAction(
  action: RecorderAction,
  target: Element,
  allowedOrigin: string,
  approveSensitive = false
): ActionExecutionResult {
  assertTargetAvailable(target);
  if (isSensitiveAction(action, action.targetDescriptor, target) && !approveSensitive) {
    throw new SensitiveActionError(`La acción "${action.label ?? action.type}" parece sensible y requiere autorización explícita.`);
  }
  assertNavigationAllowed(target, allowedOrigin);

  const evidence: string[] = [];
  switch (action.type) {
    case 'click':
      assertClickable(target, action);
      if (typeof (target as HTMLElement).click !== 'function') {
        throw new Error('El objetivo no admite una operación click del DOM.');
      }
      (target as HTMLElement).click();
      evidence.push(action.targetDescriptor?.customClickTarget
        ? 'Se despachó el evento click en el objetivo personalizado resuelto.'
        : 'Se despachó el evento click del elemento resuelto.');
      break;
    case 'input':
    case 'select':
      if (target instanceof HTMLSelectElement || target.getAttribute('role') === 'combobox') {
        setSelectValue(target, action.value);
      } else {
        setInputValue(target, action.value);
      }
      evidence.push('Se asignó el valor y se emitieron eventos input/change.');
      break;
    case 'scroll':
      if (!action.scrollPosition) throw new Error('La acción de scroll no incluye posición.');
      if (target instanceof HTMLElement && target !== document.body && target !== document.documentElement) {
        target.scrollTo({ left: action.scrollPosition.x, top: action.scrollPosition.y, behavior: 'instant' });
      } else {
        window.scrollTo({ left: action.scrollPosition.x, top: action.scrollPosition.y, behavior: 'instant' });
      }
      evidence.push(`Scroll solicitado a ${action.scrollPosition.x}, ${action.scrollPosition.y}.`);
      break;
    case 'submit':
      executeSubmit(target);
      evidence.push('Se envió el formulario mediante su acción nativa de submit.');
      break;
    default:
      throw new Error(`Tipo de acción no compatible: ${action.type}.`);
  }

  return { target: describeTarget(target), evidence };
}

export function assertTargetAvailable(target: Element): void {
  if (!target.isConnected) throw new Error('El objetivo ya no pertenece al DOM.');
  if (target.closest('[hidden], [aria-hidden="true"], [inert]')) throw new Error('El objetivo no está disponible.');
  if (target instanceof HTMLElement) {
    if (target.matches(':disabled') || target.getAttribute('aria-disabled') === 'true') {
      throw new Error('El objetivo está deshabilitado.');
    }
    const style = window.getComputedStyle(target);
    const rect = target.getBoundingClientRect();
    if (style.display === 'none' || style.visibility === 'hidden' || rect.width <= 0 || rect.height <= 0) {
      throw new Error('El objetivo no está visible.');
    }
  }
}

function assertClickable(target: Element, action: RecorderAction): void {
  const role = target.getAttribute('role');
  const tag = target.tagName.toLowerCase();
  const inputType = target.getAttribute('type')?.toLowerCase();
  const valid = ['button', 'a', 'select', 'textarea'].includes(tag)
    || (tag === 'input' && !['hidden', 'file'].includes(inputType ?? ''))
    || ['button', 'link', 'menuitem', 'option', 'tab'].includes(role ?? '');
  if (valid) return;

  const descriptor = action.targetDescriptor;
  const expectedText = normalizeDynamicCount(descriptor?.text ?? '');
  const expectedName = normalizeDynamicCount(descriptor?.accessibleName ?? descriptor?.label ?? '');
  const actualText = normalizeDynamicCount(target.textContent?.trim().replace(/\s+/g, ' ').slice(0, 180) ?? '');
  const actualName = normalizeDynamicCount(getAccessibleName(target) ?? '');
  const customClick = descriptor?.customClickTarget === true
    && descriptor.tag === tag
    && descriptor.role !== 'dialog'
    && !target.matches('body, html, [role="dialog"], [aria-modal="true"]')
    && ((expectedText.length > 0 && actualText === expectedText)
      || (expectedName.length > 0 && (actualText === expectedName || actualName === expectedName)));
  if (!customClick) {
    throw new Error(`No se puede hacer click en un elemento <${tag}> sin semántica interactiva o descriptor personalizado válido.`);
  }
}

function setInputValue(target: Element, value: string | undefined): void {
  if (value === undefined) throw new Error('La acción fill no tiene un valor.');
  const role = target.getAttribute('role');
  if (target instanceof HTMLInputElement) {
    if (['password', 'file', 'hidden', 'button', 'submit', 'reset', 'checkbox', 'radio'].includes(target.type)) {
      throw new Error(`No se permite completar inputs de tipo ${target.type}.`);
    }
    setNativeValue(target, value);
  } else if (target instanceof HTMLTextAreaElement) {
    setNativeValue(target, value);
  } else if (role === 'textbox' || target.getAttribute('contenteditable') === 'true') {
    (target as HTMLElement).textContent = value;
  } else {
    throw new Error('La acción fill requiere un campo de texto compatible.');
  }
  target.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  target.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
}

function setSelectValue(target: Element, value: string | undefined): void {
  if (value === undefined) throw new Error('La acción select no tiene un valor.');
  if (target instanceof HTMLSelectElement) {
    const optionExists = Array.from(target.options).some((option) => option.value === value);
    if (!optionExists) throw new Error(`La opción "${value}" ya no existe en el selector.`);
    setNativeValue(target, value);
  } else if (target.getAttribute('role') === 'combobox') {
    setNativeValue(target, value);
  } else {
    throw new Error('La acción select requiere un selector compatible.');
  }
  target.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  target.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
}

function executeSubmit(target: Element): void {
  const tag = target.tagName.toLowerCase();
  const form = tag === 'form'
    ? target as HTMLFormElement
    : getSubmitterForm(target);
  if (!form) {
    throw new Error('La acción submit requiere un formulario o su botón de envío.');
  }

  let submitEventDispatched = false;
  const onSubmit = (): void => {
    submitEventDispatched = true;
  };
  form.addEventListener('submit', onSubmit, true);
  try {
    if (tag === 'form') {
      form.requestSubmit();
    } else {
      (target as HTMLElement).click();
    }
  } finally {
    form.removeEventListener('submit', onSubmit, true);
  }
  if (!submitEventDispatched) {
    throw new Error('El formulario no produjo un evento submit; revisa sus validaciones.');
  }
}

function getSubmitterForm(target: Element): HTMLFormElement | null {
  if (target instanceof HTMLButtonElement && target.type === 'submit') return target.form;
  if (target instanceof HTMLInputElement && ['submit', 'image'].includes(target.type)) return target.form;
  return null;
}

function setNativeValue(target: Element, value: string): void {
  let prototype = Object.getPrototypeOf(target) as object | null;
  let setter: ((this: Element, value: string) => void) | undefined;
  while (prototype && !setter) {
    const descriptor = Object.getOwnPropertyDescriptor(prototype, 'value');
    setter = descriptor?.set as ((this: Element, value: string) => void) | undefined;
    prototype = Object.getPrototypeOf(prototype) as object | null;
  }
  if (!setter) throw new Error('No se pudo encontrar el setter nativo del campo.');
  setter.call(target, value);
}

function assertNavigationAllowed(target: Element, allowedOrigin: string): void {
  if (target.closest('a[href]') && target.tagName.toLowerCase() === 'a') {
    const link = target as HTMLAnchorElement;
    const url = new URL(link.href, window.location.href);
    if (url.origin !== allowedOrigin) {
      throw new Error(`Acción bloqueada: navegaría fuera del origen autorizado (${allowedOrigin}).`);
    }

  }
  const tag = target.tagName.toLowerCase();
  if (tag === 'form') {
    const form = target as HTMLFormElement;
    if (form.target && form.target.toLowerCase() !== '_self') {
      throw new Error('Acción bloqueada: el formulario abriría otra pestaña o ventana.');
    }
    assertFormOrigin(form.action, allowedOrigin);
    return;
  }
  if (tag !== 'button' && tag !== 'input') return;
  const form = (target as HTMLButtonElement | HTMLInputElement).form
    ?? target.closest('form') as HTMLFormElement | null;
  const type = target.getAttribute('type')?.toLowerCase();
  const isSubmitControl = type === 'submit' || type === 'image' || (!type && tag === 'button');
  if (!form || !isSubmitControl) return;
  const url = new URL(target.getAttribute('formaction') || form.action, window.location.href);
  assertFormOrigin(url.href, allowedOrigin);
}

function assertFormOrigin(action: string, allowedOrigin: string): void {
  const url = new URL(action, window.location.href);
  if (url.origin !== allowedOrigin) {
    throw new Error(`Acción bloqueada: navegaría fuera del origen autorizado (${allowedOrigin}).`);
  }
}

function normalize(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
}

function normalizeDynamicCount(value: string): string {
  return normalize(value).replace(/\s*[·•]\s*\d+(?:[.,]\d+)?(?=\s|$)/g, '').replace(/\s+/g, ' ').trim();
}
