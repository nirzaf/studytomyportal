'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLHSession } from '@components/Contexts/LHSessionContext'
import { Button } from '@components/ui/button'
import { getAuthenticatedSessionIdentity } from '@/lib/auth/sessionScope'
import {
  guardianRequestClient,
  type GuardianStudyPath,
  type GuardianStudyPathEmailReceipt,
  type GuardianStudyPathPage,
} from '@services/studytomy/family'

type LoadState =
  | { kind: 'loading' | 'error' }
  | { kind: 'ready'; items: GuardianStudyPath[]; nextOffset: number | null }

const PAGE_SIZE = 10

export default function AccountFamilyLearning({ orgUuid }: { orgUuid: string }) {
  const { t } = useTranslation()
  const session = useLHSession()
  const token = session?.data?.tokens?.access_token

  if (session?.status === 'unauthenticated') {
    return <p role="status">{t('account.family_sign_in')}</p>
  }
  if (session?.status !== 'authenticated' || !token) {
    return <p role="status">{t('account.family_loading')}</p>
  }

  const user = session.data?.user
  const identity = getAuthenticatedSessionIdentity(user?.id ?? user?.user_uuid, session.data)
  return <FamilyLearningView key={JSON.stringify([identity, orgUuid])} orgUuid={orgUuid} token={token} />
}

