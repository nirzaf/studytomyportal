import type { PracticeGenerator } from '../../curriculum/types';
import {
  buildUniqueChoices,
  createObjectiveGenerator,
  makeRational,
} from '../generator-helper';
import { classifyAngle } from '../../math/angles';

export const genL35A = createObjectiveGenerator({
  objectiveId: 'L35-A',
  build: (ctx, rng) => {
    const vertex = rng.pick(['A', 'B', 'O', 'P']);
    const other1 = vertex === 'A' ? 'C' : 'A';
    const other2 = vertex === 'B' ? 'D' : 'B';
    return {
      prompt: `In angle ∠${other1}${vertex}${other2}, which single letter names the vertex where the two rays meet?`,
      model: {
        solver: 'angle',
        args: {
          query: 'vertex',
          baseDeg: 0,
          sweepDeg: 45,
          knownAngles: [],
          vertexLabel: vertex,
        },
      },
      grading: { form: 'canonical-text' },
      choices: buildUniqueChoices(
        { label: `Point ${vertex}`, value: { kind: 'text', value: vertex } },
        [
          { label: `Point ${other1}`, value: { kind: 'text', value: other1 } },
          { label: `Point ${other2}`, value: { kind: 'text', value: other2 } },
        ],
        rng,
      ),
      hints: [
        'In three-letter angle notation, the vertex is always the middle letter.',
        `Look at the middle letter in ∠${other1}${vertex}${other2}.`,
      ],
      solution: [
        {
          text: `Point ${vertex} sits in the middle of ∠${other1}${vertex}${other2}, so ${vertex} is the vertex.`,
          equation: `vertex = ${vertex}`,
        },
      ],
    };
  },
});

export const genL35B = createObjectiveGenerator({
  objectiveId: 'L35-B',
  build: (ctx, rng) => {
    const samples = [0, 38, 65, 90, 125, 152, 180, 235, 360];
    const sweepDeg = rng.pick(samples);
    const info = classifyAngle(sweepDeg);
    const candidates: (
      | 'zero'
      | 'acute'
      | 'right'
      | 'obtuse'
      | 'straight'
      | 'reflex'
      | 'full-turn'
    )[] = [
      'acute',
      'right',
      'obtuse',
      'straight',
      'reflex',
      'zero',
      'full-turn',
    ];
    return {
      prompt: `Classify an angle measuring ${sweepDeg}°.`,
      model: {
        solver: 'angle',
        args: {
          query: 'classify',
          baseDeg: 0,
          sweepDeg,
          knownAngles: [],
          vertexLabel: 'O',
        },
      },
      choices: buildUniqueChoices(
        { label: info.name, value: { kind: 'text', value: info.category } },
        candidates
          .filter((c) => c !== info.category)
          .map((c) => ({
            label: `${c.replace('-', ' ').replace(/\b\w/g, (ch) => ch.toUpperCase())} angle`,
            value: { kind: 'text', value: c },
          })),
        rng,
      ),
      stimulus: {
        kind: 'protractor',
        id: `pro-35b-${ctx.index}`,
        label: `${sweepDeg}° angle visual`,
        instructions:
          'Compare the turn against 90° (right) and 180° (straight).',
        mode: 'guided',
        showAnswer: false,
        vertex: { x: 640, y: 400 },
        baseDeg: 0,
        sweepDeg,
        radius: 170,
        purpose: 'explore',
        showInstrument: false,
        showNumericAngle: false,
      },
      hints: [
        'Acute is 1°–89°, right is 90°, obtuse is 91°–179°, straight is 180°, reflex is 181°–359°.',
        `Check where ${sweepDeg}° sits relative to 90° and 180°.`,
      ],
      solution: [
        {
          text: `${sweepDeg}° is a ${info.name} (${info.rangeLabel}).`,
          equation: `${sweepDeg}° -> ${info.category}`,
        },
      ],
    };
  },
});

