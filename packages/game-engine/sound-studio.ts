import { controlsFor, firstDifference, levelsFor } from './level';
import {
  choice,
  no,
  range,
  yes,
  type GameDefinition,
  type Setup,
} from './types';

const PLUCK: Readonly<Record<string, string>> = {
  gentle: 'Gently',
  medium: 'Medium',
  hard: 'Hard',
};
const TIGHT: Readonly<Record<string, string>> = {
  loose: 'Loose',
  tight: 'Tight',
};
// Representative m/s from OpenStax University Physics 1, table 17.1.
// Air at 0 °C, fresh water at 20 °C and longitudinal waves in steel.
// Zero marks the absence of a travelling pressure wave in a vacuum.
export const PATHS: Readonly<Record<string, { name: string; speed: number }>> =
  {
    air: { name: 'Air', speed: 331 },
    water: { name: 'Water', speed: 1480 },
    steel: { name: 'Steel rail', speed: 5960 },
    empty: { name: 'Empty space with no particles', speed: 0 },
  };
const pathNames = Object.fromEntries(
  Object.entries(PATHS).map(([id, { name }]) => [id, name]),
);
const STEPS: Readonly<Record<string, string>> = {
  vibrate: 'The drum skin vibrates',
  pass: 'Air particles pass the vibration on',
  ear: 'The eardrum vibrates',
};
const PITCH = { high: 'High pitch', low: 'Low pitch' };
const VOLUME = { loud: 'Loud', quiet: 'Quiet' };

/** Notes from 1 (lowest) to 10 (highest) for a plucked string. */
export function pitchOf(setup: Setup): number {
  const byLength = 6 - Number(setup.length) / 10;
  return byLength + (setup.tightness === 'tight' ? 5 : 0);
}

const string = levelsFor('control', 'string');
const scope = levelsFor('control', 'scope');
const travel = levelsFor('travel', 'travel');
const race = levelsFor('travel', 'race');
const steps = levelsFor('travel', 'steps');

