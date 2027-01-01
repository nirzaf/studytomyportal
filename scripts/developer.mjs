// Run the existing component scripts in their own working directories.
import { execFileSync } from 'node:child_process'
import { parseArgs } from 'node:util'
import { join } from 'node:path'
import { classify, discoverGraph } from './ci/detect-changes.ts'

const root = join(import.meta.dirname, '..')
const bun = (cwd, ...args) => ({ cwd, argv: [process.execPath, ...args] })
const run = (cwd, name) => bun(cwd, 'run', name)
const api = (...args) => ({ cwd: 'apps/api', argv: ['uv', 'run', '--no-sync', ...args] })
const sdk = 'packages/api-sdk'
const web = 'apps/web'
const lab = 'apps/labs/momentum-pilot'
const lint = {
  api: [api('ruff', 'check', 'src', '--exclude', 'src/tests'), api('python', '-m', 'scripts.check_api_format')],
  web: [run(web, 'lint')],
  website: [run('apps/website','lint')],
  practice: [run('apps/practice','lint')],
}
const typecheck = {
  api: [api('basedpyright')],
  sdk: [run(sdk, 'typecheck')],
  // Run the web compiler with its native Node entry point. Executing tsc
  // directly in Bun was particularly slow on the large Windows web tree.
  web: [
    bun(web, './node_modules/next/dist/bin/next', 'typegen'),
    { cwd: web, argv: ['node', './node_modules/typescript/bin/tsc', '--noEmit', '--incremental'] },
  ],
  website: [run('apps/website','typecheck')],
  practice: [run('apps/practice','typecheck')],
  tomy: [bun('packages/tomy','--bun','tsc','-p','tsconfig.json')],
  cli: [run('apps/cli', 'typecheck')],
  collab: [bun('apps/collab', './node_modules/typescript/bin/tsc', '--noEmit')],
  e2e: [run('apps/e2e', 'typecheck')],
}
export const testGroups = {
  api: [api('pytest', '-n', 'auto', '--dist', 'worksteal', '-q', '-m', 'not studytomy_postgres and not ollama', '--tb=short')],
  web: [run(web, 'test')],
  website: [run('apps/website','test')],
  practice: [run('apps/practice','test')],
  tomy: [bun('.','test','packages/tomy')],
  sdk: [run(sdk, 'generate:check'), run(sdk, 'test')],
  packages: ['build', 'test', 'check'].map(name => run('packages', name)),
  cli: [run('apps/cli', 'test')],
  collab: [run('apps/collab', 'test')],
  e2e: ['test:database-guard', 'test:browser-egress', 'test:identity'].map(name => run('apps/e2e', name)),
  lab: ['build', 'verify', 'test'].map(name => run(lab, name)),
  docs: [run('docs', 'test:snippets')],
  automation: [bun('.', 'test', 'scripts/developer.test.mjs', 'scripts/ci/detect-changes.test.ts', 'scripts/ci/release-base.test.ts', 'scripts/ci/build-artifact.test.ts', 'scripts/ci/portal-ssh.test.ts')],
}

export function changedFiles(base, cwd = root) {
  if (!base || base.startsWith('-')) return null
  const git = (...args) => execFileSync('git', args, {
    cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 16 * 1024 * 1024,
  })
  try {
    const ancestor = git('merge-base', base, 'HEAD').trim()
    const diff = ['diff', '--no-renames', '--name-only', '-z']
    // Include both sides of moves and any staged changes hidden by local edits.
    const names = git(...diff, ancestor, '--') +
      git(...diff, '--cached', ancestor, '--') +
      git('ls-files', '--others', '--exclude-standard', '-z')
    return [...new Set(names.split('\0').filter(Boolean))]
  } catch {
    return null
  }
}

