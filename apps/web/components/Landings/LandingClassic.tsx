'use client'

import React, { useRef } from 'react'
import { useSearchParams } from 'next/navigation'
import CatalogPagination from '@components/Objects/Catalog/CatalogPagination'
import { getCatalogPage } from '@components/Objects/Catalog/catalogPaginationUtils'
import GeneralWrapperStyled from '@components/Objects/StyledElements/Wrappers/GeneralWrapper'
import TypeOfContentTitle from '@components/Objects/StyledElements/Titles/TypeOfContentTitle'
import CourseThumbnail from '@components/Objects/Thumbnails/CourseThumbnail'
import AuthenticatedClientElement from '@components/Security/AuthenticatedClientElement'
import NewCourseButton from '@components/Objects/StyledElements/Buttons/NewCourseButton'
import ContentPlaceHolderIfUserIsNotAdmin from '@components/Objects/ContentPlaceHolder'
import Link from 'next/link'
import { getUriWithOrg } from '@services/config/config'
import { useTranslation } from 'react-i18next'
import { ArrowRight, BookCopy, LogIn } from 'lucide-react'
import { useLHSession } from '@components/Contexts/LHSessionContext'

interface LandingClassicProps {
  courses: any[]
  orgslug: string
  org_id: string | number
}

function LandingClassic({ courses, orgslug, org_id }: LandingClassicProps) {
  const { t } = useTranslation()
  const session = useLHSession() as any
  const isAuthenticated = session?.status === 'authenticated'

  const catalog = useRef<HTMLDivElement>(null)
  const searchParams = useSearchParams()
  const { currentPage, totalPages, startIndex, paginatedItems, pageNumbers } =
    getCatalogPage(courses, Number(searchParams.get('page')))

  function changePage(page: number) {
    if (page === currentPage || page < 1 || page > totalPages) return
    const url = new URL(window.location.href)
    if (page === 1) url.searchParams.delete('page')
    else url.searchParams.set('page', String(page))
    window.history.pushState(null, '', url)
    catalog.current?.focus({ preventScroll: true })
    catalog.current?.scrollIntoView({ block: 'start' })
  }

  return (
    <div className="w-full">
      <GeneralWrapperStyled>
        {/* Courses */}
        <div
          ref={catalog}
          role="region"
          aria-label={t('courses.courses')}
          tabIndex={-1}
          className="flex flex-col space-y-2 scroll-mt-20 focus:outline-none"
        >
          <div className="flex items-center justify-between">
            <TypeOfContentTitle title={t('courses.courses')} type="cou" />
            <AuthenticatedClientElement
              ressourceType="courses"
              action="create"
              checkMethod="roles"
              orgId={org_id}
            >
              <Link href={getUriWithOrg(orgslug, '/courses?new=true')}>
                <NewCourseButton />
              </Link>
            </AuthenticatedClientElement>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {paginatedItems.map((course) => (
              <div key={course.course_uuid} className="flex">
                <CourseThumbnail course={course} orgslug={orgslug} />
              </div>
            ))}
            {courses.length === 0 && (
              <div className="col-span-full flex flex-col justify-center items-center py-12 px-4 border-2 border-dashed border-gray-100 rounded-2xl bg-gray-50/30">
                <div className="p-4 bg-white rounded-full nice-shadow mb-4">
                  {isAuthenticated ? (
                    <BookCopy className="w-8 h-8 text-gray-300" strokeWidth={1.5} />
                  ) : (
                    <LogIn className="w-8 h-8 text-gray-300" strokeWidth={1.5} />
                  )}
                </div>
                <h1 className="text-xl font-bold text-gray-600 mb-2">
                  {isAuthenticated
                    ? t('courses.no_courses')
                    : t('courses.sign_in_to_see_courses', 'Sign in to see your courses')}
                </h1>
                {/* Anonymous visitors only ever receive PUBLIC courses from the API,
                    so an empty list here usually means "sign in", not "empty academy". */}
                <p className="text-md text-gray-400 mb-6 text-center max-w-xs">
                  {isAuthenticated ? (
                    <ContentPlaceHolderIfUserIsNotAdmin text={t('courses.create_courses_placeholder')} />
                  ) : (
                    t(
                      'courses.sign_in_to_see_courses_description',
                      'Courses in this academy may only be visible once you are signed in.',
                    )
                  )}
                </p>
                {!isAuthenticated && (
                  <Link
                    href={getUriWithOrg(orgslug, '/login')}
                    className="inline-flex items-center gap-2 justify-center px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-semibold hover:bg-gray-800 transition-colors"
                  >
                    <LogIn size={16} />
                    {t('auth.sign_in', 'Sign in')}
                  </Link>
                )}
              </div>
            )}
          </div>
          {totalPages > 1 && (
            <div className="mt-6 grid items-center gap-y-3 border-t border-border pt-5 text-sm lg:grid-cols-[1fr_auto_1fr]">
              <p role="status" className="text-center tabular-nums text-muted-foreground lg:text-start">
                {t('pagination.course_range', {
                  defaultValue: '{{first}}–{{last}} of {{total}} courses',
                  first: startIndex + 1,
                  last: startIndex + paginatedItems.length,
                  total: courses.length,
                })}
              </p>
              <CatalogPagination
                ariaLabel={t('pagination.courses', 'Course pages')}
                currentPage={currentPage}
                totalPages={totalPages}
                pageNumbers={pageNumbers}
                onPageChange={changePage}
                previousLabel={t('pagination.previous')}
                nextLabel={t('pagination.next')}
              />
              <Link
                href={getUriWithOrg(orgslug, '/courses')}
                className="inline-flex min-h-11 items-center gap-1.5 justify-self-center rounded-md font-semibold text-primary hover:underline lg:justify-self-end"
              >
                {t('courses.view_all_courses')}
                <ArrowRight aria-hidden className="size-4 rtl:rotate-180" />
              </Link>
            </div>
          )}
        </div>
      </GeneralWrapperStyled>
    </div>
  )
}

export default LandingClassic
