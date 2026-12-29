'use client'

import type * as Api from '@services/api-sdk/types.gen'
import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from 'react'
import { BookOpen } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import useSWR from 'swr'
import { useLHSession } from '@components/Contexts/LHSessionContext'
import { Button } from '@components/ui/button'
import SyllabusFigurePreview from '@components/Studytomy/SyllabusFigurePreview'
import { tutorScopeKey } from '@/lib/auth/tutorScope'
import { getAuthenticatedSessionIdentity } from '@/lib/auth/sessionScope'
import { AdaptiveRequestError, adaptiveRequest, type AdaptiveRequest } from '@services/studytomy/adaptive'

type Action = Api.TutorTurnCreate['action']
type Options = Api.TutorOptions & Required<Pick<Api.TutorOptions, 'actions' | 'reason' | 'practice_attempt_uuid'>>
type Session = Pick<Api.TutorSessionRead, 'uuid' | 'activity_uuid' | 'version' | 'closed_at'>
type Operation = Pick<Api.TutorTurnCreate, 'operation_uuid' | 'expected_version' | 'action'>
type Stored = { session: Session; operation?: Operation }
const feedbackIssues = ['inaccurate', 'unclear', 'unsafe'] as const
type FeedbackIssue = typeof feedbackIssues[number]
type FeedbackReceipt = Api.TutorFeedbackReceipt
type ReleaseScope = Pick<Api.TopicScope, 'course_uuid' | 'course_release_uuid'>
type SyllabusEvidence = { endpoint: string; token: string }

type Turn = Omit<Api.TutorTurnRead, 'result'> & {
  result: (Api.TeachingResult & Required<Pick<Api.TeachingResult, 'check_prompt' | 'context_limited' | 'hint_level'>>) | null
}

type Resume = Omit<Api.TutorSessionResume, 'latest_turn' | 'session'> & { session: Session; latest_turn: Turn | null }

export function useLessonTutor(
  orgUuid: string | undefined,
  activityUuid: string,
  release?: ReleaseScope,
) {
  const session = useLHSession()
  const token = session?.data?.tokens?.access_token
  const user = session?.data?.user
  const identity = getAuthenticatedSessionIdentity(user?.id ?? user?.user_uuid, session?.data)
  const key = session?.status === 'authenticated' && token && orgUuid && activityUuid
    ? tutorScopeKey(identity, orgUuid, activityUuid, release) : null
  const client = useMemo(() => key && orgUuid && token ? adaptiveRequest(orgUuid, token) : null, [key, orgUuid, token])
  const optionRequests = useRef(new Map<AdaptiveRequest, Set<AbortController>>())
  useEffect(() => {
    const requests = optionRequests.current
    return () => {
      if (!client) return
      for (const request of requests.get(client) ?? []) request.abort()
      requests.delete(client)
    }
  }, [client])
  const { data, error, mutate } = useSWR<Options>(key && client ? ['lesson-tutor', key, client] : null,
    async () => {
      if (!client) throw new Error('Lesson guidance is unavailable.')
      const controller = new AbortController()
      const pending = optionRequests.current.get(client) ?? new Set<AbortController>()
      optionRequests.current.set(client, pending)
      pending.add(controller)
      try {
        return await client<Options>(
          `me/tutor-options?${new URLSearchParams({
            activity_uuid: activityUuid,
            ...(release && {
              course_uuid: release.course_uuid,
              course_release_uuid: release.course_release_uuid,
            }),
          })}`,
          'GET', undefined, undefined, controller.signal,
        )
      } finally {
        pending.delete(controller)
      }
    },
    { shouldRetryOnError: false },
  )
  return { client, key, options: error ? undefined : data, error: Boolean(error), release, refreshOptions: mutate }
}

function loadStored(key: string, activityUuid: string): Stored | undefined {
  try {
    const value: Stored = JSON.parse(sessionStorage.getItem(key) ?? 'null')
    return value?.session.activity_uuid === activityUuid && !value.session.closed_at ? value : undefined
  } catch {
    return undefined
  }
}

