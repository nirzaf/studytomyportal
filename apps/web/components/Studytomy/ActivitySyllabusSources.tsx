'use client'

import { useEffect, useId, useState } from 'react'
import { BookOpenText, ExternalLink } from 'lucide-react'
import { useLHSession } from '@components/Contexts/LHSessionContext'
import { useOrg } from '@components/Contexts/OrgContext'
import { Button } from '@components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@components/ui/dialog'
import { getAPIUrl } from '@services/config/config'
import { RequestBodyWithAuthHeader, secureFetch } from '@services/utils/ts/requests'
import SyllabusFigurePreview from './SyllabusFigurePreview'
import SyllabusPdfDialog from './SyllabusPdfDialog'
import type { SyllabusPdf } from './SyllabusPdfDialog'

type Source = {
  mapping_uuid: string
  source_uuid: string
  version_uuid: string
  title: string
  publisher: string
  source_type: string
  syllabus_edition: string
  page_start: number
  page_end: number
  evidence_kind: 'official' | 'supplementary'
  evidence_quote: string
  curriculum_label: string
  pdf_url: string | null
  cited_page_image?: { page: number; figure_id: string; curriculum_uuid: string } | null
}

type EvidenceProps = { orgUuid: string; activityUuid: string; token: string; version?: number }

export default function ActivitySyllabusSources({ activityUuid }: { activityUuid: string }) {
  const session = useLHSession() as any
  const org = useOrg() as any
  const token = session?.data?.tokens?.access_token as string | undefined
  const orgUuid = org?.org_uuid as string | undefined
  if (!orgUuid || !token) return null
  return <ActivitySyllabusEvidence orgUuid={orgUuid} activityUuid={activityUuid} token={token} />
}

export function EditorSyllabusSources({ orgUuid, activityUuid, token, version }: EvidenceProps & { version: number }) {
  const [open, setOpen] = useState(false)
  return <Dialog open={open} onOpenChange={setOpen}>
    <DialogTrigger asChild><Button type="button" variant="outline" size="sm">Syllabus evidence</Button></DialogTrigger>
    <DialogContent className="max-h-[80vh] overflow-y-auto">
      <DialogTitle>Syllabus evidence</DialogTitle>
      <DialogDescription>Review approved source pages linked to the saved lesson version through the curriculum map.</DialogDescription>
      {open && <ActivitySyllabusEvidence orgUuid={orgUuid} activityUuid={activityUuid} token={token} version={version} />}
    </DialogContent>
  </Dialog>
}

function ActivitySyllabusEvidence({ orgUuid, activityUuid, token, version }: EvidenceProps) {
  const headingId = useId()
  const [attempt, setAttempt] = useState(0)
  const [load, setLoad] = useState<{ endpoint: string; token: string; attempt: number; result: Source[] | 'stale' | 'unavailable' }>()
  const [message, setMessage] = useState('')
  const [pdf, setPdf] = useState<(SyllabusPdf & { lessonEndpoint: string }) | null>(null)
  const orgPath = `${getAPIUrl()}studytomy/orgs/${encodeURIComponent(orgUuid)}`
  const endpoint = `${orgPath}/course-activities/${encodeURIComponent(activityUuid)}/syllabus-sources`
    + (version === undefined ? '' : `?activity_version=${version}`)
  const result = load?.endpoint === endpoint && load.token === token && load.attempt === attempt ? load.result : undefined
  const sources = Array.isArray(result) ? result : []

  useEffect(() => {
    const controller = new AbortController()
    function setResult(result: Source[] | 'stale' | 'unavailable') {
      if (!controller.signal.aborted) setLoad({ endpoint, token, attempt, result })
    }
    secureFetch(endpoint, {
      ...RequestBodyWithAuthHeader('GET', null, null, token),
      cache: 'no-store', redirect: 'error', signal: controller.signal,
    }).then(async (response) => {
      if (response.status === 409) return setResult('stale')
      if (!response.ok) return setResult('unavailable')
      const body: unknown = await response.json()
      setResult(Array.isArray(body) ? body : 'unavailable')
    }).catch(() => setResult('unavailable'))
    return () => controller.abort()
  }, [endpoint, token, attempt])

  if (sources.length === 0 && !message) {
    if (version === undefined) return null
    if (result === 'stale') return <p role="alert">The lesson has changed. Reload the editor to see the current evidence.</p>
    if (result === 'unavailable') return <div className="space-y-2">
      <p role="alert">Syllabus evidence is temporarily unavailable.</p>
      <Button type="button" variant="outline" size="sm" onClick={() => setAttempt(value => value + 1)}>Retry evidence</Button>
    </div>
    return <p role="status">{result ? 'No approved syllabus evidence is linked to this saved lesson.' : 'Loading syllabus evidence…'}</p>
  }

  return <aside className="mt-5 rounded-xl border border-blue-100 bg-blue-50/60 p-4" aria-labelledby={headingId}>
    <div className="flex items-start gap-3">
      <BookOpenText size={19} className="mt-0.5 shrink-0 text-blue-800" aria-hidden />
      <div className="min-w-0 flex-1">
        <h2 id={headingId} className="font-semibold text-slate-900">Syllabus sources linked to this lesson</h2>
        <p className="mt-1 text-xs leading-5 text-slate-600">These page references are linked through the reviewed curriculum map.</p>
        {message && <p role="status" className="mt-3 text-sm text-rose-800">{message}</p>}
        {sources.length > 0 && <ul className="mt-3 space-y-3">
          {sources.map((source) => <li key={source.mapping_uuid} className="rounded-lg border border-blue-100 bg-white p-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <h3 className="font-medium text-slate-900">{source.title}</h3>
                <p className="mt-1 text-xs text-slate-600">{source.evidence_kind === 'official' ? 'Official syllabus evidence' : 'Supplementary evidence'} · {source.publisher} · {source.syllabus_edition} · PDF page {source.page_start}{source.page_end > source.page_start ? `–${source.page_end}` : ''}</p>
                <p className="mt-1 text-xs text-slate-500">{source.curriculum_label}</p>
                <blockquote className="mt-2 border-s-2 border-blue-200 ps-3 text-sm leading-6 text-slate-700">{source.evidence_quote}</blockquote>
              </div>
              {source.pdf_url && <Button type="button" variant="outline" size="sm" onClick={() => {
                setMessage('')
                setPdf({ title: source.title, page: source.page_start, lessonEndpoint: endpoint,
                  endpoint: `${orgPath}/syllabus-sources/${encodeURIComponent(source.version_uuid)}/pdf` })
              }}>
                <ExternalLink size={14} aria-hidden /> Open PDF · p. {source.page_start}
              </Button>}
            </div>
            {source.cited_page_image && <SyllabusFigurePreview
              endpoint={`${orgPath}/syllabus-sources/${encodeURIComponent(source.version_uuid)}/figures/${encodeURIComponent(source.cited_page_image.figure_id)}?curriculum_uuid=${encodeURIComponent(source.cited_page_image.curriculum_uuid)}`}
              token={token} label={`Inspect cited PDF page ${source.cited_page_image.page}`}
              alt={`Original rendering of PDF page ${source.cited_page_image.page}`} />}
          </li>)}
        </ul>}
        <SyllabusPdfDialog source={pdf?.lessonEndpoint === endpoint ? pdf : null} token={token} onClose={() => setPdf(null)} onAccessLost={() => {
          setPdf(null)
          setMessage('This approved source is no longer available.')
          setAttempt(value => value + 1)
        }} />
      </div>
    </div>
  </aside>
}
