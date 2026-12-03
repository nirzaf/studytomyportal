import { expect, test } from 'bun:test'
import { Window } from 'happy-dom'
import { getSchema } from '@tiptap/core'
import { DOMParser, DOMSerializer } from '@tiptap/pm/model'
import StarterKit from '@tiptap/starter-kit'
import * as Y from 'yjs'
import { prosemirrorJSONToYDoc, yDocToProsemirrorJSON } from 'y-prosemirror'
import { codeLineMarkers, highlightSpec, highlightedCodeLines } from '../components/Objects/Editor/Extensions/CodePresentation/codeLines'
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
    type: 'codeBlock', attrs: { language: 'python', filename: 'measure.py', wrap: true, showLineNumbers: true, highlightLines: '2' },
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
    expect(pre.getAttribute('data-code-line-numbers')).toBe('true')
    expect(pre.getAttribute('data-code-highlight-lines')).toBe('2')
    expect(pre.textContent).toBe(block.content[0].text)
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

test('code markers preserve UTF-16 line offsets and syntax tokens at newlines', () => {
  const code = 'a😀\n\nb\n'
  expect(codeLineMarkers(code, { showLineNumbers: true, highlightLines: '2-3' })).toEqual([
    { number: 1, offset: 0, highlight: false },
    { number: 2, offset: 4, highlight: true },
    { number: 3, offset: 5, highlight: true },
    { number: 4, offset: 7, highlight: false },
  ])
  expect(highlightSpec('3 - 2, 99999999999, 0, 6')).toBe('2-3,6')
  expect(highlightSpec('1'.repeat(241))).toBe('')
  const lines = highlightedCodeLines({
    type: 'root',
    children: [{ type: 'element', properties: { className: ['hljs-string'] }, children: [{ type: 'text', value: code }] }],
  })
  expect(lines.map(tokens => tokens.map(token => token.text).join('')).join('\n')).toBe(code)
  expect(lines[2][0].classes).toEqual(['hljs-string'])
})

test('concurrent Yjs updates merge code text and presentation attributes without adding decorations', () => {
  const schema = getSchema([StarterKit.configure({ codeBlock: false }), CodePresentation])
  const source = {
    type: 'doc',
    content: [{
      type: 'codeBlock', attrs: { language: 'python', filename: 'measure.py', wrap: true },
      content: [{ type: 'text', text: 'radius = 4\nprint(radius)' }],
    }],
  }
  const author = prosemirrorJSONToYDoc(schema, source)
  const collaborator = new Y.Doc()
  try {
    Y.applyUpdate(collaborator, Y.encodeStateAsUpdate(author))
    const authorBlock = author.getXmlFragment('prosemirror').get(0)
    const collaboratorBlock = collaborator.getXmlFragment('prosemirror').get(0)
    author.transact(() => {
      authorBlock.setAttribute('showLineNumbers', true)
      authorBlock.setAttribute('highlightLines', '2')
    })
    collaborator.transact(() => {
      const code = collaboratorBlock.get(0)
      code.insert(code.length, '\nprint(radius * 2)')
      collaboratorBlock.setAttribute('filename', 'reviewed.py')
    })

    const fromAuthor = Y.encodeStateAsUpdate(author, Y.encodeStateVector(collaborator))
    const fromCollaborator = Y.encodeStateAsUpdate(collaborator, Y.encodeStateVector(author))
    Y.applyUpdate(collaborator, fromAuthor)
    Y.applyUpdate(author, fromCollaborator)

    const projected = yDocToProsemirrorJSON(author)
    expect(yDocToProsemirrorJSON(collaborator)).toEqual(projected)
    const roundTrip = schema.nodeFromJSON(projected)
    roundTrip.check()
    expect(roundTrip.firstChild.attrs).toEqual({
      language: 'python', filename: 'reviewed.py', wrap: true, showLineNumbers: true, highlightLines: '2',
    })
    expect(roundTrip.firstChild.textContent).toBe('radius = 4\nprint(radius)\nprint(radius * 2)')
    expect(roundTrip.firstChild.childCount).toBe(1)
  } finally {
    author.destroy()
    collaborator.destroy()
  }
})
