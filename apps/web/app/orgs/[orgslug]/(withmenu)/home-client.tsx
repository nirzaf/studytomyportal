'use client'
import React from 'react'
import BridgeInvite from '@components/Studytomy/PlankBridge/BridgeInvite'
import dynamic from 'next/dynamic'
import { useOrg } from '@components/Contexts/OrgContext'
import { useCourses } from '@/hooks/queries/useCourses'
import LandingClassic from '@components/Landings/LandingClassic'
import { JsonLd } from '@components/SEO/JsonLd'
import { getUriWithOrg, isMultiOrgModeEnabled } from '@services/config/config'
import { getOrgLogoMediaDirectory } from '@services/media/media'
import GeneralWrapperStyled from '@components/Objects/StyledElements/Wrappers/GeneralWrapper'
import ListShortcuts from '@components/Objects/Shortcuts/ListShortcuts'
import TypeOfContentTitle from '@components/Objects/StyledElements/Titles/TypeOfContentTitle'
import { CourseCatalogLoadError, CourseCatalogRefreshNotice } from '@components/Objects/Catalog/CourseCatalogRecovery'
import { getCourseCatalogViewState } from '@/lib/courses/courseCatalogViewState'
import { useLHSession } from '@components/Contexts/LHSessionContext'
import { isWhiteLabelPlan } from '@components/Hooks/useLearnHouseBranding'
import { usePlan } from '@components/Hooks/usePlan'
import { showsStudytomyLanding } from '@components/Landings/Studytomy/landingFacts'
import { useTranslation } from 'react-i18next'

// Only orgs with a custom landing need it (and its markdown/payments code).
// Still server-rendered, so the HTML is unchanged.
const LandingCustom = dynamic(() => import('@components/Landings/LandingCustom'))

// Only signed-out visitors need it.
const StudytomyLanding = dynamic(() => import('@components/Landings/Studytomy/StudytomyLanding'))

export default function HomeClient({ orgslug }: { orgslug: string }) {
  const { t } = useTranslation()
  const org = useOrg() as any
  const session = useLHSession() as any
  const isWhiteLabel = isWhiteLabelPlan(usePlan())
  const {
    data: courses,
    isLoading: coursesLoading,
    isError: coursesError,
    isFetching: coursesFetching,
    refetch: refetchCourses,
  } = useCourses(orgslug)

  const landingConfig = org?.config?.config?.customization?.landing || org?.config?.config?.landing
  const hasCustomLanding = landingConfig?.enabled
  const hasStudytomyLanding = showsStudytomyLanding({
    sessionStatus: session?.status,
    hasCustomLanding: Boolean(hasCustomLanding),
    isMultiOrg: isMultiOrgModeEnabled(),
    isWhiteLabel,
  })
  const catalogViewState = getCourseCatalogViewState({
    hasData: courses !== undefined,
    courseCount: courses?.length ?? 0,
    isError: coursesError,
  })

  const orgJsonLd = org
    ? {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: org.name,
        description: org.description,
        url: getUriWithOrg(orgslug, '/'),
        ...(org.logo_image && {
          logo: getOrgLogoMediaDirectory(org.org_uuid, org.logo_image),
        }),
      }
    : null

  // The public page doesn't wait for the course list, or fail with it.
  if (org && hasStudytomyLanding) {
    return (
      <>
        {orgJsonLd && <JsonLd data={orgJsonLd} />}
        <StudytomyLanding
          org={org}
          orgslug={orgslug}
          courses={courses || []}
          coursesFailed={coursesError}
          isRetrying={coursesFetching}
          onRetry={() => void refetchCourses()}
        />
      </>
    )
  }

  if (!org || (!hasCustomLanding && coursesLoading && !courses)) {
    return (
      <GeneralWrapperStyled>
        <div className="animate-pulse space-y-6 pt-6">
          <div className="h-6 bg-gray-200 rounded w-40" />
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100">
                <div className="h-[131px] bg-gray-200" />
                <div className="p-3 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4" />
                  <div className="h-3 bg-gray-200 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </GeneralWrapperStyled>
    )
  }

  if (!hasCustomLanding && catalogViewState === 'error') {
    return (
      <div className="w-full">
        <ListShortcuts />
        <GeneralWrapperStyled>
          <div className="flex flex-col space-y-2">
            <TypeOfContentTitle title={t('courses.courses')} type="cou" />
            <CourseCatalogLoadError
              onRetry={() => void refetchCourses()}
              isRetrying={coursesFetching}
            />
          </div>
        </GeneralWrapperStyled>
      </div>
    )
  }

  return (
    <div className="w-full">
      <ListShortcuts />
      {orgJsonLd && <JsonLd data={orgJsonLd} />}
      {hasCustomLanding ? (
        <LandingCustom landing={landingConfig} orgslug={orgslug} />
      ) : (
        <>
          {catalogViewState === 'refresh-error' && (
            <GeneralWrapperStyled>
              <CourseCatalogRefreshNotice
                onRetry={() => void refetchCourses()}
                isRetrying={coursesFetching}
              />
            </GeneralWrapperStyled>
          )}
          {session?.status === 'authenticated' && !isMultiOrgModeEnabled() && !isWhiteLabel && (
            <BridgeInvite orgslug={orgslug} />
          )}
          <LandingClassic
            courses={courses || []}
            orgslug={orgslug}
            org_id={org.id}
          />
        </>
      )}
    </div>
  )
}
