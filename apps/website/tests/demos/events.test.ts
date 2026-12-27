import { describe, expect, it } from 'vitest';
import { choosePart } from '@/components/demos/playground/PlantCellExplorer';
import { CELL_PARTS } from '@/content/demos/cell';
import { TOPICS } from '@/content/demos/conversations';
import { GUIDED_ROUNDS } from '@/content/demos/experiments';
import { LABS, PLAYGROUND_ACTIVITIES } from '@/content/demos/learningActivities';
import { CELL_QUESTIONS, FRACTION_ROUNDS, GRAPH_CHALLENGES, RECTANGLE_TARGET } from '@/content/demos/questions';
import { eventsFor } from '@/lib/demos/demoAnalytics';
import { demoReducer, initialState, type DemoAction } from '@/lib/demos/demoState';
import { describeOutcome, planRun, resultOf } from '@/lib/demos/momentumPhysics';

const after = (...actions: DemoAction[]) => actions.reduce(demoReducer, initialState());
const names = (action: DemoAction, before = initialState()) => eventsFor(action, before).map(({ event }) => event);
const answer: DemoAction = { type: 'ask', text: 'why is 2/3 equal to 4/6', reply: { kind: 'answer', topic: 'fractions', action: 'explain' } };

describe('which events an action stands for', () => {
  it('reports opening a preview, but not moving around inside one', () => {
    expect(names({ type: 'open', demo: 'assistant' })).toEqual(['demo_opened']);
    expect(names({ type: 'open', demo: 'labs', lab: 'circuit' })).toEqual([]);
  });

  it('reports the first real use of each preview', () => {
    expect(names(answer, after({ type: 'open', demo: 'assistant' }))).toEqual(['assistant_preview_started']);
    expect(names({ type: 'patch', slice: 'fractions', value: { factor: 2 } }, after({ type: 'open', demo: 'playground' }))).toEqual(['playground_started']);
    expect(names({ type: 'patch', slice: 'momentum', value: { status: 'playing' } })).toEqual(['virtual_lab_started']);
    expect(names({ type: 'patch', slice: 'circuit', value: { voltage: 9 } }, after({ type: 'open', demo: 'labs', lab: 'circuit' }))).toEqual(['virtual_lab_started']);
  });

  it('does not count an unsupported question, a changed slider or a resumed run as a new start', () => {
    expect(names({ type: 'ask', text: 'who won the match', reply: { kind: 'unsupported' } })).toEqual([]);
    expect(names({ type: 'patch', slice: 'momentum', value: { setup: initialState().momentum.setup } })).toEqual([]);
    const paused = after({ type: 'patch', slice: 'momentum', value: { status: 'paused' } });
    expect(names({ type: 'patch', slice: 'momentum', value: { status: 'playing' } }, paused)).toEqual([]);
  });

  it('reports finished experiments and previews', () => {
    expect(names({ type: 'run-finished', result: resultOf(planRun(initialState().momentum.setup)) })).toEqual(['experiment_completed']);
    expect(names({ type: 'finish', demo: 'labs', cta: 'lab' })).toEqual(['demo_completed']);
    expect(names({ type: 'finish', demo: 'labs', cta: 'lab' }, after({ type: 'open', demo: 'labs', lab: 'circuit' }))).toEqual(['demo_completed', 'experiment_completed']);
  });

  it('never lets a question, an answer or a setting into an event', () => {
    const actions: DemoAction[] = [answer, { type: 'patch', slice: 'optics', value: { angle: 47 } }, { type: 'take-to-lab', setup: { massA: 7 } }];
    for (const action of actions) {
      for (const item of eventsFor(action, after({ type: 'open', demo: 'assistant' }))) expect(Object.keys(item).sort()).toEqual(['demo', 'event', 'once']);
    }
  });
});

describe('choosing a part of the cell', () => {
  const { cell } = initialState();
  it('selects a part, and lets go of it when it is chosen again', () => {
    expect(choosePart(cell, 'nucleus')).toEqual({ selected: 'nucleus' });
    expect(choosePart({ ...cell, selected: 'nucleus' }, 'nucleus')).toEqual({ selected: null });
  });
  it('counts as an answer during the quiz, until the answer is right', () => {
    const asked = { ...cell, quiz: { round: 0, answer: null } };
    expect(choosePart(asked, 'vacuole')).toEqual({ selected: 'vacuole', quiz: { round: 0, answer: 'vacuole' } });
    expect(choosePart({ ...asked, quiz: { round: 0, answer: 'chloroplast' } }, 'vacuole')).toEqual({ selected: 'vacuole' });
  });
});

describe('sample content', () => {
  it('has every topic, activity and lab the page promises, each with a unique id', () => {
    expect([TOPICS.length, PLAYGROUND_ACTIVITIES.length, LABS.length, CELL_PARTS.length]).toEqual([5, 5, 3, 10]);
    for (const list of [TOPICS, PLAYGROUND_ACTIVITIES, LABS, CELL_PARTS]) expect(new Set(list.map(({ id }) => id)).size).toBe(list.length);
  });

  it('marks a real choice as the answer to every question', () => {
    for (const { quiz } of TOPICS) for (const { choices, answer: right } of quiz) expect(choices[right]).toBeTruthy();
    for (const { choices, setup } of GUIDED_ROUNDS) expect(choices).toContain(describeOutcome(setup));
    for (const { answer: part } of CELL_QUESTIONS) expect(CELL_PARTS.map(({ id }) => id)).toContain(part);
  });

  it('only sets challenges that can be solved', () => {
    for (const { known, parts } of FRACTION_ROUNDS) expect((known.numerator * parts) % known.denominator).toBe(0);
    // Two sides that add up to half the perimeter and multiply to the area.
    const half = RECTANGLE_TARGET.perimeter / 2;
    const root = Math.sqrt(half ** 2 - 4 * RECTANGLE_TARGET.area);
    expect([(half + root) / 2, (half - root) / 2]).toEqual([6, 4]);
    const solutions = [{ a: -1, b: 0, c: 4 }, { a: 1, b: -2, c: 1 }, { a: 0, b: -1, c: 2 }];
    GRAPH_CHALLENGES.forEach((challenge, index) => expect(challenge.missing(solutions[index])).toEqual([]));
    expect(GRAPH_CHALLENGES[0].missing({ a: 1, b: 0, c: 3 })).toHaveLength(2);
  });

  it('points every answer at lines that exist in its sample lesson', () => {
    for (const topic of TOPICS) {
      for (const { sources } of [topic.explain, topic.simpler, topic.example, topic.steps]) {
        expect(sources.length).toBeGreaterThan(0);
        for (const source of sources) expect(topic.lesson.points[source]).toBeTruthy();
      }
    }
  });
});
