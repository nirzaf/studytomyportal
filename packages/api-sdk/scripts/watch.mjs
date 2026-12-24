import { watch } from 'node:fs'
import { join } from 'node:path'
import { spawn } from 'node:child_process'
import { root } from './contract.mjs'

let current
let timer
let pending = false
function regenerate() {
  if (current) { pending = true; return }
  current = spawn(process.execPath, ['scripts/generate.mjs'], { cwd: root, stdio: 'inherit' })
  current.once('exit', code => {
    current = undefined
    if (code) console.error('Generation failed. Fix the error and save to retry.')
    if (pending) { pending = false; regenerate() }
  })
}
function schedule() {
  clearTimeout(timer)
  timer = setTimeout(regenerate, 400)
}
const api = join(root, '../../apps/api')
const watchers = [watch(api, (_, file) => {
  if (!file || file.endsWith('.py')) schedule()
})]
for (const dir of ['src', 'config']) {
  watchers.push(watch(join(api, dir), { recursive: true }, (_, file) => {
    if (!file || /\.(py|ya?ml)$/.test(file)) schedule()
  }))
}
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => {
    clearTimeout(timer)
    pending = false
    for (const watcher of watchers) watcher.close()
    current?.kill()
  })
}
regenerate()
