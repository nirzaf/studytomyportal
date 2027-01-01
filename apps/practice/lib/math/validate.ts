import type {
  MathProblem,
  UnitCode,
  ValidationIssue,
} from '../curriculum/types';
import { solve } from './solve';

/**
 * Validates a MathProblem without throwing, returning any mathematical or domain issues.
 */
export function validateProblem(
  problem: MathProblem,
  unit: UnitCode = 'none',
): readonly ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  if (!problem || typeof problem !== 'object') {
    return [
      {
        path: 'model',
        code: 'invalid-problem',
        message: 'Problem must be an object.',
      },
    ];
  }
  try {
    solve(problem, unit);
  } catch (err) {
    issues.push({
      path: `model.args`,
      code: 'solver-validation-failed',
      message: err instanceof Error ? err.message : String(err),
    });
  }
  return issues;
}
