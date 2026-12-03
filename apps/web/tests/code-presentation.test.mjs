import { expect, test } from 'bun:test'
import { Window } from 'happy-dom'
import { getSchema } from '@tiptap/core'
import { DOMParser, DOMSerializer } from '@tiptap/pm/model'
import StarterKit from '@tiptap/starter-kit'
import english from '../locales/en.json'
import arabic from '../locales/ar.json'
import { CodePresentation } from '../components/Objects/Editor/Extensions/CodePresentation/CodePresentation'

test('code presentation keeps legacy defaults and round-trips the file name, wrap and code', async () => {
  const schema = getSchema([StarterKit.configure({ codeBlock: false }), CodePresentation])
  const legacy = schema.nodeFromJSON({
    type: 'codeBlock', attrs: { language: 'python' }, content: [{ type: 'text', text: 'print(1)' }],
  })
  expect(CodePresentation.options.authoring).toBe(false)
  expect(CodePresentation.configure({ authoring: true }).options.authoring).toBe(true)
  expect(legacy.attrs.filename).toBe('')
  expect(legacy.attrs.wrap).toBe(false)
  const block = {
    type: 'codeBlock', attrs: { language: 'python', filename: 'measure.py', wrap: true },
    content: [{ type: 'text', text: 'radius = 4\nprint(radius)' }],
  }
  const dom = new Window()
  try {
    const doc = schema.nodeFromJSON({ type: 'doc', content: [block] })
    doc.check()
    const host = dom.document.createElement('div')
    host.append(DOMSerializer.fromSchema(schema).serializeFragment(doc.content, { document: dom.document }))
    const pre = host.querySelector('pre')
    expect(pre.getAttribute('data-code-filename')).toBe('measure.py')
    expect(pre.getAttribute('data-code-wrap')).toBe('true')
    expect(DOMParser.fromSchema(schema).parse(host).firstChild.toJSON()).toEqual(block)
  } finally {
    await dom.happyDOM.close()
  }
})

test('code presentation controls have labels in the activity editor namespace', () => {
  expect(english.editor.code_filename).toBe('File name')
  expect(english.editor.code_wrap_lines).toBe('Wrap long lines')
  expect(arabic.editor.code_filename).toBeTruthy()
  expect(arabic.editor.code_wrap_lines).toBeTruthy()
})
