import type {
  InteractiveManipulativeSpec,
  MathProblem,
  Point,
  Rational,
} from '../curriculum/types';
import { rational, rationalToNumber } from '../math/rational';
import { measurementTickStep } from '../math/measurement';

const base = (id: string, label: string, instructions: string) => ({
  id,
  label,
  instructions,
  mode: 'guided' as const,
  showAnswer: false,
});

function asScaledRational(value: number, scale = 1000): Rational {
  return rational(Math.round(value * scale), scale);
}

function numberLine(
  id: string,
  label: string,
  instructions: string,
  values: readonly Rational[],
  pointLabels?: readonly string[],
): InteractiveManipulativeSpec {
  const nums = values.map(rationalToNumber);
  let minValue = Math.min(...nums);
  let maxValue = Math.max(...nums);
  if (minValue === maxValue) {
    minValue -= 1;
    maxValue += 1;
  }
  const span = maxValue - minValue;
  const padding = span < 1 ? 0.25 : span * 0.15;
  const min = asScaledRational(minValue - padding);
  const max = asScaledRational(maxValue + padding);
  const step =
    span <= 2 ? rational(1, 10) : span <= 10 ? rational(1) : rational(1);
  return {
    ...base(id, label, instructions),
    kind: 'number-line',
    min,
    max,
    step,
    points: values.map((value, index) => ({
      id: `p${index + 1}`,
      value,
      label: pointLabels?.[index] ?? String.fromCharCode(65 + index),
    })),
  };
}

function rectilinear(
  id: string,
  label: string,
  instructions: string,
  vertices: readonly Point[],
  unit: 'cm' | 'm',
): InteractiveManipulativeSpec {
  return {
    ...base(id, label, instructions),
    kind: 'rectilinear',
    vertices,
    unit,
    gridVisible: true,
    fullCells: [],
    halfCells: [],
  };
}

/**
 * A few objective generators intentionally use a text-only question. Give
 * those questions the closest existing SVG model so every objective has a
 * visible place to explore the maths without duplicating a manipulative.
 * Only values supplied in the question stem are drawn; answers stay hidden.
 */
