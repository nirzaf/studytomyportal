import { levelsFor } from './level';
import {
  choice,
  no,
  range,
  yes,
  type GameDefinition,
  type Level,
  type Setup,
  type Verdict,
} from './types';

/**
 * Grade 8 Science (Sri Lanka), Part I, Chapter 4.2.2: density as mass per
 * unit volume. Every verdict is an exact whole-number comparison of masses
 * and volumes, so no floating-point equality is ever trusted.
 */

export type Finish = 'surface' | 'floor' | 'suspended';
export type Light = 'surface' | 'floor';
export type Prediction = 'a' | 'b' | 'level';

export interface Stock {
  readonly volume: number;
  readonly mass: number;
}
export interface Model extends Stock {
  readonly name: string;
  readonly art: string;
}

export type GalleryData =
  | {
      readonly mode: 'divide';
      readonly art: string;
      readonly volume: number;
      /** The mass on the delivery label, trolley included where there is one. */
      readonly mass: number;
      readonly trolley: number;
      /** Whether the one-cubic-metre outlines are drawn from the start. */
      readonly guides: boolean;
    }
  | {
      readonly mode: 'balance';
      readonly art: string;
      readonly a: Stock;
      readonly b: Stock;
    }
  | {
      readonly mode: 'pair';
      readonly a: Model;
      readonly b: Model;
      readonly liquid: number;
    }
  | {
      readonly mode: 'twin';
      readonly art: string;
      readonly name: string;
      readonly volume: number;
      readonly liquidA: number;
      readonly liquidB: number;
      /** 'different' windows, or the 'crown' floating in both tanks. */
      readonly mission: 'different' | 'crown';
    };

const ID = 'floating-gallery';
export const DATA: Readonly<Record<string, GalleryData>> = {
  [`${ID}-l1`]: {
    mode: 'divide',
    art: 'amber',
    volume: 3,
    mass: 2100,
    trolley: 0,
    guides: true,
  },
  [`${ID}-l2`]: {
    mode: 'balance',
    art: 'bridge',
    a: { volume: 4, mass: 2400 },
    b: { volume: 2, mass: 2000 },
  },
  [`${ID}-l3`]: {
    mode: 'divide',
    art: 'column',
    volume: 4,
    mass: 5200,
    trolley: 0,
    guides: false,
  },
  [`${ID}-l4`]: {
    mode: 'balance',
    art: 'delivery',
    a: { volume: 6, mass: 4800 },
    b: { volume: 3, mass: 3600 },
  },
  [`${ID}-l5`]: {
    mode: 'pair',
    a: { name: 'Whale', art: 'whale', volume: 5, mass: 4000 },
    b: { name: 'Pebble', art: 'pebble', volume: 2, mass: 2400 },
    liquid: 1000,
  },
  [`${ID}-l6`]: {
    mode: 'divide',
    art: 'orb',
    volume: 5,
    mass: 6500,
    trolley: 500,
    guides: false,
  },
  [`${ID}-l7`]: {
    mode: 'balance',
    art: 'still',
    a: { volume: 4, mass: 3600 },
    b: { volume: 6, mass: 5400 },
  },
  [`${ID}-l8`]: {
    mode: 'twin',
    art: 'orb',
    name: 'Sealed sculpture',
    volume: 4,
    liquidA: 1000,
    liquidB: 1100,
    mission: 'different',
  },
  [`${ID}-r1`]: {
    mode: 'divide',
    art: 'shell',
    volume: 3,
    mass: 2900,
    trolley: 200,
    guides: false,
  },
  [`${ID}-r2`]: {
    mode: 'balance',
    art: 'arch',
    a: { volume: 2, mass: 2800 },
    b: { volume: 5, mass: 3000 },
  },
  [`${ID}-r3`]: {
    mode: 'twin',
    art: 'comet',
    name: 'Comet',
    volume: 3,
    liquidA: 1150,
    liquidB: 1000,
    mission: 'different',
  },
  [`${ID}-bonus`]: {
    mode: 'twin',
    art: 'crown',
    name: 'Crown',
    volume: 5,
    liquidA: 1000,
    liquidB: 1100,
    mission: 'crown',
  },
};

