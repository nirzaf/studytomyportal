'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { BookOpenText, BookMarked, Compass, ExternalLink, LoaderCircle, Search, ShieldCheck } from 'lucide-react'
import { useLHSession } from '@components/Contexts/LHSessionContext'
import { useOrg } from '@components/Contexts/OrgContext'
import { Button } from '@components/ui/button'
import { Textarea } from '@components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@components/ui/select'
import { getAPIUrl } from '@services/config/config'
import { RequestBodyWithAuthHeader, secureFetch } from '@services/utils/ts/requests'
import { buildExploreTopicsPayload, buildSourceExplanationPayload } from './exploreTopicsRequest'
import type { FollowUpContext } from './exploreTopicsRequest'
import SyllabusFigurePreview from './SyllabusFigurePreview'
import SyllabusPdfDialog from './SyllabusPdfDialog'
import type { SyllabusPdf } from './SyllabusPdfDialog'

type Curriculum = {
  uuid: string
  curriculum_key: string
  revision: number
  subject: string
  level: string
  language: string
  jurisdiction: string | null
  status: string
}

type Citation = {
  reference: number
  source_uuid: string
  version_uuid: string
  title: string
  publisher: string
  version_number: number
  source_revision: string
  source_type: string
  jurisdiction: string
  grade: string
  subject: string
  syllabus_edition: string
  page: number
  excerpt: string
  pdf_url: string | null
  coverage: string
  printed_page?: string
  figures?: { id: string; alt_text: string }[]
}

type TopicRequest = ReturnType<typeof buildExploreTopicsPayload> & { sources_only: boolean; include_visuals: boolean }

type ExploreResult = {
  status: 'grounded_answer' | 'sources_found' | 'insufficient_evidence' | 'ai_unavailable'
  explanation: string | null
  answer_blocks: { text: string; citations: number[]; evidence_quote: string; kind: 'teaching' | 'example' | 'term' }[]
  sources: Citation[]
  coverage: string
  selected_curriculum_uuid: string | null
  selected_curriculum_label: string | null
  ai_unavailable_reason: string | null
  request: TopicRequest
}

const coverageLabels: Record<string, string> = {
  confirmed_selected_syllabus: 'Confirmed in selected syllabus',
  other_approved_syllabus: 'Mapped to another approved syllabus',
  supplementary: 'Supplementary evidence',
  unverified: 'Syllabus coverage unverified',
}

const sourceTypes: Record<string, string> = {
  syllabus: 'Official syllabus',
  textbook: 'Textbook',
  resource_book: 'Resource book',
  supplementary: 'Supplementary resource',
  teacher_guide: 'Teacher guide',
}

