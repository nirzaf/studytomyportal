import assert from 'node:assert/strict';
import { test } from 'bun:test';

import {
  buildQuestionFingerprint,
  buildQuestionId,
  canonicalJson,
  createXorshift32,
  deriveRng,
} from './seed';

test('xorshift32 seed 1 matches specified sequence', () => {
  const rng = createXorshift32(1);
  assert.equal(rng.nextUint32(), 270369);
  assert.equal(rng.nextUint32(), 67634689);
  assert.equal(rng.nextUint32(), 2647435461);

  // Zero state maps to 0x9e3779b9
  const rngZero = createXorshift32(0);
  const rngMagic = createXorshift32(0x9e3779b9);
  assert.equal(rngZero.nextUint32(), rngMagic.nextUint32());
});

test('deriveRng, question ID, and canonical fingerprint are deterministic and version-sensitive', () => {
  const ctxA = {
    seed: 42,
    index: 1,
    contentVersion: '1.0.0',
    mode: 'independent' as const,
    difficulty: 'standard' as const,
    demand: 'fluency' as const,
  };
  const ctxB = { ...ctxA, contentVersion: '1.0.1' };

  const rng1 = deriveRng('L01-A.v1', ctxA);
  const rng2 = deriveRng('L01-A.v1', ctxA);
  assert.equal(rng1.int(0, 1000), rng2.int(0, 1000));

  assert.notEqual(
    buildQuestionId('L01-A.v1', ctxA),
    buildQuestionId('L01-A.v1', ctxB),
  );

  // Key order invariance, unreduced fraction preservation
  const f1 = buildQuestionFingerprint({
    generatorId: 'L17-A.v1',
    generatorVersion: 1,
    model: {
      solver: 'equivalentFraction',
      args: { value: { n: 2, d: 4 }, multiplier: 3, query: 'scale' },
    },
    grading: {
      form: 'equivalent',
      decimalPlaces: null,
      requiredNumerator: null,
      requiredDenominator: 12,
      requiredUnit: null,
      absoluteTolerance: { n: 0, d: 1 },
      parts: [],
      marks: 1,
    },
  });
  const f2 = buildQuestionFingerprint({
    generatorId: 'L17-A.v1',
    generatorVersion: 1,
    model: {
      solver: 'equivalentFraction',
      args: { value: { d: 4, n: 2 }, query: 'scale', multiplier: 3 },
    },
    grading: {
      marks: 1,
      parts: [],
      absoluteTolerance: { d: 1, n: 0 },
      requiredUnit: null,
      requiredDenominator: 12,
      requiredNumerator: null,
      decimalPlaces: null,
      form: 'equivalent',
    },
  });
  assert.equal(f1, f2);
  assert.ok(canonicalJson({ b: 1, a: 2 }).startsWith('{"a":2,"b":1}'));
});
