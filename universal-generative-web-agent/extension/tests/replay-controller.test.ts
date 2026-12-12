import { ReplayController } from '../replay/replay-controller';
import type { InteractiveElement, TrajectorySession } from '../shared/types';

function interactive(tag: string, label: string, id: string, name?: string): InteractiveElement {
  return {
    id,
    tag,
    role: tag === 'button' ? 'button' : tag === 'select' ? 'combobox' : 'textbox',
    label,
    accessibleName: label,
    name,
    enabled: true,
    visible: true
  };
}

function action(type: 'click' | 'input' | 'select', label: string, value?: string) {
  return { type, target: 'unknown', label, value, timestamp: '' } as const;
}

describe('replay controller', () => {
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

    Object.defineProperty(HTMLElement.prototype, 'getBoundingClientRect', {
      configurable: true,
      value: () => ({ width: 40, height: 20, top: 0, left: 0, right: 40, bottom: 20, x: 0, y: 0, toJSON: () => ({}) })
    });
    document.body.innerHTML = `
      <button id="new" aria-label="Nuevo cliente">Nuevo</button>
      <section id="form" hidden>
        <input id="name" aria-label="Nombre del cliente" />
        <select id="country" aria-label="País">
          <option value="mx">México</option><option value="ar">Argentina</option><option value="es">España</option>
        </select>
        <button id="save" aria-label="Enviar">Enviar</button>
      </section>
      <table><tbody id="rows"></tbody></table>
    `;
    document.getElementById('new')!.addEventListener('click', () => {
      document.getElementById('form')!.removeAttribute('hidden');
    });
    document.getElementById('save')!.addEventListener('click', () => {
      (document.getElementById('rows') as HTMLTableSectionElement).insertRow().insertCell().textContent =
        `${(document.getElementById('name') as HTMLInputElement).value}|${(document.getElementById('country') as HTMLSelectElement).value}`;
    });
  });

  it('replays the supplied legacy action pattern without temporary target IDs', async () => {
    const newButton = interactive('button', 'Nuevo cliente', 'e1');
    const nameInput = interactive('input', 'Nombre del cliente', 'e2');
    const countrySelect = { ...interactive('select', 'País', 'e3'), role: 'select', type: 'select-one' };
    const saveButton = interactive('button', 'Enviar', 'e4');
    const trajectory: TrajectorySession = {
      session_id: 'replay-test',
      started_at: new Date().toISOString(),
      ended_at: null,
      steps: [
        { step_id: 1, timestamp: '', observation_before: { elements: [newButton] }, action: action('click', 'Nuevo cliente'), observation_after: { elements: [newButton] }, change_summary: [] },
        { step_id: 2, timestamp: '', observation_before: { elements: [newButton, nameInput] }, action: action('click', 'Nombre del cliente'), observation_after: { elements: [newButton, nameInput] }, change_summary: [] },
        { step_id: 3, timestamp: '', observation_before: { elements: [newButton, nameInput] }, action: action('input', 'Nombre del cliente', 'Cliente de prueba'), observation_after: { elements: [newButton, nameInput] }, change_summary: [] },
        { step_id: 4, timestamp: '', observation_before: { elements: [countrySelect] }, action: action('click', 'País'), observation_after: { elements: [countrySelect] }, change_summary: [] },
        { step_id: 5, timestamp: '', observation_before: { elements: [countrySelect] }, action: action('input', 'País', 'ar'), observation_after: { elements: [countrySelect] }, change_summary: [] },
        { step_id: 6, timestamp: '', observation_before: { elements: [countrySelect] }, action: action('select', 'País', 'ar'), observation_after: { elements: [countrySelect] }, change_summary: [] },
        { step_id: 7, timestamp: '', observation_before: { elements: [countrySelect] }, action: action('click', 'País'), observation_after: { elements: [countrySelect] }, change_summary: [] },
        { step_id: 8, timestamp: '', observation_before: { elements: [saveButton] }, action: action('click', 'Enviar'), observation_after: { elements: [saveButton] }, change_summary: [] }
      ]
    };

    const controller = new ReplayController();
    await controller.start(trajectory, window.location.origin, true, 1);
    const result = await waitForStatus(controller, 'completed');

    expect(result.completedSteps).toBe(8);
    expect((document.getElementById('name') as HTMLInputElement).value).toBe('Cliente de prueba');
    expect((document.getElementById('country') as HTMLSelectElement).value).toBe('ar');
    expect(document.querySelector('#rows td')?.textContent).toBe('Cliente de prueba|ar');
  });

  it('requires explicit user authorization and rejects a different origin', async () => {
    const controller = new ReplayController();
    const emptyTrajectory: TrajectorySession = {
      session_id: 'origin-check',
      started_at: new Date().toISOString(),
      ended_at: null,
      steps: [{
        step_id: 1,
        timestamp: '',
        observation_before: { elements: [] },
        action: action('click', 'No existe'),
        observation_after: { elements: [] },
        change_summary: []
      }]
    };

    await expect(controller.start(emptyTrajectory, window.location.origin, false, 1))
      .rejects.toThrow(/Autoriza explícitamente/);
    await expect(controller.start(emptyTrajectory, 'https://unauthorized.example', true, 1))
      .rejects.toThrow(/cambió de origen/);
  });

  it('pauses while waiting for a target and resumes when it appears', async () => {
    document.body.innerHTML = '<button id="delayed" hidden aria-label="Continuar">Continuar</button>';
    const target = interactive('button', 'Continuar', 'e1');
    const trajectory = oneStepTrajectory('pause-resume', target, action('click', 'Continuar'));
    const controller = new ReplayController();

    await controller.start(trajectory, window.location.origin, true, 1);
    await new Promise((resolve) => setTimeout(resolve, 50));
    await controller.pause();
    const paused = await waitForStatus(controller, 'paused');
    expect(paused.completedSteps).toBe(0);

    document.getElementById('delayed')!.removeAttribute('hidden');
    await controller.resume();
    const completed = await waitForStatus(controller, 'completed');
    expect(completed.completedSteps).toBe(1);
  });

  it('stops without performing a pending action', async () => {
    document.body.innerHTML = '<button hidden aria-label="Continuar">Continuar</button>';
    const trajectory = oneStepTrajectory(
      'stop-test',
      interactive('button', 'Continuar', 'e1'),
      action('click', 'Continuar')
    );
    const controller = new ReplayController();

    await controller.start(trajectory, window.location.origin, true, 1);
    await new Promise((resolve) => setTimeout(resolve, 50));
    await controller.stop();
    const stopped = await waitForStatus(controller, 'stopped');

    expect(stopped.completedSteps).toBe(0);
    expect(document.querySelector('button')?.hasAttribute('hidden')).toBe(true);
  });

  it('cancels the DOM-settle wait when stopped during ongoing page changes', async () => {
    document.body.innerHTML = '<button aria-label="Continuar">Continuar</button>';
    let mutationTimer: ReturnType<typeof setInterval> | null = null;
    const button = document.querySelector('button')!;
    button.addEventListener('click', () => {
      mutationTimer = setInterval(() => {
        document.body.append(document.createElement('span'));
      }, 10);
    });
    const trajectory = oneStepTrajectory(
      'stop-during-settle',
      interactive('button', 'Continuar', 'e1'),
      action('click', 'Continuar')
    );
    const controller = new ReplayController();

    try {
      await controller.start(trajectory, window.location.origin, true, 1);
      await new Promise<void>((resolve, reject) => {
        const deadline = Date.now() + 1000;
        const check = (): void => {
          if (mutationTimer) {
            resolve();
          } else if (Date.now() >= deadline) {
            reject(new Error('The replay did not execute its action.'));
          } else {
            setTimeout(check, 10);
          }
        };
        check();
      });

      const stopStartedAt = Date.now();
      await controller.stop();

      expect(Date.now() - stopStartedAt).toBeLessThan(500);
      expect(controller.getState().status).toBe('stopped');
      expect(controller.getState().completedSteps).toBe(0);
    } finally {
      if (mutationTimer) clearInterval(mutationTimer);
    }
  });

  it('pauses on sensitive actions and requires one-time approval', async () => {
    document.body.innerHTML = '<button id="delete" aria-label="Eliminar cliente">Eliminar</button>';
    let clicked = false;
    document.getElementById('delete')!.addEventListener('click', () => { clicked = true; });
    const trajectory = oneStepTrajectory(
      'sensitive-test',
      interactive('button', 'Eliminar cliente', 'e1'),
      action('click', 'Eliminar cliente')
    );
    const controller = new ReplayController();

    await controller.start(trajectory, window.location.origin, true, 1);
    const approval = await waitForStatus(controller, 'awaiting-approval');
    expect(approval.approvalRequired).toBe(true);
    expect(clicked).toBe(false);

    await controller.authorizeSensitiveStepOnce();
    const completed = await waitForStatus(controller, 'completed');
    expect(completed.completedSteps).toBe(1);
    expect(clicked).toBe(true);
  });

  it('allows retry only after the ambiguous target is corrected', async () => {
    document.body.innerHTML = '<button aria-label="Guardar">Uno</button><button aria-label="Guardar">Dos</button>';
    const trajectory = oneStepTrajectory(
      'retry-test',
      interactive('button', 'Guardar', 'e1'),
      action('click', 'Guardar')
    );
    const controller = new ReplayController();

    await controller.start(trajectory, window.location.origin, true, 1);
    const failed = await waitForStatus(controller, 'failed');
    expect(failed.error).toMatch(/varios elementos/);

    document.querySelectorAll('button')[1].remove();
    await controller.retry();
    const completed = await waitForStatus(controller, 'completed');
    expect(completed.completedSteps).toBe(1);
  });

  it('waits for the user to select among ambiguous plus buttons', async () => {
    document.body.innerHTML = `
      <ul>
        <li><span>Pollo a la brasa</span><button aria-label="+">+</button></li>
        <li><span>Ensalada</span><button aria-label="+">+</button></li>
      </ul>
    `;
    const buttons = Array.from(document.querySelectorAll('button'));
    buttons.forEach((button) => {
      Object.defineProperty(button, 'getBoundingClientRect', {
        configurable: true,
        value: () => ({
          width: 20, height: 20, top: 0, left: 0, right: 20, bottom: 20, x: 0, y: 0, toJSON: () => ({})
        })
      });
    });
    let firstClicked = false;
    let secondClicked = false;
    buttons[0].addEventListener('click', () => { firstClicked = true; });
    buttons[1].addEventListener('click', () => { secondClicked = true; });
    const target = interactive('button', '+', 'e1');
    const trajectory = oneStepTrajectory('choose-ambiguous', target, action('click', '+'));
    const controller = new ReplayController();

    await controller.start(trajectory, window.location.origin, true, 1);
    const failed = await waitForStatus(controller, 'failed');
    expect(failed.candidateTargets).toHaveLength(2);
    expect(firstClicked || secondClicked).toBe(false);

    await controller.selectAmbiguousCandidate(1);
    const completed = await waitForStatus(controller, 'completed');
    expect(completed.completedSteps).toBe(1);
    expect(firstClicked).toBe(false);
    expect(secondClicked).toBe(true);
  });
});

function oneStepTrajectory(sessionId: string, target: InteractiveElement, stepAction: ReturnType<typeof action>): TrajectorySession {
  return {
    session_id: sessionId,
    started_at: new Date().toISOString(),
    ended_at: null,
    steps: [{
      step_id: 1,
      timestamp: '',
      observation_before: { elements: [target] },
      action: stepAction,
      observation_after: { elements: [target] },
      change_summary: []
    }]
  };
}

async function waitForStatus(controller: ReplayController, expected: string): Promise<ReturnType<ReplayController['getState']>> {
  const deadline = Date.now() + 5000;
  while (Date.now() < deadline) {
    const state = controller.getState();
    if (state.status === expected) return state;
    if (state.status === 'failed') throw new Error(state.error ?? 'Replay failed');
    await new Promise((resolve) => setTimeout(resolve, 25));
  }
  throw new Error(`Timed out waiting for replay status ${expected}`);
}