// Conservative reverse dependencies. The public packages compile web code
// directly and consume the API schema. CI always executes all suites.
// Reuse the same authoritative production/test classifier locally. Local
// uncommitted names are collected by changedFiles, not by a second path map.
export function selectTests(files, cwd = root) {
  const all = Object.keys(testGroups)
  if (!files?.length) return all
  try {
    const plan = classify(files.map(file=>({status:'M',paths:[file]})), discoverGraph(cwd))
    if (!plan.reliable) return all
    const selected = new Set([...plan.production, ...plan.tests])
    return all.filter(name=>selected.has(name))
  } catch { return all }
}

async function execute({ cwd, argv }) {
  const cmd = argv[0] === process.execPath ? ['bun', ...argv.slice(1)] : argv
  console.log('[' + cwd + ']', ...cmd)
  const env = { ...process.env, NEXT_TELEMETRY_DISABLED: '1' }
  if (cwd === 'apps/api') {
    Object.assign(env, {
      TESTING: 'true', PYTHON_DOTENV_DISABLED: 'true', LEARNHOUSE_DISABLE_EE: '1',
      LEARNHOUSE_DEMO_ENABLED: '0',
      // On Windows, connecting to the deliberately unavailable test cache
      // can otherwise cost two seconds for every request.
      LEARNHOUSE_REDIS_CONNECTION_STRING: process.platform === 'win32'
        ? 'redis://127.0.0.1:1/0?socket_connect_timeout=0.02' : 'redis://127.0.0.1:1/0',
      PYTEST_XDIST_AUTO_NUM_WORKERS: process.env.PYTEST_XDIST_AUTO_NUM_WORKERS || '2',
    })
    delete env.STUDYTOMY_TEST_DATABASE_URL
    delete env.LEARNHOUSE_SQL_CONNECTION_STRING
  }
  const child = Bun.spawn(argv, {
    cwd: join(root, cwd), env, stdout: 'inherit', stderr: 'inherit', stdin: 'ignore',
  })
  return (await child.exited) === 0
}

export async function runGroups(groups, runner = execute) {
  const failed = []
  // Next typegen and web tests both split locale files. The renderer build
  // reads them, so keep all three in the same lane.
  const lanes = [[], []]
  for (const entry of Object.entries(groups)) {
    const [name] = entry
    lanes[['web', 'packages', 'docs', 'lab'].includes(name) ? 0 : 1].push(entry)
  }
  await Promise.all(lanes.map(async lane => {
    for (const [name, tasks] of lane) {
      for (const task of tasks) {
        try {
          if (await runner(task)) continue
        } catch (error) {
          console.error(error.message)
        }
        failed.push(name)
        break
      }
    }
  }))
  return failed
}

async function main() {
  const [mode, ...args] = process.argv.slice(2)
  const { values } = parseArgs({
    args, options: {
      'dry-run': { type: 'boolean' },
      ...(mode === 'affected' && { base: { type: 'string', default: 'origin/main' }, all: { type: 'boolean' } }),
    },
  })
  const all = Object.keys(testGroups)
  let groups
  if (mode === 'affected') {
    const names = selectTests(values.all ? null : changedFiles(values.base))
    if (names.length === all.length) console.log('Running all isolated suites (requested, unknown scope, missing base or no diff).')
    groups = Object.fromEntries(names.map(name => [name, testGroups[name]]))
  } else if (mode === 'verify') {
    groups = Object.fromEntries(all.map(name => [name,
      [...(lint[name] ?? []), ...(typecheck[name] ?? []), ...testGroups[name]],
    ]))
  } else if (mode === 'lint') groups = lint
  else if (mode === 'typecheck') groups = typecheck
  else if (Object.hasOwn(testGroups, mode)) groups = { [mode]: testGroups[mode] }
  else throw new Error('Unknown verification mode')

  console.log('Selected groups:', Object.keys(groups).join(', '))
  if (values['dry-run']) return
  const failures = await runGroups(groups)
  if (failures.length) {
    console.error('Failed groups:', failures.join(', '), 'See the command output above and docs/studytomy/DEVELOPER-WORKFLOW.md.')
    process.exitCode = 1
  }
}

if (import.meta.main) await main()
