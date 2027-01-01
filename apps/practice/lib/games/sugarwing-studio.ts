import { controlsFor, levelsFor } from './level';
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

export function arcHalfCm(radius: number, sweep: number): number {
  return (radius / 7) * (sweep / 45) * 11;
}

export function formatCm(halfCm: number): string {
  const cm = halfCm / 2;
  return Number.isInteger(cm) ? `${cm} cm` : `${cm.toFixed(1)} cm`;
}

export interface WingGeometry {
  readonly mode: 'cut' | 'trim' | 'dock';
  readonly radius: number;
  readonly sweep: number;
  readonly secondRadius?: number;
  readonly secondSweep?: number;
  readonly seamCm: number;
  readonly arcHalf: number;
  readonly straightHalf: number;
}

export function sugarwingGeometry(level: Level, setup: Setup): WingGeometry {
  if (level.mode === 'cut') {
    const r = Number(setup.radius);
    const sweep = Number(setup.sweep);
    return {
      mode: 'cut',
      radius: r,
      sweep,
      seamCm: 0,
      arcHalf: arcHalfCm(r, sweep),
      straightHalf: 0,
    };
  }
  if (level.mode === 'trim') {
    const r = Number(level.goal.radius);
    const sweep = Number(level.goal.sweep);
    return {
      mode: 'trim',
      radius: r,
      sweep,
      seamCm: 0,
      arcHalf: arcHalfCm(r, sweep),
      straightHalf: r * 4,
    };
  }
  const r1 = Number(level.goal.r1);
  const s1 = Number(level.goal.s1);
  const r2 = Number(level.goal.r2);
  const s2 = Number(level.goal.s2);
  const seamCm =
    level.goal.sliding === 1
      ? setup.stop === level.goal.stopA
        ? Number(level.goal.seamA)
        : Number(level.goal.seamB)
      : Number(level.goal.seam);
  const arcHalf = arcHalfCm(r1, s1) + arcHalfCm(r2, s2);
  const straightHalf = (2 * (r1 + r2) - 2 * seamCm) * 2;
  return {
    mode: 'dock',
    radius: r1,
    sweep: s1,
    secondRadius: r2,
    secondSweep: s2,
    seamCm,
    arcHalf,
    straightHalf,
  };
}

const arcLevel = levelsFor('arc', 'cut');
const trimLevel = levelsFor('rim', 'trim');
const dockLevel = levelsFor('join', 'dock');

const radiusChoice = choice('radius', 'Cutter radius (cm)', {
  '7': '7 cm',
  '14': '14 cm',
  '21': '21 cm',
  '28': '28 cm',
});

const sweepChoice = choice('sweep', 'Sweep angle (°)', {
  '45': '45°',
  '90': '90°',
  '135': '135°',
  '180': '180°',
  '225': '225°',
  '270': '270°',
  '315': '315°',
});

const stopL8 = choice('stop', 'Lower wing stop', {
  flush: 'Flush (28 cm seam)',
  offset: 'Offset (14 cm seam)',
});

const stopBonus = choice('stop', 'Lower wing stop', {
  full: 'Full (14 cm seam)',
  short: 'Short (7 cm seam)',
});

const allControls: Readonly<Record<string, Control>> = {
  radius: radiusChoice,
  sweep: sweepChoice,
  curved: range('curved', 'Curved strips (11 cm each)', 0, 10, 1, ''),
  straight: range('straight', 'Straight batons (7 cm each)', 0, 8, 1, ''),
};

const misconceptions: Readonly<Record<string, string>> = {
  'l1-sweep': 'The length fits. The design also needs half a turn.',
  'l1-double':
    'Doubling the sweep doubled the length. Can you shrink the circle?',
  'l2-one-spoke':
    'One spoke reaches the centre. Trace the other one back to the curve.',
  'l3-short-sweep':
    'The strip fits the curve. A sweep of 135° stops before halfway.',
  'l4-missing-bite':
    'Those 33 cm fit the missing bite. Trace the curve under the biscuit.',
  'l5-one-seam':
    'You removed the seam from one wing. Its neighbour hides a matching edge.',
  'l6-short-radius':
    'This arc is 66 cm long, but the arm must extend past 14 cm.',
  'l7-half-base': 'A radius only takes you halfway along the base.',
  'l7-quarter-arc':
    'Halve the circumference once to get the curved roof. Three strips cover just a quarter of this circle.',
  'l8-offset-half': 'There is a ledge on the other side as well.',
  'l8-flush-straight':
    'Slide a finger round the outside. Where would a straight piece go?',
  'r1-wide': 'A half-turn is wider than the brief.',
  'r2-removed': 'Two strips would cover the part we removed.',
  'r3-seam': 'Two surfaces touch over the same 7 cm.',
  'bonus-partial': 'Only part of each touching side may be hidden.',
  'cut-limit-sweep': 'Check the sweep angle asked for in the design brief.',
  'cut-limit-radius': 'Check the radius limit asked for in the design brief.',
  'arc-short': 'The strip stops before the tip.',
  'arc-long': 'The strip runs past the tip.',
  'curved-short': 'Follow the gap in the curved trim.',
  'curved-long': 'Curved trim is left over.',
  'straight-short': 'A straight edge still shows.',
  'straight-long': 'Straight trim is left over.',
};

