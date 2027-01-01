import { describe, expect, test } from 'bun:test';
import { everySetup } from '../../tests/game-settings';
import {
  clueLanterns,
  lanternControls,
} from '@studytomy/game-engine/clue-lanterns';
import { allLevels, levelById } from './engine';
import { punctuationPost } from '@studytomy/game-engine/punctuation-post';
import { sentenceForge } from '@studytomy/game-engine/sentence-forge';
import { spellingHarbour } from '@studytomy/game-engine/spelling-harbour';
import { storyBridge } from '@studytomy/game-engine/story-bridge';
import type { GameDefinition } from './types';
import { wordGarden } from '@studytomy/game-engine/word-garden';

/** Every option a learner can pick on a level, as control and label. */
function options(game: GameDefinition, id: string, key: string) {
  const control = game
    .controls(game.design?.id === id ? game.design : levelById(game, id), {})
    .find((item) => 'key' in item && item.key === key);
  if (!control || control.kind !== 'choice') throw new Error(`${id} ${key}`);
  return control.options.map((option) => option.label);
}

describe('Year 4 English answers', () => {
  test('a wrong prediction never repeats something the character just did', () => {
    for (const level of allLevels(clueLanterns)) {
      const next = lanternControls(level).find((item) => item.key === 'next');
      for (const option of next?.options ?? [])
        if (option.tag)
          expect(option.label).not.toMatch(/(?<!anyone )again$|another breath/);
    }
  });

  test('time openers that fit both tenses are never marked wrong', () => {
    // “Today, Mabel dug a tunnel” and “Every morning, the mole dug” are correct.
    const finale = levelById(sentenceForge, 'sentence-forge-l8');
    const accepted = everySetup(sentenceForge, finale).filter(
      (setup) => sentenceForge.evaluate(finale, setup).ok,
    );
    expect(accepted).toEqual([
      { opener: 'yesterday', verb: 'dug', ending: 'because-needed' },
      { opener: 'now', verb: 'digs', ending: 'because-needs' },
    ]);
    for (const [id, key] of [
      ['sentence-forge-l5', 'time-phrase'],
      ['sentence-forge-l8', 'opener'],
      ['sentence-forge-bonus', 'opener'],
      ['sentence-forge-design', 'adverbial'],
    ])
      for (const label of options(sentenceForge, id, key))
        expect(label).not.toMatch(/^(Every|Today)/);
  });

  test('a present-tense gap says so, because “she hammered every day” is correct too', () => {
    for (const level of allLevels(sentenceForge))
      for (const control of sentenceForge.controls(level, {}))
        if (/every (day|spring)/.test(control.label.replace('digs every', '')))
          expect(control.label).toStartWith('Present tense: ');
  });

  test('a punctuation reply names the mistake that was made', () => {
    const reply = (id: string, change: Record<string, string>) => {
      const level = levelById(punctuationPost, id);
      const result = punctuationPost.evaluate(level, {
        ...level.solution,
        ...change,
      });
      return result.ok ? '' : result.misconception;
    };
    // “We deliver there on Mondays” is correct, so it is not offered as wrong.
    for (const key of ['gap1', 'gap3'])
      for (const label of options(punctuationPost, 'punctuation-post-l7', key))
        expect(label).not.toMatch(/Rivers|Mondays/);
    for (const [gap, stamp] of [
      ['gap1', 'small-river'],
      ['gap1', 'all-river'],
      ['gap3', 'small-monday'],
      ['gap3', 'all-monday'],
    ])
      expect(reply('punctuation-post-l7', { [gap]: stamp })).toBe(
        'capital-letter',
      );
    // The capital is right here, and the speech marks are missing.
    for (const id of ['punctuation-post-l6', 'punctuation-post-bonus']) {
      expect(reply(id, { gap2: 'capital' })).toBe('speech-marks');
      expect(reply(id, { gap2: 'open-small' })).toBe('capital-letter');
    }
    // The speech marks are right here, and the excitement is missing.
    expect(reply('punctuation-post-r3', { gap2: 'comma-close' })).toBe(
      'exclamation-mark',
    );
  });

  test('a spelling reply never asks for a change already made', () => {
    for (const level of allLevels(spellingHarbour))
      for (const control of spellingHarbour.controls(level, level.solution)) {
        if (control.kind !== 'choice') continue;
        for (const { value, label } of control.options) {
          const result = spellingHarbour.evaluate(level, {
            ...level.solution,
            [control.key]: value,
          });
          if (result.ok) continue;
          if (result.misconception === 'suffix-y') expect(label).toMatch(/y/);
          if (result.misconception === 'suffix-drop-e')
            expect(label).toMatch(/eing$/);
          // Only true sound-alikes are called sound-alikes.
          if (result.misconception === 'homophone-meaning')
            expect(label).toMatch(
              /^(there|their|they’re|to|too|two|hear|here)$/,
            );
        }
      }
  });

  test('a verb in the wrong time is told about time, not agreement', () => {
    const reply = (id: string, change: Record<string, string>) => {
      const level = levelById(sentenceForge, id);
      const result = sentenceForge.evaluate(level, {
        ...level.solution,
        ...change,
      });
      return result.ok ? '' : result.misconception;
    };
    // “Yesterday, Mabel digs” would still be wrong, so agreement is no help.
    for (const id of ['sentence-forge-l8', 'sentence-forge-bonus'])
      expect(reply(id, { verb: 'dig' })).toBe('tense-mismatch');
    expect(
      reply('sentence-forge-l8', {
        opener: 'now',
        verb: 'dig',
        ending: 'because-needs',
      }),
    ).toBe('subject-agreement');
  });

  test('“unlike” is never judged against the words “not like”', () => {
    const text = JSON.stringify([
      wordGarden.levels,
      wordGarden.misconceptions,
      wordGarden.controls(levelById(wordGarden, 'word-garden-l6'), {}),
    ]);
    expect(text.replaceAll('do not like', '')).not.toContain('not like');
    const finale = levelById(wordGarden, 'word-garden-l8');
    expect(
      wordGarden.evaluate(finale, {
        prefix: 'un',
        'root-one': 'like',
        'root-two': 'hope',
        suffix: 'less',
      }),
    ).toMatchObject({ ok: false, misconception: 'unlike' });
  });

  test('word choices come from the sentence on the board', () => {
    for (const level of allLevels(sentenceForge)) {
      if (level.mode !== 'classes') continue;
      const prompt = String(level.goal.prompt).toLowerCase();
      for (const control of sentenceForge.controls(level, {}))
        if (control.kind === 'choice')
          for (const { label } of control.options)
            expect(prompt).toContain(label.toLowerCase());
    }
    const { prompt } = levelById(wordGarden, 'word-garden-r1').goal;
    for (const label of options(wordGarden, 'word-garden-r1', 'clue'))
      for (const word of label.split(' '))
        expect(String(prompt).toLowerCase()).toContain(word);
  });

  test('big and large are taught as equal, not as two sizes', () => {
    const text = JSON.stringify([wordGarden.recap, wordGarden.levels]);
    expect(text).not.toMatch(/big, large|bigger than big|between big/);
  });

  test('the hedgehog story and the spelling hint do not contradict themselves', () => {
    const story = JSON.stringify(
      storyBridge.controls(levelById(storyBridge, 'story-bridge-r1'), {}),
    );
    expect(story).toContain('too heavy to carry down the steep hill');
    expect(story).not.toContain('too steep to climb');
    expect(
      levelById(spellingHarbour, 'spelling-harbour-l2').hints.join(' '),
    ).not.toContain('Only one p');
  });
});
