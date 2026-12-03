import { expect, test } from 'bun:test'
import { getSchema } from '@tiptap/core'
import { DOMParser, DOMSerializer } from '@tiptap/pm/model'
import StarterKit from '@tiptap/starter-kit'
import { Window } from 'happy-dom'
import Chart from '../components/Objects/Editor/Extensions/Chart/Chart'
import { chartFromTsv, chartToTsv, readChart } from '../components/Objects/Editor/Extensions/Chart/chartData'

test('tab-separated chart data preserves signs, decimals, and series alignment', () => {
  const entry = 'Category\tA\tB\nTrial 1\t-1.5\t2e2\nTrial 2\t0\t3'
  const data = chartFromTsv(entry)
  expect(data.series).toEqual([{ name: 'A', values: [-1.5, 0] }, { name: 'B', values: [200, 3] }])
  expect(chartFromTsv(chartToTsv(data))).toEqual(data)
  for (const invalid of [
    'Category\tA\tB\nTrial 1\t1\t',
    'Category\tA\nTrial 1\tInfinity',
    'Category\tA\nTrial 1\t1\nTrial 1\t2',
    'Category\tA\nTrial 1\t0x2',
  ]) expect(chartFromTsv(invalid)).toBeNull()
})

test('chart data and title survive clipboard HTML', async () => {
  const dom = new Window()
  const schema = getSchema([StarterKit, Chart])
  const attrs = {
    type: 'line', title: 'Growth (cm)',
    data: { labels: ['Low', 'High'], series: [{ name: 'Height', values: [-1.5, 2] }] },
  }
  const json = { type: 'doc', content: [{ type: 'chart', attrs }] }
  try {
    expect(readChart({ ...attrs, type: 'unknown' })).toBeNull()
    const doc = schema.nodeFromJSON(json)
    doc.check()
    const element = dom.document.createElement('div')
    element.append(DOMSerializer.fromSchema(schema).serializeFragment(doc.content, { document: dom.document }))
    expect(element.querySelector('figcaption').textContent).toBe(attrs.title)
    expect(DOMParser.fromSchema(schema).parse(element).toJSON()).toEqual(json)
  } finally {
    await dom.happyDOM.close()
  }
})
