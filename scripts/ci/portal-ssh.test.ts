import { expect, test } from 'bun:test'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const root = join(import.meta.dirname, '../..')
const workflow = (name: string) => Bun.YAML.parse(readFileSync(join(root, '.github/workflows', name + '.yml'), 'utf8')) as {
  jobs: Record<string, { 'runs-on': string, environment: unknown, permissions: unknown, if: string,
    outputs: Record<string, string>, steps: Array<{ id?: string, if?: string, run?: string }> }>
}
const sha = 'a'.repeat(40)
// Linux OpenSSH writes CRLF to stderr. The fixture adds the final LF.
const timeout = 'ssh: connect to host fixture.invalid port 22: Connection timed out\r'

// Exercise the actual handoff and single-send boundary, without contacting a server.
function run(overrides: Record<string, string> = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'portal-ssh-'))
  try {
    const file = (name: string) => join(dir, name)
    writeFileSync(file('output'), '')
    writeFileSync(file('calls'), '')
    writeFileSync(file('gh'), '#!/bin/bash\necho "$TIP"\n', { mode: 0o700 })
    writeFileSync(file('ssh'), `#!/bin/bash
echo "$*" >> "$TMPDIR/calls"
case " $* " in
  *" -M "*)
    if [ -n "$CONNECT_ERROR" ]; then echo "$CONNECT_ERROR" >&2; exit 255; fi ;;
  *" -O check "*) exit "$CHECK_STATUS" ;;
  *" -O exit "*) exit 0 ;;
  *" publish "*|*" publish-auto "*)
    test "$(cat)" = fixture || exit 91
    if [ -n "$REMOTE_ERROR" ]; then echo "$REMOTE_ERROR" >&2; exit 255; fi ;;
  *) exit 92 ;;
esac
`, { mode: 0o700 })
    const result = Bun.spawnSync(['bash', 'scripts/ci/portal-ssh.sh'], {
      cwd: root, env: {
        PATH: dir + ':' + process.env.PATH, TMPDIR: dir, GITHUB_OUTPUT: file('output'),
        GITHUB_JOB: 'deploy', GITHUB_RUN_ID: '12345', GITHUB_RUN_ATTEMPT: '1', GITHUB_SHA: sha, GITHUB_REPOSITORY: 'nirzaf/studytomyportal',
        SSH_HOST: 'fixture.invalid', SSH_USER: 'fixture', SSH_PORT: '22',
        SSH_PRIVATE_KEY: 'test-key', SSH_KNOWN_HOSTS: 'test-pin', CHECK_STATUS: '0', TIP: sha,
        MODE: 'publish', IMAGE: 'ghcr.io/nirzaf/studytomyportal@sha256:' + 'b'.repeat(64),
        EXPECTED_PREVIOUS: 'c'.repeat(40), PREVIOUS_IDENTITY: 'd'.repeat(40), GH_TOKEN: 'fixture',
        ...overrides,
      },
    })
    const calls = readFileSync(file('calls'), 'utf8')
    expect(calls).not.toContain('test-key')
    return { status: result.exitCode, output: readFileSync(file('output'), 'utf8'), calls,
      sends: calls.match(/ publish(?:-auto)? /g)?.length ?? 0 }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

test('only a pre-command routing failure hands off, at most once', () => {
  const first = run({ CONNECT_ERROR: timeout })
  expect(first).toMatchObject({ status: 0, output: 'handoff=true\n', sends: 0 })
  expect(first.calls).toContain('ConnectionAttempts=3')
  expect(first.calls).toContain('StrictHostKeyChecking=yes')
  expect(first.calls).toContain(' -N ')
  for (const error of [timeout, 'Host key verification failed.', 'Permission denied (publickey).', 'Connection closed']) {
    const result = run({ CONNECT_ERROR: error, GITHUB_JOB: error === timeout ? 'deploy-recovery' : 'deploy' })
    expect(result.status).not.toBe(0)
    expect(result).toMatchObject({ output: '', sends: 0 })
  }
})

test('check mode authenticates and closes without running a command or issuing a receipt', () => {
  const probe = run({ MODE: 'check', IMAGE: '', EXPECTED_PREVIOUS: '', PREVIOUS_IDENTITY: '' })
  expect(probe).toMatchObject({ status: 0, output: '', sends: 0 })
  expect(probe.calls).toContain(' -O check ')
  expect(probe.calls).toContain(' -O exit ')
})

test('fail closed on stale main, invalid inputs, lost socket, or ambiguous receiver exit', () => {
  const invalid: Array<Record<string, string>> = [
    { TIP: 'e'.repeat(40) }, { IMAGE: 'latest' }, { MODE: '' }, { CHECK_STATUS: '255' },
    { GH_TOKEN: '' }, { SSH_KNOWN_HOSTS: '' }, { PREVIOUS_IDENTITY: 'unknown' },
  ]
  for (const input of invalid) {
    const result = run(input)
    expect(result.status).not.toBe(0)
    expect(result).toMatchObject({ output: '', sends: 0 })
  }
  const result = run({ REMOTE_ERROR: timeout })
  expect(result).toMatchObject({ status: 255, output: '', sends: 1 })
  expect(result.calls).toContain('ProxyCommand=false')
  expect(result.calls).toContain(' -O exit ')
  expect(run({ GITHUB_JOB: 'deploy-recovery' })).toMatchObject({ status: 0, output: 'published=true\n', sends: 1 })
})

test('both runner pools use the same protected steps and notes require public verification', () => {
  const { jobs } = workflow('deploy-portal')
  const primary = jobs.deploy
  const recovery = jobs['deploy-recovery']
  expect(primary['runs-on']).toBe('ubuntu-24.04-arm')
  expect(recovery['runs-on']).toBe('ubuntu-latest')
  expect(recovery.if).toContain("needs.deploy.outputs.handoff == 'true'")
  expect(recovery.if).toContain("needs.deploy.result == 'success'")
  expect(primary.environment).toMatchObject({
    name: "${{ needs.gate.outputs.automatic == 'true' && 'production-auto' || 'production' }}",
  })
  expect(workflow('rollback-portal').jobs.rollback.environment).toMatchObject({ name: 'production' })
  expect(primary.permissions).toEqual({ contents: 'read', packages: 'read', actions: 'read' })
  expect(recovery.environment).toEqual(primary.environment)
  expect(recovery.permissions).toEqual(primary.permissions)
  expect(recovery.steps).toEqual(primary.steps)
  expect(primary.steps.find(step => step.id === 'verified')?.if).toContain("steps.transport.outputs.published == 'true'")
  expect(jobs['notes-portal'].if).toContain('needs.deploy.outputs.revision')
  expect(jobs['notes-portal'].if).toContain('needs.deploy-recovery.outputs.revision')
  expect(jobs.build['runs-on']).toBe('ubuntu-latest')
})

test('other VPS jobs also bound TCP retries and keep key pinning', () => {
  for (const [name, job] of [['deploy-website', 'deploy'], ['practice', 'deploy'], ['rollback-portal', 'rollback']]) {
    const step = workflow(name).jobs[job].steps.find(step => step.run?.includes('StrictHostKeyChecking=yes'))
    expect(step?.run).toContain('ConnectionAttempts=3')
    expect(step?.run).toContain('ConnectTimeout=15')
    expect(step?.run).toContain('ServerAliveInterval=30')
    expect(step?.run).toContain('IdentitiesOnly=yes')
    expect(step?.run).toContain('BatchMode=yes')
  }
})

test('only a manual SSH check can proceed during an HTTPS outage and still requires both checks', () => {
  const script = workflow('deploy-portal').jobs.gate.steps.find(step => step.id === 'decide')!.run!
  const dir = mkdtempSync(join(tmpdir(), 'portal-gate-'))
  try {
    const output = join(dir, 'output')
    const gate = (event: string, check: string, conclusion = 'success') => {
      writeFileSync(output, '')
      const fixture = `
        gh() {
          if [[ "$2" == */commits/main ]]; then echo "$RUN_SHA"; else echo "completed/$RESULT"; fi
        }
        bun() { echo 'public probe unavailable' >&2; return 2; }
      `
      const result = Bun.spawnSync(['bash', '-c', fixture + script], { cwd: root, env: {
        ENABLED: 'true', REF: 'refs/heads/main', REPO: 'nirzaf/studytomyportal', RUN_SHA: sha,
        EVENT: event, CHECK_SSH: check, GITHUB_OUTPUT: output, RESULT: conclusion,
      } })
      return { status: result.exitCode, output: readFileSync(output, 'utf8'), log: result.stdout.toString() }
    }
    const probe = gate('workflow_dispatch', 'true')
    expect(probe.status).toBe(0)
    expect(probe.output).toBe('automatic=false\nmode=check\nsha=' + sha + '\n')
    expect(probe.log).toContain('CI Build passed')
    expect(probe.log).toContain('Repository security checks passed')
    expect(gate('workflow_dispatch', 'true', 'failure').status).not.toBe(0)
    expect(gate('workflow_dispatch', 'false')).toMatchObject({ status: 2, output: '' })
    expect(gate('push', 'true')).toMatchObject({ status: 2, output: '' })
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('automatic key sends only one bound publish-auto command, never diagnostics or rollback', () => {
  const auto = run({ AUTOMATIC: 'true', GITHUB_RUN_ATTEMPT: '2' })
  expect(auto).toMatchObject({ status: 0, output: 'published=true\n', sends: 1 })
  expect(auto.calls).toContain('publish-auto 12345 2 ghcr.io/nirzaf/studytomyportal@sha256:')
  expect(auto.calls).not.toContain('rollback')
  expect(run({ AUTOMATIC: 'false' }).calls).toContain(' publish ghcr.io/')
  for (const input of [
    { AUTOMATIC: 'true', MODE: 'check' },
    { AUTOMATIC: 'true', GITHUB_RUN_ID: '' },
    { AUTOMATIC: 'true', GITHUB_RUN_ATTEMPT: '0' },
    { AUTOMATIC: 'true', GITHUB_RUN_ID: '1;anything' },
    { AUTOMATIC: 'unknown' },
  ]) expect(run(input)).toMatchObject({ sends: 0, output: '' })
  expect(run({ AUTOMATIC: 'true', CONNECT_ERROR: timeout })).toMatchObject({
    sends: 0, output: 'handoff=true\n',
  })
  expect(run({ AUTOMATIC: 'true', GITHUB_JOB: 'deploy-recovery' })).toMatchObject({
    sends: 1, output: 'published=true\n',
  })
})

test('auto mode is opt-in, push-only, uses reviewed classification and waits for all CI; sensitive/manual stays reviewed', () => {
  const script = workflow('deploy-portal').jobs.gate.steps.find(step => step.id === 'decide')!.run!
  const dir = mkdtempSync(join(tmpdir(), 'portal-auto-gate-'))
  try {
    const output = join(dir, 'output'), summary = join(dir, 'summary')
    const fixture = `
      gh() {
        if [[ "$2" == */commits/main ]]; then echo "$RUN_SHA"; else echo "completed/success"; fi
      }
      bun() { echo '{"revision":"${'c'.repeat(40)}","identity":"${'c'.repeat(40)}"}'; }
      bash() { if [[ "$1" == scripts/deploy-changed.sh ]]; then echo true; else return 1; fi; }
      python3() {
        if [[ "$3" == --classify ]]; then echo "$CLASSIFICATION"; return 0; fi
        if [[ "$3" == --wait-ci ]]; then echo "actual aggregate check"; return "$CHECK_STATUS"; fi
        if [[ "$3" == --check-policy ]]; then echo "read-only policy and receipt proof"; return "$CHECK_STATUS"; fi
        return 1
      }
    `
    const runGate = (overrides: Record<string, string> = {}) => {
      writeFileSync(output, '')
      const result = Bun.spawnSync(['bash', '-c', fixture + script], { cwd: root, env: {
        ENABLED: 'true', REF: 'refs/heads/main', REPO: 'nirzaf/studytomyportal',
        RUN_SHA: sha, EVENT: 'push', CHECK_SSH: 'false', AUTO_ENABLED: 'true',
        AUTO_TRUST_REVISION: sha, CLASSIFICATION: 'true', CHECK_STATUS: '0',
        GITHUB_OUTPUT: output, GITHUB_STEP_SUMMARY: summary, PATH: process.env.PATH,
        ...overrides,
      } })
      return { status: result.exitCode, output: readFileSync(output, 'utf8'),
        log: result.stdout.toString() }
    }
    const auto = runGate()
    expect(auto.status).toBe(0)
    expect(auto.output).toContain('automatic=true\n')
    expect(auto.log).toContain('actual aggregate check')
    for (const change of [
      { AUTO_ENABLED: '' }, { CLASSIFICATION: 'false' }, { EVENT: 'workflow_dispatch' },
    ]) {
      const result = runGate(change)
      expect(result.status).toBe(0)
      expect(result.output).toContain('automatic=false\n')
      expect(result.log).not.toContain('actual aggregate check')
    }
    const red = runGate({ CHECK_STATUS: '1' })
    expect(red.status).not.toBe(0)
    expect(red.output).not.toContain('automatic=true')
    const diagnostic = runGate({
      EVENT: 'workflow_dispatch', CHECK_AUTO_POLICY: 'true', ENABLED: '',
    })
    expect(diagnostic).toMatchObject({ status: 0, output: 'mode=skip\n' })
    expect(diagnostic.log).toContain('read-only policy and receipt proof')
    expect(diagnostic.log).not.toContain('actual aggregate check')
    for (const change of [
      { EVENT: 'push' }, { CHECK_SSH: 'true' }, { REF: 'refs/heads/another' },
      { REPO: 'another/repo' }, { CHECK_STATUS: '1' },
    ]) {
      const failure = runGate({ EVENT: 'workflow_dispatch', CHECK_AUTO_POLICY: 'true', ...change })
      expect(failure.status).not.toBe(0)
      expect(failure.output).toBe('')
    }
    const flow = workflow('deploy-portal')
    expect(flow.jobs.gate.permissions).toEqual({ actions: 'read', contents: 'read' })
    expect(flow.jobs.gate.environment).toBeUndefined()
    expect(flow.jobs.build.if).toBe("needs.gate.outputs.deploy == 'true'")
    const receipt = flow.jobs.build.steps.find(step => step.name === 'Retain immutable automatic image receipt')
    expect(receipt?.if).toBe("needs.gate.outputs.automatic == 'true'")
  } finally { rmSync(dir, { recursive: true, force: true }) }
})
