import type { RecorderAction, TargetDescriptor } from './types';

const PRIVATE_VALUE_PATTERN = /\b(password|passwd|secret|token|credit.?card|card.?number|cvv|cvc|ssn|social.?security|contrase(?:n|ñ)a|tarjeta|clave|token)\b/i;
const SENSITIVE_ACTION_PATTERN = /\b(delete|remove|destroy|erase|eliminar|borrar|suprimir|pay|payment|pagar|pago|purchase|comprar|checkout|transfer|transferir|emitir|finalizar|irreversible)\b/i;

function normalizeText(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

export function isSensitiveValueTarget(target: Element): boolean {
  const inputType = target.getAttribute('type')?.toLowerCase();
  if (inputType === 'password' || inputType === 'file') return true;

  const labels = Array.from(target.ownerDocument.querySelectorAll('label'))
    .filter((label) => label.htmlFor === (target as HTMLElement).id || label.contains(target))
    .map((label) => label.textContent ?? '');
  const context = [
    target.getAttribute('name'),
    target.getAttribute('autocomplete'),
    target.getAttribute('aria-label'),
    target.getAttribute('placeholder'),
    target.getAttribute('id'),
    ...labels
  ].filter(Boolean).join(' ');

  return PRIVATE_VALUE_PATTERN.test(normalizeText(context));
}

export function isSensitiveAction(action: RecorderAction, descriptor?: TargetDescriptor, target?: Element): boolean {
  if (target && isSensitiveValueTarget(target)) return true;
  const context = [
    action.label,
    action.text,
    descriptor?.accessibleName,
    descriptor?.label,
    descriptor?.text,
    descriptor?.name,
    ...Object.values(descriptor?.stableAttributes ?? {})
  ].filter(Boolean).join(' ');

  return SENSITIVE_ACTION_PATTERN.test(normalizeText(context));
}
