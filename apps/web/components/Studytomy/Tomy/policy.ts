import type { TutorOptions } from '@services/api-sdk/types.gen'

const actions = {
  hint: 'Get a reviewed hint',
  check_understanding: 'Check my understanding',
  explain: 'Explain the lesson',
  deepen_topic: 'Explore this topic further',
}

/** Presentation only. The existing authenticated tutor owns every turn. */
export function policy(options?: TutorOptions) {
  if (!options || options.reason) return null
  if (options.mode === 'legacy') {
    return options.assistance_status || options.practice_attempt_uuid ? null : { mode: 'legacy' as const }
  }
  if (options.remaining_turns != null && options.remaining_turns <= 0) return null
  if (options.mode !== 'guided' || !Array.isArray(options.actions) ||
      !['available', 'reviewed_only'].includes(options.assistance_status ?? '')) return null
  const reviewed = options.assistance_status === 'reviewed_only'
  const labels = options.actions.filter(action => Object.hasOwn(actions, action) &&
    (options.practice_attempt_uuid ? action === 'hint' : action !== 'hint') &&
    !(reviewed && action === 'deepen_topic')).map(action => actions[action])
  if (!labels.length) return null
  return { mode: 'guided' as const, reviewed, labels, practice: !!options.practice_attempt_uuid }
}

export const drafts = [
  ['Simplify one idea', 'Explain the main idea in simpler words using one example from this lesson.'],
  ['Try a different explanation', 'Explain the idea a different way using this lesson. Which passage supports it?'],
  ['Work through an example', 'Use a fresh example based on this lesson. Show one step, then ask me what comes next.'],
  ['Help with a mistake', 'Ask me about the step I found hard, then give one hint from this lesson.'],
  ['Check a prerequisite', 'Which idea in this lesson should I revisit first? Ask one question to check it.'],
] as const