function evaluate(level: Level, setup: Setup): Verdict {
  if (level.mode === 'cut') {
    const r = Number(setup.radius);
    const sweep = Number(setup.sweep);
    const targetHalf = Number(level.goal.targetHalf);
    const arcHalf = arcHalfCm(r, sweep);

    // Check design limit before strip length
    if (level.id === 'sugarwing-studio-l1') {
      if (r === 14 && sweep === 90) return no('l1-sweep');
      if (r === 14 && sweep === 180) return no('l1-double');
      if (sweep !== 180) return no('cut-limit-sweep');
    } else if (level.id === 'sugarwing-studio-l3') {
      if (r === 14 && sweep === 135) return no('l3-short-sweep');
      if (sweep <= 180) return no('cut-limit-sweep');
    } else if (level.id === 'sugarwing-studio-l6') {
      if (r === 14 && sweep === 270) return no('l6-short-radius');
      if (r <= 14) return no('cut-limit-radius');
    } else if (level.id === 'sugarwing-studio-r1') {
      if (r === 14 && sweep === 180) return no('r1-wide');
      if (sweep >= 135) return no('cut-limit-sweep');
    }

    if (arcHalf < targetHalf) return no('arc-short');
    if (arcHalf > targetHalf) return no('arc-long');
    return yes;
  }

  const geom = sugarwingGeometry(level, setup);
  const curvedHalf = Number(setup.curved) * 22;
  const straightHalf = Number(setup.straight) * 14;

  // Check curved stock before straight stock
  if (curvedHalf !== geom.arcHalf) {
    if (level.id === 'sugarwing-studio-l4' && Number(setup.curved) === 3)
      return no('l4-missing-bite');
    if (level.id === 'sugarwing-studio-l7' && Number(setup.curved) === 3)
      return no('l7-quarter-arc');
    if (level.id === 'sugarwing-studio-r2' && Number(setup.curved) === 2)
      return no('r2-removed');
    return curvedHalf < geom.arcHalf ? no('curved-short') : no('curved-long');
  }

  if (straightHalf !== geom.straightHalf) {
    if (level.id === 'sugarwing-studio-l2' && Number(setup.straight) === 1)
      return no('l2-one-spoke');
    if (level.id === 'sugarwing-studio-l5' && Number(setup.straight) === 3)
      return no('l5-one-seam');
    if (level.id === 'sugarwing-studio-l7' && Number(setup.straight) === 3)
      return no('l7-half-base');
    if (level.id === 'sugarwing-studio-l8') {
      if (setup.stop === 'offset' && Number(setup.straight) === 2)
        return no('l8-offset-half');
      if (setup.stop === 'flush' && Number(setup.straight) > 0)
        return no('l8-flush-straight');
    }
    if (level.id === 'sugarwing-studio-r3' && Number(setup.straight) === 5)
      return no('r3-seam');
    if (level.id === 'sugarwing-studio-bonus') {
      if (setup.stop === 'short' && Number(setup.straight) === 4)
        return no('bonus-partial');
      if (setup.stop === 'full' && Number(setup.straight) === 6)
        return no('bonus-partial');
    }
    return straightHalf < geom.straightHalf
      ? no('straight-short')
      : no('straight-long');
  }

  return yes;
}

function successLine(level: Level, setup: Setup): string {
  if (level.id === 'sugarwing-studio-l6') {
    return Number(setup.radius) === 21
      ? 'A round eyebrow lifts with a soft squeak. The longer arm needs less turn.'
      : 'A low broad crest rises with a rustle. The longer arm needs less turn.';
  }
  if (level.id === 'sugarwing-studio-l8') {
    return setup.stop === 'flush'
      ? 'The round sun beetle flicks up its shell and waves to the café. Both diameters are tucked away.'
      : 'Two stepped wings unfold and a glider moth sails towards a cup. Half a diameter shows on each wing.';
  }
  if (level.id === 'sugarwing-studio-bonus') {
    return setup.stop === 'full'
      ? 'Your café has a rounded crest.'
      : 'Your café has a stepped crest.';
  }
  return level.success;
}

