import type { AnswerValue, ProblemArguments } from '../curriculum/types';
import { rational } from './rational';

export type AngleCategory =
  'zero' | 'acute' | 'right' | 'obtuse' | 'straight' | 'reflex' | 'full-turn';

export interface AngleClassification {
  category: AngleCategory;
  name: string;
  rangeLabel: string;
  color: string;
  fill: string;
  realLifeExample: string;
  shortRule: string;
}

export interface Point2D {
  x: number;
  y: number;
}

export interface ProtractorScaleGuide {
  scale: 'inner' | 'outer';
  zeroSide: 'right' | 'left';
  directionLabel: string;
  explanation: string;
}

export interface DrawingEvaluation {
  isAccurate: boolean;
  errorDeg: number;
  feedback: string;
}

export function assertFiniteAngle(
  degrees: number,
  min = 0,
  max = 360,
  name = 'degrees',
): number {
  if (typeof degrees !== 'number' || !Number.isFinite(degrees)) {
    throw new RangeError(`${name} must be a finite number`);
  }
  if (degrees < min || degrees > max) {
    throw new RangeError(`${name} must be between ${min} and ${max}`);
  }
  return degrees;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function clamp01(val: number): number {
  return clamp(val, 0, 1);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp01(t);
}

export function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

export function segmentProgress(
  localTime: number,
  startSec: number,
  endSec: number,
): number {
  if (endSec <= startSec) return localTime >= startSec ? 1 : 0;
  return clamp01((localTime - startSec) / (endSec - startSec));
}

/**
 * Classifies a finite angle in [0, 360] into one of the 7 Grade 5 angle types.
 */
export function classifyAngle(degrees: number): AngleClassification {
  assertFiniteAngle(degrees, 0, 360, 'degrees');

  if (degrees === 0) {
    return {
      category: 'zero',
      name: 'Zero angle',
      rangeLabel: 'Exactly 0°',
      color: '#475569',
      fill: 'rgba(71, 85, 105, 0.14)',
      realLifeExample: 'Closed scissors or clock hands at 12:00',
      shortRule: 'No turn between the two rays',
    };
  }
  if (degrees < 90) {
    return {
      category: 'acute',
      name: 'Acute angle',
      rangeLabel: 'Greater than 0° and less than 90°',
      color: '#0284C7',
      fill: 'rgba(2, 132, 199, 0.18)',
      realLifeExample: 'Slice of pizza or slightly opened scissors',
      shortRule: 'Smaller than a square corner (90°)',
    };
  }
  if (degrees === 90) {
    return {
      category: 'right',
      name: 'Right angle',
      rangeLabel: 'Exactly 90°',
      color: '#059669',
      fill: 'rgba(5, 150, 105, 0.18)',
      realLifeExample: 'Corner of a book or window frame',
      shortRule: 'Quarter turn marked with a small square',
    };
  }
  if (degrees < 180) {
    return {
      category: 'obtuse',
      name: 'Obtuse angle',
      rangeLabel: 'Greater than 90° and less than 180°',
      color: '#D97706',
      fill: 'rgba(217, 119, 6, 0.18)',
      realLifeExample: 'Open laptop screen or reclining chair',
      shortRule: 'Wider than 90°, smaller than a straight line',
    };
  }
  if (degrees === 180) {
    return {
      category: 'straight',
      name: 'Straight angle',
      rangeLabel: 'Exactly 180°',
      color: '#7C3AED',
      fill: 'rgba(124, 58, 237, 0.16)',
      realLifeExample: 'Straight ruler edge or clock hands at 6:00',
      shortRule: 'Half turn forming a straight line',
    };
  }
  if (degrees < 360) {
    return {
      category: 'reflex',
      name: 'Reflex angle',
      rangeLabel: 'Greater than 180° and less than 360°',
      color: '#E11D48',
      fill: 'rgba(225, 29, 72, 0.15)',
      realLifeExample: 'Wide-open door swung past straight or remaining pie',
      shortRule: 'More than half a turn, less than a full circle',
    };
  }
  return {
    category: 'full-turn',
    name: 'Full turn',
    rangeLabel: 'Exactly 360°',
    color: '#0D9488',
    fill: 'rgba(13, 148, 136, 0.16)',
    realLifeExample: 'Minute hand completing one full hour around a clock',
    shortRule: 'One complete rotation back to the start',
  };
}

export function polarToCartesian(
  cx: number,
  cy: number,
  radius: number,
  angleDeg: number,
): Point2D {
  if (
    !Number.isFinite(cx) ||
    !Number.isFinite(cy) ||
    !Number.isFinite(radius) ||
    !Number.isFinite(angleDeg)
  ) {
    throw new RangeError('polarToCartesian inputs must be finite');
  }
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: Number((cx + radius * Math.cos(rad)).toFixed(3)),
    y: Number((cy - radius * Math.sin(rad)).toFixed(3)),
  };
}

