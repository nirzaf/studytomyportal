import { controlsFor, firstDifference, levelsFor } from './level';
import {
  choice,
  no,
  range,
  yes,
  type GameDefinition,
  type Setup,
} from './types';

const UNITS = { kg: 'kilograms (kg)', N: 'newtons (N)' };
export const HULLS: Readonly<Record<string, { name: string; drag: number }>> = {
  flat: { name: 'Flat front', drag: 4 },
  round: { name: 'Rounded front', drag: 2 },
  point: { name: 'Pointed front', drag: 1 },
};
const hullNames = Object.fromEntries(
  Object.entries(HULLS).map(([id, { name }]) => [id, name]),
);

/** Fall time in tenths of a second, for a one-metre drop in this model. */
export function fallTime(setup: Setup): number {
  if (setup.canopy === 'folded') return 5;
  return 3 + (Number(setup.area) / 10) * 9;
}
export const boatSpeed = (setup: Setup) =>
  Number(setup.power) / HULLS[setup.hull].drag;
const seconds = (tenths: number) => (tenths / 10).toFixed(1);

const drop = levelsFor('drag', 'drop');
const hull = levelsFor('drag', 'hull');
const trials = levelsFor('drag', 'trials');
const scale = levelsFor('gravity', 'scale');
const moon = levelsFor('gravity', 'moon');
const balance = levelsFor('balance', 'balance');
const sink = levelsFor('balance', 'sink');

