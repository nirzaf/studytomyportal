import { expect, test } from 'bun:test'
import { Window } from 'happy-dom'
import { getSchema } from '@tiptap/core'
import { DOMParser, DOMSerializer } from '@tiptap/pm/model'
import StarterKit from '@tiptap/starter-kit'
import InlineMath from '../components/Objects/Editor/Extensions/MathEquation/InlineMath'

test('inline math stays within a sentence through document and clipboard serialization', async () => {
  const dom = new Window()
  const schema = getSchema([StarterKit, InlineMath])
  const formula = { type: 'inlineMath', attrs: { latex: String.raw`\frac{a}{b}` } }
  const json = { type: 'doc', content: [{ type: 'paragraph', content: [
    { type: 'text', text: 'Use ' }, formula, { type: 'text', text: ' here.' },
  ] }] }
  try {
    const doc = schema.nodeFromJSON(json)
    doc.check()
    expect(doc.toJSON()).toEqual(json)
    expect(doc.firstChild.child(1).isInline).toBe(true)
    const host = dom.document.createElement('div')
    host.append(DOMSerializer.fromSchema(schema).serializeFragment(doc.content, { document: dom.document }))
    expect(host.querySelector('span[data-inline-math]').getAttribute('data-latex')).toBe(formula.attrs.latex)
    expect(DOMParser.fromSchema(schema).parse(host).toJSON()).toEqual(json)
  } finally {
    await dom.happyDOM.close()
  }
})
