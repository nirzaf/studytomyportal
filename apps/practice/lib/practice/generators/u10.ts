import type { Point, PracticeGenerator } from '../../curriculum/types';
import { createObjectiveGenerator, makeRational } from '../generator-helper';

function rectVerts(w: number, h: number): Point[] {
  return [
    { x: 0, y: 0 },
    { x: w, y: 0 },
    { x: w, y: h },
    { x: 0, y: h },
  ];
}

function lShapeVerts(
  w: number,
  h: number,
  cutW: number,
  cutH: number,
): Point[] {
  return [
    { x: 0, y: 0 },
    { x: w, y: 0 },
    { x: w, y: h - cutH },
    { x: w - cutW, y: h - cutH },
    { x: w - cutW, y: h },
    { x: 0, y: h },
  ];
}

export const genL31A = createObjectiveGenerator({
  objectiveId: 'L31-A',
  build: (ctx, rng) => {
    const w = rng.int(5, 14);
    const h = rng.int(3, 10);
    const verts = rectVerts(w, h);
    const unit = ctx.index % 2 === 0 ? 'cm' : 'm';
    const perim = 2 * (w + h);
    return {
      prompt: `Find the perimeter of a rectangle ${w} ${unit} wide and ${h} ${unit} tall.`,
      model: { solver: 'perimeter', args: { vertices: verts, unit } },
      grading: { form: 'integer', requiredUnit: unit },
      stimulus: {
        kind: 'rectilinear',
        id: `rect-31a-${ctx.index}`,
        label: `${w}×${h} rectangle`,
        instructions: 'Add all four outer side lengths.',
        mode: 'guided',
        showAnswer: false,
        vertices: verts,
        unit,
        gridVisible: true,
        fullCells: [],
        halfCells: [],
      },
      hints: [
        'A rectangle has two opposite sides of equal length and two of equal width.',
        `Perimeter = 2 × (${w} + ${h}).`,
      ],
      solution: [
        {
          text: `Perimeter = ${w} + ${h} + ${w} + ${h} = ${perim} ${unit}.`,
          equation: `P = ${perim} ${unit}`,
        },
      ],
    };
  },
});

export const genL31B = createObjectiveGenerator({
  objectiveId: 'L31-B',
  build: (ctx, rng) => {
    const w = rng.int(8, 14);
    const h = rng.int(7, 12);
    const cutW = rng.int(2, 4);
    const cutH = rng.int(2, 4);
    const verts = lShapeVerts(w, h, cutW, cutH);
    const perim = 2 * (w + h);
    return {
      prompt: `Calculate the total perimeter of the composite L-shaped polygon shown (in cm).`,
      model: { solver: 'perimeter', args: { vertices: verts, unit: 'cm' } },
      grading: { form: 'integer', requiredUnit: 'cm' },
      stimulus: {
        kind: 'rectilinear',
        id: `rect-31b-${ctx.index}`,
        label: 'L-shaped composite polygon',
        instructions:
          'Check every horizontal and vertical edge around the shape.',
        mode: 'guided',
        showAnswer: false,
        vertices: verts,
        unit: 'cm',
        gridVisible: true,
        fullCells: [],
        halfCells: [],
      },
      hints: [
        `Notice the stepped horizontal edges sum to the total width (${w} cm).`,
        `Similarly, the stepped vertical edges sum to the total height (${h} cm).`,
      ],
      solution: [
        {
          text: `All horizontal edges total 2 × ${w} and all vertical edges total 2 × ${h}, giving ${perim} cm.`,
          equation: `P = ${perim} cm`,
        },
      ],
    };
  },
});

export const genL31C = createObjectiveGenerator({
  objectiveId: 'L31-C',
  build: (ctx, rng) => {
    const w = rng.int(6, 15);
    const h = rng.int(4, 11);
    const verts = rectVerts(w, h);
    const perim = 2 * (w + h);
    return {
      prompt: `A garden border measures ${w} m by ${h} m. Calculate the total fencing needed in metres.`,
      model: { solver: 'perimeter', args: { vertices: verts, unit: 'm' } },
      grading: { form: 'integer', requiredUnit: 'm' },
      hints: [
        'Fencing goes around the outer edge (perimeter).',
        `Add all four sides: ${w} + ${h} + ${w} + ${h}.`,
      ],
      solution: [
        {
          text: `Total fencing = ${perim} m.`,
          equation: `${perim} m`,
        },
      ],
    };
  },
});

