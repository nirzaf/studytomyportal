'use client'

import * as portalApi from '@services/api-sdk/operations.gen'

import type * as Api from '@services/api-sdk/types.gen'
import { type FormEvent, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@components/ui/button'
import { AdaptiveRequestError, adaptiveRequest } from '@services/studytomy/adaptive'

type Evidence = Omit<Required<Api.AssessmentReviewEvidence>, 'passed' | 'evaluator_version'>

type Props = {
  orgUuid: string
  token: string
  courseUuid: string
  assignmentUuid: string
  submissionUuid: string
  attempt: number
  openAttempt: boolean
  onDecision: () => void
}

const deadlineValidationMessages = new Set([
  'The adjusted deadline must be in the future.',
  'The adjustment must extend a scheduled deadline.',
  'The retry deadline must be in the future.',
])
const reviewPolicyBlockers = new Set([
  'POLICY_SCOPE_AMBIGUOUS',
  'POLICY_NOT_APPROVED',
  'POLICY_BODY_INVALID',
  'POLICY_BODY_INCOMPLETE',
  'POLICY_APPROVAL_EVIDENCE_MISSING',
  'POLICY_APPROVER_NO_LONGER_ACTIVE',
])

export default function AssessmentModeration({
  orgUuid, token, courseUuid, assignmentUuid, submissionUuid, attempt, openAttempt, onDecision,
}: Props) {
  const { t } = useTranslation()
  const [evidence, setEvidence] = useState<Evidence>()
  const [message, setMessage] = useState<{ text: string; error?: boolean }>()
  const [busy, setBusy] = useState(false)
  const active = useRef<AbortController | null>(null)
  const submission = { course_uuid: courseUuid, assignment_uuid: assignmentUuid, submission_uuid: submissionUuid }
  const query = `?attempt_number=${attempt}`

  useEffect(() => () => {
    active.current?.abort()
    active.current = null
  }, [token, orgUuid, courseUuid, assignmentUuid, submissionUuid, query])

  async function load(decision?: {
    action: 'confirm' | 'correct' | 'reopen' | 'retry-grants' | 'deadline-adjustments'; body?: object
  }) {
    if (active.current) return
    const controller = new AbortController()
    active.current = controller
    setBusy(true)
    setMessage(undefined)
    const action = decision?.action
    const deadlineAction = action === 'retry-grants' || action === 'deadline-adjustments'
    if (!deadlineAction) setEvidence(undefined)
    const request = adaptiveRequest(orgUuid, token)
    let recorded = false
    try {
      if (deadlineAction) {
        const receipt = await request<{ adjustment_uuid: string; expires_at: string }>(
          (action === 'retry-grants' ? portalApi.apiAssessmentRetryGrant : portalApi.apiAssessmentDeadlineAdjustment)
            .adaptive(submission, `?expected_attempt_number=${attempt}`),
          'POST', decision?.body, undefined, controller.signal,
        )
        if (controller.signal.aborted) return
        recorded = true
        onDecision()
        setMessage({ text: `Recorded until ${new Date(receipt.expires_at).toLocaleString()}. Receipt ${receipt.adjustment_uuid}` })
        return
      }
      if (action && evidence?.appeal) {
        const appeal = evidence.appeal
        const expected = appeal.status === 'reopened' && appeal.decision_uuid &&
          (action === 'confirm' || action === 'correct')
          ? `&expected_decision_uuid=${encodeURIComponent(appeal.decision_uuid)}` : ''
        const operation = {
          confirm: portalApi.apiConfirmAssessmentAppeal,
          correct: portalApi.apiCorrectAssessmentAppeal,
          reopen: portalApi.apiReopenAssessmentAppeal,
        }[action]
        await request(
          operation.adaptive({ ...submission, appeal_uuid: appeal.appeal_uuid }, query + expected),
          'POST', decision?.body, undefined, controller.signal,
        )
        if (controller.signal.aborted) return
        recorded = true
        onDecision()
        if (action === 'correct') {
          setMessage({ text: 'Score correction recorded.' })
          return
        }
      }
      const current = await request<Evidence>(portalApi.apiAssessmentReviewEvidence.adaptive(submission, query), 'GET', undefined, undefined, controller.signal)
      if (!controller.signal.aborted) {
        setEvidence(current)
        if (recorded) setMessage({ text: 'Appeal decision recorded.' })
      }
    } catch (error) {
      if (controller.signal.aborted) return
      if (deadlineAction && !recorded) {
        const status = error instanceof AdaptiveRequestError ? error.status : undefined
        if (status === 422) {
          const text = error instanceof AdaptiveRequestError && deadlineValidationMessages.has(error.message)
            ? error.message : 'Check the deadline and any required reason, then try again.'
          setMessage({ error: true, text })
          return
        }
        if (status === undefined || status >= 500 || status === 408 || status === 429) {
          setMessage({ error: true, text: 'Could not confirm the deadline decision. Retry with the same details.' })
          return
        }
        setEvidence(undefined)
      }
      if (!recorded && error instanceof AdaptiveRequestError &&
        error.status === 409 && error.code && reviewPolicyBlockers.has(error.code)) {
        setMessage({ error: true, text: `${error.message} Contact the responsible policy owner.` })
        return
      }
      setMessage({ error: true, text: recorded
        ? 'Decision recorded. Reload the review to see the current result.'
        : error instanceof AdaptiveRequestError && error.status === 409
          ? 'This review changed or is blocked by current policy. Refresh the submission before retrying.'
          : 'Review evidence or this action is unavailable for this submission.' })
    } finally {
      if (active.current === controller) active.current = null
      if (!active.current) setBusy(false)
    }
  }

  function correct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const score = new FormData(event.currentTarget).get('score')
    if (typeof score !== 'string' || !/^\d+$/.test(score) || !evidence) return
    const points = Number(score)
    if (!Number.isSafeInteger(points) || points > evidence.maximum_points) return
    if (points === evidence.score_points) {
      setMessage({ text: 'Enter a score different from the recorded result.', error: true })
      return
    }
    void load({ action: 'correct', body: { score_points: points } })
  }

  function saveDeadline(event: FormEvent<HTMLFormElement>, kind: 'retry-grants' | 'deadline-adjustments') {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const value = form.get('expires_at')
    const date = typeof value === 'string' ? new Date(value) : null
    if (!date || !Number.isFinite(date.getTime()) || date.getTime() <= Date.now()) {
      setMessage({ text: 'Choose a deadline in the future.', error: true })
      return
    }
    const expires_at = date.toISOString()
    if (kind === 'deadline-adjustments' && openAttempt) {
      void load({ action: kind, body: { expires_at, reason: form.get('reason') } })
    } else if (kind === 'retry-grants' && evidence && !openAttempt) {
      void load({ action: kind, body: { expires_at, result_uuid: evidence.result_uuid } })
    }
  }

  const appeal = evidence?.appeal
  const undecided = appeal?.status === 'received' || appeal?.status === 'reopened'
  return <details className="space-y-3 rounded-xl border border-neutral-200 p-4">
    <summary className="cursor-pointer text-sm font-semibold">Assessment moderation</summary>
    {!openAttempt && <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => void load()}>
      Load review evidence
    </Button>}
    {busy && <p role="status" className="text-sm">Checking assessment review…</p>}
    {message && <p role={message.error ? 'alert' : 'status'} className="text-sm">{message.text}</p>}
    {evidence && <p className="text-sm">
      Recorded result {evidence.score_points} / {evidence.maximum_points} · Version {evidence.version}
    </p>}
    {evidence && <p className="break-all text-sm">Assessment round reference {evidence.round_uuid}</p>}
    {evidence && !appeal && <p className="text-sm">No appeal for this attempt.</p>}
    {appeal && <p className="text-sm">Appeal status · {appeal.status.replaceAll('_', ' ')}</p>}
    {appeal?.reason && <p className="text-sm">
      {t('assignments.appeal.recorded_reason', { reason: t(`assignments.appeal.reasons.${appeal.reason}`) })}
    </p>}
    {undecided && evidence && appeal.appealed_result_uuid !== evidence.result_uuid &&
      <p role="status" className="text-sm">The appealed result has been superseded.</p>}
    {undecided && evidence && appeal.appealed_result_uuid === evidence.result_uuid && <>
      <Button type="button" size="sm" variant="outline" disabled={busy}
        onClick={() => void load({ action: 'confirm' })}>Confirm recorded result</Button>
      <form onSubmit={correct} className="flex flex-wrap items-end gap-2">
        <label className="grid gap-1 text-sm">Corrected score
          <input name="score" type="number" min={0} max={evidence.maximum_points} step={1} required
            className="rounded border bg-background p-2" />
        </label>
        <Button type="submit" size="sm" disabled={busy}>Record score correction</Button>
      </form>
    </>}
    {appeal?.status === 'result_confirmed' && appeal.decision_uuid && appeal.result_uuid === evidence?.result_uuid &&
      <Button type="button" size="sm" variant="outline" disabled={busy}
      onClick={() => void load({ action: 'reopen', body: { decision_uuid: appeal.decision_uuid } })}>Reopen appeal</Button>}
    {(openAttempt || evidence) && <form
      className="flex flex-wrap items-end gap-2 border-t pt-3"
      onSubmit={(event) => saveDeadline(event, openAttempt ? 'deadline-adjustments' : 'retry-grants')}>
      <label className="grid gap-1 text-sm">
        {openAttempt ? 'Extended deadline (local time)' : 'Retry deadline (local time)'}
        <input name="expires_at" type="datetime-local" required disabled={busy} className="rounded border bg-background p-2" />
      </label>
      {openAttempt && <label className="grid gap-1 text-sm">Reason
        <select name="reason" required defaultValue="" disabled={busy} className="rounded border bg-background p-2">
          <option value="" disabled>Choose a reason</option>
          <option value="SERVICE_INTERRUPTION">Service interruption</option>
          <option value="APPROVED_ADJUSTMENT">Approved adjustment</option>
        </select>
      </label>}
      <Button type="submit" size="sm" variant="outline" disabled={busy}>
        {openAttempt ? 'Extend attempt deadline' : 'Grant reviewed retry'}
      </Button>
    </form>}
  </details>
}
