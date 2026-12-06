export type CourseCatalogViewState = 'loading' | 'error' | 'refresh-error' | 'empty' | 'courses'

export interface CourseCatalogViewStateInput {
  hasData: boolean
  courseCount: number
  isError: boolean
}

/** Keep failed requests separate from a successful empty catalogue. */
export function getCourseCatalogViewState({
  hasData,
  courseCount,
  isError,
}: CourseCatalogViewStateInput): CourseCatalogViewState {
  if (hasData) {
    if (isError) return 'refresh-error'
    return courseCount > 0 ? 'courses' : 'empty'
  }

  return isError ? 'error' : 'loading'
}
