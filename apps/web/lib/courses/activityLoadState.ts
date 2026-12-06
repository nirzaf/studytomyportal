export type ActivityLoadState = 'loading' | 'error' | 'unavailable' | 'ready' | 'refresh_error'

export function getActivityLoadState({
  hasActivity,
  isLoading,
  isFetching,
  hasError,
}: {
  hasActivity: boolean
  isLoading: boolean
  isFetching: boolean
  hasError: boolean
}): ActivityLoadState {
  if (hasActivity) return hasError ? 'refresh_error' : 'ready'
  if (hasError && !isFetching) return 'error'
  if (isLoading || isFetching) return 'loading'
  return 'unavailable'
}