function FamilyLearningView({ orgUuid, token }: { orgUuid: string; token: string }) {
  const { t, i18n } = useTranslation()
  const client = useMemo(() => guardianRequestClient(orgUuid, token), [orgUuid, token])
  const [load, setLoad] = useState<LoadState>({ kind: 'loading' })
  const [refresh, setRefresh] = useState(0)
  const [busyEmail, setBusyEmail] = useState<string | null>(null)
  const [emailNotices, setEmailNotices] = useState<Record<string, string>>({})
  const [emailErrors, setEmailErrors] = useState<Record<string, string>>({})
  const [loadingMore, setLoadingMore] = useState(false)
  const [loadMoreError, setLoadMoreError] = useState(false)
  const listRequest = useRef<AbortController | null>(null)
  const moreRequest = useRef<AbortController | null>(null)
  const emailRequest = useRef<AbortController | null>(null)

  useEffect(() => {
    let disposed = false

    async function fetchFirstPage() {
      listRequest.current?.abort()
      moreRequest.current?.abort()
      emailRequest.current?.abort()
      setLoadingMore(false)
      setBusyEmail(null)
      const request = new AbortController()
      listRequest.current = request
      setLoad({ kind: 'loading' })
      try {
        const params = new URLSearchParams({ offset: '0', limit: String(PAGE_SIZE) })
        const page = await client<GuardianStudyPathPage>(
          `/my-guardian-study-paths?${params}`,
          request.signal
        )
        if (!disposed && !request.signal.aborted) {
          setLoad({ kind: 'ready', items: page.items, nextOffset: page.next_offset })
          setEmailErrors({})
        }
      } catch {
        if (disposed || request.signal.aborted) return
        setLoad({ kind: 'error' })
      } finally {
        if (listRequest.current === request) listRequest.current = null
      }
    }

    function clearPrivateData() {
      listRequest.current?.abort()
      moreRequest.current?.abort()
      emailRequest.current?.abort()
      setLoad({ kind: 'loading' })
      setLoadingMore(false)
      setBusyEmail(null)
    }

    function handleVisibility() {
      if (document.visibilityState === 'hidden') clearPrivateData()
      else void fetchFirstPage()
    }

    if (document.visibilityState === 'visible') void fetchFirstPage()
    document.addEventListener('visibilitychange', handleVisibility)
    window.addEventListener('pagehide', clearPrivateData)
    window.addEventListener('pageshow', handleVisibility)
    return () => {
      disposed = true
      listRequest.current?.abort()
      moreRequest.current?.abort()
      emailRequest.current?.abort()
      document.removeEventListener('visibilitychange', handleVisibility)
      window.removeEventListener('pagehide', clearPrivateData)
      window.removeEventListener('pageshow', handleVisibility)
    }
  }, [client, refresh])

  async function loadMore() {
    if (load.kind !== 'ready' || load.nextOffset === null || loadingMore) return
    moreRequest.current?.abort()
    const request = new AbortController()
    moreRequest.current = request
    setLoadingMore(true)
    setLoadMoreError(false)
    try {
      const params = new URLSearchParams({ offset: String(load.nextOffset), limit: String(PAGE_SIZE) })
      const page = await client<GuardianStudyPathPage>(
        `/my-guardian-study-paths?${params}`,
        request.signal
      )
      if (request.signal.aborted) return
      setLoad(previous => previous.kind === 'ready'
        ? { kind: 'ready', items: [...previous.items, ...page.items], nextOffset: page.next_offset }
        : previous)
    } catch {
      if (!request.signal.aborted) setLoadMoreError(true)
    } finally {
      if (moreRequest.current === request) moreRequest.current = null
      if (!request.signal.aborted) setLoadingMore(false)
    }
  }

  async function requestEmail(item: GuardianStudyPath) {
    if (!item.can_request_email || busyEmail) return
    emailRequest.current?.abort()
    const request = new AbortController()
    emailRequest.current = request
    setBusyEmail(item.report_uuid)
    setEmailErrors(current => ({ ...current, [item.report_uuid]: '' }))
    try {
      const receipt = await client<GuardianStudyPathEmailReceipt>(
        `/my-guardian-study-paths/${encodeURIComponent(item.report_uuid)}/welcome-email`,
        request.signal,
        { expected_version: item.report_version }
      )
      if (request.signal.aborted) return
      setEmailNotices(current => ({
        ...current,
        [item.report_uuid]: t(receipt.status === 'queued'
          ? 'account.family_email_queued'
          : 'account.family_email_already_requested'),
      }))
      setLoad(previous => previous.kind === 'ready'
        ? {
            ...previous,
            items: previous.items.map(value => value.report_uuid === item.report_uuid
              ? { ...value, can_request_email: false, email_status: 'queued' }
              : value),
          }
        : previous)
      setRefresh(value => value + 1)
    } catch {
      if (request.signal.aborted) return
      setEmailErrors(current => ({ ...current, [item.report_uuid]: t('account.family_email_error') }))
      setRefresh(value => value + 1)
    } finally {
      if (emailRequest.current === request) emailRequest.current = null
      if (!request.signal.aborted) setBusyEmail(null)
    }
  }

  const title = t('account.family')
  return (
    <section aria-labelledby="account-family-title" className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 id="account-family-title" className="text-xl font-semibold text-gray-900">{title}</h1>
          <p className="max-w-2xl text-sm leading-6 text-gray-600">{t('account.family_description')}</p>
        </div>
        <Button
          type="button"
          variant="outline"
          className="min-h-11"
          disabled={load.kind === 'loading'}
          onClick={() => setRefresh(value => value + 1)}
        >
          {t('account.family_refresh')}
        </Button>
      </header>

      <p className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm leading-6 text-gray-700">
        {t('account.family_privacy_note')}
      </p>

      {load.kind === 'loading' && <p role="status">{t('account.family_loading')}</p>}
      {load.kind === 'error' && (
        <div role="alert" className="space-y-3">
          <p>{t('account.family_load_error')}</p>
          <Button type="button" variant="outline" className="min-h-11" onClick={() => setRefresh(value => value + 1)}>
            {t('account.family_try_again')}
          </Button>
        </div>
      )}

      {load.kind === 'ready' && load.items.length === 0 && (
        <p className="rounded-lg border border-gray-200 bg-white px-4 py-5 text-sm text-gray-700">
          {t('account.family_empty')}
        </p>
      )}

      {load.kind === 'ready' && load.items.length > 0 && (
        <div className="space-y-4">
          {load.items.map((item, index) => {
            const headingId = `family-study-path-${index}`
            return (
              <article key={`${item.report_uuid}:${item.report_version}`} aria-labelledby={headingId}
                className="space-y-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
                <header className="space-y-1">
                  <h2 id={headingId} className="text-lg font-semibold text-gray-900">
                    {t('account.family_learner_heading', { name: item.learner_first_name })}
                  </h2>
                  <p className="font-medium text-gray-800">{item.course_title}</p>
                  <p className="text-sm text-gray-600">
                    {t('account.family_period', {
                      from: formatDate(item.period_from, i18n.language),
                      to: formatDate(item.period_to, i18n.language),
                    })}
                  </p>
                </header>

                <ol className="space-y-3 border-s-2 border-amber-300 ps-4">
                  {item.steps.map((step, stepIndex) => (
                    <li key={`${step.concept_title}:${stepIndex}`} className="space-y-1">
                      <h3 className="font-medium text-gray-900">{step.concept_title}</h3>
                      <p className="text-sm leading-6 text-gray-700">{step.action}</p>
                    </li>
                  ))}
                </ol>

                <div className="space-y-2 border-t border-gray-100 pt-4">
                  {item.can_request_email && (
                    <Button
                      type="button"
                      variant="outline"
                      className="min-h-11"
                      disabled={busyEmail !== null}
                      onClick={() => void requestEmail(item)}
                    >
                      {busyEmail === item.report_uuid ? t('account.family_email_sending') : t('account.family_email_button')}
                    </Button>
                  )}
                  {item.email_status !== 'not_requested' && (
                    <p className="text-sm text-gray-600" role="status">
                      {t(`account.family_email_status.${item.email_status}`)}
                    </p>
                  )}
                  {emailNotices[item.report_uuid] && (
                    <p className="text-sm text-green-800" role="status">{emailNotices[item.report_uuid]}</p>
                  )}
                  {emailErrors[item.report_uuid] && (
                    <p className="text-sm text-red-700" role="alert">{emailErrors[item.report_uuid]}</p>
                  )}
                </div>
              </article>
            )
          })}
          {loadMoreError && <p role="alert">{t('account.family_load_more_error')}</p>}
          {load.nextOffset !== null && (
            <Button type="button" variant="outline" className="min-h-11" disabled={loadingMore} onClick={() => void loadMore()}>
              {loadingMore ? t('account.family_loading_more') : t('account.family_load_more')}
            </Button>
          )}
        </div>
      )}
    </section>
  )
}

function formatDate(value: string, locale: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  try {
    return new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(date)
  } catch {
    return date.toLocaleDateString()
  }
}
