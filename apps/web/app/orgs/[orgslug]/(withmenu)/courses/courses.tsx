'use client'
import { CatalogPlans } from '@components/Objects/LearnerPlans/LearnerPlans'
import CreateCourseModal from '@components/Objects/Modals/Course/Create/CreateCourse'
import Modal from '@components/Objects/StyledElements/Modal/Modal'
import React, { useState, useMemo, useEffect, useId } from 'react'
import { useSearchParams } from 'next/navigation'
import GeneralWrapperStyled from '@components/Objects/StyledElements/Wrappers/GeneralWrapper'
import TypeOfContentTitle from '@components/Objects/StyledElements/Titles/TypeOfContentTitle'
import AuthenticatedClientElement from '@components/Security/AuthenticatedClientElement'
import CourseThumbnail from '@components/Objects/Thumbnails/CourseThumbnail'
import NewCourseButton from '@components/Objects/StyledElements/Buttons/NewCourseButton'
import useAdminStatus from '@components/Hooks/useAdminStatus'
import { useTranslation } from 'react-i18next'
import { BookCopy, Search, X, Users, Info, LogIn } from 'lucide-react'
import Link from 'next/link'
import { getUriWithOrg } from '@services/config/config'
import FeatureGate from '@components/Dashboard/Shared/FeatureGate/FeatureGate'
import { useOrg } from '@components/Contexts/OrgContext'
import { useLHSession } from '@components/Contexts/LHSessionContext'
import { searchMatchesAny } from '@/lib/search/normalize'
import { getUserGroups, getUserGroupResources } from '@services/usergroups/usergroups'
import { useCourses } from '@/hooks/queries/useCourses'
import { useLHAnalytics, AnalyticsEvent } from '@services/analytics'
import CatalogPagination, { useCatalogPagination } from '@components/Objects/Catalog/CatalogPagination'
import { CourseCatalogLoadError, CourseCatalogRefreshNotice } from '@components/Objects/Catalog/CourseCatalogRecovery'
import ListShortcuts from '@components/Objects/Shortcuts/ListShortcuts'
import { asArray } from '@services/utils/ts/requests'
import { getCourseCatalogViewState } from '@/lib/courses/courseCatalogViewState'

interface CourseProps {
  orgslug: string
}

