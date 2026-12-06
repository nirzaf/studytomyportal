'use client'

import Link from 'next/link'
import { useTranslation } from 'react-i18next'

type ActivityLoadRecoveryProps = {
  state: 'error' | 'unavailable' | 'refresh_error'
  courseHref: string
  onRetry: () => void
  isRetrying: boolean
}

export default function ActivityLoadRecovery({
  state,
  courseHref,
  onRetry,
  isRetrying,
}: ActivityLoadRecoveryProps) {
  const { t } = useTranslation()

  if (state === 'refresh_error') {
    return (
      <div
        role="status"
        aria-live="polite"
        className="my-4 flex flex-col items-start justify-between gap-3 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 sm:flex-row sm:items-center"
      >
        <p className="text-sm text-amber-950">{t('activities.refresh_failed')}</p>
        <button
          type="button"
          onClick={onRetry}
          disabled={isRetrying}
          className="min-h-11 rounded-md px-3 text-sm font-semibold text-amber-950 underline decoration-amber-500 underline-offset-4 disabled:cursor-wait disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700"
        >
          {isRetrying ? t('activities.retrying') : t('common.retry')}
        </button>
      </div>
    )
  }

  const isRequestError = state === 'error'
  const titleId = `activity-load-recovery-${state}-title`

  return (
    <section
      role={isRequestError ? 'alert' : 'status'}
      aria-labelledby={titleId}
      className="mx-auto my-8 max-w-2xl rounded-lg border border-gray-200 bg-white p-5 sm:p-7"
    >
      <h2 id={titleId} className="text-lg font-semibold text-gray-900">
        {t(isRequestError ? 'activities.load_failed_title' : 'activities.unavailable_title')}
      </h2>
      <p className="mt-2 max-w-prose text-sm leading-6 text-gray-600">
        {t(isRequestError ? 'activities.load_failed_description' : 'activities.unavailable_description')}
      </p>
      <div className="mt-5 flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={onRetry}
          disabled={isRetrying}
          className="inline-flex min-h-11 items-center justify-center rounded-md bg-gray-900 px-4 text-sm font-semibold text-white transition-colors hover:bg-gray-800 disabled:cursor-wait disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2"
        >
          {isRetrying ? t('activities.retrying') : t('common.retry')}
        </button>
        <Link
          href={courseHref}
          className="inline-flex min-h-11 items-center justify-center rounded-md border border-gray-300 px-4 text-sm font-semibold text-gray-800 transition-colors hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2"
        >
          {t('course.back_to_course')}
        </Link>
      </div>
    </section>
  )
}
