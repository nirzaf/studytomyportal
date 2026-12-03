'use client'

import { lazy, Suspense, useState } from 'react'
import { NodeViewWrapper, type NodeViewProps } from '@tiptap/react'
import { useTranslation } from 'react-i18next'

const RenderMath = lazy(() => {
  void import('katex/dist/katex.min.css')
  return import('react-katex').then((module) => ({ default: module.InlineMath }))
})

const MAX_LATEX = 1000

export default function InlineMathView({ node, editor, updateAttributes }: NodeViewProps) {
  const { t } = useTranslation()
  const latex = typeof node.attrs.latex === 'string' ? node.attrs.latex : ''
  const [draft, setDraft] = useState<string | null>(null)
  const formula = latex && latex.length <= MAX_LATEX
    ? <Suspense fallback={<code>{latex}</code>}><RenderMath math={latex} renderError={() => <code>{latex}</code>} /></Suspense>
    : <code>{latex || t('editor.inline_formula', 'Inline formula')}</code>

  const commit = () => {
    const next = draft?.trim()
    if (next && next !== latex) updateAttributes({ latex: next })
    setDraft(null)
  }

  return (
    <NodeViewWrapper as="span" className="inline-block align-baseline" contentEditable={false}>
      {!editor.isEditable ? formula : draft === null ? (
        <button type="button" aria-label={t('editor.inline_formula_edit', 'Edit inline formula')}
          className="rounded px-0.5 hover:bg-slate-100" onClick={() => setDraft(latex)}>
          {formula}
        </button>
      ) : (
        <input
          autoFocus
          aria-label={t('editor.inline_formula_latex', 'Inline formula LaTeX')}
          className="w-40 rounded border border-slate-300 px-1 font-mono text-sm"
          maxLength={MAX_LATEX}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === 'Escape') {
              event.preventDefault()
              event.stopPropagation()
              if (event.key === 'Enter') commit()
              else setDraft(null)
            }
          }}
        />
      )}
    </NodeViewWrapper>
  )
}
