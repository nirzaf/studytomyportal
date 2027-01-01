import { controlsFor, levelsFor } from './level';
import {
  choice,
  no,
  yes,
  type Control,
  type GameDefinition,
  type Level,
  type Setup,
  type Verdict,
} from './types';

export function buildLeftWord(op: string, prefix: string): string {
  return prefix === 'bare' ? op : `${prefix}${op}`;
}

export function buildRightWord(trade: string, suffix: string): string {
  return suffix === 'bare' ? trade : `${trade}${suffix}`;
}

function cap(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

export function buildSentence(level: Level, setup: Setup): string {
  const left =
    'op' in setup ? buildLeftWord(String(setup.op), String(setup.prefix)) : '';
  const right =
    'trade' in setup
      ? buildRightWord(String(setup.trade), String(setup.suffix))
      : '';
  const template = String(level.goal.template);
  return template
    .replace('{L}', left)
    .replace('{CL}', cap(left))
    .replace('{R}', right)
    .replace('{CR}', cap(right));
}

const leftLevel = levelsFor('reverse', 'left');
const rightLevel = levelsFor('shape', 'right');
const coupledLevel = levelsFor('combine', 'coupled');

const allControls: Readonly<Record<string, Control>> = {
  op: choice('op', 'Operation (left mould)', {
    fold: 'fold',
    wrap: 'wrap',
    pack: 'pack',
    lock: 'lock',
  }),
  prefix: choice('prefix', 'Prefix (left edge)', {
    bare: 'bare',
    un: 'un-',
    re: 're-',
  }),
  trade: choice('trade', 'Trade (right mould)', {
    paint: 'paint',
    print: 'print',
    clean: 'clean',
    read: 'read',
  }),
  suffix: choice('suffix', 'Suffix (right edge)', {
    bare: 'bare',
    er: '-er',
    able: '-able',
  }),
};

const misconceptions: Readonly<Record<string, string>> = {
  'l1-wrap': 'Wrapping adds a covering. The sheet itself is bent.',
  'l1-re': 'Another fold would hide the address again.',
  'l2-print': 'That trade needs a block in our workshop.',
  'l2-bare': 'You made the action. The apron needs a wearer.',
  'l3-bare':
    'Pack would put them in. Which prefix also tells us this is a repeat?',
  'l3-un': 'The stamps are already out.',
  'l4-read':
    'Readable would describe how easily we can make out writing. There is no writing here.',
  'l4-er': 'That calls a worker. We need a property.',
  'l5-pack': 'This model has a covering and no case.',
  'l5-able': 'Cleanable could describe the model. Who will do the work?',
  'l6-re':
    'Relock suggests an earlier locking. The maker’s seal rules that out.',
  'l7-er': 'The badge names a person. Can needs the action here.',
  'l7-able': 'That describes the directions.',
  'l8-crossed':
    'Your worker has reached the other crew’s package. Trace the emblem.',
  'r1-un': 'Unwrap would remove a cover.',
  'r2-er': 'A reader is a person.',
  'r3-er': 'Painter names the worker.',
  'bonus-able': 'Readable describes the story.',
  'wrong-base':
    'Check the main word first. Which action, or which job, does the request ask for?',
  'wrong-prefix': 'Check what happened before.',
  'wrong-suffix': 'Does the sentence need an action, a person or a quality?',
};

function evaluate(level: Level, setup: Setup): Verdict {
  if (level.id === 'verb-foundry-l8') {
    const { op, prefix, trade, suffix } = setup;
    if (!(
      (op === 'wrap' && trade === 'paint') ||
      (op === 'pack' && trade === 'print')
    )) {
      if (
        (op === 'wrap' || op === 'pack') &&
        (trade === 'paint' || trade === 'print')
      ) {
        if (prefix === 'un' && suffix === 'er') return no('l8-crossed');
        return prefix !== 'un' ? no('wrong-prefix') : no('wrong-suffix');
      }
      return no('wrong-base');
    }
    if (prefix !== 'un') return no('wrong-prefix');
    if (suffix !== 'er') return no('wrong-suffix');
    return yes;
  }

  // Check bases first
  if ('op' in level.goal && setup.op !== level.goal.op) {
    if (level.id === 'verb-foundry-l1' && setup.op === 'wrap')
      return no('l1-wrap');
    if (level.id === 'verb-foundry-l5' && setup.op === 'pack')
      return no('l5-pack');
    return no('wrong-base');
  }
  if ('trade' in level.goal && setup.trade !== level.goal.trade) {
    if (level.id === 'verb-foundry-l2' && setup.trade === 'print')
      return no('l2-print');
    if (level.id === 'verb-foundry-l4' && setup.trade === 'read')
      return no('l4-read');
    return no('wrong-base');
  }
  // Check prefix
  if ('prefix' in level.goal && setup.prefix !== level.goal.prefix) {
    if (level.id === 'verb-foundry-l1' && setup.prefix === 're')
      return no('l1-re');
    if (level.id === 'verb-foundry-l3') {
      if (setup.prefix === 'bare') return no('l3-bare');
      if (setup.prefix === 'un') return no('l3-un');
    }
    if (level.id === 'verb-foundry-l6' && setup.prefix === 're')
      return no('l6-re');
    if (level.id === 'verb-foundry-r1' && setup.prefix === 'un')
      return no('r1-un');
    return no('wrong-prefix');
  }
  // Check suffix
  if ('suffix' in level.goal && setup.suffix !== level.goal.suffix) {
    if (level.id === 'verb-foundry-l2' && setup.suffix === 'bare')
      return no('l2-bare');
    if (level.id === 'verb-foundry-l4' && setup.suffix === 'er')
      return no('l4-er');
    if (level.id === 'verb-foundry-l5' && setup.suffix === 'able')
      return no('l5-able');
    if (level.id === 'verb-foundry-l7') {
      if (setup.suffix === 'er') return no('l7-er');
      if (setup.suffix === 'able') return no('l7-able');
    }
    if (level.id === 'verb-foundry-r2' && setup.suffix === 'er')
      return no('r2-er');
    if (level.id === 'verb-foundry-r3' && setup.suffix === 'er')
      return no('r3-er');
    if (level.id === 'verb-foundry-bonus' && setup.suffix === 'able')
      return no('bonus-able');
    return no('wrong-suffix');
  }
  return yes;
}

function successLine(level: Level, setup: Setup): string {
  if (level.id === 'verb-foundry-l8') {
    return setup.trade === 'paint'
      ? 'A painted peacock fans open with a swish. One brush made a giant bird: “The painter will unwrap the invitation.”'
      : 'Printed swifts scatter with a flutter. One block made a flock: “The printer will unpack the invitation.”';
  }
  return level.success;
}

function describe(level: Level, setup: Setup): string {
  return `Foundry bench: “${buildSentence(level, setup)}”.`;
}

export const verbFoundry: GameDefinition = {
  id: 'verb-foundry',
  title: 'The Verb Foundry',
  genre: 'Morphology casting workshop',
  setting: 'A pocket-sized brass foundry where words cool into physical things',
  role: 'Wordsmith apprentice',
  guide: {
    name: 'Kavi',
    description: 'An inventive wordsmith aided by Nib, a brass jumping spider.',
  },
  intro: [
    'I asked for someone to print this. I got a fingerprint. Can you lend me a few letters?',
    'Cast words on the bench. Watch what each part makes.',
  ],
  invitation: 'Wake Nib',
  mission:
    'Attach prefixes and suffixes to base verbs so each cast word completes the exhibition invitation.',
  testLabel: 'Strike the mould',
  skills: [
    {
      id: 'reverse',
      label: 'Control direction',
      objective:
        'Use un- to reverse, re- to repeat, or leave a verb bare for a first action.',
      mechanic: 'Fit an operation die and prefix die into the left mould.',
      evidence: 'Two independent casts (L3 and L6).',
    },
    {
      id: 'shape',
      label: 'Change word class',
      objective:
        'Choose bare, -er or -able to make a verb, agent noun or adjective.',
      mechanic: 'Fit a trade die and suffix die into the right mould.',
      evidence: 'Two independent casts (L4 and L7).',
    },
    {
      id: 'combine',
      label: 'Coordinate both',
      objective:
        'Build two compatible words that work together in one sentence.',
      mechanic: 'Couple both moulds and match tool, emblem and word class.',
      evidence: 'Two independent commissions (L5 and L8).',
    },
  ],
  levels: [
    leftLevel(
      {
        id: 'verb-foundry-l1',
        stage: 2,
        name: 'The trapped address',
        story: 'The address is inside the crease.',
        task: 'Undo the bend so I can read the whole sheet.',
        hints: [
          'Trace the crease.',
          'Start with fold.',
          'Put un- before fold.',
        ],
        success: 'The verb still concerns folding. The prefix reverses it.',
        support:
          'Show the bend followed by its reverse, with the prefix socket at the left.',
      },
      { op: 'fold', prefix: 'un', template: '{CL} the sheet.' },
      { op: 'wrap', prefix: 'bare' },
      { op: 'fold', prefix: 'un' },
    ),
    rightLevel(
      {
        id: 'verb-foundry-l2',
        stage: 3,
        name: 'One pair of hands',
        story: 'Someone has to hold that brush.',
        task: 'Cast the person who applies colour with a brush.',
        hints: [
          'Look at the tool.',
          'Begin with paint.',
          'Add -er to make painter.',
        ],
        success: 'The ending gave the action a person.',
        support: 'A moving brush sits beside the outline of its user.',
      },
      { trade: 'paint', suffix: 'er', template: 'The {R} arrives.' },
      { trade: 'print', suffix: 'bare' },
      { trade: 'paint', suffix: 'er' },
    ),
    leftLevel(
      {
        id: 'verb-foundry-l3',
        stage: 4,
        name: 'Back into the case',
        story: 'This is the second trip for these stamps.',
        task: 'Put the stamps back in the case. Make the earlier packing clear in the verb.',
        hints: ['Read the log.', 'The operation is pack.', 'Make repack.'],
        success: 'Repack tells us the work has happened before.',
        support:
          'Full case → inspection → empty case shows the earlier packing.',
      },
      { op: 'pack', prefix: 're', template: '{CL} the stamps.' },
      { op: 'lock', prefix: 'un' },
      { op: 'pack', prefix: 're' },
    ),
    rightLevel(
      {
        id: 'verb-foundry-l4',
        stage: 4,
        name: 'The ink trial',
        story: 'We are testing the surface today.',
        task: 'Describe the card’s ability to take a block impression.',
        hints: ['Inspect the block.', 'Choose print.', 'Add -able to print.'],
        success: 'The ending describes what can be done to the card.',
        support:
          'Compare a person icon (-er) with a material under test (-able).',
      },
      { trade: 'print', suffix: 'able', template: 'The card is {R}.' },
      { trade: 'read', suffix: 'er' },
      { trade: 'print', suffix: 'able' },
    ),
    coupledLevel(
      {
        id: 'verb-foundry-l5',
        stage: 5,
        name: 'A smudge under silk',
        story: 'Dust first, colour later.',
        task: 'Call the person who removes dirt. Have that person take off the silk.',
        hints: [
          'Find the covering and the trade.',
          'Reverse wrap. Name a person.',
          'Combine unwrap and cleaner.',
        ],
        success: 'One ending found a worker. One prefix undid a covering.',
        support: 'Silk links to wrap/un-; duster links to clean/-er.',
      },
      {
        op: 'wrap',
        prefix: 'un',
        trade: 'clean',
        suffix: 'er',
        template: 'The {R} will {L} the model.',
      },
      { op: 'pack', prefix: 're', trade: 'paint', suffix: 'able' },
      { op: 'wrap', prefix: 'un', trade: 'clean', suffix: 'er' },
    ),
    leftLevel(
      {
        id: 'verb-foundry-l6',
        stage: 5,
        name: 'First use',
        story: 'This catch has never been used.',
        task: 'Secure the clasp for the first time.',
        hints: [
          'Read the seal.',
          'The catch needs lock.',
          'Lift the prefix and keep lock.',
        ],
        success: 'The ordinary verb is enough here.',
        support: 'A blank history strip shows there was no earlier locking.',
      },
      { op: 'lock', prefix: 'bare', template: '{CL} the clasp.' },
      { op: 'lock', prefix: 're' },
      { op: 'lock', prefix: 'bare' },
    ),
    rightLevel(
      {
        id: 'verb-foundry-l7',
        stage: 6,
        name: 'A badge in reverse',
        story: 'Keep the trade. Give the visitor an action.',
        task: 'Turn the name on the badge (reader) into a verb after can.',
        hints: [
          'Study reader.',
          'Keep its base.',
          'Use read without an ending.',
        ],
        success: 'After can, use the base verb.',
        support: 'Separate read and -er on the visitor’s badge.',
      },
      {
        trade: 'read',
        suffix: 'bare',
        template: 'The visitor can {R} the directions.',
      },
      { trade: 'clean', suffix: 'er' },
      { trade: 'read', suffix: 'bare' },
    ),
    coupledLevel(
      {
        id: 'verb-foundry-l8',
        stage: 7,
        name: 'An invitation takes wing',
        story: 'Choose a crew. Let them unveil their own work.',
        task: 'Name the brush worker or the block worker. Have that person remove the correct covering or container.',
        hints: [
          'Follow one emblem.',
          'Both workers need -er and both actions undo something.',
          'Try unwrap with painter.',
        ],
        success:
          'A painted peacock fans open with a swish. One brush made a giant bird: “The painter will unwrap the invitation.”',
        support:
          'Brush emblem matches silk-wrapped parcel; block emblem matches packed case.',
      },
      { template: 'The {R} will {L} the invitation.' },
      { op: 'lock', prefix: 'bare', trade: 'read', suffix: 'able' },
      { op: 'wrap', prefix: 'un', trade: 'paint', suffix: 'er' },
    ),
  ],
  reviews: [
    leftLevel(
      {
        id: 'verb-foundry-r1',
        stage: 4,
        name: 'Loose ribbon',
        story: 'The first ribbon broke.',
        task: 'Cover it again and show repetition.',
        hints: ['Find the torn ribbon.', 'Repeat wrap.', 'Use rewrap.'],
        success: 'Covered again!',
        support: 'Compare the torn former ribbon and the new ribbon.',
      },
      { op: 'wrap', prefix: 're', template: '{CL} the gift.' },
      { op: 'fold', prefix: 'un' },
      { op: 'wrap', prefix: 're' },
    ),
    rightLevel(
      {
        id: 'verb-foundry-r2',
        stage: 4,
        name: 'Distant letters',
        story: 'Can people make out the words?',
        task: 'Describe the lettering’s legibility.',
        hints: ['Use the eyes.', 'Find read.', 'Make readable.'],
        success: 'Even the last line is clear.',
        support: 'Magnify the last line of text under a lens.',
      },
      { trade: 'read', suffix: 'able', template: 'The lettering is {R}.' },
      { trade: 'print', suffix: 'bare' },
      { trade: 'read', suffix: 'able' },
    ),
    coupledLevel(
      {
        id: 'verb-foundry-r3',
        stage: 4,
        name: 'Spare panel',
        story: 'Keep the test result on its label.',
        task: 'Return it to its case. Show repetition and the ability to take paint.',
        hints: [
          'Find the case.',
          'Repeat pack and describe the panel.',
          'Choose repack and paintable.',
        ],
        success: 'The label travels with it.',
        support: 'Overlay the brush test result on the panel.',
      },
      {
        op: 'pack',
        prefix: 're',
        trade: 'paint',
        suffix: 'able',
        template: '{CL} the {R} panel.',
      },
      { op: 'wrap', prefix: 'un', trade: 'print', suffix: 'er' },
      { op: 'pack', prefix: 're', trade: 'paint', suffix: 'able' },
    ),
  ],
  bonus: coupledLevel(
    {
      id: 'verb-foundry-bonus',
      stage: 8,
      name: 'The final visitor',
      story: 'The person who reads the story has the key.',
      task: 'Name that person and release the catch.',
      hints: [
        'Look at the key.',
        'Undo lock and name a person.',
        'Use unlock with reader.',
      ],
      success: 'The story is yours.',
      support: 'Group the key with its brass display catch.',
    },
    {
      op: 'lock',
      prefix: 'un',
      trade: 'read',
      suffix: 'er',
      template: 'The {R} will {L} the display.',
    },
    { op: 'fold', prefix: 're', trade: 'clean', suffix: 'bare' },
    { op: 'lock', prefix: 'un', trade: 'read', suffix: 'er' },
  ),
  misconceptions,
  badges: {
    finish: 'Wordsmith',
    bounceBack: 'Recast',
    secure: 'Two Moulds',
  },
  collectible: 'brass miniature',
  recap: [
    'A prefix can reverse (un-) or repeat (re-) an action while keeping it a verb.',
    'A suffix can change the job a word does (-er for a person, -able for a quality).',
    'The sentence frame shows which word class belongs in each slot.',
  ],
  sceneNotes:
    'Warm brass foundry bench with left and right letter moulds, Nib the jumping spider, material clues, and peacock or swift reveal.',
  controls: (level) => controlsFor(level, allControls),
  evaluate,
  describe,
  successLine,
  compareEndings: {
    buttonLabel: 'Send the other invitation',
    prompt:
      'Keep un- and -er locked. Swap both base words to unveil the other crew’s invitation.',
    reflection:
      'Why would a perfectly grammatical instruction still send a worker to the wrong container?',
    lockedKeys: ['prefix', 'suffix'],
    isDifferent: (first, second) => first.trade !== second.trade,
    describeEnding: (_level, setup) =>
      setup.trade === 'paint'
        ? '“The painter will unwrap the invitation.” — Brush crew & silk parcel → Peacock.'
        : '“The printer will unpack the invitation.” — Block crew & transport case → Flock of swifts.',
  },
};
