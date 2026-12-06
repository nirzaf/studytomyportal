'use client'

import { CircleAlert } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'

interface CourseCatalogRecoveryProps {
  onRetry: () => void
  isRetrying: boolean
  className?: string
}

export function CourseCatalogLoadError({
  onRetry,
  isRetrying,
  className = '',
}: CourseCatalogRecoveryProps) {
  const { t } = useTranslation()

  return (
    <section
      aria-labelledby="course-catalog-load-error-title"
      className={`flex flex-col items-center justify-center rounded-2xl border border-gray-200 bg-gray-50/70 px-4 py-12 text-center ${className}`}
    >
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-white nice-shadow">
        <CircleAlert className="h-7 w-7 text-gray-700" aria-hidden="true" />
      </div>
      <h2 id="course-catalog-load-error-title" className="mb-2 text-xl font-bold text-gray-900">
        {t('courses.load_failed_title')}
      </h2>
      <p role="alert" className="mb-6 max-w-sm text-sm text-gray-600">
        {t('courses.load_failed_description')}
      </p>
      <Button
        type="button"
        size="lg"
        className="min-h-11"
        onClick={onRetry}
        disabled={isRetrying}
        aria-busy={isRetrying}
      >
        {isRetrying ? t('common.loading') : t('common.retry')}
      </Button>
    </section>
  )
}

export function CourseCatalogRefreshNotice({
  onRetry,
  isRetrying,
  className = '',
}: CourseCatalogRecoveryProps) {
  const { t } = useTranslation()

  return (
    <div
      role="status"
      className={`flex flex-col items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between ${className}`}
    >
      <p className="text-sm text-gray-700">{t('courses.refresh_failed')}</p>
      <Button
        type="button"
        variant="outline"
        className="min-h-11 w-full sm:w-auto"
        onClick={onRetry}
        disabled={isRetrying}
        aria-busy={isRetrying}
      >
        {isRetrying ? t('common.loading') : t('common.retry')}
      </Button>
    </div>
  )
}
