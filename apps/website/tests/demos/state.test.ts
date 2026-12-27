import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEMO_EVENTS, trackDemo } from '@/lib/demos/demoAnalytics';
import { demoReducer, initialState, type DemoAction, type DemoState } from '@/lib/demos/demoState';
import { planRun, resultOf } from '@/lib/demos/momentumPhysics';
import { adaptPixelRatio, chooseQuality, planRendering, type DeviceFacts } from '@/lib/demos/renderingCapabilities';

const run = (...actions: DemoAction[]) => actions.reduce(demoReducer, initialState());
const ask = (topic: 'fractions' | 'collisions', action: 'explain' | 'quiz' = 'explain'): DemoAction =>
  ({ type: 'ask', text: 'a question', reply: { kind: 'answer', topic, action } });

describe('moving between previews', () => {
  it('keeps each preview’s work when the visitor switches away and back', () => {
    const state = run(
      { type: 'patch', slice: 'fractions', value: { factor: 4 } },
      ask('fractions'),
      { type: 'open', demo: 'labs', lab: 'circuit' },
      { type: 'patch', slice: 'circuit', value: { voltage: 9 } },
      { type: 'open', demo: 'playground' },
    );
    expect(state.fractions.factor).toBe(4);
    expect(state.assistant.entries).toHaveLength(2);
    expect(state.circuit.voltage).toBe(9);
    expect(state.lab).toBe('circuit');
  });

  it('asks for 3D only after the visitor does something that needs it', () => {
    expect(initialState().activated).toBe(false);
    expect(run({ type: 'open', demo: 'assistant' }).activated).toBe(false);
    expect(run({ type: 'activate' }).activated).toBe(true);
    expect(run({ type: 'picture', picture: 'flat' }).activated).toBe(false);
  });

  it('pauses a run when the visitor leaves the lab', () => {
    const playing: DemoAction = { type: 'patch', slice: 'momentum', value: { status: 'playing' } };
    expect(run(playing, { type: 'open', demo: 'assistant' }).momentum.status).toBe('paused');
    expect(run(playing, { type: 'open', demo: 'labs', lab: 'refraction' }).momentum.status).toBe('paused');
    expect(run(playing, { type: 'open', demo: 'labs' }).momentum.status).toBe('playing');
  });

  it('carries the chosen carts from the Playground to the lab, within the allowed ranges', () => {
    const state = run({ type: 'open', demo: 'playground', playground: 'momentum' }, { type: 'take-to-lab', setup: { massA: 4, massB: 99, velocityA: 6, velocityB: 0 } });
    expect(state).toMatchObject({ demo: 'labs', lab: 'momentum', activated: true });
    expect(state.momentum).toMatchObject({ status: 'ready', setup: { massA: 4, massB: 10, velocityA: 6, velocityB: 0, restitution: 1 } });
  });
});

describe('reset and replay', () => {
  it('resets only the open activity', () => {
    const state = run(
      { type: 'patch', slice: 'fractions', value: { factor: 5 } },
      { type: 'patch', slice: 'geometry', value: { width: 9 } },
      { type: 'open', demo: 'playground', playground: 'geometry' },
      { type: 'reset-open' },
    );
    expect(state.geometry).toEqual(initialState().geometry);
    expect(state.fractions.factor).toBe(5);
  });

  it('clears the conversation but never reuses a message id', () => {
    const state = run(ask('fractions'), { type: 'open', demo: 'assistant' }, { type: 'reset-open' });
    expect(state.assistant).toMatchObject({ entries: [], topic: null, asked: {} });
    expect(state.assistant.nextId).toBe(3);
  });

  it('counts quiz questions so the next one differs', () => {
    const state = run(ask('fractions', 'quiz'), ask('fractions', 'quiz'), ask('collisions', 'quiz'));
    const indexes = state.assistant.entries.flatMap((entry) => (entry.from === 'assistant' && entry.kind === 'answer' ? [entry.quizIndex] : []));
    expect(indexes).toEqual([0, 1, 0]);
  });

  it('keeps the latest four runs for comparison, with repeats giving equal results', () => {
    const result = resultOf(planRun(initialState().momentum.setup));
    let state: DemoState = initialState();
    for (let index = 0; index < 6; index += 1) state = demoReducer(state, { type: 'run-finished', result: resultOf(planRun(state.momentum.setup)) });
    expect(state.momentum.runs).toHaveLength(4);
    expect(state.momentum.runs.every((each) => JSON.stringify(each) === JSON.stringify(result))).toBe(true);
  });
});

