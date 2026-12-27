// Kept apart from the playgrounds themselves so the lesson page can decide
// whether to load them without bundling them.

const LESSON_TYPES = new Set(['TYPE_DYNAMIC', 'TYPE_VIDEO', 'TYPE_DOCUMENT'])

/**
 * Lessons a learner reads, watches or works through get a playground.
 * Assignments, SCORM packages and live sessions are assessed or run elsewhere,
 * so they don't.
 */
export function hasLessonPlayground(activity: { activity_type?: string; published?: boolean } | null | undefined) {
  return Boolean(activity && activity.published !== false && activity.activity_type && LESSON_TYPES.has(activity.activity_type))
}