export function LessonTutorContent({ tutor, activityUuid, syllabusEvidence }: {
  tutor: ReturnType<typeof useLessonTutor>
  activityUuid: string
  syllabusEvidence?: SyllabusEvidence
}) {
  const { t } = useTranslation()
  const { options, client, key, error, release, refreshOptions } = tutor
  if (!client || !key || !options || options.mode !== 'guided') {
    const assessment = options?.reason === 'assessment_in_progress'
    return <p role="status" className="text-sm">
      {assessment ? t('ai.guided.assessment', 'Finish the assessment before opening guidance.')
        : error || !key || options ? t('ai.guided.unavailable', 'Lesson guidance is unavailable.')
        : t('ai.guided.loading', 'Checking lesson guidance…')}
    </p>
  }
  const sessionKey = `lesson-tutor:${key}:${options.practice_attempt_uuid ?? ''}`
  return <GuidedLesson key={sessionKey} {...{ client, activityUuid, options, sessionKey, release, refreshOptions, syllabusEvidence }} />
}

function GuidedLesson({ client, activityUuid, options, sessionKey, release, refreshOptions, syllabusEvidence }: {
  client: AdaptiveRequest; activityUuid: string; options: Options; sessionKey: string
  release?: ReleaseScope
  syllabusEvidence?: SyllabusEvidence
  refreshOptions: () => Promise<Options | undefined>
}) {
  const { t } = useTranslation()
  const heading = useId()
  const [stored, setStored] = useState(() => loadStored(sessionKey, activityUuid))
  const [turn, setTurn] = useState<Turn>()
  const [loadedSession, setLoadedSession] = useState<string>()
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const [missing, setMissing] = useState(false)
  const active = useRef<AbortController | null>(null)

  useEffect(() => () => {
    active.current?.abort()
    active.current = null
  }, [client])

  function save(value?: Stored) {
    setStored(value)
    try {
      if (value) sessionStorage.setItem(sessionKey, JSON.stringify(value))
      else sessionStorage.removeItem(sessionKey)
    } catch { /* Recovery is still available until this panel is closed. */ }
  }

  function accept(receipt: Turn, snapshot: Stored) {
    setLoadedSession(snapshot.session.uuid)
    setTurn(receipt)
    setStatus('')
    if (receipt.state === 'running') return
    save({ session: { ...snapshot.session, version: receipt.session_version } })
    void refreshOptions().catch(() => undefined)
  }

  async function execute(operation: (_signal: AbortSignal) => Promise<void>, recoverable: boolean) {
    if (active.current) return
    const controller = new AbortController()
    active.current = controller
    setBusy(true)
    setMissing(false)
    setStatus('')
    try {
      await operation(controller.signal)
    } catch (error) {
      if (controller.signal.aborted) return
      if (error instanceof AdaptiveRequestError && error.code === 'ASSESSMENT_IN_PROGRESS') {
        save()
        setTurn(undefined)
        setStatus(t('ai.guided.assessment', 'Finish the assessment before opening guidance.'))
      } else if (recoverable && stored && error instanceof AdaptiveRequestError
        && (error.code === 'STALE_VERSION' || error.code === 'GUIDANCE_TURN_RUNNING')) {
        save({ session: stored.session })
        setLoadedSession(undefined)
        setTurn(undefined)
        setStatus(t('ai.guided.updated', 'The session changed. Resume guidance to load the latest response.'))
      } else if (recoverable && error instanceof AdaptiveRequestError && error.status === 404) {
        setMissing(true)
        setStatus(t('ai.guided.missing', 'No turn receipt was found. Retry the same request or end guidance.'))
      } else {
        setStatus(recoverable
          ? t('ai.guided.unknown', 'The request could not be confirmed. Check its status before continuing.')
          : t('ai.guided.unavailable', 'Lesson guidance is unavailable.'))
      }
    } finally {
      if (!controller.signal.aborted) {
        active.current = null
        setBusy(false)
      }
    }
  }

  async function start() {
    await execute(async signal => {
      const session = await client<Session>('me/tutor-sessions', 'POST', {
        activity_uuid: activityUuid,
        ...(release && {
          course_uuid: release.course_uuid,
          course_release_uuid: release.course_release_uuid,
        }),
        ...(options.practice_attempt_uuid && { practice_attempt_uuid: options.practice_attempt_uuid }),
      }, undefined, signal)
      if (!signal.aborted) {
        setTurn(undefined)
        setLoadedSession(session.uuid)
        save({ session })
      }
    }, false)
  }

  async function resume(sessionUuid: string) {
    await execute(async signal => {
      try {
        const saved = await client<Resume>(`me/tutor-sessions/${encodeURIComponent(sessionUuid)}/resume`,
          'GET', undefined, undefined, signal)
        if (!signal.aborted && saved.session.uuid === sessionUuid && saved.session.activity_uuid === activityUuid) {
          save({ session: saved.session })
          setLoadedSession(sessionUuid)
          setTurn(saved.latest_turn ?? undefined)
        }
      } catch (error) {
        if (signal.aborted) return
        if (error instanceof AdaptiveRequestError && (error.status === 404 || error.code === 'STALE_VERSION')) {
          save()
          setLoadedSession(undefined)
          setTurn(undefined)
          setStatus(t('ai.guided.sessionExpired', 'The saved guidance session is no longer available.'))
          void refreshOptions().catch(() => undefined)
          return
        }
        throw error
      }
    }, false)
  }

  async function submit(action: Action, retry = false) {
    if (!stored || active.current) return
    const operation = retry ? stored.operation : {
      operation_uuid: crypto.randomUUID(), expected_version: stored.session.version, action,
    }
    if (!operation) return
    const snapshot = { session: stored.session, operation }
    save(snapshot)
    setTurn(undefined)
    await execute(async signal => {
      const receipt = await client<Turn>(`me/tutor-sessions/${encodeURIComponent(snapshot.session.uuid)}/turns`,
        'POST', operation, undefined, signal)
      if (signal.aborted) return
      if (receipt.operation_uuid !== operation.operation_uuid) throw new Error('Mismatched receipt')
      accept(receipt, snapshot)
    }, true)
  }

  async function recover() {
    if (!stored?.operation) return
    const snapshot = stored
    const operationUuid = stored.operation.operation_uuid
    await execute(async signal => {
      const receipt = await client<Turn>(
        `me/tutor-sessions/${encodeURIComponent(snapshot.session.uuid)}/turns/${encodeURIComponent(operationUuid)}`,
        'GET', undefined, undefined, signal,
      )
      if (signal.aborted) return
      if (receipt.operation_uuid !== operationUuid) throw new Error('Mismatched receipt')
      accept(receipt, snapshot)
    }, true)
  }

  async function close() {
    if (!stored) return
    const snapshot = stored.session
    await execute(async signal => {
      await client<Session>(`me/tutor-sessions/${encodeURIComponent(snapshot.uuid)}/close`, 'POST',
        { expected_version: snapshot.version }, undefined, signal)
      if (!signal.aborted) {
        save()
        setLoadedSession(undefined)
        setTurn(undefined)
        setStatus(t('ai.guided.ended', 'Guidance ended.'))
        void refreshOptions().catch(() => undefined)
      }
    }, false)
  }

  const labels = {
    explain: t('ai.guided.explain', 'Explain this concept'),
    hint: t('ai.guided.hint', 'Get a reviewed hint'),
    check_understanding: t('ai.guided.check', 'Check my understanding'),
    deepen_topic: t('ai.guided.deepenTopic', 'Explore this topic further'),
  }
  function sendFeedback(operationUuid: string, issue: FeedbackIssue, signal: AbortSignal) {
    if (!stored) return Promise.reject(new Error("Missing tutor session"))
    return client<FeedbackReceipt>(
      `me/tutor-sessions/${encodeURIComponent(stored.session.uuid)}/feedback`,
      'POST', { turn_uuid: operationUuid, issue_code: issue }, undefined, signal,
    )
  }

  const result = turn?.result
  const resumeSession = stored?.session.uuid ?? options.resume_session_uuid
  const shouldResume = resumeSession && !stored?.operation
    && (loadedSession !== resumeSession || turn?.state === 'running')
  const feedback = busy ? t('ai.guided.working', 'Working on your request…') : status ||
    (turn?.state === 'running' ? t('ai.guided.running', 'Your request is still processing.') :
      turn?.state === 'reconciliation_required' ? t('ai.guided.reconciliation', 'This request could not be confirmed. You can continue with the lesson.') :
      turn?.state === 'completed' && !result ? t('ai.guided.responseUnavailable', 'This response is no longer available.') :
      turn?.state === 'cancelled' || turn?.state === 'failed' ? t('ai.guided.unavailable', 'Lesson guidance is unavailable.') : '')
  return <section aria-labelledby={heading} className="min-h-0 flex-1 space-y-3 overflow-y-auto [overflow-wrap:anywhere]">
    <h2 id={heading} className="text-base font-semibold text-foreground">{t('ai.guided.title', 'Guided lesson help')}</h2>
    <div aria-live="polite" className="space-y-1 text-sm text-muted-foreground">
      {typeof options.remaining_turns === 'number' && <p>{t(
        'ai.guided.remaining', 'Guidance turns remaining in the last-24-hour allowance: {{count}}',
        { count: options.remaining_turns },
      )}</p>}
      {options.assistance_status === 'reviewed_only' && <p>{t(
        'ai.guided.reviewedOnly', 'Reviewed guidance is available.',
      )}</p>}
      {options.assistance_status === 'unavailable' && <p>{t(
        'ai.guided.providerUnavailable', 'AI guidance is unavailable. You can continue with the lesson.',
      )}</p>}
      {options.assistance_status === 'exhausted' && <p>{t(
        'ai.guided.allowanceExhausted', 'You have reached the guidance limit. You can continue with the lesson.',
      )}</p>}
    </div>
    <div className="flex flex-wrap gap-2">
      {!stored && !resumeSession && options.actions.length > 0 && <Button className="min-h-11" disabled={busy} onClick={() => void start()}>
        {t('ai.guided.start', 'Start guidance')}
      </Button>}
      {shouldResume && <Button className="min-h-11" disabled={busy} onClick={() => void resume(resumeSession)}>
        {turn?.state === 'running' ? t('ai.guided.recover', 'Check request status') : t('ai.guided.resume', 'Resume guidance')}
      </Button>}
      {stored && !stored.operation && !shouldResume && options.actions.map(action =>
        <Button key={action} className="min-h-11 whitespace-normal" disabled={busy} onClick={() => void submit(action)}>
          {labels[action]}
        </Button>)}
      {stored?.operation && <Button className="min-h-11" disabled={busy} onClick={() => void recover()}>
        {t('ai.guided.recover', 'Check request status')}
      </Button>}
      {missing && stored?.operation && <Button className="min-h-11" disabled={busy}
        onClick={() => { if (stored.operation) void submit(stored.operation.action, true) }}>
        {t('ai.guided.retry', 'Retry same request')}
      </Button>}
      {stored && <Button variant="secondary" className="min-h-11" disabled={busy}
        onClick={() => void close()}>
        {t('ai.guided.close', 'End guidance')}
      </Button>}
    </div>
    <p role="status" aria-atomic="true" className="text-sm text-muted-foreground">{feedback}</p>
    {result && <div aria-live="polite" className="space-y-3 rounded-xl border border-border bg-background p-4 text-[15px] leading-7 text-foreground">
      {(result.fallback_used || result.hint_level !== null || result.context_limited) && <div className="flex flex-wrap gap-1.5 text-xs font-semibold leading-5">
        {result.fallback_used && <p className="rounded-full bg-secondary px-2.5 py-0.5 text-secondary-foreground">{t('ai.guided.reviewed', 'Reviewed guidance')}</p>}
        {result.hint_level !== null && <p className="rounded-full bg-secondary px-2.5 py-0.5 text-secondary-foreground">{t('ai.guided.assisted', 'Hint {{level}} · Supported practice', { level: result.hint_level })}</p>}
        {result.context_limited && <p className="rounded-full bg-muted px-2.5 py-0.5 text-muted-foreground">{t('ai.guided.limited', 'This response used a limited lesson excerpt.')}</p>}
      </div>}
      <p className="whitespace-pre-wrap"><bdi>{result.message}</bdi></p>
      {result.source_quote && <figure className="space-y-2 rounded-lg bg-secondary/60 p-3 text-sm leading-6 ring-1 ring-inset ring-border">
        <figcaption className="flex items-start gap-1.5 text-xs font-semibold text-foreground">
          <BookOpen size={14} aria-hidden="true" className="mt-0.5 shrink-0 text-primary" />
          <span>{result.syllabus_citation
          ? `${result.syllabus_citation.title} · PDF ${result.syllabus_citation.page_start === result.syllabus_citation.page_end
            ? `page ${result.syllabus_citation.page_start}`
            : `pages ${result.syllabus_citation.page_start}–${result.syllabus_citation.page_end}`}`
          : t('ai.guided.sourceExcerpt', 'From this reviewed lesson')}</span></figcaption>
        <blockquote className="whitespace-pre-wrap border-s-2 border-primary/40 ps-3 text-foreground"><bdi>{result.source_quote}</bdi></blockquote>
        {release && syllabusEvidence && result.syllabus_citation?.mapping_uuid
          && result.syllabus_citation.original_page != null && <SyllabusFigurePreview
            key={turn.operation_uuid}
            endpoint={`${syllabusEvidence.endpoint}/${encodeURIComponent(result.syllabus_citation.mapping_uuid)}/page`}
            token={syllabusEvidence.token}
            label={t('ai.guided.inspectSyllabusPage', 'Inspect cited PDF page {{page}}', { page: result.syllabus_citation.original_page })}
            alt={t('ai.guided.originalSyllabusPage', 'Original rendering of PDF page {{page}}', { page: result.syllabus_citation.original_page })} />}
      </figure>}
      {result.check_prompt && <p className="rounded-lg bg-accent px-3 py-2 font-medium text-accent-foreground"><bdi>{result.check_prompt}</bdi></p>}
      {stored && turn.state === 'completed' && (
        <TurnFeedback key={turn.operation_uuid} operationUuid={turn.operation_uuid}
          send={sendFeedback} execute={execute} busy={busy} />
      )}
    </div>}
  </section>
}

