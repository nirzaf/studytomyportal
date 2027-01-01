import assert from 'node:assert/strict';
import { test } from 'bun:test';
import {
  REST,
  easeOut,
  easeOutBack,
  entranceDelay,
  idleOffset,
  idleStrength,
  solidKeys,
  SETTLE_SECONDS,
} from '@studytomy/game-player/three-d/motion.ts';
import type { Solid } from '@studytomy/game-player/three-d/model.ts';
import { tierFor } from '@studytomy/game-player/three-d/quality.ts';

const solid = (shape: Solid['shape'], y = 0, id?: string): Solid => ({
  shape,
  at: [0, y, 0],
  size: [0.2, 0.2, 0.2],
  color: '#ffffff',
  id,
});

test('easing starts at 0 and ends exactly at 1', () => {
  for (const f of [easeOut, easeOutBack]) {
    assert.equal(f(0), 0);
    assert.ok(Math.abs(f(1) - 1) < 1e-12);
    assert.ok(Math.abs(f(5) - 1) < 1e-12);
  }
  assert.ok(easeOutBack(0.7) > 1, 'pops slightly past its place');
});

test('solids keep their names when others of a different shape come and go', () => {
  const a = solidKeys([solid('box'), solid('sphere'), solid('box')]);
  const b = solidKeys([solid('box'), solid('box'), solid('cone')]);
  assert.deepEqual(a, ['box#0', 'sphere#0', 'box#1']);
  assert.deepEqual(b.slice(0, 2), ['box#0', 'box#1']);
  assert.deepEqual(solidKeys([solid('box', 0, 'lid')]), ['id:lid']);
});

test('the build-up starts from the base and stays short', () => {
  assert.equal(entranceDelay(solid('box', 0), 0, 0, 2), 0);
  assert.ok(entranceDelay(solid('box', 2), 11, 0, 2) <= 0.55);
  assert.ok(
    entranceDelay(solid('box', 2), 0, 0, 2) >
      entranceDelay(solid('box', 1), 0, 0, 2),
  );
});

test('idle motion fades in, plays, then settles exactly to rest', () => {
  assert.equal(idleStrength(0, 0, 10), 0);
  assert.equal(idleStrength(5, 0, 10), 1);
  assert.equal(idleStrength(10 + SETTLE_SECONDS, 0, 10), 0);
  for (const motion of ['bob', 'spin', 'sway', 'pulse', 'flicker'] as const) {
    assert.deepEqual(idleOffset(motion, 7.3, 0), REST);
    const moving = idleOffset(motion, 1.3, 1, 0.4);
    assert.notDeepEqual(moving, REST, motion);
  }
  assert.deepEqual(idleOffset(undefined, 3, 1), REST);
  // A spin turns back the short way, never more than half a turn.
  for (let t = 0; t < 30; t += 0.37)
    assert.ok(Math.abs(idleOffset('spin', t, 1).spin) <= Math.PI + 1e-9);
});

test('phones and slow machines get the lighter tier', () => {
  assert.equal(tierFor({ cores: 8, memory: 8, width: 1280 }), 'high');
  assert.equal(tierFor({ cores: 4, memory: 4, width: 1280 }), 'low');
  assert.equal(tierFor({ memory: 2 }), 'low');
  assert.equal(tierFor({ saveData: true }), 'low');
  assert.equal(tierFor({ cores: 4, width: 390 }), 'low');
  assert.equal(tierFor({ cores: 8, memory: 8, width: 390 }), 'high');
});

test('long moves, big turns and opted-out solids pop instead of gliding', async () => {
  const { glides, GLIDE_REACH, GLIDE_TURN } =
    await import('@studytomy/game-player/three-d/motion.ts');
  assert.equal(glides(0.2, 0.3), true);
  assert.equal(glides(GLIDE_REACH + 0.01, 0), false);
  assert.equal(glides(0, GLIDE_TURN + 0.01), false);
  assert.equal(glides(0.1, 0.1, false), false);
});