function Courses(props: CourseProps) {
  const { t } = useTranslation()
  const orgslug = props.orgslug
  const searchId = useId()
  const usergroupId = useId()
  const usergroupInfoId = useId()
  const searchParams = useSearchParams()
  const isCreatingCourse = searchParams.get('new') ? true : false
  const [newCourseModal, setNewCourseModal] = React.useState(isCreatingCourse)
  const { isAdmin: isUserAdmin } = useAdminStatus()
  const org = useOrg() as any
  const session = useLHSession() as any
  const access_token = session?.data?.tokens?.access_token
  const isAuthenticated = session?.status === 'authenticated'
  const { track } = useLHAnalytics('learner')
  const {
    data: coursesData,
    isLoading: coursesLoading,
    isError: coursesError,
    isFetching: coursesFetching,
    refetch: refetchCourses,
  } = useCourses(orgslug)

  const allCourses = coursesData || []
  const catalogViewState = getCourseCatalogViewState({
    hasData: coursesData !== undefined,
    courseCount: allCourses.length,
    isError: coursesError,
  })

  // Usergroup filter, shown only when the org's plan actually includes
  // usergroups (a standard+ feature per the backend), via resolved features.
  const usergroupsAvailable = org?.config?.config?.resolved_features?.usergroups?.enabled ?? false
  const [usergroups, setUsergroups] = useState<any[]>([])
  const [selectedUsergroupId, setSelectedUsergroupId] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('lh_course_usergroup_filter') || ''
    }
    return ''
  })
  const [usergroupResourceUuids, setUsergroupResourceUuids] = useState<Set<string> | null>(null)
  const [showUsergroupInfo, setShowUsergroupInfo] = useState(false)

  // Fetch usergroups
  useEffect(() => {
    if (!usergroupsAvailable || !access_token || !org?.id) return
    getUserGroups(org?.id, access_token)
      .then((res: any) => {
        const list = asArray(res)
        setUsergroups(list)
        if (selectedUsergroupId && !list.some((ug: any) => String(ug.id) === selectedUsergroupId)) {
          setSelectedUsergroupId('')
          localStorage.removeItem('lh_course_usergroup_filter')
        }
      })
      .catch(() => setUsergroups([]))
  }, [usergroupsAvailable, access_token, org?.id])

  // Fetch resource UUIDs for selected usergroup
  useEffect(() => {
    if (!selectedUsergroupId || !access_token || !org?.id) {
      setUsergroupResourceUuids(null)
      return
    }
    getUserGroupResources(selectedUsergroupId, org?.id, access_token)
      .then((res: any) => {
        const uuids = asArray(res)
        setUsergroupResourceUuids(new Set(uuids))
      })
      .catch(() => setUsergroupResourceUuids(null))
  }, [selectedUsergroupId, access_token, org?.id])

  const handleUsergroupChange = (value: string) => {
    setSelectedUsergroupId(value)
    if (value) {
      localStorage.setItem('lh_course_usergroup_filter', value)
    } else {
      localStorage.removeItem('lh_course_usergroup_filter')
    }
  }

  // Search state
  const [searchQuery, setSearchQuery] = useState('')

  // Filter courses based on search and usergroup
  const filteredCourses = useMemo(() => {
    let courses = allCourses

    // Usergroup filter
    if (usergroupResourceUuids) {
      courses = courses.filter((course: any) => usergroupResourceUuids.has(course.course_uuid))
    }

    // Search filter
    if (searchQuery.trim()) {
      courses = courses.filter((course: any) =>
        searchMatchesAny([course.name, course.description, course.tags], searchQuery)
      )
    }

    return courses
  }, [allCourses, searchQuery, usergroupResourceUuids])

  // Track non-empty searches (debounced so we don't fire on every keystroke)
  useEffect(() => {
    const query = searchQuery.trim()
    if (!query) return
    const timer = setTimeout(() => {
      track(AnalyticsEvent.CourseSearched, {
        results_count: filteredCourses.length,
        total_courses: allCourses.length,
      })
      track(AnalyticsEvent.SearchQuery, {
        query,
        results_count: filteredCourses.length,
        surface: 'course_catalog',
      })
    }, 500)
    return () => clearTimeout(timer)
  }, [searchQuery, filteredCourses.length, allCourses.length, track])

  const {
    currentPage,
    totalPages,
    paginatedItems: paginatedCourses,
    pageNumbers,
    goToPage,
    resetPage,
  } = useCatalogPagination(filteredCourses)

  // Reset to page 1 when search or filter changes
  React.useEffect(() => {
    resetPage()
  }, [searchQuery, selectedUsergroupId, resetPage])

  async function closeNewCourseModal() {
    setNewCourseModal(false)
  }

  if (coursesLoading && !coursesData) {
    return (
      <div className="w-full animate-pulse">
        <GeneralWrapperStyled>
          <div className="flex flex-col space-y-2 mb-2">
            {/* Header row: title + button placeholder */}
            <div className="flex items-center justify-between mb-2">
              <div className="h-7 bg-gray-200 rounded w-28" />
              <div className="h-9 bg-gray-200 rounded-lg w-32" />
            </div>
            {/* Search bar placeholder */}
            <div className="h-10 bg-gray-200 rounded-lg w-full sm:w-80 mb-4" />
            {/* Course card grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="rounded-xl overflow-hidden">
                  {/* Thumbnail area */}
                  <div className="bg-gray-200 w-full h-40 rounded-xl" />
                  {/* Card body */}
                  <div className="pt-3 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                    <div className="h-3 bg-gray-200 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </GeneralWrapperStyled>
      </div>
    )
  }

  return (
    <FeatureGate feature="courses" orgslug={orgslug} context="public">
    <div className="w-full">
      <GeneralWrapperStyled>
        <ListShortcuts
          onNextPage={() => goToPage(currentPage + 1)}
          onPrevPage={() => goToPage(currentPage - 1)}
          hasNextPage={currentPage < totalPages}
          hasPrevPage={currentPage > 1}
        />
        <div className="flex flex-col space-y-2 mb-2">
          <div className="flex items-center justify-between">
            <TypeOfContentTitle title={t('courses.courses')} type="cou" />
            <AuthenticatedClientElement
              checkMethod="roles"
              action="create"
              ressourceType="courses"
              orgId={org?.id}
            >
              <Modal
                isDialogOpen={newCourseModal}
                onOpenChange={setNewCourseModal}
                preventAccidentalClose
                minHeight="md"
                minWidth="no-min"
                customWidth="md:w-[90vw]"
                dialogContent={
                  <CreateCourseModal
                    closeModal={closeNewCourseModal}
                    orgslug={orgslug}
                  />
                }
                dialogTitle={t('courses.create_course')}
                dialogDescription={t('courses.create_new_course')}
                dialogTrigger={
                  <button>
                    <NewCourseButton />
                  </button>
                }
              />
            </AuthenticatedClientElement>
          </div>

          <CatalogPlans />
          {/* Search and Usergroup Filter */}
          {allCourses.length > 0 && (
            <div className="flex items-end gap-3 mb-4 flex-wrap">
              <div className="w-full space-y-1 sm:w-80">
                <label htmlFor={searchId} className="block text-sm font-medium text-foreground">
                  {t('courses.search_label')}
                </label>
                <div className="relative">
                  <Search aria-hidden="true" className="absolute start-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <input
                    id={searchId}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t('courses.search_courses')}
                    className="min-h-11 w-full rounded-lg border-0 bg-background py-2.5 ps-10 pe-12 text-base nice-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:text-sm"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      aria-label={t('courses.clear_search')}
                      onClick={() => setSearchQuery('')}
                      className="absolute end-1 top-1/2 flex min-h-11 min-w-11 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <X aria-hidden="true" className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Usergroup Filter */}
              {usergroupsAvailable && usergroups.length > 0 && (
                <div className="relative flex items-end gap-2">
                  <div className="space-y-1">
                    <label htmlFor={usergroupId} className="block text-sm font-medium text-foreground">
                      {t('courses.usergroup_filter.filter_by_group')}
                    </label>
                    <div className="relative">
                      <Users aria-hidden="true" className="absolute start-2.5 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4 pointer-events-none" />
                      <select
                        id={usergroupId}
                        value={selectedUsergroupId}
                        onChange={(e) => handleUsergroupChange(e.target.value)}
                        className="min-h-11 min-w-[160px] cursor-pointer appearance-none rounded-lg border-0 bg-background py-2.5 ps-8 pe-8 text-base nice-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:text-sm"
                      >
                        <option value="">{t('courses.usergroup_filter.all_courses')}</option>
                        {usergroups.map((ug: any) => (
                          <option key={ug.id} value={String(ug.id)}>
                            {ug.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label={t('courses.usergroup_filter.info_title')}
                    aria-expanded={showUsergroupInfo}
                    aria-controls={usergroupInfoId}
                    aria-describedby={showUsergroupInfo ? usergroupInfoId : undefined}
                    onClick={() => setShowUsergroupInfo((open) => !open)}
                    onKeyDown={(event) => {
                      if (event.key === 'Escape' && showUsergroupInfo) setShowUsergroupInfo(false)
                    }}
                    className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Info aria-hidden="true" className="w-4 h-4" />
                  </button>
                  <div
                    id={usergroupInfoId}
                    role="tooltip"
                    hidden={!showUsergroupInfo}
                    className="absolute top-full start-0 z-50 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-lg border border-border bg-background p-3 nice-shadow"
                  >
                    <p className="mb-1 text-xs font-semibold text-foreground">{t('courses.usergroup_filter.info_title')}</p>
                    <p className="text-xs leading-relaxed text-muted-foreground">{t('courses.usergroup_filter.info_description')}</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Search Results Info */}
          {searchQuery && (
            <div className="mb-2 text-sm text-gray-500">
              {t('courses.search_results', { count: filteredCourses.length, query: searchQuery })}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {catalogViewState === 'error' ? (
              <div className="col-span-full">
                <CourseCatalogLoadError
                  onRetry={() => void refetchCourses()}
                  isRetrying={coursesFetching}
                />
              </div>
            ) : (
              <>
                {catalogViewState === 'refresh-error' && (
                  <CourseCatalogRefreshNotice
                    className="col-span-full"
                    onRetry={() => void refetchCourses()}
                    isRetrying={coursesFetching}
                  />
                )}
                {paginatedCourses.map((course: any, index: number) => (
                  <div key={course.course_uuid} className="">
                    <CourseThumbnail course={course} orgslug={orgslug} isPriority={currentPage === 1 && index < 3} />
                  </div>
                ))}
                {filteredCourses.length === 0 && searchQuery && (
                  <div className="col-span-full flex flex-col justify-center items-center py-12 px-4">
                    <Search className="w-12 h-12 text-gray-300 mb-4" />
                    <h2 className="text-xl font-semibold text-gray-600 mb-2">
                      {t('courses.no_search_results')}
                    </h2>
                    <p className="text-gray-400">
                      {t('courses.try_different_search')}
                    </p>
                  </div>
                )}
                {allCourses.length === 0 && !searchQuery && (
                  <div className="col-span-full flex flex-col justify-center items-center py-12 px-4 border-2 border-dashed border-gray-100 rounded-2xl bg-gray-50/30">
                    <div className="p-4 bg-white rounded-full nice-shadow mb-4">
                      {isAuthenticated ? (
                        <BookCopy className="w-8 h-8 text-gray-300" strokeWidth={1.5} />
                      ) : (
                        <LogIn className="w-8 h-8 text-gray-300" strokeWidth={1.5} />
                      )}
                    </div>
                    <h2 className="text-xl font-bold text-gray-600 mb-2">
                      {isAuthenticated
                        ? t('courses.no_courses')
                        : t('courses.sign_in_to_see_courses', 'Sign in to see your courses')}
                    </h2>
                    <p className="text-md text-gray-400 mb-6 text-center max-w-xs">
                      {!isAuthenticated ? (
                        t(
                          'courses.sign_in_to_see_courses_description',
                          'Courses in this academy may only be visible once you are signed in.',
                        )
                      ) : isUserAdmin ? (
                        t('courses.create_courses_placeholder')
                      ) : (
                        t('courses.no_courses_available')
                      )}
                    </p>
                    {/* Anonymous visitors only receive PUBLIC courses from the API,
                        so prompt for sign-in rather than implying the academy is empty. */}
                    {!isAuthenticated && (
                      <Link
                        href={getUriWithOrg(orgslug, '/login')}
                        className="inline-flex items-center gap-2 justify-center px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-semibold hover:bg-gray-800 transition-colors"
                      >
                        <LogIn size={16} />
                        {t('auth.sign_in', 'Sign in')}
                      </Link>
                    )}
                    {isAuthenticated && isUserAdmin && (
                      <div className="mt-4">
                        <AuthenticatedClientElement
                          action="create"
                          ressourceType="courses"
                          checkMethod="roles"
                          orgId={org?.id}
                        >
                          <button onClick={() => setNewCourseModal(true)}>
                            <NewCourseButton />
                          </button>
                        </AuthenticatedClientElement>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>

          <CatalogPagination
            currentPage={currentPage}
            totalPages={totalPages}
            pageNumbers={pageNumbers}
            onPageChange={goToPage}
            previousLabel={t('pagination.previous')}
            nextLabel={t('pagination.next')}
            className="mt-8"
          />

          {/* Pagination info */}
          {totalPages > 1 && (
            <div className="mt-2 text-center text-sm text-gray-500">
              {t('pagination.showing_page', { current: currentPage, total: totalPages })}
            </div>
          )}
        </div>
      </GeneralWrapperStyled>
    </div>
    </FeatureGate>
  )
}

export default Courses