function TurnFeedback({ operationUuid, send, execute, busy }: {
  operationUuid: string
  send: (_operationUuid: string, _issue: FeedbackIssue, _signal: AbortSignal) => Promise<FeedbackReceipt>
  execute: (_operation: (_signal: AbortSignal) => Promise<void>, _recoverable: boolean) => Promise<void>
  busy: boolean
}) {
  const { t } = useTranslation()
  const fieldId = useId()
  const [open, setOpen] = useState(false)
  const [issue, setIssue] = useState<FeedbackIssue | ''>('')
  const [state, setState] = useState<'ready' | 'retry' | 'received' | 'unavailable'>('ready')
  const problem = state === 'retry'
    ? t('ai.guided.feedbackRetry', 'Feedback could not be confirmed. Retry the same report.')
    : state === 'received'
      ? t('ai.guided.feedbackReceived', 'Feedback received.')
      : state === 'unavailable'
        ? t('ai.guided.feedbackUnavailable', 'Feedback is unavailable for this response.')
        : ''

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!issue) return
    await execute(async signal => {
      try {
        const receipt = await send(operationUuid, issue, signal)
        if (signal.aborted) return
        if (receipt.turn_uuid !== operationUuid || receipt.issue_code !== issue) {
          setState('retry')
          return
        }
        setState('received')
      } catch (error) {
        if (signal.aborted) return
        setState(error instanceof AdaptiveRequestError && [403, 404, 409].includes(error.status)
          ? 'unavailable' : 'retry')
      }
    }, false)
  }

  return <div className="space-y-2 border-t border-border pt-3 text-sm">
    {!open && <Button type="button" variant="secondary" className="min-h-11"
      onClick={() => setOpen(true)} disabled={busy}>
      {t('ai.guided.feedbackOpen', 'Report an issue')}
    </Button>}
    {open && (state === 'ready' || state === 'retry') && <form onSubmit={submit} className="space-y-2">
      <label htmlFor={fieldId} className="block font-semibold">{t('ai.guided.feedbackIssue', 'Issue with this response')}</label>
      <select id={fieldId} value={issue} className="min-h-11 w-full rounded-md border bg-background px-3 text-foreground"
        disabled={busy || state === 'retry'}
        onChange={event => {
          const value = feedbackIssues.find(item => item === event.currentTarget.value)
          setIssue(value ?? '')
        }}>
        <option value="">{t('ai.guided.feedbackSelect', 'Choose an issue')}</option>
        <option value="inaccurate">{t('ai.guided.feedbackInaccurate', 'Inaccurate')}</option>
        <option value="unclear">{t('ai.guided.feedbackUnclear', 'Unclear')}</option>
        <option value="unsafe">{t('ai.guided.feedbackUnsafe', 'Unsafe')}</option>
      </select>
      <Button type="submit" className="min-h-11" disabled={busy || !issue}>
        {state === 'retry' ? t('ai.guided.feedbackRetryButton', 'Retry report') : t('ai.guided.feedbackSubmit', 'Send feedback')}
      </Button>
    </form>}
    {open && <p role="status" aria-atomic="true">{problem}</p>}
  </div>
}
