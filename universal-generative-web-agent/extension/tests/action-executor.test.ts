import { executeAction, SensitiveActionError } from '../replay/action-executor';
import type { RecorderAction } from '../shared/types';

function makeVisible(element: Element): void {
  element.getBoundingClientRect = () => ({
    width: 20,
    height: 20,
    top: 0,
    left: 0,
    right: 20,
    bottom: 20,
    x: 0,
    y: 0,
    toJSON: () => ({})
  });
}

describe('action executor', () => {
  it('fills text inputs through the native setter and emits input/change events', () => {
    document.body.innerHTML = '<input aria-label="Nombre" />';
    const input = document.querySelector('input')!;
    makeVisible(input);
    const events: string[] = [];
    input.addEventListener('input', () => events.push('input'));
    input.addEventListener('change', () => events.push('change'));
    const action: RecorderAction = { type: 'input', target: 'unknown', label: 'Nombre', value: 'Ana', timestamp: '' };

    executeAction(action, input, window.location.origin);

    expect(input.value).toBe('Ana');
    expect(events).toEqual(['input', 'change']);
  });

  it('selects only existing option values', () => {
    document.body.innerHTML = '<select aria-label="País"><option value="mx">México</option><option value="ar">Argentina</option></select>';
    const select = document.querySelector('select')!;
    makeVisible(select);

    expect(() => executeAction(
      { type: 'select', target: 'unknown', label: 'País', value: 'missing', timestamp: '' },
      select,
      window.location.origin
    )).toThrow(/opción/);
  });

  it('replays a form submit through requestSubmit and observes the submit event', () => {
    document.body.innerHTML = '<form action="/orders"><button type="submit">Guardar</button></form>';
    const form = document.querySelector('form')!;
    makeVisible(form);
    let submits = 0;
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      submits += 1;
    });

    const result = executeAction(
      { type: 'submit', target: 'unknown', label: 'Guardar', timestamp: '' },
      form,
      window.location.origin
    );

    expect(submits).toBe(1);
    expect(result.evidence[0]).toContain('submit');
  });

  it('blocks a submitter whose formaction leaves the authorized origin', () => {
    document.body.innerHTML = '<form action="/orders"><button type="submit" formaction="https://outside.test/pay">Enviar</button></form>';
    const button = document.querySelector('button')!;
    makeVisible(button);
    let submits = 0;
    document.querySelector('form')?.addEventListener('submit', () => submits += 1);

    expect(() => executeAction(
      { type: 'submit', target: 'unknown', label: 'Enviar', timestamp: '' },
      button,
      window.location.origin
    )).toThrow(/fuera del origen autorizado/);
    expect(submits).toBe(0);
  });

  it('blocks sensitive actions until explicitly approved once', () => {
    document.body.innerHTML = '<button aria-label="Eliminar cliente">Eliminar</button>';
    const button = document.querySelector('button')!;
    makeVisible(button);
    const action: RecorderAction = { type: 'click', target: 'unknown', label: 'Eliminar cliente', timestamp: '' };

    expect(() => executeAction(action, button, window.location.origin)).toThrow(SensitiveActionError);
    expect(() => executeAction(action, button, window.location.origin, true)).not.toThrow();
  });

  it('does not treat a focusable dialog container as a button', () => {
    document.body.innerHTML = '<div role="dialog" tabindex="-1">Pedido</div>';
    const dialog = document.querySelector('[role="dialog"]')!;
    makeVisible(dialog);

    expect(() => executeAction(
      { type: 'click', target: 'unknown', label: 'Pedido', timestamp: '' },
      dialog,
      window.location.origin
    )).toThrow(/sin semántica interactiva/);
  });

  it('replays a recorded custom dish div when its stock count has changed', () => {
    document.body.innerHTML = '<div role="dialog"><div id="dish">Porción de papas fritas S/ 12.00+ Añadir · 35</div></div>';
    const dish = document.getElementById('dish')!;
    const dialog = document.querySelector('[role="dialog"]')!;
    makeVisible(dish);
    let clicks = 0;
    dialog.addEventListener('click', () => clicks += 1);
    const action: RecorderAction = {
      type: 'click',
      target: 'unknown',
      label: 'Porción de papas fritas S/ 12.00+ Añadir · 42',
      targetDescriptor: {
        tag: 'div',
        role: 'div',
        label: 'Porción de papas fritas S/ 12.00+ Añadir · 42',
        text: 'Porción de papas fritas S/ 12.00+ Añadir · 42',
        customClickTarget: true
      },
      timestamp: ''
    };

    executeAction(action, dish, window.location.origin);

    expect(clicks).toBe(1);
  });
});
