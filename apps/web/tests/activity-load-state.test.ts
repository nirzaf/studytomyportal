// @ts-nocheck -- bun test file (bun:test and .ts imports are not part of the app tsconfig)
import { expect, test } from 'bun:test'
import { getActivityLoadState } from '../lib/courses/activityLoadState.ts'

const ready = { hasActivity: true, isLoading: false, isFetching: false, hasError: false }

test('initial activity requests keep their loading skeleton while fetching', () => {
  expect(getActivityLoadState({ ...ready, hasActivity: false, isLoading: true })).toBe('loading')
})

test('a request failure without cached content exposes a recoverable error state', () => {
  expect(getActivityLoadState({ ...ready, hasActivity: false, hasError: true })).toBe('error')
})

test('a successful empty response is unavailable instead of loading forever', () => {
  expect(getActivityLoadState({ ...ready, hasActivity: false })).toBe('unavailable')
})

test('a failed background refresh keeps an already loaded activity available', () => {
  expect(getActivityLoadState({ ...ready, hasError: true })).toBe('refresh_error')
})

test('retrying an initial failed request returns to the loading state', () => {
  expect(getActivityLoadState({
    ...ready,
    hasActivity: false,
    isFetching: true,
    hasError: true,
  })).toBe('loading')
})