export default function ExploreTopics() {
  const session = useLHSession() as any
  const org = useOrg() as any
  const token = session?.data?.tokens?.access_token as string | undefined
  const orgUuid = org?.org_uuid as string | undefined
  const [curricula, setCurricula] = useState<Curriculum[]>([])
  const [curriculaState, setCurriculaState] = useState('Loading approved syllabuses…')
  const [query, setQuery] = useState('')
  const [selectedCurriculum, setSelectedCurriculum] = useState('')
  const [searchScope, setSearchScope] = useState<'all_approved' | 'selected_syllabus' | 'selected_subject'>('all_approved')
  const [useSourceImages, setUseSourceImages] = useState(false)
  const [result, setResult] = useState<ExploreResult | null>(null)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [followUpContext, setFollowUpContext] = useState<FollowUpContext | null>(null)
  const [pdf, setPdf] = useState<SyllabusPdf | null>(null)
  const topicRequest = useRef<AbortController | null>(null)
  const base = useMemo(() => orgUuid ? `${getAPIUrl()}studytomy/orgs/${encodeURIComponent(orgUuid)}` : '', [orgUuid])

  useEffect(() => {
    if (!base || !token) return
    const controller = new AbortController()
    secureFetch(`${base}/explore/curricula`, {
      ...RequestBodyWithAuthHeader('GET', null, null, token),
      cache: 'no-store',
      redirect: 'error',
      signal: controller.signal,
    }).then(async (response) => {
      if (!response.ok) throw new Error('Approved syllabuses could not be loaded.')
      const items = await response.json() as Curriculum[]
      if (controller.signal.aborted) return
      setCurricula(items)
      setCurriculaState(items.length ? '' : 'No published curriculum is available yet. You can still search approved PDFs.')
    }).catch(() => {
      if (!controller.signal.aborted) setCurriculaState('Published syllabuses are temporarily unavailable. You can still search approved PDFs.')
    })
    return () => controller.abort()
  }, [base, token])

  useEffect(() => () => topicRequest.current?.abort(), [base, token])

  function clearSearchResult() {
    topicRequest.current?.abort()
    topicRequest.current = null
    setBusy(false)
    setFollowUpContext(null)
    setResult(null)
    setMessage('')
  }

  async function runTopicRequest(payload: TopicRequest, loading: string, clearResult = false) {
    if (!base || !token || topicRequest.current) return false
    const controller = new AbortController()
    topicRequest.current = controller
    setBusy(true)
    setMessage(loading)
    if (clearResult) setResult(null)
    try {
      const response = await secureFetch(`${base}/explore/topics`, {
        ...RequestBodyWithAuthHeader('POST', payload, null, token),
        cache: 'no-store',
        redirect: 'error',
        signal: controller.signal,
      })
      const body = await response.json().catch(() => null)
      if (controller.signal.aborted) return false
      if (!response.ok) throw new Error(typeof body?.detail === 'string' ? body.detail : 'Topic search could not be completed.')
      if (!Array.isArray(body?.sources)) throw new Error('The topic response was unavailable. Please try again.')
      setResult({ ...body, request: payload })
      setMessage('')
      return true
    } catch (error) {
      if (!controller.signal.aborted) setMessage(error instanceof Error ? error.message : 'Topic search could not be completed. Please try again.')
      return false
    } finally {
      if (topicRequest.current === controller) {
        topicRequest.current = null
        setBusy(false)
      }
    }
  }

  async function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const payload = buildExploreTopicsPayload(query, { selectedCurriculumUuid: selectedCurriculum, searchScope }, followUpContext)
    const sourcesOnly = searchScope !== 'selected_syllabus' || payload.source_version_uuids.length === 0
    const succeeded = await runTopicRequest({
      ...payload, sources_only: sourcesOnly, include_visuals: !sourcesOnly && useSourceImages,
    }, followUpContext
      ? `Searching only the ${followUpContext.sourceVersionUuids.length} selected source version(s)…`
      : 'Searching educator-approved PDFs…', true)
    if (succeeded && followUpContext) {
      setFollowUpContext((current) => current ? { ...current, previousQuestion: payload.query } : null)
    }
  }

  function explainSource(citation: Citation) {
    if (!result || result.request.search_scope !== 'selected_syllabus'
      || result.selected_curriculum_uuid !== selectedCurriculum) return
    void runTopicRequest(buildSourceExplanationPayload(result.request, citation.version_uuid, useSourceImages),
      'Requesting an explanation using this source…')
  }

  function pdfAccessLost() {
    setPdf(null)
    clearSearchResult()
    setMessage('This approved PDF is no longer available. Search again to refresh the source list.')
  }

  const selectedLabel = curricula.find((item) => item.uuid === selectedCurriculum)

  if (!orgUuid || !token) {
    return <main className="mx-auto max-w-5xl px-4 py-10"><p role="status" className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600">Sign in to explore approved syllabus materials.</p></main>
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">
            <Compass size={15} aria-hidden /> Explore Topics
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Learn from approved sources</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">Search across educator-reviewed PDFs. Every result shows its source edition and original page so you can check the evidence yourself.</p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600">
          <ShieldCheck size={16} className="text-teal-700" aria-hidden /> Only approved, permitted PDFs appear
        </div>
      </header>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6" aria-labelledby="topic-search-title">
        <h2 id="topic-search-title" className="text-lg font-semibold text-slate-900">What would you like to understand?</h2>
        <p className="mt-1 text-sm text-slate-500">Your syllabus is a learning context. Search scope controls which approved resources are discovered.</p>
        {curriculaState && <p role="status" className="mt-3 text-sm text-slate-500">{curriculaState}</p>}
        <form onSubmit={search} className="mt-5 space-y-4">
          <label htmlFor="topic-question" className="sr-only">Topic or question</label>
          <Textarea
            id="topic-question"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            maxLength={500}
            minLength={2}
            required
            placeholder="For example: How do carbon-12 and carbon-14 differ?"
            className="min-h-24 resize-y rounded-xl border-slate-300 text-base"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1.5 text-xs font-semibold text-slate-700">
              Learning context
              <Select value={selectedCurriculum} onValueChange={(value) => {
                setSelectedCurriculum(value)
                if (value === 'any') setSearchScope('all_approved')
                clearSearchResult()
              }}>
                <SelectTrigger aria-label="Syllabus context"><SelectValue placeholder="Any approved syllabus" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any approved syllabus</SelectItem>
                  {curricula.map((item) => <SelectItem key={item.uuid} value={item.uuid}>{item.subject} · {item.level} · v{item.revision}</SelectItem>)}
                </SelectContent>
              </Select>
            </label>
            <label className="grid gap-1.5 text-xs font-semibold text-slate-700">
              Search scope
              <Select value={searchScope} onValueChange={(value) => {
                setSearchScope(value as typeof searchScope)
                clearSearchResult()
              }}>
                <SelectTrigger aria-label="Search scope"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all_approved">All approved resources</SelectItem>
                  <SelectItem value="selected_syllabus" disabled={!selectedCurriculum || selectedCurriculum === 'any'}>Resources for this syllabus</SelectItem>
                  <SelectItem value="selected_subject" disabled={!selectedCurriculum || selectedCurriculum === 'any'}>This subject across grades</SelectItem>
                </SelectContent>
              </Select>
            </label>
          </div>
          {selectedLabel && <p className="text-xs text-slate-500">Learning level: {selectedLabel.subject} · {selectedLabel.level} · {selectedLabel.language}. This context does not restrict “All approved resources.”</p>}
          {searchScope === 'selected_syllabus' && <label className="flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" checked={useSourceImages} onChange={(event) => setUseSourceImages(event.target.checked)} />
            Use approved source images in AI explanations when available
          </label>}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button type="submit" disabled={busy || query.trim().length < 2} className="min-w-36 bg-blue-700 hover:bg-blue-800">
              {busy ? <LoaderCircle size={16} className="animate-spin" aria-hidden /> : <Search size={16} aria-hidden />}
              {busy ? 'Searching…' : 'Explore topic'}
            </Button>
            {result?.sources?.length ? (
              <Button type="button" variant="outline" disabled={busy} onClick={() => setFollowUpContext({
                sourceVersionUuids: [...new Set(result.sources.map((source) => source.version_uuid))],
                previousQuestion: result.request.query,
              })}>
                Ask a follow-up using these {new Set(result.sources.map((source) => source.version_uuid)).size} sources
              </Button>
            ) : null}
            {followUpContext && <span role="status" className="text-xs font-medium text-teal-800">Follow-up searches only {followUpContext.sourceVersionUuids.length} selected approved source version(s), with the previous question for context. Change a scope or syllabus to start a fresh topic search.</span>}
          </div>
        </form>
        {message && <p role="status" className="mt-4 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">{message}</p>}
      </section>

      {result && (
        <section className="mt-6 space-y-4" aria-live="polite" aria-label="Topic results">
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${result.coverage === 'confirmed_selected_syllabus' ? 'bg-teal-50 text-teal-800' : 'bg-amber-50 text-amber-800'}`}>
                  {coverageLabels[result.coverage] || coverageLabels.unverified}
                </span>
                {result.selected_curriculum_label && <span className="text-xs text-slate-500">Compared with {result.selected_curriculum_label}</span>}
              </div>
              {result.explanation && <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-700">{result.explanation}</p>}
              {result.ai_unavailable_reason && <p className="mt-2 text-xs text-slate-500">{result.ai_unavailable_reason}</p>}
            </div>
            <div className="shrink-0 text-xs text-slate-500">{result.sources.length} approved passage{result.sources.length === 1 ? '' : 's'}</div>
          </div>

          {result.answer_blocks.length > 0 && (
            <article className="rounded-2xl border border-blue-100 bg-blue-50/70 p-5 sm:p-6">
              <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900"><BookOpenText size={18} className="text-blue-700" aria-hidden /> Source-grounded explanation</h2>
              <div className="mt-3 space-y-3 text-sm leading-7 text-slate-800">
                {result.answer_blocks.map((block, index) => (
                  <div key={`${index}-${block.text}`}>
                    <p>{block.text}{' '}{block.citations.map((reference) => <a key={reference} href={`#source-${reference}`} className="ms-1 rounded bg-white px-1.5 py-0.5 text-xs font-semibold text-blue-800 underline underline-offset-2">[{reference}]</a>)}</p>
                    <blockquote className="mt-2 border-s-2 border-teal-600 ps-3 text-xs leading-5 text-slate-600">Source evidence: “{block.evidence_quote}”</blockquote>
                  </div>
                ))}
              </div>
            </article>
          )}

          {result.sources.length > 0 ? (
            <div className="space-y-3">
              <h2 className="px-1 text-base font-semibold text-slate-900">Source passages</h2>
              {result.sources.map((citation, index) => (
                <article id={`source-${citation.reference}`} key={citation.reference} className="scroll-mt-20 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="grid size-7 place-items-center rounded-full bg-blue-50 text-xs font-bold text-blue-800">{citation.reference}</span>
                        <h3 className="font-semibold text-slate-900">{citation.title}</h3>
                      </div>
                      <p className="mt-2 text-xs text-slate-500">{sourceTypes[citation.source_type] || 'Approved PDF'} · v{citation.version_number} (revision {citation.source_revision}) · {citation.publisher || citation.jurisdiction} {citation.syllabus_edition} · {citation.subject}, {citation.grade} · PDF page {citation.page}{citation.printed_page ? ` · Printed page ${citation.printed_page}` : ''}</p>
                    </div>
                    <div className="flex flex-wrap gap-2 sm:max-w-[45%] sm:justify-end">
                      {result.request.search_scope === 'selected_syllabus'
                        && result.selected_curriculum_uuid === selectedCurriculum
                        && result.sources.findIndex(item => item.version_uuid === citation.version_uuid) === index
                        && (result.status !== 'grounded_answer' || result.request.source_version_uuids.length > 1)
                        && <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => explainSource(citation)}>
                          Explain using this source
                        </Button>}
                      {citation.pdf_url && <Button type="button" variant="outline" size="sm"
                        onClick={() => setPdf({ title: citation.title, page: citation.page,
                          endpoint: `${base}/syllabus-sources/${encodeURIComponent(citation.version_uuid)}/pdf` })}>
                        <ExternalLink size={14} aria-hidden /> Open PDF · p. {citation.page}
                      </Button>}
                    </div>
                  </div>
                  <blockquote className="mt-4 border-s-2 border-teal-600 ps-4 text-sm leading-6 text-slate-700">{citation.excerpt}</blockquote>
                  {result.selected_curriculum_uuid && token && citation.figures?.map((figure) => <SyllabusFigurePreview
                    key={figure.id} endpoint={`${base}/syllabus-sources/${encodeURIComponent(citation.version_uuid)}/figures/${encodeURIComponent(figure.id)}?curriculum_uuid=${encodeURIComponent(result.selected_curriculum_uuid || '')}`}
                    token={token} label={figure.id.startsWith('page-') ? 'View original page' : `View ${figure.id}`} alt={figure.alt_text}
                  />)}
                  <p className="mt-3 text-xs font-medium text-slate-500">{coverageLabels[citation.coverage] || coverageLabels.unverified}</p>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm leading-6 text-amber-950">
              <p className="font-semibold">No sufficient approved source found</p>
              <p className="mt-1">This search did not find approved PDF passages that support an answer. That does not establish whether the topic is in or outside the syllabus.</p>
            </div>
          )}
        </section>
      )}
      {!result && <p className="mt-5 flex items-center gap-2 px-1 text-xs text-slate-500"><BookMarked size={14} aria-hidden /> Searching does not enroll you in a course or change learning records.</p>}
      <SyllabusPdfDialog source={pdf} token={token} onClose={() => setPdf(null)} onAccessLost={pdfAccessLost} />
    </main>
  )
}
