'use client'

import { useEffect, useMemo, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { BookCopy, FileCheck2, FileSearch, Plus, RefreshCw, ShieldCheck, UploadCloud } from 'lucide-react'
import { useLHSession } from '@components/Contexts/LHSessionContext'
import { useOrg } from '@components/Contexts/OrgContext'
import { Button } from '@components/ui/button'
import { Input } from '@components/ui/input'
import { Textarea } from '@components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@components/ui/select'
import { getAPIUrl } from '@services/config/config'
import { RequestBodyWithAuthHeader, secureFetch } from '@services/utils/ts/requests'
import SyllabusFigurePreview from './SyllabusFigurePreview'
import SyllabusPackageStaging, { PackageReviewRequirements, type ReviewBlockers } from './SyllabusPackageStaging'

export type SourceVersion = {
  source_uuid: string
  version_uuid: string
  title: string
  version_number: number
  jurisdiction: string
  grade: string
  subject: string
  language: string
  syllabus_edition: string
  effective_cohort: string
  publisher: string
  source_type: string
  source_revision: string
  rights_status: string
  rights_reference: string
  original_filename: string
  content_sha256: string
  page_count: number
  ingestion_status: string
  ingestion_error_code: string | null
  ingestion_error_message: string | null
  ingestion_attempts: number
  review_status: string
  uploaded_by_user_id: number
  reviewed_by_user_id: number | null
  review_evidence: string | null
  approved_at: string | null
  revoked_by_user_id: number | null
  revocation_evidence: string | null
  revoked_at: string | null
  package_fingerprint?: string
  package_review_ready?: boolean
  package_review_blockers?: ReviewBlockers
  package_has_newer_revision?: boolean
  source_uses_packages?: boolean
  duplicate?: boolean
}
type Curriculum = { uuid: string; curriculum_key: string; revision: number; subject: string; level: string; language: string; jurisdiction: string | null; status: string }
type Concept = { uuid: string; code: string; title: string; objective: string }
type Mapping = { mapping_uuid: string; version_uuid: string; source_title: string; source_type: string; source_publisher: string; source_edition: string; curriculum_uuid: string; curriculum_key: string; curriculum_revision: number; curriculum_subject: string; curriculum_level: string; curriculum_jurisdiction: string | null; concept_uuid: string; concept_code: string; concept_title: string; page_start: number; page_end: number; evidence_kind: string; evidence_quote: string; status: string; created_by_user_id: number; reviewed_by_user_id: number | null; review_evidence: string | null; approved_at: string | null; revoked_by_user_id: number | null; revocation_evidence: string | null; revoked_at: string | null }
type Page = { page: number; text: string; printed_page?: string; status?: string; figure_ids?: string[]; original_figure_id?: string }
type SourceFilter = 'all' | 'pending' | 'flagged'
type ReviewPage = Page & {
  original_figure_id: string
  disposition_reason?: string
  issues: { code: string; status: string; detail: string }[]
}
type PackageReview = {
  version_uuid: string
  package_fingerprint: string
  total_pages: number
  pages_needing_review: number
  unresolved_issues: number
  pages: ReviewPage[]
  next_offset: number | null
}
type LibraryAccess = { can_view: boolean; can_author: boolean; can_review: boolean }
type CandidateEvidence = { id: string; quote: string }
type MappingCandidate = {
  id: string
  first_page: number
  last_page: number
  concept_identifier: string
  objective: string
  evidence_quote: string
  status: string
  mapping_evidence: { page: number; quote: string } | null
}
type PackageMappingCandidates = {
  version_uuid: string
  package_fingerprint: string
  candidates: MappingCandidate[]
  next_offset: number | null
}

const statusStyle: Record<string, string> = {
  approved: 'bg-teal-50 text-teal-800',
  pending_review: 'bg-amber-50 text-amber-800',
  rejected: 'bg-rose-50 text-rose-800',
  revoked: 'bg-slate-100 text-slate-600',
  superseded: 'bg-slate-100 text-slate-600',
  ready: 'bg-teal-50 text-teal-800',
  failed: 'bg-rose-50 text-rose-800',
}

const emptyMetadata = {
  title: '', jurisdiction: 'Sri Lanka', grade: '', subject: '', language: 'en',
  syllabus_edition: '', effective_cohort: '', publisher: '', source_type: 'syllabus',
  source_revision: '1', rights_status: 'unverified', rights_reference: '', source_uuid: '',
}

export default function SyllabusLibraryManager() {
  const session = useLHSession() as any
  const org = useOrg() as any
  const token = session?.data?.tokens?.access_token as string | undefined
  const orgUuid = org?.org_uuid as string | undefined
  const currentUserId = Number(session?.data?.user?.id)
  const base = useMemo(() => orgUuid ? `${getAPIUrl()}studytomy/orgs/${encodeURIComponent(orgUuid)}` : '', [orgUuid])
  const [versions, setVersions] = useState<SourceVersion[]>([])
  const [curricula, setCurricula] = useState<Curriculum[]>([])
  const [conceptsState, setConceptsState] = useState<{ curriculumUuid: string; values: Concept[] }>({ curriculumUuid: '', values: [] })
  const [mappings, setMappings] = useState<Mapping[]>([])
  const [access, setAccess] = useState<LibraryAccess | null>(null)
  const [metadata, setMetadata] = useState(emptyMetadata)
  const [curriculumUuid, setCurriculumUuid] = useState('')
  const [conceptUuid, setConceptUuid] = useState('')
  const [versionUuid, setVersionUuid] = useState('')
  const [mappingSource, setMappingSource] = useState<{ scope: string; version: SourceVersion }>()
  const mappingScope = JSON.stringify([base, currentUserId])
  const [evidenceKind, setEvidenceKind] = useState('official')
  const [pageStart, setPageStart] = useState('1')
  const [pageEnd, setPageEnd] = useState('1')
  const [evidenceQuote, setEvidenceQuote] = useState('')
  const [candidateOrigin, setCandidateOrigin] = useState<(CandidateEvidence & { versionUuid: string; page: number }) | null>(null)
  const [refresh, setRefresh] = useState(0)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('Loading source library…')
  const [versionOffset, setVersionOffset] = useState(0)
  const [versionNextOffset, setVersionNextOffset] = useState<number | null>(null)
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>('all')
  const [sourceSearchInput, setSourceSearchInput] = useState('')
  const [sourceSearch, setSourceSearch] = useState('')
  const filteredSources = sourceFilter !== 'all' || sourceSearch !== ''
  const [mappingOffset, setMappingOffset] = useState(0)
  const [mappingNextOffset, setMappingNextOffset] = useState<number | null>(null)
  const concepts = conceptsState.curriculumUuid === curriculumUuid ? conceptsState.values : []
  const selectedCandidate = candidateOrigin && versionUuid === candidateOrigin.versionUuid
    && Number(pageStart) === candidateOrigin.page && Number(pageEnd) === candidateOrigin.page
    && evidenceQuote.trim() === candidateOrigin.quote ? candidateOrigin : null

  useEffect(() => {
    if (!base || !token) return
    const controller = new AbortController()
    queueMicrotask(() => {
      if (!controller.signal.aborted) {
        setAccess(null)
        setMessage('Loading source library…')
      }
    })
    secureFetch(`${base}/syllabus-library/access`, {
      ...RequestBodyWithAuthHeader('GET', null, null, token), cache: 'no-store', redirect: 'error', signal: controller.signal,
    }).then(async (accessResponse) => {
      if (!accessResponse.ok) throw new Error('This account cannot access the educator source library.')
      const accessBody = await accessResponse.json() as LibraryAccess
      if (controller.signal.aborted) return
      setAccess(accessBody)
      if (!accessBody.can_view) {
        setVersions([])
        setMappings([])
        setMessage('You are not assigned to view this organization’s syllabus library.')
        return
      }
      return Promise.all([
        secureFetch(`${base}/syllabus-sources?limit=100&offset=${versionOffset}`, { ...RequestBodyWithAuthHeader('GET', null, null, token), cache: 'no-store', redirect: 'error', signal: controller.signal }),
        secureFetch(`${base}/explore/curricula`, { ...RequestBodyWithAuthHeader('GET', null, null, token), cache: 'no-store', redirect: 'error', signal: controller.signal }),
        secureFetch(`${base}/syllabus-mappings?limit=100&offset=${mappingOffset}`, { ...RequestBodyWithAuthHeader('GET', null, null, token), cache: 'no-store', redirect: 'error', signal: controller.signal }),
      ])
    }).then(async (responses) => {
      if (!responses || controller.signal.aborted) return
      const [sourceResponse, curriculumResponse, mappingResponse] = responses
      if (!sourceResponse.ok || !curriculumResponse.ok || !mappingResponse.ok) throw new Error('This account cannot access the educator source library.')
      const [sourceBody, curriculumBody, incomingMappings] = await Promise.all([sourceResponse.json(), curriculumResponse.json(), mappingResponse.json()])
      if (controller.signal.aborted) return
      const incomingVersions: SourceVersion[] = sourceBody.sources || []
      setVersions((current) => versionOffset === 0
        ? incomingVersions
        : [...new Map([...current, ...incomingVersions].map((version) => [version.version_uuid, version])).values()])
      setVersionNextOffset(sourceBody.next_offset ?? null)
      setCurricula(curriculumBody || [])
      const mappingPage: Mapping[] = incomingMappings || []
      setMappings((current) => mappingOffset === 0
        ? mappingPage
        : [...new Map([...current, ...mappingPage].map((mapping) => [mapping.mapping_uuid, mapping])).values()])
      const nextMappingOffset = mappingResponse.headers.get('X-Next-Offset')
      setMappingNextOffset(nextMappingOffset === null ? null : Number(nextMappingOffset))
      setMessage('')
    }).catch((error) => {
      if (!controller.signal.aborted) setMessage(error instanceof Error ? error.message : 'The source library is unavailable.')
    })
    return () => controller.abort()
  }, [base, token, refresh, versionOffset, mappingOffset])

  useEffect(() => {
    if (!base || !token || !curriculumUuid) return
    const controller = new AbortController()
    secureFetch(`${base}/syllabus-curricula/${encodeURIComponent(curriculumUuid)}/concepts`, {
      ...RequestBodyWithAuthHeader('GET', null, null, token), cache: 'no-store', redirect: 'error', signal: controller.signal,
    }).then(async (response) => {
      if (!response.ok) throw new Error('Published concepts could not be loaded.')
      const values = await response.json()
      if (!controller.signal.aborted) {
        setConceptsState({ curriculumUuid, values })
        setConceptUuid(values[0]?.uuid || '')
      }
    }).catch(() => { if (!controller.signal.aborted) setConceptsState({ curriculumUuid, values: [] }) })
    return () => controller.abort()
  }, [base, token, curriculumUuid])

  function update<K extends keyof typeof emptyMetadata>(key: K, value: string) {
    setMetadata((current) => ({ ...current, [key]: value }))
  }

  function refreshLibrary() {
    setVersionOffset(0)
    setMappingOffset(0)
    setRefresh((value) => value + 1)
  }

  async function callJson(path: string, method: string, payload?: unknown) {
    if (!token) throw new Error('Sign in to continue.')
    const response = await secureFetch(`${base}${path}`, {
      ...RequestBodyWithAuthHeader(method, payload ?? null, null, token),
      cache: 'no-store', redirect: 'error',
    })
    const body = await response.json().catch(() => null)
    if (!response.ok) throw new Error(typeof body?.detail === 'string' ? body.detail : 'The requested change could not be saved.')
    return body
  }

  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!token || busy) return
    const form = event.currentTarget
    const file = (new FormData(form).get('file')) as File | null
    if (!file) return
    setBusy(true)
    setMessage('Validating PDF and building its page index…')
    try {
      const data = new FormData()
      data.append('file', file)
      data.append('metadata', JSON.stringify({
        ...metadata,
        source_uuid: metadata.source_uuid || null,
      }))
      const response = await secureFetch(`${base}/syllabus-sources`, {
        method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: data,
        cache: 'no-store', redirect: 'error',
      })
      const body = await response.json().catch(() => null)
      if (!response.ok) throw new Error(typeof body?.detail === 'string' ? body.detail : 'The PDF could not be uploaded.')
      form.reset()
      setMessage(body.duplicate
        ? `This PDF is already in the library as version ${body.version_number}; no duplicate was created.`
        : body.ingestion_status === 'ready'
          ? 'PDF saved and indexed. It remains unavailable to students until independent review and approval.'
          : body.ingestion_error_message || 'PDF saved with an indexing failure. Review the status and retry if appropriate.')
      // Default the next upload to a new source. Reusing a logical source for
      // another version must be an explicit selection to avoid accidental grouping.
      setMetadata((current) => ({ ...current, source_uuid: '' }))
      refreshLibrary()
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'The PDF could not be uploaded.')
    } finally {
      setBusy(false)
    }
  }

  async function reviewSource(version: SourceVersion, decision: 'approve' | 'reject', evidence: string, rightsReference?: string) {
    setBusy(true)
    try {
      await callJson(`/syllabus-sources/${encodeURIComponent(version.version_uuid)}/review`, 'POST', { decision, evidence, rights_reference: rightsReference })
      setMessage(decision === 'approve' ? 'Source approved. Any previously approved version is now superseded.' : 'Source version rejected.')
      refreshLibrary()
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Review could not be saved.') }
    finally { setBusy(false) }
  }

  async function revokeSource(version: SourceVersion) {
    const evidence = window.prompt('Record why this source version is being revoked (at least 8 characters).')
    if (!evidence?.trim()) return
    setBusy(true)
    try {
      await callJson(`/syllabus-sources/${encodeURIComponent(version.version_uuid)}/revoke`, 'POST', { evidence })
      setMappingSource(current => current?.version.version_uuid === version.version_uuid ? undefined : current)
      setMessage('Source revoked and removed from student retrieval.')
      refreshLibrary()
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Source could not be revoked.') }
    finally { setBusy(false) }
  }

  async function retryIndex(version: SourceVersion) {
    setBusy(true)
    setMessage('Retrying PDF index…')
    try {
      const body = await callJson(`/syllabus-sources/${encodeURIComponent(version.version_uuid)}/retry-index`, 'POST')
      setMessage(body.ingestion_status === 'ready' ? 'PDF indexing completed.' : body.ingestion_error_message || 'Indexing is still unavailable.')
      refreshLibrary()
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Index retry failed.') }
    finally { setBusy(false) }
  }

  async function submitMapping(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    try {
      await callJson('/syllabus-mappings', 'POST', {
        version_uuid: versionUuid,
        curriculum_uuid: curriculumUuid,
        concept_uuid: conceptUuid,
        page_start: Number(pageStart),
        page_end: Number(pageEnd),
        evidence_kind: evidenceKind,
        evidence_quote: evidenceQuote.trim(),
        ...(selectedCandidate && { package_candidate_id: selectedCandidate.id }),
      })
      setEvidenceQuote('')
      setCandidateOrigin(null)
      setMessage('Curriculum mapping saved for independent educator review.')
      refreshLibrary()
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Mapping could not be saved.') }
    finally { setBusy(false) }
  }

  async function reviewMapping(mapping: Mapping, decision: 'approve' | 'reject') {
    const evidence = window.prompt(`Record the review basis for ${decision} (at least 8 characters).`)
    if (!evidence?.trim()) return
    setBusy(true)
    try {
      await callJson(`/syllabus-mappings/${encodeURIComponent(mapping.mapping_uuid)}/review`, 'POST', { decision, evidence })
      setMessage(`Curriculum mapping ${decision}d.`)
      refreshLibrary()
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Mapping review could not be saved.') }
    finally { setBusy(false) }
  }

  async function revokeMapping(mapping: Mapping) {
    const evidence = window.prompt('Record why this curriculum mapping is being withdrawn (at least 8 characters). You can then submit a corrected mapping for independent review.')
    if (!evidence?.trim()) return
    setBusy(true)
    try {
      await callJson(`/syllabus-mappings/${encodeURIComponent(mapping.mapping_uuid)}/revoke`, 'POST', { evidence })
      setMessage('Mapping revoked. Its review history is retained; a corrected mapping can be submitted for review.')
      refreshLibrary()
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Mapping could not be revoked.') }
    finally { setBusy(false) }
  }

  if (!orgUuid || !token) return <main className="mx-auto max-w-6xl p-8"><p role="status">Sign in with an educator account to manage syllabus sources.</p></main>
  if (access && !access.can_view) return <main className="mx-auto max-w-6xl p-8"><p role="status">You are not assigned to view this organization’s syllabus library.</p></main>

  const plainPdfSources = [...versions.reduce((sources, version) => {
    if (version.source_uses_packages || version.package_fingerprint) return sources
    if (!sources.has(version.source_uuid)) sources.set(version.source_uuid, version)
    return sources
  }, new Map<string, SourceVersion>()).values()]
  const approvedVersions = versions.filter((item) => item.review_status === 'approved' && item.ingestion_status === 'ready')
  if (mappingSource?.scope === mappingScope && mappingSource.version.version_uuid === versionUuid
    && !versions.some(version => version.version_uuid === versionUuid)) {
    approvedVersions.push(mappingSource.version)
  }
  const mappingPageLimit = approvedVersions.find(version => version.version_uuid === versionUuid)?.page_count ?? 200

  function prepareMappingFromPage(version: SourceVersion, page: number, candidate?: CandidateEvidence) {
    setMappingSource({ scope: mappingScope, version })
    setVersionUuid(version.version_uuid)
    setPageStart(String(page))
    setPageEnd(String(page))
    setEvidenceKind(version.source_type === 'syllabus' ? 'official' : 'supplementary')
    setEvidenceQuote(candidate?.quote ?? '')
    setCandidateOrigin(candidate ? { ...candidate, versionUuid: version.version_uuid, page } : null)
    document.getElementById('mapping-title')?.focus()
  }

  const renderVersion = (version: SourceVersion, initiallyNeedsReview = false) => (
    <SourceVersionCard key={`${orgUuid}:${currentUserId}:${version.version_uuid}`} version={version}
      currentUserId={currentUserId} canReviewRole={Boolean(access?.can_review)} busy={busy}
      onReview={reviewSource} onRetry={retryIndex} onRevoke={revokeSource} base={base} token={token}
      initiallyNeedsReview={initiallyNeedsReview}
      onUsePage={access?.can_author && version.review_status === 'approved' && version.ingestion_status === 'ready'
        ? (page, candidate) => prepareMappingFromPage(version, page, candidate) : undefined} />
  )

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 inline-flex items-center gap-2 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-900"><BookCopy size={15} aria-hidden /> Educator workspace</p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Syllabus source library</h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">Keep official syllabuses and supporting PDFs in one organization library. Uploads stay private until an independent educator confirms rights and approves the indexed version.</p>
        </div>
        <Button variant="outline" onClick={refreshLibrary} disabled={busy}><RefreshCw size={15} aria-hidden /> Refresh library</Button>
      </header>

      <section className={`grid gap-6 ${access?.can_author ? 'xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]' : ''}`}>
        {access?.can_author && <div className="space-y-6">
          <SyllabusPackageStaging key={JSON.stringify([orgUuid, currentUserId])} base={base} token={token} disabled={busy}
            onStaged={version => {
              setSourceFilter('all')
              setVersions(current => {
                if (current.some(item => item.version_uuid === version.version_uuid)) return current
                return [version, ...current.map(item => item.source_uuid === version.source_uuid
                  && item.version_number < version.version_number
                  ? { ...item, package_has_newer_revision: true, source_uses_packages: true } : item)]
              })
            }} />
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6" aria-labelledby="source-upload-title">
          <div className="mb-5 flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-800"><UploadCloud size={20} aria-hidden /></span>
          <div><h2 id="source-upload-title" className="text-lg font-semibold text-slate-900">Add a PDF source</h2><p className="mt-1 text-sm text-slate-500">Searchable PDFs up to 4 MB and 200 pages. To revise a packaged source, stage a sealed ZIP.</p></div>
          </div>
          <form onSubmit={upload} className="space-y-4">
            <label className="grid gap-1.5 text-sm font-medium text-slate-700">Source title
              <Input required maxLength={200} value={metadata.title} onChange={(event) => update('title', event.target.value)} placeholder="e.g. Grade 12 Chemistry Resource Book" />
            </label>
            <label className="grid gap-1.5 text-sm font-medium text-slate-700">Add as a new source or a new version
              <Select value={metadata.source_uuid || 'new'} onValueChange={(value) => {
                const source = plainPdfSources.find((item) => item.source_uuid === value)
                setMetadata((current) => source ? {
                  ...current, source_uuid: source.source_uuid, title: source.title, jurisdiction: source.jurisdiction,
                  grade: source.grade, subject: source.subject, language: source.language,
                  syllabus_edition: source.syllabus_edition, effective_cohort: source.effective_cohort,
                  publisher: source.publisher, source_type: source.source_type,
                  source_revision: String(source.version_number + 1), rights_status: 'unverified', rights_reference: '',
                } : { ...current, source_uuid: '' })
              }}>
                <SelectTrigger aria-label="Source version"><SelectValue /></SelectTrigger><SelectContent>
                  <SelectItem value="new">Create a new reusable source</SelectItem>
                  {plainPdfSources.map((source) => <SelectItem key={source.source_uuid} value={source.source_uuid}>New version · {source.title}</SelectItem>)}
                </SelectContent>
              </Select>
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField label="Jurisdiction / country" value={metadata.jurisdiction} onChange={(v) => update('jurisdiction', v)} maxLength={120} required />
              <TextField label="Grade / level" value={metadata.grade} onChange={(v) => update('grade', v)} maxLength={32} required placeholder="Grade 12" />
              <TextField label="Subject" value={metadata.subject} onChange={(v) => update('subject', v)} maxLength={120} required />
              <TextField label="Language" value={metadata.language} onChange={(v) => update('language', v)} maxLength={32} required placeholder="en" />
              <TextField label="Syllabus edition" value={metadata.syllabus_edition} onChange={(v) => update('syllabus_edition', v)} maxLength={64} required placeholder="2017" />
              <TextField label="Effective cohort" value={metadata.effective_cohort} onChange={(v) => update('effective_cohort', v)} maxLength={64} required placeholder="2026" />
              <TextField label="Publisher / authority" value={metadata.publisher} onChange={(v) => update('publisher', v)} maxLength={200} required placeholder="National Institute of Education" />
              <TextField label="Document revision" value={metadata.source_revision} onChange={(v) => update('source_revision', v)} maxLength={120} required />
            </div>
            <label className="grid gap-1.5 text-sm font-medium text-slate-700">Source type
              <Select value={metadata.source_type} onValueChange={(value) => update('source_type', value)}><SelectTrigger aria-label="Source type"><SelectValue /></SelectTrigger><SelectContent>
                <SelectItem value="syllabus">Official syllabus</SelectItem><SelectItem value="textbook">Textbook</SelectItem><SelectItem value="resource_book">Resource book</SelectItem><SelectItem value="supplementary">Supplementary material</SelectItem><SelectItem value="teacher_guide">Teacher guide</SelectItem>
              </SelectContent></Select>
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1.5 text-sm font-medium text-slate-700">Usage permission status
                <Select value={metadata.rights_status} onValueChange={(value) => update('rights_status', value)}><SelectTrigger aria-label="Usage permission status"><SelectValue /></SelectTrigger><SelectContent>
                  <SelectItem value="unverified">Unverified</SelectItem><SelectItem value="verified_permitted">Verified permitted</SelectItem><SelectItem value="restricted">Restricted</SelectItem>
                </SelectContent></Select>
              </label>
              <TextField label="Rights evidence reference" value={metadata.rights_reference} onChange={(v) => update('rights_reference', v)} maxLength={500} placeholder="License, permission record, or policy reference" />
            </div>
            <label className="grid gap-1.5 text-sm font-medium text-slate-700">PDF file
              <Input type="file" name="file" accept=".pdf,application/pdf" required disabled={busy} className="h-auto py-2" />
            </label>
            <Button type="submit" disabled={busy} className="bg-blue-700 hover:bg-blue-800"><UploadCloud size={16} aria-hidden /> Upload and index PDF</Button>
          </form>
          </section>
        </div>}

        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6" aria-labelledby="source-list-title">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-800"><FileSearch size={20} aria-hidden /></span>
            <div><h2 id="source-list-title" className="text-lg font-semibold text-slate-900">Source versions</h2>
              {!filteredSources && <p className="mt-1 text-sm text-slate-500">{versions.length} version{versions.length === 1 ? '' : 's'} loaded</p>}
            </div>
          </div>
          {access?.can_view && <Select value={sourceFilter} onValueChange={value => setSourceFilter(value as SourceFilter)}>
            <SelectTrigger aria-label="Filter source versions"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All source versions</SelectItem>
              <SelectItem value="pending">Packages pending review</SelectItem>
              <SelectItem value="flagged">Packages with flagged pages</SelectItem>
            </SelectContent>
          </Select>}
          {access?.can_view && <form className="flex flex-wrap items-end gap-2" onSubmit={event => {
            event.preventDefault()
            setSourceSearch(sourceSearchInput.trim())
          }}>
            <label className="grid min-w-0 flex-1 gap-1 text-sm">Search source versions
              <Input type="search" value={sourceSearchInput} maxLength={180}
                onChange={event => setSourceSearchInput(event.target.value)}
                placeholder="Title, subject, grade, or filename" />
            </label>
            <Button type="submit" variant="outline">Search</Button>
            {sourceSearch && <Button type="button" variant="ghost" onClick={() => {
              setSourceSearchInput('')
              setSourceSearch('')
            }}>Clear search</Button>}
          </form>}
          <p role="status" className="min-h-5 text-sm text-slate-600">{message}</p>
          {filteredSources && access?.can_view
            ? <FilteredSourceVersions key={JSON.stringify([base, currentUserId, refresh, sourceFilter, sourceSearch])}
                base={base} token={token} filter={sourceFilter} search={sourceSearch}
                renderVersion={version => renderVersion(version, sourceFilter === 'flagged')} /> : <>
            {versions.length === 0 ? <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-7 text-center text-sm text-slate-500">No PDF sources uploaded yet.</div>
              : <ul className="space-y-3">{versions.map(version => renderVersion(version))}</ul>}
            {versionNextOffset !== null && <Button type="button" variant="outline" disabled={busy} onClick={() => { setMessage('Loading more source versions…'); setVersionOffset(versionNextOffset) }}>Load more source versions</Button>}
          </>}
        </section>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6" aria-labelledby="mapping-title">
        <div className="mb-5 flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-800"><FileCheck2 size={20} aria-hidden /></span>
          <div><h2 id="mapping-title" tabIndex={-1} className="text-lg font-semibold text-slate-900">Map page evidence to curriculum concepts</h2><p className="mt-1 text-sm text-slate-500">Official inclusion needs an official syllabus PDF and a separate reviewer. Resource-book mentions can only be supplementary evidence.</p></div>
        </div>
        {access?.can_author && <form onSubmit={submitMapping} className="grid gap-3 md:grid-cols-2 xl:grid-cols-6">
          <label className="grid gap-1 text-xs font-semibold text-slate-700 xl:col-span-2">Approved source
            <Select value={versionUuid} onValueChange={setVersionUuid}><SelectTrigger aria-label="Approved source"><SelectValue placeholder="Select source" /></SelectTrigger><SelectContent>
              {approvedVersions.map((version) => <SelectItem key={version.version_uuid} value={version.version_uuid}>{version.title} · v{version.version_number}</SelectItem>)}
            </SelectContent></Select>
          </label>
          <label className="grid gap-1 text-xs font-semibold text-slate-700 xl:col-span-2">Published curriculum
            <Select value={curriculumUuid} onValueChange={setCurriculumUuid}><SelectTrigger aria-label="Published curriculum"><SelectValue placeholder="Select syllabus" /></SelectTrigger><SelectContent>
              {curricula.filter((item) => item.status === 'published').map((item) => <SelectItem key={item.uuid} value={item.uuid}>{item.subject} · {item.level} · v{item.revision}</SelectItem>)}
            </SelectContent></Select>
          </label>
          <label className="grid gap-1 text-xs font-semibold text-slate-700 xl:col-span-2">Concept
            <Select value={conceptUuid} onValueChange={setConceptUuid} disabled={!concepts.length}><SelectTrigger aria-label="Curriculum concept"><SelectValue placeholder="Select concept" /></SelectTrigger><SelectContent>
              {concepts.map((item) => <SelectItem key={item.uuid} value={item.uuid}>{item.code} · {item.title}</SelectItem>)}
            </SelectContent></Select>
          </label>
          <label className="grid gap-1 text-xs font-semibold text-slate-700">First PDF page<Input type="number" min={1} max={mappingPageLimit} required value={pageStart} onChange={(event) => setPageStart(event.target.value)} /></label>
          <label className="grid gap-1 text-xs font-semibold text-slate-700">Last PDF page<Input type="number" min={1} max={mappingPageLimit} required value={pageEnd} onChange={(event) => setPageEnd(event.target.value)} /></label>
          <label className="grid gap-1 text-xs font-semibold text-slate-700">Evidence kind
            <Select value={evidenceKind} onValueChange={setEvidenceKind}><SelectTrigger aria-label="Evidence kind"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="official">Official syllabus evidence</SelectItem><SelectItem value="supplementary">Supplementary evidence</SelectItem></SelectContent></Select>
          </label>
          <label className="grid gap-1 text-xs font-semibold text-slate-700 md:col-span-2 xl:col-span-3">Verbatim evidence quote
            <Textarea value={evidenceQuote} onChange={(event) => setEvidenceQuote(event.target.value)} minLength={15} maxLength={1000} required placeholder="Paste the exact passage from the selected PDF pages." className="min-h-16" />
            {selectedCandidate && <span className="font-normal text-slate-500">From package candidate {selectedCandidate.id}</span>}
          </label>
          <div className="flex items-end"><Button type="submit" disabled={busy || !versionUuid || !curriculumUuid || !conceptUuid || !evidenceQuote.trim()}><Plus size={15} aria-hidden /> Submit mapping for review</Button></div>
        </form>}
        <div className="mt-6 border-t border-slate-200 pt-5">
          <h3 className="mb-3 text-sm font-semibold text-slate-900">Mapping review queue</h3>
          {mappings.length === 0 ? <p className="text-sm text-slate-500">No page-to-concept mappings submitted yet.</p> : <ul className="space-y-2">
            {mappings.map((mapping) => <li key={mapping.mapping_uuid} className="flex flex-col gap-3 rounded-lg border border-slate-200 p-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0"><p className="text-sm font-semibold text-slate-800">{mapping.concept_code} · {mapping.concept_title}</p><p className="mt-1 text-xs text-slate-500">Target: {mapping.curriculum_subject} · {mapping.curriculum_level} · {mapping.curriculum_key} v{mapping.curriculum_revision}{mapping.curriculum_jurisdiction ? ` · ${mapping.curriculum_jurisdiction}` : ''}</p><p className="mt-1 text-xs text-slate-500">Source: {mapping.source_type.replaceAll('_', ' ')} · {mapping.source_title} · {mapping.source_publisher} · edition {mapping.source_edition}</p><p className="mt-1 line-clamp-2 text-xs text-slate-500">{mapping.evidence_kind} · PDF pages {mapping.page_start}–{mapping.page_end} · “{mapping.evidence_quote}”</p>{mapping.review_evidence && <p className="mt-1 text-xs text-slate-500">Review by educator {mapping.reviewed_by_user_id ?? '—'}: {mapping.review_evidence}</p>}{mapping.revocation_evidence && <p className="mt-1 text-xs text-rose-700">Revoked by educator {mapping.revoked_by_user_id ?? '—'}: {mapping.revocation_evidence}</p>}<MappingPageEvidence key={JSON.stringify([orgUuid, currentUserId, mapping.mapping_uuid])} mapping={mapping} base={base} token={token} /></div>
              <div className="flex shrink-0 items-center gap-2"><StatusPill value={mapping.status} />
                {access?.can_review && mapping.status === 'pending_review' && mapping.created_by_user_id !== currentUserId && <><Button size="sm" variant="outline" disabled={busy} onClick={() => void reviewMapping(mapping, 'approve')}>Approve</Button><Button size="sm" variant="ghost" disabled={busy} onClick={() => void reviewMapping(mapping, 'reject')}>Reject</Button></>}
                {access?.can_review && (mapping.status === 'pending_review' || mapping.status === 'approved') && <Button size="sm" variant="ghost" disabled={busy} onClick={() => void revokeMapping(mapping)}>Revoke</Button>}
              </div>
            </li>)}
          </ul>}
          {mappingNextOffset !== null && <Button type="button" variant="outline" disabled={busy} onClick={() => { setMessage('Loading more mapping history…'); setMappingOffset(mappingNextOffset) }}>Load more mapping history</Button>}
        </div>
      </section>

      <aside className="flex gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-4 text-sm leading-6 text-blue-950">
        <ShieldCheck size={19} className="mt-0.5 shrink-0 text-blue-800" aria-hidden />
        <p>Uploaded files remain in private storage. A successful index does not grant reuse rights; student retrieval starts only after a different educator approves the source under the active content-rights policy.</p>
      </aside>
    </main>
  )
}

function TextField({ label, value, onChange, maxLength, required = false, placeholder }: { label: string; value: string; onChange: (_value: string) => void; maxLength: number; required?: boolean; placeholder?: string }) {
  return <label className="grid gap-1.5 text-sm font-medium text-slate-700">{label}<Input value={value} onChange={(event) => onChange(event.target.value)} maxLength={maxLength} required={required} placeholder={placeholder} /></label>
}

function StatusPill({ value }: { value: string }) {
  return <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusStyle[value] || 'bg-slate-100 text-slate-700'}`}>{value.replaceAll('_', ' ')}</span>
}

function FilteredSourceVersions({ base, token, filter, search, renderVersion }: {
  base: string; token: string; filter: SourceFilter; search: string;
  renderVersion: (_version: SourceVersion) => ReactNode;
}) {
  const pageSize = 20
  const label = filter === 'flagged' ? 'flagged packages' : filter === 'pending' ? 'pending packages' : 'source versions'
  const [offset, setOffset] = useState(0)
  const [retry, setRetry] = useState(0)
  const [result, setResult] = useState<{ offset: number; retry: number; page?: { sources: SourceVersion[]; next_offset: number | null } }>()

  useEffect(() => {
    const controller = new AbortController()
    const query = new URLSearchParams({ limit: String(pageSize), offset: String(offset) })
    if (filter === 'flagged') query.set('flagged_packages_only', 'true')
    if (filter === 'pending') query.set('pending_packages_only', 'true')
    if (search) query.set('search', search)
    secureFetch(`${base}/syllabus-sources?${query}`, {
      ...RequestBodyWithAuthHeader('GET', null, null, token), cache: 'no-store', redirect: 'error', signal: controller.signal,
    }).then(async response => {
      if (!response.ok) throw new Error('Packages unavailable')
      const page = await response.json()
      if (!controller.signal.aborted) setResult({ offset, retry, page })
    }).catch(() => {
      if (!controller.signal.aborted) setResult({ offset, retry })
    })
    return () => controller.abort()
  }, [base, token, filter, search, offset, retry])

  if (result?.offset !== offset || result.retry !== retry) return <p role="status" className="text-sm text-slate-600">Loading {label}…</p>
  const page = result.page
  if (!page) return <div className="space-y-2">
    <p role="alert" className="text-sm text-rose-800">Could not load {label}.</p>
    <Button type="button" variant="outline" onClick={() => setRetry(value => value + 1)}>Retry {label}</Button>
  </div>
  const nextOffset = page.next_offset
  return <>
    {page.sources.length > 0 ? <ul className="space-y-3">{page.sources.map(renderVersion)}</ul>
      : <p role="status" className="text-sm text-slate-600">No {label} {search ? `match “${search}”.` : 'on this page.'}</p>}
    {(offset > 0 || nextOffset !== null) && <div className="flex flex-wrap gap-2">
      {offset > 0 && <Button type="button" variant="outline" onClick={() => setOffset(Math.max(0, offset - pageSize))}>Previous {label}</Button>}
      {nextOffset !== null && <Button type="button" variant="outline" onClick={() => setOffset(nextOffset)}>More {label}</Button>}
    </div>}
  </>
}

function SourceVersionCard({ version, currentUserId, canReviewRole, busy, onReview, onRetry, onRevoke, onUsePage, base, token, initiallyNeedsReview }: {
  version: SourceVersion; currentUserId: number; canReviewRole: boolean; busy: boolean;
  onReview: (_version: SourceVersion, _decision: 'approve' | 'reject', _evidence: string, _rightsReference?: string) => void;
  onRetry: (_version: SourceVersion) => void; onRevoke: (_version: SourceVersion) => void;
  onUsePage?: (_page: number, _candidate?: CandidateEvidence) => void;
  base: string; token: string;
  initiallyNeedsReview: boolean;
}) {
  const [pages, setPages] = useState<Page[] | null>(null)
  const [pageState, setPageState] = useState('')
  const [showReview, setShowReview] = useState(false)
  const [showCandidates, setShowCandidates] = useState(false)
  const [evidence, setEvidence] = useState('')
  const [rightsReference, setRightsReference] = useState('')
  const canReview = canReviewRole && version.uploaded_by_user_id !== currentUserId
  const hasNewerRevision = version.package_has_newer_revision === true
  const needsSealedRevision = version.source_uses_packages === true && !version.package_fingerprint
  const canApprove = version.ingestion_status === 'ready' && rightsReference.trim().length > 0
    && version.package_review_ready !== false && !hasNewerRevision && !needsSealedRevision

  async function loadPages() {
    if (pages) { setPages(null); setPageState(''); return }
    setPageState('Loading extracted pages…')
    try {
      const response = await secureFetch(`${base}/syllabus-sources/${encodeURIComponent(version.version_uuid)}/pages`, {
        ...RequestBodyWithAuthHeader('GET', null, null, token), cache: 'no-store', redirect: 'error',
      })
      if (!response.ok) throw new Error('Extracted pages are unavailable.')
      const body = await response.json()
      setPages(body.pages || [])
      setPageState('')
    } catch (error) { setPageState(error instanceof Error ? error.message : 'Pages unavailable.') }
  }

  return <li id={`source-version-${version.version_uuid}`} className="scroll-mt-24 rounded-xl border border-slate-200 p-4">
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold text-slate-900">{version.title}</h3><span className="text-xs text-slate-500">v{version.version_number}</span><StatusPill value={version.review_status} /><StatusPill value={version.ingestion_status} /></div>
        <p className="mt-2 text-xs leading-5 text-slate-500">{version.source_type.replaceAll('_', ' ')} · {version.publisher} · {version.jurisdiction} · {version.grade} {version.subject} · edition {version.syllabus_edition} · cohort {version.effective_cohort} · {version.language} · {version.page_count} pages</p>
        <p className="mt-1 break-all text-[11px] text-slate-400">SHA-256 {version.content_sha256}</p>
        {version.package_fingerprint && <>
          <p className="mt-1 break-all text-[11px] text-slate-600">Source version {version.version_uuid}</p>
          <p className="mt-1 break-all text-[11px] text-slate-600">Package fingerprint {version.package_fingerprint}</p>
        </>}
        {version.review_status === 'pending_review' && needsSealedRevision && <p className="mt-2 text-xs text-amber-800">Approval requires a sealed package for this source.</p>}
        {version.review_status === 'pending_review' && (hasNewerRevision
          ? <p className="mt-2 text-xs text-amber-800">A newer package revision is staged. Review the latest revision for approval.</p>
          : version.package_review_ready === false && (version.package_review_blockers
            ? <PackageReviewRequirements blockers={version.package_review_blockers} staged />
            : <p className="mt-2 text-xs text-amber-800">Resolve the page issues and verify the curriculum details in a new package revision before approval.</p>))}
        <p className="mt-1 text-xs text-slate-600">Rights: {version.rights_status}{version.rights_reference ? ` · ${version.rights_reference}` : ''}</p>
        {version.ingestion_error_message && <p className="mt-2 rounded-md bg-rose-50 px-2.5 py-2 text-xs leading-5 text-rose-800">{version.ingestion_error_message}</p>}
        {version.review_evidence && <p className="mt-2 text-xs text-slate-500">Review note: {version.review_evidence}</p>}
        {version.revocation_evidence && <p className="mt-1 text-xs text-rose-700">Revoked by educator {version.revoked_by_user_id ?? '—'}: {version.revocation_evidence}</p>}
      </div>
      <div className="flex shrink-0 flex-wrap gap-2 sm:max-w-[44%]">
        <Button type="button" variant="outline" size="sm" onClick={() => {
          if (version.package_fingerprint) setShowReview(open => !open)
          else void loadPages()
        }}><FileSearch size={14} aria-hidden /> {pages || showReview ? 'Hide pages' : 'Inspect pages'}</Button>
        {version.package_fingerprint && <Button type="button" variant="outline" size="sm" aria-expanded={showCandidates}
          onClick={() => setShowCandidates(open => !open)}>Mapping candidates</Button>}
        {canReviewRole && version.ingestion_status === 'ready'
          ? <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => onRetry(version)}><RefreshCw size={14} aria-hidden /> Reindex if needed</Button>
          : canReviewRole && version.ingestion_attempts < 5 && version.ingestion_status === 'failed' && version.ingestion_error_code === 'embedding_failed'
            ? <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => onRetry(version)}><RefreshCw size={14} aria-hidden /> Retry index</Button>
            : null}
      </div>
    </div>
    {showReview && <PackageReviewQueue key={version.version_uuid} version={version} base={base} token={token} onUsePage={onUsePage} initiallyNeedsReview={initiallyNeedsReview} />}
    {showCandidates && <PackageMappingCandidateList
      key={JSON.stringify([version.package_fingerprint, version.review_status, version.ingestion_status])}
      version={version} base={base} token={token} onUsePage={onUsePage} />}
    {pageState && <p role="status" className="mt-3 text-xs text-slate-500">{pageState}</p>}
    {pages && <div className="mt-3 max-h-96 space-y-3 overflow-y-auto rounded-lg bg-slate-50 p-3">
      {pages.length === 0 ? <p className="text-xs text-slate-500">No text extracted. Use OCR and upload a searchable PDF.</p> : pages.map((page) => <div key={page.page} className="border-b border-slate-200 pb-2 last:border-0">
        <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">PDF page {page.page}{page.printed_page ? ` · Printed page ${page.printed_page}` : ''}{page.status === 'review_required' ? ' · Review required' : ''}</p>
        <p className="whitespace-pre-wrap text-xs leading-5 text-slate-700">{page.text || 'No readable text on this page.'}</p>
        {page.figure_ids?.slice(0, 1).map((figure) => <SyllabusFigurePreview
          key={figure} endpoint={`${base}/syllabus-sources/${encodeURIComponent(version.version_uuid)}/figures/${encodeURIComponent(figure)}`}
          token={token} label="Inspect original page" alt={`Original rendering of PDF page ${page.page}`}
        />)}
      </div>)}
    </div>}
    {version.review_status === 'pending_review' && <div className="mt-4 rounded-lg bg-amber-50/70 p-3">
      {canReview ? <>
        <label className="grid gap-1 text-xs font-medium text-slate-700">Independent review evidence
          <Input value={evidence} onChange={(event) => setEvidence(event.target.value)} maxLength={500} minLength={8} placeholder="Record the content and source review basis" />
        </label>
        <label className="mt-2 grid gap-1 text-xs font-medium text-slate-700">Independently verified license / permission reference
          <Input value={rightsReference} onChange={(event) => setRightsReference(event.target.value)} maxLength={500} placeholder="Publisher permission record, license, or rights decision reference" />
        </label>
        <div className="mt-2 flex flex-wrap gap-2"><Button size="sm" disabled={busy || !canApprove || evidence.trim().length < 8} onClick={() => onReview(version, 'approve', evidence, rightsReference.trim())}>Approve for student retrieval</Button><Button size="sm" variant="outline" disabled={busy || evidence.trim().length < 8} onClick={() => onReview(version, 'reject', evidence)}>Reject source</Button></div>
        {!canApprove && !hasNewerRevision && !needsSealedRevision && <p className="mt-2 text-xs text-amber-900">Student access stays blocked until indexing is ready and the independent reviewer records permitted-use evidence.</p>}
      </> : <p className="text-xs leading-5 text-amber-950">A different educator must review this upload. Student access remains blocked.</p>}
    </div>}
    {canReviewRole && version.review_status !== 'revoked' && version.review_status !== 'superseded' && <div className="mt-3 flex justify-end"><Button variant="ghost" size="sm" disabled={busy} onClick={() => onRevoke(version)}>Revoke this version</Button></div>}
  </li>
}

function PackageMappingCandidateList({ version, base, token, onUsePage }: {
  version: SourceVersion
  base: string
  token: string
  onUsePage?: (_page: number, _candidate?: CandidateEvidence) => void
}) {
  const [offset, setOffset] = useState(0)
  const [retry, setRetry] = useState(0)
  const [result, setResult] = useState<PackageMappingCandidates>()
  const [failed, setFailed] = useState(false)
  const limit = 8

  useEffect(() => {
    const request = new AbortController()
    secureFetch(`${base}/syllabus-sources/${encodeURIComponent(version.version_uuid)}/mapping-candidates?offset=${offset}&limit=${limit}`, {
      ...RequestBodyWithAuthHeader('GET', null, null, token), cache: 'no-store', redirect: 'error', signal: request.signal,
    }).then(async response => {
      if (!response.ok) throw new Error('Package mapping candidates are unavailable.')
      const body: PackageMappingCandidates = await response.json()
      if (body.version_uuid !== version.version_uuid || body.package_fingerprint !== version.package_fingerprint) {
        throw new Error('Package mapping candidates belong to a different version.')
      }
      if (!request.signal.aborted) setResult(body)
    }).catch(() => { if (!request.signal.aborted) setFailed(true) })
    return () => request.abort()
  }, [base, token, version.version_uuid, version.package_fingerprint, offset, retry])

  function load(nextOffset: number) {
    setResult(undefined)
    setFailed(false)
    setOffset(nextOffset)
    setRetry(attempt => attempt + 1)
  }

  return <div className="mt-3 space-y-2 rounded-lg bg-slate-50 p-3 text-sm">
    {failed ? <>
      <p role="alert">Package mapping candidates are unavailable.</p>
      <Button type="button" variant="outline" size="sm" onClick={() => load(offset)}>Retry candidates</Button>
    </> : !result ? <p role="status">Loading mapping candidates…</p> : <>
      {result.candidates.length === 0 && <p>No mapping candidates in this package.</p>}
      <ul className="space-y-2">
        {result.candidates.map(candidate => {
          const evidence = candidate.mapping_evidence
          return <li key={candidate.id} className="space-y-1 rounded-md border border-slate-200 bg-white p-3">
            <p className="font-semibold">{candidate.concept_identifier}</p>
            <p>{candidate.objective}</p>
            <p className="text-xs text-slate-600">PDF {candidate.first_page === candidate.last_page
              ? `page ${candidate.first_page}` : `pages ${candidate.first_page}–${candidate.last_page}`} · Package status {candidate.status}</p>
            <blockquote className="break-words border-s-2 border-slate-200 ps-2">{candidate.evidence_quote}</blockquote>
            {evidence && onUsePage && <Button type="button" variant="outline" size="sm"
              onClick={() => onUsePage(evidence.page, { id: candidate.id, quote: evidence.quote })}>Use candidate as evidence</Button>}
          </li>
        })}
      </ul>
      {(offset > 0 || result.next_offset !== null) && <div className="flex flex-wrap gap-2">
        {offset > 0 && <Button type="button" variant="outline" size="sm" onClick={() => load(offset - limit)}>Previous candidates</Button>}
        {result.next_offset !== null && <Button type="button" variant="outline" size="sm" onClick={() => load(offset + limit)}>Next candidates</Button>}
      </div>}
    </>}
  </div>
}

function MappingPageEvidence({ mapping, base, token }: { mapping: Mapping; base: string; token: string }) {
  const [open, setOpen] = useState(false)
  const [page, setPage] = useState(mapping.page_start)
  const [attempt, setAttempt] = useState(0)
  const [evidence, setEvidence] = useState<Page>()
  const [failed, setFailed] = useState(false)
  const source = `${base}/syllabus-sources/${encodeURIComponent(mapping.version_uuid)}`
  useEffect(() => {
    if (!open) return
    const request = new AbortController()
    secureFetch(`${source}/pages?page=${page}`, {
      ...RequestBodyWithAuthHeader('GET', null, null, token), cache: 'no-store', redirect: 'error', signal: request.signal,
    }).then(async response => {
      if (!response.ok) throw new Error('The retained PDF page is unavailable.')
      const result = await response.json() as { version_uuid: string; pages: Page[] }
      const [row] = result.pages
      if (result.version_uuid !== mapping.version_uuid || result.pages.length !== 1 || row?.page !== page) {
        throw new Error('The retained PDF page is unavailable.')
      }
      if (!request.signal.aborted) setEvidence(row)
    }).catch(() => { if (!request.signal.aborted) setFailed(true) })
    return () => request.abort()
  }, [source, mapping.version_uuid, token, open, page, attempt])

  function openPage(number: number) {
    setEvidence(undefined)
    setFailed(false)
    setPage(number)
    setAttempt(value => value + 1)
  }

  const quoteAt = evidence?.text.indexOf(mapping.evidence_quote) ?? -1
  return <details className="mt-2 space-y-2 text-sm" onToggle={event => {
    const shown = event.currentTarget.open
    setOpen(shown)
    if (!shown) openPage(mapping.page_start)
  }}>
    <summary className="cursor-pointer font-medium text-blue-700">Inspect mapped source pages</summary>
    {open && <>
      <p>PDF page {page}{evidence?.printed_page ? ` · Printed page ${evidence.printed_page}` : ''}</p>
      {failed ? <div className="space-y-2">
        <p role="alert">The retained PDF page is unavailable.</p>
        <Button type="button" variant="outline" size="sm" onClick={() => openPage(page)}>Retry page</Button>
      </div> : evidence ? <>
        <p className="max-h-60 overflow-y-auto whitespace-pre-wrap break-words rounded-md bg-slate-50 p-3">
          {quoteAt < 0 ? evidence.text || 'No readable text on this page.' : <>
            {evidence.text.slice(0, quoteAt)}
            <mark>{mapping.evidence_quote}</mark>
            {evidence.text.slice(quoteAt + mapping.evidence_quote.length)}
          </>}
        </p>
        {evidence.original_figure_id && <SyllabusFigurePreview
          endpoint={`${source}/figures/${encodeURIComponent(evidence.original_figure_id)}`}
          token={token} label="Inspect original page" alt={`Original rendering of PDF page ${page}`} />}
      </> : <p role="status">Loading cited page…</p>}
      {mapping.page_end > mapping.page_start && <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" size="sm" disabled={page <= mapping.page_start}
          onClick={() => openPage(page - 1)}>Previous cited page</Button>
        <Button type="button" variant="outline" size="sm" disabled={page >= mapping.page_end}
          onClick={() => openPage(page + 1)}>Next cited page</Button>
      </div>}
    </>}
  </details>
}

function PackageReviewQueue({ version, base, token, onUsePage, initiallyNeedsReview }: {
  version: SourceVersion; base: string; token: string; onUsePage?: (_page: number) => void; initiallyNeedsReview: boolean;
}) {
  const [needsReview, setNeedsReview] = useState(initiallyNeedsReview)
  const [offset, setOffset] = useState(0)
  const [retry, setRetry] = useState(0)
  const [review, setReview] = useState<PackageReview>()
  const [error, setError] = useState('')
  const pageSize = 8

  useEffect(() => {
    const request = new AbortController()
    const query = new URLSearchParams({ needs_review: String(needsReview), offset: String(offset), limit: String(pageSize) })
    secureFetch(`${base}/syllabus-sources/${encodeURIComponent(version.version_uuid)}/review-pages?${query}`, {
      ...RequestBodyWithAuthHeader('GET', null, null, token), cache: 'no-store', redirect: 'error', signal: request.signal,
    }).then(async response => {
      if (!response.ok) throw new Error('Could not verify the retained review record.')
      const result: PackageReview = await response.json()
      if (result.version_uuid !== version.version_uuid || result.package_fingerprint !== version.package_fingerprint) {
        throw new Error('The review record belongs to a different package version.')
      }
      if (!request.signal.aborted) setReview(result)
    }).catch(cause => {
      if (!request.signal.aborted) setError(cause instanceof Error ? cause.message : 'Package review is unavailable.')
    })
    return () => request.abort()
  }, [base, needsReview, offset, retry, token, version.package_fingerprint, version.version_uuid])

  function openPage(nextOffset: number) {
    setError('')
    setReview(undefined)
    setOffset(nextOffset)
    setRetry(value => value + 1)
  }

  return <section aria-label="Package page review" className="mt-3 space-y-3 rounded-lg border p-3 text-sm">
    <div className="flex flex-wrap items-center gap-3">
      <h4 className="font-semibold">Package page review</h4>
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={needsReview} onChange={event => {
          setNeedsReview(event.target.checked)
          openPage(0)
        }} /> Needs review only
      </label>
      {!needsReview && <form className="flex items-end gap-2" onSubmit={event => {
        event.preventDefault()
        const physicalPage = Number(new FormData(event.currentTarget).get('physical_page'))
        if (Number.isInteger(physicalPage) && physicalPage >= 1 && physicalPage <= version.page_count) {
          openPage(physicalPage - 1)
        }
      }}>
        <label className="grid gap-1">PDF page number
          <Input type="number" name="physical_page" min={1} max={version.page_count} required className="w-24" />
        </label>
        <Button type="submit" size="sm" variant="outline">Go to page</Button>
      </form>}
    </div>
    {error && <div className="space-y-2">
      <p role="alert">{error}</p>
      <Button type="button" size="sm" variant="outline" onClick={() => openPage(offset)}>Retry review record</Button>
    </div>}
    {!error && !review && <p role="status">Loading package pages…</p>}
    {review && <>
      <p role="status">{review.pages_needing_review} of {review.total_pages} pages need review · {review.unresolved_issues} unresolved issues</p>
      {!review.pages.length && <p>No pages match this filter.</p>}
      {review.pages.map(page => {
        const figureIds = page.figure_ids?.filter(id => id !== page.original_figure_id) ?? []
        return <article key={page.page} className="space-y-2 border-t pt-3">
          <h5 className="font-medium">PDF page {page.page}{page.printed_page ? ` · Printed page ${page.printed_page}` : ''}</h5>
          {page.status && <StatusPill value={page.status} />}
          {page.disposition_reason && <p className="break-words text-slate-600">{page.disposition_reason}</p>}
          {!!page.issues.length && <ul className="list-disc space-y-1 ps-5">{page.issues.map(issue => (
            <li key={issue.code}>
              <strong>{issue.code.replace(/[-_]/g, ' ')}</strong> · {issue.status}
              {issue.detail && <p className="break-words">{issue.detail}</p>}
            </li>
          ))}</ul>}
          <p className="max-h-60 overflow-y-auto whitespace-pre-wrap break-words">{page.text || 'No readable text on this page.'}</p>
          <SyllabusFigurePreview
            endpoint={`${base}/syllabus-sources/${encodeURIComponent(version.version_uuid)}/figures/${encodeURIComponent(page.original_figure_id)}`}
            token={token} label="Inspect original page" alt={`Original rendering of PDF page ${page.page}`} />
          {figureIds.length > 0 && <details className="rounded-md border px-3 py-2">
            <summary className="cursor-pointer font-medium">
              {figureIds.length === 1 ? '1 retained figure' : `${figureIds.length} retained figures`}
            </summary>
            {figureIds.map((id, index) => <SyllabusFigurePreview key={id}
              endpoint={`${base}/syllabus-sources/${encodeURIComponent(version.version_uuid)}/figures/${encodeURIComponent(id)}`}
              token={token} label={`Inspect figure ${index + 1}`}
              alt={`Figure ${index + 1} from PDF page ${page.page}`} />)}
          </details>}
          {onUsePage && ['native_text', 'ocr_text', 'reviewed_text'].includes(page.status ?? '') &&
            <Button type="button" size="sm" variant="outline" onClick={() => onUsePage(page.page)}>Use this page as evidence</Button>}
        </article>
      })}
      {(offset > 0 || review.next_offset !== null) && <div className="flex flex-wrap gap-2">
        <Button type="button" size="sm" variant="outline" disabled={offset === 0}
          onClick={() => openPage(Math.max(0, offset - pageSize))}>Previous pages</Button>
        <Button type="button" size="sm" variant="outline" disabled={review.next_offset === null}
          onClick={() => { if (review.next_offset !== null) openPage(review.next_offset) }}>Next pages</Button>
      </div>}
    </>}
  </section>
}
