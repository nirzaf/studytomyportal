'use client'

import * as portalApi from '@services/api-sdk/operations.gen'
import type * as Api from '@services/api-sdk/types.gen'
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSWRConfig } from 'swr'
import { useLHSession } from '@components/Contexts/LHSessionContext'
import { Button } from '@components/ui/button'
import AdaptiveLessonProgress, { type LessonRecommendation } from './AdaptiveLessonProgress'
import { Input } from '@components/ui/input'
import { tutorScopeKey } from '@/lib/auth/tutorScope'
import { getAuthenticatedSessionIdentity } from '@/lib/auth/sessionScope'
import {
  AdaptiveRequestError, adaptiveRequest, getCurrentAdaptiveAttempt,
  type AdaptiveAttempt, type AdaptiveReleaseScope, type AttemptPurpose,
} from '@services/studytomy/adaptive'

const purposes = ['diagnostic', 'practice'] as const
const DEFAULT_PURPOSES: readonly AttemptPurpose[] = purposes
type StartOption = Api.LessonAttemptOption
type Answer = { kind: 'number'; value: string } | { kind: 'single_choice'; option_uuid: string } | { kind: 'skip' }
type Submission = { key: string } & ({ answer: Answer } | { end: true })
type Receipt = Pick<Api.DiagnosticReceipt, 'version' | 'status'> & { next_item: AdaptiveAttempt['current_item'] }
type Summary = Pick<Api.DiagnosticSummary, 'coverage_complete' | 'correct_count' | 'scored_count'>

export default function AdaptiveAttemptPanel({ orgUuid, orgSlug, activityUuid, release, onOpenRecommendation, onViewStudySequence,
  purposes: allowedPurposes = DEFAULT_PURPOSES, presentation = 'inline', timeLimitSeconds = null, onCompleted,
}: {
  orgUuid?: string; orgSlug?: string; activityUuid: string; release?: AdaptiveReleaseScope
  purposes?: readonly AttemptPurpose[]
  presentation?: 'inline' | 'checkpoint'
  timeLimitSeconds?: number | null
  onCompleted?: () => void
  onOpenRecommendation?: (_recommendation: LessonRecommendation) => Promise<boolean>
  onViewStudySequence?: () => void
}) {
  const session = useLHSession()
  const token = session?.data?.tokens?.access_token
  if (session?.status !== 'authenticated' || !token || !orgUuid || !activityUuid) return null
  const user = session.data?.user
  const identity = getAuthenticatedSessionIdentity(user?.id ?? user?.user_uuid, session.data)
  const tutorScope = tutorScopeKey(identity, orgUuid, activityUuid, release)
  return <RecoveredAttempts key={JSON.stringify([tutorScope, orgSlug, release?.course_uuid, release?.course_release_uuid])}
    {...{ orgUuid, orgSlug, activityUuid, token, tutorScope, release, onOpenRecommendation, onViewStudySequence,
      allowedPurposes, presentation, timeLimitSeconds, onCompleted }} />
}

function RecoveredAttempts({ orgUuid, orgSlug, activityUuid, token, tutorScope, release, onOpenRecommendation, onViewStudySequence,
  allowedPurposes, presentation, timeLimitSeconds, onCompleted,
}: {
  orgUuid: string; orgSlug?: string; activityUuid: string; token: string; tutorScope: string; release?: AdaptiveReleaseScope
  allowedPurposes: readonly AttemptPurpose[]; presentation: 'inline' | 'checkpoint'; timeLimitSeconds: number | null
  onCompleted?: () => void
  onOpenRecommendation?: (_recommendation: LessonRecommendation) => Promise<boolean>
  onViewStudySequence?: () => void
}) {
  const client = useMemo(() => adaptiveRequest(orgUuid, token), [orgUuid, token])
  const [options, setOptions] = useState<StartOption[]>([])
  const [progressRefreshKey, setProgressRefreshKey] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    const params = new URLSearchParams({ source_activity_uuid: activityUuid, ...release })
    client<StartOption[]>(portalApi.apiLessonAttemptOptions.adaptive({}, `?${params}`), 'GET', undefined, undefined, controller.signal)
      .then(value => { if (!controller.signal.aborted) setOptions(value) })
      .catch(() => { if (!controller.signal.aborted) setOptions([]) })
    return () => controller.abort()
  }, [client, activityUuid, release])
  return <>{presentation === 'inline' && <AdaptiveLessonProgress {...{ client, activityUuid, orgSlug, release, onOpenRecommendation }} refreshKey={progressRefreshKey} />}{allowedPurposes.map(purpose => <RecoveredAttempt key={purpose}
    options={options.filter(option => option.purpose === purpose)} onCompleted={() => {
      setProgressRefreshKey(value => value + 1)
      onCompleted?.()
    }}
    {...{ client, activityUuid, purpose, tutorScope, release, onViewStudySequence, presentation, timeLimitSeconds }} />)}</>
}