export function createStimulusForProblem(
  problem: MathProblem,
  id: string,
): InteractiveManipulativeSpec {
  const title = problem.solver;
  switch (problem.solver) {
    case 'numberWords': {
      const { value } = problem.args;
      return {
        ...base(id, 'Place value explorer', 'Explore the value by place.'),
        kind: 'place-value',
        value: rational(value),
        columns: [5, 4, 3, 2, 1, 0],
        highlightedExponent: null,
      };
    }
    case 'placeValue':
      return {
        ...base(
          id,
          'Place value explorer',
          'Select and compare place-value columns.',
        ),
        kind: 'place-value',
        value: problem.args.value,
        columns: [6, 5, 4, 3, 2, 1, 0, -1, -2, -3],
        highlightedExponent: problem.args.exponent,
      };
    case 'compare':
      return numberLine(
        id,
        'Compare on a number line',
        'Compare the positions of the two values.',
        [problem.args.a, problem.args.b],
        ['A', 'B'],
      );
    case 'order':
      return numberLine(
        id,
        'Order the values',
        'Move between the marked values and compare their positions.',
        problem.args.values,
      );
    case 'digitInequality': {
      const { prefix, boundDigit } = problem.args;
      return {
        ...base(
          id,
          'Build a number',
          'Use the place-value model to compare possible digits.',
        ),
        kind: 'base-ten',
        value: Math.max(0, Math.min(1_000_000, prefix * 10 + boundDigit)),
        largestPower: Math.min(
          6,
          Math.max(1, String(prefix * 10 + boundDigit).length - 1),
        ),
        regroupedPowers: [],
      };
    }
    case 'round':
      return numberLine(
        id,
        'Rounding number line',
        'Place the value between the nearest multiples.',
        [problem.args.value],
      );
    case 'roundBounds':
      return numberLine(
        id,
        'Rounding interval',
        'Explore the bounds around the rounded value.',
        [rational(problem.args.rounded)],
      );
    case 'shift':
      return numberLine(
        id,
        'Count forwards or backwards',
        'Move in equal steps from the starting value.',
        [rational(problem.args.start)],
      );
    case 'romanEncode':
      return {
        ...base(
          id,
          'Roman numeral value',
          'Group the value into hundreds, tens and ones.',
        ),
        kind: 'base-ten',
        value: problem.args.value,
        largestPower: Math.min(
          3,
          Math.max(0, String(problem.args.value).length - 1),
        ),
        regroupedPowers: [],
      };
    case 'romanDecode':
    case 'romanValid':
      return {
        ...base(
          id,
          'Roman numeral tiles',
          'Inspect each Roman numeral symbol and its place.',
        ),
        kind: 'roman',
        text: problem.args.text,
        selectedTokenIndex: null,
      };
    case 'sequence': {
      const { start, step, count, query, index } = problem.args;
      const length = Math.max(3, Math.min(10, count));
      const terms: (number | null)[] = Array.from(
        { length },
        (_, i) => start + step * i,
      );
      if (query !== 'step' && index >= 0 && index < terms.length)
        terms[index] = null;
      else if (query === 'step' && terms.length > 1) terms[1] = null;
      return {
        ...base(
          id,
          'Sequence builder',
          'Look for the change from one term to the next.',
        ),
        kind: 'sequence',
        terms,
        showJumps: true,
      };
    }
    case 'arithmetic':
    case 'estimate': {
      const { a, b, op } = problem.args;
      return {
        ...base(
          id,
          title === 'estimate'
            ? 'Estimate with a calculation model'
            : 'Calculation model',
          'Change the values to explore the operation.',
        ),
        kind: 'column',
        op,
        operands: [a, b],
        visibleStep: 0,
      };
    }
    case 'inverse': {
      const { a, b, op, missing } = problem.args;
      const operands = [a, b];
      operands[missing === 'a' ? 0 : 1] = rational(0);
      return {
        ...base(
          id,
          'Inverse operation model',
          'Use the known values to rebuild the missing part.',
        ),
        kind: 'column',
        op,
        operands,
        visibleStep: 0,
      };
    }
    case 'subtractionCheck':
      return {
        ...base(
          id,
          'Subtraction check',
          'Compare the parts and the stated difference.',
        ),
        kind: 'column',
        op: 'subtract',
        operands: [
          rational(problem.args.minuend),
          rational(problem.args.subtrahend),
        ],
        visibleStep: 0,
      };
    case 'groupComparison':
      return {
        ...base(
          id,
          'Compare the groups',
          'Compare the groups and their totals.',
        ),
        kind: 'arrays',
        rows: Math.max(1, problem.args.first.length),
        columns: Math.max(1, problem.args.second.length),
        rowPartitions: [],
        columnPartitions: [],
        remainder: 0,
      };
    case 'factors':
    case 'multiples':
      return {
        ...base(
          id,
          title === 'factors' ? 'Factor grid' : 'Multiples grid',
          'Select numbers to test factors or multiples.',
        ),
        kind: 'factor-grid',
        max:
          problem.solver === 'factors'
            ? problem.args.value
            : Math.min(
                200,
                problem.args.value *
                  (problem.args.startIndex + problem.args.count + 1),
              ),
        selected: [],
        modeOfGrid: problem.solver === 'factors' ? 'factors' : 'multiples',
      };
    case 'commonFactors':
    case 'commonMultiple':
      return {
        ...base(
          id,
          'Common factor and multiple grid',
          'Select numbers that appear in both groups.',
        ),
        kind: 'factor-grid',
        max:
          problem.solver === 'commonFactors'
            ? Math.max(problem.args.a, problem.args.b)
            : problem.args.ceiling,
        selected: [],
        modeOfGrid: 'factors',
      };
    case 'prime':
      return {
        ...base(
          id,
          'Prime number grid',
          'Test which numbers have exactly two factors.',
        ),
        kind: 'factor-grid',
        max: problem.args.value,
        selected: [],
        modeOfGrid: 'prime',
      };
    case 'power':
      return {
        ...base(
          id,
          'Build equal rows and columns',
          'Explore the repeated equal groups.',
        ),
        kind: 'arrays',
        rows: problem.args.base,
        columns: problem.args.base,
        rowPartitions: [],
        columnPartitions: [],
        remainder: 0,
      };
    case 'division':
      return {
        ...base(
          id,
          'Division model',
          'Explore equal groups and any remainder.',
        ),
        kind: 'column',
        op: 'divide',
        operands: [
          rational(problem.args.dividend),
          rational(problem.args.divisor),
        ],
        visibleStep: 0,
      };
    case 'precedence':
      return {
        ...base(
          id,
          'Order of operations',
          'Work through the operations in the order shown.',
        ),
        kind: 'column',
        op: problem.args.operators[0] ?? 'add',
        operands: problem.args.operands.slice(0, 2),
        visibleStep: 0,
      };
    case 'equivalentFraction':
    case 'mixedNumber':
      return {
        ...base(
          id,
          'Fraction bars',
          'Compare the fraction parts with equal-sized sections.',
        ),
        kind: 'fraction-bars',
        bars: [
          {
            id: 'fraction',
            value: problem.args.value,
            partitions: Math.max(1, problem.args.value.d),
          },
        ],
        wholeWidth: 400,
      };
    case 'fractionQuantity':
      return {
        ...base(
          id,
          'Fraction of a quantity',
          'Shade equal parts of the quantity.',
        ),
        kind: 'fraction-bars',
        bars: [
          {
            id: 'fraction',
            value: problem.args.fraction,
            partitions: Math.max(1, problem.args.fraction.d),
          },
        ],
        wholeWidth: 400,
      };
    case 'decimal':
      return {
        ...base(
          id,
          'Decimal place-value chart',
          'Explore the value in each decimal place.',
        ),
        kind: 'place-value',
        value: problem.args.value,
        columns: [2, 1, 0, -1, -2, -3],
        highlightedExponent: null,
      };
    case 'percentEquivalent': {
      const raw = rationalToNumber(problem.args.value);
      const percent = problem.args.from === 'percent' ? raw : raw * 100;
      const count = Math.max(0, Math.min(100, Math.round(percent)));
      return {
        ...base(
          id,
          'Percentage hundred grid',
          'Explore how each square represents one per cent.',
        ),
        kind: 'hundred-grid',
        rows: 10,
        columns: 10,
        shaded: Array.from({ length: count }, (_, index) => index),
      };
    }
    case 'percentQuantity': {
      const count = Math.max(
        0,
        Math.min(100, Math.round(rationalToNumber(problem.args.percent))),
      );
      return {
        ...base(
          id,
          'Percentage hundred grid',
          'Each square is one per cent of the whole.',
        ),
        kind: 'hundred-grid',
        rows: 10,
        columns: 10,
        shaded: Array.from({ length: count }, (_, index) => index),
      };
    }
    case 'convert': {
      const value = problem.args.value;
      const n = rationalToNumber(value);
      const min = Math.min(0, Math.floor(n));
      const max = Math.max(min + 1, Math.ceil(n) + 1);
      return {
        ...base(
          id,
          'Measurement conversion scale',
          `Compare ${problem.args.from} and ${problem.args.to} on a scale.`,
        ),
        kind: 'measurement',
        instrument:
          problem.args.from === 'degC'
            ? 'thermometer'
            : problem.args.from === 'l' ||
                problem.args.from === 'ml' ||
                problem.args.from === 'uk-pint'
              ? 'vessel'
              : 'ruler',
        min: rational(min),
        max: rational(max),
        step: measurementTickStep(max - min),
        start: rational(min),
        value,
        unit: problem.args.from,
      };
    }
    case 'money':
      return {
        ...base(
          id,
          'Money model',
          'Adjust the quantity and tender to explore the total and change.',
        ),
        kind: 'money',
        currency: 'QAR',
        pricesMinor: problem.args.pricesMinor,
        quantities: problem.args.quantities,
        tenderMinor: problem.args.tenderMinor,
      };
    case 'time': {
      const start =
        problem.args.query === 'start'
          ? problem.args.endMinutes
          : problem.args.startMinutes;
      return {
        ...base(
          id,
          'Clock and time model',
          'Move the clock forward or back to explore the time.',
        ),
        kind: 'clock',
        totalMinutes: start,
        showDigital: true,
        format: '24-hour',
      };
    }
    case 'perimeter':
      return rectilinear(
        id,
        'Perimeter model',
        'Trace around the outside edges.',
        problem.args.vertices,
        problem.args.unit,
      );
    case 'area':
      return rectilinear(
        id,
        'Area model',
        'Count the square units covering the shape.',
        problem.args.vertices,
        problem.args.unit === 'cm2' ? 'cm' : 'm',
      );
    case 'estimatedArea': {
      const width = Math.max(
        1,
        Math.ceil(
          Math.sqrt(problem.args.wholeCells + problem.args.halfCells / 2),
        ),
      );
      const height = Math.max(
        1,
        Math.ceil(
          (problem.args.wholeCells + problem.args.halfCells / 2) / width,
        ),
      );
      return rectilinear(
        id,
        'Estimate the area',
        'Count complete squares and combine partial squares.',
        [
          { x: 0, y: 0 },
          { x: width, y: 0 },
          { x: width, y: height },
          { x: 0, y: height },
        ],
        problem.args.unit === 'cm2' ? 'cm' : 'm',
      );
    }
    case 'volume':
      return {
        ...base(
          id,
          'Volume model',
          'Add and remove unit cubes to explore the layers.',
        ),
        kind: 'solid',
        name: 'cuboid',
        view: 'unit-cubes',
        dimensions: {
          width: problem.args.width,
          depth: problem.args.depth,
          height: problem.args.height,
        },
        netTemplateId: null,
        netCells: [],
      };
    case 'angle':
      return {
        ...base(
          id,
          'Angle explorer',
          'Rotate the arm and compare the turn with the baseline.',
        ),
        kind: 'protractor',
        purpose: problem.args.query === 'draw' ? 'draw' : 'measure',
        vertex: { x: 640, y: 370 },
        baseDeg: problem.args.baseDeg,
        sweepDeg: problem.args.query === 'draw' ? 0 : problem.args.sweepDeg,
        radius: 190,
        showInstrument: true,
        showNumericAngle: false,
      };
    case 'lineRelation':
      return {
        ...base(
          id,
          'Line relation grid',
          'Move the points and compare the line direction.',
        ),
        kind: 'coordinates',
        xMin: -10,
        xMax: 10,
        yMin: -10,
        yMax: 10,
        gridVisible: true,
        points: [
          { id: 'A', point: problem.args.a },
          { id: 'B', point: problem.args.b },
        ],
        mirror: null,
      };
    case 'polygon':
      return {
        ...base(
          id,
          'Polygon explorer',
          'Move vertices and compare the shape properties.',
        ),
        kind: 'polygon',
        vertices: problem.args.vertices,
        labels: problem.args.vertices.map((_, index) =>
          String.fromCharCode(65 + index),
        ),
        showSideLengths: true,
        showAngleMarks: true,
      };
    case 'solid':
      return {
        ...base(
          id,
          'Solid shape explorer',
          'Rotate the solid and inspect its faces and edges.',
        ),
        kind: 'solid',
        name: problem.args.name,
        view: 'solid',
        dimensions: { width: 2, depth: 2, height: 2 },
        netTemplateId: null,
        netCells: [],
      };
    case 'net':
      return {
        ...base(
          id,
          'Shape net explorer',
          'Fold and unfold the faces to make a solid.',
        ),
        kind: 'solid',
        name: problem.args.shape as
          | 'cube'
          | 'cuboid'
          | 'tetrahedron'
          | 'triangular-prism'
          | 'square-pyramid',
        view: 'net',
        dimensions: { width: 2, depth: 2, height: 2 },
        netTemplateId: problem.args.templateId,
        netCells: problem.args.cells,
      };
    case 'coordinates': {
      const { points, query, mirror } = problem.args;
      const all = points.map((point, index) => ({
        id: `P${index + 1}`,
        point,
      }));
      const xs = points.map((point) => point.x);
      const ys = points.map((point) => point.y);
      const bound = (values: number[]) =>
        [Math.min(0, ...values) - 2, Math.max(10, ...values) + 2] as const;
      const [xMin, xMax] = bound(xs);
      const [yMin, yMax] = bound(ys);
      return {
        ...base(
          id,
          'Coordinate grid',
          query === 'plot'
            ? 'Plot the requested point on the grid.'
            : 'Explore the point or shape on the coordinate grid.',
        ),
        kind: 'coordinates',
        xMin,
        xMax,
        yMin,
        yMax,
        gridVisible: true,
        points: query === 'plot' ? [] : all,
        mirror:
          query === 'reflect' || query === 'reflect-distance' ? mirror : null,
      };
    }
    case 'table':
      return {
        ...base(
          id,
          'Data table',
          'Read the table and update an editable cell.',
        ),
        kind: 'table',
        data: problem.args.data,
        editableCells: [{ x: problem.args.column, y: problem.args.row }],
      };
    case 'timetable':
      return {
        ...base(
          id,
          'Timetable',
          'Select a service and follow the stops and times.',
        ),
        kind: 'timetable',
        data: problem.args.data,
        highlightedServiceId: problem.args.serviceId,
      };
    case 'chart':
      return {
        ...base(
          id,
          'Chart explorer',
          'Change a data point and compare the graph.',
        ),
        kind: 'chart',
        chartType: 'line',
        series: problem.args.series,
        xLabel: 'Value',
        yLabel: 'Frequency',
        xDomain: [0, 10],
        yDomain: [0, 10],
        xStep: 1,
        yStep: 1,
        symbolValue: rational(1),
      };
  }
}
