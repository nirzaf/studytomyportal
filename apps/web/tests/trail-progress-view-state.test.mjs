import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { getLearnerTrailViewState } from '../lib/trail/trailViewState'

const defaults = {
  isAuthenticated: true,
  hasOrganization: true,
  isLoading: false,
  isFetched: false,
  isError: false,
  hasTrail: false,
  courseCount: 0,
}

const state = (overrides = {}) => getLearnerTrailViewState({ ...defaults, ...overrides })

test('signed-out learners get a sign-in state even though the private trail query is disabled', () => {
  expect(state({ isAuthenticated: false })).toBe('sign-in')
  expect(state({ isAuthenticated: false, hasTrail: true, courseCount: 3 })).toBe('sign-in')
})

test('the trail skeleton is limited to organization and initial query loading', () => {
  expect(state({ hasOrganization: false })).toBe('loading')
  expect(state({ isLoading: true })).toBe('loading')
})

test('a failed or completed empty response without trail data gets a recoverable error state', () => {
  expect(state({ isError: true })).toBe('error')
  expect(state({ isFetched: true })).toBe('error')
})

test('empty and populated progress use distinct states, including when a refresh fails', () => {
  expect(state({ hasTrail: true })).toBe('empty')
  expect(state({ hasTrail: true, courseCount: 2 })).toBe('courses')
  expect(state({ hasTrail: true, courseCount: 2, isError: true })).toBe('courses')
})

test('the trail page exposes sign-in, retry and course discovery actions with localized copy', () => {
  const page = readFileSync(new URL('../app/orgs/[orgslug]/(withmenu)/trail/trail.tsx', import.meta.url), 'utf8')
  const english = JSON.parse(readFileSync(new URL('../locales/en.json', import.meta.url), 'utf8'))
  const arabic = JSON.parse(readFileSync(new URL('../locales/ar.json', import.meta.url), 'utf8'))

  expect(page).toContain("getUriWithOrg(orgslug, '/login')")
  expect(page).toContain("getUriWithOrg(orgslug, '/courses')")
  expect(page).toContain('refetchTrail()')
  expect(page).toContain('role="alert"')
  expect(english.user.progress_load_failed_title).toBeTruthy()
  expect(arabic.user.progress_load_failed_title).toBeTruthy()
})
