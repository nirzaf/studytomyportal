export type CourseActivitySummary = {
  id: number | string
  activity_uuid: string
}

export type CourseChapterSummary = {
  activities?: readonly CourseActivitySummary[] | null
}

export type CourseActivityProgress = {
  completed: number
  total: number
  percent: number
}

/** Count only completed activities that are still present in this course outline. */
export function getCourseActivityProgress(
  activities: readonly Pick<CourseActivitySummary, 'id'>[] | null | undefined,
  completedActivityIds: Iterable<number | string> = [],
): CourseActivityProgress {
  const courseActivities = activities ?? []
  const completedIds = new Set(Array.from(completedActivityIds, (id) => String(id)))
  const completed = courseActivities.reduce(
    (count, activity) => count + (completedIds.has(String(activity.id)) ? 1 : 0),
    0,
  )
  const total = courseActivities.length

  return {
    completed,
    total,
    percent: total > 0 ? Math.round((completed / total) * 100) : 0,
  }
}

/** Pick the first incomplete visible activity in course order. */
export function getNextCourseActivity(
  chapters: readonly CourseChapterSummary[] | null | undefined,
  completedActivityIds: readonly (number | string)[] = [],
): CourseActivitySummary | null {
  const activities = (chapters ?? [])
    .flatMap((chapter) => chapter.activities ?? [])
    .filter((activity) => Boolean(activity?.activity_uuid))

  if (activities.length === 0) return null

  const completed = new Set(completedActivityIds.map(String))
  return activities.find((activity) => !completed.has(String(activity.id))) ?? activities[0]
}

export function isCourseStartAvailable(
  published: boolean | undefined,
  firstActivity: CourseActivitySummary | null,
): boolean {
  return published !== false && firstActivity !== null
}