export const genL35C = createObjectiveGenerator({
  objectiveId: 'L35-C',
  build: (ctx, rng) => {
    const baseDeg = ctx.index % 2 === 0 ? 0 : 180;
    const sweepDeg = rng.int(25, 75);
    const isRight = baseDeg === 0;
    return {
      prompt: `If the baseline ray starts pointing ${isRight ? 'right (0° on the baseline)' : 'left (180° on the baseline)'}, which scale starts at 0° on that ray?`,
      model: {
        solver: 'angle',
        args: {
          query: 'scale',
          baseDeg,
          sweepDeg,
          knownAngles: [],
          vertexLabel: 'O',
        },
      },
      choices: buildUniqueChoices(
        {
          label: isRight
            ? 'Inner scale (0° on the right)'
            : 'Outer scale (0° on the left)',
          value: { kind: 'text', value: isRight ? 'zero-right' : 'zero-left' },
        },
        [
          {
            label: isRight
              ? 'Outer scale (0° on the left)'
              : 'Inner scale (0° on the right)',
            value: {
              kind: 'text',
              value: isRight ? 'zero-left' : 'zero-right',
            },
          },
        ],
        rng,
      ),
      stimulus: {
        kind: 'protractor',
        id: `pro-35c-${ctx.index}`,
        label: 'Protractor dual scale',
        instructions:
          'Locate the 0° mark sitting directly on the baseline ray.',
        mode: 'guided',
        showAnswer: false,
        vertex: { x: 640, y: 400 },
        baseDeg,
        sweepDeg,
        radius: 170,
        purpose: 'explore',
        showInstrument: true,
        showNumericAngle: false,
      },
      hints: [
        'Always trace from 0° along the baseline ray, never from 180°!',
        isRight
          ? 'The right-side 0° sits on the inner scale.'
          : 'The left-side 0° sits on the outer scale.',
      ],
      solution: [
        {
          text: isRight
            ? 'Baseline pointing right starts at inner 0°.'
            : 'Baseline pointing left starts at outer 0°.',
          equation: null,
        },
      ],
    };
  },
});

export const genL35D = createObjectiveGenerator({
  objectiveId: 'L35-D',
  build: (ctx, rng) => {
    const baseDeg = ctx.index % 2 === 0 ? 0 : 180;
    const sweepDeg = rng.pick([35, 50, 65, 80, 115, 130, 145]);
    return {
      prompt: `Measure the angle shown on the protractor to the nearest degree.`,
      model: {
        solver: 'angle',
        args: {
          query: 'measure',
          baseDeg,
          sweepDeg,
          knownAngles: [],
          vertexLabel: 'O',
        },
      },
      grading: {
        form: 'integer',
        requiredUnit: 'degree',
        absoluteTolerance: makeRational(1),
      },
      stimulus: {
        kind: 'protractor',
        id: `pro-35d-${ctx.index}`,
        label: 'Measure angle with protractor',
        instructions: 'Read the scale beginning at 0° on the baseline ray.',
        mode: 'guided',
        showAnswer: false,
        vertex: { x: 640, y: 400 },
        baseDeg,
        sweepDeg,
        radius: 170,
        purpose: 'measure',
        showInstrument: true,
        showNumericAngle: false,
      },
      hints: [
        'Check first whether the angle is acute (< 90°) or obtuse (> 90°).',
        'Read the protractor scale that starts at 0° along the baseline ray.',
      ],
      solution: [
        {
          text: `Reading from 0° on the baseline gives ${sweepDeg}°.`,
          equation: `${sweepDeg}°`,
        },
      ],
    };
  },
});

export const genL35E = createObjectiveGenerator({
  objectiveId: 'L35-E',
  build: (ctx, rng) => {
    const sweepDeg = rng.pick([40, 55, 75, 110, 135, 150]);
    return {
      prompt: `Set or enter an angle measuring ${sweepDeg}° using the interactive protractor.`,
      model: {
        solver: 'angle',
        args: {
          query: 'draw',
          baseDeg: 0,
          sweepDeg,
          knownAngles: [],
          vertexLabel: 'O',
        },
      },
      grading: {
        form: 'integer',
        requiredUnit: 'degree',
        absoluteTolerance: makeRational(2),
      },
      stimulus: {
        kind: 'protractor',
        id: `pro-35e-${ctx.index}`,
        label: `Draw ${sweepDeg}° angle`,
        instructions: `Adjust the upper ray until it reaches ${sweepDeg}°.`,
        mode: 'guided',
        showAnswer: false,
        vertex: { x: 640, y: 400 },
        baseDeg: 0,
        sweepDeg: 45,
        radius: 170,
        purpose: 'draw',
        showInstrument: true,
        showNumericAngle: false,
      },
      hints: [
        'Use the angle buttons (-10°, -1°, +1°, +10°) or drag the ray handle.',
        `Stop cleanly at ${sweepDeg}° on the scale starting at 0° right.`,
      ],
      solution: [
        {
          text: `Target drawn ray angle is ${sweepDeg}°.`,
          equation: `${sweepDeg}°`,
        },
      ],
    };
  },
});