describe('choosing how to draw', () => {
  const laptop: DeviceFacts = { webgl2: true, reducedMotion: false, saveData: false, memory: 8, cores: 8, coarsePointer: false };

  it('uses 3D on capable devices', () => {
    expect(planRendering(laptop, null, false)).toMatchObject({ picture: '3d', reason: 'ok' });
  });

  it('falls back to the flat picture without WebGL 2, even if 3D was chosen', () => {
    expect(planRendering({ ...laptop, webgl2: false }, '3d', false)).toMatchObject({ picture: 'flat', reason: 'no-webgl2', canUse3d: false });
  });

  it('recovers from a renderer failure and still offers another try', () => {
    expect(planRendering(laptop, '3d', true)).toMatchObject({ picture: 'flat', reason: 'failed', canUse3d: true });
    expect(planRendering(laptop, '3d', false).picture).toBe('3d');
  });

  it('respects reduced motion and data saving until the visitor asks for 3D', () => {
    expect(planRendering({ ...laptop, reducedMotion: true }, null, false).reason).toBe('reduced-motion');
    expect(planRendering({ ...laptop, saveData: true }, null, false).reason).toBe('save-data');
    expect(planRendering({ ...laptop, saveData: true, reducedMotion: true }, '3d', false).picture).toBe('3d');
  });

  it('gives modest phones less work, and adapts the resolution to the frame time', () => {
    expect(chooseQuality({ ...laptop, memory: 3 }).maxPixelRatio).toBeLessThan(chooseQuality(laptop).maxPixelRatio);
    const limits = { min: 0.75, max: 2 };
    expect(adaptPixelRatio(1, 40, limits)).toBe(0.75);
    expect(adaptPixelRatio(0.75, 60, limits)).toBe(0.75);
    expect(adaptPixelRatio(1, 16, limits)).toBe(1.25);
    expect(adaptPixelRatio(1, 22, limits)).toBe(1);
  });
});

describe('analytics', () => {
  const browser = (saved: string | null) => {
    const page = { localStorage: { getItem: () => saved }, dataLayer: [] as unknown[], clarity: vi.fn() };
    vi.stubGlobal('window', page);
    return page;
  };
  afterEach(() => vi.unstubAllGlobals());

  it.each([null, '', 'not json', '{}', '{"analytics":false}', '{"analytics":"true"}'])('records nothing when consent is %s', (saved) => {
    const page = browser(saved);
    trackDemo('demo_opened', 'labs');
    expect(page.dataLayer).toEqual([]);
    expect(page.clarity).not.toHaveBeenCalled();
  });

  it('records only the name, preview and link position once consent is given', () => {
    const page = browser('{"analytics":true}');
    trackDemo('portal_cta_clicked', 'labs', 'hero');
    trackDemo('demo_opened', 'assistant');
    expect(page.dataLayer).toEqual([{ event: 'portal_cta_clicked', component: 'labs-hero' }, { event: 'demo_opened', component: 'assistant' }]);
  });

  it('refuses anything that is not a fixed identifier', () => {
    const page = browser('{"analytics":true}');
    trackDemo('demo_opened', 'why is 2/3 equal to 4/6' as never);
    trackDemo('portal_cta_clicked', 'labs', 'massA=4' as never);
    expect(page.dataLayer).toEqual([]);
    expect(DEMO_EVENTS).toHaveLength(8);
  });

  it('keeps working when storage or a tracker throws', () => {
    vi.stubGlobal('window', { get localStorage() { throw new Error('blocked'); } });
    expect(() => trackDemo('demo_opened', 'labs')).not.toThrow();
  });
});
