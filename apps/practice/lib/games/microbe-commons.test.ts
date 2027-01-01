import { expect, test } from 'bun:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Scene } from '@studytomy/game-player/scenes/microbe-commons.tsx';
import { everySetup } from '../../tests/game-settings';
import { allLevels } from './engine';
import { microbeCommons as game } from '@studytomy/game-engine/microbe-commons';
import { type Level, type Setup } from './types';

const writePicture = (level: Level, setup: Setup, tested: boolean) =>
  renderToStaticMarkup(
    createElement(
      'svg',
      null,
      createElement(Scene, {
        level,
        setup,
        outcome: tested ? 'try-again' : 'none',
        onSet: () => {},
        misconception: null,
      }),
    ),
  );
const classification: Record<string, [string, string, string]> = {
  'mc-bread': ['fungi', 'help', 'food'],
  'mc-yoghurt': ['bacteria', 'help', 'food'],
  'mc-cold': ['virus', 'harm', 'host'],
  'mc-mould': ['fungi', 'harm', 'spoil'],
  'mc-cheese-review': ['bacteria', 'help', 'food'],
};

test('independent key verifies every reachable museum setup, accurate context, and observation visibility', () => {
  let count = 0,
    accepted = 0;
  for (const l of [...allLevels(game), game.design!]) {
    expect(game.evaluate(l, l.start).ok).toBe(false);
    expect(game.evaluate(l, l.solution).ok).toBe(true);
    for (const s of everySetup(game, l)) {
      let correct = false,
        label = '';
      if (l.mode === 'classify') {
        const [group, role, process] = classification[l.id]!;
        correct = s.group === group && s.role === role && s.process === process;
        label = correct ? 'Exhibit confirmed' : 'Check the label';
      } else if (l.mode === 'hygiene') {
        const precautions =
          s.hands === 'wash' && s.bench === 'clean' && s.store === 'chill';
        correct = precautions && s.why === 'slow';
        label = precautions ? 'Risk reduced' : 'Plan needs revision';
      } else if (l.mode === 'risk') {
        correct =
          s.evidence === 'multiply' &&
          s.history === 'history' &&
          s.decision === 'adult';
        label = correct ? 'Risk recognised' : 'Recheck the evidence';
      } else {
        const physical =
          (s.source === 'leaf' || s.source === 'insect') &&
          (s.group === 'fungi' || s.group === 'bacteria') &&
          s.destination === 'soil';
        const same =
          l.id === 'mc-leaf'
            ? s.source === 'leaf'
            : l.id === 'mc-insect-review'
              ? s.source === 'insect'
              : true;
        correct = physical && same && s.uptake === 'roots';
        label = physical
          ? same
            ? s.uptake === 'roots'
              ? 'Route complete'
              : 'Check plant uptake'
            : 'Choose the named source'
          : 'Route incomplete';
        expect(writePicture(l, s, false)).toContain('data-path="proposed"');
        expect(writePicture(l, s, true)).toContain(
          'data-path="' + (physical ? 'confirmed' : 'proposed') + '"',
        );
      }
      const verdict = game.evaluate(l, s);
      expect(verdict.ok).toBe(correct);
      if (!verdict.ok)
        expect(game.misconceptions[verdict.misconception]).toBeTruthy();
      expect(game.describe(l, s, false)).not.toContain('Observed:');
      expect(writePicture(l, s, false)).not.toContain('data-observation=');
      expect(game.describe(l, s, true)).toContain('Observed: ' + label);
      expect(writePicture(l, s, true)).toContain(
        'data-observation="' + label + '"',
      );
      count++;
      if (correct) accepted++;
    }
  }
  expect(count).toBe(378);
  expect(accepted).toBe(21);
});

test('the finale supports both leaf and animal pathways and rejects a virus or non-organic model token', () => {
  const l = game.levels.at(-1)!;
  const leaf = {
      source: 'leaf',
      group: 'fungi',
      destination: 'soil',
      uptake: 'roots',
    },
    animal = {
      source: 'insect',
      group: 'bacteria',
      destination: 'soil',
      uptake: 'roots',
    };
  expect(game.evaluate(l, leaf).ok).toBe(true);
  expect(game.evaluate(l, animal).ok).toBe(true);
  expect(game.compareEndings?.isDifferent(leaf, animal)).toBe(true);
  expect(
    game.compareEndings?.isDifferent(leaf, { ...leaf, group: 'bacteria' }),
  ).toBe(false);
  expect(game.evaluate(l, { ...animal, group: 'virus' }).ok).toBe(false);
  expect(game.evaluate(l, { ...leaf, source: 'plastic' }).ok).toBe(false);
  expect(game.describe(l, animal, true)).toContain(
    'some nutrients to the soil',
  );
});

test('safe hygiene observation reduces risk without promising sterilisation or modelling pathogen growth', () => {
  const l = game.levels.find((l) => l.id === 'mc-clean')!;
  expect(game.describe(l, l.solution, true)).toContain(
    'not guarantee that food is safe',
  );
  expect(game.evaluate(l, { ...l.solution, why: 'kill' }).ok).toBe(false);
  expect(game.misconceptions.why).toContain('does not kill every microbe');
  expect(game.misconceptions.decision).toContain('Do not taste food');
});
