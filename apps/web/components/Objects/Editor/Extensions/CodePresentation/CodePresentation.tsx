'use client'

import CodeBlockLowlight, { type CodeBlockLowlightOptions } from '@tiptap/extension-code-block-lowlight'
import { NodeViewContent, NodeViewWrapper, type NodeViewProps } from '@tiptap/react'
import { useTranslation } from 'react-i18next'
import { lhNodeView } from '@components/Objects/Editor/core/nodeView'
import { lowlight } from '../../editorLowlight'

export function codeFilename(value: unknown): string {
  return typeof value === 'string' ? value.replace(/\p{Cc}/gu, '').slice(0, 120) : ''
}

function CodePresentationView({ node, editor, extension, updateAttributes }: NodeViewProps) {
  const { t } = useTranslation()
  const filename = codeFilename(node.attrs.filename)
  const language = typeof node.attrs.language === 'string' ? node.attrs.language : null
  const wrap = node.attrs.wrap === true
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
      wrap: {
        default: false,
        parseHTML: element => element.getAttribute('data-code-wrap') === 'true',
        renderHTML: attrs => attrs.wrap === true ? { 'data-code-wrap': 'true' } : {},
      },
    }
  },
  addNodeView() {
    return lhNodeView(CodePresentationView, { contentDOMElementTag: 'span' })
  },
}).configure({ lowlight })
