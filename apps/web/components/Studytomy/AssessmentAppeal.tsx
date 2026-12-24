'use client'

import * as portalApi from '@services/api-sdk/operations.gen'

import type * as Api from '@services/api-sdk/types.gen'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AdaptiveRequestError, adaptiveRequest, assessmentAppealReasons, type AssessmentAppealReason } from '@services/studytomy/adaptive'

type Receipt = Pick<Api.AssessmentAppealReceipt, 'appealed_result_uuid' | 'result_uuid' | 'status' | 'reason'>

type Props = {
  orgUuid: string
  courseUuid: string
  assignmentUuid: string
  submissionUuid: string
  resultUuid: string
  accessToken: string
  onRefreshGrade: () => Promise<boolean>
}

function isPolicyBlock(error: unknown) {
  return error instanceof AdaptiveRequestError && error.status === 409 && error.code?.startsWith('POLICY_')
}

function isAccessDenial(error: unknown) {
  return error instanceof AdaptiveRequestError && [401, 403, 404].includes(error.status)
}

export default function AssessmentAppeal({
  orgUuid, courseUuid, assignmentUuid, submissionUuid, resultUuid, accessToken, onRefreshGrade,
}: Props) {
  const { t } = useTranslation()
  const submission = { course_uuid: courseUuid, assignment_uuid: assignmentUuid, submission_uuid: submissionUuid }
  const path = portalApi.apiLatestAssessmentAppeal.adaptive(submission)
  const [receipt, setReceipt] = useState<Receipt | null>(null)
  const [loading, setLoading] = useState(true)
  const [available, setAvailable] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<'policy' | 'request' | 'stale' | null>(null)
  const [gradeRefreshFailed, setGradeRefreshFailed] = useState(false)
  const [refresh, setRefresh] = useState(0)
  const [reason, setReason] = useState<AssessmentAppealReason | ''>('')

  useEffect(() => {
    const controller = new AbortController()
    adaptiveRequest(orgUuid, accessToken)<{ receipt: Receipt | null; can_request_review: boolean }>(
      path, 'GET', undefined, undefined, controller.signal,
    ).then((data) => {
      if (controller.signal.aborted) return
      setReceipt(data.receipt)
      setAvailable(data.can_request_review)
    }).catch((failure: unknown) => {
      if (controller.signal.aborted) return
      setReceipt(null)
      setAvailable(false)
      setError(isPolicyBlock(failure) ? 'policy' : isAccessDenial(failure) ? null : 'request')
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false)
    })
    return () => controller.abort()
  }, [orgUuid, accessToken, path, refresh])

  async function requestReview() {
    setSending(true)
    setError(null)
    setGradeRefreshFailed(false)
    try {
      const response = await adaptiveRequest(orgUuid, accessToken)<Receipt>(
        portalApi.apiRequestAssessmentAppeal.adaptive(submission), 'POST', { result_uuid: resultUuid, ...(reason && { reason }) },
      )
      setReceipt(response)
    } catch (failure) {
      if (isAccessDenial(failure)) {
        setReceipt(null)
        setAvailable(false)
      } else if (isPolicyBlock(failure)) {
        setAvailable(false)
        setError('policy')
      } else if (failure instanceof AdaptiveRequestError &&
        failure.status === 409 && failure.code === 'APPEAL_RESULT_CHANGED') {
        setAvailable(false)
        setError('stale')
      } else {
        setError('request')
      }
    } finally {
      setSending(false)
    }
  }

  if (!loading && !available && !receipt && !error) return null
  const newerGrade = receipt?.status === 'result_corrected' && receipt.result_uuid !== resultUuid
  const buttonClass = 'min-h-11 rounded-md border border-gray-300 bg-white px-3 text-sm font-semibold text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:cursor-wait disabled:opacity-60'

  return (
    <section aria-label={t('assignments.appeal.label')} className="space-y-2 border-t border-gray-200 pt-4">
      <h3 className="text-sm font-semibold text-gray-900">{t('assignments.appeal.label')}</h3>
      <div role="status" className="text-sm text-gray-700">
        {loading && t('assignments.appeal.loading')}
        {!loading && receipt && t(`assignments.appeal.${receipt.status}`)}
        {!loading && available && !receipt && t('assignments.appeal.description')}
      </div>
      {!loading && receipt?.reason && <p className="text-sm text-gray-700">
        {t('assignments.appeal.recorded_reason', { reason: t(`assignments.appeal.reasons.${receipt.reason}`) })}
      </p>}
      {(error || gradeRefreshFailed) && <p role="alert" className="text-sm text-rose-700">{gradeRefreshFailed
        ? t('assignments.appeal.grade_refresh_failed', 'The updated grade could not be loaded. Try loading it again.')
        : error === 'policy'
        ? t('assignments.appeal.policy_unavailable', 'Review requests are currently unavailable. Contact course support.')
        : error === 'stale'
          ? t('assignments.appeal.result_changed', 'Your assessment result changed. Load the updated grade before requesting a review.')
          : t('assignments.appeal.error')}</p>}
      {!loading && available && (!receipt || receipt.appealed_result_uuid !== resultUuid) && (
        <div className="flex flex-wrap items-end gap-2">
          <label className="grid gap-1 text-sm font-medium text-gray-900">
            {t('assignments.appeal.reason_label')}
            <select name="reason" value={reason} disabled={sending} className={buttonClass}
              onChange={event => setReason(event.target.value as AssessmentAppealReason | '')}>
              <option value="">{t('assignments.appeal.reason_placeholder')}</option>
              {assessmentAppealReasons.map(value => <option key={value} value={value}>
                {t(`assignments.appeal.reasons.${value}`)}
              </option>)}
            </select>
          </label>
          <button type="button" disabled={sending} onClick={requestReview} className={buttonClass}>
            {t(sending ? 'assignments.appeal.sending' : 'assignments.appeal.request')}
          </button>
        </div>
      )}
      {!loading && (newerGrade || error === 'stale') && (
        <button type="button" disabled={sending} className={buttonClass} onClick={async () => {
          setSending(true)
          setGradeRefreshFailed(false)
          if (error !== 'stale') setError(null)
          try {
            if (!await onRefreshGrade()) setGradeRefreshFailed(true)
          } catch {
            setGradeRefreshFailed(true)
          } finally {
            setSending(false)
          }
        }}>
          {t('assignments.appeal.refresh_grade')}
        </button>
      )}
      {!loading && error !== 'stale' && (receipt || !available) && (
        <button type="button" disabled={sending} className={buttonClass} onClick={() => {
          setLoading(true)
          setError(null)
          setGradeRefreshFailed(false)
          setRefresh((value) => value + 1)
        }}>
          {t('assignments.appeal.refresh')}
        </button>
      )}
    </section>
  )
}
