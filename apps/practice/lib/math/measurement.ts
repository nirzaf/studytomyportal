import type {
  AnswerValue,
  ProblemArguments,
  Rational,
  UnitCode,
} from '../curriculum/types';
import {
  add,
  assertSafeInt,
  compare,
  divide,
  multiply,
  rational,
  reduceRational,
  roundToStep,
  toSafeInt,
} from './rational';

type Dimension = 'length' | 'mass' | 'volume' | 'time' | 'area';

interface UnitScale {
  dimension: Dimension;
  toBase: Rational;
}

/** Choose a readable, exact decimal tick step that keeps a scale under 120 ticks. */
export function measurementTickStep(span: number): Rational {
  if (!Number.isFinite(span) || span <= 0) {
    throw new RangeError('measurement scale span must be finite and positive');
  }

  const minimum = Math.max(0.001, span / 119);
  const magnitude = 10 ** Math.floor(Math.log10(minimum));
  const normalized = minimum / magnitude;
  const multiplier =
    normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10;
  return rational(Math.round(multiplier * magnitude * 1000), 1000);
}

const EXACT_SCALES: Partial<Record<UnitCode, UnitScale>> = {
  mm: { dimension: 'length', toBase: { n: 1, d: 1 } },
  cm: { dimension: 'length', toBase: { n: 10, d: 1 } },
  m: { dimension: 'length', toBase: { n: 1000, d: 1 } },
  km: { dimension: 'length', toBase: { n: 1_000_000, d: 1 } },
  in: { dimension: 'length', toBase: { n: 127, d: 5 } }, // 127/50 cm * 10 mm/cm
  ft: { dimension: 'length', toBase: { n: 1524, d: 5 } }, // 12 * 127/5 mm
  g: { dimension: 'mass', toBase: { n: 1, d: 1 } },
  kg: { dimension: 'mass', toBase: { n: 1000, d: 1 } },
  ml: { dimension: 'volume', toBase: { n: 1, d: 1 } },
  cm3: { dimension: 'volume', toBase: { n: 1, d: 1 } },
  l: { dimension: 'volume', toBase: { n: 1000, d: 1 } },
  s: { dimension: 'time', toBase: { n: 1, d: 1 } },
  min: { dimension: 'time', toBase: { n: 60, d: 1 } },
  h: { dimension: 'time', toBase: { n: 3600, d: 1 } },
  day: { dimension: 'time', toBase: { n: 86_400, d: 1 } },
  cm2: { dimension: 'area', toBase: { n: 1, d: 1 } },
  m2: { dimension: 'area', toBase: { n: 10_000, d: 1 } },
};

const APPROXIMATE_FACTORS: readonly {
  from: UnitCode;
  to: UnitCode;
  factor: Rational;
}[] = [
  { from: 'mi', to: 'km', factor: { n: 8, d: 5 } },
  { from: 'km', to: 'mi', factor: { n: 5, d: 8 } },
  { from: 'lb', to: 'g', factor: { n: 450, d: 1 } },
  { from: 'g', to: 'lb', factor: { n: 1, d: 450 } },
  { from: 'uk-pint', to: 'ml', factor: { n: 568, d: 1 } },
  { from: 'ml', to: 'uk-pint', factor: { n: 1, d: 568 } },
];

