'use client'

import { type FormEvent, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@components/ui/button'
import { Input } from '@components/ui/input'
import { Textarea } from '@components/ui/textarea'
import { AdaptiveRequestError, type AdaptiveRequest, type Definition, type ReportNextStep } from '@services/studytomy/adaptive'

type ReportReview = {
  course_uuid: string
  review_state: 'current' | 'stale' | 'correction_pending' | 'withdrawn'
  report: {
    uuid: string
    version: number
    status: 'draft' | 'approved' | 'published' | 'withdrawn'
    commentary: string | null
    next_steps?: ReportNextStep[]
    approved_at: string | null
    digest: string
    period_from: string
    period_to: string
    evidence_watermark: number
    summary: {
      native_completions: number
      reviewed_release_completions?: number
      concepts: {
        concept_uuid: string; title: string; independent_correct: number; independent_incorrect: number
        supported_practice: number; unknown: number; pending: number; missing_independent_evidence: boolean
      }[]
    }
  }
  review_requests: { report_version: number; reason: string; count: number }[]
  previous_published_version?: number
  lesson_options?: ReportLessonOption[]
  intervention_suggestions?: ReportInterventionSuggestion[]
  study_action_acknowledgements?: string[]
}

type ReportInterventionSuggestion = {
  concept_uuid: string
  reason: 'independent_error' | 'independence_unverified'
}

const interventionCopy = {
  independent_error: {
    explanation: 'An independent response was incorrect in this period.',
    action: 'Review the error with a worked example, then solve a similar question independently.',
  },
  independence_unverified: {
    explanation: 'This period has responses without verified independent evidence.',
    action: 'Try a similar question independently, then explain your method.',
  },
}

type ReportLessonOption = NonNullable<ReportNextStep['target']> & {
  concept_uuid: string; title: string; released_at: string
}

const targetKey = (target: ReportNextStep['target']) => target ? `${target.release_uuid}/${target.activity_uuid}` : ''

const states = {
  current: 'Current evidence', stale: 'Stale draft or approval',
  correction_pending: 'Correction pending', withdrawn: 'Withdrawn',
}
const changeReasons = {
  evidence_corrected: 'Evidence corrected', disclosure_authority: 'Disclosure authority changed',
  report_error: 'Report error', other: 'Other concern',
}
const reviewReasons: Record<string, string> = {
  evidence_error: 'Incorrect learning evidence', report_inaccurate: 'Inaccurate report',
  privacy_concern: 'Privacy concern', other: 'Other concern',
}

export default function StaffReportReview({ client, courseUuid, curricula }: {
  client: AdaptiveRequest; courseUuid: string; curricula: Definition[]
}) {
  const { t } = useTranslation()
  const [loaded, setLoaded] = useState<{ client: AdaptiveRequest; courseUuid: string; review: ReportReview }>()
  const review = loaded?.client === client && loaded.courseUuid === courseUuid ? loaded.review : undefined
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const active = useRef<AbortController | null>(null)

  useEffect(() => {
    const clear = () => {
      active.current?.abort()
      active.current = null
      setLoaded(undefined)
      setError('')
      setNotice('')
      setBusy(false)
    }
    const hide = () => { if (document.visibilityState === 'hidden') clear() }
    window.addEventListener('pagehide', clear)
    document.addEventListener('visibilitychange', hide)
    return () => {
      active.current?.abort()
      active.current = null
      window.removeEventListener('pagehide', clear)
      document.removeEventListener('visibilitychange', hide)
    }
  }, [client, courseUuid])

  async function run(uuid: string, mutation?: { method: 'PUT' | 'POST'; suffix: string; body?: object }) {
    if (active.current) return
    const running = new AbortController()
    active.current = running
    setBusy(true)
    setError('')
    setNotice('')
    if (!mutation) setLoaded(undefined)
    const path = `staff/reports/${encodeURIComponent(uuid)}`
    try {
      const receipt = mutation && await client<{ deliveries?: { status: string; recipient_count: number }[] }>(
        path + mutation.suffix, mutation.method, mutation.body, undefined, running.signal,
      )
      const next = await client<ReportReview>(path, 'GET', undefined, undefined, running.signal)
      if (running.signal.aborted) return
      if (next.course_uuid !== courseUuid || next.report.uuid !== uuid) {
        setLoaded(undefined)
        setError(t('adaptive.staffReport.unavailable', 'This report is unavailable for this course.'))
        return
      }
      setLoaded({ client, courseUuid, review: next })
      if (receipt?.deliveries) {
        const statuses = receipt.deliveries.map(({ status, recipient_count }) => {
          const labels: Record<string, [string, string]> = {
            provider_accepted: [
              'adaptive.staffReport.delivery.providerAccepted',
              'Accepted by email provider; delivery unconfirmed',
            ],
            queued: ['adaptive.staffReport.delivery.queued', 'Queued; not yet accepted by provider'],
            retry: ['adaptive.staffReport.delivery.retry', 'Retry scheduled after provider did not accept'],
            suppressed: ['adaptive.staffReport.delivery.suppressed', 'Suppressed by current authorization checks'],
            reconciliation_required: [
              'adaptive.staffReport.delivery.outcomeUnknown',
              'Provider outcome unknown; reconciliation is required',
            ],
            dead_letter: ['adaptive.staffReport.delivery.stopped', 'Stopped after repeated delivery failures'],
          }
          const [key, fallback] = labels[status] ?? [`adaptive.staffReport.delivery.${status}`, status]
          const label = t(key, fallback)
          return `${label} ${recipient_count}`
        })
        setNotice(statuses.length
          ? t('adaptive.staffReport.deliveryOutcome', 'Email notice status — {{statuses}}', { statuses: statuses.join(', ') })
          : t('adaptive.staffReport.noNotices', 'There are no email notices for this report version.'))
      } else if (mutation) setNotice(t('adaptive.staffReport.saved', 'Report updated.'))
    } catch (error) {
      if (running.signal.aborted) return
      setLoaded(undefined)
      setError(error instanceof AdaptiveRequestError && error.status === 409
        ? t('adaptive.staffReport.conflict', 'The report changed or is blocked. Open it again. {{detail}}', { detail: error.message })
        : t('adaptive.staffReport.unavailable', 'This report is unavailable for this course.'))
    } finally {
      if (active.current === running) {
        active.current = null
        setBusy(false)
      }
    }
  }

  function open(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const reference = new FormData(event.currentTarget).get('report_reference')
    if (typeof reference === 'string') void run(reference.trim())
  }

  const report = review?.report
  return <details className="rounded-lg border bg-card p-4 sm:p-6">
    <summary className="flex min-h-11 cursor-pointer items-center font-semibold">{t('adaptive.staffReport.title', 'Progress report review')}</summary>
    <StaffReportDirectory
      key={courseUuid}
      client={client}
      courseUuid={courseUuid}
      curricula={curricula.filter(row => row.status === 'published' || row.status === 'retired')}
      disabled={busy}
      open={uuid => { void run(uuid) }}
    />
    <form onSubmit={open} className="my-3 flex flex-wrap items-end gap-3">
      <label className="grid min-w-0 flex-1 gap-1 text-sm font-medium">
        {t('adaptive.staffReport.reference', 'Report reference')}
        <Input name="report_reference" required pattern="report_[0-9a-f\-]{36}" maxLength={43} className="min-h-11" />
      </label>
      <Button type="submit" variant="outline" disabled={busy} className="min-h-11">{t('adaptive.staffReport.open', 'Open report')}</Button>
    </form>
    {busy && <p role="status">{t('adaptive.staffReport.loading', 'Checking report…')}</p>}
    {notice && <p role="status">{notice}</p>}
    {error && <p role="alert" className="text-destructive">{error}</p>}
    {report && review && <div key={report.version} className="space-y-4 border-t pt-4 text-sm">
      <h4 className="font-semibold">{t('adaptive.staffReport.version', 'Version {{version}}', { version: report.version })} · {t(`adaptive.staffReport.state.${review.review_state}`, states[review.review_state])}</h4>
      {review.previous_published_version != null && <p>
        {t('adaptive.staffReport.previousPublishedVersion', 'Previous published version: {{version}}', {
          version: review.previous_published_version,
        })}
      </p>}
      <p>{t('adaptive.staffReport.cutoff', 'Evidence cutoff: {{cutoff}} (UTC)', { cutoff: new Date(report.period_to).toISOString() })}</p>
      <p>{report.approved_at ? t('adaptive.staffReport.approved', 'Approved {{date}}', { date: new Date(report.approved_at).toISOString() }) : t('adaptive.staffReport.unapproved', 'Awaiting approval')}</p>
      <ReportEvidence summary={report.summary} />
      {review.review_requests.length > 0 && <section className="space-y-2">
        <h5 className="font-semibold">{t('adaptive.staffReport.requests', 'Review requests')}</h5>
        <ul className="list-disc ps-5">{review.review_requests.map(request => <li key={`${request.report_version}/${request.reason}`}>
          {t('adaptive.staffReport.requestSummary', 'Version {{version}} · {{reason}} · {{count}}', {
            version: request.report_version, count: request.count,
            reason: t(`adaptive.staffReport.requestReason.${request.reason}`, reviewReasons[request.reason] ?? request.reason),
          })}
        </li>)}</ul>
      </section>}
      {review.review_state === 'current' && report.status === 'draft' ? (
        <ReportEditor report={report} busy={busy} lessonOptions={review.lesson_options ?? []}
          suggestions={review.intervention_suggestions ?? []}
          save={(commentary, next_steps) => void run(report.uuid, {
            method: 'PUT', suffix: '', body: { expected_version: report.version, commentary, next_steps },
          })}
          approve={() => void run(report.uuid, {
            method: 'POST', suffix: '/approve', body: { expected_version: report.version, expected_digest: report.digest },
          })}
          showError={setError} />
      ) : !!report.next_steps?.length && <section className="space-y-1">
        <h5 className="font-semibold">Private learning next steps</h5>
        {review.study_action_acknowledgements && (
          <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => void run(report.uuid)}>
            {t('adaptive.staffReport.refreshActionProgress', 'Refresh action progress')}
          </Button>
        )}
        <ul className="list-disc break-words ps-5">{report.next_steps.map(step => (
          <li key={step.concept_uuid}>
            <strong>{report.summary.concepts.find(concept => concept.concept_uuid === step.concept_uuid)?.title}</strong> {step.action}
            {review.study_action_acknowledgements && <p>
              {review.study_action_acknowledgements.includes(step.concept_uuid)
                ? t('adaptive.staffReport.actionAcknowledged', 'Learner marked done')
                : t('adaptive.staffReport.actionAwaitingAcknowledgement', 'Awaiting learner acknowledgement')}
            </p>}
            {step.target && <p className="text-muted-foreground">{(review.lesson_options ?? []).find(
              option => option.concept_uuid === step.concept_uuid && targetKey(option) === targetKey(step.target),
            )?.title ?? 'Selected lesson is unavailable.'}</p>}
          </li>
        ))}</ul>
      </section>}
      {review.review_state === 'current' && report.status === 'approved' && (
        <Button type="button" variant="outline" disabled={busy} onClick={() => void run(report.uuid, {
          method: 'PUT', suffix: '', body: { expected_version: report.version, commentary: report.commentary },
        })}>Return to draft</Button>
      )}
      {review.review_state === 'current' && report.status === 'approved' && <RecipientRelease
        key={report.uuid + '/' + report.version} client={client} report={report} busy={busy}
        publish={grants => {
          const guardianUuids = grants.filter(id => id.startsWith('rel_'))
          const sharingUuids = grants.filter(id => !id.startsWith('rel_'))
          void run(report.uuid, {
            method: 'POST',
            suffix: '/publish',
            body: {
              expected_version: report.version,
              ...(guardianUuids.length ? { guardian_relationship_uuids: guardianUuids } : {}),
              ...(sharingUuids.length ? { recipient_grant_uuids: sharingUuids } : {}),
            },
          })
        }}
      />}
      {review.review_state === 'current' && report.status === 'published' && (
        <Button type="button" variant="outline" disabled={busy} className="min-h-11" onClick={() => {
          void run(report.uuid, { method: 'POST', suffix: `/notify?expected_version=${report.version}` })
        }}>{t('adaptive.staffReport.notify', 'Request report email notices')}</Button>
      )}
      {['published', 'withdrawn'].includes(report.status) && <form className="space-y-2" onSubmit={event => {
        event.preventDefault()
        const action = (event.nativeEvent as SubmitEvent).submitter?.getAttribute('value')
        const reason = new FormData(event.currentTarget).get('reason')
        if (action !== 'withdraw' && action !== 'supersede') return
        void run(report.uuid, { method: 'POST', suffix: `/${action}`, body: { expected_version: report.version, reason } })
      }}>
        <label className="grid gap-1">{t('adaptive.staffReport.reason', 'Reason for change')}
          <select name="reason" required defaultValue="" disabled={busy} className="min-h-11 rounded-md border bg-background px-3">
            <option value="" disabled>{t('adaptive.choose', 'Choose an option')}</option>
            {Object.entries(changeReasons).map(([key, label]) => <option key={key} value={key}>{t(`adaptive.staffReport.changeReason.${key}`, label)}</option>)}
          </select>
        </label>
        <div className="flex flex-wrap gap-2">
          <Button type="submit" value="supersede" variant="outline" disabled={busy} className="min-h-11">{t('adaptive.staffReport.supersede', 'Create replacement draft')}</Button>
          {report.status === 'published' && <Button type="submit" value="withdraw" variant="destructive" disabled={busy} className="min-h-11">{t('adaptive.staffReport.withdraw', 'Withdraw report')}</Button>}
        </div>
      </form>}
    </div>}
    <DeliveryReconciliationPanel client={client} />
  </details>
}

