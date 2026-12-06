export type LearnerTrailViewState = 'sign-in' | 'loading' | 'error' | 'empty' | 'courses'

export interface LearnerTrailViewStateInput {
  isAuthenticated: boolean
  hasOrganization: boolean
  isLoading: boolean
  isFetched: boolean
  isError: boolean
  hasTrail: boolean
  courseCount: number
}

/** Resolve the learner-facing trail state without treating a disabled query as a load. */
export function getLearnerTrailViewState({
  isAuthenticated,
  hasOrganization,
  isLoading,
  isFetched,
  isError,
  hasTrail,
  courseCount,
}: LearnerTrailViewStateInput): LearnerTrailViewState {
  if (!isAuthenticated) return 'sign-in'
  if (!hasOrganization || isLoading) return 'loading'

  // Keep any previously loaded progress visible if a background refresh fails.
  if (hasTrail) return courseCount > 0 ? 'courses' : 'empty'
  if (isError || isFetched) return 'error'
  return 'loading'
}