export function solveConvert(
  args: ProblemArguments['convert'],
  unit: UnitCode = 'none',
): AnswerValue {
  const val = reduceRational(args.value, 'args.value');
  if (unit !== 'none' && unit !== args.to) {
    throw new RangeError('convert contextual unit must match args.to');
  }

  if (args.from === args.to) {
    if (args.approximate) {
      if (!args.suppliedFactor) {
        throw new RangeError(
          'Approximate conversion requires a supplied factor',
        );
      }
      const f = reduceRational(args.suppliedFactor, 'args.suppliedFactor');
      if (f.n <= 0) {
        throw new RangeError('suppliedFactor must be positive');
      }
      return { kind: 'rational', value: multiply(val, f), unit: args.to };
    }
    return { kind: 'rational', value: val, unit: args.to };
  }

  if (args.approximate) {
    if (!args.suppliedFactor) {
      throw new RangeError(
        'Approximate conversions require an explicitly supplied positive factor',
      );
    }
    const factor = reduceRational(args.suppliedFactor, 'args.suppliedFactor');
    if (factor.n <= 0) {
      throw new RangeError('suppliedFactor must be positive');
    }
    const known = APPROXIMATE_FACTORS.find(
      (entry) => entry.from === args.from && entry.to === args.to,
    );
    if (known && compare(factor, known.factor) !== 0) {
      throw new RangeError(
        `Approximate factor for ${args.from}->${args.to} must match ${known.factor.n}/${known.factor.d}`,
      );
    }
    if (!known) {
      throw new RangeError(
        `Unsupported approximate unit conversion ${args.from} -> ${args.to}`,
      );
    }
    return {
      kind: 'rational',
      value: multiply(val, factor),
      unit: args.to,
    };
  }

  const fromScale = EXACT_SCALES[args.from];
  const toScale = EXACT_SCALES[args.to];
  if (!fromScale || !toScale) {
    throw new RangeError(
      `Unsupported exact unit conversion ${args.from} -> ${args.to}`,
    );
  }
  if (fromScale.dimension !== toScale.dimension) {
    throw new RangeError(
      `Cross-dimension conversion disallowed: ${args.from} -> ${args.to}`,
    );
  }

  const expectedFactor = divide(fromScale.toBase, toScale.toBase);
  if (args.suppliedFactor !== null) {
    const supplied = reduceRational(args.suppliedFactor, 'args.suppliedFactor');
    if (supplied.n <= 0 || compare(supplied, expectedFactor) !== 0) {
      throw new RangeError(
        `Supplied factor disagrees with exact conversion ${args.from} -> ${args.to}`,
      );
    }
  }

  return {
    kind: 'rational',
    value: multiply(val, expectedFactor),
    unit: args.to,
  };
}

