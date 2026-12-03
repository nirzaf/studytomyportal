import { getAPIUrl } from '@services/config/config'
import { RequestBodyWithAuthHeader, secureFetch } from '@services/utils/ts/requests'

export const assessmentAppealReasons = ['marking', 'submitted_response', 'assessment_conditions'] as const
export type AssessmentAppealReason = typeof assessmentAppealReasons[number]

export type DefinitionKind = 'curriculum' | 'item' | 'diagnostic'
export type Definition = {
  uuid: string
  label: string
  status: 'draft' | 'published' | 'retired'
  version: number
  curriculum_uuid: string
  concept_uuid: string | null
  independent: boolean
  content_digest: string | null
}

export type AdaptiveConfiguration = {
  can_author: boolean
  can_review: boolean
  can_view_topic_timeline: boolean
  can_view_staff_mastery: boolean
  can_review_reports: boolean
  curricula: Definition[]
  concepts: { uuid: string; title: string; curriculum_uuid: string }[]
  items: Definition[]
  diagnostics: Definition[]
  activities: { uuid: string; name: string; version: number }[]
}

export type Mapping = {
  activity_uuid: string
  activity_version: number
  course_uuid: string
  usage: 'teach' | 'practice' | 'review'
}

type ConceptDraft = { code: string; title: string; objective: string; sequence: number }
type Prerequisite = { concept_code: string; prerequisite_code: string }
type MappingReference = Pick<Mapping, 'course_uuid' | 'activity_uuid' | 'usage'> & { concept_uuid: string }

export type CurriculumReview = {
  curriculum: {
    uuid: string; version: number; subject: string; level: string; language: string
    jurisdiction: string | null; programme_metadata: Record<string, unknown> | null
  }
  source_reference: string
  rights_reference: string
  concepts: (ConceptDraft & { uuid: string; archived: boolean })[]
  prerequisites: Prerequisite[]
  mappings: (Mapping & { concept_uuid: string; archived: boolean })[]
  content_digest: string
  mapping_validation?: {
    active_concepts: number
    concepts_with_current_mappings: number
    stale_mappings: MappingReference[]
  } | null
}

export type Question = {
  prompt: string
  kind: 'number' | 'single_choice'
  unit?: string
  options?: { option_uuid: string; text: string }[]
}

export type AttemptPurpose = 'diagnostic' | 'practice'
export type ReportNextStep = {
  concept_uuid: string
  action: string
  target?: { release_uuid: string; activity_uuid: string }
}
export type ManagedLessonTarget = { course_uuid: string; release_uuid: string; activity_uuid: string }
export type AdaptiveReleaseScope = { course_uuid: string; course_release_uuid: string }
export type IssuedQuestion = {
  uuid: string
  ordinal: number
  question: Question
  allowed_actions: ('answer' | 'skip')[]
}
export type AdaptiveAttempt = {
  uuid: string
  purpose: AttemptPurpose
  status: 'active' | 'completed' | 'abandoned' | 'expired' | 'invalidated'
  version: number
  answered_count: number
  skipped_count: number
  current_item: IssuedQuestion | null
}

export function getCurrentAdaptiveAttempt(
  request: AdaptiveRequest, activityUuid: string, purpose: AttemptPurpose, signal?: AbortSignal, releaseUuid?: string,
): Promise<AdaptiveAttempt | null> {
  const params = new URLSearchParams({ source_activity_uuid: activityUuid, purpose })
  if (releaseUuid) params.set('course_release_uuid', releaseUuid)
  return request<AdaptiveAttempt | null>(`me/attempts/current?${params}`, 'GET', undefined, undefined, signal)
}

export type NativePreview = {
  source_digest: string
  question: Question
}

export type ItemReview = {
  item: { question: Question; version: number; difficulty: number; hint_ladder: string[]; error_codes: Record<string, string> }
  content_digest: string
  rights_reference: string
  allowed_use: 'practice_only' | 'independent_diagnostic'
  item_version?: number
  evaluator_version?: string
  private_answer?: Record<string, string>
}
export type DiagnosticReview = {
  content_digest: string
  manifest: {
    required_concepts: string[]
    pool: { uuid: string; concept_uuid: string }[]
    limits: { minimum_scored_per_concept: number }
  }
}

export class AdaptiveRequestError extends Error {
  constructor(readonly status: number, readonly code: string | undefined, message: string) {
    super(message)
  }
}

export type AdaptiveRequest = <T>(
  path: string, method?: 'GET' | 'POST' | 'PUT', body?: object, key?: string, signal?: AbortSignal
) => Promise<T>

export function adaptiveRequest(orgUuid: string, accessToken: string): AdaptiveRequest {
  return async <T,>(
    path: string, method = 'GET', body?: object, key?: string, signal?: AbortSignal,
  ): Promise<T> => {
    const options = RequestBodyWithAuthHeader(method, body ?? null, null, accessToken)
    const headers = new Headers(options.headers)
    if (key) headers.set('Idempotency-Key', key)
    const response = await secureFetch(
      `${getAPIUrl()}studytomy/adaptive/orgs/${encodeURIComponent(orgUuid)}/${path}`,
      { ...options, headers, cache: 'no-store', signal },
    )
    const data = await response.json().catch(() => null)
    if (!response.ok) {
      const detail = data?.detail
      const validation = Array.isArray(detail)
        ? detail.map(({ loc, msg }) => `${loc?.slice(1).join(' · ')} — ${msg}`).join(' ')
        : undefined
      throw new AdaptiveRequestError(
        response.status,
        detail?.code,
        (typeof detail === 'string' ? detail : detail?.message) ||
          validation || 'Unable to complete the adaptive configuration request.',
      )
    }
    return data as T
  }
}
