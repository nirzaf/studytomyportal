import type * as Api from '@services/api-sdk/types.gen'
/**
 * Shared TypeScript contracts for Studytomy governance, staff capabilities,
 * and scoped access decisions (TASK-002, TASK-003).
 *
 * Backend scopes are authoritative; client-side flags are display hints only
 * and never grant permission.
 */

export type StudyPolicyKey = Api.StudyPolicyKey

export type StudyPolicyStatus = Api.StudyPolicyStatus
export type StudyOfferKind = Api.StudyReadinessRead['offer_kind']

export type StudyOwnerFunction = Api.StudyOwnerFunction

export type StudyStaffScopeKind = Api.StudyStaffScopeKind

export type StudytomyCapabilityName = keyof StudytomyCapabilities

export type StudytomyCapabilities = Required<Api.StudytomyCapabilities>

export const DEFAULT_DENY_STUDYTOMY_CAPABILITIES: Readonly<StudytomyCapabilities> = {
  family_authority_review: false,
  learner_eligibility_review: false,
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

export type StudyStaffScopeCreate = Api.StudyStaffScopeCreate & { capability: StudytomyCapabilityName }

export type StudyStaffScopeRead = Api.StudyStaffScopeRead & {
  capability: StudytomyCapabilityName
  status: 'active' | 'revoked'
}

export type StudyStaffScopeRevoke = Api.StudyStaffScopeRevoke

/** Returned only after server authorization; never accepted as proof of delegation. */
export type FinancialDelegationLimit = Omit<Api.StudyFinancialDelegationRead, 'owner_uuid'>

export type StudyFinancialDelegationRead = Api.StudyFinancialDelegationRead

export type StudyReadinessBlocker = Required<Api.StudyReadinessBlocker>

export type StudyCourseReadiness = Omit<Api.StudyReadinessRead, 'blockers'> & { blockers: StudyReadinessBlocker[] }

export type StudyPolicyDecisionState = Api.StudyPolicyDecisionState

export type StudyPolicyDecisionValue = Required<Api.StudyPolicyDecisionValue>

export type StudyPolicyBody = Required<Api.StudyPolicyBody>

export type StudyPolicyApprovalRead = Api.StudyPolicyApprovalRead

export type StudyPolicyVersionRead = Omit<Required<Api.StudyPolicyVersionRead>, 'body'> & { body: StudyPolicyBody }

export type StudyPolicyWorkspace = Omit<Api.PolicyWorkspaceRead, 'policies'> & { policies: StudyPolicyVersionRead[] }

export type StudyOwnerAssignmentRead = Required<Api.StudyOwnerAssignmentRead> & {
  financial_limit_minor?: number | null
  financial_limit_currency?: string | null
  delegation_policy_version_id?: number | null
}

export type StudyOfferDraftRead = Api.StudyOfferDraftRead

export type StudyPrivacyStatus = Api.StudyPrivacyStatusRead & { publicity_controls_available: false }

export type StudyConsentPurpose = Api.StudyConsentPurpose

export type StudyConsentChoice = Api.StudyConsentChoice

export type StudyConsentNoticeRead = Api.StudyConsentNoticeRead

export type StudyConsentEventRead = Api.StudyConsentEventRead

export type StudyRelationshipStatus = Api.StudyRelationshipStatus

export type StudyFamilyReviewQueueItem = Api.StudyFamilyReviewQueueItem

export type StudyRelationshipRead = Api.StudyRelationshipRead

export type StudyRelationshipReview = Omit<Api.StudyRelationshipReviewRead,
  'withdrawal_evidence_reference' | 'withdrawal_reason_code' | 'withdrawn_at'
>

export type StudyRelationshipDecisionCreate = Api.StudyRelationshipDecisionCreate & Required<Pick<Api.StudyRelationshipDecisionCreate,
  'approved_scopes' | 'valid_to'
>>

export type StudyLearnerControlMode = Api.StudyLearnerControlMode
export type StudyLearnerProfileStatus = Api.StudyLearnerProfileStatus
export type StudyEligibilityKind = Api.StudyEligibilityKind
export type StudyEligibilityOutcome = Api.StudyEligibilityOutcome

export type StudyEligibilityDecisionCreate = Api.StudyEligibilityDecisionCreate

export type StudyEligibilityDecisionRead = Api.StudyEligibilityDecisionRead

export type StudyLearnerProfileRead = Api.StudyLearnerProfileRead