type OutboxReconciliationItem = {
  uuid: string
  resource_uuid: string
  resource_version: number | null
  version: number
  status: string
  attempt_count: number
  last_error_code: string | null
}

type OutboxReconciliationPage = {
  deliveries: OutboxReconciliationItem[]
  next_cursor: string | null
}

function DeliveryReconciliationPanel({ client }: { client: AdaptiveRequest }) {
  const { t } = useTranslation()
  const [page, setPage] = useState<OutboxReconciliationPage>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')

  async function load(after?: string) {
    setBusy(true)
    setError('')
    try {
      const params = new URLSearchParams({ limit: '25' })
      if (after) params.set('after', after)
      const next = await client<OutboxReconciliationPage>(
        `staff/report-deliveries/reconciliation?${params}`,
        'GET',
      )
      setPage(next)
    } catch {
      setError(t('adaptive.staffReport.reconciliationLoadError', 'Unable to load assigned report delivery reconciliations.'))
    } finally {
      setBusy(false)
    }
  }

  async function resolve(item: OutboxReconciliationItem, form: FormData) {
    const disposition = String(form.get('disposition') || '')
    const evidenceReference = String(form.get('evidence_reference') || '').trim()
    const providerReference = String(form.get('provider_message_reference') || '').trim()
    if (!disposition || !evidenceReference) return
    setBusy(true)
    setError('')
    setStatus('')
    try {
      const result = await client<{ uuid: string; status: string; version: number }>(
        `staff/report-deliveries/${encodeURIComponent(item.uuid)}/reconciliation`,
        'POST',
        {
          expected_version: item.version,
          disposition,
          evidence_reference: evidenceReference,
          ...(disposition === 'accepted' && providerReference ? { provider_message_reference: providerReference } : {}),
        },
        crypto.randomUUID(),
      )
      setStatus(t('adaptive.staffReport.reconciliationSaved', 'Recorded reconciliation outcome: {{status}}.', { status: result.status }))
      await load()
    } catch (failure) {
      setError(failure instanceof AdaptiveRequestError ? failure.message : t('adaptive.staffReport.reconciliationSaveError', 'Unable to record reconciliation outcome.'))
    } finally {
      setBusy(false)
    }
  }

  return <div className="mt-4 space-y-3 border-t pt-4">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h4 className="font-semibold">{t('adaptive.staffReport.reconciliationTitle', 'Delivery reconciliation')}</h4>
      <Button type="button" variant="outline" className="min-h-11" disabled={busy} onClick={() => { void load() }}>
        {t('adaptive.staffReport.loadReconciliation', 'Check pending reconciliations')}
      </Button>
    </div>
    {status && <p role="status" className="text-sm font-medium">{status}</p>}
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    {page && (page.deliveries.length === 0 ? (
      <p className="text-sm text-muted-foreground">{t('adaptive.staffReport.reconciliationEmpty', 'No assigned deliveries require reconciliation.')}</p>
    ) : (
      <div className="space-y-3">
        {page.deliveries.map(item => (
          <form
            key={item.uuid}
            className="space-y-2 rounded-md border p-3"
            onSubmit={event => { event.preventDefault(); void resolve(item, new FormData(event.currentTarget)) }}
          >
            <p className="text-xs font-mono break-all">
              {item.uuid} · Report {item.resource_uuid} (v{item.resource_version ?? '?'}) · Error: {item.last_error_code ?? 'PROVIDER_OUTCOME_UNKNOWN'}
            </p>
            <div className="grid gap-2 sm:grid-cols-3">
              <select name="disposition" required defaultValue="" disabled={busy} className="min-h-11 rounded-md border bg-background px-2 text-sm">
                <option value="" disabled>{t('adaptive.choose', 'Choose outcome')}</option>
                <option value="accepted">Provider confirmed accepted</option>
                <option value="known_unsent">Verified unsent (safe to retry)</option>
                <option value="suppressed">Suppress delivery</option>
                <option value="unknown">Keep unknown</option>
              </select>
              <Input name="evidence_reference" required maxLength={120} disabled={busy} placeholder="Evidence reference (opaque ID)" className="min-h-11" />
              <Input name="provider_message_reference" maxLength={160} disabled={busy} placeholder="Provider message ID (if accepted)" className="min-h-11" />
            </div>
            <Button type="submit" variant="outline" disabled={busy} className="min-h-11">
              {t('adaptive.staffReport.recordReconciliation', 'Record reconciliation')}
            </Button>
          </form>
        ))}
        {page.next_cursor && (
          <Button type="button" variant="outline" className="min-h-11" disabled={busy} onClick={() => { void load(page.next_cursor ?? undefined) }}>
            {t('adaptive.staffReport.moreReconciliation', 'Next reconciliations')}
          </Button>
        )}
      </div>
    ))}
  </div>
}


