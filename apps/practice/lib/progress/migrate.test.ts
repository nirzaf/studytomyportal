import assert from 'node:assert/strict';
import { test } from 'bun:test';

import {
  createEmptyProgressState,
  mergeProgressStates,
  validateProgressPayload,
} from './migrate';

test('migrate validates schema versions, rejects future schemas and prototype pollution', () => {
  const empty = createEmptyProgressState({
    resetEpoch: 'epoch-1',
    deviceId: 'dev-a',
    nowIso: '2026-12-06T10:00:00Z',
  });
  assert.equal(validateProgressPayload(empty).ok, true);

  const future = { ...empty, schemaVersion: 99 };
  const fRes = validateProgressPayload(future);
  assert.equal(fRes.ok, false);
  if (!fRes.ok) assert.equal(fRes.code, 'FUTURE_VERSION');

  const polluted = JSON.parse('{"__proto__": {"admin": true}}');
  const pRes = validateProgressPayload(polluted);
  assert.equal(pRes.ok, false);
});

test('migrate clamps old playback speeds to the narrated-video range', () => {
  const base = createEmptyProgressState({
    resetEpoch: 'epoch-speed',
    deviceId: 'dev-speed',
  });
  for (const [oldSpeed, expectedSpeed] of [
    [0.85, 0.95],
    [1.15, 1],
    [0.95, 0.95],
    [1, 1],
  ] as const) {
    const result = validateProgressPayload({
      ...base,
      preferences: { ...base.preferences, speed: oldSpeed },
    });
    assert.equal(result.ok, true);
    if (result.ok) assert.equal(result.state.preferences.speed, expectedSpeed);
  }
});

test('mergeProgressStates respects resetEpoch and resolves preference ties deterministically', () => {
  const a = createEmptyProgressState({
    resetEpoch: 'epoch-1',
    deviceId: 'dev-a',
    nowIso: '2026-12-06T10:00:00Z',
  });
  const b = {
    ...a,
    deviceId: 'dev-b',
    preferences: { ...a.preferences, captions: false },
  };

  // Same preferencesUpdatedAt -> deviceId lexical tie-breaker ('dev-b' > 'dev-a')
  const merged = mergeProgressStates(a, b);
  assert.equal(merged.state.preferences.captions, false);

  // Different resetEpoch -> local epoch is NOT overwritten
  const staleEpoch = { ...b, resetEpoch: 'old-epoch' };
  const kept = mergeProgressStates(a, staleEpoch);
  assert.equal(kept.state.resetEpoch, 'epoch-1');
  assert.equal(kept.state.preferences.captions, true);
});