export const soundStudio: GameDefinition = {
  id: 'sound-studio',
  title: 'Echo’s Sound Studio',
  genre: 'Music and sound simulation',
  setting:
    'A cosy recording studio in a cave, with strings, drums and a very long steel rail.',
  role: 'Sound engineer',
  guide: { name: 'Echo', description: 'a young bat with excellent hearing' },
  intro: [
    'Hello, hello, hello! I’m Echo. Sorry, it’s a very echoey cave.',
    'The Moonlight Band records tonight, but my studio is full of the wrong sounds.',
    'Tune the strings, send sounds through different materials and find out how hearing works.',
  ],
  mission: 'Get every sound right for the Moonlight Band.',
  testLabel: 'Play the sound',
  skills: [
    {
      id: 'control',
      label: 'Change pitch and volume',
      objective:
        'Distinguish pitch from volume, and describe how to change each.',
      mechanic:
        'Set the length, tightness and pluck of a string to match a target.',
      evidence: 'Changes pitch and volume separately to hit both targets.',
    },
    {
      id: 'travel',
      label: 'Explain how sound travels',
      objective:
        'Explain that sounds are made when objects vibrate and travel through solids, liquids and gases.',
      mechanic: 'Start a vibration and choose what it travels through.',
      evidence: 'Uses vibrations and particles to get a sound to its listener.',
    },
  ],
  levels: [
    string(
      {
        id: 'ss-tutorial',
        stage: 2,
        name: 'The tiny squeak',
        story:
          'The band wants a sound like a mouse: high and quiet. Set the string, then play it.',
        task: 'Make the highest note this string can play, and make it quiet.',
        hints: [
          'Pitch means high or low. Volume means loud or quiet.',
          'A shorter string vibrates faster and sounds higher.',
          'Make the string 10 cm long and pluck it gently.',
        ],
        success:
          'Squeak! Short string for a high pitch, gentle pluck for a quiet sound.',
        support:
          'Hum high, then hum loudly. Notice that they’re two different things.',
      },
      { pitch: 5, volume: 'gentle' },
      { length: 50, pluck: 'hard' },
      { length: 10, pluck: 'gentle' },
    ),
    travel(
      {
        id: 'ss-guided',
        stage: 3,
        name: 'The whale’s message',
        story:
          'My friend the whale is listening under the sea. How will the bell’s sound reach her?',
        task: 'Make the bell ring, and send the sound through the material around the whale.',
        hints: [
          'A bell only makes a sound when it vibrates.',
          'What is all around a whale under the sea?',
          'Strike the bell and choose water.',
        ],
        success:
          'She heard it! Sound can travel through liquids such as water.',
        support:
          'Have you ever heard a splash with your head under water? The sound came through the water.',
      },
      { listener: 'whale' },
      { source: 'still', path: 'empty' },
      { source: 'struck', path: 'water' },
    ),
    scope(
      {
        id: 'ss-scope-1',
        stage: 4,
        name: 'Mouse and thunder',
        story:
          'Two sounds need labels: a mouse’s squeak and a clap of thunder.',
        task: 'Choose the pitch and the volume of each sound.',
        hints: [
          'Think about one sound at a time.',
          'A squeak is high, but would it wake the whole street?',
          'Thunder rumbles low, and it is very loud.',
        ],
        success:
          'Spot on. High does not mean loud, and low does not mean quiet.',
        support:
          'Make a squeak, then make a rumble. Which one uses your deepest voice?',
      },
      { a: 'mouse', b: 'thunder' },
      { pitchA: 'low', volumeA: 'loud', pitchB: 'high', volumeB: 'loud' },
      { pitchA: 'high', volumeA: 'quiet', pitchB: 'low', volumeB: 'loud' },
    ),
    steps(
      {
        id: 'ss-steps',
        stage: 4,
        name: 'From drum to ear',
        story: 'Boom! How did that sound get from the drum to my ear?',
        task: 'Put the three steps in order.',
        hints: [
          'Every sound starts with something vibrating.',
          'What is between the drum and my ear?',
          'Of these three steps, the eardrum comes last.',
        ],
        success:
          'That’s the journey. The drum vibrates, then the air, then the eardrum.',
        support:
          'Picture a line of dominoes from the drum to your ear. Which one falls first?',
      },
      {},
      { one: 'ear', two: 'pass', three: 'ear' },
      { one: 'vibrate', two: 'pass', three: 'ear' },
    ),
    string(
      {
        id: 'ss-string-2',
        stage: 4,
        name: 'The sleepy giant',
        story: 'Next, a giant’s snore: very low and very loud.',
        task: 'Make the lowest note this string can play, and make it loud.',
        hints: [
          'Long strings vibrate more slowly.',
          'A bigger pluck makes bigger vibrations.',
          'Use the full 50 cm and pluck hard.',
        ],
        success:
          'ZZZ! Long string for a low pitch, hard pluck for a loud sound.',
        support:
          'A double bass is much bigger than a violin. Which one sounds lower?',
      },
      { pitch: 1, volume: 'hard' },
      { length: 20, pluck: 'gentle' },
      { length: 50, pluck: 'hard' },
    ),
    race(
      {
        id: 'ss-race-1',
        stage: 5,
        name: 'The great sound race',
        story:
          'I’ll send a tap down four paths of the same length at the same moment. One path will stay silent!',
        task: 'Choose the path where sound arrives first, and the path where it never arrives.',
        hints: [
          'Sound is passed on by particles. What if there are none?',
          'Look for the longest orange trail after a tap.',
          'Steel wins this race. Empty space carries no sound at all.',
        ],
        success:
          'The stiff steel rail passes vibrations along faster than water or air.',
        support:
          'Each orange trail shows how far the sound travelled in the same time. Find the longest trail and the lane with no trail.',
      },
      {},
      { fast: 'empty', silent: 'steel' },
      { fast: 'steel', silent: 'empty' },
    ),
    string(
      {
        id: 'ss-string-3',
        stage: 6,
        name: 'The tightened string',
        story:
          'Now you can tighten the string too. On this model, a loose 50 cm string plays note 1. Tight, it plays note 6. Every 10 cm you take off raises it by one note.',
        task: 'Set the length, tightness and pluck to play note 8 at medium volume.',
        hints: [
          'A loose string cannot reach note 8. The highest it can play is note 5.',
          'Tightening the string raises every note.',
          'Tighten it, then count up from note 6 as you make it shorter.',
        ],
        success: 'Perfect tuning! Tighter and shorter strings vibrate faster.',
        support:
          'Stretch a rubber band while you pluck it. Listen to the sound climb.',
      },
      { pitch: 8, volume: 'medium' },
      { length: 50, tightness: 'loose', pluck: 'gentle' },
      { length: 30, tightness: 'tight', pluck: 'medium' },
    ),
    race(
      {
        id: 'ss-final',
        stage: 7,
        name: 'The moonlight recording',
        story:
          'It’s time to record! I’ll test four paths of equal length. Find the first sound, the last sound and the silence.',
        task: 'Choose the path where sound arrives first, the path where it arrives last, and the path where it never arrives.',
        hints: [
          'Start with the one that never arrives.',
          'Now compare a solid, a liquid and a gas.',
          'Air is easy to squeeze. Sound travels more slowly through it than through water or steel.',
        ],
        success:
          'That’s a hit record! Fastest in steel, slowest in air and silent in empty space.',
        support:
          'Compare the length of the three orange trails. Which one has only just started?',
      },
      {},
      { fast: 'air', slow: 'steel', silent: 'water' },
      { fast: 'steel', slow: 'air', silent: 'empty' },
    ),
  ],
  reviews: [
    string(
      {
        id: 'ss-control-review',
        stage: 4,
        name: 'The bird alarm',
        story:
          'Let’s tune one more. A blackbird’s alarm call is high and loud.',
        task: 'Make the highest note this string can play, and make it loud.',
        hints: [
          'Which control changes the pitch?',
          'Which control changes the volume?',
          'Shortest string, hardest pluck.',
        ],
        success: 'Chink, chink! High and loud at the same time.',
        support: 'Set the pitch first. When that’s right, set the volume.',
      },
      { pitch: 5, volume: 'hard' },
      { length: 40, pluck: 'gentle' },
      { length: 10, pluck: 'hard' },
    ),
    travel(
      {
        id: 'ss-travel-review',
        stage: 4,
        name: 'Ear to the rail',
        story:
          'I’ve pressed my ear to this long steel rail. Send me a sound through it!',
        task: 'Make the bell ring, and send the sound through a solid.',
        hints: [
          'A still bell is a silent bell.',
          'Which of these is a solid?',
          'Strike the bell and choose the steel rail.',
        ],
        success: 'Loud and clear! Sound travels very well through solids.',
        support:
          'Put your ear on a table and tap it gently with a finger. You’re hearing through a solid.',
      },
      { listener: 'rail' },
      { source: 'still', path: 'air' },
      { source: 'struck', path: 'steel' },
    ),
  ],
  bonus: scope(
    {
      id: 'ss-bonus',
      stage: 8,
      name: 'Whistle and whisper',
      story:
        'Two sounds to finish: a referee’s whistle, and a gentle purr from a sleepy cat.',
      task: 'Choose the pitch and the volume of each sound.',
      hints: [
        'A referee’s whistle must be heard right across a pitch.',
        'Is a whistle more like a squeak or a rumble?',
        'A purr is a soft rumble.',
      ],
      success:
        'Excellent listening! The whistle is high and loud. The purr is low and quiet.',
      support: 'Make both sounds yourself. Change one thing at a time.',
    },
    { a: 'whistle', b: 'purr' },
    { pitchA: 'low', volumeA: 'quiet', pitchB: 'high', volumeB: 'quiet' },
    { pitchA: 'high', volumeA: 'loud', pitchB: 'low', volumeB: 'quiet' },
  ),
  misconceptions: {
    'too-low': 'The pitch is too low. What makes a string vibrate faster?',
    'too-high':
      'The pitch is too high. What makes a string vibrate more slowly?',
    volume:
      'The pitch is right, but the volume is not. The size of the pluck changes how loud the sound is, not how high.',
    'no-vibration':
      'Nothing is vibrating, so there is no sound to send. Give the bell a tap.',
    'empty-space':
      'Silence! Sound needs particles to pass the vibration on, and empty space has none.',
    'wrong-path':
      'That sound is travelling through a different material. What is touching the listener?',
    'mixed-up':
      'Check pitch and volume separately. Pitch is high or low. Volume is loud or quiet. A high sound can still be quiet.',
    steps:
      'The sound could not get through in that order. Start with the thing that makes the sound.',
    'race-fast':
      'Which material passed the vibration furthest in the same time? Look for the longest orange trail.',
    'race-slow':
      'Find the shortest orange trail. The silent path has no trail at all.',
    'race-silent':
      'Sound can get through there. Which path has no particles at all?',
  },
  badges: {
    finish: 'Sound Engineer',
    bounceBack: 'Encore Award',
    secure: 'Pitch-perfect Expert',
  },
  collectible: 'silver bell',
  recap: [
    'Every sound starts with something vibrating.',
    'Sound travels through solids, liquids and gases, but not through empty space.',
    'Shorter or tighter strings make a higher pitch. A harder pluck makes a louder sound.',
  ],
  sceneNotes:
    'A scaled string and a schematic wave show pitch and volume. The race compares how far sound travels in equal time through steel, water and air. The empty lane stays silent. String notes can also be heard when sound is on.',
  tone: (level, setup) => {
    if (level.mode !== 'string') return null;
    return {
      frequency: 130 * 2 ** (pitchOf(setup) / 4),
      volume:
        { gentle: 0.03, medium: 0.07, hard: 0.13 }[String(setup.pluck)] ?? 0.05,
    };
  },
  controls: (level) =>
    controlsFor(level, {
      length: range('length', 'String length', 10, 50, 10, ' cm'),
      tightness: choice('tightness', 'Tightness', TIGHT),
      pluck: choice('pluck', 'Pluck the string', PLUCK),
      source: choice('source', 'The bell', {
        still: 'Leave it still',
        struck: 'Strike it',
      }),
      path: choice('path', 'Send the sound through', pathNames),
      fast: choice('fast', 'Arrives first', pathNames),
      slow: choice('slow', 'Arrives last', pathNames),
      silent: choice('silent', 'Never arrives', pathNames),
      one: choice('one', 'Step 1', STEPS),
      two: choice('two', 'Step 2', STEPS),
      three: choice('three', 'Step 3', STEPS),
      pitchA: choice('pitchA', `Pitch of the ${level.goal.a}`, PITCH),
      volumeA: choice('volumeA', `Volume of the ${level.goal.a}`, VOLUME),
      pitchB: choice('pitchB', `Pitch of the ${level.goal.b}`, PITCH),
      volumeB: choice('volumeB', `Volume of the ${level.goal.b}`, VOLUME),
    }),
  evaluate: (level, setup) => {
    switch (level.mode) {
      case 'string': {
        const pitch = pitchOf(setup);
        const want = Number(level.goal.pitch);
        if (pitch !== want) return no(pitch < want ? 'too-low' : 'too-high');
        return setup.pluck === level.goal.volume ? yes : no('volume');
      }
      case 'travel':
        if (setup.source === 'still') return no('no-vibration');
        if (setup.path === 'empty') return no('empty-space');
        return firstDifference(setup, level.solution, 'wrong-path');
      case 'race':
        return firstDifference(setup, level.solution, {
          silent: 'race-silent',
          fast: 'race-fast',
          slow: 'race-slow',
        });
      case 'steps':
        return firstDifference(setup, level.solution, 'steps');
      default:
        return firstDifference(setup, level.solution, 'mixed-up');
    }
  },
  describe: (level, setup) => {
    switch (level.mode) {
      case 'string':
        return `A ${setup.tightness ? `${setup.tightness} ` : ''}string ${setup.length} cm long, plucked: ${PLUCK[setup.pluck].toLowerCase()}. The target is note ${level.goal.pitch}, plucked: ${PLUCK[level.goal.volume].toLowerCase()}.`;
      case 'travel':
        return `The bell is ${setup.source === 'struck' ? 'struck, so it vibrates' : 'still'}. Between the bell and the ${level.goal.listener === 'whale' ? 'whale' : 'ear on the rail'}: ${pathNames[setup.path].toLowerCase()}.`;
      case 'race':
        return `Four equal paths through air, water, a steel rail and empty space. You predict ${pathNames[setup.fast].toLowerCase()} first, ${setup.slow ? pathNames[setup.slow].toLowerCase() + ' last, ' : ''}and silence in ${pathNames[setup.silent].toLowerCase()}.`;
      case 'steps':
        return `A drum, the air and an ear. Your order: ${[setup.one, setup.two, setup.three].map((step) => STEPS[step].toLowerCase()).join('; ')}.`;
      default:
        return `Your labels. The ${level.goal.a}: ${setup.pitchA} and ${setup.volumeA}. The ${level.goal.b}: ${setup.pitchB} and ${setup.volumeB}.`;
    }
  },
};
