'use client'
import { useLHSession } from '@components/Contexts/LHSessionContext'
import { useOrg } from '@components/Contexts/OrgContext'
import TrailCourseCard from '@components/Pages/Trail/TrailCourseCard'
import ListShortcuts from '@components/Objects/Shortcuts/ListShortcuts'
import UserCertificates from '@components/Pages/Trail/UserCertificates'
import UserPaths from '@components/Pages/Trail/UserPaths'
import TypeOfContentTitle from '@components/Objects/StyledElements/Titles/TypeOfContentTitle'
import GeneralWrapperStyled from '@components/Objects/StyledElements/Wrappers/GeneralWrapper'
import Link from 'next/link'
import { useTrail } from '@/hooks/queries/useTrail'
import React, { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query/keys'
import { removeCourse } from '@services/courses/activity'
import { revalidateTags } from '@services/utils/ts/requests'
import { useRouter } from 'next/navigation'
import ConfirmationModal from '@components/Objects/StyledElements/ConfirmationModal/ConfirmationModal'
import { BookOpen, CircleAlert, LogIn } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import FeatureGate from '@components/Dashboard/Shared/FeatureGate/FeatureGate'
import { useTrackView, AnalyticsEvent } from '@services/analytics'
import { Button } from '@components/ui/button'
import { getUriWithOrg } from '@services/config/config'
import { getLearnerTrailViewState } from '@/lib/trail/trailViewState'
import PracticeMasteryCard from '@components/Studytomy/Practice/PracticeMasteryCard'

function Trail(params: any) {
  const { t } = useTranslation()
  let orgslug = params.orgslug
  const session = useLHSession() as any
  const access_token = session?.data?.tokens?.access_token;
  const org = useOrg() as any
  const orgID = org?.id
  const router = useRouter()
  const [isQuittingAll, setIsQuittingAll] = useState(false)
  const [quittingProgress, setQuittingProgress] = useState(0)
  const queryClient = useQueryClient()

  // Check if courses feature is enabled
  const isCoursesEnabled = org?.config?.config?.resolved_features?.courses?.enabled ?? org?.config?.config?.features?.courses?.enabled !== false

  // Only fetch trail data if courses feature is enabled; shares cache with course/activity pages
  const {
    data: trail,
    isError: trailError,
    isFetched: trailFetched,
    isFetching: trailFetching,
    isLoading: trailLoading,
    refetch: refetchTrail,
  } = useTrail(isCoursesEnabled ? orgID : undefined)
  const isAuthenticated = session?.status === 'authenticated' && Boolean(access_token)
  const trailViewState = getLearnerTrailViewState({
    isAuthenticated,
    hasOrganization: Boolean(orgID),
    isLoading: trailLoading,
    isFetched: trailFetched,
    isError: trailError,
    hasTrail: trail !== undefined && trail !== null,
    courseCount: trail?.runs?.length ?? 0,
  })

  useTrackView(AnalyticsEvent.TrailViewed, { runs_count: trail?.runs?.length ?? 0 }, !!trail)

  const handleQuitAllCourses = async () => {
    if (!trail?.runs?.length || isQuittingAll) return;

    setIsQuittingAll(true)
    const totalCourses = trail.runs.length;

    try {
      for (let i = 0; i < trail.runs.length; i++) {
        const run = trail.runs[i];
        await removeCourse(run.course.course_uuid, orgslug, access_token);
        setQuittingProgress(Math.round(((i + 1) / totalCourses) * 100));
      }

      await revalidateTags(['courses'], orgslug);
      router.refresh();
      await queryClient.invalidateQueries({ queryKey: queryKeys.trail.org(orgID) });
    } catch (error) {
      console.error('Error quitting courses:', error);
    } finally {
      setIsQuittingAll(false)
      setQuittingProgress(0)
    }
  }

  useEffect(() => { }, [trail, org])

  return (
    <FeatureGate feature="courses" orgslug={orgslug} context="public">
    <GeneralWrapperStyled>
      <ListShortcuts />
      <div className="flex flex-col space-y-2 mb-6">
        <div className="flex items-center justify-between">
          <TypeOfContentTitle title={t('courses.progress')} type="tra" />
          {trail?.runs?.length > 0 && (
            <ConfirmationModal
              confirmationButtonText={isQuittingAll ? t('courses.quitting_courses', { progress: quittingProgress }) : t('courses.quit_all_courses')}
              confirmationMessage={t('courses.quit_all_courses_confirm')}
              dialogTitle={t('courses.quit_all_courses_title')}
              dialogTrigger={
                <button
                  disabled={isQuittingAll}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-colors
                    ${isQuittingAll
                      ? 'bg-gray-100 text-gray-500 cursor-not-allowed'
                      : 'bg-red-50 text-red-700 hover:bg-red-100'
                    }`}
                >
                  {isQuittingAll
                    ? t('courses.quitting_courses', { progress: quittingProgress })
                    : t('courses.quit_all_courses')
                  }
                </button>
              }
              functionToExecute={handleQuitAllCourses}
              status="warning"
            />
          )}
        </div>

        {trail && trailError && (
          <div
            role="status"
            className="flex flex-col items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <p className="text-sm text-gray-700">{t('user.progress_refresh_failed')}</p>
            <Button
              type="button"
              variant="outline"
              className="min-h-11 w-full sm:w-auto"
              onClick={() => void refetchTrail()}
              disabled={trailFetching}
              aria-busy={trailFetching}
            >
              {trailFetching ? t('common.loading') : t('common.retry')}
            </Button>
          </div>
        )}

        {trailViewState === 'sign-in' ? (
          <div className="col-span-full flex flex-col items-center justify-center rounded-2xl border border-gray-200 bg-gray-50/70 px-4 py-12 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-white nice-shadow">
              <LogIn className="h-7 w-7 text-gray-700" aria-hidden="true" />
            </div>
            <h2 className="mb-2 text-xl font-bold text-gray-900">
              {t('user.sign_in_to_see_progress')}
            </h2>
            <p className="mb-6 max-w-sm text-sm text-gray-600">
              {t('user.progress_sign_in_description')}
            </p>
            <Button asChild size="lg" className="min-h-11">
              <Link href={getUriWithOrg(orgslug, '/login')}>
                <LogIn aria-hidden="true" />
                {t('auth.sign_in')}
              </Link>
            </Button>
          </div>
        ) : trailViewState === 'loading' ? (
          <div className="animate-pulse" role="status" aria-label={t('common.loading')} aria-busy="true">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="rounded-xl overflow-hidden">
                  {/* Progress thumbnail */}
                  <div className="bg-gray-200 w-full h-40 rounded-xl" />
                  {/* Card body */}
                  <div className="pt-3 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                    {/* Progress bar */}
                    <div className="h-2 bg-gray-200 rounded-full w-full" />
                    <div className="h-3 bg-gray-200 rounded w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : trailViewState === 'error' ? (
          <div className="col-span-full flex flex-col items-center justify-center rounded-2xl border border-gray-200 bg-gray-50/70 px-4 py-12 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-white nice-shadow">
              <CircleAlert className="h-7 w-7 text-gray-700" aria-hidden="true" />
            </div>
            <h2 className="mb-2 text-xl font-bold text-gray-900">
              {t('user.progress_load_failed_title')}
            </h2>
            <p role="alert" className="mb-6 max-w-sm text-sm text-gray-600">
              {t('user.progress_load_failed_description')}
            </p>
            <Button
              type="button"
              size="lg"
              className="min-h-11"
              onClick={() => void refetchTrail()}
              disabled={trailFetching}
              aria-busy={trailFetching}
            >
              {trailFetching ? t('common.loading') : t('common.retry')}
            </Button>
          </div>
        ) : trailViewState === 'empty' ? (
          <div className="col-span-full flex flex-col justify-center items-center py-12 px-4 border-2 border-dashed border-gray-100 rounded-2xl bg-gray-50/30">
            <div className="p-4 bg-white rounded-full nice-shadow mb-4">
              <BookOpen className="w-8 h-8 text-gray-400" strokeWidth={1.5} aria-hidden="true" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              {t('user.no_courses_in_progress')}
            </h2>
            <p className="text-sm text-gray-600 mb-6 text-center max-w-sm">
              {t('user.start_course_to_see_progress')}
            </p>
            <Button asChild size="lg" className="min-h-11">
              <Link href={getUriWithOrg(orgslug, '/courses')}>
                {t('courses.view_all_courses')}
              </Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {trail.runs.map((run: any) => (
              <TrailCourseCard
                key={run.course.course_uuid}
                run={run}
                course={run.course}
                orgslug={orgslug}
              />
            ))}
          </div>
        )}
      </div>

      {isAuthenticated && <PracticeMasteryCard accessToken={access_token} />}
      <UserPaths orgslug={orgslug} />
      <UserCertificates orgslug={orgslug} />
    </GeneralWrapperStyled>
    </FeatureGate>
  )
}

export default Trail
