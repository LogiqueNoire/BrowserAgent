import { JSDOM } from 'jsdom';
import { buildRecorderAction, captureUserAction, getActionType } from '../content/event-capture';
import { attachRecorderListeners, DomRecorder } from '../content/recorder';
import { readSession } from '../storage/trajectory-store';

describe('event capture', () => {
  let detachRecorderListeners: (() => void) | undefined;

  beforeEach(() => {
    const store = new Map<string, unknown>();
    Object.defineProperty(globalThis, 'chrome', {
      value: {
        runtime: { lastError: undefined },
        storage: {
          local: {
            get: (keys: string | string[], callback: (items: Record<string, unknown>) => void) => {
              const names = Array.isArray(keys) ? keys : [keys];
              callback(Object.fromEntries(names.filter((key) => store.has(key)).map((key) => [key, store.get(key)])));
            },
            set: (items: Record<string, unknown>, callback: () => void) => {
              Object.entries(items).forEach(([key, value]) => store.set(key, value));
              callback();
            },
            remove: (keys: string | string[], callback: () => void) => {
              (Array.isArray(keys) ? keys : [keys]).forEach((key) => store.delete(key));
              callback();
            }
          }
        }
      },
      configurable: true
    });
  });

  afterEach(() => {
    detachRecorderListeners?.();
    detachRecorderListeners = undefined;
  });

  it('captures a click action from an interactive control', () => {
    const dom = new JSDOM('<button id="save">Guardar</button>');
    const { document } = dom.window;
    const button = document.getElementById('save') as HTMLButtonElement;

    const event = new dom.window.MouseEvent('click', { bubbles: true, cancelable: true });
    button.dispatchEvent(event);

    const action = captureUserAction(event, button);
    expect(action).not.toBeNull();
    expect(action?.type).toBe('click');
    expect(action?.label).toContain('Guardar');
    expect(getActionType(event)).toBe('click');
  });

  it('captures an input action for text fields', () => {
    const dom = new JSDOM('<input id="name" type="text" value="Ana" />');
    const input = dom.window.document.getElementById('name') as HTMLInputElement;
    const event = new dom.window.Event('input', { bubbles: true });
    input.dispatchEvent(event);

    const action = captureUserAction(event, input);
    expect(action).not.toBeNull();
    expect(action?.type).toBe('input');
    expect(action?.value).toBe('Ana');
  });

  it('targets the submitting button for a form submit action', () => {
    const dom = new JSDOM('<form><button type="submit">Guardar</button></form>');
    const form = dom.window.document.querySelector('form')!;
    const button = dom.window.document.querySelector('button')!;
    const event = new dom.window.SubmitEvent('submit', { bubbles: true, submitter: button });

    form.dispatchEvent(event);

    const action = captureUserAction(event);
    expect(action?.type).toBe('submit');
    expect(action?.target).toBe(button);
  });

  it('records custom dish content inside a dialog without recording the dialog surface', () => {
    const dom = new JSDOM(`
      <div role="dialog" aria-label="Pedido">
        <div id="card">Primer plato</div>
        <button id="add" aria-label="Añadir primer plato">Añadir</button>
      </div>
    `);
    const dialog = dom.window.document.querySelector('[role="dialog"]')!;
    const card = dom.window.document.getElementById('card')!;
    const addButton = dom.window.document.getElementById('add')!;
    const dialogClick = new dom.window.MouseEvent('click', { bubbles: true, composed: true });
    const cardClick = new dom.window.MouseEvent('click', { bubbles: true, composed: true });
    const buttonClick = new dom.window.MouseEvent('click', { bubbles: true, composed: true });

    dialog.dispatchEvent(dialogClick);
    card.dispatchEvent(cardClick);
    addButton.dispatchEvent(buttonClick);

    expect(captureUserAction(dialogClick)).toBeNull();
    expect(captureUserAction(cardClick)?.target).toBe(card);
    expect(buildRecorderAction(cardClick, card)?.targetDescriptor?.customClickTarget).toBe(true);
    expect(captureUserAction(buttonClick)?.target).toBe(addButton);
  });

  it('records the repeated product-card div instead of a child with volatile stock text', () => {
    const dom = new JSDOM(`
      <div role="dialog">
        <div class="product-grid">
          <div class="product-card">
            <span>Porción de papas fritas</span>
            <div class="price-stock">S/ 12.00+ Añadir · 35</div>
          </div>
          <div class="product-card">
            <span>Ensalada familiar</span>
            <div class="price-stock">S/ 18.00+ Añadir · 20</div>
          </div>
        </div>
      </div>
    `);
    const card = dom.window.document.querySelector('.product-card')!;
    const stock = card.querySelector('.price-stock')!;
    const event = new dom.window.MouseEvent('click', { bubbles: true, composed: true });

    stock.dispatchEvent(event);

    expect(captureUserAction(event)?.target).toBe(card);
    expect(buildRecorderAction(event, card)?.targetDescriptor?.customClickTarget).toBe(true);
  });

  it('groups sequential text input events into one persisted step and flushes on stop', async () => {
    document.body.innerHTML = '<input id="name" aria-label="Nombre" />';
    const input = document.getElementById('name') as HTMLInputElement;
    const recorder = new DomRecorder();
    detachRecorderListeners = attachRecorderListeners(recorder);
    await recorder.start();

    for (const value of ['A', 'An', 'Ana']) {
      input.value = value;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }

    await recorder.stop();
    const session = await readSession();
    expect(session?.steps).toHaveLength(1);
    expect(session?.steps[0].action.value).toBe('Ana');
  });

  it('records the DOM after the page click handler updates it', async () => {
    document.body.innerHTML = '<button id="add">Añadir producto</button>';
    const button = document.getElementById('add')!;
    button.addEventListener('click', () => {
      const selected = document.createElement('button');
      selected.setAttribute('aria-label', 'Quitar producto');
      selected.textContent = '−';
      document.body.appendChild(selected);
    });

    const recorder = new DomRecorder();
    detachRecorderListeners = attachRecorderListeners(recorder);
    await recorder.start();
    button.click();
    await recorder.stop();

    const session = await readSession();
    expect(session?.steps).toHaveLength(1);
    expect(session?.steps[0].observation_before.elements.some((element) => element.label === 'Quitar producto')).toBe(false);
    expect(session?.steps[0].observation_after.elements.some((element) => element.label === 'Quitar producto')).toBe(true);
    expect(session?.steps[0].change_summary.some((entry) => entry.includes('Added'))).toBe(true);
  });

  it('does not record the submit event twice after clicking its submitter', async () => {
    document.body.innerHTML = '<form><button type="submit">Guardar</button></form>';
    document.querySelector('form')?.addEventListener('submit', (event) => event.preventDefault());
    const button = document.querySelector('button')!;
    const recorder = new DomRecorder();
    detachRecorderListeners = attachRecorderListeners(recorder);
    await recorder.start();

    button.click();
    await recorder.stop();

    const session = await readSession();
    expect(session?.steps).toHaveLength(1);
    expect(session?.steps[0].action.type).toBe('click');
  });
});
