export const audiences = ['1–3', '4–6', '7–9', '10–11', '12–13', 'Adults'] as const
export type Audience = typeof audiences[number]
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
