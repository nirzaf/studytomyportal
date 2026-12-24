// Shared offline exporter. Never start the ASGI lifespan or load a developer .env.
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const sdkDir = resolve(here, '..')
const repoRoot = resolve(sdkDir, '..', '..')
const apiDir = join(repoRoot, 'apps', 'api')
function resolvePython() {
  if (process.env.LEARNHOUSE_API_PYTHON) {
    return { cmd: process.env.LEARNHOUSE_API_PYTHON, prefix: [], env: {} }
  }
  const venvPython = process.platform === 'win32'
    ? join(apiDir, '.venv', 'Scripts', 'python.exe')
    : join(apiDir, '.venv', 'bin', 'python')
  if (existsSync(venvPython)) return { cmd: venvPython, prefix: [], env: {} }
  const uv = spawnSync('uv', ['--version'], { encoding: 'utf8' })
  if (uv.status === 0) {
    return {
      cmd: 'uv',
      prefix: ['run', '--quiet', '--frozen', '--project', apiDir, 'python'],
      env: { UV_PROJECT_ENVIRONMENT: join(sdkDir, '.cache', 'api-venv') },
    }
  }
  throw new Error(
    'No Python found for apps/api. Set LEARNHOUSE_API_PYTHON, create apps/api/.venv, or install uv.',
  )
}

export function dumpSchemaFromSource(withEe = false) {
  const work = mkdtempSync(join(tmpdir(), 'lh-sdk-openapi-'))
  try {
    const out = join(work, 'openapi.raw.json')
    const py = resolvePython()
    const code = [
      'import json, sys',
      'from app import app',
      'json.dump(app.openapi(), open(sys.argv[1], "w"))',
    ].join('\n')

    // A minimal, explicit environment keeps the output independent of whatever
    // LEARNHOUSE_* variables the developer happens to have exported (deployment
    // mode, dev mode, ...), so `--check` gives the same answer locally and in CI.
    const passthrough = ['PATH', 'HOME', 'LANG', 'LC_ALL', 'TMPDIR', 'SYSTEMROOT', 'UV_CACHE_DIR']
    const env = {}
    for (const k of passthrough) if (process.env[k] !== undefined) env[k] = process.env[k]
    Object.assign(env, py.env, {
      PYTHONDONTWRITEBYTECODE: '1',
      PYTHON_DOTENV_DISABLED: '1',
      PYTHONHASHSEED: '0',
      PYTHONUTF8: '1',
      // Only used to satisfy config validation at import time; never a real secret.
      LEARNHOUSE_AUTH_JWT_SECRET_KEY: 'openapi-schema-generation-only-not-a-secret',
    })
    if (!withEe) env.LEARNHOUSE_DISABLE_EE = '1'

    const res = spawnSync(py.cmd, [...py.prefix, '-c', code, out], {
      cwd: apiDir,
      env,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
    })
    if (res.status !== 0 || !existsSync(out)) {
      console.error(res.stdout)
      console.error(res.stderr)
      throw new Error(`schema dump failed (python: ${py.cmd})`)
    }
    return JSON.parse(readFileSync(out, 'utf8'))
  } finally {
    rmSync(work, { recursive: true, force: true })
  }
}