function ReportEditor({ report, busy, save, approve, showError, lessonOptions, suggestions }: {
  report: ReportReview['report']; busy: boolean; lessonOptions: ReportLessonOption[]
  suggestions: ReportInterventionSuggestion[]
  save: (_commentary: string | null, _steps: ReportNextStep[]) => void
  approve: () => void
  showError: (_message: string) => void
}) {
  const { t } = useTranslation()
  const savedSteps = report.next_steps ?? []
  const [rows, setRows] = useState(() => savedSteps.map((step, id) => ({ id, ...step })))
  const nextRow = useRef(savedSteps.length)
  const concepts = report.summary.concepts
  const maxSteps = Math.min(5, concepts.length)
  const availableSuggestions = suggestions.flatMap(suggestion => {
    const concept = concepts.find(item => item.concept_uuid === suggestion.concept_uuid)
    return concept && !rows.some(row => row.concept_uuid === suggestion.concept_uuid)
      ? [{ ...suggestion, title: concept.title }] : []
  })
  const nextSteps = () => rows.map(({ concept_uuid, action, target }) => ({ concept_uuid, action: action.trim(), target }))

  function addStep(concept_uuid = '', action = '') {
    const id = nextRow.current++
    setRows(values => [...values, { id, concept_uuid, action }])
  }

  function edit(id: number, change: Partial<ReportNextStep>) {
    setRows(values => values.map(row => row.id === id ? { ...row, ...change } : row))
  }

  function moveStep(id: number, direction: -1 | 1) {
    setRows(values => {
      const index = values.findIndex(row => row.id === id)
      const destination = index + direction
      if (index < 0 || destination < 0 || destination >= values.length) return values
      const ordered = [...values]
      ordered[index] = values[destination]
      ordered[destination] = values[index]
      return ordered
    })
  }

  function commentary(form: HTMLFormElement) {
    return String(new FormData(form).get('commentary') ?? '').trim() || null
  }

  return <form className="space-y-3" onSubmit={event => {
    event.preventDefault()
    if (rows.some(row => !row.action.trim())) {
      showError('Enter an action for every next step.')
      return
    }
    save(commentary(event.currentTarget), nextSteps())
  }}>
    <label className="grid gap-1">{t('adaptive.staffReport.commentary', 'Reviewer commentary')}
      <Textarea name="commentary" maxLength={600} defaultValue={report.commentary ?? ''} disabled={busy} />
    </label>
    <fieldset className="space-y-2" disabled={busy}>
      <legend className="font-semibold">Private learning next steps</legend>
      <p className="text-muted-foreground">The learner can read these after publication.</p>
      {!!availableSuggestions.length && <section aria-label="Suggested learning actions" className="space-y-2">
        <h5 className="font-medium">Suggested learning actions</h5>
        <ul className="space-y-2">
          {availableSuggestions.map(suggestion => {
            const { explanation, action } = interventionCopy[suggestion.reason]
            return <li key={suggestion.concept_uuid} className="space-y-1 rounded-md bg-muted p-3">
              <p className="font-medium"><bdi>{suggestion.title}</bdi></p>
              <p className="text-muted-foreground">{explanation}</p>
              <p>{action}</p>
              <Button type="button" variant="outline" disabled={rows.length >= maxSteps}
                aria-label={`Add suggested action for ${suggestion.title}`}
                onClick={() => addStep(suggestion.concept_uuid, action)}>Add suggested action</Button>
            </li>
          })}
        </ul>
      </section>}
      {rows.map((row, index) => {
        const options = lessonOptions.filter(option => option.concept_uuid === row.concept_uuid)
        return <div key={row.id} className="space-y-2 rounded-md border p-3">
        <label className="grid gap-1">Concept
          <select required className="min-h-11 rounded-md border bg-background px-2"
            value={row.concept_uuid} onChange={event => edit(row.id, { concept_uuid: event.target.value, target: undefined })}>
            <option value="" disabled>Choose a concept</option>
            {concepts.map(concept => <option key={concept.concept_uuid} value={concept.concept_uuid}
              disabled={rows.some(other => other.id !== row.id && other.concept_uuid === concept.concept_uuid)}>
              {concept.title}
            </option>)}
          </select>
        </label>
        <label className="grid gap-1">Learning action
          <Input required maxLength={300} value={row.action} onChange={event => edit(row.id, { action: event.target.value })} />
        </label>
        {(options.length > 0 || row.target) && <label className="grid gap-1">Linked lesson
          <select className="min-h-11 rounded-md border bg-background px-2" value={targetKey(row.target)}
            onChange={event => {
              const option = options.find(item => targetKey(item) === event.target.value)
              edit(row.id, { target: option ? { release_uuid: option.release_uuid, activity_uuid: option.activity_uuid } : undefined })
            }}>
            <option value="">Choose automatically</option>
            {row.target && !options.some(item => targetKey(item) === targetKey(row.target))
              && <option value={targetKey(row.target)} disabled>Selected lesson is unavailable</option>}
            {options.map(option => <option key={targetKey(option)} value={targetKey(option)}>
              {option.title} · {option.released_at.slice(0, 10)}
            </option>)}
          </select>
        </label>}
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" disabled={index === 0}
            aria-label={t('adaptive.staffReport.moveStepEarlierAt', 'Move step {{step}} earlier', { step: index + 1 })}
            onClick={() => moveStep(row.id, -1)}>
            {t('adaptive.staffReport.moveStepEarlier', 'Move earlier')}
          </Button>
          <Button type="button" variant="outline" disabled={index === rows.length - 1}
            aria-label={t('adaptive.staffReport.moveStepLaterAt', 'Move step {{step}} later', { step: index + 1 })}
            onClick={() => moveStep(row.id, 1)}>
            {t('adaptive.staffReport.moveStepLater', 'Move later')}
          </Button>
          <Button type="button" variant="outline" onClick={() => setRows(values => values.filter(value => value.id !== row.id))}>
            Remove next step
          </Button>
        </div>
      </div>})}
      <Button type="button" variant="outline" disabled={rows.length >= maxSteps}
        onClick={() => addStep()}>Add next step</Button>
    </fieldset>
    <div className="flex flex-wrap gap-2">
      <Button type="submit" variant="outline" disabled={busy} className="min-h-11">{t('adaptive.staffReport.saveDraft', 'Save report draft')}</Button>
      <Button type="button" className="min-h-11" disabled={busy} onClick={event => {
        const form = event.currentTarget.form
        const proposed = nextSteps()
        if (!form || commentary(form) !== report.commentary || proposed.length !== savedSteps.length ||
          proposed.some((step, index) => step.concept_uuid !== savedSteps[index].concept_uuid || step.action !== savedSteps[index].action
            || targetKey(step.target) !== targetKey(savedSteps[index].target))) {
          showError('Save your commentary and next steps before approving this version.')
          return
        }
        approve()
      }}>{t('adaptive.staffReport.approve', 'Approve reviewed version')}</Button>
    </div>
  </form>
}

