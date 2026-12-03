'use client'

import { lazy, Suspense, useState } from 'react'
import { NodeViewWrapper, type NodeViewProps } from '@tiptap/react'
import { useTranslation } from 'react-i18next'
import { chartFromTsv, chartToTsv, DEFAULT_CHART, readChart, validChartLabel } from './chartData'

const ChartPlot = lazy(() => import('./ChartPlot'))

export default function ChartView({ node, editor, updateAttributes }: NodeViewProps) {
  const { t } = useTranslation()
  const chart = readChart(node.attrs)
  const [draft, setDraft] = useState<{ title: string; type: 'column' | 'line'; tsv: string } | null>(null)
  const [invalid, setInvalid] = useState(false)

  function edit() {
    const initial = chart ?? DEFAULT_CHART
    setDraft({ title: initial.title, type: initial.type, tsv: chartToTsv(initial.data) })
    setInvalid(false)
  }

  function apply() {
    if (!draft) return
    const data = chartFromTsv(draft.tsv)
    if (!data || !validChartLabel(draft.title, 160)) {
      setInvalid(true)
      return
    }
    updateAttributes({ data, title: draft.title.trim(), type: draft.type })
    setDraft(null)
  }

  return (
    <NodeViewWrapper contentEditable={false} className="my-4 rounded-xl border border-slate-200 bg-white p-4 text-slate-900">
      {chart ? (
        <figure>
          <figcaption className="mb-2 text-sm font-semibold">{chart.title}</figcaption>
          <Suspense fallback={null}><ChartPlot chart={chart} /></Suspense>
          <details className="mt-2 text-sm">
            <summary className="cursor-pointer">{t('editor.chart_data_table', 'View chart data')}</summary>
            <div className="overflow-x-auto">
              <table className="mt-2 w-full text-start">
                <caption className="sr-only">{chart.title}</caption>
                <thead><tr>
                  <th scope="col">{t('editor.chart_category', 'Category')}</th>
                  {chart.data.series.map(({ name }) => <th key={name} scope="col">{name}</th>)}
                </tr></thead>
                <tbody>{chart.data.labels.map((label, index) => (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    {chart.data.series.map(({ name, values }) => <td key={name}>{values[index]}</td>)}
                  </tr>
                ))}</tbody>
              </table>
            </div>
          </details>
        </figure>
      ) : (
        <p role="status" className="text-sm">{t('editor.chart_invalid_data', 'Chart data is unavailable.')}</p>
      )}
      {editor.isEditable && (draft ? (
        <div className="mt-3 space-y-2">
          <label className="block text-sm">{t('editor.chart_title', 'Chart title')}
            <input maxLength={160} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              className="ms-2 rounded border border-slate-300 px-2 py-1" />
          </label>
          <label className="block text-sm">{t('editor.chart_type', 'Chart type')}
            <select value={draft.type} onChange={(e) => setDraft({ ...draft, type: e.target.value === 'line' ? 'line' : 'column' })}
              className="ms-2 rounded border border-slate-300 px-2 py-1">
              <option value="column">{t('editor.chart_column', 'Column')}</option>
              <option value="line">{t('editor.chart_line', 'Line')}</option>
            </select>
          </label>
          <label className="block text-sm">
            {t('editor.chart_paste_data', 'Paste tab-separated data. Start with a header and put category labels in the first column.')}
            <textarea rows={6} maxLength={16_000} value={draft.tsv}
              onChange={(e) => setDraft({ ...draft, tsv: e.target.value })}
              className="mt-1 block w-full rounded border border-slate-300 p-2 font-mono text-sm" />
          </label>
          {invalid && <p role="alert" className="text-sm text-red-700">
            {t('editor.chart_fix_data', 'Enter a title, 1–30 distinct labels, and 1–4 named series with one number per label.')}
          </p>}
          <div className="flex gap-2 text-sm">
            <button type="button" onClick={apply} className="rounded bg-slate-900 px-3 py-1 text-white">{t('common.apply', 'Apply')}</button>
            <button type="button" onClick={() => setDraft(null)} className="rounded border border-slate-300 px-3 py-1">{t('common.cancel', 'Cancel')}</button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={edit} className="mt-3 rounded border border-slate-300 px-3 py-1 text-sm">
          {t('editor.chart_edit_data', 'Edit chart data')}
        </button>
      ))}
    </NodeViewWrapper>
  )
}
