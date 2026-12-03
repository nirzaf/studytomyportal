/**
 * Shared TypeScript contracts for Studytomy governance, staff capabilities,
 * and scoped access decisions (TASK-002, TASK-003).
 *
 * Backend scopes are authoritative; client-side flags are display hints only
 * and never grant permission.
 */

export type StudyPolicyKey =
  | 'D-01'
  | 'D-02'
  | 'D-03'
  | 'D-04'
  | 'D-05'
  | 'D-06'
  | 'D-07'
  | 'D-08'
  | 'D-09'
  | 'D-10'
  | 'D-11'
  | 'D-12'
  | 'D-13'
  | 'D-14'
  | 'D-15'
  | 'D-16'
  | 'D-17'
  | 'D-18'
  | 'D-19'
  | 'D-20'

export type StudyPolicyStatus = 'draft' | 'approved' | 'superseded' | 'withdrawn'
export type StudyOfferKind = 'course' | 'membership'

export type StudyOwnerFunction =
  | 'business'
  | 'education'
  | 'safeguarding'
  | 'family_services'
  | 'support'
  | 'commercial'
  | 'service'
  | 'privacy'

export type StudyStaffScopeKind =
  | 'course'
  | 'learner'
  | 'case'
  | 'offer'
  | 'order'
  | 'collection'
  | 'function'

export type StudytomyCapabilityName =
  | 'family_authority_review'
  | 'learner_dossier_read'
  | 'safeguarding_case_review'
  | 'financial_reconciliation'
  | 'refund_approval'
  | 'offer_publication'
  | 'adaptive_curriculum_author'
  | 'content_release_review'
  | 'assessment_moderation'
  | 'progress_report_review'
  | 'privacy_retention_review'
  | 'support_operating_report'

export interface StudytomyCapabilities {
  family_authority_review: boolean
  learner_dossier_read: boolean
  safeguarding_case_review: boolean
  financial_reconciliation: boolean
  refund_approval: boolean
  offer_publication: boolean
  adaptive_curriculum_author: boolean
  content_release_review: boolean
  assessment_moderation: boolean
  progress_report_review: boolean
  privacy_retention_review: boolean
  support_operating_report: boolean
}

export const DEFAULT_DENY_STUDYTOMY_CAPABILITIES: Readonly<StudytomyCapabilities> = {
  family_authority_review: false,
  learner_dossier_read: false,
  safeguarding_case_review: false,
  financial_reconciliation: false,
  refund_approval: false,
  offer_publication: false,
  adaptive_curriculum_author: false,
  content_release_review: false,
  assessment_moderation: false,
  progress_report_review: false,
  privacy_retention_review: false,
  support_operating_report: false,
}

export interface StudytomyAccessDecision {
  allowed: boolean
  code: string
  scope: string | null
  policy_version_ids: number[]
  access_version: number
  next_action: string | null
  public_message: string
}

export interface StudyStaffScopeCreate {
  capability: StudytomyCapabilityName
  scope_kind: StudyStaffScopeKind
  scope_uuid: string
  is_exclusion?: boolean
  evidence_reference: string
}

export interface StudyStaffScopeRead extends Omit<StudyStaffScopeCreate, 'scope_uuid'> {
  scope_record_uuid: string
  owner_uuid: string
  scope_uuid: string | null
  status: 'active' | 'revoked'
  created_by_user_uuid: string
  created_at: string
}

export interface StudyStaffScopeRevoke {
  evidence_reference: string
}

/** Returned only after server authorization; never accepted as proof of delegation. */
export interface FinancialDelegationLimit {
  currency: string
  max_amount_minor: number
  policy_version_id: number
  evidence_reference: string
}

export interface StudyFinancialDelegationRead {
  owner_uuid: string
  currency: string
  max_amount_minor: number
  policy_version_id: number
  evidence_reference: string
}

export interface StudyReadinessBlocker {
  code: string
  policy_key: StudyPolicyKey | null
  message: string
  next_step: string
}

export interface StudyCourseReadiness {
  course_uuid: string
  offer_kind: StudyOfferKind
  ready_to_sell: boolean
  blockers: StudyReadinessBlocker[]
  evaluated_at: string
}

export type StudyPolicyDecisionState = 'pending' | 'specified' | 'not_applicable'

export interface StudyPolicyDecisionValue {
  state: StudyPolicyDecisionState
  value: unknown | null
  rationale: string | null
  evidence_reference: string | null
}

export interface StudyPolicyBody {
  decision_items: Record<string, StudyPolicyDecisionValue>
}

export interface StudyPolicyApprovalRead {
  responsibility: StudyOwnerFunction
  approver_user_uuid: string
  evidence_reference: string
  rationale: string
  approved_at: string
}

