import { expect, test } from 'bun:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { everySetup } from '../../tests/game-settings';
import { allLevels } from './engine';
import type { Setup } from './types';
import {
  auroraSwitchworks as game,
  outputIndex,
  observation,
  relation,
} from '@studytomy/game-engine/aurora-switchworks';
import {
  model,
  Scene,
} from '@studytomy/game-player/scenes/aurora-switchworks.tsx';

// Independently enumerated expected tile pairs and fair-test target variables.
const pairs: Record<string, readonly [string, string]> = {
  'as-cell-wire': ['cell', 'wire'],
  'as-lamp-switch': ['lamp', 'switch'],
  'as-motor-buzzer': ['motor', 'buzzer'],
  'as-symbol-review': ['buzzer', 'cell'],
};
// Reference and target values are recorded independently, not copied from game.solution.
// Values are cell count, cell voltage in half-volts, load count and switch.
const comparisons: Record<
  string,
  readonly [readonly [string, string, string, string], string]
> = {
  'as-switch': [['1', '3', '1', 'open'], 'off'],
  'as-cells': [['2', '3', '1', 'closed'], 'higher'],
  'as-voltage': [['1', '3', '1', 'closed'], 'lower'],
  'as-loads': [['2', '3', '2', 'closed'], 'lower'],
  'as-review': [['2', '3', '1', 'closed'], 'higher'],
  'as-bonus': [['1', '6', '2', 'closed'], 'higher'],
};
const all = [...allLevels(game), game.design!];

test('Every reachable blueprint and circuit setting agrees with independent answer table', () => {
  let checked = 0,
    accepted = 0;
  for (const l of all) {
    let rights = 0;
    for (const s of everySetup(game, l)) {
      let expected = false;
      if (l.mode === 'symbols')
        expected = s.a === pairs[l.id][0] && s.b === pairs[l.id][1];
      else {
        const key = [s.cells, s.voltage, s.loads, s.gate];
        let outcome: string;
        if (s.gate === 'open') outcome = 'off';
        else {
          // Rational comparison by cross-products, independent of division-based game model.
          const x = Number(s.cells) * Number(s.voltage) * Number(l.goal.loads);
          const y =
            Number(l.goal.cells) * Number(l.goal.voltage) * Number(s.loads);
          outcome = x > y ? 'higher' : x < y ? 'lower' : 'same';
        }
        expect(relation(l, s)).toBe(outcome as never);
        if (l.mode === 'compare') {
          const [target, prediction] = comparisons[l.id];
          expected =
            key.every((value, i) => value === target[i]) &&
            s.predict === prediction;
        } else {
          // One 1.5 V cell and one output is the reference for both equal-signal cases.
          const voltagePerLoad =
            Number(s.cells) * Number(s.voltage) === 3 * Number(s.loads);
          expected =
            s.gate === 'closed' &&
            voltagePerLoad &&
            !(s.cells === '1' && s.voltage === '3' && s.loads === '1') &&
            s.predict === 'same';
        }
        expect(game.describe(l, s, false)).not.toContain('Observation:');
        expect(game.describe(l, s, true)).toContain(observation(l, s));
      }
      expect(game.evaluate(l, s).ok).toBe(expected);
      if (expected) {
        rights++;
        accepted++;
      }
      checked++;
    }
    expect(rights).toBe(l.mode === 'match' ? 3 : 1);
    expect(game.evaluate(l, l.start).ok).toBe(false);
    expect(game.evaluate(l, l.solution).ok).toBe(true);
  }
  expect(checked).toBe(1296);
  expect(accepted).toBe(16);
});

test('Every tested result matches its displayed caption, switch connectivity and load count', () => {
  for (const l of all.filter((l) => l.mode !== 'symbols')) {
    for (const gate of ['closed', 'open'])
      for (const loads of ['1', '2', '3']) {
        const s = { ...l.solution, gate, loads };
        const tested = renderToStaticMarkup(
          createElement(
            'svg',
            null,
            createElement(Scene, {
              level: l,
              setup: s,
              outcome: 'try-again',
              misconception: null,
              onSet: () => {},
            }),
          ),
        );
        const untested = renderToStaticMarkup(
          createElement(
            'svg',
            null,
            createElement(Scene, {
              level: l,
              setup: s,
              outcome: 'none',
              misconception: null,
              onSet: () => {},
            }),
          ),
        );
        expect(tested).toContain(observation(l, s));
        expect(untested).not.toContain(observation(l, s));
        expect(tested).toContain(
          `data-switch-open="${gate === 'open' ? 'yes' : 'no'}"`,
        );
        expect(tested.match(/data-output=/g)?.length).toBe(
          Number(loads) + Number(l.goal.loads),
        );
        const spatial = model({ level: l, setup: s, outcome: 'try-again' });
        expect(spatial.solids.length).toBeLessThan(260);
        expect(
          spatial.solids.every((part) =>
            part.size.every((n) => Number.isFinite(n) && n > 0),
          ),
        ).toBe(true);
        if (gate === 'open') expect(outputIndex(s)).toBe(0);
      }
  }
});

test('Malformed inputs and false equal-output cases fail closed; authentic alternatives are accepted', () => {
  const finish = game.levels.at(-1)!;
  const patches: Setup[] = [
    { cells: 'nan' },
    { loads: '0' },
    { voltage: '7' },
    { gate: 'maybe' },
    { predict: 'off' },
  ];
  for (const patch of patches)
    expect(game.evaluate(finish, { ...finish.solution, ...patch }).ok).toBe(
      false,
    );
  const other = {
    cells: '1',
    voltage: '6',
    loads: '2',
    gate: 'closed',
    predict: 'same',
  };
  expect(game.evaluate(finish, other).ok).toBe(true);
  expect(game.compareEndings!.isDifferent(finish.solution, other)).toBe(true);
  expect(
    game.evaluate(finish, {
      cells: '1',
      voltage: '3',
      loads: '1',
      gate: 'closed',
      predict: 'same',
    }),
  ).toEqual({ ok: false, misconception: 'identical' });
  const l = game.levels.find((l) => l.id === 'as-voltage')!;
  expect(game.tone!(l, { ...l.solution, gate: 'open' })).toBeNull();
  expect(game.tone!(l, l.solution)!.volume).toBeLessThan(
    game.tone!(l, { ...l.solution, voltage: '6' })!.volume,
  );
});
