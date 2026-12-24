import { expect, test } from 'bun:test'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { changedFiles, selectTests, testGroups, runGroups } from './developer.mjs'

test('contract and shared web changes reach their downstream consumers once', () => {
  const selected = selectTests(['apps/api/src/routers/items.py', 'apps/web/services/items.ts'])
  expect(selected.sort()).toEqual(['api', 'e2e', 'packages', 'sdk', 'web'])
  expect(selectTests(['packages/api-sdk/generated/types.gen.ts'])).toContain('web')
  expect(selectTests(['apps/web/services/api-sdk/index.ts'])).toContain('sdk')
  expect(selectTests(['apps/web/tests/examples.test.ts'])).toEqual(['web'])
  expect(selectTests(['apps/collab/tests/a.test.ts'])).toEqual(['collab'])
})

test('unknown dependencies, no changes and missing history run every isolated suite', () => {
  for (const input of [[], null, ['apps/web/tests/example.ts', 'new/area'], ['.github/workflows/ci-build.yml']]) {
    expect(selectTests(input)).toEqual(Object.keys(testGroups))
  }
})

test('git selection includes committed, staged, unstaged, renamed and untracked files', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'studytomy-affected-'))
  const git = (...args) => execFileSync('git', ['-c', 'core.hooksPath=no-hooks', ...args], { cwd, stdio: 'pipe' })
  try {
    git('init', '--quiet')
    for (const name of ['file', 'rename', 'delete']) writeFileSync(join(cwd, name), 'base')
    git('add', '.')
    git('-c', 'user.name=test', '-c', 'user.email=test@example.invalid', 'commit', '--no-gpg-sign', '-qm', 'base')
    git('branch', 'base')
    git('rm', 'delete')
    git('-c', 'user.name=test', '-c', 'user.email=test@example.invalid', 'commit', '--no-gpg-sign', '-qm', 'delete')
    git('mv', 'rename', 'renamed file')
    writeFileSync(join(cwd, 'file'), 'unstaged')
    mkdirSync(join(cwd, 'dir'))
    writeFileSync(join(cwd, 'dir', 'new'), 'new')
    expect(changedFiles('base', cwd).sort()).toEqual(['delete', 'dir/new', 'file', 'rename', 'renamed file'])
    expect(changedFiles('missing', cwd)).toBeNull()
    expect(changedFiles('--help', cwd)).toBeNull()
  } finally {
    rmSync(cwd, { recursive: true, force: true })
  }
}, 90_000)

test('failed commands stop their group and fail verification without masking other suites', async () => {
  const calls = []
  const failed = await runGroups({ api: [1, 2], web: [3] }, async command => {
    calls.push(command)
    return command !== 1
  })
  expect(failed).toEqual(['api'])
  expect(calls.sort()).toEqual([1, 3])
})

test('full regression depends on every CI job including the offline SDK check', async () => {
  const workflow = Bun.file(join(import.meta.dirname, '..', '.github/workflows/ci-build.yml'))
  const { jobs } = Bun.YAML.parse(await workflow.text())
  const { regression, ...checks } = jobs
  expect(regression.if).toBe('always()')
  expect(regression.needs.sort()).toEqual(Object.keys(checks).sort())
  expect(checks['api-contract'].steps.map(step => step.run)).toContain('bun run sdk:check')
})
