'use client'

import { useEffect, useEffectEvent, useRef, useState } from 'react'
import type { PDFDocumentLoadingTask, PDFDocumentProxy, RenderTask } from 'pdfjs-dist'
import { Button } from '@components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@components/ui/dialog'
import { RequestBodyWithAuthHeader, secureFetch } from '@services/utils/ts/requests'

export type SyllabusPdf = { title: string; endpoint: string; page: number }

export default function SyllabusPdfDialog({ source, token, onClose, onAccessLost }: {
  source: SyllabusPdf | null; token: string; onClose: () => void; onAccessLost: () => void
}) {
  return <Dialog open={source !== null} onOpenChange={open => { if (!open) onClose() }}>
    {source && <DialogContent className="flex max-h-[90dvh] max-w-4xl flex-col gap-3 overflow-hidden sm:max-w-4xl">
      <DialogTitle className="pe-8">{source.title}</DialogTitle>
      <DialogDescription>Approved PDF · cited page {source.page}</DialogDescription>
      <PdfPreview key={`${source.endpoint}:${source.page}`} source={source} token={token} onAccessLost={onAccessLost} />
    </DialogContent>}
  </Dialog>
}

function PdfPreview({ source, token, onAccessLost }: {
  source: SyllabusPdf; token: string; onAccessLost: () => void
}) {
  const [attempt, setAttempt] = useState(0)
  const [page, setPage] = useState(source.page)
  const [loaded, setLoaded] = useState<{ doc: PDFDocumentProxy; url: string; attempt: number; token: string }>()
  const [failed, setFailed] = useState<{ attempt: number; token: string }>()
  const lostAccess = useEffectEvent(onAccessLost)
  const { endpoint } = source

  useEffect(() => {
    const controller = new AbortController()
    let task: PDFDocumentLoadingTask | undefined
    let url: string | undefined
    async function load() {
      try {
        const response = await secureFetch(endpoint, {
          ...RequestBodyWithAuthHeader('GET', null, null, token),
          cache: 'no-store', redirect: 'error', signal: controller.signal,
        })
        if (controller.signal.aborted) return
        if ([401, 403, 404, 409].includes(response.status)) return lostAccess()
        if (!response.ok || response.headers.get('content-type')?.split(';')[0] !== 'application/pdf') {
          throw new Error('PDF unavailable')
        }
        const bytes = await response.blob()
        const pdfjs = await import('pdfjs-dist')
        if (controller.signal.aborted) return
        pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).href
        url = URL.createObjectURL(bytes)
        task = pdfjs.getDocument({ url, enableXfa: false })
        const doc = await task.promise
        if (!controller.signal.aborted) setLoaded({ doc, url, attempt, token })
      } catch {
        if (!controller.signal.aborted) setFailed({ attempt, token })
      }
    }
    void load()
    return () => {
      controller.abort()
      void task?.destroy().catch(() => {})
      if (url) URL.revokeObjectURL(url)
    }
  }, [endpoint, token, attempt])

  useEffect(() => {
    function recheckWhenVisible() {
      if (document.visibilityState === 'visible') setAttempt(value => value + 1)
    }
    function recheckOnRestore(event: PageTransitionEvent) {
      if (event.persisted) recheckWhenVisible()
    }

    document.addEventListener('visibilitychange', recheckWhenVisible)
    window.addEventListener('pageshow', recheckOnRestore)
    return () => {
      document.removeEventListener('visibilitychange', recheckWhenVisible)
      window.removeEventListener('pageshow', recheckOnRestore)
    }
  }, [])

  if (failed?.attempt === attempt && failed.token === token) return <div className="space-y-2">
    <p role="alert">The PDF could not be opened.</p>
    <Button type="button" variant="outline" onClick={() => setAttempt(value => value + 1)}>Retry PDF</Button>
  </div>
  if (!loaded || loaded.attempt !== attempt || loaded.token !== token) return <p role="status">Opening approved PDF…</p>
  const { doc, url } = loaded
  if (page < 1 || page > doc.numPages) return <p role="alert">The cited page is unavailable in this PDF.</p>
  return <>
    <div className="flex flex-wrap items-center gap-2">
      <Button type="button" variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous page</Button>
      <span className="text-sm text-slate-700" aria-live="polite">Page {page} of {doc.numPages}</span>
      <Button type="button" variant="outline" size="sm" disabled={page >= doc.numPages} onClick={() => setPage(page + 1)}>Next page</Button>
      <a className="text-sm text-blue-800 underline" href={`${url}#page=${page}`} target="_blank" rel="noopener noreferrer">Open in browser</a>
    </div>
    <div className="min-h-0 overflow-auto rounded-lg bg-slate-100 p-2">
      <PdfCanvas key={`${attempt}:${page}`} doc={doc} page={page} />
    </div>
  </>
}

function PdfCanvas({ doc, page }: { doc: PDFDocumentProxy; page: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [state, setState] = useState<'loading' | 'rendered' | 'failed'>('loading')
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    let cancelled = false
    let render: RenderTask | undefined
    async function draw(target: HTMLCanvasElement) {
      try {
        const pdfPage = await doc.getPage(page)
        if (cancelled) return
        const natural = pdfPage.getViewport({ scale: 1 })
        const viewport = pdfPage.getViewport({ scale: Math.min(1200 / natural.width, 1600 / natural.height, 2) })
        target.width = Math.ceil(viewport.width)
        target.height = Math.ceil(viewport.height)
        render = pdfPage.render({ canvas: target, viewport })
        await render.promise
        if (!cancelled) setState('rendered')
      } catch {
        if (!cancelled) setState('failed')
      }
    }
    void draw(canvas)
    return () => { cancelled = true; render?.cancel() }
  }, [doc, page])
  return <>
    {state === 'loading' && <p role="status">Rendering page {page}…</p>}
    {state === 'failed' && <p role="alert">This page could not be rendered. You can open the PDF in your browser.</p>}
    <canvas ref={canvasRef} hidden={state !== 'rendered'} role="img" aria-label={`Rendered PDF page ${page}`}
      className="mx-auto h-auto max-w-full bg-white" />
  </>
}
