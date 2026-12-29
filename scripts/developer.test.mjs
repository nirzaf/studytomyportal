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

test('deployment gates compare the whole push before requesting checks or deployment credentials', async () => {
  const cwd = mkdtempSync(join(tmpdir(), 'studytomy-release-'))
  const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim()
  const commit = (...files) => {
    for (const file of files) {
      mkdirSync(join(cwd, file, '..'), { recursive: true })
      writeFileSync(join(cwd, file), file)
    }
    git('add', '-A')
    git('-c', 'user.name=Test', '-c', 'user.email=test@example.org', 'commit', '-qm', 'fixture')
    return git('rev-parse', 'HEAD')
  }
  const script = join(import.meta.dirname, 'deploy-changed.sh')
  const changed = (target, base, head) => execFileSync('bash', [script, target, base, head],
    { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
  const targets = (base, head) => ['website', 'portal'].filter(name => changed(name, base, head) === 'true')
  try {
    git('init', '-q')
    const start = commit('README.md')
    const docs = commit('docs/diagram.svg', 'apps/web/README.md', 'apps/website/guide.md',
      'apps/api/docs/example.py', 'apps/website/tests/home.ts', 'apps/api/src/tests/test_api.py')
    expect(targets(start, docs)).toEqual([])
    const website = commit('apps/website/src/home.tsx')
    expect(targets(start, website)).toEqual(['website'])
    const portal = commit('apps/api/app.py')
    expect(targets(website, portal)).toEqual(['portal'])
    expect(targets(start, portal)).toEqual(['website', 'portal'])
    git('mv', 'apps/website/src/home.tsx', 'apps/web/home.tsx')
    const moved = commit()
    expect(targets(portal, moved)).toEqual(['website', 'portal'])
    const lock = commit('bun.lock')
    expect(targets(moved, lock)).toEqual(['website'])
    const image = commit('Dockerfile', 'docker/nginx.conf', 'apps/collab/src/index.ts')
    expect(targets(lock, image)).toEqual(['portal'])
    git('rm', 'apps/web/home.tsx')
    const removed = commit()
    expect(targets(image, removed)).toEqual(['portal'])
    const shared = commit('apps/web/components/Playground/visual-practice/questions.ts')
    expect(targets(removed, shared)).toEqual(['website', 'portal'])
    const companion = commit('apps/web/components/Studytomy/Tomy/Tomy.tsx')
    expect(targets(shared, companion)).toEqual(['website', 'portal'])
    const learner = commit('apps/web/components/Studytomy/Tomy/PortalTomy.tsx')
    expect(targets(companion, learner)).toEqual(['portal'])
    expect(() => changed('website', '0'.repeat(40), docs)).toThrow()

    for (const name of ['portal', 'website']) {
      const file = Bun.file(join(import.meta.dirname, '..', '.github/workflows', `deploy-${name}.yml`))
      const { on, jobs } = Bun.YAML.parse(await file.text())
      expect(on.push.branches).toEqual(['main'])
      expect(on).toHaveProperty('workflow_dispatch')
      const decide = jobs.gate.steps.find(step => step.id === 'decide')
      expect(decide.env.BEFORE).toBe('${{ github.event.before }}')
      expect(decide.run).toContain(`bash scripts/deploy-changed.sh ${name} "$BEFORE" "$RUN_SHA"`)
      expect(decide.run).toContain('if [ "$EVENT" = push ]')
      expect(decide.run).toContain('"CI Build"')
      expect(decide.run).toContain('"Repository security checks"')
      expect((jobs.build ?? jobs.deploy).if).toContain("needs.gate.outputs.deploy == 'true'")
    }
  } finally {
    rmSync(cwd, { recursive: true, force: true })
  }
}, 90_000)
