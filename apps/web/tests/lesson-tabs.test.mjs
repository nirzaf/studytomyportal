import { readFile } from 'node:fs/promises'
import { expect, test } from 'bun:test'
import { getSchema } from '@tiptap/core'
import { DOMParser, DOMSerializer } from '@tiptap/pm/model'
import StarterKit from '@tiptap/starter-kit'
import { Window } from 'happy-dom'
import { LessonTab, LessonTabs } from '../components/Objects/Editor/Extensions/Tabs/LessonTabs'

test('upstream lesson tab panels and metadata survive clipboard HTML', async () => {
  const dom = new Window()
  const schema = getSchema([StarterKit, LessonTab, LessonTabs])
  try {
    const input = dom.document.createElement('div')
    input.innerHTML = '<div data-type="tabs" data-block-id="experiment" data-variant="pills"><section data-type="tab-item" data-title="Plan" data-icon="beaker"><h3>Plan</h3><div data-tab-body><p>Measure the initial temperature.</p></div></section><section data-type="tab-item" data-title="Results"><h3>Results</h3><div data-tab-body><p>Compare the readings.</p></div></section></div>'
    const doc = DOMParser.fromSchema(schema).parse(input)
    doc.check()
    expect(doc.firstChild.attrs).toEqual({ blockId: 'experiment', variant: 'pills' })
    expect(doc.firstChild.firstChild.attrs).toEqual({ title: 'Plan', icon: 'beaker' })
    const output = dom.document.createElement('div')
    output.append(DOMSerializer.fromSchema(schema).serializeFragment(doc.content, { document: dom.document }))
    expect([...output.querySelectorAll('h3')].map((heading) => heading.textContent)).toEqual(['Plan', 'Results'])
    expect(DOMParser.fromSchema(schema).parse(output).toJSON()).toEqual(doc.toJSON())
  } finally {
    await dom.happyDOM.close()
  }
})

test('lesson layout controls use the editor translations', async () => {
  for (const lang of ['en', 'ar']) {
    const { editor } = JSON.parse(await readFile(new URL(`../locales/${lang}.json`, import.meta.url), 'utf8'))
    for (const key of ['label', 'description', 'untitled', 'title', 'add', 'remove']) {
      expect(editor.lesson_tabs[key]).toBeString()
    }
    expect(editor.toggle.insert_title).toBeString()
  }
})

test('revealing a heading identifies its panel at every nesting level', async () => {
  const { lessonTabIndex, revealLessonTabs, REVEAL_LESSON_TAB } = await import(
    '../components/Objects/Editor/Extensions/Tabs/lessonTabNavigation'
  )
  const dom = new Window()
  try {
    const root = dom.document.createElement('div')
    root.innerHTML = '<div id="outer"><div class="lesson-tabs-content"><div data-node-view-content-react><div>First</div><div><div id="inner"><div class="lesson-tabs-content"><div data-node-view-content-react><div><details><summary>More</summary><h3>Experiment</h3></details></div><div>Second</div></div></div></div></div></div></div></div>'
    const groups = [...root.querySelectorAll('[id]')]
    const heading = root.querySelector('h3')
    const visited = []
    for (const group of groups) {
      group.addEventListener(REVEAL_LESSON_TAB, (event) => {
        visited.push([group.id, lessonTabIndex(group, event.target)])
        event.preventDefault()
      })
    }
    expect(revealLessonTabs(heading)).toBe(true)
    expect(visited).toEqual([['inner', 0], ['outer', 1]])
    expect(root.querySelector('details').open).toBe(true)
    expect(revealLessonTabs(root)).toBe(false)
  } finally {
    await dom.happyDOM.close()
  }
})