export const genL35F = createObjectiveGenerator({
  objectiveId: 'L35-F',
  build: (ctx, rng) => {
    const smaller = rng.pick([45, 60, 75, 95, 110, 130, 145]);
    const reflex = 360 - smaller;
    return {
      prompt: `The smaller (interior) angle between two rays measures ${smaller}°. Calculate the exterior reflex angle.`,
      model: {
        solver: 'angle',
        args: {
          query: 'reflex',
          baseDeg: 0,
          sweepDeg: smaller,
          knownAngles: [],
          vertexLabel: 'O',
        },
      },
      grading: { form: 'integer', requiredUnit: 'degree' },
      stimulus: {
        kind: 'protractor',
        id: `pro-35f-${ctx.index}`,
        label: 'Reflex angle subtraction',
        instructions: 'Subtract the smaller angle from a full 360° turn.',
        mode: 'guided',
        showAnswer: false,
        vertex: { x: 640, y: 400 },
        baseDeg: 0,
        sweepDeg: reflex,
        radius: 170,
        purpose: 'explore',
        showInstrument: false,
        showNumericAngle: false,
      },
      hints: [
        'Angles around a full point total 360°.',
        `Subtract ${smaller}° from 360°.`,
      ],
      solution: [
        {
          text: `360° − ${smaller}° = ${reflex}°.`,
          equation: `360 - ${smaller} = ${reflex}°`,
        },
      ],
    };
  },
});

export const genL36A = createObjectiveGenerator({
  objectiveId: 'L36-A',
  build: (ctx, rng) => {
    const known = rng.int(18, 72);
    const missing = 90 - known;
    return {
      prompt: `Two angles form a right angle (90°). One angle measures ${known}°. Find the missing angle in degrees.`,
      model: {
        solver: 'angle',
        args: {
          query: 'right-missing',
          baseDeg: 0,
          sweepDeg: 90,
          knownAngles: [known],
          vertexLabel: 'O',
        },
      },
      grading: { form: 'integer', requiredUnit: 'degree' },
      hints: ['A right angle equals 90°.', `Calculate 90 − ${known}.`],
      solution: [
        {
          text: `90° − ${known}° = ${missing}°.`,
          equation: `90 - ${known} = ${missing}°`,
        },
      ],
    };
  },
});

export const genL36B = createObjectiveGenerator({
  objectiveId: 'L36-B',
  build: (ctx, rng) => {
    const a1 = rng.int(35, 115);
    const a2 = ctx.difficulty === 'challenge' ? rng.int(20, 45) : 0;
    const knownAngles = a2 > 0 ? [a1, a2] : [a1];
    const missing = 180 - knownAngles.reduce((s, x) => s + x, 0);
    return {
      prompt: `Angles on a straight line meet at one point: known angle(s) ${knownAngles.map((x) => `${x}°`).join(' and ')}. Find the missing angle in degrees.`,
      model: {
        solver: 'angle',
        args: {
          query: 'straight-missing',
          baseDeg: 0,
          sweepDeg: 180,
          knownAngles,
          vertexLabel: 'O',
        },
      },
      grading: { form: 'integer', requiredUnit: 'degree' },
      hints: [
        'Angles on a straight line always add up to 180°.',
        `Add the known angle(s) (${knownAngles.reduce((s, x) => s + x, 0)}°) and subtract from 180°.`,
      ],
      solution: [
        {
          text: `180° − ${knownAngles.reduce((s, x) => s + x, 0)}° = ${missing}°.`,
          equation: `${missing}°`,
        },
      ],
    };
  },
});

export const genL36C = createObjectiveGenerator({
  objectiveId: 'L36-C',
  build: (ctx, rng) => {
    const a1 = rng.int(75, 145);
    const a2 = rng.int(65, 130);
    const knownAngles = [a1, a2];
    const missing = 360 - (a1 + a2);
    return {
      prompt: `Three angles meet at a point. Two measure ${a1}° and ${a2}°. Calculate the third angle in degrees.`,
      model: {
        solver: 'angle',
        args: {
          query: 'point-missing',
          baseDeg: 0,
          sweepDeg: 360,
          knownAngles,
          vertexLabel: 'O',
        },
      },
      grading: { form: 'integer', requiredUnit: 'degree' },
      hints: [
        'Angles around a full point always total 360°.',
        `Sum the known angles (${a1} + ${a2} = ${a1 + a2}) and subtract from 360°.`,
      ],
      solution: [
        {
          text: `360° − ${a1 + a2}° = ${missing}°.`,
          equation: `${missing}°`,
        },
      ],
    };
  },
});

export const generators: readonly PracticeGenerator[] = [
  genL35A,
  genL35B,
  genL35C,
  genL35D,
  genL35E,
  genL35F,
  genL36A,
  genL36B,
  genL36C,
];
