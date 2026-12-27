// Exact numbers for checking answers: whole numbers, decimals, fractions and
// mixed numbers are all read into a reduced fraction so 0.5, 1/2 and 2/4 compare
// as the same value.

export type Rational = { n: number; d: number }

export function gcd(a: number, b: number): number {
  a = Math.abs(a)
  b = Math.abs(b)
  while (b) [a, b] = [b, a % b]
  return a || 1
}

export function rational(n: number, d = 1): Rational {
  if (!Number.isFinite(n) || !Number.isFinite(d) || d === 0) throw new RangeError('Invalid fraction')
  const sign = d < 0 ? -1 : 1
  const g = gcd(n, d)
  return { n: (sign * n) / g, d: Math.abs(d) / g }
}

export const add = (a: Rational, b: Rational) => rational(a.n * b.d + b.n * a.d, a.d * b.d)
export const sub = (a: Rational, b: Rational) => rational(a.n * b.d - b.n * a.d, a.d * b.d)
export const mul = (a: Rational, b: Rational) => rational(a.n * b.n, a.d * b.d)
export const div = (a: Rational, b: Rational) => rational(a.n * b.d, a.d * b.n)
export const equal = (a: Rational, b: Rational) => a.n * b.d === b.n * a.d

/** Writes a value the way the lessons do: 3, -2, 3/4 or 1 1/2. */
export function formatRational(value: Rational, mixed = false) {
  if (value.d === 1) return String(value.n)
  if (mixed && Math.abs(value.n) > value.d) {
    const whole = Math.trunc(value.n / value.d)
    const rest = Math.abs(value.n % value.d)
    return `${whole} ${rest}/${value.d}`
  }
  return `${value.n}/${value.d}`
}

export function formatDecimal(value: Rational) {
  return String(Math.round((value.n / value.d) * 1e6) / 1e6)
}

const INTEGER = /^[-+]?\d{1,9}$/
const DECIMAL = /^[-+]?\d{0,9}\.\d{1,6}$/
const FRACTION = /^([-+]?\d{1,9})\s*\/\s*(\d{1,9})$/
const MIXED = /^([-+]?\d{1,9})\s+(\d{1,9})\s*\/\s*(\d{1,9})$/

/**
 * Reads a learner's typed answer, or a lesson's printed answer. Returns null
 * for anything that is not one plain number, so nothing is guessed.
 */
export function parseNumericAnswer(input: string): Rational | null {
  const value = input
    .normalize('NFKC')
    .replace(/[−–]/g, '-')
    .replace(/(\d),(\d{3})(?!\d)/g, '$1$2')
    .trim()
  if (!value || value.length > 30) return null
  if (INTEGER.test(value)) return rational(Number(value))
  if (DECIMAL.test(value)) {
    const [whole, part] = value.replace(/^[-+]/, '').split('.')
    const d = 10 ** part.length
    const n = Number(whole || '0') * d + Number(part)
    return rational(value.startsWith('-') ? -n : n, d)
  }
  let match = FRACTION.exec(value)
  if (match) return Number(match[2]) === 0 ? null : rational(Number(match[1]), Number(match[2]))
  match = MIXED.exec(value)
  if (match) {
    const whole = Number(match[1])
    const top = Number(match[2])
    const bottom = Number(match[3])
    if (bottom === 0 || top >= bottom) return null
    const negative = match[1].startsWith('-')
    return rational((Math.abs(whole) * bottom + top) * (negative ? -1 : 1), bottom)
  }
  return null
}

const UNIT = /\s*(°|degrees?|cm²|m²|cm|mm|km|m|mg|kg|g|t|units?)$/i

/** Drops one trailing unit, so "132°" and "34 m" read as plain numbers. */
export function stripUnit(input: string) {
  return input.trim().replace(UNIT, '').trim()
}

export type AnswerCheck = 'correct' | 'simplify' | 'retry' | 'invalid'

/**
 * Compares a typed answer with the exact value. A fraction that is equal but
 * not in lowest terms is accepted as right and gets a nudge to simplify.
 */
export function checkNumericAnswer(input: string, answer: Rational, opts: { simplest?: boolean } = {}): AnswerCheck {
  input = stripUnit(input)
  const value = parseNumericAnswer(input)
  if (!value) return 'invalid'
  if (!equal(value, answer)) return 'retry'
  if (opts.simplest) {
    const typed = FRACTION.exec(input.replace(/[−–]/g, '-').trim()) ?? MIXED.exec(input.replace(/[−–]/g, '-').trim())
    const bottom = typed ? Number(typed[typed.length - 1]) : value.d
    if (bottom !== value.d) return 'simplify'
  }
  return 'correct'
}