function RecoveredAttempt({ client, activityUuid, purpose, options, tutorScope, release, onCompleted, onViewStudySequence,
  presentation, timeLimitSeconds,
}: {
  client: ReturnType<typeof adaptiveRequest>; activityUuid: string; purpose: AttemptPurpose; options: StartOption[]; tutorScope: string
  onCompleted: () => void
  onViewStudySequence?: () => void
  release?: AdaptiveReleaseScope
  presentation: 'inline' | 'checkpoint'; timeLimitSeconds: number | null
}) {
  const { t } = useTranslation()
  const { mutate } = useSWRConfig()
  const refreshTutor = useCallback(() => void mutate(
    key => Array.isArray(key) && key[0] === 'lesson-tutor' && key[1] === tutorScope, undefined, { revalidate: true },
  ), [mutate, tutorScope])
  const [attempt, setAttempt] = useState<AdaptiveAttempt | null>(null)
  const [recovered, setRecovered] = useState(false)
  const [unconfirmedStart, setUnconfirmedStart] = useState<{ uuid: string; key: string } | null>(null)
  const [answer, setAnswer] = useState('')
  const [help, setHelp] = useState(false)
  const [busy, setBusy] = useState(false)
  const [retry, setRetry] = useState<Submission | null>(null)
  const [confirmEnd, setConfirmEnd] = useState(false)
  const [summary, setSummary] = useState<Summary>()
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [timerState, setTimerState] = useState<{ key: string; remaining: number } | null>(null)
  const [untimedItemKey, setUntimedItemKey] = useState<string | null>(null)
  const requests = useRef<AbortController | null>(null)
  const sending = useRef(false)
  const alert = useRef<HTMLDivElement>(null)
  const keepWorking = useRef<HTMLButtonElement>(null)
  const endButton = useRef<HTMLButtonElement>(null)
  const label = useId()

  useEffect(() => {
    const lifetime = new AbortController()
    requests.current = lifetime
    queueMicrotask(() => {
      if (lifetime.signal.aborted) return
      setBusy(false)
      setRecovered(false)
      setUnconfirmedStart(null)
      setAnswer('')
      setHelp(false)
      setRetry(null)
      setConfirmEnd(false)
      setSummary(undefined)
      setError('')
      setNotice('')
    })
    getCurrentAdaptiveAttempt(client, activityUuid, purpose, lifetime.signal, release?.course_release_uuid).then(current => {
      if (lifetime.signal.aborted) return
      setAttempt(current)
      setRecovered(true)
      if (current?.status === 'active') refreshTutor()
    }).catch(() => {
      if (!lifetime.signal.aborted) setAttempt(null)
    })
    return () => { lifetime.abort(); requests.current = null; sending.current = false }
  }, [client, activityUuid, purpose, release, refreshTutor])
  useEffect(() => { if (error) alert.current?.focus() }, [error])

  const currentItemUuid = attempt?.current_item?.uuid
  const timerKey = attempt?.uuid && currentItemUuid ? `${attempt.uuid}:${currentItemUuid}` : null
  const continueUntimed = timerKey !== null && untimedItemKey === timerKey
  const timerEligible = presentation === 'checkpoint' && purpose === 'practice'
    && attempt?.status === 'active' && timerKey !== null && timeLimitSeconds !== null
  useEffect(() => {
    if (!timerEligible || continueUntimed || !timerKey || timeLimitSeconds === null) {
      const reset = window.setTimeout(() => setTimerState(null), 0)
      return () => window.clearTimeout(reset)
    }
    const deadline = Date.now() + timeLimitSeconds * 1000
    const update = () => setTimerState({
      key: timerKey,
      remaining: Math.max(0, Math.ceil((deadline - Date.now()) / 1000)),
    })
    const initial = window.setTimeout(update, 0)
    const timer = window.setInterval(update, 250)
    return () => {
      window.clearTimeout(initial)
      window.clearInterval(timer)
    }
  }, [timerEligible, timerKey, timeLimitSeconds, continueUntimed])

  const remainingSeconds = !continueUntimed && timerKey && timerState?.key === timerKey
    ? timerState.remaining : null
  const timerExpired = remainingSeconds === 0

  async function start(uuid: string) {
    const lifetime = requests.current
    if (!lifetime || sending.current || attempt || !options.some(option => option.uuid === uuid)) return
    const key = unconfirmedStart?.uuid === uuid ? unconfirmedStart.key : crypto.randomUUID()
    sending.current = true
    setBusy(true)
    setError('')
    try {
      const fields = purpose === 'diagnostic'
        ? { diagnostic_revision_uuid: uuid, course_release_uuid: release?.course_release_uuid }
        : { concept_uuid: uuid, mode: 'supported', ...release }
      const current = await client<AdaptiveAttempt>((purpose === 'diagnostic' ? portalApi.apiStartDiagnostic : portalApi.apiStartPractice).adaptive({}), 'POST', {
        source_activity_uuid: activityUuid, ...fields,
      }, key, lifetime.signal)
      if (lifetime.signal.aborted) return
      setAttempt(current)
      refreshTutor()
      setUnconfirmedStart(null)
    } catch (reason) {
      if (lifetime.signal.aborted) return
      if (reason instanceof AdaptiveRequestError && [401, 403, 404, 409, 422].includes(reason.status)) {
        setUnconfirmedStart(null)
        const current = await getCurrentAdaptiveAttempt(client, activityUuid, purpose, lifetime.signal, release?.course_release_uuid).catch(() => null)
        if (lifetime.signal.aborted) return
        setAttempt(current)
        refreshTutor()
        if (!current) setError(reason.message)
      } else {
        setUnconfirmedStart({ uuid, key })
        setError(t('adaptiveLearner.startUnconfirmed', 'The start could not be confirmed. Retry the same attempt.'))
      }
    } finally {
      if (!lifetime.signal.aborted) { sending.current = false; setBusy(false) }
    }
  }

  const item = attempt?.current_item
  async function submit(operation: Submission) {
    const lifetime = requests.current
    if (!attempt || attempt.status !== 'active' || (!item && 'answer' in operation) || sending.current || !lifetime) return
    sending.current = true
    setBusy(true)
    setError('')
    setNotice('')
    try {
      if ('end' in operation) {
        const ended = await client<AdaptiveAttempt>(portalApi.apiAbandonDiagnostic.adaptive({ attempt_uuid: attempt.uuid }), 'POST', {
          expected_version: attempt.version, reason: 'leave_assessment',
        }, operation.key, lifetime.signal)
        if (lifetime.signal.aborted) return
        setAttempt(ended)
        refreshTutor()
        setAnswer('')
        setHelp(false)
        setRetry(null)
        setConfirmEnd(false)
        setNotice(t('adaptiveLearner.ended', 'Attempt ended.'))
        return
      }
      const receipt = await client<Receipt>(portalApi.apiRespondToDiagnostic.adaptive({ attempt_uuid: attempt.uuid }), 'POST', {
        item_uuid: item?.uuid, expected_version: attempt.version,
        response: operation.answer, declared_external_help: help,
      }, operation.key, lifetime.signal)
      if (lifetime.signal.aborted) return
      if (receipt.status === 'active' && !receipt.next_item) {
        const current = await getCurrentAdaptiveAttempt(client, activityUuid, purpose, lifetime.signal, release?.course_release_uuid).catch(() => null)
        if (lifetime.signal.aborted) return
        setAttempt(current)
      } else {
        setAttempt({ ...attempt, version: receipt.version, status: receipt.status, current_item: receipt.next_item })
        if (receipt.status !== 'active') refreshTutor()
      }
      setAnswer('')
      setHelp(false)
      setRetry(null)
      setNotice(t('adaptiveLearner.saved', 'Response saved.'))
      if (receipt.status === 'completed') {
        onCompleted()
        const result = await client<Summary>(portalApi.apiReadDiagnosticSummary.adaptive({ attempt_uuid: attempt.uuid }), 'GET', undefined, undefined, lifetime.signal).catch(() => null)
        if (!lifetime.signal.aborted && result) setSummary(result)
      }
    } catch (reason) {
      if (lifetime.signal.aborted) return
      if (reason instanceof AdaptiveRequestError && [401, 403, 404, 409].includes(reason.status)) {
        setAttempt(null)
        setAnswer('')
        setRetry(null)
        setConfirmEnd(false)
        const current = await getCurrentAdaptiveAttempt(client, activityUuid, purpose, lifetime.signal, release?.course_release_uuid).catch(() => null)
        if (!lifetime.signal.aborted) { setAttempt(current); refreshTutor() }
      } else if (!(reason instanceof AdaptiveRequestError) || reason.status >= 500 || reason.status === 429) {
        setRetry(operation)
        setError('end' in operation
          ? t('adaptiveLearner.endUnconfirmed', 'Ending the attempt could not be confirmed. Retry the same request.')
          : t('adaptiveLearner.unconfirmed', 'Save could not be confirmed. Retry the same response.'))
      } else {
        setRetry(null)
        setError(t('adaptiveLearner.invalid', 'Check your response and try again.'))
      }
    } finally {
      if (!lifetime.signal.aborted) { sending.current = false; setBusy(false) }
    }
  }

  if (!attempt && (!recovered || options.length === 0)) return null
  const canAnswer = item?.allowed_actions.includes('answer')
  return <section aria-labelledby={label} className="mt-4 rounded-lg border bg-card p-4 text-card-foreground">
    <h2 id={label} className="font-semibold">{purpose === 'diagnostic'
      ? t('adaptiveLearner.diagnostic', 'Lesson diagnostic')
      : t('adaptiveLearner.practice', 'Lesson practice')}</h2>
    <p role="status" className="text-sm">{busy ? t('adaptiveLearner.working', 'Updating attempt…') : notice}</p>
    {presentation === 'checkpoint' && remainingSeconds !== null && <p role="timer" aria-live="off" className="text-sm font-medium">
      {t('adaptiveLearner.timeRemaining', 'Time remaining: {{seconds}} seconds', { seconds: remainingSeconds })}
    </p>}
    {presentation === 'checkpoint' && timerExpired && !continueUntimed && <div className="my-2 space-y-2" role="status">
      <p className="text-sm">{t('adaptiveLearner.timeExpired', 'Time is up. Your response has not been submitted or scored.')}</p>
      <Button type="button" variant="outline" className="min-h-11" onClick={() => {
        if (timerKey) setUntimedItemKey(timerKey)
      }}>{t('adaptiveLearner.continueUntimed', 'Continue without a timer')}</Button>
    </div>}
    {error && <div ref={alert} role="alert" tabIndex={-1} className="my-2 text-sm text-destructive">{error}</div>}
    {summary && <p className="mt-2 text-sm">
      {purpose === 'diagnostic' && !summary.coverage_complete
        ? t('adaptiveLearner.partial', 'The diagnostic ended with incomplete coverage.')
        : t('adaptiveLearner.completed', 'Attempt completed.')}
      {summary.correct_count !== null && summary.scored_count !== null && <span className="ms-2">
        {t('adaptiveLearner.result', '{{correct}} of {{scored}} scored responses were correct.', {
          correct: summary.correct_count, scored: summary.scored_count,
        })}
      </span>}
    </p>}
    {purpose === 'diagnostic' && attempt?.status === 'completed' && onViewStudySequence &&
      <Button type="button" variant="outline" className="mt-3 min-h-11" onClick={onViewStudySequence}>
        {t('adaptiveLearner.viewStudySequence', 'View study sequence')}
      </Button>}
    {!attempt && <ul className="mt-3 grid gap-2">
      {options.map(option => <li key={option.uuid}>
        <Button type="button" variant="outline" className="min-h-11 h-auto whitespace-normal text-start"
          disabled={busy || Boolean(unconfirmedStart && unconfirmedStart.uuid !== option.uuid)} onClick={() => void start(option.uuid)}>
          {unconfirmedStart?.uuid === option.uuid
            ? t('adaptiveLearner.retryStart', 'Retry starting {{label}}', { label: option.label })
            : t('adaptiveLearner.start', 'Start {{label}}', { label: option.label })}
        </Button>
      </li>)}
    </ul>}
    {attempt?.status === 'active' && item && <form key={item.uuid} className="mt-3" onSubmit={event => {
      event.preventDefault()
      if (!canAnswer || !answer.trim() || retry || confirmEnd || (timerExpired && !continueUntimed)) return
      void submit({ key: crypto.randomUUID(), answer: item.question.kind === 'number'
        ? { kind: 'number', value: answer.trim() } : { kind: 'single_choice', option_uuid: answer } })
    }}>
      <fieldset disabled={busy || Boolean(retry) || confirmEnd || (timerExpired && !continueUntimed)} className="space-y-2">
        <legend className="whitespace-pre-wrap break-words font-medium">{item.question.prompt}</legend>
        {item.question.kind === 'number' ? <label className="block text-sm">
          {t('adaptiveLearner.answer', 'Your answer')} {item.question.unit && <span>({item.question.unit})</span>}
          <Input className="mt-1 min-h-11" inputMode="decimal" value={answer} onChange={event => setAnswer(event.target.value)} />
        </label> : item.question.options?.map(option => <label key={option.option_uuid} className="flex min-h-11 items-center gap-2">
          <input type="radio" name={`answer-${item.uuid}`} value={option.option_uuid}
            checked={answer === option.option_uuid} onChange={() => setAnswer(option.option_uuid)} />
          <span>{option.text}</span>
        </label>)}
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input type="checkbox" checked={help} onChange={event => setHelp(event.target.checked)} />
          {t('adaptiveLearner.help', 'I used help outside this activity.')}
        </label>
        <div className="flex flex-wrap gap-2">
          {canAnswer && <Button className="min-h-11" disabled={!answer.trim() || (timerExpired && !continueUntimed)}>{t('adaptiveLearner.save', 'Save response')}</Button>}
          {item.allowed_actions.includes('skip') && <Button type="button" variant="outline" className="min-h-11"
            disabled={timerExpired && !continueUntimed}
            onClick={() => void submit({ key: crypto.randomUUID(), answer: { kind: 'skip' } })}>
            {t('adaptiveLearner.skip', 'Skip question')}
          </Button>}
        </div>
      </fieldset>
    </form>}
    {attempt?.status === 'active' && <div className="mt-3">
      {retry ? <Button type="button" variant="outline" className="min-h-11" disabled={busy} onClick={() => void submit(retry)}>
        {'end' in retry ? t('adaptiveLearner.retryEnd', 'Retry ending attempt') : t('adaptiveLearner.retry', 'Retry save')}
      </Button> : confirmEnd ? <div className="space-y-2">
        <p className="text-sm">{t('adaptiveLearner.endConfirm', 'Ending this attempt closes it. Saved responses will be kept.')}</p>
        <div className="flex flex-wrap gap-2">
          <Button ref={keepWorking} type="button" variant="outline" className="min-h-11" disabled={busy} onClick={() => {
            setConfirmEnd(false)
            requestAnimationFrame(() => endButton.current?.focus())
          }}>
            {t('adaptiveLearner.keepAttempt', 'Keep working')}
          </Button>
          <Button type="button" variant="destructive" className="min-h-11" disabled={busy} onClick={() => void submit({ key: crypto.randomUUID(), end: true })}>
            {t('adaptiveLearner.confirmEnd', 'End this attempt')}
          </Button>
        </div>
      </div> : <Button ref={endButton} type="button" variant="outline" className="min-h-11" disabled={busy} onClick={() => {
        setConfirmEnd(true)
        requestAnimationFrame(() => keepWorking.current?.focus())
      }}>
        {t('adaptiveLearner.endAttempt', 'End attempt')}
      </Button>}
    </div>}
  </section>
}