function describe(level: Level, setup: Setup): string {
  if (level.mode === 'cut') {
    const r = Number(setup.radius);
    const sweep = Number(setup.sweep);
    const arc = arcHalfCm(r, sweep);
    const target = Number(level.goal.targetHalf);
    return `Cutting board (π ≈ 22/7): radius ${r} cm, sweep ${sweep}°, giving an arc of ${formatCm(arc)} against a ${formatCm(target)} sugar strip.`;
  }
  const geom = sugarwingGeometry(level, setup);
  const c = Number(setup.curved);
  const s = Number(setup.straight);
  const base =
    level.mode === 'trim'
      ? `Trim bench (π ≈ 22/7): radius ${geom.radius} cm, sweep ${geom.sweep}°. `
      : `Docking bench (π ≈ 22/7): ${geom.seamCm} cm shared seam. `;
  return `${base}Loaded ${c} curved strip${c === 1 ? '' : 's'} (${c * 11} cm) and ${s} straight baton${s === 1 ? '' : 's'} (${s * 7} cm).`;
}

export const sugarwingStudio: GameDefinition = {
  id: 'sugarwing-studio',
  title: 'Sugarwing Studio',
  genre: 'Miniature pastry workshop puzzle',
  setting:
    'A pastry artist’s cutting board with curved sugar strips and chocolate batons',
  role: 'Pastry wing designer',
  guide: {
    name: 'Dinu',
    description:
      'A lively pastry artist wearing a dusted apron and piping bag.',
  },
  intro: [
    'A tiny sugar antenna taps the inside of a display case.',
    'The customers wanted something lively. I think the icing took them seriously.',
    'Cut the sugar wings, fit their borders and wake the last creature. For our workshop calculations use π ≈ 22/7.',
  ],
  invitation: 'Open the biscuit tin',
  mission:
    'Design sugar arcs, close sector borders and account for hidden seams when joining wings.',
  testLabel: 'Pipe the border',
  skills: [
    {
      id: 'arc',
      label: 'Construct an arc',
      objective:
        'Find the radius and sweep angle that produce a target arc length.',
      mechanic: 'Set cutter radius and clockwise sweep angle.',
      evidence: 'Two independent cuts (L3 and L6).',
    },
    {
      id: 'rim',
      label: 'Close a sector',
      objective:
        'Include the curved arc and both straight radii when bordering a sector.',
      mechanic: 'Load curved strips (11 cm) and straight batons (7 cm).',
      evidence: 'Two independent borders (L4 and L7).',
    },
    {
      id: 'join',
      label: 'Measure a composite outline',
      objective:
        'Subtract both hidden copies of a shared seam from the perimeter.',
      mechanic: 'Dock two pieces, inspect the seam and load only exposed trim.',
      evidence: 'Two independent assemblies (L5 and L8).',
    },
  ],
  levels: [
    arcLevel(
      {
        id: 'sugarwing-studio-l1',
        stage: 2,
        name: 'Half a smile',
        story:
          'That strip is the right length, but the smile only goes a quarter of the way round.',
        task: 'Use the whole 22 cm strip on a half-turn.',
        hints: [
          'Set the sweep first.',
          'The full circle must measure 44 cm.',
          'Set 7 cm and 180°.',
        ],
        success: 'Half the turn used half the circle.',
        support: 'Straighten two equal half-circles beside the 22 cm ribbon.',
      },
      { targetHalf: 44, showQuarters: 1 },
      { radius: '14', sweep: '90' },
      { radius: '7', sweep: '180' },
    ),
    trimLevel(
      {
        id: 'sugarwing-studio-l2',
        stage: 3,
        name: 'The corner curl',
        story: 'The mint edge looks lovely until I turn the plate.',
        task: 'Close the entire 90° wing. Load the curve and both straight edges.',
        hints: [
          'Split a 44 cm circle into quarters.',
          'Each straight side takes one baton.',
          'Load one curved strip and two batons.',
        ],
        success: 'The return trip to the centre counted too.',
        support:
          'Lift the curved side into one tray and both radii into another.',
      },
      { radius: 7, sweep: 90, showMissing: 0, hideCentre: 0, colour: 'mint' },
      { curved: 1, straight: 1 },
      { curved: 1, straight: 2 },
    ),
    arcLevel(
      {
        id: 'sugarwing-studio-l3',
        stage: 4,
        name: 'Around the cherry',
        story: 'The cherry needs a wing that turns past the halfway mark.',
        task: 'Use all 33 cm with a sweep greater than 180°.',
        hints: [
          'A tighter turn needs a smaller radius for this strip.',
          'Try a circle measuring 44 cm around.',
          'Use 7 cm and three quarters of a turn, 270°.',
        ],
        success: 'You kept the length and changed the shape.',
        support:
          'Place the selected arc beside a half-circle and mark the halfway line.',
      },
      { targetHalf: 66, showQuarters: 0, colour: 'cherry' },
      { radius: '14', sweep: '135' },
      { radius: '7', sweep: '270' },
    ),
    trimLevel(
      {
        id: 'sugarwing-studio-l4',
        stage: 4,
        name: 'The missing bite',
        story: 'The chalk line marks the piece we put back in the tin.',
        task: 'Pipe the larger part left on the board.',
        hints: [
          'Take 135° from a full turn.',
          'The rest covers five of eight equal arcs.',
          'Use five strips for 55 cm and four batons for 28 cm.',
        ],
        success: 'You followed the long way round.',
        support:
          'Shade the eight 45° slices, lifting away the three empty ones.',
      },
      {
        radius: 14,
        sweep: 225,
        showMissing: 135,
        hideCentre: 0,
        colour: 'cocoa',
      },
      { curved: 3, straight: 4 },
      { curved: 5, straight: 4 },
    ),
    dockLevel(
      {
        id: 'sugarwing-studio-l5',
        stage: 5,
        name: 'A hidden pair',
        story: 'When the wings meet, I lose sight of two chocolate edges.',
        task: 'Lift the wings apart, examine the join and pipe only the outside.',
        hints: [
          'Look at both sides of the join.',
          'Two quarter arcs make half a circle.',
          'Use two strips and two batons.',
        ],
        success: 'One join hid two edges.',
        support:
          'Show the two matching 7 cm intervals fading out of separate edge lists.',
      },
      { r1: 7, s1: 90, r2: 7, s2: 90, seam: 7, sliding: 0 },
      { curved: 2, straight: 4 },
      { curved: 2, straight: 2 },
    ),
    arcLevel(
      {
        id: 'sugarwing-studio-l6',
        stage: 5,
        name: 'Twin commissions',
        story:
          'Two cafés sent the same length. I wonder whether their displays have to match.',
        task: 'Make one 66 cm arc with a radius greater than 14 cm.',
        hints: [
          'Choose either of the two larger radii.',
          'Compare 66 with a whole circumference of 132 or 176.',
          'Try 21 cm with 180° or 28 cm with 135°.',
        ],
        success:
          'A round eyebrow lifts with a soft squeak. The longer arm needs less turn.',
        support: 'Place two unrolled circumferences against the same strip.',
      },
      { targetHalf: 132, showQuarters: 0, colour: 'orange' },
      { radius: '14', sweep: '270' },
      { radius: '21', sweep: '180' },
    ),
    trimLevel(
      {
        id: 'sugarwing-studio-l7',
        stage: 6,
        name: 'The straight horizon',
        story:
          'Someone has rubbed off the centre mark. The whole flat side still has its label.',
        task: 'Cover the curved roof and the entire base of this semicircle.',
        hints: [
          'Mark the midpoint.',
          'Half of a 132 cm circle gives the roof.',
          'Load six strips and six batons.',
        ],
        success: 'Two radii make that flat side.',
        support: 'Lay a pair of 21 cm rulers end to end along the base.',
      },
      {
        radius: 21,
        sweep: 180,
        showMissing: 0,
        hideCentre: 1,
        colour: 'honey',
      },
      { curved: 6, straight: 3 },
      { curved: 6, straight: 6 },
    ),
    dockLevel(
      {
        id: 'sugarwing-studio-l8',
        stage: 7,
        name: 'Wings at the window',
        story:
          'Slide the lower wing. Can the same pair make two different creatures?',
        task: 'Choose one stop. Cover every exposed edge once and leave the seam bare.',
        hints: [
          'Sliding changes the seam.',
          'Take the length of the seam away twice from 56 cm.',
          'Both stops use eight strips. Flush takes no batons. Offset takes four.',
        ],
        success:
          'The round sun beetle flicks up its shell and waves to the café. Both diameters are tucked away.',
        support:
          'Pull the two diameters into separate rows, marking their covered portions with paired hatching.',
      },
      {
        r1: 14,
        s1: 180,
        r2: 14,
        s2: 180,
        sliding: 1,
        stopA: 'flush',
        seamA: 28,
        stopB: 'offset',
        seamB: 14,
      },
      { stop: 'flush', curved: 8, straight: 4 },
      { stop: 'flush', curved: 8, straight: 0 },
    ),
  ],
  reviews: [
    arcLevel(
      {
        id: 'sugarwing-studio-r1',
        stage: 4,
        name: 'Crisp tip',
        story: 'Make the tip narrow.',
        task: 'Use 44 cm of trim with a sweep below 135°.',
        hints: [
          'Only two angles are small enough.',
          'Try a quarter of a 176 cm circumference.',
          'Set 28 cm and 90°.',
        ],
        success: 'The tip fits the box.',
        support: 'Lay a right angle over the cut.',
      },
      { targetHalf: 88, showQuarters: 0, colour: 'lime' },
      { radius: '14', sweep: '180' },
      { radius: '28', sweep: '90' },
    ),
    trimLevel(
      {
        id: 'sugarwing-studio-r2',
        stage: 4,
        name: 'Plum swirl',
        story: 'The diameter is 28 cm. A quarter is missing.',
        task: 'Trim the remaining three quarters.',
        hints: [
          'Halve the diameter.',
          'Use three quarters of 88.',
          'Load six strips and four batons.',
        ],
        success: 'The plum swirl closes.',
        support: 'Mark the three present arcs.',
      },
      {
        radius: 14,
        sweep: 270,
        showMissing: 90,
        hideCentre: 1,
        colour: 'plum',
      },
      { curved: 2, straight: 4 },
      { curved: 6, straight: 4 },
    ),
    dockLevel(
      {
        id: 'sugarwing-studio-r3',
        stage: 4,
        name: 'Little and large',
        story: 'A small quarter sits under a big one.',
        task: 'Border the 14 cm and 7 cm radius quarters joined for 7 cm.',
        hints: [
          'Trace each arc.',
          'Subtract two sevens from all four straight edges.',
          'Load three strips and four batons.',
        ],
        success: 'The short wing fits.',
        support: 'Separate the unequal sides.',
      },
      { r1: 14, s1: 90, r2: 7, s2: 90, seam: 7, sliding: 0 },
      { curved: 3, straight: 5 },
      { curved: 3, straight: 4 },
    ),
  ],
  bonus: dockLevel(
    {
      id: 'sugarwing-studio-bonus',
      stage: 8,
      name: 'Café crest',
      story: 'Leave your mark on the menu.',
      task: 'Border a crest with a full 14 cm join or a short 7 cm join.',
      hints: [
        'Each curve takes two strips.',
        'Subtract both copies of the seam from 56.',
        'Use four strips. Full needs four batons, Short needs six.',
      ],
      success: 'Your café has a rounded crest.',
      support: 'Compare the exposed ledges.',
    },
    {
      r1: 14,
      s1: 90,
      r2: 14,
      s2: 90,
      sliding: 1,
      stopA: 'full',
      seamA: 14,
      stopB: 'short',
      seamB: 7,
    },
    { stop: 'full', curved: 4, straight: 8 },
    { stop: 'full', curved: 4, straight: 4 },
  ),
  misconceptions,
  badges: {
    finish: 'Window Artist',
    bounceBack: 'Neat Repair',
    secure: 'Border Designer',
  },
  collectible: 'biscuit wing',
  recap: [
    'A fraction of a turn gives the same fraction of the circumference.',
    'Add both radii to the curved arc for a complete sector perimeter.',
    'Joining two pieces hides the shared seam length twice.',
  ],
  sceneNotes:
    'Overhead pastry cutting board in warm cream and butterscotch with sugar arcs, chocolate batons, Lift apart seam reveal, and rising beetle or moth reveal.',
  controls: (level) => {
    if (level.mode === 'dock' && level.goal.sliding === 1) {
      return [
        level.id === 'sugarwing-studio-bonus' ? stopBonus : stopL8,
        allControls.curved,
        allControls.straight,
      ];
    }
    return controlsFor(level, allControls);
  },
  evaluate,
  describe,
  successLine,
  compareEndings: {
    buttonLabel: 'Slide the wings again',
    prompt:
      'Move the lower wing to the other stop. How many straight batons does the new outline need?',
    reflection:
      'Why did the moth need 28 cm more straight trim when both creatures used the same curved icing?',
    isDifferent: (first, second) => first.stop !== second.stop,
    initialSetup: (first) => ({
      ...first,
      stop: first.stop === 'flush' ? 'offset' : 'flush',
    }),
    describeEnding: (_level, setup) =>
      setup.stop === 'flush'
        ? 'Flush · Sun beetle: 8 curved strips (88 cm) + 0 batons (0 cm). Both 28 cm diameters sit inside the seam.'
        : 'Offset · Glider moth: 8 curved strips (88 cm) + 4 batons (28 cm). Two 14 cm ledges are exposed.',
  },
};
