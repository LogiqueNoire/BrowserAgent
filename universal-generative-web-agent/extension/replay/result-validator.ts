import type { DomSnapshot, RecorderAction, StepRecord } from '../shared/types';

export interface ValidationResult {
  valid: boolean;
  verified: boolean;
  message: string;
}

export function validateActionResult(
  action: RecorderAction,
  target: Element,
  step: StepRecord,
  after: DomSnapshot,
  domChanged: boolean
): ValidationResult {
  if (!target.isConnected) {
    if (action.type === 'submit') {
      return { valid: true, verified: true, message: 'El envío retiró el objetivo del DOM.' };
    }
    if (action.type === 'click' && domChanged) {
      return {
        valid: true,
        verified: true,
        message: 'El click produjo un cambio observable y retiró el objetivo de la interfaz.'
      };
    }
    return { valid: false, verified: false, message: 'El objetivo desapareció del DOM durante la acción.' };
  }

  if ((action.type === 'input' || action.type === 'select') && action.value !== undefined) {
    const actualValue = (target as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement).value;
    if (actualValue !== action.value) {
      return { valid: false, verified: false, message: `El valor no coincide con lo esperado: "${actualValue}".` };
    }
    return { valid: true, verified: true, message: 'El valor del campo coincide con la trayectoria.' };
  }

  if (action.type === 'scroll' && action.scrollPosition) {
    const isDocumentScroll = target === document.body || target === document.documentElement || target === document.scrollingElement;
    const actual = isDocumentScroll
      ? { x: window.scrollX, y: window.scrollY }
      : { x: (target as HTMLElement).scrollLeft, y: (target as HTMLElement).scrollTop };
    const positionMatches = Math.abs(actual.x - action.scrollPosition.x) < 2
      && Math.abs(actual.y - action.scrollPosition.y) < 2;
    return positionMatches
      ? { valid: true, verified: true, message: 'La posición de scroll coincide con la trayectoria.' }
      : { valid: false, verified: false, message: 'No se alcanzó la posición de scroll esperada.' };
  }

  const expectedNewElements = getExpectedNewElements(step);
  const missingExpected = expectedNewElements.filter((expected) =>
    !after.elements.some((actual) => elementSignature(actual) === elementSignature(expected))
  );
  if (missingExpected.length > 0) {
    // A recorded click can capture a short-lived loading label (for example,
    // "Enviando...") that has already disappeared by the time replay settles.
    // Accept that transition only when the replay observed a real DOM change.
    if (action.type === 'click' && domChanged) {
      return {
        valid: true,
        verified: true,
        message: 'El DOM cambió después del click; el estado transitorio grabado ya no está visible.'
      };
    }
    return {
      valid: false,
      verified: false,
      message: `No apareció el elemento esperado "${missingExpected[0].label}".`
    };
  }

  if (action.type === 'click' && action.targetDescriptor?.customClickTarget) {
    if (expectedNewElements.length === 0) {
      return {
        valid: false,
        verified: false,
        message: 'El click personalizado no produjo el cambio esperado en la página.'
      };
    }
    return {
      valid: true,
      verified: true,
      message: 'Se observó el cambio esperado después del click personalizado.'
    };
  }

  if (domChanged) {
    return { valid: true, verified: true, message: 'Se observó un cambio en el DOM después de la acción.' };
  }
  return { valid: true, verified: false, message: 'La acción se ejecutó, pero no se observó un cambio del DOM.' };
}

function getExpectedNewElements(step: StepRecord): StepRecord['observation_after']['elements'] {
  const before = new Set(step.observation_before.elements.map(elementSignature));
  return step.observation_after.elements.filter((element) => !before.has(elementSignature(element)));
}

function elementSignature(element: DomSnapshot['elements'][number]): string {
  return [
    element.tag,
    element.role,
    element.accessibleName ?? element.ariaLabel ?? '',
    element.label,
    element.placeholder ?? '',
    element.name ?? ''
  ].join('|').toLowerCase();
}
