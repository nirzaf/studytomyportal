import type {
  GeneratorContext,
  GeneratorId,
  GradingSpec,
  MathProblem,
} from '../curriculum/types';

export interface SeededRng {
  nextUint32(): number;
  int(lo: number, hi: number): number;
  pick<T>(items: readonly T[]): T;
  shuffle<T>(items: readonly T[]): T[];
}

/**
 * FNV-1a 32-bit hash over UTF-8 bytes.
 */
export function fnv1a32(input: string): number {
  const bytes = new TextEncoder().encode(input);
  let hash = 2166136261 >>> 0;
  for (let i = 0; i < bytes.length; i += 1) {
    hash ^= bytes[i];
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  return hash === 0 ? 0x9e3779b9 : hash;
}

/**
 * Creates a xorshift32 PRNG directly from a 32-bit state (replacing 0 with 0x9e3779b9).
 */
export function createXorshift32(initialState: number): SeededRng {
  let x = initialState >>> 0 === 0 ? 0x9e3779b9 : initialState >>> 0;

  const nextUint32 = (): number => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    x = x >>> 0;
    return x;
  };

  const int = (lo: number, hi: number): number => {
    if (!Number.isSafeInteger(lo) || !Number.isSafeInteger(hi) || lo > hi) {
      throw new RangeError(`Invalid integer range [${lo}, ${hi}]`);
    }
    const span = hi - lo + 1;
    return lo + (nextUint32() % span);
  };

  const pick = <T>(items: readonly T[]): T => {
    if (items.length === 0) {
      throw new RangeError('Cannot pick from an empty array');
    }
    return items[int(0, items.length - 1)];
  };

  const shuffle = <T>(items: readonly T[]): T[] => {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = int(0, i);
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  };

  return { nextUint32, int, pick, shuffle };
}

export function deriveRng(
  generatorId: GeneratorId,
  context: GeneratorContext,
): SeededRng {
  const key = `${generatorId}|${context.seed}|${context.index}|${context.contentVersion}|${context.mode}|${context.difficulty}|${context.demand}`;
  return createXorshift32(fnv1a32(key));
}

/**
 * Serializes any JSON-compatible value with recursively sorted object keys,
 * preserving array order and unreduced fraction fields.
 */
export function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalJson(item)).join(',')}]`;
  }
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj)
    .filter((k) => obj[k] !== undefined)
    .sort();
  return `{${keys
    .map((k) => `${JSON.stringify(k)}:${canonicalJson(obj[k])}`)
    .join(',')}}`;
}

export function buildQuestionId(
  generatorId: GeneratorId,
  context: GeneratorContext,
): string {
  return `q:${JSON.stringify([
    generatorId,
    context.seed,
    context.index,
    context.contentVersion,
    context.mode,
    context.difficulty,
    context.demand,
  ])}`;
}

export function buildQuestionFingerprint(input: {
  generatorId: GeneratorId;
  generatorVersion: 1;
  model: MathProblem;
  grading: GradingSpec;
}): string {
  return `question-v1:${canonicalJson({
    generatorId: input.generatorId,
    generatorVersion: input.generatorVersion,
    model: input.model,
    grading: input.grading,
  })}`;
}
