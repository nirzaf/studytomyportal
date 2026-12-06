import { expect, test } from 'bun:test'
import { getCourseCatalogViewState } from '../lib/courses/courseCatalogViewState.ts'

test('distinguishes a first-load failure from an empty catalogue', () => {
  expect(getCourseCatalogViewState({ hasData: false, courseCount: 0, isError: true })).toBe('error')
  expect(getCourseCatalogViewState({ hasData: false, courseCount: 0, isError: false })).toBe('loading')
  expect(getCourseCatalogViewState({ hasData: true, courseCount: 0, isError: false })).toBe('empty')
})

test('keeps available course data visible after a failed refresh', () => {
  expect(getCourseCatalogViewState({ hasData: true, courseCount: 0, isError: true })).toBe('refresh-error')
  expect(getCourseCatalogViewState({ hasData: true, courseCount: 3, isError: true })).toBe('refresh-error')
  expect(getCourseCatalogViewState({ hasData: true, courseCount: 3, isError: false })).toBe('courses')
})
