export const audiences = ['1–3', '4–6', '7–9', '10–11', '12–13', 'Adults'] as const
export type Audience = typeof audiences[number]
/** Only the active lesson's published grade is used. No learner profile lookup. */
export function lessonBand(grade?: number): Audience | undefined {
  if (!grade || !Number.isInteger(grade) || grade < 1 || grade > 13) return
  return grade <= 3 ? '1–3' : grade <= 6 ? '4–6' : grade <= 9 ? '7–9' : grade <= 11 ? '10–11' : '12–13'
}

export interface Tip {
  text: string
  audience: string
  emotion: string
  path: string
}

export function nextTip(tips: readonly Tip[], band: Audience, recent: readonly string[]) {
  const matches = tips.filter(t => t.audience === band)
  const choices = matches.filter(t => !recent.includes(t.path))
  const pool = choices.length ? choices : matches
  return pool[Math.floor(Math.random() * pool.length)]
}
