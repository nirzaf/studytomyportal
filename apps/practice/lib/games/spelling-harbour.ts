import { levelsFor, type LevelText } from './level';
import {
  choice,
  no,
  yes,
  type Control,
  type GameDefinition,
  type Level,
  type Setup,
} from './types';

interface Slot {
  readonly key: string;
  readonly label: string;
  readonly misconception: string;
  readonly options: Readonly<Record<string, string>>;
  /** Finale/design only: which coherent load each value belongs to. */
  readonly tags?: Readonly<Record<string, string>>;
}

interface Spec {
  readonly slots: readonly Slot[];
  readonly kind: 'cargo' | 'finale' | 'design';
}

const SPECS = new Map<string, Spec>();

const slot = (
  key: string,
  label: string,
  misconception: string,
  options: Readonly<Record<string, string>>,
  tags?: Readonly<Record<string, string>>,
): Slot => ({ key, label, misconception, options, tags });

function make(
  skill: string,
  mode: string,
  kind: Spec['kind'],
  text: LevelText,
  goal: Setup,
  slots: readonly Slot[],
  start: Setup,
  solution: Setup,
): Level {
  SPECS.set(text.id, { slots, kind });
  return levelsFor(skill, mode)(text, goal, start, solution);
}

const cargo = (
  skill: string,
  text: LevelText,
  goal: Setup,
  slots: readonly Slot[],
  start: Setup,
  solution: Setup,
) => make(skill, skill, 'cargo', text, goal, slots, start, solution);

/** The harbour notice with the learner's chosen spellings loaded in. */
export function loadedText(level: Level, setup: Setup): string {
  const spec = SPECS.get(level.id);
  let text = String(level.goal.sentence ?? '');
  for (const s of spec?.slots ?? [])
    text = text.replace(`{${s.key}}`, s.options[String(setup[s.key])] ?? '…');
  return text;
}

/** What the sign above the boat says, in the picture and when read aloud. */
export function dockSign(level: Level, setup: Setup): string {
  if (level.mode === 'finale-cargo')
    return setup.card === 'moonlight'
      ? 'Moonlight load'
      : setup.card === 'sunrise'
        ? 'Sunrise load'
        : 'Choose an order card';
  if (level.mode === 'design-cargo') return 'Your pattern load';
  return String(level.goal.sceneLabel ?? 'Word crates');
}

/** The word-crates on the boat: every slot except a load or pattern card. */
export function cratesFor(
  level: Level,
  setup: Setup,
): { label: string; word: string }[] {
  const spec = SPECS.get(level.id);
  const labels = String(level.goal.crateLabels ?? '').split('|');
  const crateSlots = (spec?.slots ?? []).filter(
    (s) => s.key !== 'card' && s.key !== 'pattern',
  );
  return crateSlots.map((s, i) => ({
    label: labels[i] ?? `Crate ${i + 1}`,
    word: s.options[String(setup[s.key])] ?? '…',
  }));
}

/** Wrong words whose mistake is not the one the crate usually shows. */
const OWN_REPLY: Readonly<Record<string, string>> = {
  theirs: 'homophone-other',
  toe: 'homophone-other',
  tow: 'homophone-other',
  heere: 'homophone-spelling',
  hier: 'homophone-spelling',
  makking: 'suffix-e-letters',
  macking: 'suffix-e-letters',
  smilling: 'suffix-e-letters',
  smilng: 'suffix-e-letters',
  hoppping: 'suffix-e-letters',
  hopping: 'suffix-e-letters',
  danccing: 'suffix-e-letters',
  dansing: 'suffix-e-letters',
  carriedd: 'suffix-y-letters',
  caried: 'suffix-y-letters',
  hapier: 'suffix-y-letters',
  happiest: 'suffix-y-letters',
  criedd: 'suffix-y-letters',
  triedd: 'suffix-y-letters',
  triied: 'suffix-y-letters',
};

/** The reply for one wrong crate. A word with three p’s fits two rules. */
function replyFor(
  s: { misconception: string; options: Readonly<Record<string, string>> },
  value: string,
): string {
  if (s.misconception === 'suffix-double') return s.misconception;
  return OWN_REPLY[s.options[value]] ?? s.misconception;
}

