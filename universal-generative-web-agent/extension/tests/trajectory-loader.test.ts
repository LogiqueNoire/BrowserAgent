import { loadTrajectory, TrajectoryFormatError } from '../replay/trajectory-loader';

function legacyTrajectory(actionType = 'click'): object {
  return {
    session_id: 'legacy-session',
    started_at: '2026-11-10T20:00:00.000Z',
    ended_at: null,
    steps: [{
      step_id: 1,
      timestamp: '2026-11-10T20:00:01.000Z',
      observation_before: {
        elements: [{
          id: 'e1',
          tag: 'button',
          role: 'button',
          label: 'Nuevo cliente',
          accessibleName: 'Nuevo cliente',
          enabled: true,
          visible: true
        }]
      },
      action: {
        type: actionType,
        target: 'unknown',
        label: 'Nuevo cliente',
        text: 'Nuevo cliente',
        timestamp: '2026-11-10T20:00:01.000Z'
      },
      observation_after: { elements: [] },
      change_summary: []
    }]
  };
}

describe('trajectory loader', () => {
  it('loads the legacy recorder format with unknown temporary targets', () => {
    const trajectory = loadTrajectory(JSON.stringify(legacyTrajectory()));
    expect(trajectory.session_id).toBe('legacy-session');
    expect(trajectory.steps[0].action.target).toBe('unknown');
    expect(trajectory.steps[0].observation_before.elements[0].label).toBe('Nuevo cliente');
  });

  it('preserves the trajectory name', () => {
    const trajectory = loadTrajectory({
      ...legacyTrajectory(),
      name: ' T2_PARA LLEVAR 2_2026-11-14T04-00-57-341Z '
    });

    expect(trajectory.name).toBe('T2_PARA LLEVAR 2_2026-11-14T04-00-57-341Z');
  });

  it('loads form submit actions recorded by the recorder', () => {
    const trajectory = loadTrajectory(legacyTrajectory('submit'));

    expect(trajectory.steps[0].action.type).toBe('submit');
  });

  it('drops a submit event immediately duplicated by clicking its submit button', () => {
    const source = legacyTrajectory();
    const steps = (source as { steps: Array<Record<string, unknown>> }).steps;
    const first = steps[0] as Record<string, unknown>;
    const firstAction = first.action as Record<string, unknown>;
    firstAction.targetDescriptor = {
      tag: 'button',
      role: 'button',
      type: 'submit',
      label: 'Guardar'
    };
    firstAction.timestamp = '2026-11-10T20:00:01.000Z';

    const submitStep = {
      ...first,
      step_id: 2,
      timestamp: '2026-11-10T20:00:01.100Z',
      action: {
        type: 'submit',
        target: 'unknown',
        targetDescriptor: { tag: 'form', role: 'form', label: 'Guardar' },
        label: 'Guardar',
        timestamp: '2026-11-10T20:00:01.100Z'
      }
    };

    const trajectory = loadTrajectory({ ...source, steps: [first, submitStep] });

    expect(trajectory.steps).toHaveLength(1);
    expect(trajectory.steps[0].action.type).toBe('click');
  });

  it('rejects action types that replay does not implement', () => {
    expect(() => loadTrajectory(legacyTrajectory('hover'))).toThrow(TrajectoryFormatError);
  });

  it('rejects redacted values instead of filling them with a fallback', () => {
    const trajectory = legacyTrajectory();
    const steps = (trajectory as { steps: Array<{ action: Record<string, unknown> }> }).steps;
    steps[0].action.type = 'input';
    steps[0].action.valueRedacted = true;
    steps[0].action.value = undefined;

    expect(() => loadTrajectory(trajectory)).toThrow(/valor sensible omitido/);
  });

  it('accepts a semantic target object and normalizes fill to the recorder input action', () => {
    const trajectory = legacyTrajectory();
    const steps = (trajectory as { steps: Array<{ action: Record<string, unknown> }> }).steps;
    steps[0].action.type = 'fill';
    steps[0].action.target = {
      id: 'name-field',
      tag: 'input',
      role: 'textbox',
      accessible_name: 'Nombre del cliente',
      attributes: { name: 'customer-name', onclick: 'alert(1)' }
    };
    steps[0].action.value = 'Demo';

    const loaded = loadTrajectory(trajectory);
    expect(loaded.steps[0].action.type).toBe('input');
    expect(loaded.steps[0].action.target).toBe('unknown');
    expect(loaded.steps[0].action.targetDescriptor?.accessibleName).toBe('Nombre del cliente');
    expect(loaded.steps[0].action.targetDescriptor?.stableAttributes).toEqual({ name: 'customer-name' });
  });

  it('preserves the custom click target marker when importing a trajectory', () => {
    const trajectory = legacyTrajectory();
    const steps = (trajectory as { steps: Array<{ action: Record<string, unknown> }> }).steps;
    steps[0].action.targetDescriptor = {
      tag: 'div',
      role: 'div',
      label: '1/4 Pollo a la Brasa',
      text: '1/4 Pollo a la Brasa',
      customClickTarget: true
    };

    const loaded = loadTrajectory(trajectory);

    expect(loaded.steps[0].action.targetDescriptor?.customClickTarget).toBe(true);
  });
});