type ReportSummary = ReportReview['report']['summary']
type RecipientPreview = {
  uuid: string; version: number; learner_name: string; course_title: string; curriculum_title: string
  period_from: string; period_to: string; evidence_cutoff: string; summary: ReportSummary
}

function ReportEvidence({ summary }: { summary: ReportSummary }) {
  const { t } = useTranslation()
  return <>
      <p>{t('adaptive.staffReport.completion', 'Completed activities updated in this period: {{count}}', { count: summary.native_completions })}</p>
      {summary.reviewed_release_completions != null && (
        <p>Reviewed course releases completed in this period: {summary.reviewed_release_completions}</p>
      )}
      <ul className="grid gap-2">
        {summary.concepts.map(concept => <li key={concept.concept_uuid} className="rounded-md bg-muted p-3">
          <bdi className="font-medium">{concept.title}</bdi>
          <p>{concept.missing_independent_evidence
            ? t('adaptive.staffReport.missing', 'No independent evidence in this period.')
            : t('adaptive.staffReport.independent', 'Independent responses: {{correct}} correct, {{incorrect}} incorrect', { correct: concept.independent_correct, incorrect: concept.independent_incorrect })}</p>
          <p>{t('adaptive.staffReport.otherEvidence', 'Supported practice: {{practice}} · Unknown: {{unknown}} · Pending: {{pending}}', { practice: concept.supported_practice, unknown: concept.unknown, pending: concept.pending })}</p>
        </li>)}
      </ul>
  </>
}

