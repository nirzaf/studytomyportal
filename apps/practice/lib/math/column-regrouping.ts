import type { Operation, Rational } from '../curriculum/types';

const PLACES = [
  'ones',
  'tens',
  'hundreds',
  'thousands',
  'ten-thousands',
  'hundred-thousands',
  'millions',
] as const;

export interface ColumnRegroupingStep {
  kind: 'carry' | 'borrow';
  targetExponent: number;
  value: number;
  text: string;
  adjustedDigits?: readonly number[];
}

/** Build safe, progressive regrouping steps for whole-number addition/subtraction. */
export function getColumnRegroupingSteps(
  operation: Operation,
  operands: readonly Rational[],
): ColumnRegroupingStep[] {
  if (
    (operation !== 'add' && operation !== 'subtract') ||
    operands.length < 2 ||
    operands.some(
      (operand) =>
        operand.d !== 1 || !Number.isSafeInteger(operand.n) || operand.n < 0,
    )
  )
    return [];

  const values = operands.map((operand) => operand.n);
  const maxDigits = Math.max(...values.map((value) => String(value).length));
  const placeName = (exponent: number) => PLACES[exponent] ?? 'larger place';
  const singularPlaceName = (exponent: number) =>
    placeName(exponent).replace(/s$/, '');

  if (operation === 'add') {
    const steps: ColumnRegroupingStep[] = [];
    let carry = 0;
    for (let exponent = 0; exponent < maxDigits; exponent += 1) {
      const placeUnit = 10 ** exponent;
      const columnSum =
        carry +
        values.reduce(
          (sum, value) => sum + (Math.floor(value / placeUnit) % 10),
          0,
        );
      carry = Math.floor(columnSum / 10);
      if (carry > 0) {
        const carriedPlace = placeName(exponent + 1);
        const singularPlace = singularPlaceName(exponent + 1);
        const unitLabel =
          carry === 1 ? `1 ${singularPlace}` : `${carry} ${carriedPlace}`;
        steps.push({
          kind: 'carry',
          targetExponent: exponent + 1,
          value: carry,
          text: `Regroup ${columnSum} ${placeName(exponent)} as ${unitLabel} and ${columnSum % 10} ${placeName(exponent)}. Carry ${carry} into the ${placeName(exponent + 1)} column.`,
        });
      }
    }
    return steps;
  }

  if (values.length !== 2 || values[0] < values[1]) return [];
  const adjustedDigits = Array.from(
    { length: maxDigits + 1 },
    (_, exponent) => Math.floor(values[0] / 10 ** exponent) % 10,
  );
  const subtrahendDigits = Array.from(
    { length: maxDigits },
    (_, exponent) => Math.floor(values[1] / 10 ** exponent) % 10,
  );
  const steps: ColumnRegroupingStep[] = [];

  for (let exponent = 0; exponent < maxDigits; exponent += 1) {
    if (adjustedDigits[exponent] >= subtrahendDigits[exponent]) continue;
    let donorExponent = exponent + 1;
    while (
      donorExponent < adjustedDigits.length &&
      adjustedDigits[donorExponent] === 0
    ) {
      donorExponent += 1;
    }
    if (donorExponent >= adjustedDigits.length) return [];

    for (let source = donorExponent; source > exponent; source -= 1) {
      adjustedDigits[source] -= 1;
      adjustedDigits[source - 1] += 10;
      steps.push({
        kind: 'borrow',
        targetExponent: source - 1,
        value: 10,
        adjustedDigits: [...adjustedDigits],
        text: `Exchange 1 ${singularPlaceName(source)} for 10 ${placeName(source - 1)}.`,
      });
    }
  }

  return steps;
}
