import { expect, test } from 'bun:test'
import fs from 'node:fs'
import path from 'node:path'

const webRoot = path.resolve(import.meta.dirname, '..')
const catalog = fs.readFileSync(
  path.join(webRoot, 'app/orgs/[orgslug]/(withmenu)/courses/courses.tsx'),
  'utf8',
)
const english = JSON.parse(fs.readFileSync(path.join(webRoot, 'locales/en.json'), 'utf8'))

test('course search and group filters have visible labels and touch-sized controls', () => {
  expect(catalog).toContain('<label htmlFor={searchId}')
  expect(catalog).toContain("t('courses.search_label')")
  expect(catalog).toMatch(/<input\s+id=\{searchId\}/)
  expect(catalog).toContain('min-h-11 w-full')

  expect(catalog).toContain('<label htmlFor={usergroupId}')
  expect(catalog).toMatch(/<select\s+id=\{usergroupId\}/)
  expect(catalog).toContain('min-h-11 min-w-[160px]')
  expect(english.courses.search_label).toBe('Search courses')
  expect(english.courses.usergroup_filter.filter_by_group).toBe('Filter by group')
})

test('icon controls are named, keyboard-operable, and keep the catalog heading hierarchy', () => {
  expect(catalog).toMatch(/<button\s+type="button"\s+aria-label=\{t\('courses\.clear_search'\)\}/)
  expect(catalog).toMatch(/aria-label=\{t\('courses\.usergroup_filter\.info_title'\)\}[\s\S]*?aria-expanded=\{showUsergroupInfo\}/)
  expect(catalog).toMatch(/aria-controls=\{usergroupInfoId\}[\s\S]*?onKeyDown=\{\(event\) => \{[\s\S]*event\.key === 'Escape'/)
  expect(catalog).toMatch(/className="flex min-h-11 min-w-11[^"]*"/)
  expect(catalog).toContain('id={usergroupInfoId}')
  expect(catalog).toContain('role="tooltip"')

  const emptyState = catalog.slice(catalog.indexOf('{allCourses.length === 0 && !searchQuery && ('))
  expect(emptyState).toMatch(/<h2\b/)
  expect(emptyState).not.toMatch(/<h1\b/)
})

test('clear-search strings are present in the English locale', () => {
  expect(english.courses.clear_search).toBe('Clear search')
})