export function describeAngleArc(
  cx: number,
  cy: number,
  radius: number,
  startDeg: number,
  sweepDeg: number,
): string {
  const absSweep = Math.abs(sweepDeg);
  if (absSweep < 0.01) return '';

  if (absSweep >= 359.99) {
    const start = polarToCartesian(cx, cy, radius, startDeg);
    const mid = polarToCartesian(cx, cy, radius, startDeg + 180);
    const sweepFlag = sweepDeg >= 0 ? 0 : 1;
    return [
      `M ${start.x} ${start.y}`,
      `A ${radius} ${radius} 0 1 ${sweepFlag} ${mid.x} ${mid.y}`,
      `A ${radius} ${radius} 0 1 ${sweepFlag} ${start.x} ${start.y}`,
    ].join(' ');
  }

  const endDeg = startDeg + sweepDeg;
  const start = polarToCartesian(cx, cy, radius, startDeg);
  const end = polarToCartesian(cx, cy, radius, endDeg);
  const largeArcFlag = absSweep > 180 ? 1 : 0;
  const sweepFlag = sweepDeg >= 0 ? 0 : 1;

  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} ${sweepFlag} ${end.x} ${end.y}`;
}

export function describeAngleSector(
  cx: number,
  cy: number,
  radius: number,
  startDeg: number,
  sweepDeg: number,
): string {
  const absSweep = Math.abs(sweepDeg);
  if (absSweep < 0.01) return '';

  if (absSweep >= 359.99) {
    const start = polarToCartesian(cx, cy, radius, startDeg);
    const mid = polarToCartesian(cx, cy, radius, startDeg + 180);
    const sweepFlag = sweepDeg >= 0 ? 0 : 1;
    return [
      `M ${start.x} ${start.y}`,
      `A ${radius} ${radius} 0 1 ${sweepFlag} ${mid.x} ${mid.y}`,
      `A ${radius} ${radius} 0 1 ${sweepFlag} ${start.x} ${start.y}`,
      'Z',
    ].join(' ');
  }

  const endDeg = startDeg + sweepDeg;
  const start = polarToCartesian(cx, cy, radius, startDeg);
  const end = polarToCartesian(cx, cy, radius, endDeg);
  const largeArcFlag = absSweep > 180 ? 1 : 0;
  const sweepFlag = sweepDeg >= 0 ? 0 : 1;

  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} ${sweepFlag} ${end.x} ${end.y} Z`;
}

export function describeRightAngleSquare(
  cx: number,
  cy: number,
  size: number,
  startDeg = 0,
  direction: 1 | -1 = 1,
): string {
  const p1 = polarToCartesian(cx, cy, size, startDeg);
  const p3 = polarToCartesian(cx, cy, size, startDeg + 90 * direction);
  const corner = {
    x: Number((p1.x + (p3.x - cx)).toFixed(3)),
    y: Number((p1.y + (p3.y - cy)).toFixed(3)),
  };
  return `M ${p1.x} ${p1.y} L ${corner.x} ${corner.y} L ${p3.x} ${p3.y}`;
}

/**
 * Calculates the reflex angle from its smaller counterpart strictly in (0, 180).
 */
export function calculateReflexAngle(smallerAngleDeg: number): number {
  if (
    typeof smallerAngleDeg !== 'number' ||
    !Number.isFinite(smallerAngleDeg)
  ) {
    throw new RangeError('smallerAngleDeg must be finite');
  }
  if (smallerAngleDeg <= 0 || smallerAngleDeg >= 180) {
    throw new RangeError('smallerAngleDeg must be strictly between 0 and 180');
  }
  return Number((360 - smallerAngleDeg).toFixed(6));
}

