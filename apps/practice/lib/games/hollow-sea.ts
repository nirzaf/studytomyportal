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
import { spoken, start } from './words';

/**
 * Grade 11 Mathematics (Sri Lanka), Part I, Chapter 5: volume of solids.
 * Volumes are compared as exact integers: three times the volume for a
 * basin, and three times the volume divided by pi for cones and spheres.
 */

export type HollowData =
  | {
      readonly mode: 'basin';
      /** Incoming pulse, in cubic decimetres. */
      readonly pulse: number;
      readonly fixedSide?: number;
      readonly maxSide?: number;
      readonly prism?: boolean;
    }
  | {
      readonly mode: 'siphon';
      readonly height: number;
      /** Target volume as a multiple of pi, in cubic decimetres. */
      readonly target: number;
      readonly diameter?: number;
      readonly maxTips?: number;
      readonly checkpoint?: { readonly tips: number; readonly volume: number };
    }
  | {
      readonly mode: 'bank';
      readonly cones: number;
      readonly coneRadius: number;
      readonly coneHeight: number;
    };

const ID = 'hollow-sea';
export const DATA: Readonly<Record<string, HollowData>> = {
  [`${ID}-l1`]: { mode: 'basin', pulse: 48, fixedSide: 4, prism: true },
  [`${ID}-l2`]: { mode: 'siphon', height: 3, target: 12, diameter: 4 },
  [`${ID}-l3`]: { mode: 'basin', pulse: 36, maxSide: 4 },
  [`${ID}-l4`]: { mode: 'siphon', height: 6, target: 72, maxTips: 6 },
  [`${ID}-l5`]: { mode: 'bank', cones: 4, coneRadius: 3, coneHeight: 3 },
  [`${ID}-l6`]: { mode: 'basin', pulse: 16 },
  [`${ID}-l7`]: {
    mode: 'siphon',
    height: 9,
    target: 96,
    checkpoint: { tips: 2, volume: 24 },
  },
  [`${ID}-l8`]: { mode: 'bank', cones: 8, coneRadius: 3, coneHeight: 12 },
  [`${ID}-r1`]: { mode: 'basin', pulse: 125, prism: true },
  [`${ID}-r2`]: { mode: 'siphon', height: 3, target: 25, diameter: 10 },
  [`${ID}-r3`]: { mode: 'bank', cones: 4, coneRadius: 2, coneHeight: 4 },
  [`${ID}-bonus`]: { mode: 'bank', cones: 4, coneRadius: 4, coneHeight: 4 },
};

export function hollowData(level: Level): HollowData {
  const data = DATA[level.id];
  if (!data) throw new Error(`No hollow sea data for ${level.id}`);
  return data;
}

const num = (setup: Setup, key: string) => Number(setup[key]);

/** Three times the basin capacity: side squared times perpendicular depth. */
export const basinTriple = (setup: Setup) =>
  num(setup, 'side') ** 2 * num(setup, 'depth');

/** Three times the delivered volume divided by pi, for a tipping cone. */
export const siphonTriple = (
  data: Extract<HollowData, { mode: 'siphon' }>,
  setup: Setup,
) => num(setup, 'tips') * num(setup, 'radius') ** 2 * data.height;

/** Three times the incoming volume divided by pi, for a bank's source cones. */
export const bankIncomingTriple = (
  data: Extract<HollowData, { mode: 'bank' }>,
) => data.cones * data.coneRadius ** 2 * data.coneHeight;

/** Three times the bank capacity divided by pi: four times count times radius cubed. */
export const bankCapacityTriple = (setup: Setup) =>
  4 * num(setup, 'receivers') * num(setup, 'radius') ** 3;

/** A volume multiple of pi written exactly, such as 36π or 64π/3. */
export function piVolume(triple: number): string {
  if (triple % 3 === 0) return `${triple / 3}π`;
  return `${triple}π/3`;
}

