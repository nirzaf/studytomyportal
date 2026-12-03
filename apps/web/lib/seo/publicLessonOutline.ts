type Lesson = {
  activity_uuid?: string
  name?: string
  published?: boolean
  is_locked?: boolean
  content?: { paid_access?: boolean } | null
  update_date?: string
}

type CourseOutline = {
  course_uuid?: string
  org_uuid?: string
  published?: boolean
  public?: boolean
  chapters?: Array<{ is_locked?: boolean; activities?: Lesson[] }>
}

// This selector consumes only the anonymous API projection, including the
// chapter release state and the distinct paid-access marker.
export function publicLessons(
  course: CourseOutline | null | undefined,
  orgUuid: string | undefined,
  courseUuid: string
): Array<Lesson & { activity_uuid: string }> {
  if (!orgUuid || course?.org_uuid !== orgUuid || course.course_uuid !== courseUuid
    || course.public !== true || course.published !== true) return []

  return (course.chapters ?? []).flatMap((chapter) => chapter.is_locked === false
    ? (chapter.activities ?? []).filter((lesson): lesson is Lesson & { activity_uuid: string } =>
      lesson.published === true && lesson.is_locked === false && lesson.content?.paid_access !== false
      && typeof lesson.activity_uuid === 'string' && lesson.activity_uuid.startsWith('activity_')
      && lesson.activity_uuid.length > 'activity_'.length
    )
    : [])
}