export function determineProtractorScale(
  startingArmDirection: 'right' | 'left',
): ProtractorScaleGuide {
  if (startingArmDirection === 'right') {
    return {
      scale: 'inner',
      zeroSide: 'right',
      directionLabel: 'Inner scale (0° on the right)',
      explanation:
        'Because the starting arm points right, follow the inner scale beginning at 0° on the right and count counter-clockwise.',
    };
  }
  return {
    scale: 'outer',
    zeroSide: 'left',
    directionLabel: 'Outer scale (0° on the left)',
    explanation:
      'Because the starting arm points left, follow the outer scale beginning at 0° on the left and count clockwise.',
  };
}

/**
 * Evaluates a drawn angle using unrounded error against the tolerance (inclusive).
 */
export function evaluateDrawnAngle(
  targetDeg: number,
  drawnDeg: number,
  toleranceDeg = 3,
): DrawingEvaluation {
  assertFiniteAngle(targetDeg, 0, 360, 'targetDeg');
  assertFiniteAngle(drawnDeg, 0, 360, 'drawnDeg');
  if (
    typeof toleranceDeg !== 'number' ||
    !Number.isFinite(toleranceDeg) ||
    toleranceDeg < 0
  ) {
    throw new RangeError('toleranceDeg must be finite and nonnegative');
  }

  const errorDeg = Math.abs(drawnDeg - targetDeg);
  if (errorDeg === 0) {
    return {
      isAccurate: true,
      errorDeg: 0,
      feedback: `Spot on! Your angle measures exactly ${targetDeg}°.`,
    };
  }
  if (errorDeg <= toleranceDeg) {
    return {
      isAccurate: true,
      errorDeg,
      feedback: `Great precision! ${drawnDeg}° is within ${Number(errorDeg.toFixed(2))}° of the ${targetDeg}° target.`,
    };
  }
  const directionHint =
    drawnDeg < targetDeg ? 'wider (larger)' : 'narrower (smaller)';
  return {
    isAccurate: false,
    errorDeg,
    feedback: `Your angle is ${drawnDeg}°, which is ${Number(errorDeg.toFixed(2))}° off. Try rotating the ray ${directionHint} to reach ${targetDeg}°.`,
  };
}

export function solveAngle(args: ProblemArguments['angle']): AnswerValue {
  if (!Number.isFinite(args.baseDeg)) {
    throw new RangeError('args.baseDeg must be finite');
  }
  switch (args.query) {
    case 'classify':
      return { kind: 'text', value: classifyAngle(args.sweepDeg).category };
    case 'measure':
    case 'draw':
      return {
        kind: 'angle',
        degrees: assertFiniteAngle(args.sweepDeg, 0, 360, 'args.sweepDeg'),
      };
    case 'reflex':
      return {
        kind: 'angle',
        degrees: calculateReflexAngle(args.sweepDeg),
      };
    case 'right-missing':
    case 'straight-missing':
    case 'point-missing': {
      const target =
        args.query === 'right-missing'
          ? 90
          : args.query === 'straight-missing'
            ? 180
            : 360;
      if (args.knownAngles.length === 0) {
        throw new RangeError('knownAngles must be nonempty');
      }
      let sum = 0;
      for (let i = 0; i < args.knownAngles.length; i += 1) {
        const a = args.knownAngles[i];
        if (!Number.isFinite(a) || a <= 0) {
          throw new RangeError(`knownAngles[${i}] must be positive and finite`);
        }
        sum += a;
      }
      const remaining = Number((target - sum).toFixed(6));
      if (!Number.isFinite(remaining) || remaining <= 0) {
        throw new RangeError(
          'knownAngles sum must be strictly less than target angle',
        );
      }
      return { kind: 'angle', degrees: remaining };
    }
    case 'scale': {
      const norm = ((args.baseDeg % 360) + 360) % 360;
      if (norm === 0) return { kind: 'text', value: 'zero-right' };
      if (norm === 180) return { kind: 'text', value: 'zero-left' };
      throw new RangeError('scale query requires normalized baseDeg 0 or 180');
    }
    case 'vertex': {
      const label = args.vertexLabel.trim();
      if (!label) {
        throw new RangeError('vertexLabel must be nonempty');
      }
      return { kind: 'text', value: label };
    }
  }
}

export function rationalAngleDegrees(degrees: number) {
  if (!Number.isFinite(degrees) || degrees < 0 || degrees > 360) {
    throw new RangeError('degrees out of range');
  }
  return rational(Math.round(degrees * 100), 100);
}
