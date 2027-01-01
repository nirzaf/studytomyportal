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
} from './types';

/** Grade 6 Science (Sri Lanka National Curriculum, Ch. 7): Magnets. */

export type Pole = 'N' | 'S';
export type PartLabel = 'N' | 'S' | 'iron';
export type ProbeResult = 'pull' | 'push';

export const oppositePole = (pole: Pole): Pole => (pole === 'N' ? 'S' : 'N');

export const poleInteraction = (a: Pole, b: Pole): 'push' | 'pull' =>
  a === b ? 'push' : 'pull';

export const MATERIAL_NAMES: Readonly<Record<string, string>> = {
  iron: 'Iron',
  copper: 'Copper',
  aluminium: 'Aluminium',
  wood: 'Wood',
};

export const STATION_NAMES: Readonly<Record<string, string>> = {
  N: 'N end',
  middle: 'Middle',
  S: 'S end',
};

export interface ProbeLogEntry {
  readonly name: string;
  readonly againstN: ProbeResult;
  readonly againstS: ProbeResult;
  readonly trueLabel: PartLabel;
}

export function inspectLog(level: Level): ProbeLogEntry[] {
  const raw = String(level.goal.log ?? '');
  if (!raw) return [];
  return raw.split('|').map((entry) => {
    const [name, againstN, againstS, trueLabel] = entry.split(':');
    return {
      name,
      againstN: againstN as ProbeResult,
      againstS: againstS as ProbeResult,
      trueLabel: trueLabel as PartLabel,
    };
  });
}

export function liftedStuds(level: Level, setup: Setup): number {
  const material = String(setup.material);
  const station = String(setup.station);
  const guard = String(level.goal.guard ?? '');
  if (material !== 'iron' || station === guard) return 0;
  const count =
    station === 'middle'
      ? Number(level.goal.middleLift ?? 2)
      : Number(level.goal.endLift ?? 6);
  return Math.min(Number(level.goal.totalStuds ?? 8), count);
}

const makeControls = (level: Level): Control[] => {
  if (level.mode === 'pickup') {
    return [
      choice('material', 'Blank material', {
        iron: 'Iron',
        copper: 'Copper',
        wood: 'Wood',
      }),
      choice('pos', 'Crane station', {
        N: 'N end',
        middle: 'Middle',
        S: 'S end',
      }),
    ];
  }
  if (level.mode === 'buffer') {
    return [
      choice('left', 'Cart left face', { N: 'N', S: 'S' }),
      choice('right', 'Predicted right face', { N: 'N', S: 'S' }),
      choice('move', 'Predicted cart movement', {
        left: 'Left (towards lamp)',
        right: 'Right (away from lamp)',
      }),
    ];
  }
  if (level.mode === 'sort') {
    const items = {
      A: `A (${level.goal.matA})`,
      B: `B (${level.goal.matB})`,
      C: `C (${level.goal.matC})`,
    };
    return [
      choice('crane', 'Crane load', items),
      choice('hand', 'Hand trolley load', items),
      choice('pos', 'Crane station', STATION_NAMES),
    ];
  }
  if (level.mode === 'shuttle') {
    return [
      choice('left', 'Cart left face', { N: 'N', S: 'S' }),
      choice('run1', 'Run 1 (left buffer)', { push: 'Push', pull: 'Pull' }),
      choice('run2', 'Run 2 (right buffer)', { push: 'Push', pull: 'Pull' }),
    ];
  }
  if (level.mode === 'inspect') {
    const log = inspectLog(level);
    const opts = {
      N: 'N face',
      S: 'S face',
      iron: 'Plain iron',
    };
    return [
      choice('p1', `${log[0]?.name ?? 'Part 1'} label`, opts),
      choice('p2', `${log[1]?.name ?? 'Part 2'} label`, opts),
    ];
  }
  if (level.mode === 'calibrate') {
    return [
      choice('material', 'Stud material', {
        iron: 'Iron',
        aluminium: 'Aluminium',
        wood: 'Wood',
      }),
      choice('station', 'Hatch station', STATION_NAMES),
      range('spare', 'Studs remaining', 0, 8),
    ];
  }
  if (level.mode === 'relay') {
    return [
      choice('aLeft', 'Cart A left face', { N: 'N', S: 'S' }),
      choice('bLeft', 'Cart B left face', { N: 'N', S: 'S' }),
      choice('platform', 'Platform face', { N: 'N', S: 'S' }),
    ];
  }
  // dispatch
  const parts = {
    Mango: 'Mango',
    Rain: 'Rain',
    Star: 'Star',
  };
  return [
    choice('launch', 'Launch gate part', parts),
    choice('stop', 'Stop gate part', parts),
    choice('spare', 'Spare part', parts),
    choice('cart', 'Cart facing pole', { N: 'N', S: 'S' }),
  ];
};

