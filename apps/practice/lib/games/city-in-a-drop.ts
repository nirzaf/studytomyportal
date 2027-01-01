import { levelsFor } from './level';
import {
  choice,
  no,
  range,
  yes,
  type Control,
  type GameDefinition,
  type Level,
  type Setup,
  type Verdict,
} from './types';

export function formatScale(base: number, exp: number): string {
  if (exp === 0) return '1';
  const mag = Math.pow(base, Math.abs(exp));
  return exp > 0 ? String(mag) : `1/${mag}`;
}

export function routeStartExp(level: Level, setup: Setup): number {
  if (level.id === 'city-in-a-drop-l8') {
    return setup.route === 'pipe' ? 2 : 1;
  }
  if (level.id === 'city-in-a-drop-bonus') {
    return setup.route === 'spire' ? 4 : 3;
  }
  return Number(level.goal.startExp ?? 0);
}

const focusLevel = levelsFor('focus', 'focus');
const spliceLevel = levelsFor('splice', 'splice');
const returnLevel = levelsFor('return', 'return');

function lensOptions(base: number): Record<string, string> {
  return {
    '0': '1',
    '1': String(base),
    '2': String(base * base),
    '3': String(base ** 3),
    '4': String(base ** 4),
  };
}

const misconceptions: Readonly<Record<string, string>> = {
  'cal-mismatch':
    'The landing fits. Does a single right click agree with the repair mark?',
  'focus-count-start':
    'One is the starting scale. Count the spaces you travel.',
  'focus-wrong-dir-neg':
    'That brings the stamp closer. Which side makes the view smaller?',
  'focus-wrong-dir-pos': 'The view must grow. Start at zero and go right.',
  'r1-wheel': 'Four counts the doublings. Which wheel doubles?',
  'focus-wrong': 'Count from one using your chosen wheel.',
  'l2-pin-only-second':
    'Your second lens covers two steps. Include the one already travelled.',
  'l4-multiplied-exp':
    'You multiplied two step counts. The cabin travels one segment after the other.',
  'l5-pin-sign':
    'The outward journey is shorter. Keep the direction when you subtract.',
  'l7-partial-recovery':
    'One forward step still leaves the first reduction partly in place.',
  'l8-other-route':
    'Your first view changed. How many return clicks do you now need?',
  'r2-factor': 'Include both pairs of fivefold steps.',
  'r3-stop-zero': 'Stopping at one leaves the far pier outside.',
  'bonus-step': 'The postcard needs one forward step left over.',
  'wrong-factor':
    'Read the scale after the first lens. Which factor still needs to act?',
  'wrong-pin': 'Count every signed step from zero.',
};

function evaluate(level: Level, setup: Setup): Verdict {
  if (level.mode === 'focus') {
    const b = Number(setup.wheel);
    const k = Number(setup.pin);
    const cal = Number(level.goal.cal ?? 0);
    const targetBase = Number(level.goal.base);
    const targetExp = Number(level.goal.targetExp);

    if (cal > 0 && b !== cal) return no('cal-mismatch');
    if (level.id === 'city-in-a-drop-l1' && b === 5 && k === 4)
      return no('focus-count-start');
    if (level.id === 'city-in-a-drop-r1' && b !== 2 && k === 4)
      return no('r1-wheel');
    if (targetExp < 0 && k > 0) return no('focus-wrong-dir-neg');
    if (targetExp > 0 && k < 0) return no('focus-wrong-dir-pos');
    if (b === targetBase && k === targetExp) return yes;
    return no('focus-wrong');
  }

  const startExp = routeStartExp(level, setup);
  const d = Number(setup.lens);
  const pin = Number(setup.pin);
  const targetExp = Number(level.goal.targetExp);
  const endExp = level.mode === 'splice' ? startExp + d : startExp - d;

  if (endExp !== targetExp) {
    if (level.id === 'city-in-a-drop-l7' && d === 1)
      return no('l7-partial-recovery');
    if (level.id === 'city-in-a-drop-l8') {
      if (
        (setup.route === 'pipe' && d === 3) ||
        (setup.route === 'gutter' && d === 4)
      )
        return no('l8-other-route');
    }
    return no('wrong-factor');
  }

  if (pin !== targetExp) {
    if (level.id === 'city-in-a-drop-l2' && pin === 2)
      return no('l2-pin-only-second');
    if (level.id === 'city-in-a-drop-l4' && pin === 8)
      return no('l4-multiplied-exp');
    if (level.id === 'city-in-a-drop-l5' && pin === 1) return no('l5-pin-sign');
    if (level.id === 'city-in-a-drop-r2' && pin === 2) return no('r2-factor');
    if (level.id === 'city-in-a-drop-r3' && pin === 0)
      return no('r3-stop-zero');
    if (level.id === 'city-in-a-drop-bonus' && pin === 0)
      return no('bonus-step');
    return no('wrong-pin');
  }

  return yes;
}

