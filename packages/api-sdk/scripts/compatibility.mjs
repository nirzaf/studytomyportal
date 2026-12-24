import { execFileSync, spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { operations, root } from './contract.mjs'

// Conservative source-compatibility policy. Treat an ambiguous wire change
// as review-required. Ignore documentation, ordering and additive operations.
function shape(value, dictionary = false) {
  if (Array.isArray(value)) return value.map(item => shape(item))
  if (!value || typeof value !== 'object') return value
  // Property names (including "title" or "description") and named security
  // requirements are wire data even when they match a documentation keyword.
  return Object.fromEntries(Object.keys(value).sort().filter(k =>
    dictionary || !['title', 'description', 'examples', 'example', 'summary', 'externalDocs'].includes(k)
  ).map(k => [k, shape(value[k], !dictionary && ['properties', 'headers', 'mapping'].includes(k))]))
}
const equal = (a, b) => JSON.stringify(shape(a)) === JSON.stringify(shape(b))
const sameSecurity = (a, b) => JSON.stringify(a) === JSON.stringify(b)

function compareSchema(before, after, at, errors) {
  if (!before || !after) {
    if (before !== after) errors.push(at + ' removed or changed')
    return
  }
  const { properties: oldProps, required: oldReq, ...oldRest } = before
  const { properties: newProps, required: newReq, ...newRest } = after
  if (!equal(oldRest, newRest)) errors.push(at + ' changed wire schema')
  if (!equal([...(oldReq ?? [])].sort(), [...(newReq ?? [])].sort())) errors.push(at + ' changed required fields')
  for (const [key, prop] of Object.entries(oldProps ?? {})) {
    compareSchema(prop, newProps?.[key], at + '.' + key, errors)
  }
}

export function breakingChanges(before, after) {
  const errors = []
  const next = operations(after)
  if (!sameSecurity(before.security, after.security) ||
      !sameSecurity(before.components?.securitySchemes, after.components?.securitySchemes)) {
    errors.push('Authentication requirements changed')
  }
  for (const kind of ['parameters', 'requestBodies', 'responses', 'headers', 'pathItems']) {
    for (const [name, component] of Object.entries(before.components?.[kind] ?? {})) {
      if (!equal(component, after.components?.[kind]?.[name])) errors.push(kind + '.' + name + ' changed')
    }
  }
  for (const [key, op] of operations(before)) {
    const current = next.get(key)
    if (!current) { errors.push(key + ' removed'); continue }
    if (!sameSecurity(op.security, current.security)) errors.push(key + ' changed security')
    for (const field of ['operationId', 'requestBody']) {
      if (!equal(op[field], current[field])) errors.push(key + ' changed ' + field)
    }
    const params = items => new Map((items ?? []).map(p => [p.$ref ?? p.in + ':' + p.name, p]))
    const path = key.slice(key.indexOf(' ') + 1)
    const previous = params([...(before.paths[path].parameters ?? []), ...(op.parameters ?? [])])
    const actual = params([...(after.paths[path].parameters ?? []), ...(current.parameters ?? [])])
    for (const [name, param] of previous) {
      if (!equal(param, actual.get(name))) errors.push(key + ' changed parameter ' + name)
    }
    for (const [name, param] of actual) {
      if (!previous.has(name) && (param.required || param.$ref)) errors.push(key + ' added required parameter ' + name)
    }
    for (const [code, response] of Object.entries(op.responses)) {
      if (!equal(response, current.responses[code])) errors.push(key + ' changed response ' + code)
    }
  }
  for (const [name, model] of Object.entries(before.components?.schemas ?? {})) {
    compareSchema(model, after.components?.schemas?.[name], name, errors)
  }
  return errors
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const flag = process.argv.indexOf('--base')
  const base = flag > 0 && process.argv[flag + 1]
  if (!base || base.startsWith('-')) throw new Error('Provide --base <git revision> with full git history')
  const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  const sha = git('rev-parse', '--verify', base + '^{commit}').trim()
  const snapshot = sha + ':packages/api-sdk/openapi.json'
  const initial = spawnSync('git', ['cat-file', '-e', snapshot], { cwd: root, stdio: 'ignore' }).status !== 0
  const previous = JSON.parse(git('show', initial ? sha + ':packages/sdk/openapi.json' : snapshot))
  const current = JSON.parse(readFileSync(join(root, 'openapi.json'), 'utf8'))
  const errors = breakingChanges(previous, current)
  console.log('Checked ' + operations(previous).size + ' operations against ' + sha + (initial ? ' (public SDK baseline)' : ''))
  if (errors.length) throw new Error('Incompatible OpenAPI changes:\n' + errors.join('\n'))
}
