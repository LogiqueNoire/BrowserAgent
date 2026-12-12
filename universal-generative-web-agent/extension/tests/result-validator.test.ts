import { validateActionResult } from '../replay/result-validator';
import type { DomSnapshot, RecorderAction, StepRecord } from '../shared/types';

function snapshot(label: string): DomSnapshot {
  return {
    page: { url: 'https://example.test', title: 'Order' },
    elements: [{
      id: 'e1',
      tag: 'div',
      role: 'dialog',
      label,
      accessibleName: label,
      enabled: true,
      visible: true
    }]
  };
}

describe('result validator', () => {
  it('verifies a custom click only when the recorded order change appears', () => {
    document.body.innerHTML = '<div role="dialog"><div>Dish</div></div>';
    const target = document.querySelector('[role="dialog"] div')!;
    const before = snapshot('Nuevo Pedido · Total: 0');
    const after = snapshot('Nuevo Pedido · Total: 21.90');
    const action: RecorderAction = {
      type: 'click',
      target: 'unknown',
      label: 'Dish',
      targetDescriptor: { tag: 'div', role: 'div', text: 'Dish', customClickTarget: true },
      timestamp: ''
    };
    const step: StepRecord = {
      step_id: 1,
      timestamp: '',
      observation_before: { elements: before.elements },
      action,
      observation_after: { elements: after.elements },
      change_summary: []
    };

    expect(validateActionResult(action, target, step, after, true)).toEqual({
      valid: true,
      verified: true,
      message: 'Se observó el cambio esperado después del click personalizado.'
    });
  });

  it('does not verify a custom click from unrelated DOM mutations alone', () => {
    document.body.innerHTML = '<div role="dialog"><div>Dish</div></div>';
    const target = document.querySelector('[role="dialog"] div')!;
    const unchanged = snapshot('Nuevo Pedido · Total: 0');
    const action: RecorderAction = {
      type: 'click',
      target: 'unknown',
      label: 'Dish',
      targetDescriptor: { tag: 'div', role: 'div', text: 'Dish', customClickTarget: true },
      timestamp: ''
    };
    const step: StepRecord = {
      step_id: 1,
      timestamp: '',
      observation_before: { elements: unchanged.elements },
      action,
      observation_after: { elements: unchanged.elements },
      change_summary: []
    };

    expect(validateActionResult(action, target, step, unchanged, true)).toMatchObject({
      valid: false,
      verified: false,
      message: 'El click personalizado no produjo el cambio esperado en la página.'
    });
  });

  it('accepts a form submit that removes its target from the DOM', () => {
    document.body.innerHTML = '<form><button type="submit">Guardar</button></form>';
    const target = document.querySelector('form')!;
    target.remove();
    const action: RecorderAction = {
      type: 'submit',
      target: 'unknown',
      label: 'Guardar',
      timestamp: ''
    };
    const step: StepRecord = {
      step_id: 1,
      timestamp: '',
      observation_before: { elements: [] },
      action,
      observation_after: { elements: [] },
      change_summary: []
    };

    expect(validateActionResult(action, target, step, snapshot('Pedido guardado'), true)).toEqual({
      valid: true,
      verified: true,
      message: 'El envío retiró el objetivo del DOM.'
    });
  });
});
