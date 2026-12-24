import type {
  ActivityVersionRead, AllocationCorrectionReceipt,
  ApiReadCurrentAttemptApiV1StudytomyAdaptiveOrgsOrgUuidMeAttemptsCurrentGetData as Attempt,
} from '../generated/types.gen'

// Compile-only wire-format tests. Dates and UUIDs remain JSON strings.
const timestamp: ActivityVersionRead['created_at'] = '2026-12-24T00:00:00Z'
const id: AllocationCorrectionReceipt['correction_uuid'] = '00000000-0000-4000-8000-000000000001'
const query: Attempt['query'] = { purpose: 'practice', source_activity_uuid: id }
const nullable: Attempt['query'] = { ...query, course_release_uuid: null }
// @ts-expect-error The backend does not allow arbitrary attempt purposes.
const invalid: Attempt['query'] = { ...query, purpose: 'ungraded' }
// @ts-expect-error The tenant path is mandatory.
const noTenant: Omit<Attempt, 'url'> = { query }
void [timestamp, nullable, invalid, noTenant]