const pickup = levelsFor('f1', 'pickup');
const sort = levelsFor('f1', 'sort');
const calibrate = levelsFor('f1', 'calibrate');
const buffer = levelsFor('f2', 'buffer');
const shuttle = levelsFor('f2', 'shuttle');
const relay = levelsFor('f2', 'relay');
const inspect = levelsFor('f3', 'inspect');
const dispatch = levelsFor('f3', 'dispatch');

export const fireflyFreight: GameDefinition = {
  id: 'firefly-freight',
  title: 'Firefly Freight Yard',
  genre: 'Magnetic yard simulation puzzle',
  setting:
    'A twilight miniature railway freight yard delivering punched-metal flower screens for a botanical lantern arch.',
  role: 'Yard engineer',
  guide: {
    name: 'Lumi',
    description: 'a glowing firefly carrying a striped tool satchel',
  },
  intro: [
    'Each screen makes a different flower. Can we deliver them all with just a magnet?',
    'Predict what will happen. Run the rig. You can always change it.',
  ],
  mission:
    'Sort magnetic freight, predict facing-pole pushes and pulls, and identify hidden magnets to light the lantern arch.',
  testLabel: 'Run the rig',
  skills: [
    {
      id: 'f1',
      label: 'Choose a pickup',
      objective:
        'Sort loads and position a crane magnet using material properties and lifting-station data.',
      mechanic:
        'Pick suitable materials (iron vs copper, aluminium and wood) and unguarded pole ends.',
      evidence:
        'Lifts iron at an open end, routes other metals separately and calculates remaining studs.',
    },
    {
      id: 'f2',
      label: 'Predict motion',
      objective:
        'Turn rigid bar magnets, predict facing-pole actions and plan multi-step push/pull journeys.',
      mechanic:
        'Predict pushes and pulls across single buffers, dual shuttles and three-gap relays.',
      evidence:
        'Every predicted movement agrees with both pole pairs and the requested travel direction.',
    },
    {
      id: 'f3',
      label: 'Infer a hidden pole',
      objective:
        'Read paired N/S probe observations to distinguish permanent magnets from plain iron.',
      mechanic:
        'Label covered cartridges from two probe tests and dispatch them at the right gates.',
      evidence:
        'Uses repulsion from a known pole to prove polarity and assigns each part to the right gate.',
    },
  ],
  levels: [
    pickup(
      {
        id: 'firefly-freight-l1',
        stage: 2,
        name: 'A flower in the crane',
        story: 'The crane is stronger near its ends. One end is having a rest.',
        task: 'Choose a blank the magnet can lift. Line it up with the strongest open part of the bar.',
        hints: [
          'Read the material tags.',
          'Look for iron and an end.',
          'Move the iron daisy to N.',
        ],
        success: 'Iron rose at the open pole!',
        support:
          'Side view highlights the guarded S end in hazard stripes and circles the open N pole.',
      },
      { guard: 'S', flower: 'daisy' },
      { material: 'copper', pos: 'middle' },
      { material: 'iron', pos: 'N' },
    ),
    buffer(
      {
        id: 'firefly-freight-l2',
        stage: 3,
        name: 'Leave the siding',
        story: 'Slide the cart away from my lamp. I’m standing on the left.',
        task: 'Set the face next to my N. Predict the far face and the way the cart will go. Send it right.',
        hints: [
          'Start at the small gap.',
          'To move away, face like poles together.',
          'Put N on the left and predict S on the right. Point right.',
        ],
        success: 'The two north poles push apart.',
        support:
          'Matching N triangles show diverging push arrows across the gap.',
      },
      { fixed: 'N', targetMove: 'right', flower: 'fern' },
      { left: 'S', right: 'S', move: 'left' },
      { left: 'N', right: 'S', move: 'right' },
    ),
    sort(
      {
        id: 'firefly-freight-l3',
        stage: 4,
        name: 'Two routes for three screens',
        story:
          'One metal screen has to travel by hand. Save the wood for tomorrow.',
        task: 'Lift one screen. Send the other metal screen by hand. Leave the wood here.',
        hints: [
          'Find the two metals.',
          'Send the metal that stays down by hand.',
          'Lift B at S and wheel A away.',
        ],
        success: 'Both are metals. Only our iron screen lifted.',
        support:
          'Compare all three labels beside two columns: magnet lift vs hand trolley.',
      },
      {
        matA: 'copper',
        matB: 'iron',
        matC: 'wood',
        guard: 'N',
        needCrane: 'B',
        needHand: 'A',
        needPos: 'S',
        flower: 'lotus',
      },
      { crane: 'A', hand: 'C', pos: 'middle' },
      { crane: 'B', hand: 'A', pos: 'S' },
    ),
    shuttle(
      {
        id: 'firefly-freight-l4',
        stage: 4,
        name: 'A push and a pull',
        story: 'Can the rear buffer push us the same way the front one pulls?',
        task: 'Send the cart right on both runs. Keep the cart the same way round. Predict a push or a pull for each run.',
        hints: [
          'Cover one end of the track.',
          'Make the left buffer push.',
          'Put cart N on the left. The first buffer pushes and the second pulls.',
        ],
        success: 'Same direction, different causes.',
        support: 'Two stacked run diagrams isolate one active buffer per run.',
      },
      { leftBuf: 'N', rightBuf: 'N', targetDir: 'right', flower: 'jasmine' },
      { left: 'S', run1: 'pull', run2: 'pull' },
      { left: 'N', run1: 'push', run2: 'pull' },
    ),
    inspect(
      {
        id: 'firefly-freight-l5',
        stage: 5,
        name: 'The lost labels',
        story:
          'Both parts pulled my N probe. Watch what happens when I turn my probe.',
        task: 'Label both parts. Use both tests on each part.',
        hints: [
          'Look for a push.',
          'Trace upwards from Kite’s push.',
          'Mark Reed iron and Kite S.',
        ],
        success: 'Kite pushed the S probe. That gives its face away.',
        support:
          'Two stop-motion probe diagrams highlight each final push or pull arrow.',
      },
      {
        log: 'Reed:pull:pull:iron|Kite:pull:push:S',
        flower: 'lily',
      },
      { p1: 'N', p2: 'iron' },
      { p1: 'iron', p2: 'S' },
    ),
    calibrate(
      {
        id: 'firefly-freight-l6',
        stage: 5,
        name: 'The heavy pattern',
        story:
          'We get one lift through the hatch. Leave the spares for the next shift.',
        task: 'Move six studs in one lift. Set the spare counter.',
        hints: [
          'Read the chart heading.',
          'The hatch lines up with S.',
          'Use iron at S. Leave two.',
        ],
        success: 'Six crossed. Eight less six leaves two.',
        support:
          'Bracket the eight studs into a group of six lifted and two remaining.',
      },
      {
        guard: 'N',
        hatch: 'S',
        totalStuds: 8,
        endLift: 6,
        middleLift: 2,
        needSpare: 2,
        flower: 'orchid',
      },
      { material: 'aluminium', station: 'N', spare: 6 },
      { material: 'iron', station: 'S', spare: 2 },
    ),
    relay(
      {
        id: 'firefly-freight-l7',
        stage: 6,
        name: 'Three switches, one train',
        story:
          'Start A with a push, join the two carts, then pull B into the station.',
        task: 'Set all three faces before the first shutter opens. Make push, pull, pull in that order.',
        hints: [
          'Begin at the starter and work to the right.',
          'A needs S on the left, so N faces B.',
          'Set S on both left ends and on the platform.',
        ],
        success: 'You planned three meetings by checking six ends.',
        support:
          'Separate the three gaps into labelled strips showing both opposite ends of each cart.',
      },
      {
        starter: 'S',
        g1: 'push',
        g2: 'pull',
        g3: 'pull',
        flower: 'waterlily',
      },
      { aLeft: 'N', bLeft: 'N', platform: 'S' },
      { aLeft: 'S', bLeft: 'S', platform: 'S' },
    ),
    dispatch(
      {
        id: 'firefly-freight-l8',
        stage: 7,
        name: 'The dark arch',
        story:
          'The cart turns around before the second gate so the same pole faces each gate. Only a magnet may operate either gate.',
        task: 'Find the S face to push the cart away at launch. Find the N face to pull it into the station. Set plain iron aside. Choose the cart pole that meets both gates.',
        hints: [
          'Circle each push on the log.',
          'The S probe was pushed by Mango. The N probe was pushed by Star.',
          'Launch with Mango, stop with Star, keep Rain spare and use S.',
        ],
        success:
          'You proved which parts were magnets. You even knew which end would push.',
        support:
          'Pin the N and S probe column headings directly above each part’s stop-motion test.',
      },
      {
        log: 'Mango:pull:push:S|Rain:pull:pull:iron|Star:push:pull:N',
        needLaunch: 'Mango',
        needStop: 'Star',
        needSpare: 'Rain',
        needCart: 'S',
        flower: 'hibiscus',
      },
      { launch: 'Rain', stop: 'Mango', spare: 'Star', cart: 'N' },
      { launch: 'Mango', stop: 'Star', spare: 'Rain', cart: 'S' },
    ),
  ],
  reviews: [
    sort(
      {
        id: 'firefly-freight-r1',
        stage: 4,
        name: 'Silver leaves',
        story: 'The guard has moved again.',
        task: 'Lift the magnetic leaf, roll the other metal and leave the wood.',
        hints: ['Read the three tags.', 'Use the open end.', 'Choose C, B, N.'],
        success: 'One leaf by hand, one by magnet.',
        support:
          'Place wood, aluminium and iron beside the lift and hand tracks.',
      },
      {
        matA: 'wood',
        matB: 'aluminium',
        matC: 'iron',
        guard: 'S',
        needCrane: 'C',
        needHand: 'B',
        needPos: 'N',
        flower: 'leaf',
      },
      { crane: 'B', hand: 'A', pos: 'middle' },
      { crane: 'C', hand: 'B', pos: 'N' },
    ),
    shuttle(
      {
        id: 'firefly-freight-r2',
        stage: 4,
        name: 'Return rail',
        story: 'Bring it back to the left.',
        task: 'Aim both runs left.',
        hints: [
          'Check the left gap.',
          'Attract the cart towards the left.',
          'Left face N. The first pulls and the second pushes.',
        ],
        success: 'One pull and one push brought it home.',
        support: 'Isolate each S buffer in its own stacked run diagram.',
      },
      { leftBuf: 'S', rightBuf: 'S', targetDir: 'left', flower: 'reed' },
      { left: 'S', run1: 'push', run2: 'pull' },
      { left: 'N', run1: 'pull', run2: 'push' },
    ),
    inspect(
      {
        id: 'firefly-freight-r3',
        stage: 4,
        name: 'A matched pair',
        story: 'These parts arrived in a double box.',
        task: 'Label both faces even if they look alike.',
        hints: [
          'Find both pushes.',
          'Pearl pushed N.',
          'Label Pearl N and Finch S.',
        ],
        success: 'Two magnets, opposite faces.',
        support: 'Highlight the push arrow in each part’s probe column.',
      },
      {
        log: 'Pearl:push:pull:N|Finch:pull:push:S',
        flower: 'feather',
      },
      { p1: 'iron', p2: 'N' },
      { p1: 'N', p2: 'S' },
    ),
  ],
  bonus: relay(
    {
      id: 'firefly-freight-bonus',
      stage: 8,
      name: 'Festival loop',
      story: 'Let’s uncouple at the flower market.',
      task: 'With an N starter, make pull, push, pull.',
      hints: [
        'Begin with unlike poles.',
        'A’s right N must push B.',
        'Set S, N, N.',
      ],
      success: 'You can plan a new route from the same three rules.',
      support:
        'Unfold the three gaps into strips so each cart’s opposite pole stays visible.',
    },
    {
      starter: 'N',
      g1: 'pull',
      g2: 'push',
      g3: 'pull',
      flower: 'butterfly',
    },
    { aLeft: 'N', bLeft: 'S', platform: 'N' },
    { aLeft: 'S', bLeft: 'N', platform: 'N' },
  ),
  misconceptions: {
    'no-lift': 'This blank stayed put. Try a different material.',
    'wood-crane': 'Wood stayed on the bench. Which metal lifted earlier?',
    'copper-crane': 'Copper is a metal, but this crane can’t pick it up.',
    'alum-crane': 'This aluminium leaf stayed down.',
    'guard-s': 'The guard blocks S. The other pole can lift iron too.',
    'guard-n': 'The guard blocks N. Use the open pole end.',
    'middle-weak': 'The middle couldn’t lift this load across the gap.',
    'dup-route': 'One screen can’t go down two tracks.',
    'hand-wood': 'The wooden pattern stays in the rack.',
    'same-poles': 'This bar has one of each pole.',
    'wrong-face': 'Read the letters on the two ends that face each other.',
    'buffer-pull':
      'You predicted the pull. Now turn the bar to leave the lamp.',
    'shuttle-same-pred':
      'An object can move towards one buffer and away from the other. Which one pushes?',
    'shuttle-wrong-way':
      'Both traces agree. Turn the cart to reach the target platform.',
    'shuttle-pred':
      'Read the letters on the two facing ends to decide push or pull.',
    'inspect-pull-only':
      'A pull alone doesn’t prove it’s a magnet. Where is the push?',
    'inspect-push-heading':
      'Read the heading over the push. Which pole was being tested?',
    'inspect-iron': 'This part pushed a probe. Could plain iron do that here?',
    'cal-material': 'The count chart was measured with iron.',
    'cal-hatch': 'Both ends managed six. Check which fits through this hatch.',
    'cal-spare': 'Count the solid studs still left in the tray.',
    'relay-g1-pull': 'The starter pulled A back. Give it a matching face.',
    'relay-g1-push': 'The starter pushed. Show N its opposite.',
    'relay-g2-pull':
      'The carts moved apart. Look at A’s far end before turning B.',
    'relay-g2-push':
      'The carts joined. Match their facing ends to separate them.',
    'relay-g3': 'The platform pushed B away. Which end of B is nearest it?',
    'dispatch-dup': 'One part has two jobs. Check the empty hook.',
    'dispatch-launch': 'Find the part that pushed the S probe.',
    'dispatch-stop':
      'An iron part could also pull. Which part proved it had a north pole?',
    'dispatch-cart': 'The first gate has S facing you. Start with a push.',
  },
  badges: {
    finish: 'Lantern Keeper',
    bounceBack: 'Careful Engineer',
    secure: 'Magnetic Detective',
  },
  collectible: 'lantern screen',
  recap: [
    'Check the material and use an unguarded pole end of a bar magnet.',
    'Like poles push apart (repel) and unlike poles pull together (attract).',
    'A push (repulsion) from a known pole proves a hidden pole.',
  ],
  sceneNotes:
    'A blue-dusk botanical railway yard lit by firefly bokeh, featuring a riveted steel gantry crane, hazard-striped safety guard, bar magnets marked with N triangles and S double lines, cart motion arrows, probe inspection bench, blooming flower arch, and a matching 3D diorama.',
  controls: (level) => makeControls(level),
  evaluate(level, setup) {
    if (level.mode === 'pickup') {
      const mat = String(setup.material);
      const pos = String(setup.pos);
      if (mat !== 'iron') return no('no-lift');
      if (pos === 'S') return no('guard-s');
      if (pos === 'middle') return no('middle-weak');
      return yes;
    }
    if (level.mode === 'buffer') {
      const left = String(setup.left) as Pole;
      const right = String(setup.right) as Pole;
      const move = String(setup.move);
      const fixed = String(level.goal.fixed) as Pole;
      if (right === left) return no('same-poles');
      const actualMove =
        poleInteraction(fixed, left) === 'push' ? 'right' : 'left';
      if (move !== actualMove) return no('wrong-face');
      if (move !== String(level.goal.targetMove)) return no('buffer-pull');
      return yes;
    }
    if (level.mode === 'sort') {
      const crane = String(setup.crane);
      const hand = String(setup.hand);
      const pos = String(setup.pos);
      if (crane === hand) return no('dup-route');
      const matMap: Record<string, string> = {
        A: String(level.goal.matA),
        B: String(level.goal.matB),
        C: String(level.goal.matC),
      };
      const craneMat = matMap[crane];
      const handMat = matMap[hand];
      if (craneMat === 'copper') return no('copper-crane');
      if (craneMat === 'aluminium') return no('alum-crane');
      if (craneMat === 'wood') return no('wood-crane');
      if (handMat === 'wood') return no('hand-wood');
      if (pos === String(level.goal.guard)) {
        return pos === 'N' ? no('guard-n') : no('guard-s');
      }
      if (pos === 'middle') return no('middle-weak');
      return yes;
    }
    if (level.mode === 'shuttle') {
      const left = String(setup.left) as Pole;
      const run1 = String(setup.run1);
      const run2 = String(setup.run2);
      const leftBuf = String(level.goal.leftBuf) as Pole;
      const rightBuf = String(level.goal.rightBuf) as Pole;
      const actual1 = poleInteraction(leftBuf, left);
      const actual2 = poleInteraction(oppositePole(left), rightBuf);
      if (run1 === run2) return no('shuttle-same-pred');
      if (run1 !== actual1 || run2 !== actual2) return no('shuttle-pred');
      const dir = actual1 === 'push' ? 'right' : 'left';
      const secondDir = actual2 === 'push' ? 'left' : 'right';
      if (dir !== level.goal.targetDir || secondDir !== level.goal.targetDir)
        return no('shuttle-wrong-way');
      return yes;
    }
    if (level.mode === 'inspect') {
      const log = inspectLog(level);
      const checks = [
        [String(setup.p1), log[0]],
        [String(setup.p2), log[1]],
      ] as const;
      for (const [chosen, entry] of checks) {
        if (chosen === entry.trueLabel) continue;
        if (entry.trueLabel === 'iron') return no('inspect-pull-only');
        if (chosen === 'iron') return no('inspect-iron');
        return no('inspect-push-heading');
      }
      return yes;
    }
    if (level.mode === 'calibrate') {
      const mat = String(setup.material);
      const station = String(setup.station);
      const spare = Number(setup.spare);
      if (mat !== 'iron') return no('cal-material');
      if (station !== String(level.goal.hatch)) return no('cal-hatch');
      if (spare !== Number(level.goal.totalStuds) - liftedStuds(level, setup))
        return no('cal-spare');
      return yes;
    }
    if (level.mode === 'relay') {
      const aLeft = String(setup.aLeft) as Pole;
      const bLeft = String(setup.bLeft) as Pole;
      const platform = String(setup.platform) as Pole;
      const starter = String(level.goal.starter) as Pole;
      const r1 = poleInteraction(starter, aLeft);
      if (r1 !== String(level.goal.g1)) {
        return r1 === 'pull' ? no('relay-g1-pull') : no('relay-g1-push');
      }
      const r2 = poleInteraction(oppositePole(aLeft), bLeft);
      if (r2 !== String(level.goal.g2)) {
        return r2 === 'push' ? no('relay-g2-pull') : no('relay-g2-push');
      }
      const r3 = poleInteraction(oppositePole(bLeft), platform);
      if (r3 !== String(level.goal.g3)) return no('relay-g3');
      return yes;
    }
    // dispatch
    const launch = String(setup.launch);
    const stop = String(setup.stop);
    const spare = String(setup.spare);
    const cart = String(setup.cart);
    if (new Set([launch, stop, spare]).size < 3) return no('dispatch-dup');
    if (launch !== String(level.goal.needLaunch)) return no('dispatch-launch');
    if (stop !== String(level.goal.needStop)) return no('dispatch-stop');
    if (cart !== String(level.goal.needCart)) return no('dispatch-cart');
    return yes;
  },
  describe(level, setup) {
    if (level.mode === 'pickup') {
      return `Crane above iron, copper and wood blanks. S end is guarded. Selected ${MATERIAL_NAMES[String(setup.material)]} at ${STATION_NAMES[String(setup.pos)]}.`;
    }
    if (level.mode === 'buffer') {
      return `Fixed ${level.goal.fixed} pole faces cart left ${setup.left}. Predicted far face ${setup.right}, predicted move ${setup.move}.`;
    }
    if (level.mode === 'sort') {
      return `Screens A (${level.goal.matA}), B (${level.goal.matB}), C (${level.goal.matC}); ${level.goal.guard} end guarded. Crane carries ${setup.crane} at ${STATION_NAMES[String(setup.pos)]}; trolley carries ${setup.hand}.`;
    }
    if (level.mode === 'shuttle') {
      return `Buffers: left ${level.goal.leftBuf}, right ${level.goal.rightBuf}. Cart left face ${setup.left}. Predictions: run 1 ${setup.run1}, run 2 ${setup.run2}.`;
    }
    if (level.mode === 'inspect') {
      const log = inspectLog(level);
      return `${log[0].name} (N probe: ${log[0].againstN}, S probe: ${log[0].againstS}) labelled ${setup.p1}; ${log[1].name} (N probe: ${log[1].againstN}, S probe: ${log[1].againstS}) labelled ${setup.p2}.`;
    }
    if (level.mode === 'calibrate') {
      const carried = liftedStuds(level, setup);
      return `Hatch at ${level.goal.hatch} end. Selected ${setup.material} at ${STATION_NAMES[String(setup.station)]}, spare counter ${setup.spare} (${carried} studs carried on lift).`;
    }
    if (level.mode === 'relay') {
      return `Starter ${level.goal.starter}, Cart A left ${setup.aLeft}, Cart B left ${setup.bLeft}, platform ${setup.platform}. Goal: ${level.goal.g1}, ${level.goal.g2}, ${level.goal.g3}.`;
    }
    const records = inspectLog(level)
      .map((e) => `${e.name}, N probe ${e.againstN}, S probe ${e.againstS}`)
      .join('. ');
    return `${records}. Launch: ${setup.launch}, stop: ${setup.stop}, spare: ${setup.spare}, cart pole: ${setup.cart}.`;
  },
};