export function galleryData(level: Level): GalleryData {
  const data = DATA[level.id];
  if (!data) throw new Error(`No gallery data for ${level.id}`);
  return data;
}

/** “2,100”: whole numbers grouped the way the gallery plates print them. */
export function commas(value: number): string {
  return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/** Where a model finishes: its mass against the same volume of liquid. */
export function finishFor(
  mass: number,
  volume: number,
  liquid: number,
): Finish {
  const liquidMass = liquid * volume;
  if (mass < liquidMass) return 'surface';
  if (mass > liquidMass) return 'floor';
  return 'suspended';
}

/**
 * Which pan of a balance goes down for the two proposed cuts, comparing
 * sample masses by cross-multiplication so nothing is ever rounded.
 */
export function balanceFor(
  a: Stock,
  b: Stock,
  cutA: number,
  cutB: number,
): Prediction {
  const left = a.mass * cutA * b.volume;
  const right = b.mass * cutB * a.volume;
  if (left > right) return 'a';
  if (left < right) return 'b';
  return 'level';
}

const SPECIFIC: Readonly<Record<string, string>> = {
  'fg-l1-one':
    'One piece still contains all three cubic metres. We need to see a single cubic metre.',
  'fg-l3-stripes':
    'That would share the mass across eight stripes. Read the volume plate.',
  'fg-l6-trolley': 'That includes a share of the trolley in every cube.',
  'fg-r1-once':
    'Subtract the empty trolley only once, then share what is left between the cubes.',
  'fg-l2-crate':
    'A arrived in the bigger crate, but only the cut pieces reach the pans. Compare those.',
  'fg-l4-delivery': 'Half of A stayed behind. How much mass reached the pan?',
  'fg-l7-store': 'Two cubic metres of B stayed in the store.',
  'fg-r2-fifths': 'Only two fifths of B reach the pan.',
  'fg-l5-reversed':
    'Compare each density with 1,000. The crane’s total load cannot decide this.',
  'fg-boundary':
    'The model stays suspended in one tank. Choose a mass strictly between the two equal-volume liquid masses.',
  'fg-crown-light': 'Try one heavier setting and watch the water tank.',
};

function judge(level: Level, setup: Setup): Verdict {
  const data = galleryData(level);
  const short = level.id.slice(ID.length + 1);
  if (data.mode === 'divide') {
    const pieces = Number(setup.pieces);
    const density = Number(setup.density);
    if (pieces !== data.volume)
      return no(short === 'l1' && pieces === 1 ? 'fg-l1-one' : 'divide-pieces');
    if (density * data.volume !== data.mass - data.trolley) {
      if (short === 'l3' && density === 650) return no('fg-l3-stripes');
      if (short === 'l6' && density === 1300) return no('fg-l6-trolley');
      if (short === 'r1') return no('fg-r1-once');
      return no('divide-density');
    }
    return yes;
  }
  if (data.mode === 'balance') {
    const cutA = Number(setup.cutA);
    const cutB = Number(setup.cutB);
    if (cutA > data.a.volume || cutB > data.b.volume)
      return no('balance-stock');
    if (cutA !== cutB) return no('balance-unequal');
    if (cutA !== Math.min(data.a.volume, data.b.volume))
      return no('balance-small');
    if (setup.prediction !== balanceFor(data.a, data.b, cutA, cutB)) {
      if (short === 'l2' && setup.prediction === 'a') return no('fg-l2-crate');
      if (short === 'l4' && setup.prediction === 'a')
        return no('fg-l4-delivery');
      if (short === 'l7' && setup.prediction === 'b') return no('fg-l7-store');
      if (short === 'r2' && setup.prediction === 'b') return no('fg-r2-fifths');
      return no('balance-prediction');
    }
    return yes;
  }
  if (data.mode === 'pair') {
    if (Number(setup.densityA) * data.a.volume !== data.a.mass)
      return no('divide-density');
    if (Number(setup.densityB) * data.b.volume !== data.b.mass)
      return no('divide-density');
    const finishA = finishFor(data.a.mass, data.a.volume, data.liquid);
    const finishB = finishFor(data.b.mass, data.b.volume, data.liquid);
    if (setup.lightA !== finishA && setup.lightB !== finishB)
      return no('fg-l5-reversed');
    if (setup.lightA !== finishA || setup.lightB !== finishB)
      return no('light-place');
    return yes;
  }
  const mass = Number(setup.mass);
  const limitA = data.liquidA * data.volume;
  const limitB = data.liquidB * data.volume;
  const low = Math.min(limitA, limitB);
  const high = Math.max(limitA, limitB);
  if (data.mission === 'different') {
    if (mass === limitA || mass === limitB) return no('fg-boundary');
    if (mass < low) return no('twin-too-light');
    if (mass > high) return no('twin-too-heavy');
  } else {
    if (mass === low) return no('fg-boundary');
    if (mass > low) return no('twin-too-heavy');
    // The greatest selectable mass below the lighter liquid's limit.
    if (mass + 100 < low) return no('fg-crown-light');
  }
  if (setup.lightA !== finishFor(mass, data.volume, data.liquidA))
    return no('light-place');
  if (setup.lightB !== finishFor(mass, data.volume, data.liquidB))
    return no('light-place');
  return yes;
}

const density = levelsFor('density', 'divide');
const compare = levelsFor('compare', 'balance');
const predictPair = levelsFor('predict', 'pair');
const predictTwin = levelsFor('predict', 'twin');

const lightOptions = { surface: 'Surface', floor: 'Floor' };

export const floatingGallery: GameDefinition = {
  id: 'floating-gallery',
  title: 'The Floating Gallery',
  genre: 'Density exhibition puzzle',
  setting:
    'A serene sculpture gallery with glass liquid tanks: visitors on the balcony see pieces floating at the surface, and visitors in a glass tunnel see pieces resting on the tank floor.',
  role: 'Exhibition engineer',
  guide: {
    name: 'Tali',
    description:
      'the curator, who has the sculpture plans and a set of incomplete delivery labels',
  },
  intro: [
    'A light sweeps across the balcony while a sculpture settles quietly on the tank floor.',
    'The catalogue says this one is small. Why didn’t it stay upstairs?',
    'Inspect a cubic metre, compare two materials and predict where to put the lights.',
  ],
  invitation: 'Open the studio',
  mission:
    'Label every sculpture, compare the materials fairly and place the viewing lights where each piece will actually finish, for all eight installations.',
  testLabel: 'Release the models',
  skills: [
    {
      id: 'density',
      label: 'Calculate mass per unit volume',
      objective:
        'Divide a uniform model into cubic metres and distribute its mass across them.',
      mechanic:
        'Set the number of one-cubic-metre pieces and turn the density dial, leaving the carrying frame out.',
      evidence:
        'The partition count matches the volume and every unit carries its proper share.',
    },
    {
      id: 'compare',
      label: 'Make a fair comparison',
      objective:
        'Cut the largest possible matching samples from two blocks and predict the balance.',
      mechanic:
        'Choose a sample volume from each stock, then predict which pan goes down, or whether they level.',
      evidence:
        'Equal maximal samples and the correct prediction, including a possible tie.',
    },
    {
      id: 'predict',
      label: 'Apply relative density',
      objective:
        'Position lights and adjust a model’s mass for two tank trials.',
      mechanic:
        'Label densities, aim a light at the surface or the floor, and set one mass that works in two liquids.',
      evidence: 'Every light meets its model at the required destination.',
    },
  ],
  levels: [
    density(
      {
        id: `${ID}-l1`,
        stage: 2,
        name: 'The three glass rooms',
        story:
          'This label gives the mass of the whole block. Our catalogue needs the mass in one cube.',
        task: 'Make one-cubic-metre pieces. Give each its equal share of the mass.',
        hints: [
          'Follow the dotted seams.',
          'Make three equal pieces.',
          'Set three and seven hundred.',
        ],
        success: 'Each cubic metre carries seven hundred kilograms.',
        support:
          'Twenty-one 100 kg markers are shared between the three outlines.',
      },
      {},
      { pieces: 1, density: 700 },
      { pieces: 3, density: 700 },
    ),
    compare(
      {
        id: `${ID}-l2`,
        stage: 3,
        name: 'Two samples on a bridge',
        story:
          'A arrived in the bigger crate. Let’s compare the same amount of space.',
        task: 'Cut the largest equal volumes both stocks can supply. Predict which pan goes down.',
        hints: [
          'Find the shorter stock.',
          'B can give two cubic metres.',
          'Take two from each and choose B heavier.',
        ],
        success: 'The smaller stock gave the heavier sample.',
        support: 'Each sample sits over the same two-cell template.',
      },
      {},
      { cutA: 4, cutB: 2, prediction: 'a' },
      { cutA: 2, cutB: 2, prediction: 'b' },
    ),
    density(
      {
        id: `${ID}-l3`,
        stage: 4,
        name: 'The striped column',
        story: 'The painter added eight stripes. Do they tell us the volume?',
        task: 'Ignore the paint. Set the number of cubic metres and the density.',
        hints: [
          'Find the m³ symbol.',
          'Divide 5,200 by four.',
          'Use four and 1,300.',
        ],
        success: 'Four cubic metres gave us the divisor.',
        support: 'The stripes are grouped in pairs over four unit cubes.',
      },
      {},
      { pieces: 2, density: 650 },
      { pieces: 4, density: 1300 },
    ),
    compare(
      {
        id: `${ID}-l4`,
        stage: 4,
        name: 'The heavier delivery',
        story:
          'A was heavier on the delivery scale. Will it win this comparison?',
        task: 'Make the largest equal-volume cut and predict the balance.',
        hints: [
          'Use B as the size limit.',
          'Halve A’s mass.',
          'Compare 2,400 with 3,600. B goes down.',
        ],
        success: 'A had more material. B had more mass per cubic metre.',
        support: 'The uncut half of A is shaded and its mass markers masked.',
      },
      {},
      { cutA: 3, cutB: 3, prediction: 'a' },
      { cutA: 3, cutB: 3, prediction: 'b' },
    ),
    predictPair(
      {
        id: `${ID}-l5`,
        stage: 5,
        name: 'A whale and a pebble',
        story: 'Can the heavier sculpture be the one upstairs?',
        task: 'Label both densities. Aim one light at each sculpture’s finishing place.',
        hints: [
          'Divide each mass by its own volume.',
          'Compare 800 and 1,200 with water.',
          'Send the whale light upstairs and the pebble light downstairs.',
        ],
        success: 'The whale has less mass per cubic metre than the water.',
        support:
          'Equal cubic metres of each model stand beside a water cube with mass labels.',
      },
      {},
      { densityA: 1000, densityB: 1000, lightA: 'floor', lightB: 'surface' },
      { densityA: 800, densityB: 1200, lightA: 'surface', lightB: 'floor' },
    ),
    density(
      {
        id: `${ID}-l6`,
        stage: 5,
        name: 'The travelling frame',
        story:
          'The trolley goes back to the workshop. We only exhibit the sculpture.',
        task: 'Remove the trolley’s contribution. Label the sculpture per cubic metre.',
        hints: [
          'Read the empty scale.',
          'Subtract 500 first.',
          'Share 6,000 across five cubes.',
        ],
        success: 'Six thousand kilograms belonged to the sculpture.',
        support: 'The 500 kg strip is lifted away from a stacked mass bar.',
      },
      {},
      { pieces: 5, density: 1300 },
      { pieces: 5, density: 1200 },
    ),
    compare(
      {
        id: `${ID}-l7`,
        stage: 6,
        name: 'The still balance',
        story: 'Could different deliveries balance exactly?',
        task: 'Cut the greatest matching volumes and set the beam prediction.',
        hints: [
          'Compare one cube from each.',
          'Both give 900 kg.',
          'Use four on each pan and choose Level.',
        ],
        success: 'Equal density gave equal mass at this volume.',
        support: 'Four equal mass blocks line up on each side.',
      },
      {},
      { cutA: 4, cutB: 4, prediction: 'b' },
      { cutA: 4, cutB: 4, prediction: 'level' },
    ),
    predictTwin(
      {
        id: `${ID}-l8`,
        stage: 7,
        name: 'Two windows, one sculpture',
        story:
          'Let both audiences see this sculpture. Its setting must stay fixed between visits.',
        task: 'Adjust the total mass so the sculpture finishes at different windows. Place both lights.',
        hints: [
          'Compare four cubic metres of each liquid.',
          'The two limits are 4,000 and 4,400 kg.',
          'Try 4,200. Put A downstairs and B upstairs.',
        ],
        success:
          'The sculpture stayed the same. The surrounding liquid changed.',
        support:
          'The interior settings are bracketed on a mass ruler, with open circles at the limits.',
      },
      {},
      { mass: 4000, lightA: 'floor', lightB: 'surface' },
      { mass: 4100, lightA: 'floor', lightB: 'surface' },
    ),
  ],
  reviews: [
    density(
      {
        id: `${ID}-r1`,
        stage: 4,
        name: 'The shell inspection',
        story: 'This trolley is lighter.',
        task: 'Label a 3 m³ model. Loaded mass is 2,900 kg. Empty trolley is 200 kg.',
        hints: ['Find the net mass.', 'Use 2,700.', 'Three cubes, 900 each.'],
        success: 'The shell is labelled.',
        support:
          'A 200 kg trolley strip is lifted away, then the remaining mass is shared among three outlines.',
      },
      {},
      { pieces: 2, density: 900 },
      { pieces: 3, density: 900 },
    ),
    compare(
      {
        id: `${ID}-r2`,
        stage: 4,
        name: 'The arch inspection',
        story: 'A is shorter this time.',
        task: 'Compare A at 2 m³ and 2,800 kg with B at 5 m³ and 3,000 kg using the largest equal cuts.',
        hints: ['Match two cubes.', 'B contributes 1,200.', 'A goes down.'],
        success: 'The shorter sample stock gave the heavier cut.',
        support:
          'Two of B’s five equal sections slide onto the pan and three stay hatched in the store.',
      },
      {},
      { cutA: 2, cutB: 2, prediction: 'b' },
      { cutA: 2, cutB: 2, prediction: 'a' },
    ),
    predictTwin(
      {
        id: `${ID}-r3`,
        stage: 4,
        name: 'The comet inspection',
        story: 'The tanks have swapped roles.',
        task: 'Reach different windows with 3 m³. A is 1,150 and B is 1,000 kg/m³.',
        hints: [
          'Multiply by three.',
          'Stay between 3,000 and 3,450.',
          'Try 3,200 with A upstairs.',
        ],
        success: 'The comet changed direction.',
        support:
          'The liquid limits sit at 3,000 and 3,450 on a ruler marked every 100 kg.',
      },
      {},
      { mass: 3000, lightA: 'floor', lightB: 'surface' },
      { mass: 3100, lightA: 'surface', lightB: 'floor' },
    ),
  ],
  bonus: predictTwin(
    {
      id: `${ID}-bonus`,
      stage: 8,
      name: 'The crown commission',
      story: 'Keep both balcony lights busy.',
      task: 'Find the greatest available mass that floats in both liquids. Volume is 5 m³. A is 1,000 and B is 1,100 kg/m³.',
      hints: [
        'Check water first.',
        'Stay below 5,000.',
        'Choose 4,900 and both upper lights.',
      ],
      success: 'Both balconies see the crown.',
      support:
        'A separate strip for each tank carries an open circle at its suspension mass.',
    },
    {},
    { mass: 5000, lightA: 'surface', lightB: 'surface' },
    { mass: 4900, lightA: 'surface', lightB: 'surface' },
  ),
  misconceptions: {
    'divide-pieces':
      'Check the labelled volume. Each piece must be one cubic metre, so the number of pieces matches the volume.',
    'divide-density':
      'Divide the net mass by the volume. That gives the mass in each cubic metre.',
    'balance-stock':
      'That cut asks for more than the stock holds. Neither sample can be larger than its block.',
    'balance-unequal':
      'The balance would compare two different volumes. Match the cut marks.',
    'balance-small':
      'Those cuts match, but both stocks can give more. Use the largest equal volume both can supply.',
    'balance-prediction':
      'Compare only the cut pieces. Work out the mass on each pan, then predict again.',
    'light-place':
      'Compare the model with this tank: lighter than the same volume of liquid floats, heavier sinks.',
    'twin-too-light':
      'That mass is below both limits, so the sculpture floats in both tanks. It must sit strictly between the two equal-volume liquid masses.',
    'twin-too-heavy':
      'That mass has crossed a limit: the sculpture sinks where it must float. Compare it with each liquid density times the volume.',
    ...SPECIFIC,
  },
  badges: {
    finish: 'Gallery Engineer',
    bounceBack: 'Second Measurement',
    secure: 'Density Designer',
  },
  collectible: 'gallery miniature',
  recap: [
    'Find mass per cubic metre: divide the net mass by the volume.',
    'Compare equal volumes: with the same volume, the greater mass is the denser material.',
    'Compare the model with its liquid: lighter than the same volume of liquid floats, heavier sinks.',
  ],
  sceneNotes:
    'A serene sculpture gallery with arched niches, polished stone and glass liquid tanks lit by brass spotlights. The cutting room slices a model into one-cubic-metre pieces, the balance bridge hangs two pans under one beam, and the viewing tanks hold each sculpture on the crane until it is released to the surface, the floor or a suspended middle. Caustic light ripples across the tank floors and bubbles rise past the glass.',
  controls: (level) => {
    const data = galleryData(level);
    if (data.mode === 'divide')
      return [
        range('pieces', 'Equal pieces', 1, 6),
        range('density', 'Density', 400, 1600, 50, ' kg/m³'),
      ];
    if (data.mode === 'balance')
      return [
        range('cutA', 'Sample from A', 1, 6, 1, ' m³'),
        range('cutB', 'Sample from B', 1, 6, 1, ' m³'),
        choice('prediction', 'Balance prediction', {
          a: 'A heavier',
          b: 'B heavier',
          level: 'Level',
        }),
      ];
    if (data.mode === 'pair')
      return [
        range('densityA', `${data.a.name} density`, 400, 1600, 50, ' kg/m³'),
        range('densityB', `${data.b.name} density`, 400, 1600, 50, ' kg/m³'),
        choice('lightA', `${data.a.name} light`, lightOptions),
        choice('lightB', `${data.b.name} light`, lightOptions),
      ];
    return [
      range('mass', 'Total mass', 1600, 6400, 100, ' kg'),
      choice('lightA', 'Tank A light', lightOptions),
      choice('lightB', 'Tank B light', lightOptions),
    ];
  },
  evaluate: judge,
  describe: (level, setup) => {
    const data = galleryData(level);
    if (data.mode === 'divide') {
      const trolley =
        data.trolley > 0
          ? ` The loaded scale reads ${commas(data.mass)} kilograms and the empty trolley ${commas(data.trolley)} kilograms.`
          : ` Its mass is ${commas(data.mass)} kilograms.`;
      return `A model of ${data.volume} cubic metres on the cutting plinth.${trolley} It is set to ${setup.pieces} equal pieces with the density dial at ${commas(Number(setup.density))} kilograms per cubic metre.`;
    }
    if (data.mode === 'balance') {
      const words = { a: 'A heavier', b: 'B heavier', level: 'Level' };
      const prediction =
        words[setup.prediction as Prediction] ?? String(setup.prediction);
      return `Stock A holds ${data.a.volume} cubic metres with mass ${commas(data.a.mass)} kilograms. Stock B holds ${data.b.volume} cubic metres with mass ${commas(data.b.mass)} kilograms. The cuts are set to ${setup.cutA} cubic metres from A and ${setup.cutB} cubic metres from B, with the prediction ${prediction}.`;
    }
    if (data.mode === 'pair')
      return `The ${data.a.name.toLowerCase()} model is ${data.a.volume} cubic metres and ${commas(data.a.mass)} kilograms, labelled ${commas(Number(setup.densityA))} kilograms per cubic metre with its light at the ${setup.lightA}. The ${data.b.name.toLowerCase()} model is ${data.b.volume} cubic metres and ${commas(data.b.mass)} kilograms, labelled ${commas(Number(setup.densityB))} kilograms per cubic metre with its light at the ${setup.lightB}. Both tanks hold water at ${commas(data.liquid)} kilograms per cubic metre.`;
    return `One ${data.name.toLowerCase()} model of ${data.volume} cubic metres is set to a total mass of ${commas(Number(setup.mass))} kilograms. Tank A holds liquid at ${commas(data.liquidA)} kilograms per cubic metre with its light at the ${setup.lightA}. Tank B holds liquid at ${commas(data.liquidB)} kilograms per cubic metre with its light at the ${setup.lightB}.`;
  },
};
