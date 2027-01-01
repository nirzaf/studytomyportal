import {
  classifyAngle as classifyCanonicalAngle,
  type AngleClassification as CanonicalAngleClassification,
} from './math/angles';

export type AngleCategory =
  'zero' | 'acute' | 'right' | 'obtuse' | 'straight' | 'reflex' | 'full';

export interface AngleClassification extends Omit<
  CanonicalAngleClassification,
  'category'
> {
  category: AngleCategory;
}

export {
  calculateReflexAngle,
  clamp,
  clamp01,
  describeAngleArc,
  describeAngleSector,
  describeRightAngleSquare,
  determineProtractorScale,
  easeInOutCubic,
  easeOutCubic,
  evaluateDrawnAngle,
  lerp,
  polarToCartesian,
  segmentProgress,
  type DrawingEvaluation,
  type Point2D,
  type ProtractorScaleGuide,
} from './math/angles';

/**
 * Compatibility facade preserving the legacy 'full' category name for L35 views.
 */
export function classifyAngle(degrees: number): AngleClassification {
  const result = classifyCanonicalAngle(degrees);
  return {
    ...result,
    category: result.category === 'full-turn' ? 'full' : result.category,
  };
}
