import type { AnswerValue, MathProblem, UnitCode } from '../curriculum/types';
import { solveAngle } from './angles';
import {
  solveArithmetic,
  solveCommonFactors,
  solveCommonMultiple,
  solveDivision,
  solveEstimate,
  solveFactors,
  solveGroupComparison,
  solveInverse,
  solveMultiples,
  solvePower,
  solvePrecedence,
  solvePrime,
  solveSubtractionCheck,
} from './arithmetic';
import {
  solveDecimal,
  solveEquivalentFraction,
  solveFractionQuantity,
  solveMixedNumber,
  solvePercentEquivalent,
  solvePercentQuantity,
} from './fractions';
import {
  solveArea,
  solveCoordinates,
  solveLineRelation,
  solvePerimeter,
  solvePolygon,
  solveSolid,
} from './geometry';
import {
  solveConvert,
  solveEstimatedArea,
  solveMoney,
  solveTime,
  solveVolume,
} from './measurement';
import { solveNet } from './nets';
import {
  solveCompare,
  solveDigitInequality,
  solveNumberWords,
  solveOrder,
  solvePlaceValue,
  solveRomanDecode,
  solveRomanEncode,
  solveRomanValid,
  solveRound,
  solveRoundBounds,
  solveSequence,
  solveShift,
} from './number';
import { solveChart, solveTable, solveTimetable } from './statistics';

function checkIntrinsicUnit(
  supplied: UnitCode,
  intrinsic: UnitCode,
  solver: string,
): UnitCode {
  if (supplied !== 'none' && supplied !== intrinsic) {
    throw new RangeError(
      `${solver} requires unit ${intrinsic} (received ${supplied})`,
    );
  }
  return intrinsic;
}

/**
 * Independently solves any validated MathProblem across all 47 solver families.
 * Rejects invalid arguments with RangeError.
 */
export function solve(
  problem: MathProblem,
  unit: UnitCode = 'none',
): AnswerValue {
  switch (problem.solver) {
    case 'numberWords':
      if (unit !== 'none') {
        throw new RangeError('numberWords does not accept a unit');
      }
      return solveNumberWords(problem.args);
    case 'placeValue':
      return solvePlaceValue(problem.args, unit);
    case 'compare':
      if (unit !== 'none') {
        throw new RangeError('compare does not accept a unit');
      }
      return solveCompare(problem.args);
    case 'order':
      return solveOrder(problem.args);
    case 'digitInequality':
      if (unit !== 'none') {
        throw new RangeError('digitInequality does not accept a unit');
      }
      return solveDigitInequality(problem.args);
    case 'round':
      return solveRound(problem.args, unit);
    case 'roundBounds':
      return solveRoundBounds(problem.args, unit);
    case 'shift':
      return solveShift(problem.args, unit);
    case 'romanEncode':
      if (unit !== 'none') {
        throw new RangeError('romanEncode does not accept a unit');
      }
      return solveRomanEncode(problem.args);
    case 'romanDecode':
      if (unit !== 'none') {
        throw new RangeError('romanDecode does not accept a unit');
      }
      return solveRomanDecode(problem.args);
    case 'romanValid':
      if (unit !== 'none') {
        throw new RangeError('romanValid does not accept a unit');
      }
      return solveRomanValid(problem.args);
    case 'sequence':
      return solveSequence(problem.args, unit);
    case 'arithmetic':
      return solveArithmetic(problem.args, unit);
    case 'inverse':
      return solveInverse(problem.args, unit);
    case 'subtractionCheck':
      return solveSubtractionCheck(problem.args);
    case 'groupComparison':
      return solveGroupComparison(problem.args, unit);
    case 'estimate':
      return solveEstimate(problem.args, unit);
    case 'factors':
      return solveFactors(problem.args);
    case 'multiples':
      return solveMultiples(problem.args);
    case 'commonFactors':
      return solveCommonFactors(problem.args);
    case 'commonMultiple':
      return solveCommonMultiple(problem.args);
    case 'prime':
      return solvePrime(problem.args);
    case 'power':
      return solvePower(problem.args);
    case 'division':
      return solveDivision(problem.args, unit);
    case 'precedence':
      return solvePrecedence(problem.args, unit);
    case 'equivalentFraction':
      return solveEquivalentFraction(problem.args);
    case 'mixedNumber':
      return solveMixedNumber(problem.args);
    case 'fractionQuantity':
      return solveFractionQuantity(problem.args, unit);
    case 'decimal':
      return solveDecimal(problem.args, unit);
    case 'percentEquivalent':
      if (problem.args.to === 'percent') {
        checkIntrinsicUnit(unit, 'percent', 'percentEquivalent');
      } else if (unit !== 'none') {
        throw new RangeError(
          `percentEquivalent.${problem.args.to} does not accept unit ${unit}`,
        );
      }
      return solvePercentEquivalent(problem.args);
    case 'percentQuantity':
      return solvePercentQuantity(problem.args, unit);
    case 'convert':
      return solveConvert(problem.args, unit);
    case 'money':
      checkIntrinsicUnit(unit, 'QAR', 'money');
      return solveMoney(problem.args, 'QAR');
    case 'time': {
      const q = problem.args.query;
      if (q === 'elapsed' || q === 'end' || q === 'start') {
        const u = unit === 'none' ? 'min' : unit;
        return solveTime(problem.args, u);
      }
      return solveTime(problem.args, unit);
    }
    case 'perimeter':
      return solvePerimeter(problem.args, unit);
    case 'area':
      return solveArea(problem.args, unit);
    case 'estimatedArea':
      return solveEstimatedArea(problem.args, unit);
    case 'volume':
      return solveVolume(problem.args, unit);
    case 'angle': {
      const q = problem.args.query;
      if (
        q === 'measure' ||
        q === 'draw' ||
        q === 'reflex' ||
        q === 'right-missing' ||
        q === 'straight-missing' ||
        q === 'point-missing'
      ) {
        checkIntrinsicUnit(unit, 'degree', `angle.${q}`);
      }
      return solveAngle(problem.args);
    }
    case 'lineRelation':
      return solveLineRelation(problem.args);
    case 'polygon':
      return solvePolygon(problem.args);
    case 'solid':
      return solveSolid(problem.args);
    case 'net':
      return solveNet(problem.args);
    case 'coordinates':
      return solveCoordinates(problem.args);
    case 'table':
      return solveTable(problem.args, unit);
    case 'timetable':
      if (problem.args.query === 'elapsed') {
        checkIntrinsicUnit(unit, 'min', 'timetable.elapsed');
      }
      return solveTimetable(problem.args);
    case 'chart':
      return solveChart(problem.args, unit);
  }
}