type RecipientOptions = {
  items: { grant_uuid: string; first_name: string; included_in_previous_publication?: boolean }[]
  next_offset: number | null
}

function RecipientRelease({ client, report, busy, publish }: {
  client: AdaptiveRequest; report: ReportReview['report']; busy: boolean; publish: (_grants: string[]) => void
}) {
  const { t } = useTranslation()
  const active = useRef<AbortController | null>(null)
  const [previews, setPreviews] = useState<{ grant: string; firstName: string; projection: RecipientPreview }[]>([])
  const [options, setOptions] = useState<RecipientOptions>()
  const [choice, setChoice] = useState('')
  const [selected, setSelected] = useState('')
  const [checking, setChecking] = useState(false)
  const [error, setError] = useState('')
  const projection = previews.find(item => item.grant === selected)?.projection

  useEffect(() => () => active.current?.abort(), [client])

  async function findRecipients(offset: number) {
    if (active.current || busy) return
    const running = new AbortController()
    active.current = running
    setChecking(true)
    setError('')
    try {
      const params = new URLSearchParams({ expected_version: String(report.version), offset: String(offset) })
      const page = await client<RecipientOptions>(
        `staff/reports/${encodeURIComponent(report.uuid)}/recipients?${params}`, 'GET',
        undefined, undefined, running.signal,
      )
      if (!running.signal.aborted) {
        setOptions(page)
        setChoice('')
      }
    } catch (failure) {
      if (running.signal.aborted) return
      setOptions(undefined)
      setPreviews([])
      setError(failure instanceof AdaptiveRequestError ? failure.message
        : t('adaptive.staffReport.optionsError', 'Recipient options could not be loaded.'))
    } finally {
      if (active.current === running) {
        active.current = null
        setChecking(false)
      }
    }
  }

  async function preview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (active.current || busy || previews.length >= 20) return
    const option = options?.items.find(item => item.grant_uuid === choice)
    if (!option) return
    const grant = option.grant_uuid
    setError('')
    const running = new AbortController()
    active.current = running
    setChecking(true)
    try {
      const candidate = await client<RecipientPreview>(
        `staff/reports/${encodeURIComponent(report.uuid)}/recipient-preview`, 'POST',
        { expected_version: report.version, recipient_grant_uuid: grant }, undefined, running.signal,
      )
      if (running.signal.aborted) return
      if (candidate.uuid !== report.uuid || candidate.version !== report.version) {
        setPreviews([])
        setError(t('adaptive.staffReport.previewStale', 'Open the report again to preview its current version.'))
        return
      }
      setPreviews(items => [...items.filter(item => item.grant !== grant), { grant, firstName: option.first_name, projection: candidate }])
      setSelected(grant)
    } catch (failure) {
      if (running.signal.aborted) return
      if (failure instanceof AdaptiveRequestError) {
        setPreviews(items => failure.code === 'REPORT_RECIPIENT_NOT_AUTHORIZED'
          ? items.filter(item => item.grant !== grant) : [])
        setError(failure.message)
      } else {
        setError(t('adaptive.staffReport.previewError', 'The recipient preview could not be loaded.'))
      }
    } finally {
      if (active.current === running) {
        active.current = null
        setChecking(false)
      }
    }
  }

  return <section className="space-y-3 border-t pt-4">
    <h5 className="font-semibold">{t('adaptive.staffReport.recipients', 'Publication recipients')}</h5>
    <div className="flex flex-wrap gap-2">
      <Button type="button" variant="outline" disabled={busy || checking} className="min-h-11"
        onClick={() => { void findRecipients(0) }}>{t('adaptive.staffReport.findRecipients', 'Find authorized recipients')}</Button>
      {options?.next_offset != null && <Button type="button" variant="outline" disabled={busy || checking} className="min-h-11"
        onClick={() => { void findRecipients(options.next_offset!) }}>{t('adaptive.staffReport.moreRecipients', 'Next recipients')}</Button>}
    </div>
    {checking && <p role="status">{t('adaptive.staffReport.previewing', 'Checking recipients…')}</p>}
    {options && !options.items.length && <p>{t('adaptive.staffReport.noRecipients', 'There are no authorized recipients on this page.')}</p>}
    {!!options?.items.length && <form onSubmit={preview} className="flex flex-wrap items-end gap-2">
      <label className="grid min-w-0 flex-1 gap-1">{t('adaptive.staffReport.recipient', 'Recipient')}
        <select name="sharing_grant" required value={choice} onChange={event => setChoice(event.target.value)}
          disabled={busy || checking || previews.length >= 20} className="min-h-11 min-w-0 rounded-md border bg-background px-3">
          <option value="" disabled>{t('adaptive.choose', 'Choose an option')}</option>
          {options.items.map(item => <option key={item.grant_uuid} value={item.grant_uuid}>
            {item.first_name} · {item.grant_uuid}
            {item.included_in_previous_publication &&
              ` · ${t('adaptive.staffReport.previousRecipient', 'Included in previous publication')}`}
          </option>)}
        </select>
      </label>
      <Button type="submit" variant="outline" disabled={!choice || busy || checking || previews.length >= 20} className="min-h-11">
        {t('adaptive.staffReport.preview', 'Preview recipient')}
      </Button>
    </form>}
    {error && <p role="alert" className="text-destructive">{error}</p>}
    {previews.length > 0 && <>
      <ul className="space-y-2">{previews.map(item => <li key={item.grant} className="flex flex-wrap items-center gap-2">
        <Button type="button" variant="outline" aria-pressed={selected === item.grant} onClick={() => setSelected(item.grant)}
          disabled={busy || checking} className="min-h-11 max-w-full whitespace-normal break-all">{item.firstName} · {item.grant}</Button>
        <Button type="button" variant="ghost" disabled={busy || checking} className="min-h-11" onClick={() => {
          setPreviews(rows => rows.filter(row => row.grant !== item.grant))
        }}>{t('adaptive.staffReport.removeRecipient', 'Remove')}<span className="sr-only"> {item.grant}</span></Button>
      </li>)}</ul>
      {projection && <div className="space-y-3 rounded-md border p-3">
        <h6 className="font-medium">{t('adaptive.staffReport.recipientView', 'Recipient view')}</h6>
        <p><bdi>{projection.learner_name}</bdi> · <bdi>{projection.course_title}</bdi> · <bdi>{projection.curriculum_title}</bdi></p>
        <p>{t('adaptive.staffReport.previewPeriod', '{{from}} to {{to}} (UTC)', { from: projection.period_from, to: projection.period_to })}</p>
        <ReportEvidence summary={projection.summary} />
      </div>}
      <Button type="button" disabled={busy || checking} className="min-h-11" onClick={() => publish(previews.map(item => item.grant))}>
        {t('adaptive.staffReport.publish', 'Publish to selected recipients ({{count}})', { count: previews.length })}
      </Button>
    </>}
  </section>
}