function successLine(level: Level, setup: Setup): string {
  if (level.id === 'city-in-a-drop-l8') {
    return setup.route === 'pipe'
      ? 'My half was rolled inside the pipe. 4 ÷ 16 = 1/4, so log₂(1/4) = −2.'
      : 'My half sailed along the edge. 2 ÷ 8 = 1/4, so log₂(1/4) = −2.';
  }
  if (level.id === 'city-in-a-drop-bonus') {
    return setup.route === 'spire'
      ? 'A vertical postcard stamp lands with a thud: 81 ÷ 27 = 3 (4 − 3 = 1). Ready for the post.'
      : 'A panoramic postcard stamp lands with a thud: 27 ÷ 9 = 3 (3 − 2 = 1). Ready for the post.';
  }
  return level.success;
}

function describe(level: Level, setup: Setup): string {
  if (level.mode === 'focus') {
    const b = Number(setup.wheel);
    const k = Number(setup.pin);
    const target = formatScale(
      Number(level.goal.base),
      Number(level.goal.targetExp),
    );
    const cal = Number(level.goal.cal ?? 0);
    return `Lens rail (focus): wheel base ${b}, pin at exponent ${k} (scale ${formatScale(b, k)}), target scale ${target}${cal ? `, calibration mark +1 gives ${cal}` : ''}.`;
  }
  const b = Number(level.goal.base);
  const startExp = routeStartExp(level, setup);
  const d = Number(setup.lens);
  const pin = Number(setup.pin);
  const target = formatScale(b, Number(level.goal.targetExp));
  const endExp = level.mode === 'splice' ? startExp + d : startExp - d;
  const routeNote =
    level.id === 'city-in-a-drop-l8' || level.id === 'city-in-a-drop-bonus'
      ? `route ${String(setup.route)}, `
      : '';
  const op = level.mode === 'splice' ? '×' : '÷';
  return `Lens rail (${level.mode}): base ${b}, ${routeNote}first scale ${formatScale(b, startExp)} ${op} lens ${formatScale(b, d)} = ${formatScale(b, endExp)}, predicted pin ${pin}, target ${target}.`;
}

