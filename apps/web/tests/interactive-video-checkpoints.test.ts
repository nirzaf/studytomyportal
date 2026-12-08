// @ts-nocheck -- bun test file (bun:test and .ts imports are not part of the app tsconfig)
import { expect, test } from 'bun:test'
import {
  checkpointAcknowledgementKey,
  firstUnacknowledgedCheckpointAtOrBefore,
  makeInteractiveVideoManifest,
  nextCrossedCheckpoint,
  readAcknowledgedCheckpoints,
  readInteractiveVideoCheckpoints,
  saveAcknowledgedCheckpoints,
} from '../components/Objects/Activities/Video/interactiveCheckpoints.ts'

const first = { id: 'checkpoint_one', timestampSeconds: 30, timeLimitSeconds: 30 }
const second = { id: 'checkpoint_two', timestampSeconds: 80, timeLimitSeconds: null }

test('checkpoint manifests are bounded, answer-free, ordered and default to a 30-second timer', () => {
  expect(readInteractiveVideoCheckpoints({ version: 1, checkpoints: [
    { id: first.id, timestampSeconds: 30 },
  ] })).toEqual([{ ...first }])
  expect(readInteractiveVideoCheckpoints(makeInteractiveVideoManifest([second, first])))
    .toEqual([first, second])
  expect(readInteractiveVideoCheckpoints({ version: 1, checkpoints: [{ ...first, answer: '45 degrees' }] })).toBeNull()
  expect(readInteractiveVideoCheckpoints({ version: 1, checkpoints: [first], answer: '45 degrees' })).toBeNull()
  expect(readInteractiveVideoCheckpoints({ version: 1, checkpoints: [first, { ...first }] })).toBeNull()
  expect(readInteractiveVideoCheckpoints({ version: 1, checkpoints: [second, first] })).toBeNull()
  expect(readInteractiveVideoCheckpoints({ version: 1, checkpoints: Array.from({ length: 21 }, (_, i) => ({
    id: `checkpoint_${i}`, timestampSeconds: i + 1, timeLimitSeconds: 30,
  })) })).toBeNull()
})

test('checkpoint crossing pauses only on forward playback and honors already seen checkpoints', () => {
  const checkpoints = [first, second]
  expect(nextCrossedCheckpoint(checkpoints, 29.8, 30.2, new Set())).toEqual(first)
  expect(nextCrossedCheckpoint(checkpoints, 30, 79.9, new Set())).toBeNull()
  expect(nextCrossedCheckpoint(checkpoints, 31, 81, new Set([first.id]))).toEqual(second)
  expect(nextCrossedCheckpoint(checkpoints, 81, 30, new Set())).toBeNull()
  expect(firstUnacknowledgedCheckpointAtOrBefore(checkpoints, 81, new Set())).toEqual(first)
  expect(firstUnacknowledgedCheckpointAtOrBefore(checkpoints, 81, new Set([first.id]))).toEqual(second)
  expect(firstUnacknowledgedCheckpointAtOrBefore(checkpoints, 25, new Set())).toBeNull()
})

test('local acknowledgements are scoped, validated and optional when storage is unavailable', () => {
  const values = new Map<string, string>()
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value) },
  }
  const playbackKey = 'studytomy:video-playback:v1:[learner,org,course,activity,file]'
  const key = checkpointAcknowledgementKey(playbackKey)
  const validIds = new Set([first.id, second.id])
  saveAcknowledgedCheckpoints(storage, key, new Set([first.id, 'checkpoint_removed']), validIds)
  expect(readAcknowledgedCheckpoints(storage, key, validIds)).toEqual(new Set([first.id]))
  expect(checkpointAcknowledgementKey(null)).toBeNull()
  expect(readAcknowledgedCheckpoints(null, key, validIds)).toEqual(new Set())
  storage.setItem(key!, '{bad json')
  expect(readAcknowledgedCheckpoints(storage, key, validIds)).toEqual(new Set())
})