export const genL32A = createObjectiveGenerator({
  objectiveId: 'L32-A',
  build: (ctx, rng) => {
    const w = rng.int(4, 12);
    const h = rng.int(3, 10);
    const verts = rectVerts(w, h);
    const unit = ctx.index % 2 === 0 ? 'cm2' : 'm2';
    const area = w * h;
    return {
      prompt: `Calculate the area of a rectangle ${w} ${unit === 'cm2' ? 'cm' : 'm'} long and ${h} ${unit === 'cm2' ? 'cm' : 'm'} wide (in ${unit}).`,
      model: { solver: 'area', args: { vertices: verts, unit } },
      grading: { form: 'integer', requiredUnit: unit },
      stimulus: {
        kind: 'rectilinear',
        id: `rect-32a-${ctx.index}`,
        label: 'Rectangle area grid',
        instructions: 'Multiply length × width.',
        mode: 'guided',
        showAnswer: false,
        vertices: verts,
        unit: unit === 'cm2' ? 'cm' : 'm',
        gridVisible: true,
        fullCells: [],
        halfCells: [],
      },
      hints: [
        'Area counts square units covering the interior.',
        `Multiply ${w} × ${h}.`,
      ],
      solution: [
        {
          text: `Area = ${w} × ${h} = ${area} ${unit}.`,
          equation: `A = ${area} ${unit}`,
        },
      ],
    };
  },
});

export const genL32B = createObjectiveGenerator({
  objectiveId: 'L32-B',
  build: (ctx, rng) => {
    const w = rng.int(8, 12);
    const h = rng.int(6, 10);
    const cutW = rng.int(2, 4);
    const cutH = rng.int(2, 3);
    const verts = lShapeVerts(w, h, cutW, cutH);
    const area = w * h - cutW * cutH;
    return {
      prompt: `Find the area in cm2 of the composite L-shape shown on the grid.`,
      model: { solver: 'area', args: { vertices: verts, unit: 'cm2' } },
      grading: { form: 'integer', requiredUnit: 'cm2' },
      stimulus: {
        kind: 'rectilinear',
        id: `rect-32b-${ctx.index}`,
        label: 'Composite area',
        instructions:
          'Split into two rectangles or subtract the cut-out corner.',
        mode: 'guided',
        showAnswer: false,
        vertices: verts,
        unit: 'cm',
        gridVisible: true,
        fullCells: [],
        halfCells: [],
      },
      hints: [
        `Enclosing rectangle area = ${w} × ${h} = ${w * h} cm2.`,
        `Subtract the cut-out rectangle ${cutW} × ${cutH} = ${cutW * cutH} cm2.`,
      ],
      solution: [
        {
          text: `${w * h} − ${cutW * cutH} = ${area} cm2.`,
          equation: `A = ${area} cm2`,
        },
      ],
    };
  },
});

export const genL32C = createObjectiveGenerator({
  objectiveId: 'L32-C',
  build: (ctx, rng) => {
    const wholeCells = rng.int(8, 22);
    const halfCells = rng.pick([2, 4, 6]);
    const cellArea = makeRational(1);
    const ans = wholeCells + halfCells / 2;
    return {
      prompt: `Estimate the area of an irregular leaf covering ${wholeCells} whole cm² squares and ${halfCells} half-covered cm² squares (in cm2).`,
      model: {
        solver: 'estimatedArea',
        args: { wholeCells, halfCells, cellArea, unit: 'cm2' },
      },
      grading: { form: 'equivalent', requiredUnit: 'cm2' },
      hints: [
        'Each whole square counts as 1 cm2.',
        `Two half squares combine into 1 whole square, so ${halfCells} half squares = ${halfCells / 2} cm2.`,
      ],
      solution: [
        {
          text: `${wholeCells} + ${halfCells / 2} = ${ans} cm2.`,
          equation: `${ans} cm2`,
        },
      ],
    };
  },
});

