'use client'

import { NodeViewWrapper, type ReactNodeViewProps } from '@tiptap/react'
import { useState, type ChangeEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useLessonImageMedia } from '../Gallery/useLessonImageMedia'
import { comparisonSide, comparisonStart, type ComparisonSide } from './compareData'
import './image-comparison.css'

const SIDES = ['before', 'after'] as const
type Side = typeof SIDES[number]

export default function ComparisonView({ editor, extension, node, getPos, updateAttributes }: ReactNodeViewProps) {
  const { t } = useTranslation()
  const { imageUrl, uploadImage, canUpload } = useLessonImageMedia(extension.options)
  const [pending, setPending] = useState<Side | null>(null)
  const [failed, setFailed] = useState<Side | null>(null)
  const [preview, setPreview] = useState<number | null>(null)
  const authoring = extension.options.authoring && editor.isEditable
  const position = preview ?? comparisonStart(node.attrs.start)
  const vertical = node.attrs.orientation === 'vertical'
  const before = comparisonSide(node.attrs.before)
  const after = comparisonSide(node.attrs.after)
  const beforeUrl = imageUrl(before.blockObject)
  const afterUrl = imageUrl(after.blockObject)

  const updateSide = (key: Side, patch: Partial<ComparisonSide>) => {
    const at = getPos()
    if (typeof at !== 'number') return
    const current = editor.state.doc.nodeAt(at)
    if (current?.type.name !== 'imageCompare') return
    const attrs = { ...current.attrs, [key]: { ...comparisonSide(current.attrs[key]), ...patch } }
    editor.view.dispatch(editor.state.tr.setNodeMarkup(at, undefined, attrs))
  }

  async function upload(event: ChangeEvent<HTMLInputElement>, key: Side) {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!file || !canUpload) return
    setPending(key)
    setFailed(null)
    try {
      const image = await uploadImage(file)
      updateSide(key, { blockObject: image.blockObject })
    } catch {
      setFailed(key)
    } finally {
      setPending(null)
    }
  }

  const labels = {
    before: before.label || t('editor.image_compare.before', 'Before'),
    after: after.label || t('editor.image_compare.after', 'After'),
  }
  const alt = { before: before.alt || labels.before, after: after.alt || labels.after }

  return <NodeViewWrapper as="figure" contentEditable={false} className="lesson-image-comparison my-4">
    {authoring ? (
      <>
        <div className="grid gap-3 sm:grid-cols-2">
          {SIDES.map((key) => {
            const side = key === 'before' ? before : after
            const src = key === 'before' ? beforeUrl : afterUrl
            return <fieldset key={key} className="min-w-0 rounded border border-slate-200 p-3">
              <legend className="px-1 text-sm font-semibold">
                {key === 'before' ? t('editor.image_compare.before', 'Before') : t('editor.image_compare.after', 'After')}
              </legend>
              {src && <img className="mb-3 max-h-48 max-w-full rounded object-contain" src={src} alt={alt[key]} />}
              <div className="grid gap-2 text-sm">
                <label>
                  {t('editor.image_compare.upload', 'Upload image')}
                  <input className="block w-full" type="file" accept="image/jpeg,image/png,image/gif,image/webp"
                    disabled={!canUpload || pending !== null} onChange={(event) => upload(event, key)} />
                </label>
                {pending === key && <span role="status">{t('editor.lesson_gallery.uploading', 'Uploading images…')}</span>}
                {failed === key && <span role="alert">{t('editor.lesson_gallery.failed', 'An image could not be uploaded. Try again.')}</span>}
                <label>{t('editor.image_compare.label', 'Image label')}
                  <input className="block w-full rounded border px-2 py-1" value={side.label} maxLength={120}
                    onChange={(event) => updateSide(key, { label: event.target.value })} />
                </label>
                <label>{t('editor.lesson_gallery.alt', 'Alternative text')}
                  <input className="block w-full rounded border px-2 py-1" value={side.alt} maxLength={500}
                    onChange={(event) => updateSide(key, { alt: event.target.value })} />
                </label>
              </div>
            </fieldset>
          })}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
          <label>{t('editor.image_compare.orientation', 'Reveal direction')}{' '}
            <select value={vertical ? 'vertical' : 'horizontal'} onChange={(event) => updateAttributes({ orientation: event.target.value })}>
              <option value="horizontal">{t('editor.image_compare.horizontal', 'Across')}</option>
              <option value="vertical">{t('editor.image_compare.vertical', 'Down')}</option>
            </select>
          </label>
          <label className="inline-flex items-center gap-2">{t('editor.image_compare.start', 'Starting reveal')}
            <input type="range" min={0} max={100} value={comparisonStart(node.attrs.start)}
              onChange={(event) => updateAttributes({ start: Number(event.target.value) })} />
          </label>
        </div>
      </>
    ) : beforeUrl && afterUrl ? (
      <>
        <div className="relative isolate aspect-video overflow-hidden rounded bg-slate-100">
          <img src={afterUrl} alt={alt.after} loading="lazy" className="absolute inset-0 h-full w-full object-contain" />
          <img src={beforeUrl} alt={alt.before} loading="lazy" className="absolute inset-0 h-full w-full bg-slate-100 object-contain"
            style={{ clipPath: vertical ? `inset(0 0 ${100 - position}% 0)` : `inset(0 ${100 - position}% 0 0)` }} />
          <span aria-hidden className={`pointer-events-none absolute bg-white shadow-md ${vertical ? 'inset-x-0 h-0.5' : 'inset-y-0 w-0.5'}`}
            style={vertical ? { top: `${position}%` } : { left: `${position}%` }} />
        </div>
        <label className="lesson-image-comparison-slider mt-2 grid gap-1 text-sm">
          {t('editor.image_compare.reveal', 'Reveal before image')}
          <input type="range" min={0} max={100} value={position} className="w-full"
            aria-valuetext={t('editor.image_compare.reveal_value', '{{percent}}% before image', { percent: position })}
            onChange={(event) => setPreview(Number(event.target.value))} />
        </label>
        <figcaption className="mt-1 flex justify-between gap-2 text-sm font-medium"><span>{labels.before}</span><span>{labels.after}</span></figcaption>
        <div className="lesson-image-comparison-print hidden">
          <figure><img src={beforeUrl} alt={alt.before} /><figcaption>{labels.before}</figcaption></figure>
          <figure><img src={afterUrl} alt={alt.after} /><figcaption>{labels.after}</figcaption></figure>
        </div>
      </>
    ) : (
      <div className="grid gap-3 sm:grid-cols-2">
        {SIDES.map((key) => {
          const url = key === 'before' ? beforeUrl : afterUrl
          return <figure key={key}>
            {url && <img src={url} alt={alt[key]} loading="lazy" className="w-full rounded" />}
            <figcaption>{labels[key]}{!url && ` · ${t('editor.image_compare.unavailable', 'Image unavailable')}`}</figcaption>
          </figure>
        })}
      </div>
    )}
  </NodeViewWrapper>
}