type ReportDirectoryPage = {
  items: { uuid: string; version: number; status: ReportReview['report']['status']; period_from: string; period_to: string; review_request_count?: number }[]
  next_cursor: string | null
}
type ReportScope = { learner: string; revision: string }
type ReportLearnerPage = { items: { learner_uuid: string; first_name: string }[]; next_offset: number | null }

function StaffReportDirectory({ client, courseUuid, curricula, disabled, open }: {
  client: AdaptiveRequest; courseUuid: string; curricula: Definition[]; disabled: boolean; open: (_uuid: string) => void
}) {
  const { t } = useTranslation()
  const [scope, setScope] = useState<ReportScope>({ learner: '', revision: '' })
  const [result, setResult] = useState<{ client: AdaptiveRequest; learner: string; revision: string; page: ReportDirectoryPage }>()
  const [assigned, setAssigned] = useState<{ client: AdaptiveRequest; course: string; revision: string; page: ReportLearnerPage }>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const active = useRef<AbortController | null>(null)
  const operation = useRef<{ input: string; uuid: string } | null>(null)
  const revision = curricula.find(row => row.uuid === scope.revision)?.uuid ?? curricula[0]?.uuid
  const learner = scope.learner.trim()
  const page = result?.client === client && result.learner === learner && result.revision === revision ? result.page : undefined
  const learnerPage = assigned?.client === client && assigned.course === courseUuid && assigned.revision === revision
    ? assigned.page : undefined
  const path = `staff/learners/${encodeURIComponent(learner)}/reports`

  useEffect(() => {
    const clear = () => {
      active.current?.abort()
      active.current = null
      operation.current = null
      setResult(undefined)
      setAssigned(undefined)
      setScope({ learner: '', revision: '' })
      setBusy(false)
      setError('')
    }
    const hide = () => { if (document.visibilityState === 'hidden') clear() }
    window.addEventListener('pagehide', clear)
    document.addEventListener('visibilitychange', hide)
    return () => {
      active.current?.abort()
      active.current = null
      operation.current = null
      window.removeEventListener('pagehide', clear)
      document.removeEventListener('visibilitychange', hide)
    }
  }, [client, courseUuid])

  async function request(action: 'list' | 'create' | 'learners', value?: string | FormData) {
    if (!revision || disabled || active.current || (action !== 'learners' && !learner)) return
    setError('')
    const controller = new AbortController()
    active.current = controller
    setBusy(true)
    try {
      if (action === 'learners') {
        const params = new URLSearchParams({ curriculum_revision_uuid: revision, offset: typeof value === 'string' ? value : '0' })
        const next = await client<ReportLearnerPage>(
          `staff/courses/${encodeURIComponent(courseUuid)}/report-learners?${params}`, 'GET',
          undefined, undefined, controller.signal,
        )
        if (!controller.signal.aborted) setAssigned({ client, course: courseUuid, revision, page: next })
      } else if (action === 'create' && value instanceof FormData) {
        const from = String(value.get('period_from') ?? '')
        const to = String(value.get('period_to') ?? '')
        if (!from || !to || from >= to) {
          setError(t('adaptive.staffReport.periodOrder', 'The end date must be after the start date.'))
          return
        }
        const input = JSON.stringify([learner, revision, from, to])
        if (operation.current?.input !== input) operation.current = { input, uuid: crypto.randomUUID() }
        const draft = await client<{ uuid: string }>(path, 'POST', {
          operation_uuid: operation.current.uuid, curriculum_revision_uuid: revision,
          period_from: `${from}T00:00:00Z`, period_to: `${to}T00:00:00Z`,
        }, undefined, controller.signal)
        if (!controller.signal.aborted) {
          setResult(undefined)
          open(draft.uuid)
        }
      } else {
        const params = new URLSearchParams({ curriculum_revision_uuid: revision, limit: '10' })
        if (typeof value === 'string') params.set('cursor', value)
        const next = await client<ReportDirectoryPage>(`${path}?${params}`, 'GET', undefined, undefined, controller.signal)
        if (!controller.signal.aborted) setResult({ client, learner, revision, page: next })
      }
    } catch (failure) {
      if (controller.signal.aborted) return
      setAssigned(undefined)
      if (action !== 'learners') setResult(undefined)
      setError(failure instanceof AdaptiveRequestError && failure.status === 409
        ? failure.message : action === 'learners'
          ? t('adaptive.staffReport.learnersError', 'Assigned learners are unavailable for this curriculum.')
          : t('adaptive.staffReport.directoryError', 'Reports are unavailable for this learner and curriculum.'))
    } finally {
      if (active.current === controller) {
        active.current = null
        setBusy(false)
      }
    }
  }

  if (!curricula.length) return null
  const locked = busy || disabled
  return <div className="my-3 space-y-3 border-b pb-4">
    <form onSubmit={event => { event.preventDefault(); void request('list') }} className="grid gap-3 sm:grid-cols-2">
      <label className="grid gap-1 text-sm font-medium">{t('adaptive.staffReport.learner', 'Learner reference')}
        <Input required maxLength={100} className="min-h-11" value={scope.learner} disabled={locked}
          onChange={event => { setScope({ ...scope, learner: event.target.value }); setResult(undefined); setError('') }} />
      </label>
      <label className="grid gap-1 text-sm font-medium">{t('adaptive.staffReport.curriculum', 'Curriculum revision')}
        <select className="min-h-11 rounded-md border bg-background px-3" value={revision} disabled={locked}
          onChange={event => { setScope({ ...scope, revision: event.target.value }); setResult(undefined); setAssigned(undefined); setError('') }}>
          {curricula.map(row => (
            <option key={row.uuid} value={row.uuid}>
              {row.label} ({row.status === 'retired'
                ? t('adaptive.status.retired', 'Retired')
                : t('adaptive.status.published', 'Published')})
            </option>
          ))}
        </select>
      </label>
      <Button type="submit" variant="outline" className="min-h-11 justify-self-start" disabled={locked || !learner}>
        {t('adaptive.staffReport.find', 'Find reports')}
      </Button>
      <Button type="button" variant="outline" className="min-h-11 justify-self-start" disabled={locked}
        onClick={() => { void request('learners') }}>
        {t('adaptive.staffReport.findLearners', 'Find assigned learners')}
      </Button>
    </form>
    {learnerPage && <section aria-label={t('adaptive.staffReport.assignedLearners', 'Assigned learners')} className="space-y-2">
      {learnerPage.items.length ? <ul className="space-y-1">
        {learnerPage.items.map(item => <li key={item.learner_uuid}>
          <Button type="button" variant="outline" disabled={locked} className="min-h-11 max-w-full whitespace-normal"
            onClick={() => {
              setScope({ learner: item.learner_uuid, revision: revision ?? '' })
              setAssigned(undefined)
              setResult(undefined)
              setError('')
            }}>
            {item.first_name || t('adaptive.staffReport.unnamedLearner', 'Learner')} · {item.learner_uuid.slice(-8)}
          </Button>
        </li>)}
      </ul> : <p>{t('adaptive.staffReport.learnersEmpty', 'No eligible assigned learners on this page.')}</p>}
      {learnerPage.next_offset !== null && <Button type="button" variant="outline" disabled={locked} className="min-h-11"
        onClick={() => { void request('learners', String(learnerPage.next_offset)) }}>
        {t('adaptive.staffReport.learnersMore', 'Next assigned learners')}
      </Button>}
    </section>}
    {busy && <p role="status">{t('adaptive.staffReport.loading', 'Checking report…')}</p>}
    {error && <p role="alert" className="text-destructive">{error}</p>}
    {page && <div className="space-y-3">
      {page.items.length ? <ul className="space-y-2">{page.items.map(item => <li key={item.uuid} className="rounded-md border p-2">
        <Button type="button" variant="ghost" disabled={locked} className="min-h-11 max-w-full whitespace-normal" onClick={() => open(item.uuid)}>
          {t('adaptive.staffReport.listEntry', '{{from}} to {{to}} · Version {{version}} · {{status}}', {
            from: item.period_from.slice(0, 10), to: item.period_to.slice(0, 10),
            version: item.version, status: t(`adaptive.status.${item.status}`, item.status),
          })}
          {Boolean(item.review_request_count) && <span className="text-muted-foreground">
            {t('adaptive.staffReport.currentRequestCount', 'Review requests for this version: {{count}}', {
              count: item.review_request_count,
            })}
          </span>}
        </Button>
      </li>)}</ul> : <p>{t('adaptive.staffReport.empty', 'There are no reports for this learner and curriculum.')}</p>}
      {page.next_cursor && <Button type="button" variant="outline" className="min-h-11" disabled={locked}
        onClick={() => { void request('list', page.next_cursor ?? undefined) }}>
        {t('adaptive.staffReport.more', 'Next reports')}
      </Button>}
      <form className="grid gap-3 sm:grid-cols-2" onSubmit={event => {
        event.preventDefault()
        void request('create', new FormData(event.currentTarget))
      }}>
        <label className="grid gap-1 text-sm font-medium">{t('adaptive.staffReport.start', 'Start date (UTC)')}
          <Input type="date" name="period_from" required disabled={locked} className="min-h-11" />
        </label>
        <label className="grid gap-1 text-sm font-medium">{t('adaptive.staffReport.end', 'End date, excluded (UTC)')}
          <Input type="date" name="period_to" required disabled={locked} className="min-h-11" />
        </label>
        <Button type="submit" className="min-h-11 justify-self-start" disabled={locked}>
          {t('adaptive.staffReport.create', 'Create report draft')}
        </Button>
      </form>
    </div>}
  </div>
}