export const genL33A = createObjectiveGenerator({
  objectiveId: 'L33-A',
  build: (ctx, rng) => {
    const w = rng.int(2, 5);
    const d = rng.int(2, 4);
    const h = rng.int(2, 4);
    const count = w * d * h;
    return {
      prompt: `How many 1 cm cubes build a ${w} × ${d} × ${h} cuboid?`,
      model: {
        solver: 'volume',
        args: { width: w, depth: d, height: h, unitCubeCm: 1, query: 'count' },
      },
      grading: { form: 'integer' },
      stimulus: {
        kind: 'solid',
        id: `sol-33a-${ctx.index}`,
        label: 'Unit cube cuboid',
        instructions: 'Multiply cubes in the bottom layer by number of layers.',
        mode: 'guided',
        showAnswer: false,
        name: 'cuboid',
        view: 'unit-cubes',
        dimensions: { width: w, depth: d, height: h },
        netTemplateId: null,
        netCells: [],
      },
      hints: [
        `One layer holds ${w} × ${d} = ${w * d} unit cubes.`,
        `Multiply by ${h} layers high.`,
      ],
      solution: [
        {
          text: `${w} × ${d} × ${h} = ${count} cubes.`,
          equation: `${count}`,
        },
      ],
    };
  },
});

export const genL33B = createObjectiveGenerator({
  objectiveId: 'L33-B',
  build: (ctx, rng) => {
    const w = rng.int(3, 6);
    const d = rng.int(2, 5);
    const h = rng.int(2, 4);
    const unitCubeCm = rng.pick([1, 2]);
    const vol = w * d * h * unitCubeCm * unitCubeCm * unitCubeCm;
    return {
      prompt: `Calculate the volume in cm3 of a cuboid made of ${w} × ${d} × ${h} cubes when each cube has side length ${unitCubeCm} cm.`,
      model: {
        solver: 'volume',
        args: { width: w, depth: d, height: h, unitCubeCm, query: 'volume' },
      },
      grading: { form: 'integer', requiredUnit: 'cm3' },
      hints: [
        `Each cube has volume ${unitCubeCm}³ = ${unitCubeCm ** 3} cm3.`,
        `Multiply the total cube count (${w * d * h}) by ${unitCubeCm ** 3}.`,
      ],
      solution: [
        {
          text: `${w * d * h} × ${unitCubeCm ** 3} = ${vol} cm3.`,
          equation: `V = ${vol} cm3`,
        },
      ],
    };
  },
});

export const genL33C = createObjectiveGenerator({
  objectiveId: 'L33-C',
  build: (ctx, rng) => {
    const w = rng.int(3, 5);
    const d = rng.int(3, 5);
    const h = rng.int(2, 4);
    const exact = w * d * h;
    const est = Math.round(exact / 10) * 10;
    return {
      prompt: `Estimate (to the nearest 10 cubes) how many unit cubes pack inside a ${w} × ${d} × ${h} box.`,
      model: {
        solver: 'volume',
        args: {
          width: w,
          depth: d,
          height: h,
          unitCubeCm: 1,
          query: 'estimate-count',
        },
      },
      grading: { form: 'integer' },
      hints: [
        `Exact cube count = ${w} × ${d} × ${h} = ${exact}.`,
        'Round that count to the nearest 10.',
      ],
      solution: [
        {
          text: `${exact} rounds to ${est} cubes.`,
          equation: `≈ ${est}`,
        },
      ],
    };
  },
});

