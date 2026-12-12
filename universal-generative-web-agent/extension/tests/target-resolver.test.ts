import { JSDOM } from 'jsdom';
import { resolveTarget, TargetResolutionError } from '../replay/target-resolver';
import { describeTarget } from '../shared/target-descriptor';
import type { RecorderAction, StepRecord } from '../shared/types';

function makeStep(action: RecorderAction): StepRecord {
  return {
    step_id: 1,
    timestamp: '',
    observation_before: {
      elements: [{
        id: 'e1',
        tag: 'button',
        role: 'button',
        label: action.label ?? '',
        accessibleName: action.label,
        enabled: true,
        visible: true
      }]
    },
    action,
    observation_after: { elements: [] },
    change_summary: []
  };
}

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

describe('target resolver', () => {
  it('resolves a legacy target using its recorded accessible name after reload', () => {
    const dom = new JSDOM('<button aria-label="Nuevo cliente">Crear</button>');
    const button = dom.window.document.querySelector('button')!;
    makeVisible(button);
    const action: RecorderAction = {
      type: 'click',
      target: 'unknown',
      label: 'Nuevo cliente',
      timestamp: ''
    };

    expect(resolveTarget(action, makeStep(action), dom.window.document)).toBe(button);
  });

  it('resolves a recorded form submission to its form', () => {
    const dom = new JSDOM(`
      <form aria-label="Registrar pedido">
        <button type="submit">Guardar</button>
      </form>
    `);
    const form = dom.window.document.querySelector('form')!;
    const button = dom.window.document.querySelector('button')!;
    makeVisible(form);
    makeVisible(button);
    const descriptor = describeTarget(form);
    const action: RecorderAction = {
      type: 'submit',
      target: 'unknown',
      label: descriptor.label,
      targetDescriptor: descriptor,
      timestamp: ''
    };

    expect(resolveTarget(action, makeStep(action), dom.window.document)).toBe(form);
  });

  it('fails rather than choosing between duplicate semantic matches', () => {
    const dom = new JSDOM('<button aria-label="Guardar">Uno</button><button aria-label="Guardar">Dos</button>');
    dom.window.document.querySelectorAll('button').forEach(makeVisible);
    const action: RecorderAction = {
      type: 'click',
      target: 'unknown',
      label: 'Guardar',
      timestamp: ''
    };

    expect(() => resolveTarget(action, makeStep(action), dom.window.document))
      .toThrow(TargetResolutionError);
    try {
      resolveTarget(action, makeStep(action), dom.window.document);
    } catch (error) {
      expect((error as TargetResolutionError).reason).toBe('ambiguous');
    }
  });

  it('reports a missing target', () => {
    const dom = new JSDOM('<button aria-label="Cancelar">Cancelar</button>');
    makeVisible(dom.window.document.querySelector('button')!);
    const action: RecorderAction = {
      type: 'click',
      target: 'unknown',
      label: 'Guardar',
      timestamp: ''
    };

    expect(() => resolveTarget(action, makeStep(action), dom.window.document))
      .toThrow(/No se encontró/);
  });

  it('rejects a recorded dialog container instead of replaying a fake click', () => {
    const dom = new JSDOM('<div role="dialog" aria-label="Pedido" tabindex="-1">Pedido</div>');
    const dialog = dom.window.document.querySelector('[role="dialog"]')!;
    makeVisible(dialog);
    const action: RecorderAction = {
      type: 'click',
      target: 'unknown',
      label: 'Pedido',
      timestamp: ''
    };
    const step: StepRecord = {
      ...makeStep(action),
      observation_before: {
        elements: [{
          id: 'e1',
          tag: 'div',
          role: 'dialog',
          label: 'Pedido',
          accessibleName: 'Pedido',
          enabled: true,
          visible: true
        }]
      }
    };

    expect(() => resolveTarget(action, step, dom.window.document))
      .toThrow(/apuntó al diálogo completo/);
  });

  it('resolves a recorded custom dish div instead of a similarly named tab', () => {
    document.body.innerHTML = `
      <div role="dialog">
        <button>Pollos a la Brasa</button>
        <div class="product-list">
          <article><div class="dish-name">1/4 Pollo a la Brasa</div></article>
          <article><div>Porción de papas fritas</div></article>
        </div>
      </div>
    `;
    const dish = document.querySelector('.dish-name')!;
    makeVisible(dish);
    document.querySelectorAll('button, article, .product-list').forEach(makeVisible);
    const descriptor = { ...describeTarget(dish), customClickTarget: true };
    const action: RecorderAction = {
      type: 'click',
      target: 'unknown',
      label: descriptor.label,
      targetDescriptor: descriptor,
      timestamp: ''
    };
    const step: StepRecord = {
      ...makeStep(action),
      action,
      observation_before: { elements: [] }
    };

    expect(resolveTarget(action, step)).toBe(dish);
  });

  it('resolves an add button after its stock count changes using product context', () => {
    document.body.innerHTML = `
      <div role="dialog">
        <button>Pollos a la Brasa</button>
        <article>
          <div>1/4 Pollo a la Brasa</div>
          <button class="add">+ Añadir · 42</button>
        </article>
        <article>
          <div>Ensalada Familiar</div>
          <button>+ Añadir · 45</button>
        </article>
      </div>
    `;
    const addButton = document.querySelector('.add') as HTMLButtonElement;
    document.querySelectorAll('button, article, article div, [role="dialog"]').forEach(makeVisible);
    const descriptor = describeTarget(addButton);
    addButton.textContent = '+ Añadir · 39';
    const action: RecorderAction = {
      type: 'click',
      target: 'unknown',
      label: '+ Añadir · 42',
      targetDescriptor: descriptor,
      timestamp: ''
    };

    expect(resolveTarget(action, makeStep(action))).toBe(addButton);
  });

  it('resolves a recorded product-card div when its stock count changes', () => {
    document.body.innerHTML = `
      <div role="dialog">
        <div class="product-grid">
          <div class="product-card" id="target-card">Porción de papas fritas S/ 12.00+ Añadir · 35</div>
          <div class="product-card">Ensalada familiar S/ 18.00+ Añadir · 20</div>
        </div>
      </div>
    `;
    const card = document.getElementById('target-card')!;
    document.querySelectorAll('[role="dialog"], .product-grid, .product-card').forEach(makeVisible);
    const descriptor = { ...describeTarget(card), customClickTarget: true };
    card.textContent = 'Porción de papas fritas S/ 12.00+ Añadir · 32';
    const action: RecorderAction = {
      type: 'click',
      target: 'unknown',
      label: 'Porción de papas fritas S/ 12.00+ Añadir · 35',
      targetDescriptor: descriptor,
      timestamp: ''
    };

    expect(resolveTarget(action, makeStep(action))).toBe(card);
  });

  it('uses the parent item context to distinguish repeated plus buttons', () => {
    const dom = new JSDOM(`
      <ul>
        <li><span>Pollo a la brasa</span><button aria-label="+">+</button></li>
        <li><span>Ensalada</span><button aria-label="+">+</button></li>
      </ul>
    `);
    const buttons = Array.from(dom.window.document.querySelectorAll('button'));
    buttons.forEach(makeVisible);
    const descriptor = describeTarget(buttons[0]);
    const action: RecorderAction = {
      type: 'click',
      target: 'unknown',
      label: '+',
      targetDescriptor: descriptor,
      timestamp: ''
    };

    expect(resolveTarget(action, makeStep(action), dom.window.document)).toBe(buttons[0]);
  });
});