export const spellingHarbour: GameDefinition = {
  id: 'spelling-harbour',
  title: 'The Spelling Harbour',
  genre: 'Harbour spelling cargo puzzle',
  setting:
    'A busy harbour with word-crates stacked on the dock, fishing boats and a lighthouse.',
  role: 'Harbour spelling helper',
  guide: {
    name: 'Sam',
    description:
      'a seal harbour master with a sailor hat, a whistle and a favourite clipboard',
  },
  intro: [
    'Ahoy! I am Sam the seal, harbour master. Every crate that leaves my harbour carries a word.',
    'Some words double a letter, some drop an e, and some sound the same but mean different things.',
    'Help me load each boat with correctly spelled words, following the spelling patterns.',
  ],
  invitation: 'Step onto the dock',
  mission:
    'Load Sam’s boats with correctly spelled word-crates for every sailing.',
  testLabel: 'Check the cargo',
  skills: [
    {
      id: 'suffix-rules',
      label: 'Add suffixes with spelling rules',
      objective:
        'Add -ing, -ed and -er by doubling the last consonant, dropping a final e, or changing y to i.',
      mechanic:
        'Choose the correctly spelled word for each crate when a suffix is added to a root word.',
      evidence:
        'Applies the double-letter, drop-the-e and y-to-i rules to the right root words.',
    },
    {
      id: 'homophones',
      label: 'Choose homophones by meaning',
      objective:
        'Choose between homophones such as there, their and they’re, to, too and two, and here and hear, by meaning.',
      mechanic:
        'Read each harbour sentence and load the homophone whose meaning fits.',
      evidence:
        'Uses the sentence meaning, not the sound, to pick the correct homophone.',
    },
    {
      id: 'word-building-spelling',
      label: 'Build words with prefixes and plurals',
      objective:
        'Spell words with prefixes such as un-, re- and dis-, plurals with -s, -es and -ies, and words with silent letters or -ough.',
      mechanic:
        'Build each crate word from its parts and choose the spelling that follows the pattern.',
      evidence:
        'Keeps the root word whole after a prefix, chooses the right plural ending, and recognises tricky letter patterns.',
    },
  ],
  levels: [
    cargo(
      'suffix-rules',
      {
        id: 'spelling-harbour-l1',
        stage: 2,
        name: 'Double letters at the dock',
        story:
          'Sam claps his flippers. “Three crates to load! Hop and stop end with a short vowel and one consonant, so we double the last letter. Make ends in e, so we drop the e before -ing.”',
        task: 'Choose the correct spelling for hop + -ing, make + -ing and stop + -ed.',
        hints: [
          'Hop has a short o sound, so double the p: hopping. Hoping comes from hope.',
          'Make drops its e: making. Stop doubles its p before -ed.',
          'Hopping, making and stopped.',
        ],
        success:
          '“Hopping, making, stopped!” barks Sam. “Every crate spelled shipshape.”',
        support:
          'Short vowel + one consonant: double the consonant. Final e: drop it before -ing.',
      },
      {
        sentence:
          'Crate 1: hop + -ing → {a}. Crate 2: make + -ing → {b}. Crate 3: stop + -ed → {c}.',
        sceneLabel: 'Suffix crates on the dock',
        crateLabels: 'hop + -ing|make + -ing|stop + -ed',
      },
      [
        slot('a', 'Crate 1: hop + -ing', 'suffix-double', {
          hopping: 'hopping',
          hoping: 'hoping',
          hoppping: 'hoppping',
          hopeing: 'hopeing',
        }),
        slot('b', 'Crate 2: make + -ing', 'suffix-drop-e', {
          making: 'making',
          makeing: 'makeing',
          makking: 'makking',
          macking: 'macking',
        }),
        slot('c', 'Crate 3: stop + -ed', 'suffix-double', {
          stopped: 'stopped',
          stoped: 'stoped',
          stoppd: 'stoppd',
          stoppt: 'stoppt',
        }),
      ],
      { a: 'hoping', b: 'makeing', c: 'stoped' },
      { a: 'hopping', b: 'making', c: 'stopped' },
    ),
    cargo(
      'word-building-spelling',
      {
        id: 'spelling-harbour-l2',
        stage: 3,
        name: 'Prefixes on the pier',
        story:
          '“Prefixes go at the front and change the meaning,” says Sam. “Un- means not, re- means again, and dis- means not or opposite. The root word stays whole.”',
        task: 'Choose the correct spelling for not happy, write again, and disappear (vanish).',
        hints: [
          'Keep the root word whole: un + happy, re + write.',
          'Disappear is dis + appear, so it has one s. Appear itself has two ps: a-p-p-e-a-r.',
          'Unhappy, rewrite and disappear.',
        ],
        success:
          '“Unhappy, rewrite, disappear,” reads Sam. “Prefixes loaded, root words whole.”',
        support:
          'A prefix joins the front of a word without changing the root word’s spelling.',
      },
      {
        sentence:
          'Crate 1: not happy → {a}. Crate 2: write again → {b}. Crate 3: vanish → {c}.',
        sceneLabel: 'Prefix crates on the pier',
        crateLabels: 'un- + happy|re- + write|dis- + appear',
      },
      [
        slot('a', 'Crate 1: un- + happy (not happy)', 'prefix-spelling', {
          unhappy: 'unhappy',
          unhapy: 'unhapy',
          anhappy: 'anhappy',
          unhappie: 'unhappie',
        }),
        slot('b', 'Crate 2: re- + write (write again)', 'prefix-spelling', {
          rewrite: 'rewrite',
          rewite: 'rewite',
          rewright: 'rewright',
          reright: 'reright',
        }),
        slot('c', 'Crate 3: dis- + appear (vanish)', 'prefix-spelling', {
          disappear: 'disappear',
          disapear: 'disapear',
          dissapear: 'dissapear',
          disappeer: 'disappeer',
        }),
      ],
      { a: 'unhapy', b: 'rewite', c: 'disapear' },
      { a: 'unhappy', b: 'rewrite', c: 'disappear' },
    ),
    cargo(
      'homophones',
      {
        id: 'spelling-harbour-l3',
        stage: 4,
        name: 'Their boat, over there',
        story:
          '“There, their and they’re sound the same but mean different things,” says Sam. “Their means belonging to them. There is a place. They’re is short for they are.”',
        task: 'Read the harbour sentences and choose the homophone whose meaning fits each gap.',
        hints: [
          'The boat belongs to the sailors, so it is their boat.',
          'They’re means they are. Try saying they are in the sentence.',
          'Their boat, there is a lighthouse, and they’re going to sail.',
        ],
        success:
          '“Their boat, over there, and they’re sailing!” cheers Sam. “Meaning wins.”',
        support:
          'Homophones sound the same. Use the meaning: their = belonging, there = place, they’re = they are.',
      },
      {
        sentence:
          'The sailors painted {a} boat blue. Look — {b} is a lighthouse at the end of the harbour. I think {c} going to sail at dawn.',
        sceneLabel: 'A boat by the lighthouse',
        crateLabels: '___ boat|___ is|___ going',
      },
      [
        slot('a', 'The sailors painted ___ boat blue', 'homophone-meaning', {
          their: 'their',
          there: 'there',
          theyre: 'they’re',
          theirs: 'theirs',
        }),
        slot('b', 'Look — ___ is a lighthouse', 'homophone-meaning', {
          there: 'there',
          their: 'their',
          theyre: 'they’re',
          theirs: 'theirs',
        }),
        slot('c', 'I think ___ going to sail', 'homophone-meaning', {
          theyre: 'they’re',
          their: 'their',
          there: 'there',
          theirs: 'theirs',
        }),
      ],
      { a: 'there', b: 'their', c: 'their' },
      { a: 'their', b: 'there', c: 'theyre' },
    ),
    cargo(
      'suffix-rules',
      {
        id: 'spelling-harbour-l4',
        stage: 4,
        name: 'When y changes its coat',
        story:
          '“Carry, happy and cry all end with a consonant and y,” says Sam. “Before -ed or -er, the y changes to i. Watch it change its coat!”',
        task: 'Choose the correct spelling for carry + -ed, happy + -er and cry + -ed.',
        hints: [
          'Change the y to i, then add the suffix: carry → carri + ed.',
          'Happy becomes happier, with an i where the y was.',
          'Carried, happier and cried.',
        ],
        success: '“Carried, happier, cried,” nods Sam. “Every y changed to i.”',
        support:
          'Consonant + y at the end: change y to i before adding -ed, -er or -es.',
      },
      {
        sentence:
          'Crate 1: carry + -ed → {a}. Crate 2: happy + -er → {b}. Crate 3: cry + -ed → {c}.',
        sceneLabel: 'Y-to-i crates',
        crateLabels: 'carry + -ed|happy + -er|cry + -ed',
      },
      [
        slot('a', 'Crate 1: carry + -ed', 'suffix-y', {
          carried: 'carried',
          carryed: 'carryed',
          carriedd: 'carriedd',
          caried: 'caried',
        }),
        slot('b', 'Crate 2: happy + -er', 'suffix-y', {
          happier: 'happier',
          happyer: 'happyer',
          hapier: 'hapier',
          happiest: 'happiest',
        }),
        slot('c', 'Crate 3: cry + -ed', 'suffix-y', {
          cried: 'cried',
          cryed: 'cryed',
          criedd: 'criedd',
          cryied: 'cryied',
        }),
      ],
      { a: 'carryed', b: 'happyer', c: 'cryed' },
      { a: 'carried', b: 'happier', c: 'cried' },
    ),
    cargo(
      'word-building-spelling',
      {
        id: 'spelling-harbour-l5',
        stage: 5,
        name: 'Boxes, babies and days',
        story:
          '“Plurals mean more than one,” says Sam. “Box ends with x, so it needs -es. Baby ends with consonant + y, so y changes to i and we add -es. Day ends with vowel + y, so just add -s.”',
        task: 'Choose the correct plural spelling for box, baby and day.',
        hints: [
          'Words ending in x, s, ch or sh usually add -es: boxes.',
          'Baby: change y to i, add -es. Day: the a before y means just add -s.',
          'Boxes, babies and days.',
        ],
        success:
          '“Boxes, babies and days!” calls Sam. “Three plural patterns, all correct.”',
        support:
          'Plural endings: -es after x or s sounds, -ies after consonant + y, and -s after vowel + y.',
      },
      {
        sentence:
          'Crate 1: more than one box → {a}. Crate 2: more than one baby → {b}. Crate 3: more than one day → {c}.',
        sceneLabel: 'Plural crates',
        crateLabels: 'box → many|baby → many|day → many',
      },
      [
        slot('a', 'Crate 1: plural of box', 'plural-ending', {
          boxes: 'boxes',
          boxs: 'boxs',
          boxies: 'boxies',
          boxses: 'boxses',
        }),
        slot('b', 'Crate 2: plural of baby', 'plural-ending', {
          babies: 'babies',
          babys: 'babys',
          babeis: 'babeis',
          babyes: 'babyes',
        }),
        slot('c', 'Crate 3: plural of day', 'plural-ending', {
          days: 'days',
          dayes: 'dayes',
          daies: 'daies',
          dayapostrophe: 'day’s',
        }),
      ],
      { a: 'boxs', b: 'babys', c: 'dayes' },
      { a: 'boxes', b: 'babies', c: 'days' },
    ),
    cargo(
      'homophones',
      {
        id: 'spelling-harbour-l6',
        stage: 5,
        name: 'Too cold for two seals',
        story:
          'Sam shivers. “To, too and two all sound alike. Two is the number 2. Too means also, or more than enough. To goes towards a place. And hear is for ears; here is a place.”',
        task: 'Read the sentences and choose the homophone whose meaning fits each gap.',
        hints: [
          'Sailed towards the island: to. Colder than we want: too.',
          'The number of seals is two. Ears hear the foghorn.',
          'To the island, too cold, two seals, and hear the foghorn.',
        ],
        success:
          '“To, too, two and hear,” laughs Sam. “Four tricky words, all in place.”',
        support:
          'Two is a number, too means also or more than enough, to shows direction. Hear contains ear; here is a place.',
      },
      {
        sentence:
          'We sailed {a} the island. The water was {b} cold for swimming. I can see {c} seals waving. Can you {d} the foghorn?',
        sceneLabel: 'Seals by the island',
        crateLabels: 'sailed ___|___ cold|___ seals|can you ___',
      },
      [
        slot('a', 'We sailed ___ the island', 'homophone-meaning', {
          to: 'to',
          too: 'too',
          two: 'two',
          tow: 'tow',
        }),
        slot('b', 'The water was ___ cold', 'homophone-meaning', {
          too: 'too',
          to: 'to',
          two: 'two',
          toe: 'toe',
        }),
        slot('c', 'I can see ___ seals', 'homophone-meaning', {
          two: 'two',
          to: 'to',
          too: 'too',
          tow: 'tow',
        }),
        slot('d', 'Can you ___ the foghorn?', 'homophone-meaning', {
          hear: 'hear',
          here: 'here',
          heere: 'heere',
          hier: 'hier',
        }),
      ],
      { a: 'too', b: 'to', c: 'to', d: 'here' },
      { a: 'to', b: 'too', c: 'two', d: 'hear' },
    ),
    cargo(
      'suffix-rules',
      {
        id: 'spelling-harbour-l7',
        stage: 6,
        name: 'Four crates before the tide',
        story:
          '“The tide is turning, so four crates quickly!” cries Sam. “Grab doubles its b, smile drops its e, try changes y to i, and hope drops its e — hoping, not hopping.”',
        task: 'Choose the correct spelling for grab + -ed, smile + -ing, try + -ed and hope + -ing.',
        hints: [
          'Grab has a short a, so double the b. Smile and hope drop the e.',
          'Try ends with consonant + y, so y changes to i before -ed.',
          'Grabbed, smiling, tried and hoping.',
        ],
        success:
          '“Grabbed, smiling, tried, hoping!” cheers Sam. “Loaded before the tide.”',
        support:
          'Organise the rules: double after a short vowel, drop a final e, and change consonant + y to i.',
      },
      {
        sentence:
          'Crate 1: grab + -ed → {a}. Crate 2: smile + -ing → {b}. Crate 3: try + -ed → {c}. Crate 4: hope + -ing → {d}.',
        sceneLabel: 'Four suffix crates',
        crateLabels: 'grab + -ed|smile + -ing|try + -ed|hope + -ing',
      },
      [
        slot('a', 'Crate 1: grab + -ed', 'suffix-double', {
          grabbed: 'grabbed',
          grabed: 'grabed',
          grabbedd: 'grabbedd',
          grapt: 'grapt',
        }),
        slot('b', 'Crate 2: smile + -ing', 'suffix-drop-e', {
          smiling: 'smiling',
          smileing: 'smileing',
          smilling: 'smilling',
          smilng: 'smilng',
        }),
        slot('c', 'Crate 3: try + -ed', 'suffix-y', {
          tried: 'tried',
          tryed: 'tryed',
          triedd: 'triedd',
          triied: 'triied',
        }),
        slot('d', 'Crate 4: hope + -ing', 'suffix-drop-e', {
          hoping: 'hoping',
          hopping: 'hopping',
          hopeing: 'hopeing',
          hoppping: 'hoppping',
        }),
      ],
      { a: 'grabed', b: 'smileing', c: 'tryed', d: 'hopping' },
      { a: 'grabbed', b: 'smiling', c: 'tried', d: 'hoping' },
    ),
    make(
      'word-building-spelling',
      'finale-cargo',
      'finale',
      {
        id: 'spelling-harbour-l8',
        stage: 7,
        name: 'Sunrise load or moonlight load',
        story:
          '“Two boats sail tonight,” says Sam. “The Sunrise order is swimming, their, boxes. The Moonlight order is smiling, there, babies. Load one complete order — do not mix the two. Predict: can both orders be correct?”',
        task: 'Choose the Sunrise or Moonlight order card, then load its three correctly spelled crates without mixing orders.',
        hints: [
          'Choose your order first, then check each crate against that order.',
          'Sunrise: swimming, their, boxes. Moonlight words belong to the other boat.',
          'The Sunrise load works — and so does the Moonlight load, smiling, there, babies.',
        ],
        success:
          '“The Sunrise load, swimming, their, boxes,” says Sam. “Ready to sail.”',
        support:
          'Each order is a complete set. Mixing crates from two orders leaves both boats wrong.',
      },
      {
        sentence: '{card}: crate 1 {a}, crate 2 {b}, crate 3 {c}.',
        sceneLabel: 'Two boats, two orders',
        crateLabels: 'verb + -ing|homophone|plural',
      },
      [
        slot(
          'card',
          'Choose your order card',
          'finale-mixed-load',
          {
            sunrise: 'Sunrise load',
            moonlight: 'Moonlight load',
            banana: 'Banana load',
            invisible: 'Invisible load',
          },
          {
            sunrise: 'sunrise',
            moonlight: 'moonlight',
            banana: 'other',
            invisible: 'other',
          },
        ),
        slot(
          'a',
          'Crate 1: verb + -ing',
          'suffix-spelling',
          {
            swimming: 'swimming',
            smiling: 'smiling',
            swiming: 'swiming',
            smileing: 'smileing',
          },
          {
            swimming: 'sunrise',
            smiling: 'moonlight',
            swiming: 'other',
            smileing: 'other',
          },
        ),
        slot(
          'b',
          'Crate 2: homophone',
          'homophone-meaning',
          {
            their: 'their',
            there: 'there',
            theyre: 'they’re',
            theirs: 'theirs',
          },
          {
            their: 'sunrise',
            there: 'moonlight',
            theyre: 'other',
            theirs: 'other',
          },
        ),
        slot(
          'c',
          'Crate 3: plural',
          'plural-ending',
          {
            boxes: 'boxes',
            babies: 'babies',
            boxs: 'boxs',
            babys: 'babys',
          },
          {
            boxes: 'sunrise',
            babies: 'moonlight',
            boxs: 'other',
            babys: 'other',
          },
        ),
      ],
      { card: 'banana', a: 'swiming', b: 'theyre', c: 'boxs' },
      { card: 'sunrise', a: 'swimming', b: 'their', c: 'boxes' },
    ),
  ],
  reviews: [
    cargo(
      'suffix-rules',
      {
        id: 'spelling-harbour-r1',
        stage: 4,
        name: 'Running and dancing crates',
        story:
          '“More suffix crates,” says Sam. “Run doubles its n, dance drops its e, and clap doubles its p.”',
        task: 'Choose the correct spelling for run + -ing, dance + -ing and clap + -ed.',
        hints: [
          'Run and clap have short vowels, so double the last consonant.',
          'Dance ends in e, so drop the e before -ing.',
          'Running, dancing and clapped.',
        ],
        success:
          '“Running, dancing, clapped,” reads Sam. “Suffix rules remembered.”',
        support: 'Double after a short vowel; drop a final e before -ing.',
      },
      {
        sentence:
          'Crate 1: run + -ing → {a}. Crate 2: dance + -ing → {b}. Crate 3: clap + -ed → {c}.',
        sceneLabel: 'Suffix review crates',
        crateLabels: 'run + -ing|dance + -ing|clap + -ed',
      },
      [
        slot('a', 'Crate 1: run + -ing', 'suffix-double', {
          running: 'running',
          runing: 'runing',
          runnning: 'runnning',
          runeeng: 'runeeng',
        }),
        slot('b', 'Crate 2: dance + -ing', 'suffix-drop-e', {
          dancing: 'dancing',
          danceing: 'danceing',
          danccing: 'danccing',
          dansing: 'dansing',
        }),
        slot('c', 'Crate 3: clap + -ed', 'suffix-double', {
          clapped: 'clapped',
          claped: 'claped',
          clappd: 'clappd',
          clapt: 'clapt',
        }),
      ],
      { a: 'runing', b: 'danceing', c: 'claped' },
      { a: 'running', b: 'dancing', c: 'clapped' },
    ),
    cargo(
      'homophones',
      {
        id: 'spelling-harbour-r2',
        stage: 4,
        name: 'Come here and listen',
        story:
          '“Here is a place, hear is for ears,” says Sam. “And too means also. Listen carefully and choose by meaning.”',
        task: 'Read the sentences and choose the homophone whose meaning fits each gap.',
        hints: [
          'Stand in this place: here. Ears hear the gulls.',
          'Too means also: I want to come also.',
          'Come here, hear the gulls, and come too.',
        ],
        success:
          '“Here, hear and too,” nods Sam. “You chose by meaning, not sound.”',
        support:
          'Hear contains ear. Here is a place, like there. Too means also.',
      },
      {
        sentence:
          'Come {a} and stand by me. Can you {b} the gulls crying? I want to come {c}!',
        sceneLabel: 'Gulls over the dock',
        crateLabels: 'come ___|___ the gulls|come ___',
      },
      [
        slot('a', 'Come ___ and stand by me', 'homophone-meaning', {
          here: 'here',
          hear: 'hear',
          heere: 'heere',
          hier: 'hier',
        }),
        slot('b', 'Can you ___ the gulls?', 'homophone-meaning', {
          hear: 'hear',
          here: 'here',
          heere: 'heere',
          hier: 'hier',
        }),
        slot('c', 'I want to come ___!', 'homophone-meaning', {
          too: 'too',
          to: 'to',
          two: 'two',
          toe: 'toe',
        }),
      ],
      { a: 'hear', b: 'here', c: 'to' },
      { a: 'here', b: 'hear', c: 'too' },
    ),
    cargo(
      'word-building-spelling',
      {
        id: 'spelling-harbour-r3',
        stage: 4,
        name: 'Prefixes and wishes',
        story:
          '“Un- means not, re- means again,” says Sam. “And wish ends with sh, so its plural needs -es.”',
        task: 'Choose the correct spelling for not kind, do again, and more than one wish.',
        hints: [
          'Keep the root whole: un + kind, re + do.',
          'Wish ends with an sh sound, so add -es for the plural.',
          'Unkind, redo and wishes.',
        ],
        success:
          '“Unkind, redo, wishes,” says Sam. “Word building at its best.”',
        support:
          'Prefixes join whole root words. Plurals after sh, ch, s or x add -es.',
      },
      {
        sentence:
          'Crate 1: not kind → {a}. Crate 2: do again → {b}. Crate 3: more than one wish → {c}.',
        sceneLabel: 'Word-building crates',
        crateLabels: 'un- + kind|re- + do|wish → many',
      },
      [
        slot('a', 'Crate 1: un- + kind (not kind)', 'prefix-spelling', {
          unkind: 'unkind',
          unkined: 'unkined',
          uncind: 'uncind',
          unkindd: 'unkindd',
        }),
        slot('b', 'Crate 2: re- + do (do again)', 'prefix-spelling', {
          redo: 'redo',
          redoo: 'redoo',
          reedoo: 'reedoo',
          redoe: 'redoe',
        }),
        slot('c', 'Crate 3: plural of wish', 'plural-ending', {
          wishes: 'wishes',
          wishs: 'wishs',
          wishies: 'wishies',
          wishess: 'wishess',
        }),
      ],
      { a: 'unkined', b: 'redoo', c: 'wishs' },
      { a: 'unkind', b: 'redo', c: 'wishes' },
    ),
  ],
  bonus: cargo(
    'word-building-spelling',
    {
      id: 'spelling-harbour-bonus',
      stage: 8,
      name: 'Crates with quiet letters',
      story:
        'Sam lowers his voice. “These crates carry tricky words. Knight has a silent k, thought has the -ough pattern, and island hides a silent s.”',
      task: 'Choose the correct spelling for a brave knight, thought, and an island.',
      hints: [
        'Knight starts with a silent k: k-n-i-g-h-t. Night is the dark time.',
        'Thought is spelled t-h-o-u-g-h-t. Island has a silent s.',
        'Knight, thought and island.',
      ],
      success:
        '“Knight, thought, island,” whispers Sam. “Quiet letters, perfectly loaded.”',
      support:
        'Some letter patterns must be remembered: silent k in knight, -ough in thought, silent s in island.',
    },
    {
      sentence:
        'Crate 1: a brave ___ in armour → {a}. Crate 2: I ___ about it → {b}. Crate 3: land with sea all round → {c}.',
      sceneLabel: 'Tricky spelling crates',
      crateLabels: 'brave ___|I ___ about it|sea all round',
    },
    [
      slot('a', 'Crate 1: a brave ___ in armour', 'silent-letter', {
        knight: 'knight',
        night: 'night',
        knite: 'knite',
        nigt: 'nigt',
      }),
      slot('b', 'Crate 2: I ___ about it', 'silent-letter', {
        thought: 'thought',
        thort: 'thort',
        though: 'though',
        thawt: 'thawt',
      }),
      slot('c', 'Crate 3: land with sea all round', 'silent-letter', {
        island: 'island',
        iland: 'iland',
        iseland: 'iseland',
        eyeland: 'eyeland',
      }),
    ],
    { a: 'night', b: 'thort', c: 'iland' },
    { a: 'knight', b: 'thought', c: 'island' },
  ),
  badges: {
    finish: 'Cargo Loader',
    bounceBack: 'Check the Pattern Star',
    secure: 'Harbour Spelling Master',
  },
  collectible: 'golden harbour whistle',
  recap: [
    'Adding suffixes: double the consonant after a short vowel, drop a final e, and change consonant + y to i.',
    'Homophones sound the same, so choose by meaning: their, there and they’re; to, too and two; here and hear.',
    'Prefixes join whole root words, plurals use -s, -es or -ies, and some words hide silent letters.',
  ],
  sceneNotes:
    'Word-crates are loaded onto Sam’s boat as spellings are chosen, with the lighthouse and harbour behind the dock.',
  controls: (level) =>
    (SPECS.get(level.id)?.slots ?? []).map((s): Control =>
      choice(s.key, s.label, s.options),
    ),
  evaluate: (level, setup) => {
    const spec = SPECS.get(level.id);
    if (!spec) return no('suffix-spelling');
    if (spec.kind === 'cargo') {
      for (const s of spec.slots)
        if (setup[s.key] !== level.solution[s.key])
          return no(replyFor(s, String(setup[s.key])));
      return yes;
    }
    const tags = spec.slots.map(
      (s) => s.tags?.[String(setup[s.key])] ?? 'other',
    );
    if (tags.every((tag) => tag === tags[0] && tag !== 'other')) return yes;
    if (spec.kind === 'finale') {
      const stray = spec.slots.findIndex(
        (s, i) => tags[i] === 'other' && s.key !== 'card',
      );
      if (stray >= 0)
        return no(
          replyFor(spec.slots[stray], String(setup[spec.slots[stray].key])),
        );
      return no('finale-mixed-load');
    }
    // Design: a misspelled crate first, then the card, then a mixed load.
    if (tags.slice(1).includes('other')) return no('design-spelling');
    if (tags[0] === 'other') return no('design-pattern-card');
    return no('design-mixed-pattern');
  },
  describe: (level, setup) =>
    `The sign on Sam's dock reads “${dockSign(level, setup)}”. Loaded on the boat: ${loadedText(level, setup)}`,
  misconceptions: {
    'suffix-double':
      '“Check the doubled letter,” says Sam. “After a short vowel, write the last consonant twice, then add the ending: hopping, stopped.”',
    'suffix-drop-e':
      '“Drop the final e before -ing,” says Sam. “Making and hoping have no e in the middle.”',
    'suffix-y':
      '“Change the y to i first,” says Sam. “Carried, happier and cried all swap y for i.”',
    'suffix-spelling':
      '“Check the suffix rule for that crate,” says Sam. “Swim doubles its m, and smile drops its e.”',
    'homophone-meaning':
      '“Those words sound the same, so choose by meaning,” says Sam. “Read the sentence and ask what it means.”',
    'homophone-other':
      '“That word does not even sound right here,” says Sam. “Say the sentence aloud, then choose the word that fits the sound and the meaning.”',
    'homophone-spelling':
      '“That spelling is not an English word,” says Sam. “Hear has ear inside it, and here is a place.”',
    'suffix-e-letters':
      '“You dropped the e, and that is right,” says Sam. “Now check the other letters. Each one stays the same, and nothing doubles before -ing.”',
    'suffix-y-letters':
      '“You changed the y to i, and that is right,” says Sam. “Now check the other letters and the ending you were asked to add.”',
    'prefix-spelling':
      '“Keep the root word whole after the prefix,” says Sam. “Un + happy, re + write, dis + appear.”',
    'plural-ending':
      '“Check the plural ending,” says Sam. “Boxes and wishes add -es, babies changes y to i, and days just adds -s.”',
    'silent-letter':
      '“That word hides quiet letters,” says Sam. “Remember the silent k in knight, -ough in thought and silent s in island.”',
    'finale-mixed-load':
      '“You have mixed the two orders,” says Sam. “Load one complete order: Sunrise or Moonlight, with all three of its crates.”',
  },
  successLine: (level, setup) =>
    level.mode === 'finale-cargo' && setup.card === 'moonlight'
      ? '“The Moonlight load, smiling, there, babies,” says Sam. “Ready to sail.”'
      : level.success,
  compareEndings: {
    buttonLabel: 'Load the other boat',
    prompt:
      'Predict first: if you loaded the other order, which three crates would change? Then load that different boat.',
    reflection:
      'Both loads have a suffix word, a homophone and a plural. What changed between the Sunrise and Moonlight orders?',
    isDifferent: (first, second) => first.card !== second.card,
    initialSetup: (first) => ({ ...first }),
    describeEnding: (_level, setup) =>
      setup.card === 'moonlight'
        ? 'Moonlight load · smiling, there, babies'
        : 'Sunrise load · swimming, their, boxes',
  },
  design: make(
    'suffix-rules',
    'design-cargo',
    'design',
    {
      id: 'spelling-harbour-design',
      stage: 7,
      name: 'Load a boat your way',
      story:
        '“Design your own load,” says Sam. “Choose a spelling pattern card — double the last letter, drop the e, or change y to i — then load three words that all follow your pattern.”',
      task: 'Choose a pattern card, then choose three correctly spelled words that all follow that pattern. Do not mix patterns.',
      hints: [
        'Choose your pattern first. Then check every word against it.',
        'Hopping, stopped and running all double the last letter.',
        'The double-letter load works — and so do the drop-the-e and y-to-i loads.',
      ],
      success:
        '“Your own boat, loaded by one clear pattern,” says Sam. “Harbour master approved.”',
      support:
        'Organise words by pattern: doubling words, drop-the-e words and y-to-i words each make one coherent load.',
    },
    {
      sentence: '{pattern}: crate 1 {a}, crate 2 {b}, crate 3 {c}.',
      sceneLabel: 'A boat loaded your way',
      crateLabels: 'word crate 1|word crate 2|word crate 3',
    },
    [
      slot(
        'pattern',
        'Choose your pattern card',
        'design-pattern-card',
        {
          double: 'Double the last letter',
          drope: 'Drop the e',
          ytoi: 'Change y to i',
          anywhere: 'Add letters anywhere',
        },
        {
          double: 'double',
          drope: 'drope',
          ytoi: 'ytoi',
          anywhere: 'other',
        },
      ),
      slot(
        'a',
        'Crate 1: first word',
        'design-spelling',
        {
          hopping: 'hopping',
          hoping: 'hoping',
          cried: 'cried',
          hoppping: 'hoppping',
        },
        {
          hopping: 'double',
          hoping: 'drope',
          cried: 'ytoi',
          hoppping: 'other',
        },
      ),
      slot(
        'b',
        'Crate 2: second word',
        'design-spelling',
        {
          stopped: 'stopped',
          smiling: 'smiling',
          tried: 'tried',
          stoped: 'stoped',
        },
        {
          stopped: 'double',
          smiling: 'drope',
          tried: 'ytoi',
          stoped: 'other',
        },
      ),
      slot(
        'c',
        'Crate 3: third word',
        'design-spelling',
        {
          running: 'running',
          dancing: 'dancing',
          happily: 'happily',
          runing: 'runing',
        },
        {
          running: 'double',
          dancing: 'drope',
          happily: 'ytoi',
          runing: 'other',
        },
      ),
    ],
    { pattern: 'double', a: 'hoping', b: 'tried', c: 'runing' },
    { pattern: 'double', a: 'hopping', b: 'stopped', c: 'running' },
  ),
  designMisconceptions: {
    'design-pattern-card':
      '“That is not a spelling pattern,” says Sam. “Choose double the last letter, drop the e, or change y to i.”',
    'design-spelling':
      '“One crate is misspelled,” says Sam. “Check each word letter by letter against its pattern.”',
    'design-mixed-pattern':
      '“You have mixed spelling patterns,” says Sam. “Load three words that all follow the pattern on your card.”',
  },
};
