import { expect, test } from 'bun:test'
import { getSchema } from '@tiptap/core'
import { DOMParser, DOMSerializer } from '@tiptap/pm/model'
import StarterKit from '@tiptap/starter-kit'
import { Window } from 'happy-dom'
import { ImageComparison } from '../components/Objects/Editor/Extensions/ImageCompare/ImageComparison'
import { comparisonSide, comparisonStart } from '../components/Objects/Editor/Extensions/ImageCompare/compareData'

test('comparison survives clipboard serialization with hosted media and direction', async () => {
  const dom = new Window()
  const schema = getSchema([StarterKit, ImageComparison])
  try {
    const side = {
      label: '<Before>',
      alt: 'Before reaction',
      blockObject: { block_uuid: 'block_specimen', content: { file_id: 'sample', file_format: 'png' } },
    }
    const node = schema.nodeFromJSON({
      type: 'imageCompare',
      attrs: { before: side, after: comparisonSide(null), orientation: 'vertical', start: 32 },
    })
    const el = dom.document.createElement('div')
    el.append(DOMSerializer.fromSchema(schema).serializeNode(node, { document: dom.document }))
    expect(el.querySelector('figcaption').textContent).toBe('<Before>')
    expect(DOMParser.fromSchema(schema).parse(el).firstChild.toJSON()).toEqual(node.toJSON())
  } finally {
    await dom.happyDOM.close()
  }
})

test('comparison defaults malformed reveal positions and strips unscoped image links', () => {
  expect([comparisonStart(null), comparisonStart('80'), comparisonStart(-4), comparisonStart(110)]).toEqual([50, 80, 0, 100])
  expect(comparisonSide({ url: 'https://example.test/image.png', label: 'Before' })).toEqual({ label: 'Before', alt: '' })
})
