import type { LevelText } from './level';
import {
  choice,
  no,
  yes,
  type GameDefinition,
  type Level,
  type Setup,
} from './types';

export interface PlankOption {
  readonly value: string;
  readonly label: string;
  /** Misconception returned when this wrong option is the first mistake. */
  readonly tag?: string;
}

export interface PlankControl {
  readonly key: string;
  readonly label: string;
  readonly short: string;
  readonly options: readonly PlankOption[];
}

const CASES: Record<string, readonly PlankControl[]> = {};

export function plankControls(level: Level): readonly PlankControl[] {
  return CASES[level.id] ?? [];
}

export function plankLabel(level: Level, key: string, value: unknown): string {
  const control = plankControls(level).find((item) => item.key === key);
  return (
    control?.options.find((option) => option.value === value)?.label ??
    String(value)
  );
}

export function plankIndex(level: Level, key: string, value: unknown): number {
  const control = plankControls(level).find((item) => item.key === key);
  const index = control?.options.findIndex((option) => option.value === value);
  return index === undefined || index < 0 ? 0 : index;
}

const o = (value: string, label: string, tag?: string): PlankOption => ({
  value,
  label,
  tag,
});

const plank = (
  key: string,
  label: string,
  short: string,
  options: readonly PlankOption[],
): PlankControl => ({ key, label, short, options });

function make(
  skill: string,
  mode: string,
  text: LevelText,
  controls: readonly PlankControl[],
  start: Setup,
  solution: Setup,
): Level {
  CASES[text.id] = controls;
  return { ...text, skill, mode, goal: {}, start, solution };
}

const designControls: readonly PlankControl[] = [
  plank('setting', 'Opening setting', 'Setting', [
    o('lighthouse', 'A lighthouse on a rocky shore in a storm'),
    o('desert', 'A dry village at the edge of a desert'),
    o('river', 'A riverside village after heavy rain'),
    o('mountain', 'A mountain hut deep in snow'),
  ]),
  plank('problem', 'Problem plank', 'Problem', [
    o('lamp-out', 'The lamp goes out as a boat nears the rocks'),
    o('well-dry', 'The village well has run dry'),
    o('bridge-gone', 'The flood washes the footbridge away'),
    o('snowed-in', 'Snow blocks the hut door and the path down'),
  ]),
  plank('ending', 'Ending plank', 'Ending', [
    o('relight', 'The keeper relights the lamp and guides the boat in'),
    o('new-well', 'The villagers dig together and find fresh water'),
    o('new-bridge', 'Everyone rebuilds the bridge, stronger than before'),
    o('dig-out', 'The family digs a tunnel of steps through the snow'),
  ]),
];

/** In the design story, each setting fits one problem and one ending. */
const DESIGN_FITS: Record<string, { problem: string; ending: string }> = {
  lighthouse: { problem: 'lamp-out', ending: 'relight' },
  desert: { problem: 'well-dry', ending: 'new-well' },
  river: { problem: 'bridge-gone', ending: 'new-bridge' },
  mountain: { problem: 'snowed-in', ending: 'dig-out' },
};

