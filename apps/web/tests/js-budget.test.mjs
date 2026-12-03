import { expect, test } from 'bun:test'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { gzipSync } from 'node:zlib'
import { checkBudgets, measureRouteBundles } from '../scripts/check-js-budget.mjs'

const route = '/orgs/[orgslug]/(withmenu)/page'
const parent = 'server/app/orgs/[orgslug]/(withmenu)/page_client-reference-manifest.js'

function fixture(run) {
  const root = mkdtempSync(join(tmpdir(), 'studytomy-bundle-'))
  function write(file, data) {
    const target = join(root, file)
    mkdirSync(dirname(target), { recursive: true })
    writeFileSync(target, data)
  }
  try {
    run(root, write)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
}

test('counts each gzip asset once and excludes entries from sibling routes', () => fixture((root, write) => {
  write('build-manifest.json', JSON.stringify({ rootMainFiles: ['static/chunks/root.js'] }))
  write('static/chunks/root.js', 'root code')
  write('static/chunks/route.js', 'route code')
  write(parent, `globalThis.__RSC_MANIFEST["${route}"] = ${JSON.stringify({ entryJSFiles: {
    '[project]/app/layout': ['static/chunks/root.js'],
    ['[project]/app' + route]: ['/_next/static/chunks/route.js'],
    '[project]/app/other/page': ['static/chunks/other.js'],
  } })};`)
  const bytes = ['root code', 'route code'].reduce((sum, code) => sum + gzipSync(code, { level: 9 }).length, 0)
  expect(measureRouteBundles(root, [route])).toEqual({ [route]: bytes })
}))

test('missing pages, unknown chunk paths, and missing assets fail the check', () => fixture((root, write) => {
  write('build-manifest.json', JSON.stringify({ rootMainFiles: ['static/chunks/root.js'] }))
  expect(() => measureRouteBundles(root, [route])).toThrow('manifest')
  for (const [chunk, error] of [['../outside.js', 'invalid'], ['static/chunks/missing.js', 'missing']]) {
    write(parent, `globalThis.__RSC_MANIFEST["${route}"] = ${JSON.stringify({ entryJSFiles: {
      ['[project]/app' + route]: [chunk],
    } })};`)
    write('static/chunks/root.js', 'root code')
    expect(() => measureRouteBundles(root, [route])).toThrow(error)
  }
}))

test('requires a positive budget for every tracked route and preserves byte precision', () => {
  expect(checkBudgets({ [route]: 1024 }, { [route]: 1 })).toEqual([])
  expect(checkBudgets({ [route]: 1025 }, { [route]: 1 })).toEqual([route])
  expect(() => checkBudgets({ [route]: 1024 }, {})).toThrow('budget')
})