const SPECIFIC: Readonly<Record<string, string>> = {
  'hollow-l1-box':
    'That depth gives the whole box 48. Our basin takes only a third.',
  'hollow-l2-collar':
    'That radius would stretch the mouth to eight. The collar is four across.',
  'hollow-l3-shelf-exact':
    'Your water calculation works. The rock still blocks that width.',
  'hollow-l4-pin-exact':
    'Nine measures would deliver enough. This drum stops at six.',
  'hollow-l4-limit-full': 'Six is a limit. Watch when the target first fills.',
  'hollow-l5-quarter':
    'The water is shared between four spheres. Each receives only a quarter of what it needs.',
  'hollow-l6-double-side':
    'Doubling the side made the mouth area four times as large. How much depth can you keep?',
  'hollow-l7-checkpoint-full':
    'You reached the full amount by the second tip. At that point only a quarter should have arrived.',
  'hollow-l7-one-tip': 'The sensor recorded at least two tips.',
  'hollow-l8-half': 'Those hold half the pulse. Look at the return pipe.',
  'hollow-l8-each-whole': 'Each receiver has room for the whole pulse.',
};

function judgeBasin(
  level: Level,
  data: Extract<HollowData, { mode: 'basin' }>,
  setup: Setup,
): Verdict {
  const side = num(setup, 'side');
  const depth = num(setup, 'depth');
  const triple = basinTriple(setup);
  const wanted = 3 * data.pulse;
  // The physical limit is checked before the volume.
  if (data.fixedSide !== undefined && side !== data.fixedSide)
    return no('basin-rim');
  if (data.maxSide !== undefined && side > data.maxSide)
    return no(triple === wanted ? 'hollow-l3-shelf-exact' : 'basin-shelf');
  if (triple === wanted) return yes;
  if (level.id === `${ID}-l1` && side === 4 && depth === 3)
    return no('hollow-l1-box');
  if (level.id === `${ID}-l6` && side === 4 && depth === 6)
    return no('hollow-l6-double-side');
  return no(triple > wanted ? 'basin-dry' : 'basin-return');
}

function judgeSiphon(
  level: Level,
  data: Extract<HollowData, { mode: 'siphon' }>,
  setup: Setup,
): Verdict {
  const radius = num(setup, 'radius');
  const tips = num(setup, 'tips');
  const triple = siphonTriple(data, setup);
  const wanted = 3 * data.target;
  // The physical limit is checked before the volume.
  if (data.diameter !== undefined && 2 * radius !== data.diameter) {
    if (level.id === `${ID}-l2` && radius === 4) return no('hollow-l2-collar');
    return no(
      2 * radius > data.diameter
        ? 'siphon-collar-wide'
        : 'siphon-collar-narrow',
    );
  }
  if (data.maxTips !== undefined && tips > data.maxTips)
    return no(triple === wanted ? 'hollow-l4-pin-exact' : 'siphon-pin');
  // A sensor checkpoint is compared before the final volume.
  if (data.checkpoint) {
    if (tips < data.checkpoint.tips) return no('hollow-l7-one-tip');
    const atCheckpoint = data.checkpoint.tips * radius ** 2 * data.height;
    if (atCheckpoint !== 3 * data.checkpoint.volume) {
      if (level.id === `${ID}-l7` && radius === 4 && tips === 2)
        return no('hollow-l7-checkpoint-full');
      return no('siphon-checkpoint');
    }
  }
  if (triple === wanted) return yes;
  if (level.id === `${ID}-l4` && radius === 3 && tips === 6)
    return no('hollow-l4-limit-full');
  return no(triple < wanted ? 'siphon-short' : 'siphon-over');
}

function judgeBank(
  level: Level,
  data: Extract<HollowData, { mode: 'bank' }>,
  setup: Setup,
): Verdict {
  const radius = num(setup, 'radius');
  const receivers = num(setup, 'receivers');
  const incoming = bankIncomingTriple(data);
  const capacity = bankCapacityTriple(setup);
  if (capacity === incoming) return yes;
  if (level.id === `${ID}-l5` && radius === 3 && receivers === 4)
    return no('hollow-l5-quarter');
  if (level.id === `${ID}-l8` && radius === 3 && receivers === 4)
    return no('hollow-l8-half');
  if (level.id === `${ID}-l8` && radius === 6 && receivers === 2)
    return no('hollow-l8-each-whole');
  return no(capacity > incoming ? 'bank-dry' : 'bank-return');
}

const basin = levelsFor('basin', 'basin');
const siphon = levelsFor('siphon', 'siphon');
const bank = levelsFor('bank', 'bank');

