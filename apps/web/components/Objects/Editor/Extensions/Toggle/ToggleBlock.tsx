'use client'

import { lhNodeView } from '@components/Objects/Editor/core/nodeView'
import { Node, mergeAttributes } from '@tiptap/core'
import { NodeViewContent, NodeViewWrapper, type NodeViewProps } from '@tiptap/react'
import { useTranslation } from 'react-i18next'

function styleAttribute(name: string, allowed: string[]) {
  return {
    default: null,
    parseHTML: (element: HTMLElement) => {
      const value = element.getAttribute(`data-${name}`)
      return value && allowed.includes(value) ? value : null
    },
    renderHTML: (attrs: Record<string, unknown>) => {
      const value = attrs[name]
      return typeof value === 'string' && allowed.includes(value) ? { [`data-${name}`]: value } : {}
    },
  }
}

function ToggleView({ node, editor, extension, updateAttributes }: NodeViewProps) {
  const { t } = useTranslation()
  const title = typeof node.attrs.summary === 'string' ? node.attrs.summary : ''
  const summary = title || t('editor.toggle.default_title', 'More details')
  const openByDefault = node.attrs.defaultOpen === true

  return <NodeViewWrapper className="my-3 rounded-lg border border-slate-200">
    {extension.options.authoring && editor.isEditable ? (
      <>
        <div contentEditable={false} className="flex flex-wrap items-center gap-3 border-b p-3">
          <input className="min-w-40 flex-1 rounded border px-2 py-1 text-sm"
            aria-label={t('editor.toggle.title', 'Section title')}
            placeholder={summary} maxLength={160} value={title}
            onChange={(event) => updateAttributes({ summary: event.target.value })} />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={openByDefault}
              onChange={(event) => updateAttributes({ defaultOpen: event.target.checked })} />
            {t('editor.toggle.default_open', 'Open by default')}
          </label>
        </div>
        <NodeViewContent className="px-3" />
      </>
    ) : (
      <details open={openByDefault}>
        <summary contentEditable={false} className="cursor-pointer p-3 font-semibold">{summary}</summary>
        <NodeViewContent className="px-3" />
      </details>
    )}
  </NodeViewWrapper>
}

export default Node.create<{ authoring: boolean }>({
  name: 'toggleBlock',
  group: 'block',
  content: 'block+',
  defining: true,

  addOptions() {
    return { authoring: false }
  },

  addAttributes() {
    return {
      variant: styleAttribute('variant', ['default', 'bordered', 'filled']),
      icon: styleAttribute('icon', ['chevron', 'plus']),
      summary: {
        default: '',
        parseHTML: (element: HTMLElement) =>
          (element.getAttribute('data-summary') ?? element.querySelector(':scope > summary')?.textContent ?? '').slice(0, 160),
        renderHTML: ({ summary }) => ({ 'data-summary': typeof summary === 'string' ? summary : '' }),
      },
      defaultOpen: {
        default: false,
        parseHTML: (element: HTMLElement) => element.hasAttribute('open') || element.getAttribute('data-open') === 'true',
        renderHTML: ({ defaultOpen }) => defaultOpen === true ? { open: '' } : {},
      },
    }
  },

  parseHTML() {
    return [
      { tag: 'details[data-type="toggle-block"]:has(> [data-toggle-body])', contentElement: ':scope > [data-toggle-body]' },
      { tag: 'div[data-type="toggle-block"]' },
    ]
  },

  renderHTML({ node, HTMLAttributes }) {
    const title = typeof node.attrs.summary === 'string' ? node.attrs.summary : ''
    return ['details', mergeAttributes(HTMLAttributes, { 'data-type': 'toggle-block' }),
      ['summary', title || 'More details'],
      ['div', { 'data-toggle-body': '' }, 0],
    ]
  },

  addNodeView() {
    return lhNodeView(ToggleView)
  },
})
