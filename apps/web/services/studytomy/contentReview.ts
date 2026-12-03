import { getAPIUrl } from '@services/config/config'
import { secureFetch } from '@services/utils/ts/requests'

export type CourseEvidence = {
  evidence_uuid: string
  revision_sha256: string
  purpose: 'content_rights' | 'content_accessibility'
  verified_at: string
}

export type CourseReviewEvidenceSelection = {
  revision_sha256: string
  rights_evidence_uuid: string
  accessibility_evidence_uuid: string
}

export type CourseReviewCandidate = {
  revision_sha256: string
  evidence: CourseEvidence[]
  next_before_id: number | null
  current_review?: CourseReviewReceipt | null
  grounding_review_required?: boolean
  media_review_blocked?: boolean
  exam_review_blocked?: boolean
  exam_papers?: ExamPaperPreview[]
  rubric_binding?: { tasks: { task_uuid: string; title: string; criteria: RubricCriterion[] }[] }
  syllabus_citations?: {
    mapping_uuid: string
    title: string
    publisher: string
    syllabus_edition: string
    concept_title: string
    page_start: number
    page_end: number
    evidence_kind: 'official' | 'supplementary'
    evidence_quote: string
  }[]
}

export type RubricCriterion = { key: string; label: string; maximum_points: number }

export type ExamPaperPreview = {
  title: string
  curriculum_uuid: string
  due_at: string
  duration_minutes?: number
  total_marks: number
  digest: string
  sections: {
    title: string
    questions: {
      title: string
      prompt: string
      concept: string
      kind: 'QUIZ' | 'NUMBER_ANSWER' | 'SHORT_ANSWER'
      marks: number
      choices: string[]
      key: string[]
      response_type?: 'single' | 'multiple'
      unit?: string
      tolerance?: number
    }[]
  }[]
}

type CourseReviewReceipt = {
  uuid: string
  revision_sha256: string
  decision: 'approved' | 'changes_requested'
}

type ReleasePreflight = { review_uuid: string; revision_sha256: string }
export type CourseReleaseReceipt = ReleasePreflight & { uuid: string }

export class CourseReviewError extends Error {
  readonly code?: string

  constructor(code?: string) {
    super('Course review request failed')
    this.code = code
  }
}

export function courseReviewClient(orgUuid: string, courseUuid: string, token: string) {
  const base = `${getAPIUrl()}studytomy/orgs/${encodeURIComponent(orgUuid)}/courses/${encodeURIComponent(courseUuid)}`
  async function request(path: string, signal: AbortSignal, options?: RequestInit) {
    const headers = new Headers(options?.headers)
    headers.set('Authorization', `Bearer ${token}`)
    const response = await secureFetch(`${base}/${path}`, {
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
      return (await request(`content-review-candidate${suffix}`, signal)).json()
    },
    async decide(body: object, key: string, signal: AbortSignal): Promise<CourseReviewReceipt> {
      return (await request('content-review-decisions', signal, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key },
        body: JSON.stringify(body),
      })).json()
    },
    async verifyRelease(reviewUuid: string, signal: AbortSignal): Promise<ReleasePreflight> {
      return (await request(`content-review-decisions/${encodeURIComponent(reviewUuid)}/release-preflight`, signal, { method: 'POST' })).json()
    },
    async recordRelease(reviewUuid: string, signal: AbortSignal): Promise<CourseReleaseReceipt> {
      return (await request(`content-review-decisions/${encodeURIComponent(reviewUuid)}/release`, signal, { method: 'POST' })).json()
    },
    async upload(body: FormData, key: string, signal: AbortSignal): Promise<CourseEvidence> {
      return (await request('evidence-files', signal, {
        method: 'POST',
        headers: { 'Idempotency-Key': key },
        body,
      })).json()
    },
    async verifyEvidence(selection: CourseReviewEvidenceSelection, signal: AbortSignal): Promise<CourseEvidence[]> {
      return (await request('content-review-candidate/verify-evidence', signal, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(selection),
      })).json()
    },
    async designateManagedDraft(signal: AbortSignal): Promise<void> {
      await request('managed-draft', signal, { method: 'PUT' })
    },
    async attachment(id: string, signal: AbortSignal): Promise<Blob> {
      return (await request(`evidence-files/${encodeURIComponent(id)}/content`, signal)).blob()
    },
  }
}

export type CourseReviewClient = ReturnType<typeof courseReviewClient>
