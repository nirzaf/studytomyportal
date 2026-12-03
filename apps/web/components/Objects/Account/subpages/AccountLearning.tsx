'use client'

import Link from 'next/link'
import { type ReactNode, useCallback, useEffect, useEffectEvent, useId, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLHSession } from '@components/Contexts/LHSessionContext'
import { Button } from '@components/ui/button'
import ManagedPdfTopicCheck from '@components/Studytomy/ManagedPdfTopicCheck'
import SyllabusFigurePreview from '@components/Studytomy/SyllabusFigurePreview'
import SyllabusPdfDialog from '@components/Studytomy/SyllabusPdfDialog'
import type { SyllabusPdf } from '@components/Studytomy/SyllabusPdfDialog'
import AssessmentIntegrityCases from '@components/Studytomy/AssessmentIntegrityCases'
import AdaptiveAttemptPanel from '@components/Objects/Activities/AdaptiveAttemptPanel'
import type { LessonRecommendation } from '@components/Objects/Activities/AdaptiveLessonProgress'
import { LessonTutorContent, useLessonTutor } from '@components/Objects/Activities/AI/LessonTutorPanel'
import DocumentPdfActivity from '@components/Objects/Activities/DocumentPdf/DocumentPdf'
import LearnHousePlayer from '@components/Objects/Activities/Video/LearnHousePlayer'
import { playbackPreferenceKey } from '@components/Objects/Activities/Video/playbackPreferences'
import VideoTranscript, { type TranscriptTrack } from '@components/Objects/Activities/Video/VideoTranscript'
import {
  type LinkedAssignment,
  ManagedLinkedAssignmentPanel,
} from '@components/Objects/Account/subpages/ManagedLinkedAssignmentPanel'
import { getAuthenticatedSessionIdentity } from '@/lib/auth/sessionScope'
import { formatDateTime } from '@/lib/format'
import { getAPIUrl } from '@services/config/config'
import { AdaptiveRequestError, adaptiveRequest, type ManagedLessonTarget } from '@services/studytomy/adaptive'
import { RequestBodyWithAuthHeader, secureFetch } from '@services/utils/ts/requests'

type Release = { course_uuid: string; release_uuid: string; name: string }
type Lesson = {
  activity_uuid: string
  name: string
  position: number
  format: 'text' | 'pdf' | 'video' | 'virtual_lab' | 'unsupported'
  media_type: string | null
  available: boolean
  caption_codes?: string[]
  has_poster?: boolean
  linked_assignment_activity_uuid?: string | null
  unavailable_reason: string | null
  completion?: Completion
}
type Catalog = { releases: Release[]; next_cursor: string | null }
type ManagedPath = {
  path_uuid: string
  title: string
  courses: { required: boolean; completed: boolean; locked: boolean; release: Release | null }[]
  required_done: number
  required_total: number
  electives_done: number
  electives_required: number
  completed: boolean
}
type Index = {
  learning_goals?: string[]
  lessons: Lesson[]
  assessments?: {
    activity_uuid: string
    title: string
    availability?: 'ready' | 'in_progress' | 'closed' | 'unavailable'
    deadline?: string
    deadline_kind?: 'scheduled' | 'adjusted' | 'attempt' | 'adjusted_attempt'
    duration_minutes?: number
    submission_status?: 'submitted' | 'graded'
    published_result?: { score_points: number; maximum_points: number; corrected_by_review?: boolean }
  }[]
  requires_first_use: boolean
}
const assessmentDeadlineLabels = {
  scheduled: 'Due',
  adjusted: 'Adjusted deadline',
  attempt: 'Exam closes',
  adjusted_attempt: 'Adjusted exam deadline',
}
const assessmentAvailabilityLabels = {
  ready: 'Ready to start',
  in_progress: 'In progress',
  closed: 'Submission closed',
  unavailable: 'Submission unavailable',
}
const ASSESSMENT_DEADLINE_REFRESH_GRACE_MS = 250
type ReviewedStudyAction = {
  concept_uuid: string
  concept_title: string
  action: string
  lesson: { activity_uuid: string } | null
  report_uuid: string
  report_version: number
  can_acknowledge: boolean
  acknowledged: boolean
}
type StudySequence = {
  status: 'awaiting_diagnostic' | 'ready'
  reviewed_steps?: ReviewedStudyAction[]
  steps: {
    lesson: Lesson
    concept_title: string
    reason: 'prerequisite_gap' | 'practice_needed' | 'more_evidence_needed' | 'not_yet_assessed' | 'review_due'
  }[]
}
type Completion = { activity_uuid: string; activity_completed: boolean; course_completed: boolean }
type SyllabusCitation = {
  mapping_uuid: string
  title: string
  publisher: string
  syllabus_edition: string
  concept_title: string
  page_start: number
  page_end: number
  evidence_kind: 'official' | 'supplementary'
  evidence_quote: string
  original_page?: number | null
  pdf_available?: boolean
}
type TextLesson = Lesson & { paragraphs: string[]; completion?: Completion; syllabus_citations?: SyllabusCitation[] }
type LinkedAssignmentSummary = {
  activity_uuid: string
  assignment_uuid: string
  title: string
}
type VirtualLabLesson = Release & {
  activity_uuid: string
  lab_id: string
  experiment_id: string
  build_version: string
  build_sha256: string
  entry_url: string
  units_system: string
  submission_formats_note?: string | null
  linked_assignment?: LinkedAssignmentSummary | null
}
type CertificatePage = {
  awards: {
    award_uuid: string
    award_name: string
    issuer_name: string
    course_name: string
    issued_at: string
    status: 'issued' | 'corrected' | 'withdrawn'
  }[]
  next_cursor: string | null
}
type AccessWindow = Release & {
  status: 'active' | 'first_use_pending' | 'scheduled' | 'expired' | 'revoked'
  start_basis: 'after_purchase' | 'after_first_access' | 'fixed_period'
  starts_at: string | null
  ends_at: string | null
  duration_days: number | null
  completion_before_window?: true | null
}

const accessStatus: Record<AccessWindow['status'], string> = {
  active: 'Active', first_use_pending: 'Starts on first use', scheduled: 'Scheduled',
  expired: 'Expired', revoked: 'Access ended',
}
const startBasis: Record<AccessWindow['start_basis'], string> = {
  after_purchase: 'From purchase', after_first_access: 'From first use', fixed_period: 'Fixed period',
}

type LessonIndexView = {
  kind: 'lessons'
  release: Release
  index: Index
  fromPath?: boolean
  assessmentRefresh?: 'checking' | 'failed'
  checkedThrough?: number
}

type View = (
  | { kind: 'loading' }
  | { kind: 'unavailable'; section?: 'certificates' | 'paths' }
  | { kind: 'catalog'; page: Catalog; after?: string; history: boolean }
  | { kind: 'access'; window: AccessWindow; refresh?: 'checking' | 'failed' }
  | { kind: 'certificates'; page: CertificatePage; after?: string }
  | { kind: 'paths'; paths: ManagedPath[] }
  | LessonIndexView
  | { kind: 'lesson'; release: Release; lesson: TextLesson; completionRequest?: 'saving' | 'failed' }
  | { kind: 'media'; release: Release; lesson: Lesson; completionRequest?: 'saving' | 'failed' }
  | { kind: 'virtual_lab'; release: Release; lab: VirtualLabLesson }
  | { kind: 'assignment'; panelId: symbol; release: Release; assignment: LinkedAssignment; returnLab?: VirtualLabLesson }
) & { fromPath?: boolean }

type LearningResumeTarget =
  | { kind: 'lesson'; target: ManagedLessonTarget }
  | { kind: 'exam'; release: Release; activityUuid: string; fromPath?: boolean }