export function solveMoney(
  args: ProblemArguments['money'],
  unit: UnitCode = 'QAR',
): AnswerValue {
  if (unit !== 'none' && unit !== 'QAR') {
    throw new RangeError('money solver requires unit QAR');
  }
  if (
    args.pricesMinor.length === 0 ||
    args.pricesMinor.length !== args.quantities.length
  ) {
    throw new RangeError(
      'pricesMinor and quantities must be nonempty arrays of equal length',
    );
  }
  assertSafeInt(args.tenderMinor, 'args.tenderMinor');
  if (args.tenderMinor < 0) {
    throw new RangeError('args.tenderMinor must be nonnegative');
  }

  let totalMinor = 0n;
  for (let i = 0; i < args.pricesMinor.length; i += 1) {
    const p = assertSafeInt(args.pricesMinor[i], `pricesMinor[${i}]`);
    const q = assertSafeInt(args.quantities[i], `quantities[${i}]`);
    if (p < 0 || q < 0) {
      throw new RangeError('prices and quantities must be nonnegative');
    }
    totalMinor += BigInt(p) * BigInt(q);
  }

  if (args.query === 'total') {
    return {
      kind: 'rational',
      value: rational(toSafeInt(totalMinor, 'money.totalMinor'), 100),
      unit: 'QAR',
    };
  }
  if (args.query === 'change') {
    const tender = BigInt(args.tenderMinor);
    if (tender < totalMinor) {
      throw new RangeError('tenderMinor is insufficient for total cost');
    }
    return {
      kind: 'rational',
      value: rational(toSafeInt(tender - totalMinor, 'money.changeMinor'), 100),
      unit: 'QAR',
    };
  }
  throw new RangeError('args.query is invalid');
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatTime24h(totalMinutes: number): string {
  assertSafeInt(totalMinutes, 'totalMinutes');
  if (totalMinutes < 0) {
    throw new RangeError('totalMinutes must be nonnegative');
  }
  const m = totalMinutes % 1440;
  const h = Math.floor(m / 60);
  const min = m % 60;
  return `${pad2(h)}:${pad2(min)}`;
}

export function formatTime12h(totalMinutes: number): string {
  assertSafeInt(totalMinutes, 'totalMinutes');
  if (totalMinutes < 0) {
    throw new RangeError('totalMinutes must be nonnegative');
  }
  const m = totalMinutes % 1440;
  const h24 = Math.floor(m / 60);
  const min = m % 60;
  const period = h24 < 12 ? 'am' : 'pm';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${pad2(min)} ${period}`;
}

export function computeClockHandAngles(totalMinutes: number): {
  hourAngleDeg: number;
  minuteAngleDeg: number;
  hour12: number;
  minute: number;
} {
  assertSafeInt(totalMinutes, 'totalMinutes');
  if (totalMinutes < 0) {
    throw new RangeError('totalMinutes must be nonnegative');
  }
  const m = totalMinutes % 1440;
  const hour24 = Math.floor(m / 60);
  const hourMod12 = hour24 % 12;
  const minute = m % 60;
  return {
    hourAngleDeg: 30 * hourMod12 + minute / 2,
    minuteAngleDeg: 6 * minute,
    hour12: hourMod12 === 0 ? 12 : hourMod12,
    minute,
  };
}

export function solveTime(
  args: ProblemArguments['time'],
  unit: UnitCode = 'none',
): AnswerValue {
  assertSafeInt(args.startMinutes, 'args.startMinutes');
  assertSafeInt(args.endMinutes, 'args.endMinutes');
  assertSafeInt(args.durationMinutes, 'args.durationMinutes');
  if (
    args.startMinutes < 0 ||
    args.endMinutes < 0 ||
    args.durationMinutes < 0
  ) {
    throw new RangeError('time minute fields must be nonnegative');
  }

  switch (args.query) {
    case 'elapsed': {
      if (args.endMinutes < args.startMinutes) {
        throw new RangeError('endMinutes must be >= startMinutes');
      }
      const elapsed = args.endMinutes - args.startMinutes;
      return {
        kind: 'rational',
        value: rational(elapsed, 1),
        unit: unit === 'none' ? 'min' : unit,
      };
    }
    case 'end': {
      const end = toSafeInt(
        BigInt(args.startMinutes) + BigInt(args.durationMinutes),
        'time.end',
      );
      return {
        kind: 'rational',
        value: rational(end, 1),
        unit: unit === 'none' ? 'min' : unit,
      };
    }
    case 'start': {
      const start = args.endMinutes - args.durationMinutes;
      if (start < 0) {
        throw new RangeError('start time cannot be negative');
      }
      return {
        kind: 'rational',
        value: rational(start, 1),
        unit: unit === 'none' ? 'min' : unit,
      };
    }
    case 'clock-read': {
      const { hour12, minute } = computeClockHandAngles(args.startMinutes);
      return {
        kind: 'tuple',
        values: [
          { kind: 'rational', value: rational(hour12, 1), unit: 'none' },
          { kind: 'rational', value: rational(minute, 1), unit: 'none' },
        ],
      };
    }
    case '12-hour':
      return { kind: 'text', value: formatTime12h(args.startMinutes) };
    case '24-hour':
      return { kind: 'text', value: formatTime24h(args.startMinutes) };
  }
}

export function solveEstimatedArea(
  args: ProblemArguments['estimatedArea'],
  unit: UnitCode = 'none',
): AnswerValue {
  assertSafeInt(args.wholeCells, 'args.wholeCells');
  assertSafeInt(args.halfCells, 'args.halfCells');
  if (args.wholeCells < 0 || args.halfCells < 0) {
    throw new RangeError('wholeCells and halfCells must be nonnegative');
  }
  const cellArea = reduceRational(args.cellArea, 'args.cellArea');
  if (cellArea.n <= 0) {
    throw new RangeError('args.cellArea must be positive');
  }
  if (unit !== 'none' && unit !== args.unit) {
    throw new RangeError('estimatedArea unit mismatch');
  }
  const totalCells = add(
    rational(args.wholeCells, 1),
    rational(args.halfCells, 2),
  );
  return {
    kind: 'rational',
    value: multiply(totalCells, cellArea),
    unit: args.unit,
  };
}

export function solveVolume(
  args: ProblemArguments['volume'],
  unit: UnitCode = 'none',
): AnswerValue {
  assertSafeInt(args.width, 'args.width');
  assertSafeInt(args.depth, 'args.depth');
  assertSafeInt(args.height, 'args.height');
  assertSafeInt(args.unitCubeCm, 'args.unitCubeCm');
  if (
    args.width <= 0 ||
    args.depth <= 0 ||
    args.height <= 0 ||
    args.unitCubeCm <= 0
  ) {
    throw new RangeError('volume dimensions and unitCubeCm must be positive');
  }
  const countBig =
    BigInt(args.width) * BigInt(args.depth) * BigInt(args.height);
  const count = toSafeInt(countBig, 'volume.count');

  switch (args.query) {
    case 'count':
      return { kind: 'rational', value: rational(count, 1), unit };
    case 'estimate-count':
      return {
        kind: 'rational',
        value: roundToStep(rational(count, 1), rational(10, 1)),
        unit,
      };
    case 'volume': {
      if (unit !== 'none' && unit !== 'cm3') {
        throw new RangeError('volume query requires unit cm3');
      }
      const cubeVol =
        BigInt(args.unitCubeCm) *
        BigInt(args.unitCubeCm) *
        BigInt(args.unitCubeCm);
      const vol = toSafeInt(countBig * cubeVol, 'volume.cm3');
      return { kind: 'rational', value: rational(vol, 1), unit: 'cm3' };
    }
  }
}
