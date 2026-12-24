import * as portalApi from '@services/api-sdk/operations.gen'
import type * as Api from '@services/api-sdk/types.gen'
import { getAPIUrl } from '@services/config/config'
import { RequestBodyWithAuthHeader, secureFetch } from '@services/utils/ts/requests'

export const assessmentAppealReasons = ['marking', 'submitted_response', 'assessment_conditions'] as const
export type AssessmentAppealReason = typeof assessmentAppealReasons[number]

export type DefinitionKind = 'curriculum' | 'item' | 'diagnostic'
export type Definition = Required<Api.DefinitionChoice>

export type AdaptiveConfiguration = Omit<Api.AdaptiveConfiguration, 'curricula' | 'items' | 'diagnostics'> & {
  curricula: Definition[]
  items: Definition[]
  diagnostics: Definition[]
}

export type Mapping = Api.LessonMappingInput

export type CurriculumReview = Omit<Api.CurriculumReviewSnapshot, 'mappings'> & {
  mappings: (Mapping & Pick<Api.CurriculumMappingSnapshot, 'concept_uuid' | 'archived'>)[]
}

export type Question = {
  prompt: Api.IssuedQuestion['question']['prompt']
  kind: NonNullable<Api.IssuedQuestion['question']['kind']>
  unit?: Api.NumberQuestion['unit']
  options?: Api.PublicOption[]
}

export type AttemptPurpose = NonNullable<Api.AttemptRead['purpose']>
export type ReportNextStep = Omit<Api.ReportNextStep, 'target'> & { target?: Api.ReportStudyTarget }
export type ManagedLessonTarget = Omit<Api.ReportLessonLink, 'title'>
export type AdaptiveReleaseScope = Pick<Api.TopicScope, 'course_uuid' | 'course_release_uuid'>
export type IssuedQuestion = Omit<Required<Api.IssuedQuestion>, 'question'> & { question: Question }
export type AdaptiveAttempt = Pick<Api.AttemptRead, 'uuid' | 'status' | 'version' | 'answered_count' | 'skipped_count'> & {
  purpose: AttemptPurpose
  current_item: IssuedQuestion | null
}

export function getCurrentAdaptiveAttempt(
  request: AdaptiveRequest, activityUuid: string, purpose: AttemptPurpose, signal?: AbortSignal, releaseUuid?: string,
): Promise<AdaptiveAttempt | null> {
  const params = new URLSearchParams({ source_activity_uuid: activityUuid, purpose })
  if (releaseUuid) params.set('course_release_uuid', releaseUuid)
  return request<AdaptiveAttempt | null>(portalApi.apiReadCurrentAttempt.adaptive({}, `?${params}`), 'GET', undefined, undefined, signal)
}

export type NativePreview = Pick<Api.NativeItemSourceRead, 'source_digest'> & { question: Question }

export type ItemReview = Pick<Api.ItemReviewSnapshot, 'content_digest' | 'rights_reference' | 'allowed_use'> & {
  item: Pick<Api.ItemRevisionStaffRead, 'version' | 'difficulty' | 'hint_ladder' | 'error_codes'> & { question: Question }
  item_version?: Api.ItemGradingReviewSnapshot['item_version']
  evaluator_version?: Api.ItemGradingReviewSnapshot['evaluator_version']
  private_answer?: Record<string, string>
}
export type DiagnosticReview = Pick<Api.DiagnosticStaffRead, 'content_digest' | 'manifest'>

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