export const genL34A = createObjectiveGenerator({
  objectiveId: 'L34-A',
  build: (ctx, rng) => {
    const hour = rng.int(1, 11);
    const minute = rng.pick([0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]);
    const startMinutes = hour * 60 + minute;
    return {
      prompt: `Read the time on the analogue clock and enter hours and minutes (e.g. ${hour}:${String(minute).padStart(2, '0')} or "${hour}, ${minute}").`,
      model: {
        solver: 'time',
        args: {
          startMinutes,
          endMinutes: startMinutes,
          durationMinutes: 0,
          query: 'clock-read',
        },
      },
      stimulus: {
        kind: 'clock',
        id: `clk-34a-${ctx.index}`,
        label: 'Analogue clock reading',
        instructions: 'Read the short hour hand and the long minute hand.',
        mode: 'guided',
        showAnswer: false,
        totalMinutes: startMinutes,
        showDigital: false,
        format: '12-hour',
      },
      hints: [
        'Each number around the clock adds 5 minutes for the long hand.',
        'Check which hour the short hand has just passed.',
      ],
      solution: [
        {
          text: `The clock shows ${hour}:${String(minute).padStart(2, '0')}.`,
          equation: `${hour}:${String(minute).padStart(2, '0')}`,
        },
      ],
    };
  },
});

export const genL34B = createObjectiveGenerator({
  objectiveId: 'L34-B',
  build: (ctx, rng) => {
    const h24 = rng.int(13, 22);
    const min = rng.pick([10, 25, 40, 55]);
    const startMinutes = h24 * 60 + min;
    const to24 = ctx.index % 2 === 0;
    const p2 = (n: number) => String(n).padStart(2, '0');
    const str12 = `${h24 - 12}:${p2(min)} pm`;
    const str24 = `${p2(h24)}:${p2(min)}`;
    return {
      prompt: to24
        ? `Convert the 12-hour time "${str12}" into 24-hour clock format (HH:MM).`
        : `Convert the 24-hour time "${str24}" into 12-hour format (e.g. 2:15 pm).`,
      model: {
        solver: 'time',
        args: {
          startMinutes,
          endMinutes: startMinutes,
          durationMinutes: 0,
          query: to24 ? '24-hour' : '12-hour',
        },
      },
      grading: { form: 'canonical-text' },
      stimulus: {
        kind: 'clock',
        id: `clk-34b-${ctx.index}`,
        label: '12-hour / 24-hour clock',
        instructions: 'Afternoon pm times add 12 to the hour in 24-hour time.',
        mode: 'guided',
        showAnswer: false,
        totalMinutes: startMinutes,
        showDigital: false,
        format: to24 ? '12-hour' : '24-hour',
      },
      hints: [
        'In the afternoon/evening (pm), add 12 to convert 12-hour → 24-hour.',
        'To go 24-hour → 12-hour when hour >= 13, subtract 12 and write "pm".',
      ],
      solution: [
        {
          text: `${str12} equals ${str24} on a 24-hour clock.`,
          equation: to24 ? str24 : str12,
        },
      ],
    };
  },
});

export const genL34C = createObjectiveGenerator({
  objectiveId: 'L34-C',
  build: (ctx, rng) => {
    const startHour = rng.int(8, 15);
    const startMin = rng.pick([15, 30, 45]);
    const dur = rng.pick([35, 50, 75, 95]);
    const startMinutes = startHour * 60 + startMin;
    const endMinutes = startMinutes + dur;
    const p2 = (n: number) => String(n).padStart(2, '0');
    const eh = Math.floor(endMinutes / 60);
    const em = endMinutes % 60;
    return {
      prompt: `A train departs at ${p2(startHour)}:${p2(startMin)} and arrives at ${p2(eh)}:${p2(em)}. How many minutes did the journey take?`,
      model: {
        solver: 'time',
        args: {
          startMinutes,
          endMinutes,
          durationMinutes: dur,
          query: 'elapsed',
        },
      },
      grading: { form: 'integer', requiredUnit: 'min' },
      hints: [
        'Count forward from the start time to the next whole hour first.',
        'Then add the remaining minutes to reach the arrival time.',
      ],
      solution: [
        {
          text: `Elapsed duration is ${dur} min.`,
          equation: `${dur} min`,
        },
      ],
    };
  },
});

export const generators: readonly PracticeGenerator[] = [
  genL31A,
  genL31B,
  genL31C,
  genL32A,
  genL32B,
  genL32C,
  genL33A,
  genL33B,
  genL33C,
  genL34A,
  genL34B,
  genL34C,
];