export const storyBridge: GameDefinition = {
  id: 'story-bridge',
  title: 'The Story Bridge',
  genre: 'Story-building bridge puzzle',
  setting:
    'A beaver’s timber yard beside a river, with story planks stacked ready to lay.',
  role: 'Story bridge builder',
  guide: {
    name: 'Bram',
    description:
      'a beaver bridge-builder and storyteller with a tool belt and a flat tail',
  },
  intro: [
    'Morning. I am Bram the beaver. I build bridges, and I tell stories.',
    'A story is like a bridge. The opening plank, the problem, the build-up and the ending must all hold together.',
    'Lay the planks in order, nail in signposts that show time passing, and finish with an ending that solves the problem.',
  ],
  invitation: 'Pick up your first plank',
  mission:
    'Help Bram build story bridges with strong openings, clear signposts and satisfying endings.',
  testLabel: 'Test the bridge',
  skills: [
    {
      id: 'story-order',
      label: 'Order the parts of a story',
      objective:
        'Put opening, problem, build-up, climax and resolution in a sensible order.',
      mechanic:
        'Choose the plank that belongs in each part of the story bridge.',
      evidence:
        'Places opening, problem, climax and resolution planks where they belong.',
    },
    {
      id: 'signposts',
      label: 'Use time signposts',
      objective:
        'Choose time connectives and paragraph openers that show the order of events.',
      mechanic: 'Nail a signpost word at the start of each part of the story.',
      evidence:
        'Chooses connectives such as first, suddenly and in the end to fit the sequence.',
    },
    {
      id: 'endings',
      label: 'Write a satisfying ending',
      objective:
        'Choose an ending that solves the problem and matches the opening.',
      mechanic:
        'Lay the final plank so the problem is resolved and the feeling fits.',
      evidence:
        'Picks an ending that resolves the problem and echoes the opening.',
    },
  ],
  levels: [
    make(
      'story-order',
      'order',
      {
        id: 'story-bridge-l1',
        stage: 2,
        name: 'Pip and the cheese',
        story:
          '“Every story bridge needs an opening, a problem and an ending,” says Bram. “Here is a story about Pip the mouse and a piece of cheese.”',
        task: 'Choose the opening plank, the problem plank and the ending plank, in story order.',
        hints: [
          'The opening introduces Pip and where he lives.',
          'The problem is the trouble that stops Pip. The ending solves it.',
          'Pip lives under the oak, a cat blocks his path, then he slips home with the cheese.',
        ],
        success: '“Opening, problem, ending,” says Bram. “That bridge holds.”',
        support:
          'Ask of each plank: does it start the story, cause trouble, or solve the trouble?',
      },
      [
        plank('opening', 'Opening plank', 'Opening', [
          o(
            'cat-leaps',
            'Suddenly, the cat leapt out from the hedge!',
            'wrong-story-part',
          ),
          o('pip-home', 'Pip the mouse lived in a hole under the oak tree.'),
          o('safe', 'At last, Pip was safe at home.', 'wrong-story-part'),
          o('ran', 'Pip ran faster and faster.', 'wrong-story-part'),
        ]),
        plank('problem', 'Problem plank', 'Problem', [
          o('loved-cheese', 'Pip had always loved cheese.', 'wrong-story-part'),
          o(
            'shared',
            'Pip shared the cheese with his sister.',
            'wrong-story-part',
          ),
          o(
            'cat-blocks',
            'One morning, a cat blocked Pip’s path to the cheese.',
          ),
          o('whiskers', 'The cat’s whiskers twitched.', 'wrong-story-part'),
        ]),
        plank('ending', 'Ending plank', 'Ending', [
          o('slipped-home', 'Pip slipped home and ate the cheese in peace.'),
          o('woke', 'Pip woke up feeling hungry.', 'wrong-story-part'),
          o('cat-waits', 'The cat waited by the fence.', 'wrong-story-part'),
          o('darted', 'Pip darted left, then right.', 'wrong-story-part'),
        ]),
      ],
      { opening: 'cat-leaps', problem: 'loved-cheese', ending: 'woke' },
      { opening: 'pip-home', problem: 'cat-blocks', ending: 'slipped-home' },
    ),
    make(
      'signposts',
      'signposts',
      {
        id: 'story-bridge-l2',
        stage: 3,
        name: 'Baking the bread',
        story:
          '“Signposts are words that show time passing,” says Bram. “Listen: ___ Mia mixed the flour and water. ___ the dough rose in a warm place. ___ the bread came out golden and crisp.”',
        task: 'Choose a signpost for the first, middle and last sentence, so the order is clear.',
        hints: [
          'The first signpost must show the story is starting.',
          'The middle signpost shows the next step. The last one shows the end.',
          'First, Mia mixed. After that, the dough rose. In the end, the bread was ready.',
        ],
        success:
          '“First, after that, in the end,” says Bram. “I can follow the time.”',
        support:
          'Signposts are like road signs for readers. They show what happens first, next and last.',
      },
      [
        plank('first', 'First signpost', 'First', [
          o('in-the-end', 'At the finish,', 'signpost-wrong-time'),
          o('first', 'First,'),
          o('finally', 'Finally,', 'signpost-wrong-time'),
          o('after-that-start', 'Later on,', 'signpost-wrong-time'),
        ]),
        plank('middle', 'Middle signpost', 'Middle', [
          o('at-last', 'At last,', 'signpost-wrong-time'),
          o('before-anything', 'Before anything else,', 'signpost-wrong-time'),
          o('after-that', 'After that,'),
          o('the-end', 'That was the end,', 'signpost-wrong-time'),
        ]),
        plank('last', 'Last signpost', 'Last', [
          o('in-the-end-last', 'In the end,'),
          o('to-begin', 'To begin with,', 'signpost-wrong-time'),
          o('meanwhile', 'Meanwhile,', 'signpost-wrong-time'),
          o('earlier', 'Earlier that day,', 'signpost-wrong-time'),
        ]),
      ],
      { first: 'in-the-end', middle: 'at-last', last: 'to-begin' },
      { first: 'first', middle: 'after-that', last: 'in-the-end-last' },
    ),
    make(
      'endings',
      'ending',
      {
        id: 'story-bridge-l3',
        stage: 4,
        name: 'The kite in the tree',
        story:
          '“Ben loved his red kite more than anything,” reads Bram. “One windy day, it dived into the tall oak and stuck fast. Ben stared up at it, close to tears.”',
        task: 'Choose an ending that solves Ben’s problem, the feeling at the end, and a closing signpost.',
        hints: [
          'The problem is the stuck kite. A good ending must deal with it.',
          'Ben was close to tears. How will he feel when the kite is free?',
          'A ladder frees the kite, Ben feels relieved, and the story closes with “at last”.',
        ],
        success:
          '“The kite is free, and so is Ben,” says Bram. “A satisfying ending.”',
        support:
          'Check the ending against the problem. If the problem is still there, the bridge is unfinished.',
      },
      [
        plank('ending', 'Ending plank', 'Ending', [
          o(
            'forgot',
            'Ben forgot about the kite and went home.',
            'ending-does-not-solve',
          ),
          o('ladder', 'With a ladder and his dad’s help, Ben freed the kite.'),
          o('rain', 'Then it rained for a week.', 'ending-does-not-solve'),
          o('new-toy', 'Ben bought a toy boat instead.', 'story-does-not-fit'),
        ]),
        plank('feeling', 'Feeling at the end', 'Feeling', [
          o('relieved', 'Relieved and delighted'),
          o('tearful', 'Still close to tears', 'ending-feeling-mismatch'),
          o('angry', 'Angry with the oak tree', 'ending-feeling-mismatch'),
          o('sleepy', 'Sleepy and bored', 'ending-feeling-mismatch'),
        ]),
        plank('closing', 'Closing signpost', 'Closing', [
          o('suddenly', 'Suddenly,', 'signpost-wrong-time'),
          o('first-of-all', 'First of all,', 'signpost-wrong-time'),
          o('at-last', 'At last,'),
          o('meanwhile-close', 'Meanwhile,', 'signpost-wrong-time'),
        ]),
      ],
      { ending: 'forgot', feeling: 'tearful', closing: 'suddenly' },
      { ending: 'ladder', feeling: 'relieved', closing: 'at-last' },
    ),
    make(
      'story-order',
      'order',
      {
        id: 'story-bridge-l4',
        stage: 4,
        name: 'The lighthouse in the storm',
        story:
          '“The climax is the most exciting moment,” says Bram. “The resolution is how the trouble is sorted out. Build me a lighthouse story.”',
        task: 'Choose the opening plank, the climax plank and the resolution plank.',
        hints: [
          'The opening sets the scene: a keeper, a lamp, the sea.',
          'The climax is the moment of greatest danger. The resolution sorts it out.',
          'The keeper lights the lamp, the storm puts it out as a boat nears, then he relights it in time.',
        ],
        success:
          '“Danger, then rescue,” says Bram. “That climax made my tail thump.”',
        support:
          'The climax is the peak of the story, like the highest point of a bridge.',
      },
      [
        plank('opening', 'Opening plank', 'Opening', [
          o(
            'boat-safe',
            'The boat reached the harbour safely.',
            'wrong-story-part',
          ),
          o(
            'keeper',
            'Every night, the keeper lit the great lamp above the sea.',
          ),
          o(
            'lamp-out',
            'A huge wave crashed over the rocks!',
            'wrong-story-part',
          ),
          o(
            'climbed',
            'He climbed the stairs two at a time.',
            'wrong-story-part',
          ),
        ]),
        plank('climax', 'Climax plank', 'Climax', [
          o('calm', 'The sea was calm and silver.', 'wrong-story-part'),
          o('tea', 'The keeper made a cup of tea.', 'wrong-story-part'),
          o('storm', 'The storm blew the lamp out as a boat neared the rocks!'),
          o(
            'morning',
            'In the morning, gulls circled the tower.',
            'wrong-story-part',
          ),
        ]),
        plank('resolution', 'Resolution plank', 'Resolution', [
          o('relight', 'He relit the lamp, and the boat turned safely away.'),
          o(
            'wind-rose',
            'The wind rose higher and higher.',
            'wrong-story-part',
          ),
          o(
            'built',
            'The lighthouse had stood there for a hundred years.',
            'wrong-story-part',
          ),
          o('dark', 'Darkness covered the water.', 'wrong-story-part'),
        ]),
      ],
      { opening: 'boat-safe', climax: 'calm', resolution: 'wind-rose' },
      { opening: 'keeper', climax: 'storm', resolution: 'relight' },
    ),
    make(
      'signposts',
      'signposts',
      {
        id: 'story-bridge-l5',
        stage: 5,
        name: 'Rain over the market',
        story:
          '“Some signposts show two things at the same time,” says Bram. “Listen: ___ Rosa set out for the market. ___ dark clouds gathered over the hills. ___ the rain arrived and everyone ran for cover.”',
        task: 'Choose signposts that show the order, and which event happens at the same time.',
        hints: [
          'Rosa sets out first. The clouds gather while she walks.',
          'Meanwhile means at the same time. Suddenly suits a surprise.',
          'Early that morning, Rosa set out. Meanwhile, clouds gathered. Suddenly, the rain arrived.',
        ],
        success:
          '“Meanwhile and suddenly,” says Bram. “Two times, held together.”',
        support:
          'Meanwhile joins two events happening at once, like two planks side by side.',
      },
      [
        plank('first', 'First signpost', 'First', [
          o('early', 'Early that morning,'),
          o('in-the-end', 'In the end,', 'signpost-wrong-time'),
          o('after-rain', 'After the rain,', 'signpost-wrong-time'),
          o('finally', 'Finally,', 'signpost-wrong-time'),
        ]),
        plank('middle', 'Middle signpost', 'Middle', [
          o('long-after', 'Long after that,', 'signpost-wrong-time'),
          o('meanwhile', 'Meanwhile,'),
          o('before-she-left', 'Before she left home,', 'signpost-wrong-time'),
          o('at-the-end', 'At the very end,', 'signpost-wrong-time'),
        ]),
        plank('last', 'Last signpost', 'Last', [
          o('suddenly', 'Suddenly,'),
          o('first-of-all', 'First of all,', 'signpost-wrong-time'),
          o('yesterday', 'Yesterday,', 'signpost-wrong-time'),
          o('to-begin', 'To begin the story,', 'signpost-wrong-time'),
        ]),
      ],
      { first: 'in-the-end', middle: 'long-after', last: 'first-of-all' },
      { first: 'early', middle: 'meanwhile', last: 'suddenly' },
    ),
    make(
      'endings',
      'ending',
      {
        id: 'story-bridge-l6',
        stage: 5,
        name: 'A promise to keep',
        story:
          '“Sara promised to return the library book on Friday,” reads Bram. “On Thursday, she still had the last chapter to read, and her little brother hid the book as a joke.”',
        task: 'Choose an ending that keeps Sara’s promise, her feeling at the end, and a last line that echoes the opening.',
        hints: [
          'The opening makes a promise. The ending should keep it.',
          'Sara must finish the chapter and find the book before Friday.',
          'She finds the book, finishes it, returns it on Friday, and feels proud.',
        ],
        success:
          '“Promise made, promise kept,” says Bram. “The ending matches the opening.”',
        support:
          'An ending that echoes the opening feels complete, like both ends of a bridge meeting the banks.',
      },
      [
        plank('ending', 'Ending plank', 'Ending', [
          o(
            'kept',
            'Sara found the book, finished it, and returned it on Friday.',
          ),
          o(
            'forgot',
            'Sara forgot the book for a month.',
            'ending-does-not-solve',
          ),
          o(
            'lost',
            'The book stayed hidden under the sofa.',
            'ending-does-not-solve',
          ),
          o('bought', 'Sara bought a new bicycle.', 'story-does-not-fit'),
        ]),
        plank('feeling', 'Feeling at the end', 'Feeling', [
          o('proud', 'Proud and relieved'),
          o('guilty', 'Guilty and worried', 'ending-feeling-mismatch'),
          o('furious', 'Furious with the library', 'ending-feeling-mismatch'),
          o('bored', 'Bored by books', 'ending-feeling-mismatch'),
        ]),
        plank('lastline', 'Last line', 'Last line', [
          o('promise-kept', 'A promise made was a promise kept.'),
          o('chapter-one', 'And so chapter one began.', 'wrong-story-part'),
          o(
            'storm-came',
            'Then a storm blew the roof off.',
            'story-does-not-fit',
          ),
          o(
            'hid-again',
            'Her brother hid the book again.',
            'ending-does-not-solve',
          ),
        ]),
      ],
      { ending: 'forgot', feeling: 'guilty', lastline: 'chapter-one' },
      { ending: 'kept', feeling: 'proud', lastline: 'promise-kept' },
    ),
    make(
      'story-order',
      'order',
      {
        id: 'story-bridge-l7',
        stage: 6,
        name: 'The baby bird',
        story:
          '“Opening and problem are laid,” says Bram. “Tom found a baby bird under the hedge, and its nest had fallen. Now I need the build-up, the climax and the resolution.”',
        task: 'Choose the build-up plank, the climax plank and the resolution plank.',
        hints: [
          'The build-up makes the trouble grow. The climax is the most worrying moment.',
          'Rain coming is build-up. A cat arriving is the climax.',
          'Rain gathers, a cat creeps close, then Tom’s mum helps mend the nest in the tree.',
        ],
        success:
          '“Build-up, climax, resolution,” says Bram. “A bridge with a peak.”',
        support:
          'The build-up raises the stakes, step by step, before the climax.',
      },
      [
        plank('buildup', 'Build-up plank', 'Build-up', [
          o('rain', 'Dark clouds gathered, and the bird began to shiver.'),
          o('safe', 'The bird slept safely in its nest.', 'wrong-story-part'),
          o(
            'found',
            'Tom found a baby bird under the hedge.',
            'wrong-story-part',
          ),
          o('sang', 'The bird sang a happy song.', 'wrong-story-part'),
        ]),
        plank('climax', 'Climax plank', 'Climax', [
          o('cat', 'A cat crept through the grass towards the bird!'),
          o('breakfast', 'Tom ate his breakfast slowly.', 'wrong-story-part'),
          o('hedge', 'The hedge was tall and green.', 'wrong-story-part'),
          o('grew', 'The bird grew strong and flew away.', 'wrong-story-part'),
        ]),
        plank('resolution', 'Resolution plank', 'Resolution', [
          o('mend', 'Tom’s mum helped him mend the nest safely in the tree.'),
          o('shivered', 'The bird shivered in the cold.', 'wrong-story-part'),
          o(
            'nest-fell',
            'The nest had fallen from the branch.',
            'wrong-story-part',
          ),
          o(
            'cat-closer',
            'The cat crept closer and closer.',
            'wrong-story-part',
          ),
        ]),
      ],
      { buildup: 'safe', climax: 'breakfast', resolution: 'shivered' },
      { buildup: 'rain', climax: 'cat', resolution: 'mend' },
    ),
    make(
      'signposts',
      'finale-bridge',
      {
        id: 'story-bridge-l8',
        stage: 7,
        name: 'Grandma’s apple tree',
        story:
          '“One story, two ways to tell it,” says Bram. “Grandma planted an apple tree as a girl. Now she picks apples with her grandson. Tell it in time order, or start now and flash back to long ago. A flashback jumps back in time, then returns.”',
        task: 'Choose a route, then the opening and closing signposts that match that route. Both routes can work, if their signposts match.',
        hints: [
          'In time order, the story starts long ago and ends now.',
          'A flashback starts now, jumps back, then returns to now at the end.',
          'Either “long ago” to “today”, or “today” to “back to today” after the flashback.',
        ],
        success: 'A tree, a lifetime, and apples shared.',
        support:
          'Signposts tell the reader where they are in time. A flashback needs signposts at both ends.',
      },
      [
        plank('route', 'Story route', 'Route', [
          o('in-order', 'Tell it in time order, from long ago to today'),
          o('flashback', 'Start today, flash back to long ago, then return'),
          o(
            'muddle',
            'Mix the events up with no signposts',
            'signpost-wrong-time',
          ),
          o('ending-only', 'Tell only the ending and stop', 'wrong-story-part'),
        ]),
        plank('opening', 'Opening signpost', 'Opening', [
          o('long-ago', 'Long ago, when Grandma was a girl,'),
          o('today', 'Today, under the old apple tree,'),
          o(
            'suddenly-open',
            'Suddenly, out of nowhere,',
            'signpost-wrong-time',
          ),
          o('the-end-open', 'And that was the end,', 'signpost-wrong-time'),
        ]),
        plank('closing', 'Closing signpost', 'Closing', [
          o(
            'today-close',
            'Today, Grandma and her grandson pick the apples together.',
          ),
          o(
            'back-today',
            'Back to today, Grandma smiles and picks an apple with her grandson.',
          ),
          o(
            'long-ago-close',
            'Long ago, before any of this,',
            'signpost-wrong-time',
          ),
          o(
            'first-close',
            'First of all, let us begin,',
            'signpost-wrong-time',
          ),
        ]),
      ],
      { route: 'muddle', opening: 'suddenly-open', closing: 'long-ago-close' },
      { route: 'in-order', opening: 'long-ago', closing: 'today-close' },
    ),
  ],
  reviews: [
    make(
      'story-order',
      'order',
      {
        id: 'story-bridge-r1',
        stage: 4,
        name: 'Hedgehog and the apple',
        story:
          '“A hedgehog story this time,” says Bram. “An apple, a steep hill, and a very round hedgehog.”',
        task: 'Choose the opening plank, the problem plank and the ending plank.',
        hints: [
          'The opening introduces the hedgehog and the apple.',
          'The problem is that the apple is too heavy to carry. The ending gets it home.',
          'Hettie finds an apple, it is too heavy to carry down the hill, so she rolls it down and follows.',
        ],
        success:
          '“Down the hill and home for tea,” says Bram. “Neatly ordered.”',
        support:
          'If a plank solves the trouble, it belongs at the end, not the start.',
      },
      [
        plank('opening', 'Opening plank', 'Opening', [
          o(
            'rolled',
            'The apple rolled faster and faster!',
            'wrong-story-part',
          ),
          o('found', 'Hettie the hedgehog found a shiny apple by the hedge.'),
          o('home', 'At home, Hettie shared the apple.', 'wrong-story-part'),
          o('pushed', 'She pushed with all her might.', 'wrong-story-part'),
        ]),
        plank('problem', 'Problem plank', 'Problem', [
          o(
            'heavy',
            'But it was far too heavy to carry down the steep hill to her home.',
          ),
          o('loved', 'Hettie loved apples.', 'wrong-story-part'),
          o('shared', 'Her babies munched happily.', 'wrong-story-part'),
          o('sunny', 'The sun shone on the hedge.', 'wrong-story-part'),
        ]),
        plank('ending', 'Ending plank', 'Ending', [
          o('woke', 'Hettie woke up hungry.', 'wrong-story-part'),
          o('hill', 'The hill rose high above her.', 'wrong-story-part'),
          o(
            'roll-home',
            'So she rolled the apple down, and trotted after it home.',
          ),
          o('stuck', 'The apple stuck fast in the mud.', 'wrong-story-part'),
        ]),
      ],
      { opening: 'rolled', problem: 'loved', ending: 'woke' },
      { opening: 'found', problem: 'heavy', ending: 'roll-home' },
    ),
    make(
      'signposts',
      'signposts',
      {
        id: 'story-bridge-r2',
        stage: 4,
        name: 'The seed in the pot',
        story:
          '“Listen for the time order,” says Bram. “___ Leo planted a seed in a pot. ___ he watered it every day. ___ a green shoot pushed through the soil.”',
        task: 'Choose a signpost for the first, middle and last sentence.',
        hints: [
          'Planting comes before watering. The shoot comes last.',
          'Every day shows time passing in the middle.',
          'One spring morning, Leo planted. Day after day, he watered. Before long, a shoot appeared.',
        ],
        success:
          '“Planted, watered, sprouted,” says Bram. “Time, clearly signposted.”',
        support: 'Words like “day after day” show time passing slowly.',
      },
      [
        plank('first', 'First signpost', 'First', [
          o('spring', 'One spring morning,'),
          o('before-long-start', 'Soon afterwards,', 'signpost-wrong-time'),
          o('at-last-start', 'At last,', 'signpost-wrong-time'),
          o(
            'after-watering',
            'After weeks of watering,',
            'signpost-wrong-time',
          ),
        ]),
        plank('middle', 'Middle signpost', 'Middle', [
          o('day-after-day', 'Day after day,'),
          o('before-planting', 'Before he planted it,', 'signpost-wrong-time'),
          o('the-end-mid', 'That was the end,', 'signpost-wrong-time'),
          o('long-ago-mid', 'Long, long ago,', 'signpost-wrong-time'),
        ]),
        plank('last', 'Last signpost', 'Last', [
          o('to-begin-last', 'To begin with,', 'signpost-wrong-time'),
          o('before-long', 'Before long,'),
          o(
            'yesterday-last',
            'Yesterday, before the seed,',
            'signpost-wrong-time',
          ),
          o(
            'meanwhile-last',
            'Meanwhile, in another garden,',
            'signpost-wrong-time',
          ),
        ]),
      ],
      {
        first: 'before-long-start',
        middle: 'before-planting',
        last: 'to-begin-last',
      },
      { first: 'spring', middle: 'day-after-day', last: 'before-long' },
    ),
    make(
      'endings',
      'ending',
      {
        id: 'story-bridge-r3',
        stage: 4,
        name: 'The new girl’s song',
        story:
          '“Amara was new at school and missed her old friends,” reads Bram. “She hummed a song from home at break, but nobody knew it.”',
        task: 'Choose an ending that solves Amara’s problem, her feeling at the end, and a last line that echoes the opening.',
        hints: [
          'Amara’s problem is loneliness. The ending should bring friends.',
          'She hums a song nobody knows. What if she teaches it?',
          'Amara teaches the song, makes friends, and the playground hums her tune.',
        ],
        success:
          '“A song shared is a friend made,” says Bram. “Lovely ending.”',
        support:
          'Echoing the opening, like the song returning, makes an ending feel complete.',
      },
      [
        plank('ending', 'Ending plank', 'Ending', [
          o(
            'teach',
            'Amara taught her song to the class, and everyone joined in.',
          ),
          o('silent', 'Amara never hummed again.', 'ending-does-not-solve'),
          o(
            'alone',
            'Amara stayed alone at every break.',
            'ending-does-not-solve',
          ),
          o('moved', 'Amara moved to the moon.', 'story-does-not-fit'),
        ]),
        plank('feeling', 'Feeling at the end', 'Feeling', [
          o('welcome', 'Welcome and happy'),
          o('lonely', 'Still lonely and left out', 'ending-feeling-mismatch'),
          o('cross', 'Cross with her new school', 'ending-feeling-mismatch'),
          o('bored', 'Bored by singing', 'ending-feeling-mismatch'),
        ]),
        plank('lastline', 'Last line', 'Last line', [
          o('hummed', 'Now the whole playground hummed Amara’s song.'),
          o('new-school', 'Amara was new at school.', 'wrong-story-part'),
          o(
            'dragon',
            'Then a dragon landed on the roof.',
            'story-does-not-fit',
          ),
          o('nobody', 'Nobody ever learned the song.', 'ending-does-not-solve'),
        ]),
      ],
      { ending: 'silent', feeling: 'lonely', lastline: 'new-school' },
      { ending: 'teach', feeling: 'welcome', lastline: 'hummed' },
    ),
  ],
  bonus: make(
    'endings',
    'ending',
    {
      id: 'story-bridge-bonus',
      stage: 8,
      name: 'The last ferry',
      story:
        '“The last ferry left at six,” reads Bram. “Nia had promised her gran a birthday cake, but the cake shop queue was long, and the harbour clock already said half past five.”',
      task: 'Choose an ending that keeps Nia’s promise, her feeling at the end, and a last line that echoes the opening.',
      hints: [
        'The promise, the queue and the clock are all pressing on Nia.',
        'She needs the cake and the ferry. Asking for help could work.',
        'The queue lets her go first, she catches the ferry, and Gran gets her cake.',
      ],
      success:
        '“Cake delivered, promise kept,” says Bram. “A master builder’s ending.”',
      support:
        'A strong ending solves every problem the opening set up, not just one.',
    },
    [
      plank('ending', 'Ending plank', 'Ending', [
        o(
          'ferry',
          'The queue let Nia go first, and she caught the last ferry with the cake.',
        ),
        o(
          'missed',
          'Nia missed the ferry and ate the cake alone.',
          'ending-does-not-solve',
        ),
        o(
          'no-cake',
          'Nia caught the ferry but left the cake behind.',
          'ending-does-not-solve',
        ),
        o(
          'helicopter',
          'A helicopter landed and flew her home.',
          'story-does-not-fit',
        ),
      ]),
      plank('feeling', 'Feeling at the end', 'Feeling', [
        o('proud', 'Breathless, proud and happy'),
        o('guilty', 'Guilty and disappointed', 'ending-feeling-mismatch'),
        o('angry', 'Angry with the ferry', 'ending-feeling-mismatch'),
        o('bored', 'Bored by birthdays', 'ending-feeling-mismatch'),
      ]),
      plank('lastline', 'Last line', 'Last line', [
        o('six', 'The ferry left at six, with Nia and the cake aboard.'),
        o('queue', 'The queue was long that day.', 'wrong-story-part'),
        o('storm', 'Then a storm sank every boat.', 'story-does-not-fit'),
        o('forgot', 'Gran never got her cake.', 'ending-does-not-solve'),
      ]),
    ],
    { ending: 'missed', feeling: 'guilty', lastline: 'queue' },
    { ending: 'ferry', feeling: 'proud', lastline: 'six' },
  ),
  badges: {
    finish: 'Bridge Builder',
    bounceBack: 'Plank Checker',
    secure: 'Master Storyteller',
  },
  collectible: 'golden story plank',
  recap: [
    'A story bridge needs an opening, a problem, a build-up, a climax and a resolution, in order.',
    'Signposts such as first, meanwhile, suddenly and in the end show the reader where they are in time.',
    'A satisfying ending solves the problem and matches the opening.',
  ],
  sceneNotes:
    'Story planks are laid across Bram’s river, changing colour as each choice is set.',
  controls: (level) =>
    plankControls(level).map((control) =>
      choice(
        control.key,
        control.label,
        Object.fromEntries(
          control.options.map((option) => [option.value, option.label]),
        ),
      ),
    ),
  evaluate: (level, setup) => {
    if (level.mode === 'design-story') {
      const fit = DESIGN_FITS[String(setup.setting)];
      if (!fit || setup.problem !== fit.problem)
        return no('design-problem-mismatch');
      if (setup.ending !== fit.ending) return no('design-ending-mismatch');
      return yes;
    }
    if (level.mode === 'finale-bridge') {
      const routes: Record<string, { opening: string; closing: string }> = {
        'in-order': { opening: 'long-ago', closing: 'today-close' },
        flashback: { opening: 'today', closing: 'back-today' },
      };
      const route = routes[String(setup.route)];
      if (!route) {
        const tag = plankControls(level)[0].options.find(
          (option) => option.value === setup.route,
        )?.tag;
        return no(tag ?? 'signpost-wrong-time');
      }
      if (setup.opening === route.opening && setup.closing === route.closing)
        return yes;
      const other = Object.values(routes).find((item) => item !== route);
      if (
        other &&
        ((setup.opening === other.opening && setup.closing === other.closing) ||
          (setup.opening === other.opening &&
            setup.closing === route.closing) ||
          (setup.opening === route.opening && setup.closing === other.closing))
      )
        return no('finale-mismatched-signposts');
      for (const control of plankControls(level).slice(1)) {
        const want = control.key === 'opening' ? route.opening : route.closing;
        if (setup[control.key] === want) continue;
        const tag = control.options.find(
          (option) => option.value === setup[control.key],
        )?.tag;
        return no(tag ?? 'signpost-wrong-time');
      }
      return no('finale-mismatched-signposts');
    }
    for (const control of plankControls(level)) {
      if (setup[control.key] === level.solution[control.key]) continue;
      const tag = control.options.find(
        (option) => option.value === setup[control.key],
      )?.tag;
      return no(tag ?? 'wrong-story-part');
    }
    return yes;
  },
  describe: (level, setup) => {
    const parts = plankControls(level).map(
      (control) =>
        `${control.short.toLowerCase()}: “${plankLabel(level, control.key, setup[control.key])}”`,
    );
    return `Your story bridge has — ${parts.join('; ')}. Bram checks the planks.`;
  },
  misconceptions: {
    'wrong-story-part':
      '“That plank belongs in another part of the story,” says Bram. “Ask what job this part must do.”',
    'signpost-wrong-time':
      '“That signpost points to the wrong time,” says Bram. “Check what happens before and after.”',
    'ending-does-not-solve':
      '“The problem is still standing,” says Bram. “An ending must solve it.”',
    'ending-feeling-mismatch':
      '“That feeling does not match the ending,” says Bram. “How would the character feel now?”',
    'story-does-not-fit':
      '“That plank comes from a different story,” says Bram. “Keep to these characters and this problem.”',
    'finale-mismatched-signposts':
      '“Your signposts belong to two different routes,” says Bram. “Match the opening and closing to your route.”',
  },
  successLine: (level, setup) =>
    level.mode === 'finale-bridge' && setup.route === 'flashback'
      ? 'Today, then long ago, then back to today. The flashback bridge holds.'
      : level.mode === 'finale-bridge'
        ? 'Long ago to today, in time order. The story bridge holds.'
        : level.success,
  compareEndings: {
    buttonLabel: 'Tell it the other way',
    prompt:
      'Predict first: can the same story start today and still make sense? Then build that different route, with its matching signposts.',
    reflection:
      'Both routes tell the same story. Which signposts changed, and why did they have to?',
    isDifferent: (first, second) => first.route !== second.route,
    initialSetup: (first) => ({ ...first }),
    describeEnding: (_level, setup) =>
      setup.route === 'flashback'
        ? 'Flashback route · today, long ago, back to today'
        : 'Time-order route · long ago to today',
  },
  design: make(
    'story-order',
    'design-story',
    {
      id: 'story-bridge-design',
      stage: 7,
      name: 'Design your own story bridge',
      story:
        '“Your own bridge now,” says Bram. “Choose a setting, a problem that fits it, and an ending that solves the problem. All three planks must hold together.”',
      task: 'Build a story bridge: choose a setting, a matching problem and a solving ending.',
      hints: [
        'Start with the setting. What trouble could happen there?',
        'A stormy lighthouse suggests a lamp going out. A dry village suggests an empty well.',
        'Lighthouse, lamp out, relit lamp fits — and so do three other stories.',
      ],
      success:
        '“Setting, problem and ending, all holding,” says Bram. “Your own bridge.”',
      support:
        'In a strong story, the problem grows out of the setting, and the ending solves that problem.',
    },
    designControls,
    { setting: 'lighthouse', problem: 'well-dry', ending: 'new-bridge' },
    { setting: 'lighthouse', problem: 'lamp-out', ending: 'relight' },
  ),
  designMisconceptions: {
    'design-problem-mismatch':
      '“That problem does not grow out of that setting,” says Bram. “What trouble fits this place?”',
    'design-ending-mismatch':
      '“That ending does not solve that problem,” says Bram. “How could this trouble be sorted out?”',
  },
};