export interface StudyPolicyVersionRead {
  policy_uuid: string
  policy_key: StudyPolicyKey
  scope_kind: string
  scope_uuid: string
  version: number
  status: StudyPolicyStatus
  body: StudyPolicyBody
  evidence_reference: string
  evidence_sha256: string | null
  effective_from: string
  effective_to: string | null
  created_by_user_uuid: string
  approved_at: string | null
  supersedes_policy_uuid: string | null
  created_at: string
  approvals: StudyPolicyApprovalRead[]
  required_responsibilities: StudyOwnerFunction[]
}

export interface StudyPolicyWorkspace {
  can_propose: boolean
  responsibilities: StudyOwnerFunction[]
  policies: StudyPolicyVersionRead[]
}

export interface StudyOwnerAssignmentRead {
  owner_uuid: string
  user_uuid: string
  responsibility: StudyOwnerFunction
  scope_kind: string
  scope_uuid: string
  status: 'active' | 'ended'
  evidence_reference: string
  effective_from: string
  effective_to: string | null
  assigned_by_user_uuid: string
  ended_by_user_uuid: string | null
  ended_at: string | null
  end_evidence_reference: string | null
  created_at: string
  financial_limit_minor?: number | null
  financial_limit_currency?: string | null
  delegation_policy_version_id?: number | null
}

export interface StudyOfferDraftRead {
  offer_uuid: string
  offer_kind: StudyOfferKind
  status: string
  version_no: number
  current_version: number
  current_version_uuid: string
  content_sha256: string
  terms: Record<string, unknown>
  validation_blockers: string[]
  created_at: string
}

export interface StudyPrivacyStatus {
  learner_profile_protected: boolean
  visibility_mode: 'private_default' | 'standard_account_profile'
  publicity_controls_available: false
}

export type StudyConsentPurpose =
  | 'learning_terms'
  | 'ai_assistance'
  | 'community'
  | 'sharing'
  | 'marketing'
  | 'publicity'

export type StudyConsentChoice = 'accept' | 'decline' | 'withdraw'

export interface StudyConsentNoticeRead {
  purpose: StudyConsentPurpose
  notice_version: string
  notice_text: string
  scope_codes: string[]
  policy_version_ids: number[]
}

export interface StudyConsentEventRead {
  event_uuid: string
  purpose: StudyConsentPurpose
  choice: StudyConsentChoice
  withdraws_event_uuid: string | null
  notice_version: string
  scope_codes: string[]
  policy_version_ids: number[]
  provenance: string
  effective_at: string
  created_at: string
}

export type StudyRelationshipStatus =
  | 'pending'
  | 'accepted'
  | 'denied'
  | 'withdrawn'
  | 'restricted'
  | 'disputed'
  | 'revoked'
  | 'expired'

export interface StudyFamilyReviewQueueItem {
  learner_uuid: string
  relationship_uuid: string
  status: StudyRelationshipStatus
  requested_scopes: string[]
  approved_scopes: string[]
  authority_version: number
  created_at: string
  updated_at: string
}

export interface StudyRelationshipRead extends StudyFamilyReviewQueueItem {
  relationship_type: 'guardian'
  valid_from: string | null
  valid_to: string | null
  decided_at: string | null
}

export interface StudyRelationshipReview extends StudyRelationshipRead {
  adult_user_uuid: string
  request_evidence_reference: string
  request_policy_version_ids: number[]
  decision_policy_version_ids: number[] | null
  decision_evidence_reference: string | null
  decision_reason_code: string | null
}

export interface StudyRelationshipDecisionCreate {
  outcome: 'accept' | 'deny'
  expected_version: number
  approved_scopes: string[]
  valid_from?: string | null
  valid_to: string | null
  evidence_reference: string
  reason_code: string
}

export type StudyLearnerControlMode = 'unresolved' | 'dependent' | 'independent'
export type StudyLearnerProfileStatus = 'pending' | 'active' | 'suspended' | 'closed'
export type StudyEligibilityKind = 'learning' | 'independent_participation' | 'purchase'
export type StudyEligibilityOutcome = 'eligible' | 'ineligible' | 'review_required'

export interface StudyEligibilityDecisionCreate {
  eligibility_kind: StudyEligibilityKind
  outcome: StudyEligibilityOutcome
  evidence_reference: string
  effective_to?: string | null
  review_due_at?: string | null
  control_mode?: StudyLearnerControlMode | null
}

export interface StudyEligibilityDecisionRead {
  decision_uuid: string
  eligibility_kind: StudyEligibilityKind
  outcome: StudyEligibilityOutcome
  policy_version_ids: number[]
  evidence_reference: string
  effective_from: string
  effective_to: string | null
  review_due_at: string | null
  policy_current: boolean
  currently_eligible: boolean
  created_at: string
}

export interface StudyLearnerProfileRead {
  learner_uuid: string
  user_uuid: string
  status: StudyLearnerProfileStatus
  control_mode: StudyLearnerControlMode
  time_zone: string | null
  access_version: number
  eligibility_decisions: StudyEligibilityDecisionRead[]
  created_at: string
  updated_at: string
}
