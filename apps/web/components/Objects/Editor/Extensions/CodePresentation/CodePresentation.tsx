'use client'

import CodeBlockLowlight, { type CodeBlockLowlightOptions } from '@tiptap/extension-code-block-lowlight'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import { Decoration, DecorationSet } from '@tiptap/pm/view'
import type { Node as ProseMirrorNode } from '@tiptap/pm/model'
import { useState } from 'react'
import { NodeViewContent, NodeViewWrapper, type NodeViewProps } from '@tiptap/react'
import { useTranslation } from 'react-i18next'
import { lhNodeView } from '@components/Objects/Editor/core/nodeView'
import { lowlight } from '../../editorLowlight'
import { codeLineMarkers, highlightSpec, HIGHLIGHT_SPEC_LIMIT } from './codeLines'

export function codeFilename(value: unknown): string {
  return typeof value === 'string' ? value.replace(/\p{Cc}/gu, '').slice(0, 120) : ''
}

const codeMarkerKey = new PluginKey<DecorationSet>('code-presentation-markers')

function codeDecorations(doc: ProseMirrorNode, name: string): DecorationSet {
  const decorations: Decoration[] = []
  doc.descendants((node, pos) => {
    if (node.type.name !== name) return true
    for (const marker of codeLineMarkers(node.textContent, node.attrs)) {
      if (marker.number === undefined && !marker.highlight) continue
      decorations.push(Decoration.widget(pos + 1 + marker.offset, () => {
        const element = document.createElement('span')
        element.className = 'lesson-code-marker'
        element.setAttribute('aria-hidden', 'true')
        element.contentEditable = 'false'
        if (marker.number !== undefined) element.dataset.codeLine = String(marker.number)
        if (marker.highlight) element.dataset.codeHighlight = 'true'
        return element
      }, { side: -1, ignoreSelection: true, key: `code-${marker.number}-${marker.highlight}` }))
    }
    return false
  })
  return DecorationSet.create(doc, decorations)
}

function CodePresentationView({ node, editor, extension, updateAttributes }: NodeViewProps) {
  const { t } = useTranslation()
  const filename = codeFilename(node.attrs.filename)
  const language = typeof node.attrs.language === 'string' ? node.attrs.language : null
  const wrap = node.attrs.wrap === true
  const storedHighlights = highlightSpec(node.attrs.highlightLines)
  const [draftHighlights, setDraftHighlights] = useState<string | null>(null)
  return (
    <NodeViewWrapper>
      {extension.options.authoring && editor.isEditable ? (
        <div contentEditable={false} className="flex flex-wrap items-center gap-3 text-sm">
          <label className="flex items-center gap-2">
            {t('editor.code_filename')}
            <input
              type="text"
              className="min-w-0 rounded border px-2 py-1"
              maxLength={120}
              value={filename}
              onChange={event => updateAttributes({ filename: codeFilename(event.target.value) })}
            />
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={wrap}
              onChange={event => updateAttributes({ wrap: event.target.checked })}
            />
            {t('editor.code_wrap_lines')}
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={node.attrs.showLineNumbers === true}
              onChange={event => updateAttributes({ showLineNumbers: event.target.checked })}
            />
            {t('editor.code_line_numbers')}
          </label>
          <label className="flex items-center gap-2">
            {t('editor.code_highlight_lines')}
            <input
              type="text"
              className="min-w-0 rounded border px-2 py-1"
              placeholder="2,4-6"
              maxLength={HIGHLIGHT_SPEC_LIMIT}
              value={draftHighlights ?? storedHighlights}
              onChange={event => setDraftHighlights(event.target.value)}
              onBlur={() => {
                const next = highlightSpec(draftHighlights ?? storedHighlights)
                if (next !== storedHighlights) updateAttributes({ highlightLines: next })
                setDraftHighlights(null)
              }}
              onKeyDown={event => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  event.currentTarget.blur()
                }
              }}
            />
          </label>
        </div>
      ) : filename && <div className="break-all font-mono text-sm">{filename}</div>}
      <pre data-code-wrap={wrap ? 'true' : undefined} style={{ whiteSpace: wrap ? 'pre-wrap' : 'pre', overflowX: 'auto' }}>
        <NodeViewContent<'code'>
          as="code"
          className={language ? `language-${language}` : undefined}
          style={{ whiteSpace: 'inherit' }}
        />
      </pre>
    </NodeViewWrapper>
  )
}

export const CodePresentation = CodeBlockLowlight.extend<CodeBlockLowlightOptions & { authoring: boolean }>({
  addOptions() {
    return { ...this.parent!(), authoring: false }
  },
  addAttributes() {
    return {
      ...this.parent?.(),
      filename: {
        default: '',
        parseHTML: element => codeFilename(element.getAttribute('data-code-filename')),
        renderHTML: attrs => {
          const filename = codeFilename(attrs.filename)
          return filename ? { 'data-code-filename': filename } : {}
        },
      },
      showLineNumbers: {
        default: false,
        parseHTML: element => element.getAttribute('data-code-line-numbers') === 'true',
        renderHTML: attrs => attrs.showLineNumbers === true ? { 'data-code-line-numbers': 'true' } : {},
      },
      highlightLines: {
        default: '',
        parseHTML: element => highlightSpec(element.getAttribute('data-code-highlight-lines')),
        renderHTML: attrs => {
          const spec = highlightSpec(attrs.highlightLines)
          return spec ? { 'data-code-highlight-lines': spec } : {}
        },
      },
      wrap: {
        default: false,
        parseHTML: element => element.getAttribute('data-code-wrap') === 'true',
        renderHTML: attrs => attrs.wrap === true ? { 'data-code-wrap': 'true' } : {},
      },
    }
  },
  addProseMirrorPlugins() {
    const name = this.name
    return [...(this.parent?.() ?? []), new Plugin({
      key: codeMarkerKey,
      state: {
        init: (_, state) => codeDecorations(state.doc, name),
        apply: (transaction, decorations) => transaction.docChanged
          ? codeDecorations(transaction.doc, name)
          : decorations,
      },
      props: {
        decorations: state => codeMarkerKey.getState(state),
      },
    })]
  },
  addNodeView() {
    return lhNodeView(CodePresentationView, { contentDOMElementTag: 'span' })
  },
}).configure({ lowlight })