export const cityInADrop: GameDefinition = {
  id: 'city-in-a-drop',
  title: 'The City in a Drop',
  genre: 'Continuous zoom navigation puzzle',
  setting: 'A miniature street map nested inside a window raindrop',
  role: 'Scale navigator',
  guide: {
    name: 'Veya',
    description: 'A quiet surveyor carrying a bent brass ruler and lens case.',
  },
  intro: [
    'I can see my street inside that dot. Can you take me to the corner?',
    'Use each change of scale to find a piece of the street map.',
  ],
  invitation: 'Board the cabin',
  mission:
    'Read bases and signed exponents, compose magnifications by adding logs, and reverse them by subtracting logs.',
  testLabel: 'Ride the lens',
  skills: [
    {
      id: 'focus',
      label: 'Translate between forms',
      objective: 'Match a base wheel and signed exponent to a target scale.',
      mechanic: 'Choose a toothed wheel (base 2, 3 or 5) and slide the pin.',
      evidence: 'Two independent calibrations (L3 and L6).',
    },
    {
      id: 'splice',
      label: 'Compose factors',
      objective: 'Add exponents when multiplying two scales of the same base.',
      mechanic: 'Select a forward lens and pin the combined exponent.',
      evidence: 'Two independent journeys (L4 and L7).',
    },
    {
      id: 'return',
      label: 'Reverse a factor',
      objective: 'Subtract exponents in order when dividing scales.',
      mechanic: 'Select a route and return lens, then pin the final exponent.',
      evidence: 'Two independent returns (L5 and L8).',
    },
  ],
  levels: [
    focusLevel(
      {
        id: 'city-in-a-drop-l1',
        stage: 2,
        name: 'A street in a stroke',
        story: 'Each click makes this scratch five times wider.',
        task: 'Fit the fivefold wheel and land at 125. Mark how many clicks it takes.',
        hints: [
          'Use the first mark.',
          'After two clicks the scale is 25.',
          'Fit 5 and pin +3.',
        ],
        success: 'Three clicks. That street has a name!',
        support: 'Three nested rectangles show scales 5, 25 and 125.',
      },
      { base: 5, targetExp: 3, cal: 5, hideTicks: 0 },
      { wheel: '2', pin: 1 },
      { wheel: '5', pin: 3 },
    ),
    spliceLevel(
      {
        id: 'city-in-a-drop-l2',
        stage: 3,
        name: 'The spin cycle',
        story: 'The first lens has already taken us one step.',
        task: 'With base 3 and the first lens at 3, reach 27. Fit the missing lens and pin the whole trip.',
        hints: [
          'What multiplies 3 to make 27?',
          'The missing factor is 3 squared.',
          'Slide in 9 and pin +3.',
        ],
        success: 'The address is on the ticket.',
        support: 'Colour and number the two segments separately: 1 + 2 = 3.',
      },
      { base: 3, startExp: 1, targetExp: 3, showFirstLabel: 1 },
      { lens: '1', pin: 2 },
      { lens: '2', pin: 3 },
    ),
    focusLevel(
      {
        id: 'city-in-a-drop-l3',
        stage: 4,
        name: 'The floor is a ticket',
        story: 'I need the whole ticket in the window.',
        task: 'Choose a wheel and land at one twenty-fifth of the starting scale.',
        hints: [
          'Start at scale one.',
          'Divide by five twice.',
          'Use wheel 5 and pin −2.',
        ],
        success: 'We were standing on the date!',
        support: 'Three consecutive stops mark 1, 1/5 and 1/25.',
      },
      { base: 5, targetExp: -2, cal: 0, hideTicks: 1 },
      { wheel: '5', pin: 2 },
      { wheel: '5', pin: -2 },
    ),
    spliceLevel(
      {
        id: 'city-in-a-drop-l4',
        stage: 4,
        name: 'The courier lift',
        story: 'I can see a parcel on the upper floor.',
        task: 'Base 2. Start with the fourfold lens. Reach scale 64 and pin the total.',
        hints: [
          'Divide the destination by the first scale.',
          'Sixteen is four steps of doubling.',
          'Choose 16 and pin +6.',
        ],
        success: 'That parcel is shaped like a minute hand.',
        support: 'Unfold two links followed by four links along the rail.',
      },
      { base: 2, startExp: 2, targetExp: 6, showFirstLabel: 0 },
      { lens: '3', pin: 5 },
      { lens: '4', pin: 6 },
    ),
    returnLevel(
      {
        id: 'city-in-a-drop-l5',
        stage: 5,
        name: 'Past the starting line',
        story: 'Turn the new lens round. We need to see beyond the rim.',
        task: 'Base 3. The outward view is 9. Choose a return lens that leaves scale 1/3 and mark the landing.',
        hints: [
          'A lens of 9 would return to one.',
          'You need one more step left.',
          'Reverse 27 and pin −1.',
        ],
        success: 'One stop beyond home.',
        support:
          'Cross out two opposed pairs of arrows and leave one left arrow.',
      },
      { base: 3, startExp: 2, targetExp: -1 },
      { lens: '1', pin: 1 },
      { lens: '3', pin: -1 },
    ),
    focusLevel(
      {
        id: 'city-in-a-drop-l6',
        stage: 5,
        name: 'The silent wheel',
        story:
          'The station looks the same through three different wheels. Find its own wheel.',
        task: 'Match the repair mark (+1 gives 3). Park at scale 1.',
        hints: [
          'Look at the mark beside zero.',
          'The first click shows the base itself.',
          'Choose 3 and leave the pin at zero.',
        ],
        success: 'Standing still told us half the answer.',
        support:
          'Stack three rails aligned at 1, showing distinct +1 stops (2, 3 and 5).',
      },
      { base: 3, targetExp: 0, cal: 3, hideTicks: 0 },
      { wheel: '2', pin: 0 },
      { wheel: '3', pin: 0 },
    ),
    spliceLevel(
      {
        id: 'city-in-a-drop-l7',
        stage: 6,
        name: 'An upside-down square',
        story: 'The old lens made us tiny. The next one stays facing forwards.',
        task: 'Base 5. From the first view at 1/25 reach scale 5. Set the second lens and final pin.',
        hints: [
          'Find the first stop left of one, then the second.',
          'It takes two steps just to reach one.',
          'Use 125, then pin +1.',
        ],
        success: 'We passed one on the way here.',
        support:
          'Bracket the two recovery steps (−2 to 0) and the final forward step (0 to +1).',
      },
      { base: 5, startExp: -2, targetExp: 1, showFirstLabel: 0 },
      { lens: '1', pin: 1 },
      { lens: '3', pin: 1 },
    ),
    returnLevel(
      {
        id: 'city-in-a-drop-l8',
        stage: 7,
        name: 'The water clock',
        story: 'I want the same view as you, even if we take different paths.',
        task: 'Base 2. Choose Pipe at 4 or Gutter at 2. Return to scale 1/4 and pin the landing.',
        hints: [
          'Find your first exponent.',
          'Travel back to zero, then two more clicks.',
          'Pin −2 with Pipe and 16, or Gutter and 8.',
        ],
        success:
          'My half was rolled inside the pipe. 4 ÷ 16 = 1/4, so log₂(1/4) = −2.',
        support: 'Align both routes over the common endpoint 1/4 at −2.',
      },
      { base: 2, targetExp: -2, branching: 1 },
      { route: 'pipe', lens: '2', pin: 0 },
      { route: 'pipe', lens: '4', pin: -2 },
    ),
  ],
  reviews: [
    focusLevel(
      {
        id: 'city-in-a-drop-r1',
        stage: 4,
        name: 'The rivet',
        story: 'Look inside the silver dot.',
        task: 'Find the wheel and pin for 16.',
        hints: [
          'Which available wheel divides 16?',
          'Eight needs three doublings.',
          'Set 2 and +4.',
        ],
        success: 'Our mapmaker was here.',
        support: 'Build four doubled rings: 2, 4, 8 and 16.',
      },
      { base: 2, targetExp: 4, cal: 0, hideTicks: 1 },
      { wheel: '3', pin: 2 },
      { wheel: '2', pin: 4 },
    ),
    spliceLevel(
      {
        id: 'city-in-a-drop-r2',
        stage: 4,
        name: 'The nested desk',
        story: 'A smaller desk sits on this desk.',
        task: 'Base 5. Begin at 25 and reach 625.',
        hints: [
          'Divide 625 by 25.',
          'Each lens contributes two steps.',
          'Choose 25 and +4.',
        ],
        success: 'There’s a spare ruler inside.',
        support: 'Open two two-link chains: 2 + 2 = 4.',
      },
      { base: 5, startExp: 2, targetExp: 4, showFirstLabel: 0 },
      { lens: '1', pin: 3 },
      { lens: '2', pin: 4 },
    ),
    returnLevel(
      {
        id: 'city-in-a-drop-r3',
        stage: 4,
        name: 'The harbour stamp',
        story: 'Fit both piers in the frame.',
        task: 'Base 5. From 25 return to 1/25.',
        hints: [
          'Locate +2 and −2.',
          'Count the four spaces between them.',
          'Choose 625 and −2.',
        ],
        success: 'Both are visible.',
        support: 'Draw four left arrows from +2 back to −2.',
      },
      { base: 5, startExp: 2, targetExp: -2 },
      { lens: '2', pin: 0 },
      { lens: '4', pin: -2 },
    ),
  ],
  bonus: returnLevel(
    {
      id: 'city-in-a-drop-bonus',
      stage: 8,
      name: 'A spare address',
      story: 'Which skyline would you post home?',
      task: 'Base 3. Choose Spire at 81 or Bridge at 27. Return to scale 3.',
      hints: [
        'The destination has exponent one.',
        'Return all but one step.',
        'Choose Spire and 27 or Bridge and 9. Pin +1.',
      ],
      success:
        'A vertical postcard stamp lands with a thud: 81 ÷ 27 = 3 (4 − 3 = 1). Ready for the post.',
      support: 'Circle the single retained forward step at +1.',
    },
    { base: 3, targetExp: 1, branching: 1 },
    { route: 'bridge', lens: '3', pin: 0 },
    { route: 'spire', lens: '3', pin: 1 },
  ),
  misconceptions,
  badges: {
    finish: 'Map Courier',
    bounceBack: 'Lens Mender',
    secure: 'Scale Navigator',
  },
  collectible: 'map window',
  recap: [
    'A logarithm tells you the signed number of steps from 1 for a chosen base.',
    'Multiplying scales of the same base adds their exponents.',
    'Dividing scales subtracts the return lens’s exponent in order.',
  ],
  sceneNotes:
    'A circular window droplet and lens desk above a horizontal signed rail from −4 to 8, with exact fraction labels and a travelling cabin.',
  controls: (level): readonly Control[] => {
    if (level.mode === 'focus') {
      return [
        choice('wheel', 'Toothed wheel (base)', {
          '2': 'Base 2',
          '3': 'Base 3',
          '5': 'Base 5',
        }),
        range('pin', 'Predicted pin (exponent)', -4, 4, 1, ''),
      ];
    }
    const base = Number(level.goal.base);
    const lensCtrl = choice('lens', 'Second lens (factor)', lensOptions(base));
    const pinCtrl = range('pin', 'Predicted pin (exponent)', -4, 8, 1, '');
    if (level.id === 'city-in-a-drop-l8') {
      return [
        choice('route', 'Route (first view)', {
          pipe: 'Pipe (4)',
          gutter: 'Gutter (2)',
        }),
        lensCtrl,
        pinCtrl,
      ];
    }
    if (level.id === 'city-in-a-drop-bonus') {
      return [
        choice('route', 'Route (first view)', {
          spire: 'Spire (81)',
          bridge: 'Bridge (27)',
        }),
        lensCtrl,
        pinCtrl,
      ];
    }
    return [lensCtrl, pinCtrl];
  },
  evaluate,
  describe,
  successLine,
  compareEndings: {
    buttonLabel: 'Take the other route',
    prompt:
      'Switch to the other water-clock route and choose the return lens that still lands at 1/4.',
    reflection:
      'The first lens on Pipe is twice as powerful. Why do you also need twice the return factor?',
    isDifferent: (first, second) => first.route !== second.route,
    initialSetup: (first) => ({
      ...first,
      route: first.route === 'pipe' ? 'gutter' : 'pipe',
    }),
    describeEnding: (_level, setup) =>
      setup.route === 'pipe'
        ? 'Pipe route: 4 ÷ 16 = 1/4 (2 − 4 = −2). Passes the etched ladder inside the bead.'
        : 'Gutter route: 2 ÷ 8 = 1/4 (1 − 3 = −2). Skims the rim past the paper boat.',
  },
};
