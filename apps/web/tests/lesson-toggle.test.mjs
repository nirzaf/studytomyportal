import { expect, test } from 'bun:test'
import { getSchema } from '@tiptap/core'
import { DOMParser, DOMSerializer } from '@tiptap/pm/model'
import StarterKit from '@tiptap/starter-kit'
import { Window } from 'happy-dom'
import ToggleBlock from '../components/Objects/Editor/Extensions/Toggle/ToggleBlock'

test('upstream expandable section survives native disclosure clipboard HTML', async () => {
  const dom = new Window()
  const schema = getSchema([StarterKit, ToggleBlock])
  try {
    const source = dom.document.createElement('div')
    source.innerHTML = '<div data-type="toggle-block" data-summary="&lt;Example&gt;" data-open="true" data-icon="plus"><p>Show your work.</p></div>'
    const doc = DOMParser.fromSchema(schema).parse(source)
    doc.check()
    expect(doc.firstChild.attrs).toEqual({ summary: '<Example>', defaultOpen: true, variant: null, icon: 'plus' })
    const target = dom.document.createElement('div')
    target.append(DOMSerializer.fromSchema(schema).serializeFragment(doc.content, { document: dom.document }))
    expect(target.querySelector('details[open] > summary').textContent).toBe('<Example>')
    expect(target.querySelector('details p').textContent).toBe('Show your work.')
    expect(DOMParser.fromSchema(schema).parse(target).toJSON()).toEqual(doc.toJSON())
  } finally {
    await dom.happyDOM.close()
  }
})


test('malformed stored disclosure attributes fall back to plain text and a closed section', async () => {
  const dom = new Window()
  const schema = getSchema([StarterKit, ToggleBlock])
  try {
    const doc = schema.nodeFromJSON({ type: 'doc', content: [{
      type: 'toggleBlock',
      attrs: { summary: ['img', { src: 'invalid' }], defaultOpen: 'false' },
      content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Preserve this lesson.' }] }],
    }] })
    const serialized = DOMSerializer.fromSchema(schema).serializeNode(doc.firstChild, { document: dom.document })
    expect(serialized.hasAttribute('open')).toBe(false)
    expect(serialized.querySelector('summary').textContent).toBe('More details')
    expect(serialized.querySelector('img')).toBeNull()
    expect(serialized.querySelector('p').textContent).toBe('Preserve this lesson.')
  } finally {
    await dom.happyDOM.close()
  }
})