export const skySeaRescue: GameDefinition = {
  id: 'sky-sea-rescue',
  title: 'Sky and Sea Rescue',
  genre: 'Physics simulation',
  setting:
    'A small rescue station on a cliff, with a drop tower, a harbour and a store room.',
  role: 'Rescue engineer',
  guide: { name: 'Pelly', description: 'a pelican in a bright rescue vest' },
  intro: [
    'Pelly here, from Sky and Sea Rescue! We drop supplies from the air and tow boats from the sea.',
    'Forces are at work in every mission: gravity, drag and upthrust.',
    'Learn to use them, and every parcel will arrive safe and sound.',
  ],
  mission: 'Use forces to deliver supplies safely by sky and sea.',
  testLabel: 'Launch',
  skills: [
    {
      id: 'gravity',
      label: 'Tell mass from weight',
      objective:
        'Distinguish mass (kg or g) from weight (N) caused by gravity and measured with a newton-meter.',
      mechanic: 'Load a newton-meter and label the readings.',
      evidence: 'Uses kilograms for mass and newtons for weight.',
    },
    {
      id: 'drag',
      label: 'Control drag',
      objective: 'Explain air resistance, water resistance and streamlining.',
      mechanic: 'Design parachutes and boats, then time them.',
      evidence: 'Makes drag larger or smaller to suit the mission.',
    },
    {
      id: 'balance',
      label: 'Balance forces',
      objective:
        'Represent balanced and unbalanced forces with labelled arrows, including upthrust.',
      mechanic: 'Set the size of force arrows and predict the motion.',
      evidence: 'Equal arrows for objects at rest, unequal arrows for sinking.',
    },
  ],
  levels: [
    drop(
      {
        id: 'sr-tutorial',
        stage: 2,
        name: 'The egg drop',
        story:
          'We’re dropping a box of eggs! It must fall slowly, so it needs at least 4.5 seconds in the air.',
        task: 'Design a parachute that takes 4.5 seconds or longer to fall.',
        hints: [
          'A folded parachute cannot catch much air.',
          'A wider parachute pushes against more air.',
          'Open it, and make it as large as you can.',
        ],
        success:
          'A soft landing! The wide, open parachute had lots of air resistance.',
        support:
          'Hold an open umbrella on a windy day. Now imagine it closed. Which one catches more air?',
      },
      { min: 45, max: 99 },
      { area: 10, canopy: 'folded' },
      { area: 50, canopy: 'open' },
    ),
    balance(
      {
        id: 'sr-guided',
        stage: 3,
        name: 'The book on the desk',
        story:
          'This logbook isn’t moving. Does that mean there are no forces? Let’s draw them.',
        task: 'The book’s weight is 6 N. Set the upward support force so the book stays still.',
        hints: [
          'Gravity pulls the book down all the time.',
          'The desk pushes up. If it did not, the book would fall.',
          'For balanced forces, both arrows are the same length.',
        ],
        success: 'Balanced! 6 N down and 6 N up, so the book stays still.',
        support:
          'Think of a tug of war with equal teams. Both sides pull hard, but the rope stays still.',
      },
      { down: 6, object: 'book' },
      { up: 0 },
      { up: 6 },
    ),
    scale(
      {
        id: 'sr-scale-1',
        stage: 4,
        name: 'Loading the hook',
        story:
          'On Earth, each kilogram weighs about 10 newtons. This hook must carry a crate that weighs 50 newtons.',
        task: 'Choose the crate’s mass, and the unit the newton-meter shows for weight.',
        hints: [
          'Gravity pulls on every kilogram with about 10 newtons.',
          'How many tens make 50?',
          'Weight is a force, so its unit is the newton.',
        ],
        success:
          'Just right. The crate’s mass is 5 kg, and its weight is about 50 N.',
        support:
          'Mass is how much stuff there is. Weight is how hard gravity pulls on it.',
      },
      { weight: 50 },
      { mass: 1, unit: 'kg' },
      { mass: 5, unit: 'N' },
    ),
    hull(
      {
        id: 'sr-hull',
        stage: 4,
        name: 'The speedy lifeboat',
        story: 'Someone needs help, fast! Our motor has four power settings.',
        task: 'Design the boat so it reaches speed 4 on the dial.',
        hints: [
          'Water pushes back against the front of the boat.',
          'Which shape slips through water most easily?',
          'Use a pointed front and full power.',
        ],
        success: 'Whoosh! The streamlined shape cut the water resistance.',
        support:
          'Push a flat hand through bath water, then a pointed one. Which is harder to push?',
      },
      { speed: 4, limit: 4 },
      { hull: 'flat', power: 2 },
      { hull: 'point', power: 4 },
    ),
    balance(
      {
        id: 'sr-float',
        stage: 4,
        name: 'The floating raft',
        story:
          'This supply raft weighs 9 newtons. It’s floating nicely, so what is the water doing?',
        task: 'Set the upthrust so the raft floats without rising or sinking.',
        hints: [
          'Upthrust is the upward push of the water.',
          'The raft is not moving up or down, so the forces must be balanced.',
          'Match the upward arrow to the 9 N downward arrow.',
        ],
        success:
          'Steady as she goes! Upthrust balances the weight, so the raft floats.',
        support:
          'Push a ball under the water in a bath. Can you feel the water pushing back?',
      },
      { down: 9, object: 'raft' },
      { up: 3 },
      { up: 9 },
    ),
    moon(
      {
        id: 'sr-moon',
        stage: 5,
        name: 'A crate on the Moon',
        story:
          'We’ve had a call from the Moon! Gravity is weaker there. What happens to our 6 kg crate?',
        task: 'Choose what happens to the crate’s mass and weight on the Moon, and the unit for its mass.',
        hints: [
          'Did anyone take anything out of the crate?',
          'Weight is the pull of gravity, and the pull is weaker there.',
          'Mass is measured in kilograms.',
        ],
        success:
          'Moon mission ready! The mass is still 6 kg, but the weight is smaller.',
        support:
          'Astronauts can jump high on the Moon, but their bodies have not shrunk.',
      },
      { mass: 6 },
      { massThere: 'less', weightThere: 'same', unit: 'N' },
      { massThere: 'same', weightThere: 'less', unit: 'kg' },
    ),
    trials(
      {
        id: 'sr-trials',
        stage: 6,
        name: 'The odd result',
        story:
          'I timed a parachute three times and got 2.1 seconds, 2.0 seconds and 0.6 seconds. Hmm.',
        task: 'Choose the reading that does not fit, and the best thing to do about it.',
        hints: [
          'Two of the readings are close together.',
          'Could the parachute really fall that much faster just once?',
          'Something went wrong with one drop, so check it and test again.',
        ],
        success:
          'Good science! 0.6 seconds doesn’t fit, so we repeat the test.',
        support:
          'If two friends say “about two” and one says “half”, whose answer would you check?',
      },
      {},
      { odd: 'a', next: 'average' },
      { odd: 'c', next: 'repeat' },
    ),
    sink(
      {
        id: 'sr-final',
        stage: 7,
        name: 'The sinking anchor',
        story:
          'Last job! This anchor weighs 8 newtons, but the water can only push up with 5 newtons.',
        task: 'Set both force arrows, and predict what the anchor will do when we let it go.',
        hints: [
          'The downward arrow shows the anchor’s weight.',
          'The upward arrow shows the upthrust.',
          'Which arrow is longer? The anchor moves that way.',
        ],
        success:
          'Anchored! The weight is greater than the upthrust, so it sinks. Mission complete!',
        support:
          'It’s a tug of war with 8 on one side and 5 on the other. Which team wins?',
      },
      { down: 8, up: 5 },
      { down: 2, up: 2, motion: 'floats' },
      { down: 8, up: 5, motion: 'sinks' },
    ),
  ],
  reviews: [
    scale(
      {
        id: 'sr-gravity-review',
        stage: 4,
        name: 'One more crate',
        story:
          'The next crate must weigh 30 newtons. Each kilogram weighs about 10 newtons on Earth.',
        task: 'Choose the crate’s mass, and the unit the newton-meter shows for weight.',
        hints: [
          'How many tens make 30?',
          'Is weight a force?',
          'Choose 3 kg, and newtons for the weight.',
        ],
        success: 'Correct. A mass of 3 kg has a weight of about 30 N on Earth.',
        support: 'Count up in tens, adding one kilogram each time.',
      },
      { weight: 30 },
      { mass: 7, unit: 'kg' },
      { mass: 3, unit: 'N' },
    ),
    drop(
      {
        id: 'sr-drag-review',
        stage: 4,
        name: 'The quick delivery',
        story:
          'It’s windy, so this parcel mustn’t drift for long. It has to land in 2 to 2.5 seconds.',
        task: 'Design a parachute that falls in 2.0 to 2.5 seconds.',
        hints: [
          'A smaller parachute catches less air, so it falls faster.',
          'A folded one falls much too fast.',
          'Keep it open, and try 20 cm².',
        ],
        success: 'Bullseye! You used just enough air resistance.',
        support:
          'Think of a tap. You can have a little, a lot or something in between.',
      },
      { min: 20, max: 25 },
      { area: 50, canopy: 'folded' },
      { area: 20, canopy: 'open' },
    ),
    balance(
      {
        id: 'sr-balance-review',
        stage: 4,
        name: 'The steady lamp',
        story: 'This rescue lamp weighs 4 newtons and stands on a shelf.',
        task: 'Set the upward support force so the lamp stays still.',
        hints: [
          'The shelf pushes up on the lamp.',
          'Balanced forces are equal.',
          'Match the 4 N weight.',
        ],
        success: 'Still and steady: 4 N down and 4 N up.',
        support: 'Hold a book on your open hand. Feel your hand pushing up?',
      },
      { down: 4, object: 'lamp' },
      { up: 10 },
      { up: 4 },
    ),
  ],
  bonus: hull(
    {
      id: 'sr-bonus',
      stage: 8,
      name: 'The quiet approach',
      story:
        'There are seals about, so we must go slowly and quietly. Use as little power as we can.',
      task: 'Reach speed 1 on the dial, using only power setting 1.',
      hints: [
        'With low power, you need very little water resistance.',
        'A flat front wastes a lot of the push.',
        'Try the pointed front at power 1.',
      ],
      success:
        'Not a splash! A streamlined boat needs less power for the same speed.',
      support:
        'Fish swim all day with small flicks. Look at the shape of a fish.',
    },
    { speed: 1, limit: 1 },
    { hull: 'flat', power: 4 },
    { hull: 'point', power: 1 },
  ),
  misconceptions: {
    folded:
      'It dropped like a stone. A folded parachute pushes against very little air, so there is little air resistance.',
    'too-fast':
      'It landed too soon. Air resistance slows a fall. How could the parachute push against more air?',
    'too-slow':
      'It drifted for too long. Would a smaller parachute have more air resistance, or less?',
    blunt:
      'Water resistance held the boat back. Which front shape lets water slip past more easily?',
    'low-power':
      'That is the best shape. Now check the power setting for this speed.',
    'too-much-power':
      'The boat uses more power than this mission allows. Which shape needs less push?',
    'no-support':
      'With no upward force, gravity would pull it down. Something must be pushing up to keep it still.',
    'up-small':
      'The downward arrow is longer, so it would move down. How can you balance the arrows?',
    'up-large':
      'The upward arrow is longer, so it would move up. How can you balance the arrows?',
    'weight-unit':
      'Weight is a force, so it is measured in newtons (N). Kilograms measure mass.',
    'mass-value':
      'The newton-meter shows a different weight. Each kilogram on Earth weighs about 10 N.',
    'mass-changed':
      'The crate still holds just as much. Mass does not change when you travel.',
    'weight-same':
      'Weight depends on gravity, and the Moon’s gravity is weaker.',
    'mass-unit': 'Newtons measure force. What unit do we use for mass?',
    'fits-pattern':
      'That reading is close to another one, so it fits the pattern. Which reading is far away from the others?',
    'keep-odd':
      'If we use a reading that went wrong, our answer will be wrong too. What could we do instead?',
    'arrow-down':
      'Check the downward arrow. It should show the anchor’s weight.',
    'arrow-up':
      'Check the upward arrow. It should show the most the water can push.',
    motion:
      'Your arrows are right. Now compare their lengths. Which way will the anchor move?',
  },
  badges: {
    finish: 'Rescue Engineer',
    bounceBack: 'Second-launch Star',
    secure: 'Forces Expert',
  },
  collectible: 'rescue ring',
  recap: [
    'Mass is measured in kilograms. Weight is the pull of gravity, and it is measured in newtons.',
    'Wide parachutes have more air resistance. Streamlined boats have less water resistance.',
    'Balanced forces are equal and opposite. If the weight is greater than the upthrust, an object sinks.',
  ],
  sceneNotes:
    'Force arrows are drawn to scale, so their lengths can be compared. Parachutes, boats and crates move as the model says when a test is run.',
  controls: (level) =>
    controlsFor(level, {
      area: range('area', 'Parachute area', 10, 50, 10, ' cm²'),
      canopy: choice('canopy', 'Parachute', { folded: 'Folded', open: 'Open' }),
      up: range(
        'up',
        level.mode === 'sink' || level.goal.object === 'raft'
          ? 'Upthrust'
          : 'Support force',
        0,
        10,
        1,
        ' N',
      ),
      down: range('down', 'Weight', 0, 10, 1, ' N'),
      motion: choice('motion', 'When we let go, the anchor', {
        floats: 'Floats',
        sinks: 'Sinks',
        rises: 'Rises out of the water',
      }),
      mass: range('mass', 'Mass of the crate', 1, 8, 1, ' kg'),
      unit: choice(
        'unit',
        level.mode === 'moon' ? 'Unit for mass' : 'Unit for weight',
        UNITS,
      ),
      hull: choice('hull', 'Front of the boat', hullNames),
      power: range('power', 'Power', 1, 4),
      massThere: choice('massThere', 'Mass on the Moon', {
        less: 'Less than on Earth',
        same: 'The same as on Earth',
      }),
      weightThere: choice('weightThere', 'Weight on the Moon', {
        less: 'Less than on Earth',
        same: 'The same as on Earth',
      }),
      odd: choice('odd', 'Reading that does not fit', {
        a: '2.1 seconds',
        b: '2.0 seconds',
        c: '0.6 seconds',
      }),
      next: choice('next', 'What to do', {
        average: 'Mix it in with the others',
        biggest: 'Use only the biggest reading',
        repeat: 'Leave it out and test again',
      }),
    }),
  evaluate: (level, setup) => {
    switch (level.mode) {
      case 'drop': {
        if (setup.canopy === 'folded') return no('folded');
        const time = fallTime(setup);
        if (time < Number(level.goal.min)) return no('too-fast');
        return time > Number(level.goal.max) ? no('too-slow') : yes;
      }
      case 'hull':
        if (Number(setup.power) > Number(level.goal.limit))
          return no('too-much-power');
        if (boatSpeed(setup) === level.goal.speed) return yes;
        return no(setup.hull === 'point' ? 'low-power' : 'blunt');
      case 'balance': {
        const up = Number(setup.up);
        if (up === level.goal.down) return yes;
        if (up === 0) return no('no-support');
        return no(up < Number(level.goal.down) ? 'up-small' : 'up-large');
      }
      case 'scale':
        return firstDifference(setup, level.solution, {
          mass: 'mass-value',
          unit: 'weight-unit',
        });
      case 'moon':
        return firstDifference(setup, level.solution, {
          massThere: 'mass-changed',
          weightThere: 'weight-same',
          unit: 'mass-unit',
        });
      case 'trials':
        return firstDifference(setup, level.solution, {
          odd: 'fits-pattern',
          next: 'keep-odd',
        });
      default:
        return firstDifference(setup, level.solution, {
          down: 'arrow-down',
          up: 'arrow-up',
          motion: 'motion',
        });
    }
  },
  describe: (level, setup) => {
    switch (level.mode) {
      case 'drop':
        return `${setup.canopy === 'open' ? 'An' : 'A'} ${setup.canopy} parachute of ${setup.area} cm² on a drop tower. Target: ${Number(level.goal.max) > 90 ? `${seconds(Number(level.goal.min))} seconds or longer` : `${seconds(Number(level.goal.min))} to ${seconds(Number(level.goal.max))} seconds`}.`;
      case 'hull':
        return `A boat with a ${hullNames[setup.hull].toLowerCase()} at power ${setup.power}. Target speed: ${level.goal.speed}.`;
      case 'balance':
        return `The ${level.goal.object}’s weight is ${level.goal.down} N, pulling down. The force pushing up is set to ${setup.up} N.`;
      case 'scale':
        return `A ${setup.mass} kg crate hangs on a newton-meter. The target weight is ${level.goal.weight} N.`;
      case 'moon':
        return `The crate on Earth and on the Moon. On the Moon, you chose: mass ${setup.massThere === 'same' ? 'the same' : 'less'}, weight ${setup.weightThere === 'same' ? 'the same' : 'less'}.`;
      case 'trials':
        return `Three readings on a chart: 2.1, 2.0 and 0.6 seconds. You have picked ${{ a: '2.1', b: '2.0', c: '0.6' }[String(setup.odd)]} seconds.`;
      default:
        return `An anchor under water. Your arrows: ${setup.down} N down and ${setup.up} N up.`;
    }
  },
};