export const hollowSea: GameDefinition = {
  id: 'hollow-sea',
  title: 'The Hollow Sea',
  genre: 'Water-routing strategy puzzle',
  setting:
    'A sonar survey has found a sea hidden inside a cliff. Eight cracks leak blue specks at low tide, and a miniature survey model passes a measured pulse of luminous water along the hidden routes.',
  role: 'Survey model operator',
  guide: {
    name: 'Nila',
    description:
      'the cave mapper who thinks all eight cracks lead to one enormous chamber',
  },
  intro: [
    'One big cavern or eight small ones? My sensor keeps giving the same reading.',
    'Catch each pulse without leaving water in the return pipe or empty space in the glass.',
  ],
  invitation: 'Lower the model',
  mission:
    'Route each measured pulse through the cliff model and redraw the coast: one enormous sinkhole, or eight separate springs.',
  testLabel: 'Release the tide',
  skills: [
    {
      id: 'basin',
      label: 'Size a right pyramid',
      objective:
        'The square of the side multiplies one third of the perpendicular depth.',
      mechanic:
        'Pull the square mouth and lower the apex independently to fit a pyramidal basin.',
      evidence:
        'The basin receives the full pulse exactly while fitting any stated opening.',
    },
    {
      id: 'siphon',
      label: 'Measure repeated cone transfers',
      objective:
        'The radius is half the diameter. Equal discharges add, and the radius contributes a squared factor.',
      mechanic:
        'Fit a circular mouth, then programme the tipping drum for a precise number of full tips.',
      evidence:
        'The selected cone and number of full tips deliver the requested volume under the operating limit.',
    },
    {
      id: 'bank',
      label: 'Distribute a fixed volume',
      objective:
        'Each sphere uses a cubic power of its radius. Compare the entire incoming and outgoing volumes.',
      mechanic:
        'Replace a row of receiving spheres and open a chosen number of branches.',
      evidence:
        'All selected receivers fill exactly from the specified discharges.',
    },
  ],
  levels: [
    basin(
      {
        id: `${ID}-l1`,
        stage: 2,
        name: 'The lip of the well',
        story: 'The old survey used a box. Follow the glass down to its point.',
        task: 'Keep the mouth side at 4 dm. Deepen the basin until 48 dm³ fills it exactly.',
        hints: [
          'Find the area of the square mouth.',
          'The comparison box needs to hold 144.',
          'Use side 4 and depth 9.',
        ],
        success: 'The box would take three pulses.',
        support:
          'Three equal volume bars sit beneath the prism, with one marked as the basin. The pyramid holds one third of the box.',
      },
      { pulse: 48, side: 4 },
      { side: 4, depth: 3 },
      { side: 4, depth: 9 },
    ),
    siphon(
      {
        id: `${ID}-l2`,
        stage: 3,
        name: 'The tipping bell',
        story: 'Each time the bell tips it starts again completely full.',
        task: 'Fit the collar and send exactly 12π dm³.',
        hints: [
          'Measure from the centre to the rim.',
          'One tip gives four lots of π.',
          'Set radius 2 and three tips.',
        ],
        success: 'Three equal measures reached the line.',
        support:
          'The collar is split into two radii and the tank scale into three equal bands.',
      },
      { diameter: 4, height: 3, target: '12π' },
      { radius: 4, tips: 1 },
      { radius: 2, tips: 3 },
    ),
    basin(
      {
        id: `${ID}-l3`,
        stage: 4,
        name: 'A shelf overhead',
        story:
          'The old basin held the right amount. It could never have passed this shelf.',
        task: 'Catch 36 dm³ below the shelf. Use a side of 4 dm or less.',
        hints: [
          'Reject a side over four.',
          'The square area times depth must be 108.',
          'Choose side 3 and depth 12.',
        ],
        success: 'The same capacity fits a deeper cut.',
        support:
          'A four-unit square is overlaid on the plan and the perpendicular depth is marked in section.',
      },
      { pulse: 36, maxSide: 4 },
      { side: 6, depth: 3 },
      { side: 3, depth: 12 },
    ),
    siphon(
      {
        id: `${ID}-l4`,
        stage: 4,
        name: 'The sixth notch',
        story:
          'The drum can turn only as far as the pin. We can still change the cup.',
        task: 'Deliver 72π dm³ in six tips or fewer.',
        hints: [
          'One cone holds 2π times the square of its radius.',
          'The tip count times radius squared must be 36.',
          'Try radius 3 and four tips.',
        ],
        success: 'A wider cup saved five tips.',
        support: 'The 8π and 18π measures are compared under a six-slot strip.',
      },
      { height: 6, target: '72π', maxTips: 6 },
      { radius: 2, tips: 9 },
      { radius: 3, tips: 4 },
    ),
    bank(
      {
        id: `${ID}-l5`,
        stage: 5,
        name: 'A glass heart',
        story:
          'I drew four bubbles because I heard four tips. Does that follow?',
        task: 'Connect identical spheres. Use every drop from all four cones.',
        hints: [
          'Total the four inputs first.',
          'Cube the receiving radius.',
          'Connect one sphere of radius 3.',
        ],
        success: 'Four tips made one full sphere.',
        support:
          'Four cone-volume bars are aligned beneath one complete sphere-volume bar.',
      },
      { cones: 4, coneRadius: 3, coneHeight: 3 },
      { radius: '3', receivers: 4 },
      { radius: '3', receivers: 1 },
    ),
    basin(
      {
        id: `${ID}-l6`,
        stage: 5,
        name: 'The forked survey',
        story:
          'I’m missing the side and the depth. Find a shape that fits the reading.',
        task: 'Build any basin that holds exactly 16 dm³.',
        hints: [
          'Multiply sixteen by three.',
          'Try square areas four and sixteen.',
          'Use 2 and 12, or 4 and 3.',
        ],
        success: 'Two surveys can agree on volume.',
        support:
          'Four small base squares are laid over one large base and their depth rulers are aligned.',
      },
      { pulse: 16 },
      { side: 2, depth: 6 },
      { side: 2, depth: 12 },
    ),
    siphon(
      {
        id: `${ID}-l7`,
        stage: 6,
        name: 'The missing drum',
        story: 'The final reading matches. Watch what happened after two tips.',
        task: 'Deliver 24π dm³ after the second tip, then finish the batch at 96π dm³.',
        hints: [
          'Halve the first reading to find one measure.',
          'Solve 3πr² = 12π. Count how many such measures fill the tank.',
          'Use radius 2 and eight tips.',
        ],
        success: 'The trace gives away the drum’s rhythm.',
        support:
          'The first two steps on a 96π scale are split into equal blocks.',
      },
      { height: 9, checkpoint: '24π after two tips', target: '96π' },
      { radius: 4, tips: 2 },
      { radius: 2, tips: 8 },
    ),
    bank(
      {
        id: `${ID}-l8`,
        stage: 7,
        name: 'One sea or eight',
        story:
          'The sensor heard 288π cubic decimetres. I’m ready to redraw this whole coast.',
        task: 'Connect a bank that holds the complete pulse exactly. Choose which hidden route to explore.',
        hints: [
          'Compare the total discharge with one sphere.',
          'A sphere of twice the radius holds eight times the water.',
          'Use one sphere of radius 6 or eight of radius 3.',
        ],
        success: 'One deep sea could explain it.',
        support:
          'Eight equal volume bars are arranged beneath one long one, all marked in multiples of π.',
      },
      { cones: 8, coneRadius: 3, coneHeight: 12 },
      { radius: '3', receivers: 4 },
      { radius: '6', receivers: 1 },
    ),
  ],
  reviews: [
    basin(
      {
        id: `${ID}-r1`,
        stage: 4,
        name: 'Salt pocket',
        story: 'The salt line marked 125.',
        task: 'Hold 125 dm³ exactly.',
        hints: [
          'Multiply 125 by three.',
          'Divide 375 by 25.',
          'Use side 5 and depth 15.',
        ],
        success: 'The salt line is level.',
        support:
          'The comparison box is shown beside the basin, three times its volume.',
      },
      { pulse: 125 },
      { side: 5, depth: 6 },
      { side: 5, depth: 15 },
    ),
    siphon(
      {
        id: `${ID}-r2`,
        stage: 4,
        name: 'Single note',
        story: 'The new collar is ten across.',
        task: 'Fit diameter 10 dm at height 3 dm and deliver 25π dm³.',
        hints: [
          'Halve ten.',
          'One tip holds 25π.',
          'Set radius 5 and one tip.',
        ],
        success: 'One was enough.',
        support: 'The radius and one discharge are drawn on the section.',
      },
      { diameter: 10, height: 3, target: '25π' },
      { radius: 5, tips: 3 },
      { radius: 5, tips: 1 },
    ),
    bank(
      {
        id: `${ID}-r3`,
        stage: 4,
        name: 'Twin wells',
        story: 'These readings have thirds.',
        task: 'Receive four cones of radius 2 dm and height 4 dm.',
        hints: [
          'Keep π over three.',
          'Compare 64 with four times the cube.',
          'Use two spheres of radius 2.',
        ],
        success: 'Both wells are full.',
        support: 'The four 16π/3 bars are paired beneath the two spheres.',
      },
      { cones: 4, coneRadius: 2, coneHeight: 4 },
      { radius: '2', receivers: 4 },
      { radius: '2', receivers: 2 },
    ),
  ],
  bonus: bank(
    {
      id: `${ID}-bonus`,
      stage: 8,
      name: 'The return tide',
      story: 'A second pulse came from the open sea.',
      task: 'Receive four cones of radius 4 dm and height 4 dm.',
      hints: [
        'Remove the common π over three.',
        'The receiver count times radius cubed is 64.',
        'Connect one radius-4 or eight radius-2 chambers.',
      ],
      success: 'The returning tide has two possible maps.',
      support:
        'Eight small capacities are bracketed against the one large chamber.',
    },
    { cones: 4, coneRadius: 4, coneHeight: 4 },
    { radius: '4', receivers: 2 },
    { radius: '4', receivers: 1 },
  ),
  misconceptions: {
    'basin-rim':
      'The stone rim fixes the mouth side. Keep that side and change the perpendicular depth.',
    'basin-shelf':
      'The rock blocks that width. Use a mouth side of four decimetres or less.',
    'basin-dry': 'Dry space remains in the glass. Reduce the basin’s capacity.',
    'basin-return':
      'Water returned through the pipe. Increase the basin’s capacity.',
    'siphon-collar-wide':
      'That mouth is too wide for the collar. Compare twice the radius with the collar.',
    'siphon-collar-narrow':
      'That mouth is too narrow for the collar. Compare twice the radius with the collar.',
    'siphon-pin':
      'The drum stops at six tips. Change the cup so fewer, larger measures reach the target.',
    'siphon-checkpoint':
      'Count only the first two measures. The sensor reading after two tips does not match yet.',
    'siphon-short': 'Dry space remains in the tank. Increase the delivery.',
    'siphon-over': 'Water returned through the pipe. Reduce the delivery.',
    'bank-dry':
      'Dry space remains in the chambers. Reduce the bank’s total capacity.',
    'bank-return':
      'Water returned through the pipe. Increase the bank’s total capacity.',
    ...SPECIFIC,
  },
  badges: {
    finish: 'Cavern Mapper',
    bounceBack: 'Flow Restorer',
    secure: 'Tide Engineer',
  },
  collectible: 'survey section',
  recap: [
    'Pyramids and cones take a third of base area times height.',
    'Doubling a sphere’s radius multiplies capacity by eight.',
    'Equal volumes can hide different shapes.',
  ],
  sceneNotes:
    'A cutaway cliff with a glowing tide: source reservoir at upper left, adjustable glass in the centre and a transparent return pipe along the bottom. The glass outline stays still as the gauge rises; a perpendicular depth line and the diameter across the open mouth are highlighted. Lengths are in decimetres and capacities in cubic decimetres; one cubic decimetre equals one litre.',
  controls: (level) => {
    const data = hollowData(level);
    if (data.mode === 'basin')
      return [
        range('side', 'Square mouth side', 2, 6, 1, 'dm'),
        range('depth', 'Perpendicular depth', 3, 18, 3, 'dm'),
      ];
    if (data.mode === 'siphon')
      return [
        range('radius', 'Cone radius', 1, 5, 1, 'dm'),
        range('tips', 'Full tips', 1, 9),
      ];
    return [
      choice('radius', 'Receiver radius', {
        '2': '2 dm',
        '3': '3 dm',
        '4': '4 dm',
        '6': '6 dm',
      }),
      range('receivers', 'Connected receivers', 1, 8),
    ];
  },
  evaluate: (level, setup) => {
    const data = hollowData(level);
    if (data.mode === 'basin') return judgeBasin(level, data, setup);
    if (data.mode === 'siphon') return judgeSiphon(level, data, setup);
    return judgeBank(level, data, setup);
  },
  successLine: (level, setup) => {
    if (level.id === `${ID}-l6`)
      return num(setup, 'side') === 2
        ? 'Two surveys can agree on volume. The narrow profile sent a ripple down the crack.'
        : 'Two surveys can agree on volume. The wide profile spread the pulse over the ledge.';
    if (level.id === `${ID}-l8`)
      return num(setup, 'receivers') === 1
        ? 'One deep sea could explain it.'
        : 'Eight springs could explain it too.';
    if (level.id === `${ID}-bonus`)
      return num(setup, 'receivers') === 1
        ? 'The returning tide has two possible maps. One ring of water came back.'
        : 'The returning tide has two possible maps. Eight pools came back.';
    return level.success;
  },
  describe: (level, setup) => {
    const data = hollowData(level);
    if (data.mode === 'basin') {
      const side = num(setup, 'side');
      const depth = num(setup, 'depth');
      const limit =
        data.fixedSide !== undefined
          ? ` The stone rim fixes the side at ${spoken(data.fixedSide)} decimetres.`
          : data.maxSide !== undefined
            ? ` Rock leaves room for a side of at most ${spoken(data.maxSide)} decimetres.`
            : '';
      return `A square-based pyramidal basin inside the cliff. The incoming pulse is ${spoken(data.pulse)} cubic decimetres.${limit} The mouth side is ${spoken(side)} decimetres and the perpendicular depth is ${spoken(depth)} decimetres, so the basin holds ${basinTriple(setup) % 3 === 0 ? spoken(basinTriple(setup) / 3) : `${basinTriple(setup)} over three`} cubic decimetres.`;
    }
    if (data.mode === 'siphon') {
      const radius = num(setup, 'radius');
      const tips = num(setup, 'tips');
      const fittings = [
        data.diameter !== undefined
          ? `The collar is ${spoken(data.diameter)} decimetres across.`
          : '',
        data.maxTips !== undefined
          ? `A pin allows at most ${spoken(data.maxTips)} tips.`
          : '',
        data.checkpoint
          ? `A sensor must read ${spoken(data.checkpoint.volume)} pi cubic decimetres after ${spoken(data.checkpoint.tips)} tips.`
          : '',
      ]
        .filter(Boolean)
        .join(' ');
      return `A tipping cone ${spoken(data.height)} decimetres high above a receiving tank. ${fittings} The cone radius is ${spoken(radius)} decimetres, so its diameter is ${spoken(2 * radius)} decimetres, and the drum is set for ${spoken(tips)} full ${tips === 1 ? 'tip' : 'tips'}, delivering ${piVolume(siphonTriple(data, setup)).replace('π', ' pi')} cubic decimetres towards a target of ${spoken(data.target)} pi cubic decimetres.`;
    }
    const radius = num(setup, 'radius');
    const receivers = num(setup, 'receivers');
    return `${start(spoken(data.cones))} source cones, each of radius ${spoken(data.coneRadius)} decimetres and height ${spoken(data.coneHeight)} decimetres, feed a distributor holding ${piVolume(bankIncomingTriple(data)).replace('π', ' pi')} cubic decimetres. ${start(spoken(receivers))} identical spherical ${receivers === 1 ? 'receiver' : 'receivers'} of radius ${spoken(radius)} decimetres ${receivers === 1 ? 'is' : 'are'} connected, with total capacity ${piVolume(bankCapacityTriple(setup)).replace('π', ' pi')} cubic decimetres.`;
  },
  ending: {
    label: 'Investigate the other map',
    invite:
      'The pulse stays fixed. Predict the other bank: if one deep sea held it all, how many small springs would share it — and the other way round?',
    question:
      'Both maps hold the same pulse. How does doubling a sphere’s radius change what it can hold?',
    alternate: (solved) => ({
      ...solved,
      radius: String(solved.radius) === '6' ? '3' : '6',
    }),
    name: (_level, setup) =>
      String(setup.radius) === '6' ? 'One deep sea' : 'Eight springs',
  },
};
