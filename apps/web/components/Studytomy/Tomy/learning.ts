import type { ManagedLessonIndex, StudySequenceStep } from '@services/api-sdk/types.gen'

export function nextSession(index: ManagedLessonIndex, step?: StudySequenceStep) {
  const available = index.lessons.filter(lesson => lesson.available && lesson.format !== 'unsupported')
  const completed = index.lessons.filter(lesson => lesson.completion?.activity_completed).length
  const suggestion = step && available.find(item => item.activity_uuid === step.lesson.activity_uuid)
  const pending = available.filter(lesson => !lesson.completion?.activity_completed)
  const next = suggestion ?? pending.find(lesson => lesson.completion) ?? pending[0]
  return {
    completed,
    total: index.lessons.length,
    next: index.requires_first_use ? undefined : next,
    goal: suggestion ? step?.concept_title : undefined,
    reason: suggestion ? step?.reason : undefined,
  }
}

export function dueSoon(index: ManagedLessonIndex, now: number) {
  return (index.assessments ?? []).filter(item =>
    item.availability === 'ready' && !item.submission_status && item.deadline && Date.parse(item.deadline) > now
  ).sort((a,b) => Date.parse(a.deadline!) - Date.parse(b.deadline!))
}

export function feedbackPrompt(text: string) {
  if (/\b(units?|cm|kg|metres?)\b/i.test(text)) return 'Check what each number measures. Have you written the matching unit beside your final value?'
  if (/\b(evidence|cite|support|quotation)\b/i.test(text)) return 'Choose one sentence that supports your idea. How does it back up your claim?'
  if (/\b(working|method|steps?)\b/i.test(text)) return 'Write one line for each step. Could someone follow how you moved from the first line to the next?'
  if (/\b(explain|justify|reason)\b/i.test(text)) return 'State your idea, then finish the sentence “I think this because …” in your own words.'
  return 'Read the comment once more. What is one change you could make on your next attempt?'
}
