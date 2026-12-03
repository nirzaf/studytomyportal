'use client'

import { lhNodeView } from '@components/Objects/Editor/core/nodeView'
import { Node, mergeAttributes } from '@tiptap/core'
import { NodeViewContent, NodeViewWrapper, type NodeViewProps } from '@tiptap/react'
import { useId, useLayoutEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { lessonTabIndex, REVEAL_LESSON_TAB } from './lessonTabNavigation'
import './lesson-tabs.css'

const MAX_TABS = 8
const MIN_TABS = 2

function readTitle(value: unknown): string {
  return typeof value === 'string' ? value.slice(0, 160) : ''
}

function textAttribute(name: string, limit = 160, fallback = '') {
  return {
    default: fallback,
    parseHTML: (element: HTMLElement) => element.getAttribute(`data-${name}`)?.slice(0, limit) ?? fallback,
    renderHTML: (attrs: Record<string, unknown>) => {
      const key = name === 'block-id' ? 'blockId' : name
      const value = attrs[key]
      return typeof value === 'string' && value ? { [`data-${name}`]: value.slice(0, limit) } : {}
    },
  }
}

function TabsView({ node, editor, extension, getPos }: NodeViewProps) {
  const { t } = useTranslation()
  const groupId = useId()
  const groupRef = useRef<HTMLDivElement>(null)
  const [selected, select] = useState(0)
  const active = Math.min(selected, node.childCount - 1)
  const authoring = extension.options.authoring && editor.isEditable
  const titles: string[] = []
  node.forEach((child) => titles.push(readTitle(child.attrs.title)))

  useLayoutEffect(() => {
    const group = groupRef.current
    if (!group || authoring) return

    const reveal = (event: Event) => {
      if (!(event.target instanceof HTMLElement)) return
      const index = lessonTabIndex(group, event.target)
      if (index < 0 || index >= node.childCount) return
      select(index)
      event.preventDefault()
    }

    group.addEventListener(REVEAL_LESSON_TAB, reveal)
    return () => group.removeEventListener(REVEAL_LESSON_TAB, reveal)
  }, [authoring, node.childCount])

  const addTab = () => {
    const pos = getPos()
    if (typeof pos !== 'number') return
    const current = editor.state.doc.nodeAt(pos)
    if (current?.type.name !== 'tabs' || current.childCount >= MAX_TABS) return
    editor.commands.insertContentAt(pos + current.nodeSize - 1, {
      type: 'tabItem',
      content: [{ type: 'paragraph' }],
    })
  }

  return <NodeViewWrapper ref={groupRef} className="lesson-tabs my-4 border-y border-slate-200" data-active={authoring ? undefined : active}>
    {authoring ? (
      <div contentEditable={false} className="flex justify-end py-2">
        <button type="button" className="rounded border px-3 py-1 text-sm disabled:opacity-50"
          disabled={node.childCount >= MAX_TABS} onClick={addTab}>
          {t('editor.lesson_tabs.add')}
        </button>
      </div>
    ) : (
      <div contentEditable={false} role="group" aria-label={t('editor.lesson_tabs.label')}
        className="flex flex-wrap items-stretch gap-x-3 border-b border-slate-200">
        {titles.map((title, index) => (
          <label key={index} className="flex cursor-pointer items-center gap-2 border-b-2 border-transparent px-2 py-2 text-sm has-checked:border-current has-checked:font-semibold">
            <input className="sr-only peer" type="radio" name={groupId} checked={active === index}
              onChange={() => select(index)} />
            <span className="peer-focus-visible:outline peer-focus-visible:outline-offset-4">
              {title.trim() || t('editor.lesson_tabs.untitled', { count: index + 1 })}
            </span>
          </label>
        ))}
      </div>
    )}
    <NodeViewContent className="lesson-tabs-content" />
  </NodeViewWrapper>
}

function TabView({ node, editor, extension, updateAttributes, getPos }: NodeViewProps) {
  const { t } = useTranslation()
  const title = readTitle(node.attrs.title)
  const authoring = extension.options.authoring && editor.isEditable
  const removeTab = () => {
    const position = getPos()
    if (typeof position !== 'number') return
    const current = editor.state.doc.nodeAt(position)
    const owner = editor.state.doc.resolve(position).parent
    if (current?.type.name === 'tabItem' && owner.type.name === 'tabs' && owner.childCount > MIN_TABS) {
      editor.commands.deleteRange({ from: position, to: position + current.nodeSize })
    }
  }

  return <NodeViewWrapper as="section" className="lesson-tab-panel px-3 py-2">
    {authoring ? (
      <div contentEditable={false} className="flex items-center gap-2">
        <input className="min-w-0 flex-1 rounded border px-2 py-1 text-sm" value={title} maxLength={160}
          aria-label={t('editor.lesson_tabs.title')} placeholder={t('editor.lesson_tabs.title')}
          onChange={(event) => updateAttributes({ title: event.target.value })} />
        <button type="button" className="lesson-tab-remove rounded border px-3 py-1 text-sm"
          onClick={removeTab}>
          {t('editor.lesson_tabs.remove')}
        </button>
      </div>
    ) : title && (
      <h3 contentEditable={false} className="lesson-tab-heading">{title}</h3>
    )}
    <NodeViewContent />
  </NodeViewWrapper>
}

export const LessonTabs = Node.create<{ authoring: boolean }>({
  name: 'tabs',
  group: 'block',
  content: 'tabItem{2,8}',
  defining: true,
  addOptions: () => ({ authoring: false }),
  addAttributes: () => ({ blockId: textAttribute('block-id'), variant: textAttribute('variant', 20, 'line') }),
  parseHTML: () => [{ tag: 'div[data-type="tabs"]' }],
  renderHTML: ({ HTMLAttributes }) => ['div', mergeAttributes(HTMLAttributes, { 'data-type': 'tabs' }), 0],
  addNodeView: () => lhNodeView(TabsView),
})

export const LessonTab = Node.create<{ authoring: boolean }>({
  name: 'tabItem',
  content: 'block+',
  defining: true,
  isolating: true,
  addOptions: () => ({ authoring: false }),
  addAttributes: () => ({ title: textAttribute('title'), icon: textAttribute('icon', 80) }),
  parseHTML: () => [{
    tag: 'section[data-type="tab-item"]:has(> [data-tab-body])',
    contentElement: ':scope > [data-tab-body]',
  }],
  renderHTML: ({ node, HTMLAttributes }) => [
    'section', mergeAttributes(HTMLAttributes, { 'data-type': 'tab-item' }),
    ['h3', readTitle(node.attrs.title) || 'Lesson tab'],
    ['div', { 'data-tab-body': '' }, 0],
  ],
  addNodeView: () => lhNodeView(TabView),
})
