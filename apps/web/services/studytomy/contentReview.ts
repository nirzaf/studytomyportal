import type * as Api from '@services/api-sdk/types.gen'
import * as portalApi from '@services/api-sdk/operations.gen'
import { secureFetch } from '@services/utils/ts/requests'

export type CourseEvidence = Pick<Api.ContentEvidenceRead, 'evidence_uuid' | 'revision_sha256' | 'purpose' | 'verified_at'>

export type CourseReviewEvidenceSelection = Api.ContentReviewEvidenceSelection

export type CourseReviewCandidate = Omit<Api.ContentReviewCandidate, 'evidence' | 'exam_papers'> & {
  evidence: CourseEvidence[]
  next_before_id: number | null
  exam_papers?: ExamPaperPreview[]
}

export type RubricCriterion = Api.RubricCriterion

export type ExamPaperPreview = Omit<Api.ExamPaperPreview, 'sections'> & {
  sections: (Omit<Api.ExamSectionView, 'questions'> & {
    questions: (Api.ExamQuestionView & { choices: string[] })[]
  })[]
}

type CourseReviewReceipt = Api.CourseReviewReceipt

type ReleasePreflight = Api.CourseReleasePreflight
export type CourseReleaseReceipt = Api.CourseReleaseReceipt

export class CourseReviewError extends Error {
  readonly code?: string

  constructor(code?: string) {
    super('Course review request failed')
    this.code = code
  }
}

export function courseReviewClient(orgUuid: string, courseUuid: string, token: string) {
  const course = { org_uuid: orgUuid, course_uuid: courseUuid }
  async function request(url: string, signal: AbortSignal, options?: RequestInit) {
    const headers = new Headers(options?.headers)
    headers.set('Authorization', `Bearer ${token}`)
    const response = await secureFetch(url, {
      ...options, headers, signal, cache: 'no-store',
    })
    if (!response.ok) {
      const data = await response.json().catch(() => null)
      throw new CourseReviewError(data?.detail?.code)
    }
    return response
  }
  return {
    async candidate(signal: AbortSignal, before?: number): Promise<CourseReviewCandidate> {
      const suffix = before === undefined ? '' : `?before_id=${before}`
      return (await request(portalApi.apiContentReviewCandidate.url(course, suffix), signal)).json()
    },
    async decide(body: Api.CourseReviewCommand, key: string, signal: AbortSignal): Promise<CourseReviewReceipt> {
      return (await request(portalApi.apiRecordCourseReview.url(course), signal, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key },
        body: JSON.stringify(body),
      })).json()
    },
    async verifyRelease(reviewUuid: string, signal: AbortSignal): Promise<ReleasePreflight> {
      return (await request(portalApi.apiVerifyCourseRelease.url({ ...course, review_uuid: reviewUuid }), signal, { method: 'POST' })).json()
    },
    async recordRelease(reviewUuid: string, signal: AbortSignal): Promise<CourseReleaseReceipt> {
      return (await request(portalApi.apiRecordCourseRelease.url({ ...course, review_uuid: reviewUuid }), signal, { method: 'POST' })).json()
    },
    async upload(body: FormData, key: string, signal: AbortSignal): Promise<CourseEvidence> {
      return (await request(portalApi.apiUploadCourseEvidence.url(course), signal, {
        method: 'POST',
        headers: { 'Idempotency-Key': key },
        body,
      })).json()
    },
    async verifyEvidence(selection: CourseReviewEvidenceSelection, signal: AbortSignal): Promise<CourseEvidence[]> {
      return (await request(portalApi.apiVerifyCourseReviewEvidence.url(course), signal, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(selection),
      })).json()
    },
    async designateManagedDraft(signal: AbortSignal): Promise<void> {
      await request(portalApi.apiDesignateManagedCourse.url(course), signal, { method: 'PUT' })
    },
    async attachment(id: string, signal: AbortSignal): Promise<Blob> {
      return (await request(portalApi.apiDownloadCourseEvidence.url({ ...course, evidence_uuid: id }), signal)).blob()
    },
  }
}

export type CourseReviewClient = ReturnType<typeof courseReviewClient>