function isApprovedLabEntryUrl(url: string): boolean {
  try {
    const parsed = new URL(url)
    if (parsed.username || parsed.password || parsed.search) return false
    if (parsed.protocol === 'https:') return true
    return parsed.protocol === 'http:' && (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
  } catch {
    return false
  }
}

function pathFor(release: Pick<Release, 'course_uuid' | 'release_uuid'>) {
  return `courses/${encodeURIComponent(release.course_uuid)}/releases/${encodeURIComponent(release.release_uuid)}`
}

export default function AccountLearning({ orgUuid, initialLesson }: { orgUuid: string; initialLesson?: ManagedLessonTarget }) {
  const session = useLHSession()
  const token = session?.data?.tokens?.access_token
  const user = session?.data?.user
  if (session?.status !== 'authenticated' || !token) {
    return <p role="status">Sign in to view your learning.</p>
  }
  const identity = getAuthenticatedSessionIdentity(user?.id ?? user?.user_uuid, session.data)
  return (
    <div key={JSON.stringify([orgUuid, identity, initialLesson])} className="space-y-8">
      <AssessmentIntegrityCases orgUuid={orgUuid} token={token} />
      <LearningView orgUuid={orgUuid} token={token} initialLesson={initialLesson}
        learnerUuid={typeof user?.user_uuid === 'string' && user.user_uuid ? user.user_uuid : undefined} refreshSession={session.update} />
    </div>
  )
}

function LearningView({
  orgUuid,
  token,
  refreshSession,
  learnerUuid,
  initialLesson,
}: {
  learnerUuid?: string
  initialLesson?: ManagedLessonTarget
  orgUuid: string
  token: string
  refreshSession?: (_force?: boolean) => Promise<void>
}) {
  const { i18n, t } = useTranslation()
  const [view, setView] = useState<View>({ kind: 'loading' })
  const adaptiveLesson = view.kind === 'lesson' || (view.kind === 'media' && view.lesson.format === 'pdf')
  const lessonCourse = adaptiveLesson ? view.release.course_uuid : undefined
  const lessonRelease = adaptiveLesson ? view.release.release_uuid : undefined
  const adaptiveRelease = useMemo(() => lessonCourse && lessonRelease
    ? { course_uuid: lessonCourse, course_release_uuid: lessonRelease }
    : undefined, [lessonCourse, lessonRelease])
  const pending = useRef<AbortController | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const moveFocus = useRef(false)
  const currentResumeTarget = useEffectEvent((): LearningResumeTarget | null | undefined => {
    if (view.kind === 'loading') return undefined
    if (view.kind === 'assignment' && view.assignment.exam_timing && !view.returnLab) {
      return { kind: 'exam', release: view.release, activityUuid: view.assignment.activity_uuid, fromPath: view.fromPath }
    }
    if (view.kind !== 'lesson' && view.kind !== 'media') return null
    return {
      kind: 'lesson',
      target: {
        course_uuid: view.release.course_uuid,
        release_uuid: view.release.release_uuid,
        activity_uuid: view.lesson.activity_uuid,
      },
    }
  })

  async function load<T>(
    path: string, project: (_data: T) => View, method = 'GET', unavailableSection?: 'certificates' | 'paths',
    retainedAccess?: Extract<View, { kind: 'access' }>,
  ) {
    pending.current?.abort()
    const controller = new AbortController()
    pending.current = controller
    setView(retainedAccess ? { ...retainedAccess, refresh: 'checking' } : { kind: 'loading' })
    try {
      const response = await secureFetch(
        `${getAPIUrl()}studytomy/orgs/${encodeURIComponent(orgUuid)}/learning/${path}`,
        { ...RequestBodyWithAuthHeader(method, null, null, token), cache: 'no-store', signal: controller.signal },
      )
      if (!response.ok) {
        if (response.status >= 400 && response.status < 500 && ![408, 429].includes(response.status)) {
          if (!controller.signal.aborted) setView({ kind: 'unavailable', section: unavailableSection })
          return
        }
        throw new Error('Learning request unavailable')
      }
      const data = await response.json() as T
      if (!controller.signal.aborted) setView(project(data))
    } catch {
      if (!controller.signal.aborted) setView(retainedAccess
        ? { ...retainedAccess, refresh: 'failed' }
        : { kind: 'unavailable', section: unavailableSection })
    }
  }

  function showCatalog(after?: string, history = false) {
    const query = after ? `?${new URLSearchParams({ after })}` : ''
    return load<Catalog>(`${history ? 'access-history' : 'releases'}${query}`, page => ({ kind: 'catalog', page, after, history }))
  }

  function showCertificates(after?: string) {
    const query = after ? `?${new URLSearchParams({ after })}` : ''
    return load<CertificatePage>(
      `awards${query}`, page => ({ kind: 'certificates', page, after }), 'GET', 'certificates',
    )
  }

  function showPaths() {
    return load<ManagedPath[]>('paths', paths => ({ kind: 'paths', paths }), 'GET', 'paths')
  }

  function syllabusPathFor(release: Release, activityUuid: string) {
    return `${getAPIUrl()}studytomy/orgs/${encodeURIComponent(orgUuid)}/learning/${pathFor(release)}/lessons/${encodeURIComponent(activityUuid)}/syllabus-citations`
  }

  function showLessons(release: Release, fromPath = view.fromPath) {
    return load<Index>(`${pathFor(release)}/lessons`, index => ({ kind: 'lessons', release, index, fromPath }))
  }

  const refreshAssessmentStatus = useCallback(async (current: LessonIndexView, requestStarted: number) => {
    if (current.assessmentRefresh === 'checking' || document.visibilityState === 'hidden') return
    pending.current?.abort()
    const controller = new AbortController()
    pending.current = controller
    setView({ ...current, assessmentRefresh: 'checking' })
    try {
      const result = await secureFetch(
        `${getAPIUrl()}studytomy/orgs/${encodeURIComponent(orgUuid)}/learning/${pathFor(current.release)}/lessons`,
        { ...RequestBodyWithAuthHeader('GET', null, null, token), signal: controller.signal },
      )
      if (controller.signal.aborted) return
      if (result.status >= 400 && result.status < 500 && ![408, 429].includes(result.status)) {
        setView({ kind: 'unavailable' })
        return
      }
      if (!result.ok) throw new Error('Assessment status unavailable')
      const index = await result.json() as Index
      if (!controller.signal.aborted) {
        setView({
          ...current, index, assessmentRefresh: undefined,
          checkedThrough: requestStarted - ASSESSMENT_DEADLINE_REFRESH_GRACE_MS,
        })
      }
    } catch {
      if (!controller.signal.aborted) setView({ ...current, assessmentRefresh: 'failed' })
    }
  }, [orgUuid, token])

  function showAccess(release: Release, retainedAccess?: Extract<View, { kind: 'access' }>) {
    return load<AccessWindow>(
      `${pathFor(release)}/access-history`, window => ({ kind: 'access', window }),
      'GET', undefined, retainedAccess,
    )
  }

  function showLesson(release: Release, lesson: Lesson, firstUse: boolean) {
    const path = `${pathFor(release)}/lessons/${encodeURIComponent(lesson.activity_uuid)}`
    return load<TextLesson>(
      firstUse ? `${path}/open` : path,
      data => ({ kind: 'lesson', release, lesson: data, fromPath: view.fromPath }),
      firstUse ? 'POST' : 'GET',
    )
  }

  function showVirtualLab(release: Release, lesson: Lesson, firstUse: boolean) {
    const path = `${pathFor(release)}/labs/${encodeURIComponent(lesson.activity_uuid)}`
    return load<VirtualLabLesson>(
      firstUse ? `${path}/open` : path,
      data => ({ kind: 'virtual_lab', release, lab: data, fromPath: view.fromPath }),
      firstUse ? 'POST' : 'GET',
    )
  }

  function openReleasedLesson(release: Release, lesson: Lesson, firstUse: boolean) {
    if (lesson.format === 'text') return showLesson(release, lesson, firstUse)
    if (lesson.format === 'virtual_lab') return showVirtualLab(release, lesson, firstUse)
    return showMedia(release, lesson, firstUse)
  }

  function showAssignment(release: Release, activityUuid: string, returnLab?: VirtualLabLesson) {
    const path = `${pathFor(release)}/assignments/${encodeURIComponent(activityUuid)}`
    return load<LinkedAssignment>(
      returnLab ? path : `${path}/open`,
      data => ({
        kind: 'assignment', panelId: Symbol(), release, assignment: data, returnLab, fromPath: view.fromPath,
      }),
      returnLab ? 'GET' : 'POST',
    )
  }

  async function openManagedRecommendation(recommendation: LessonRecommendation): Promise<boolean> {
    if (!adaptiveLesson) return false
    const { release } = view
    if (recommendation.course_uuid !== release.course_uuid || recommendation.course_release_uuid !== release.release_uuid) {
      return false
    }
    pending.current?.abort()
    const controller = new AbortController()
    pending.current = controller
    try {
      const base = `${getAPIUrl()}studytomy/orgs/${encodeURIComponent(orgUuid)}/learning/${pathFor(release)}`
      const indexResponse = await secureFetch(
        `${base}/lessons`,
        { ...RequestBodyWithAuthHeader('GET', null, null, token), cache: 'no-store', signal: controller.signal },
      )
      if (!indexResponse.ok) return false
      const index = await indexResponse.json() as Index
      const target = index.lessons.find(lesson => lesson.activity_uuid === recommendation.activity_uuid)
      if (controller.signal.aborted || !target?.available) return false
      if (target.format === 'pdf' || target.format === 'video') {
        await showMedia(release, target, false)
        return true
      }
      if (target.format !== 'text') return false
      const response = await secureFetch(
        `${base}/lessons/${encodeURIComponent(recommendation.activity_uuid)}`,
        { ...RequestBodyWithAuthHeader('GET', null, null, token), cache: 'no-store', signal: controller.signal },
      )
      if (!response.ok) return false
      const lesson = await response.json() as Partial<TextLesson>
      if (controller.signal.aborted || lesson.activity_uuid !== recommendation.activity_uuid || !Array.isArray(lesson.paragraphs)) {
        return false
      }
      moveFocus.current = true
      setView({ kind: 'lesson', release, lesson: lesson as TextLesson, fromPath: view.fromPath })
      return true
    } catch {
      return false
    }
  }

  async function completeLesson(lessonView: Extract<View, { kind: 'lesson' | 'media' }>) {
    const { release, lesson } = lessonView
    pending.current?.abort()
    const controller = new AbortController()
    pending.current = controller
    setView({ ...lessonView, completionRequest: 'saving' })
    try {
      const path = `${pathFor(release)}/lessons/${encodeURIComponent(lesson.activity_uuid)}/completion`
      const response = await secureFetch(
        `${getAPIUrl()}studytomy/orgs/${encodeURIComponent(orgUuid)}/learning/${path}`,
        { ...RequestBodyWithAuthHeader('POST', null, null, token), cache: 'no-store', signal: controller.signal },
      )
      if (!response.ok) throw new Error('Completion could not be recorded')
      const completion = await response.json() as Completion
      if (completion.activity_uuid !== lesson.activity_uuid || completion.activity_completed !== true) {
        throw new Error('Completion response did not match this lesson')
      }
      if (!controller.signal.aborted) {
        setView(lessonView.kind === 'lesson'
          ? { ...lessonView, lesson: { ...lessonView.lesson, completion }, completionRequest: undefined }
          : { ...lessonView, lesson: { ...lessonView.lesson, completion }, completionRequest: undefined })
      }
    } catch {
      if (!controller.signal.aborted) setView({ ...lessonView, completionRequest: 'failed' })
    }
  }

  async function showMedia(release: Release, lesson: Lesson, firstUse: boolean) {
    pending.current?.abort()
    const controller = new AbortController()
    pending.current = controller
    setView({ kind: 'loading' })
    try {
      if (firstUse) {
        const path = `${getAPIUrl()}studytomy/orgs/${encodeURIComponent(orgUuid)}/learning/courses/${encodeURIComponent(release.course_uuid)}/releases/${encodeURIComponent(release.release_uuid)}/activities/${encodeURIComponent(lesson.activity_uuid)}/media/open`
        const request = RequestBodyWithAuthHeader('POST', null, null, token)
        const headers = new Headers(request.headers)
        headers.set('Range', 'bytes=0-0')
        const response = await secureFetch(path, {
          ...request,
          headers,
          cache: 'no-store',
          signal: controller.signal,
        })
        if (!response.ok) throw new Error('Media access is unavailable')
        await response.body?.cancel()
      }
      if (!controller.signal.aborted) setView({ kind: 'media', release, lesson, fromPath: view.fromPath })
    } catch {
      if (!controller.signal.aborted) setView({ kind: 'unavailable' })
    }
  }

  useEffect(() => {
    async function openInitialLesson(target: ManagedLessonTarget) {
      const request = new AbortController()
      pending.current = request
      try {
        const path = `${getAPIUrl()}studytomy/orgs/${encodeURIComponent(orgUuid)}/learning/${pathFor(target)}`
        const options = {
          ...RequestBodyWithAuthHeader('GET', null, null, token),
          cache: 'no-store' as const, signal: request.signal,
        }
        const [releaseResponse, indexResponse] = await Promise.all([
          secureFetch(path, options), secureFetch(`${path}/lessons`, options),
        ])
        if (!releaseResponse.ok || !indexResponse.ok) throw new Error('Lesson unavailable')
        const release = await releaseResponse.json() as Release
        const index = await indexResponse.json() as Index
        const lesson = index.lessons.find(entry => entry.activity_uuid === target.activity_uuid && entry.available)
        if (request.signal.aborted) return
        if (!lesson || index.requires_first_use ||
          release.course_uuid !== target.course_uuid || release.release_uuid !== target.release_uuid) {
          throw new Error('Lesson unavailable')
        }
        await openReleasedLesson(release, lesson, false)
      } catch {
        if (!request.signal.aborted) setView({ kind: 'unavailable' })
      }
    }

    function clear() {
      pending.current?.abort()
      setView({ kind: 'loading' })
    }
    let returnTarget: LearningResumeTarget | undefined
    function rememberViewAndClear() {
      const current = currentResumeTarget()
      if (current !== undefined) returnTarget = current ?? undefined
      clear()
    }
    function refresh(event?: Event) {
      if (event) rememberViewAndClear()
      else clear()
      if (document.visibilityState === 'hidden') return
      if (returnTarget?.kind === 'exam') {
        const { release, activityUuid, fromPath } = returnTarget
        void load<LinkedAssignment>(`${pathFor(release)}/assignments/${encodeURIComponent(activityUuid)}`, assignment => {
          if (assignment.activity_uuid !== activityUuid || assignment.course_uuid !== release.course_uuid ||
              assignment.release_uuid !== release.release_uuid) return { kind: 'unavailable' }
          return { kind: 'assignment', panelId: Symbol(), release, assignment, fromPath }
        })
      } else {
        const target = returnTarget?.target ?? initialLesson
        if (target) void openInitialLesson(target)
        else void showCatalog()
      }
    }
    refresh()
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('pagehide', rememberViewAndClear)
    window.addEventListener('pageshow', refresh)
    return () => {
      pending.current?.abort()
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('pagehide', rememberViewAndClear)
      window.removeEventListener('pageshow', refresh)
    }
    // Refresh on credential changes and when returning to the page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orgUuid, token, initialLesson])

  useEffect(() => {
    if (view.kind !== 'lessons' || view.assessmentRefresh) return
    const deadlines = (view.index.assessments ?? [])
      .filter(assessment => !assessment.submission_status &&
        (assessment.availability === 'ready' || assessment.availability === 'in_progress'))
      .map(assessment => Date.parse(assessment.deadline ?? ''))
      .filter(deadline => deadline > (view.checkedThrough ?? -Infinity))
    if (!deadlines.length) return
    const delay = Math.max(0, Math.min(...deadlines) - Date.now() + ASSESSMENT_DEADLINE_REFRESH_GRACE_MS)
    const scheduledRequest = pending.current
    const timeout = window.setTimeout(() => {
      if (pending.current === scheduledRequest && !scheduledRequest?.signal.aborted) {
        void refreshAssessmentStatus(view, Date.now())
      }
    }, Math.min(delay, 2_147_483_647))
    return () => window.clearTimeout(timeout)
  }, [view, refreshAssessmentStatus])

  useEffect(() => {
    if (moveFocus.current && view.kind !== 'loading') {
      heading.current?.focus()
      moveFocus.current = false
    }
  }, [view])

  function act(action: () => Promise<void>) {
    moveFocus.current = true
    void action()
  }

  let title = 'My learning'
  let content: ReactNode
  switch (view.kind) {
    case 'catalog':
      if (view.history) title = 'Access history'
      content = <>
        <Button variant="outline" className="min-h-11"
          onClick={() => act(() => showCatalog(undefined, !view.history))}>
          {view.history ? 'Back to my learning' : 'Access history'}
        </Button>
        {!view.history && <Button variant="outline" className="min-h-11"
          onClick={() => act(() => showCertificates())}>My certificates</Button>}
        {!view.history && <Button variant="outline" className="min-h-11"
          onClick={() => act(() => showPaths())}>Learning paths</Button>}
        {view.page.releases.length === 0 && <p>{view.history ? 'No access history is available.' : 'No reviewed courses are available.'}</p>}
        <ul className="space-y-2">
          {view.page.releases.map(release => <li key={release.release_uuid}>
            <Button variant="outline" className="min-h-11 h-auto w-full flex-col items-start whitespace-normal text-start"
              onClick={() => act(() => view.history ? showAccess(release) : showLessons(release))}>
              <span>{release.name}</span>
              {view.page.releases.some(other => other.release_uuid !== release.release_uuid && other.name === release.name) &&
                <span className="max-w-full break-all text-xs text-muted-foreground">Release {release.release_uuid}</span>}
            </Button>
          </li>)}
        </ul>
        {(view.after || view.page.next_cursor) && <div className="flex flex-wrap gap-2">
          {view.after && <Button variant="outline" className="min-h-11"
            onClick={() => act(() => showCatalog(undefined, view.history))}>First page</Button>}
          {view.page.next_cursor && <Button variant="outline" className="min-h-11"
            onClick={() => act(() => showCatalog(view.page.next_cursor ?? undefined, view.history))}>Next page</Button>}
        </div>}
      </>
      break
    case 'paths':
      title = 'Learning paths'
      content = <>
        <Button variant="outline" className="min-h-11" onClick={() => act(() => showCatalog())}>Back to my learning</Button>
        {!view.paths.length && <p>No reviewed learning paths are available for your courses.</p>}
        {view.paths.map(path => <section key={path.path_uuid} aria-label={path.title} className="space-y-3 rounded-lg border p-4">
          <h2 className="font-semibold">{path.title}</h2>
          <p className="text-sm">
            {path.required_done} of {path.required_total} required courses completed
            {path.electives_required > 0 && ` · ${path.electives_done} of ${path.electives_required} required electives completed`}
            {path.completed && ' · Path completed'}
          </p>
          <ol className="list-decimal space-y-3 ps-5">
            {path.courses.map(({ release, locked, required, completed }, position) => <li key={position} className="space-y-1">
              {release && !locked
                ? <Button variant="outline" className="min-h-11 h-auto whitespace-normal text-start"
                    onClick={() => act(() => showLessons(release, true))}>
                    {release.name}
                  </Button>
                : <p>{release?.name ?? 'Course access required'}</p>}
              <p className="text-sm text-muted-foreground">
                {required ? 'Required' : 'Elective'}
                {completed ? ' · Completed' : locked ? ' · Complete the preceding required courses first' : ''}
              </p>
            </li>)}
          </ol>
        </section>)}
      </>
      break
    case 'certificates':
      title = 'My certificates'
      content = <>
        <Button variant="outline" className="min-h-11"
          onClick={() => act(() => showCatalog())}>Back to my learning</Button>
        {view.page.awards.length === 0 && <p>No certificates are available on this page.</p>}
        <ul className="space-y-2">
          {view.page.awards.map(award => <li key={award.award_uuid} className="space-y-1 rounded-lg border p-4">
            <h3 className="font-semibold">{award.award_name}</h3>
            <p>{award.course_name} · {award.issuer_name}</p>
            <p>{award.status === 'withdrawn' ? 'Withdrawn' : award.status === 'corrected' ? 'Corrected' : 'Issued'}
              {' · '}<time dateTime={award.issued_at}>
                {formatDateTime(award.issued_at, i18n.language, { timeZone: 'UTC' })} UTC
              </time>
            </p>
            <p className="break-words text-sm text-muted-foreground">Award reference {award.award_uuid}</p>
          </li>)}
        </ul>
        {(view.after || view.page.next_cursor) && <div className="flex flex-wrap gap-2">
          {view.after && <Button variant="outline" className="min-h-11"
            onClick={() => act(() => showCertificates())}>First page</Button>}
          {view.page.next_cursor && <Button variant="outline" className="min-h-11"
            onClick={() => act(() => showCertificates(view.page.next_cursor ?? undefined))}>Next page</Button>}
        </div>}
      </>
      break
    case 'access': {
      const access = view.window
      title = access.name
      content = <>
        <Button variant="outline" className="min-h-11"
          onClick={() => act(() => showCatalog(undefined, true))}>Back to access history</Button>
        <dl className="grid gap-3 rounded-lg border p-4 sm:grid-cols-2">
          <div><dt>Status</dt><dd className="font-medium">{accessStatus[access.status]}</dd></div>
          <div><dt>Access basis</dt><dd>{startBasis[access.start_basis]}</dd></div>
          {access.starts_at && <div><dt>Start date</dt><dd><time dateTime={access.starts_at}>
            {formatDateTime(access.starts_at, i18n.language, { timeZone: 'UTC' })} UTC
          </time></dd></div>}
          {access.ends_at && <div><dt>End date</dt><dd><time dateTime={access.ends_at}>
            {formatDateTime(access.ends_at, i18n.language, { timeZone: 'UTC' })} UTC
          </time></dd></div>}
          {access.duration_days !== null && <div><dt>Duration</dt><dd>{access.duration_days} {access.duration_days === 1 ? 'day' : 'days'}</dd></div>}
          {access.completion_before_window && <div><dt>Prior course completion</dt><dd>Recorded before this access period.</dd></div>}
        </dl>
        {access.status === 'scheduled' && <Button variant="outline" className="min-h-11"
          disabled={view.refresh === 'checking'} onClick={() => void showAccess(access, view)}>
          {view.refresh === 'checking' ? 'Checking access status…' : 'Refresh access status'}
        </Button>}
        {view.refresh === 'failed' && <p role="alert">
          Access status could not be refreshed. Showing the last known status.
        </p>}
        {(access.status === 'active' || access.status === 'first_use_pending') && (
          <Button variant="outline" className="min-h-11" onClick={() => act(() => showLessons(access))}>
            Open course
          </Button>
        )}
        {(access.status === 'expired' || access.status === 'revoked') && (
          <Link href="/help" className="font-semibold underline">Contact support</Link>
        )}
      </>
      break
    }
    case 'lessons': {
      title = view.release.name
      const { assessments, lessons, learning_goals: goals, requires_first_use: firstUse } = view.index
      const firstLesson = firstUse ? lessons.find(lesson => lesson.available) : undefined
      content = <>
        <Button variant="outline" className="min-h-11" onClick={() => act(() => view.fromPath ? showPaths() : showCatalog())}>
          {view.fromPath ? 'Back to learning paths' : 'Back to my learning'}
        </Button>
        {!!goals?.length && <section aria-labelledby="released-learning-goals" className="space-y-2">
          <h2 id="released-learning-goals" className="font-semibold">{t('adaptiveProgress.learningGoals', 'Learning goals')}</h2>
          <ul className="list-disc space-y-1 ps-6">
            {goals.map(goal => <li key={goal}>{goal}</li>)}
          </ul>
        </section>}
        {firstUse && <p>{assessments?.length
          ? 'Opening a lesson or assessment starts your access period.'
          : 'Opening a lesson starts your access period.'}</p>}
        {lessons.some(lesson => lesson.completion?.course_completed) && <p role="status">Course completed.</p>}
        {!firstUse && <ReleaseStudySequence
          orgUuid={orgUuid} token={token} release={view.release} lessons={lessons}
          onOpen={lesson => act(() => openReleasedLesson(view.release, lesson, false))}
        />}
        {!lessons.length && !assessments?.length && <p>No lessons are available for this release.</p>}
        <ol className="space-y-2">
          {lessons.map(lesson => <li key={lesson.activity_uuid}>
            <div className="space-y-1">
              <Button
                variant="outline"
                className="min-h-11 w-full justify-start whitespace-normal text-start"
                disabled={!lesson.available}
                aria-describedby={lesson.completion ? `completion-${lesson.activity_uuid}` : undefined}
                onClick={() => act(() => openReleasedLesson(view.release, lesson, view.index.requires_first_use))}
              >
                {lesson.available && view.index.requires_first_use ? `Open ${lesson.name}` : lesson.name}
                <span className="ms-auto shrink-0 text-xs font-normal text-muted-foreground">
                  {lesson.format === 'text'
                    ? 'Text'
                    : lesson.format === 'pdf'
                      ? 'PDF'
                      : lesson.format === 'video'
                        ? 'Video'
                        : lesson.format === 'virtual_lab'
                          ? 'Virtual Lab'
                          : 'Unsupported'}
                </span>
              </Button>
              {firstLesson?.activity_uuid === lesson.activity_uuid && (
                <p className="px-3 text-sm text-muted-foreground">{t('adaptiveProgress.firstLesson', 'First available lesson')}</p>
              )}
              {lesson.completion && <p id={`completion-${lesson.activity_uuid}`} className="px-3 text-sm text-muted-foreground">
                {lesson.completion.activity_completed ? 'Completed' : 'Completion pending'}
              </p>}
              {!lesson.available && <p className="px-3 text-sm text-muted-foreground">
                {lesson.unavailable_reason === 'accessibility_policy_required'
                  ? 'This resource needs an approved accessibility policy before it can be opened.'
                  : lesson.unavailable_reason === 'accessibility_policy_incomplete'
                    ? 'The approved accessibility policy does not yet define this resource.'
                    : lesson.unavailable_reason === 'media_format_not_approved'
                      ? 'This resource format or size is not approved for delivery.'
                      : lesson.unavailable_reason === 'captions_or_text_alternative_not_retained'
                        ? 'Video is unavailable until captions or an approved accessible alternative are included in the release.'
                        : lesson.unavailable_reason === 'release_lab_unavailable'
                          ? 'This virtual laboratory build is not currently authorized in this release.'
                          : lesson.unavailable_reason === 'unsupported_release_format'
                            ? 'This activity format is not supported in the managed lesson player.'
                          : lesson.unavailable_reason === 'release_format_conflict'
                            ? 'This activity has conflicting release-format metadata.'
                            : lesson.unavailable_reason === 'assessment_pass_required'
                              ? 'A verified assessment pass is required for this activity.'
                              : lesson.unavailable_reason === 'assessment_pass_delivery_pending'
                                ? 'Your assessment pass is recorded. This activity is still locked.'
                                : 'This released resource is not currently available.'}
              </p>}
            </div>
          </li>)}
        </ol>
        {Boolean(assessments?.length) && (
          <section aria-labelledby="released-assessments" className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="released-assessments" className="font-semibold">Assessments</h2>
              <Button variant="outline" className="min-h-11"
                disabled={view.assessmentRefresh === 'checking'}
                onClick={() => void refreshAssessmentStatus(view, Date.now())}>
                Refresh assessment status
              </Button>
            </div>
            <div role="status" className="text-sm text-muted-foreground">
              {view.assessmentRefresh === 'checking' && 'Checking assessment status…'}
              {view.assessmentRefresh === 'failed' &&
                'Assessment status could not be refreshed. Showing the last known status.'}
              {!view.assessmentRefresh && view.checkedThrough !== undefined && 'Assessment status refreshed.'}
            </div>
            <ul className="space-y-2">
              {assessments?.map(assessment => (
                <li key={assessment.activity_uuid} className="space-y-1">
                  <Button variant="outline" className="min-h-11 w-full justify-start whitespace-normal text-start"
                    aria-describedby={assessment.submission_status || assessment.availability
                      ? `assessment-state-${assessment.activity_uuid}` : undefined}
                    onClick={() => act(() => showAssignment(view.release, assessment.activity_uuid))}>
                    Open {assessment.title}
                  </Button>
                  {assessment.submission_status ? (
                    <p id={`assessment-state-${assessment.activity_uuid}`} className="px-3 text-sm text-muted-foreground">
                      {assessment.submission_status === 'graded' ? 'Graded' : 'Submitted'}
                      {assessment.published_result && (
                        <> · {assessment.published_result.score_points} / {assessment.published_result.maximum_points}
                          {assessment.published_result.corrected_by_review && ' · Corrected after review'}
                        </>
                      )}
                    </p>
                  ) : (assessment.availability || assessment.deadline || assessment.duration_minutes !== undefined) && (
                    <div className="px-3 text-sm text-muted-foreground">
                      {assessment.availability && <p id={`assessment-state-${assessment.activity_uuid}`} className="font-medium">
                        {assessmentAvailabilityLabels[assessment.availability]}
                      </p>}
                      {assessment.deadline && assessment.deadline_kind && (
                        <p>{assessmentDeadlineLabels[assessment.deadline_kind]}{' '}
                          <time dateTime={assessment.deadline}>
                            {formatDateTime(assessment.deadline, i18n.language, { timeZone: 'Asia/Colombo' })}
                          </time>{' Sri Lanka time'}
                        </p>
                      )}
                      {assessment.duration_minutes !== undefined && !assessment.deadline_kind?.endsWith('attempt') && (
                        <p>{assessment.duration_minutes} {assessment.duration_minutes === 1 ? 'minute' : 'minutes'} after starting</p>
                      )}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}
      </>
      break
    }
    case 'lesson':
      title = view.lesson.name
      content = <>
        <Button variant="outline" className="min-h-11" onClick={() => act(() => showLessons(view.release))}>Back to lessons</Button>
        <article className="max-w-prose space-y-4 whitespace-pre-wrap break-words leading-relaxed">
          {view.lesson.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
        </article>
        {token && <ManagedLessonSyllabusEvidence
          endpoint={syllabusPathFor(view.release, view.lesson.activity_uuid)}
          token={token} citations={view.lesson.syllabus_citations ?? []} />}
        {adaptiveRelease && <ManagedLessonTutor
          orgUuid={orgUuid}
          activityUuid={view.lesson.activity_uuid}
          release={adaptiveRelease}
          syllabusEvidence={token ? { endpoint: syllabusPathFor(view.release, view.lesson.activity_uuid), token } : undefined}
        />}
        {adaptiveRelease && <AdaptiveAttemptPanel orgUuid={orgUuid} activityUuid={view.lesson.activity_uuid}
          release={adaptiveRelease} onOpenRecommendation={openManagedRecommendation}
          onViewStudySequence={() => act(() => showLessons(view.release))} />}
        <LessonCompletion receipt={view.lesson.completion} request={view.completionRequest}
          onComplete={() => void completeLesson(view)} />
      </>
      break
    case 'media': {
      title = view.lesson.name
      const mediaUrl = `${getAPIUrl()}studytomy/orgs/${encodeURIComponent(orgUuid)}/learning/courses/${encodeURIComponent(view.release.course_uuid)}/releases/${encodeURIComponent(view.release.release_uuid)}/activities/${encodeURIComponent(view.lesson.activity_uuid)}/media`
      content = <>
        <Button variant="outline" className="min-h-11" onClick={() => act(() => showLessons(view.release))}>Back to lessons</Button>
        <ManagedReleaseMedia
          key={mediaUrl}
          learnerUuid={learnerUuid}
          orgUuid={orgUuid}
          release={view.release}
          lesson={view.lesson}
          mediaUrl={mediaUrl}
          refreshSession={refreshSession}
        />
        <LessonCompletion receipt={view.lesson.completion} request={view.completionRequest}
          onComplete={() => void completeLesson(view)} media />
        {token && <ManagedLessonSyllabusEvidence endpoint={syllabusPathFor(view.release, view.lesson.activity_uuid)} token={token} />}
        {view.lesson.format === 'pdf' && <ManagedPdfTopicCheck key={mediaUrl} orgUuid={orgUuid} token={token} learnerUuid={learnerUuid}
          courseUuid={view.release.course_uuid} releaseUuid={view.release.release_uuid} activityUuid={view.lesson.activity_uuid} />}
        {adaptiveRelease && <AdaptiveAttemptPanel orgUuid={orgUuid} activityUuid={view.lesson.activity_uuid}
          release={adaptiveRelease} onOpenRecommendation={openManagedRecommendation}
          onViewStudySequence={() => act(() => showLessons(view.release))} />}
      </>
      break
    }
    case 'virtual_lab': {
      const { lab } = view
      title = lab.name
      const safeUrl = isApprovedLabEntryUrl(lab.entry_url)
      content = <>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" className="min-h-11" onClick={() => act(() => showLessons(view.release))}>
            Back to lessons
          </Button>
          {lab.linked_assignment && (
            <Button
              className="min-h-11"
              onClick={() => act(() => showAssignment(view.release, lab.linked_assignment!.activity_uuid, lab))}
            >
              Open practical assignment: {lab.linked_assignment.title}
            </Button>
          )}
        </div>
        <div className="space-y-2 rounded-lg border p-3 text-sm text-muted-foreground">
          <p>
            Pinned build <code className="font-mono text-xs">{lab.build_version}</code> · SHA-256{' '}
            <code className="font-mono text-xs">{lab.build_sha256.slice(0, 12)}</code> · Units: {lab.units_system}
          </p>
          <p>
            Opening or closing this virtual laboratory does not automatically record course completion or independent mastery.
            {lab.submission_formats_note ? ` ${lab.submission_formats_note}` : ''}
          </p>
        </div>
        {safeUrl ? (
          <ManagedVirtualLabFrame lab={lab} />
        ) : (
          <p role="alert" className="rounded-lg border border-destructive p-4 text-sm text-destructive">
            This virtual laboratory entry URL did not pass client safety verification.
          </p>
        )}
      </>
      break
    }
    case 'assignment': {
      const { assignment, returnLab } = view
      title = assignment.title
      content = <>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" className="min-h-11" onClick={() => act(() => showLessons(view.release))}>
            {returnLab ? 'Back to lessons' : 'Back to course'}
          </Button>
          {returnLab && (
            <Button variant="outline" className="min-h-11" onClick={() => setView({
              kind: 'virtual_lab', release: view.release, lab: returnLab, fromPath: view.fromPath,
            })}>
              Back to virtual lab
            </Button>
          )}
        </div>
        <ManagedLinkedAssignmentPanel
          orgUuid={orgUuid}
          token={token}
          assignment={assignment}
          standalone={!returnLab}
          onAssignmentAccessLost={() =>
            setView(current => current.kind === 'assignment' && current.panelId === view.panelId
              ? { kind: 'unavailable' }
              : current)
          }
          onAssignmentUpdated={nextAssignment =>
            setView(current => current.kind === 'assignment' && current.panelId === view.panelId
              ? { ...current, assignment: nextAssignment }
              : current)
          }
        />
      </>
      break
    }
    case 'unavailable':
      if (view.section === 'paths') {
        title = 'Learning paths'
        content = <>
          <p role="status">Learning paths are unavailable for this account.</p>
          <Button variant="outline" className="min-h-11" onClick={() => act(() => showPaths())}>Try again</Button>
          <Button variant="outline" className="min-h-11" onClick={() => act(() => showCatalog())}>Back to my learning</Button>
        </>
        break
      }
      if (view.section === 'certificates') title = 'My certificates'
      content = <>
        <p role="status">{view.section === 'certificates'
          ? 'Certificates are unavailable for this account.' : 'Learning is unavailable for this account.'}</p>
        <Button variant="outline" className="min-h-11"
          onClick={() => act(() => view.section === 'certificates' ? showCertificates() : showCatalog())}>Try again</Button>
        <Button variant="outline" className="min-h-11"
          onClick={() => act(() => view.section === 'certificates' ? showCatalog() : showCertificates())}>
          {view.section === 'certificates' ? 'Back to my learning' : 'My certificates'}
        </Button>
        <p><Link href="/help" className="font-semibold underline">Contact support</Link></p>
      </>
      break
    default:
      content = <p role="status">Loading learning…</p>
  }
  return <section className="space-y-4" aria-labelledby="account-learning-title">
    <h1 ref={heading} id="account-learning-title" tabIndex={-1} className="break-words text-xl font-semibold">{title}</h1>
    {content}
  </section>
}

function ReleaseStudySequence({ orgUuid, token, release, lessons, onOpen }: {
  orgUuid: string; token: string; release: Release; lessons: Lesson[]; onOpen: (_lesson: Lesson) => void
}) {
  const { t } = useTranslation()
  const heading = useId()
  const client = useMemo(() => adaptiveRequest(orgUuid, token), [orgUuid, token])
  const [retry, setRetry] = useState(0)
  const completionRequest = useRef<AbortController | null>(null)
  const [completion, setCompletion] = useState<{
    client: typeof client; query: string; concept: string; status: 'saving' | 'failed'
  }>()
  const { course_uuid, release_uuid } = release
  const query = new URLSearchParams({ course_uuid, course_release_uuid: release_uuid }).toString()
  const [result, setResult] = useState<{ client: typeof client; query: string; sequence?: StudySequence; failed?: boolean }>()
  useEffect(() => {
    const controller = new AbortController()
    client<StudySequence>(`me/study-sequence?${query}`, 'GET', undefined, undefined, controller.signal)
      .then(sequence => {
        if (!controller.signal.aborted) setResult({ client, query, sequence })
      })
      .catch(error => {
        if (!controller.signal.aborted) setResult({
          client, query, failed: !(error instanceof AdaptiveRequestError && [401, 403, 404, 409].includes(error.status)),
        })
      })
    return () => {
      controller.abort()
      completionRequest.current?.abort()
      completionRequest.current = null
    }
  }, [client, query, retry])

  async function acknowledge(step: ReviewedStudyAction) {
    if (completionRequest.current || !step.can_acknowledge || step.acknowledged) return
    const controller = new AbortController()
    completionRequest.current = controller
    const operation = { client, query, concept: step.concept_uuid }
    setCompletion({ ...operation, status: 'saving' })
    try {
      const receipt = await client<Pick<ReviewedStudyAction, 'report_uuid' | 'report_version' | 'concept_uuid' | 'acknowledged'>>(
        `me/study-sequence/actions/${encodeURIComponent(step.concept_uuid)}/completion`, 'POST', {
          course_uuid, course_release_uuid: release_uuid, report_uuid: step.report_uuid, report_version: step.report_version,
        }, undefined, controller.signal,
      )
      if (controller.signal.aborted) return
      if (!receipt?.acknowledged || receipt.report_uuid !== step.report_uuid
        || receipt.report_version !== step.report_version || receipt.concept_uuid !== step.concept_uuid) {
        throw new Error('Study action receipt did not match the selected action')
      }
      setResult(current => {
        if (current?.client !== client || current.query !== query || !current.sequence?.reviewed_steps) return current
        const reviewed_steps = current.sequence.reviewed_steps.map(item =>
          item.report_uuid === receipt.report_uuid && item.report_version === receipt.report_version
          && item.concept_uuid === receipt.concept_uuid ? { ...item, acknowledged: true } : item)
        return { ...current, sequence: { ...current.sequence, reviewed_steps } }
      })
      setCompletion(undefined)
    } catch (error) {
      if (controller.signal.aborted) return
      if (error instanceof AdaptiveRequestError && [401, 403, 404, 409].includes(error.status)) {
        setCompletion(undefined)
        setResult(undefined)
        setRetry(value => value + 1)
      } else {
        setCompletion({ ...operation, status: 'failed' })
      }
    } finally {
      if (completionRequest.current === controller) completionRequest.current = null
    }
  }

  if (result?.client !== client || result.query !== query) return null
  const reviewed = result.sequence?.reviewed_steps ?? []
  const actionRequest = completion?.client === client && completion.query === query ? completion : undefined
  const ready = result.sequence?.status === 'ready'
  if (!result.failed && !ready && reviewed.length === 0) return null
  const labels = {
    prerequisite_gap: t('adaptiveProgress.prerequisite', 'Build a prerequisite skill'),
    practice_needed: t('adaptiveProgress.practice', 'Practise this concept'),
    more_evidence_needed: t('adaptiveProgress.insufficient', 'More evidence needed'),
    not_yet_assessed: t('adaptiveProgress.try', 'Try a concept you have not yet been assessed on'),
    review_due: t('adaptiveProgress.review', 'Review this concept'),
  }
  return <section aria-labelledby={heading} className="space-y-3 rounded-lg border p-4">
    <h2 id={heading} className="font-semibold">{t('adaptiveProgress.studySequence', 'Study sequence')}</h2>
    {reviewed.length > 0 && <div className="space-y-2 rounded-md bg-blue-50/70 p-3">
      <h3 className="text-sm font-semibold">{t('adaptiveProgress.educatorNextSteps', 'Educator next steps')}</h3>
      <ol className="list-decimal space-y-3 ps-5">
        {reviewed.map(step => {
          const lesson = step.lesson && lessons.find(item => item.available && item.activity_uuid === step.lesson?.activity_uuid)
          return <li key={step.concept_uuid} className="space-y-1 text-sm">
            <p className="font-medium">{step.concept_title}</p>
            <p>{step.action}</p>
            {lesson && <Button type="button" variant="outline" size="sm" className="h-auto whitespace-normal text-start"
              onClick={() => onOpen(lesson)}>
              {t('adaptiveProgress.openStudyStep', 'Open {{name}}', { name: lesson.name })}
            </Button>}
            {step.acknowledged ? <p role="status">{t('adaptiveProgress.studyActionDone', 'Action marked done')}</p>
              : step.can_acknowledge ? <Button type="button" variant="outline" size="sm" className="ms-2"
                disabled={actionRequest?.status === 'saving'}
                onClick={() => void acknowledge(step)}>
                {actionRequest?.status === 'saving' && actionRequest.concept === step.concept_uuid
                  ? t('adaptiveProgress.savingStudyAction', 'Saving action…')
                  : t('adaptiveProgress.acknowledgeStudyAction', 'Mark action done')}
              </Button>
              : <p className="text-muted-foreground">
                {t('adaptiveProgress.studyActionLessonUnavailable', 'The linked lesson is currently unavailable.')}
              </p>}
            {actionRequest?.status === 'failed' && actionRequest.concept === step.concept_uuid && (
              <p role="alert">{t('adaptiveProgress.studyActionSaveError', 'The action could not be saved. Try again.')}</p>
            )}
          </li>
        })}
      </ol>
    </div>}
    {result.failed ? <>
      <p role="status">{t('adaptiveProgress.sequenceUnavailable', 'Your study sequence could not be loaded.')}</p>
      <Button type="button" variant="outline" className="min-h-11" onClick={() => setRetry(value => value + 1)}>
        {t('adaptiveProgress.retrySequence', 'Retry study sequence')}
      </Button>
    </> : ready && (result.sequence?.steps.length ? <ol className="list-decimal space-y-3 ps-5">
      {result.sequence.steps.map(step => <li key={step.lesson.activity_uuid}>
        <Button type="button" variant="outline" className="min-h-11 h-auto whitespace-normal text-start"
          onClick={() => onOpen(step.lesson)}>
          {t('adaptiveProgress.openStudyStep', 'Open {{name}}', { name: step.lesson.name })}
        </Button>
        <p className="text-sm"><bdi>{step.concept_title}</bdi> · {labels[step.reason]}</p>
      </li>)}
    </ol> : reviewed.length === 0 && <p>{t('adaptiveProgress.noStudySteps', 'No review or practice activities are suggested right now.')}</p>)}
  </section>
}

function ManagedLessonTutor({
  orgUuid,
  activityUuid,
  release,
  syllabusEvidence,
}: {
  orgUuid: string
  activityUuid: string
  release: { course_uuid: string; course_release_uuid: string }
  syllabusEvidence?: { endpoint: string; token: string }
}) {
  const tutor = useLessonTutor(orgUuid, activityUuid, release)
  return <LessonTutorContent tutor={tutor} activityUuid={activityUuid} syllabusEvidence={syllabusEvidence} />
}

function ManagedLessonSyllabusEvidence({ endpoint, token, citations }: {
  endpoint: string
  token: string
  citations?: SyllabusCitation[]
}) {
  const [attempt, setAttempt] = useState(0)
  const [pdf, setPdf] = useState<(SyllabusPdf & { lessonEndpoint: string }) | null>(null)
  const [pdfUnavailable, setPdfUnavailable] = useState(false)
  const [result, setResult] = useState<{
    endpoint: string; token: string; attempt: number; citations: SyllabusCitation[] | 'unavailable'
  }>()
  useEffect(() => {
    if (citations !== undefined && attempt === 0) return
    const request = new AbortController()
    async function load() {
      try {
        const response = await secureFetch(endpoint, {
          ...RequestBodyWithAuthHeader('GET', null, null, token),
          cache: 'no-store', redirect: 'error', signal: request.signal,
        })
        if (!response.ok) throw new Error('Syllabus evidence unavailable')
        const data: unknown = await response.json()
        if (!Array.isArray(data)) throw new Error('Unexpected syllabus evidence response')
        if (!request.signal.aborted) setResult({ endpoint, token, attempt, citations: data })
      } catch {
        if (!request.signal.aborted) setResult({ endpoint, token, attempt, citations: 'unavailable' })
      }
    }
    void load()
    return () => request.abort()
  }, [citations, endpoint, token, attempt])

  const fetched = result?.endpoint === endpoint && result.token === token && result.attempt === attempt
    ? result.citations : undefined
  const evidence = attempt === 0 ? citations ?? fetched : fetched
  if (evidence === 'unavailable') return <div className="space-y-2">
    <p role="status">Syllabus evidence could not be loaded.</p>
    <Button type="button" size="sm" variant="outline" onClick={() => setAttempt(value => value + 1)}>Retry evidence</Button>
  </div>
  if (!evidence?.length && !pdfUnavailable) return null

  return <section aria-label="Syllabus evidence" className="max-w-prose space-y-3">
    <h2 className="font-semibold">Syllabus evidence</h2>
    {pdfUnavailable && <p role="status">This approved PDF is no longer available for this lesson.</p>}
    {evidence?.map(citation => <details key={citation.mapping_uuid} className="rounded-md border p-3 text-sm">
      <summary className="cursor-pointer font-medium">
        {citation.concept_title} · {citation.title} · PDF {citation.page_start === citation.page_end
          ? `page ${citation.page_start}` : `pages ${citation.page_start}–${citation.page_end}`}
      </summary>
      <p className="mt-2">{citation.evidence_kind === 'official' ? 'Official syllabus evidence' : 'Supplementary evidence'} · {citation.publisher} · {citation.syllabus_edition}</p>
      <blockquote className="mt-2 whitespace-pre-wrap break-words border-s-2 ps-3">{citation.evidence_quote}</blockquote>
      {citation.pdf_available && <Button type="button" size="sm" variant="outline" className="mt-2" onClick={() => {
        setPdfUnavailable(false)
        setPdf({ title: citation.title, page: citation.original_page ?? citation.page_start, lessonEndpoint: endpoint,
          endpoint: `${endpoint}/${encodeURIComponent(citation.mapping_uuid)}/pdf` })
      }}>Open PDF · p. {citation.original_page ?? citation.page_start}</Button>}
      {citation.original_page != null && <SyllabusFigurePreview
        endpoint={`${endpoint}/${encodeURIComponent(citation.mapping_uuid)}/page`}
        token={token} label={`Inspect cited PDF page ${citation.original_page}`}
        alt={`Original rendering of PDF page ${citation.original_page}`} />}
    </details>)}
    <SyllabusPdfDialog source={pdf?.lessonEndpoint === endpoint ? pdf : null} token={token} onClose={() => setPdf(null)}
      onAccessLost={() => {
        setPdf(null)
        setPdfUnavailable(true)
        setAttempt(value => value + 1)
      }} />
  </section>
}

function LessonCompletion({ receipt, request, onComplete, media }: {
  receipt?: Completion; request?: 'saving' | 'failed'; onComplete: () => void; media?: boolean
}) {
  if (!receipt) return null
  if (receipt.activity_completed) {
    return <p role="status">{receipt.course_completed ? 'Course completed.' : 'Lesson completed.'}</p>
  }
  return <div className="space-y-2">
    <Button className="min-h-11" disabled={request === 'saving'} onClick={onComplete}>
      {request === 'saving' ? 'Saving completion…' : 'Mark lesson complete'}
    </Button>
    {request === 'failed' && <p role="alert">{media
      ? 'Completion could not be saved. Load the lesson media and try again.'
      : 'Completion could not be saved. Try again.'}</p>}
  </div>
}

function ManagedReleaseMedia({
  learnerUuid,
  orgUuid,
  release,
  lesson,
  mediaUrl,
  refreshSession,
}: {
  learnerUuid?: string
  orgUuid: string
  release: Release
  lesson: Lesson
  mediaUrl: string
  refreshSession?: (_force?: boolean) => Promise<void>
}) {
  const [retry, setRetry] = useState(0)
  const [failed, setFailed] = useState(false)

  const [video, setVideo] = useState<HTMLVideoElement | null>(null)
  const [tracks, setTracks] = useState<TranscriptTrack[] | null>(null)
  const preferenceKey = playbackPreferenceKey({
    learnerUuid, orgUuid, courseUuid: release.course_uuid,
    releaseUuid: release.release_uuid, activityUuid: lesson.activity_uuid,
  })

  async function retryMedia() {
    setFailed(false)
    setTracks(null)
    setVideo(null)
    await refreshSession?.(true).catch(() => {})
    setRetry(value => value + 1)
  }

  const activity = {
    activity_uuid: lesson.activity_uuid,
    name: lesson.name,
    content: { filename: lesson.format === 'pdf' ? 'lesson.pdf' : 'lesson.mp4' },
  }

  return <div className="space-y-3">
    {lesson.format === 'pdf' && <>
      <DocumentPdfActivity
        key={`${mediaUrl}:${retry}`}
        activity={activity}
        course={{ course_uuid: release.course_uuid }}
        mediaUrl={mediaUrl}
        onRetry={retryMedia}
      />
      <Button type="button" variant="outline" className="min-h-11" onClick={() => void retryMedia()}>
        Refresh document access
      </Button>
    </>}
    {lesson.format === 'video' && <>
      {!failed && <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-black">
        <LearnHousePlayer
          key={`${mediaUrl}:${retry}`}
          src={mediaUrl}
          title={lesson.name}
          crossOrigin="use-credentials"
          playbackPreferenceKey={preferenceKey}
          onVideoElement={setVideo}
          onTranscriptTracks={setTracks}
          poster={lesson.has_poster ? `${mediaUrl}/poster` : undefined}
          captions={lesson.caption_codes?.map(code => ({
            code, label: code, url: `${mediaUrl}/captions/${encodeURIComponent(code)}`,
          }))}
          onCaptionsUnavailable={() => setFailed(true)}
          onMediaError={() => setFailed(true)}
        />
      </div>}
      {!failed && !!lesson.caption_codes?.length && <VideoTranscript key={retry} tracks={tracks} video={video} />}
      {failed && <div className="space-y-2" role="alert">
        <p>Video could not be loaded. Your access may have expired or the connection may have changed.</p>
        <Button type="button" variant="outline" className="min-h-11" onClick={() => void retryMedia()}>
          Refresh access and retry
        </Button>
      </div>}
    </>}
  </div>
}

function ManagedVirtualLabFrame({ lab }: { lab: VirtualLabLesson }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [expanded, setExpanded] = useState(false)

  function toggleFullscreen() {
    if (typeof document === 'undefined') return
    if (!document.fullscreenElement) {
      void containerRef.current?.requestFullscreen?.().then(() => setExpanded(true)).catch(() => {})
    } else {
      void document.exitFullscreen?.().then(() => setExpanded(false)).catch(() => {})
    }
  }

  return (
    <div ref={containerRef} className="space-y-2 rounded-lg border bg-card p-2">
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <span className="text-xs font-medium text-muted-foreground">
          Isolated simulation frame ({lab.lab_id})
        </span>
        <Button type="button" variant="outline" size="sm" className="min-h-10" onClick={toggleFullscreen}>
          {expanded ? 'Exit fullscreen' : 'Fullscreen lab'}
        </Button>
      </div>
      <div className="relative h-[70vh] min-h-[480px] w-full overflow-hidden rounded-md bg-slate-950">
        <iframe
          key={`${lab.release_uuid}:${lab.activity_uuid}:${lab.build_sha256}`}
          src={lab.entry_url}
          title={lab.name}
          className="h-full w-full border-0"
          sandbox="allow-scripts allow-downloads"
          allow="fullscreen"
          allowFullScreen
          referrerPolicy="no-referrer"
        />
      </div>
    </div>
  )
}
