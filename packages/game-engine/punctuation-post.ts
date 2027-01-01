import { fullStop } from './words';
import { levelsFor } from './level';
import {
  choice,
  no,
  yes,
  type GameDefinition,
  type Level,
  type Setup,
} from './types';

/**
 * Each letter is a sentence with gaps. The learner stamps one mark (or one
 * word form) into every gap. `mark` is what appears in the finished text;
 * `label` is the longer, EAL-friendly wording on the choice button.
 */
type StampOption = readonly [
  value: string,
  label: string,
  mark: string,
  /** The mistake this option shows, when it is not the usual one for the gap. */
  error?: string,
];
interface StampControl {
  readonly key: string;
  readonly label: string;
  readonly error: string;
  readonly options: readonly StampOption[];
}
interface LetterSpec {
  readonly template: string;
  readonly controls: readonly StampControl[];
}

const endMarks = (where: string): StampOption[] => [
  ['full', `. — full stop ${where}`, '.'],
  ['question', `? — question mark ${where}`, '?'],
  ['exclaim', `! — exclamation mark ${where}`, '!'],
];
const listMarks = (where: string): StampOption[] => [
  ['comma', `, — comma ${where}`, ','],
  ['none', `no mark ${where}`, ''],
  ['full', `. — full stop ${where}`, '.'],
];

const SPECS: Readonly<Record<string, LetterSpec>> = {
  'punctuation-post-l1': {
    template:
      'The parcel is ready{gap1} Is it for Grandma{gap2} What a heavy parcel{gap3}',
    controls: [
      {
        key: 'gap1',
        label: 'Gap 1 — after “ready”',
        error: 'end-mark',
        options: endMarks('after “ready”'),
      },
      {
        key: 'gap2',
        label: 'Gap 2 — after “Grandma”',
        error: 'question-mark',
        options: [
          ['question', '? — question mark after “Grandma”', '?'],
          ['full', '. — full stop after “Grandma”', '.'],
          ['exclaim', '! — exclamation mark after “Grandma”', '!'],
        ],
      },
      {
        key: 'gap3',
        label: 'Gap 3 — after “parcel”',
        error: 'exclamation-mark',
        options: [
          ['exclaim', '! — exclamation mark after “parcel”', '!'],
          ['question', '? — question mark after “parcel”', '?'],
          ['full', '. — full stop after “parcel”', '.'],
        ],
      },
    ],
  },
  'punctuation-post-l2': {
    template: 'We packed string{gap1} tape{gap2} labels and stamps{gap3}',
    controls: [
      {
        key: 'gap1',
        label: 'Gap 1 — after “string”',
        error: 'list-comma',
        options: listMarks('after “string”'),
      },
      {
        key: 'gap2',
        label: 'Gap 2 — after “tape”',
        error: 'list-comma',
        options: [
          ['none', 'no mark after “tape”', ''],
          ['comma', ', — comma after “tape”', ','],
          ['full', '. — full stop after “tape”', '.'],
        ],
      },
      {
        key: 'gap3',
        label: 'Gap 3 — after “stamps”',
        error: 'end-mark',
        options: endMarks('after “stamps”'),
      },
    ],
  },
  'punctuation-post-l3': {
    template: '{gap1}Mind the puddle{gap2} called Pippa{gap3}',
    controls: [
      {
        key: 'gap1',
        label: 'Gap 1 — before “Mind”',
        error: 'speech-marks',
        options: [
          ['open', '“ — opening speech marks before “Mind”', '“'],
          ['none', 'no mark before “Mind”', ''],
          ['close', '” — closing speech marks before “Mind”', '”'],
        ],
      },
      {
        key: 'gap2',
        label: 'Gap 2 — after “puddle”',
        error: 'speech-comma',
        options: [
          ['comma-close', ',” — comma and closing speech marks', ',”'],
          ['close', '” — closing speech marks only', '”'],
          ['full-close', '.” — full stop and closing speech marks', '.”'],
        ],
      },
      {
        key: 'gap3',
        label: 'Gap 3 — after “Pippa”',
        error: 'end-mark',
        options: endMarks('after “Pippa”'),
      },
    ],
  },
  'punctuation-post-l4': {
    template:
      'Can you carry this parcel{gap1} Yes, I can{gap2} How heavy it is{gap3}',
    controls: [
      {
        key: 'gap1',
        label: 'Gap 1 — after “parcel”',
        error: 'question-mark',
        options: [
          ['full', '. — full stop after “parcel”', '.'],
          ['question', '? — question mark after “parcel”', '?'],
          ['exclaim', '! — exclamation mark after “parcel”', '!'],
        ],
      },
      {
        key: 'gap2',
        label: 'Gap 2 — after “can”',
        error: 'end-mark',
        options: endMarks('after “can”'),
      },
      {
        key: 'gap3',
        label: 'Gap 3 — after “is”',
        error: 'exclamation-mark',
        options: [
          ['question', '? — question mark after “is”', '?'],
          ['exclaim', '! — exclamation mark after “is”', '!'],
          ['full', '. — full stop after “is”', '.'],
        ],
      },
    ],
  },
  'punctuation-post-l5': {
    template: 'The {gap1} nest is empty because {gap2} flown away{gap3}',
    controls: [
      {
        key: 'gap1',
        label: 'Gap 1 — whose nest?',
        error: 'possession-apostrophe',
        options: [
          ['one', 'pigeon’s — one pigeon owns the nest', 'pigeon’s'],
          ['plain', 'pigeons — more than one pigeon, no owner', 'pigeons'],
          ['many', 'pigeons’ — many pigeons own the nest', 'pigeons’'],
        ],
      },
      {
        key: 'gap2',
        label: 'Gap 2 — short for “it has”',
        error: 'contraction-apostrophe',
        options: [
          ['its-belonging', 'its — belonging to it', 'its'],
          ['its-short', 'it’s — short for “it has”', 'it’s'],
          ['it-s', 'it s — with a space', 'it s'],
        ],
      },
      {
        key: 'gap3',
        label: 'Gap 3 — after “away”',
        error: 'end-mark',
        options: endMarks('after “away”'),
      },
    ],
  },
  'punctuation-post-l6': {
    template: 'Pippa cooed{gap1} {gap2}he stamps are ready{gap3}',
    controls: [
      {
        key: 'gap1',
        label: 'Gap 1 — after “cooed”',
        error: 'speech-comma',
        options: [
          ['comma', ', — comma after “cooed”', ','],
          ['full', '. — full stop after “cooed”', '.'],
          ['none', 'no mark after “cooed”', ''],
        ],
      },
      {
        key: 'gap2',
        label: 'Gap 2 — start of the spoken words',
        error: 'capital-letter',
        options: [
          ['open-capital', '“T — speech marks and a capital T', '“T'],
          ['open-small', '“t — speech marks and a small t', '“t'],
          ['capital', 'T — capital T, no speech marks', 'T', 'speech-marks'],
        ],
      },
      {
        key: 'gap3',
        label: 'Gap 3 — end of the spoken words',
        error: 'speech-marks',
        options: [
          ['full-close', '.” — full stop inside the speech marks', '.”'],
          ['close-full', '”. — full stop outside the speech marks', '”.'],
          ['close', '” — closing speech marks only', '”'],
        ],
      },
    ],
  },
  'punctuation-post-l7': {
    template:
      'Is the gate on {gap1} Lane open{gap2} We deliver there on {gap3}{gap4}',
    controls: [
      {
        key: 'gap1',
        label: 'Gap 1 — the name of the lane',
        error: 'capital-letter',
        options: [
          ['river', 'River — capital R for a name', 'River'],
          ['small-river', 'river — small r', 'river'],
          ['all-river', 'RIVER — every letter a capital', 'RIVER'],
        ],
      },
      {
        key: 'gap2',
        label: 'Gap 2 — after “open”',
        error: 'question-mark',
        options: [
          ['question', '? — question mark after “open”', '?'],
          ['exclaim', '! — exclamation mark after “open”', '!'],
          ['full', '. — full stop after “open”', '.'],
        ],
      },
      {
        key: 'gap3',
        label: 'Gap 3 — the day of the week',
        error: 'capital-letter',
        options: [
          ['small-monday', 'monday — small m', 'monday'],
          ['monday', 'Monday — capital M for a day', 'Monday'],
          ['all-monday', 'MONDAY — every letter a capital', 'MONDAY'],
        ],
      },
      {
        key: 'gap4',
        label: 'Gap 4 — after the day',
        error: 'end-mark',
        options: endMarks('at the end'),
      },
    ],
  },
  'punctuation-post-l8': {
    template: 'The {gap1} {gap2} are by the door{gap3}\nMeaning: {meaning}',
    controls: [
      {
        key: 'gap1',
        label: 'Gap 1 — who owns them?',
        error: 'possession-apostrophe',
        options: [
          ['one-cat', 'cat’s — apostrophe before the s', 'cat’s'],
          ['many-cats', 'cats’ — apostrophe after the s', 'cats’'],
          ['plain-cats', 'cats — no apostrophe', 'cats'],
        ],
      },
      {
        key: 'gap2',
        label: 'Gap 2 — the bowls',
        error: 'possession-apostrophe',
        options: [
          ['bowls', 'bowls — plain plural, no apostrophe', 'bowls'],
          ['bowl-owns', 'bowl’s — one bowl owns something', 'bowl’s'],
          ['bowls-own', 'bowls’ — the bowls own something', 'bowls’'],
        ],
      },
      {
        key: 'gap3',
        label: 'Gap 3 — after “door”',
        error: 'end-mark',
        options: endMarks('after “door”'),
      },
      {
        key: 'meaning',
        label: 'Meaning — what does your sentence say?',
        error: 'finale-meaning',
        options: [
          ['one-cat', 'One cat owns the bowls', 'one cat owns the bowls'],
          [
            'many-cats',
            'More than one cat owns the bowls',
            'more than one cat owns the bowls',
          ],
          ['bowls-own-cat', 'The bowls own a cat', 'the bowls own a cat'],
        ],
      },
    ],
  },
  'punctuation-post-r1': {
    template:
      'The letters are sorted{gap1} Where is the big parcel{gap2} What a busy morning{gap3}',
    controls: [
      {
        key: 'gap1',
        label: 'Gap 1 — after “sorted”',
        error: 'end-mark',
        options: endMarks('after “sorted”'),
      },
      {
        key: 'gap2',
        label: 'Gap 2 — after “parcel”',
        error: 'question-mark',
        options: [
          ['exclaim', '! — exclamation mark after “parcel”', '!'],
          ['question', '? — question mark after “parcel”', '?'],
          ['full', '. — full stop after “parcel”', '.'],
        ],
      },
      {
        key: 'gap3',
        label: 'Gap 3 — after “morning”',
        error: 'exclamation-mark',
        options: [
          ['full', '. — full stop after “morning”', '.'],
          ['exclaim', '! — exclamation mark after “morning”', '!'],
          ['question', '? — question mark after “morning”', '?'],
        ],
      },
    ],
  },
  'punctuation-post-r2': {
    template:
      'We need pens{gap1} paper and string because {gap2} making labels{gap3}',
    controls: [
      {
        key: 'gap1',
        label: 'Gap 1 — after “pens”',
        error: 'list-comma',
        options: listMarks('after “pens”'),
      },
      {
        key: 'gap2',
        label: 'Gap 2 — short for “we are”',
        error: 'contraction-apostrophe',
        options: [
          ['were', 'were — past tense, no apostrophe', 'were'],
          ['we-are', 'we’re — short for “we are”', 'we’re'],
          ['wer-e', 'wer’e — apostrophe in the wrong place', 'wer’e'],
        ],
      },
      {
        key: 'gap3',
        label: 'Gap 3 — after “labels”',
        error: 'end-mark',
        options: endMarks('after “labels”'),
      },
    ],
  },
  'punctuation-post-r3': {
    template: '{gap1}The post has arrived{gap2} sang Pippa{gap3}',
    controls: [
      {
        key: 'gap1',
        label: 'Gap 1 — before “The”',
        error: 'speech-marks',
        options: [
          ['none', 'no mark before “The”', ''],
          ['open', '“ — opening speech marks before “The”', '“'],
          ['close', '” — closing speech marks before “The”', '”'],
        ],
      },
      {
        key: 'gap2',
        label: 'Gap 2 — after “arrived”',
        error: 'speech-marks',
        options: [
          [
            'comma-close',
            ',” — comma and closing speech marks',
            ',”',
            'exclamation-mark',
          ],
          [
            'exclaim-close',
            '!” — exclamation mark inside the speech marks',
            '!”',
          ],
          ['close', '” — closing speech marks only', '”'],
        ],
      },
      {
        key: 'gap3',
        label: 'Gap 3 — after “Pippa”',
        error: 'end-mark',
        options: endMarks('after “Pippa”'),
      },
    ],
  },
  'punctuation-post-bonus': {
    template: 'Pippa asked{gap1} {gap2}ave you seen {gap3} parcel{gap4}',
    controls: [
      {
        key: 'gap1',
        label: 'Gap 1 — after “asked”',
        error: 'speech-comma',
        options: [
          ['full', '. — full stop after “asked”', '.'],
          ['comma', ', — comma after “asked”', ','],
          ['none', 'no mark after “asked”', ''],
        ],
      },
      {
        key: 'gap2',
        label: 'Gap 2 — start of the question',
        error: 'capital-letter',
        options: [
          ['open-small', '“h — speech marks and a small h', '“h'],
          ['open-capital', '“H — speech marks and a capital H', '“H'],
          ['capital', 'H — capital H, no speech marks', 'H', 'speech-marks'],
        ],
      },
      {
        key: 'gap3',
        label: 'Gap 3 — whose parcel?',
        error: 'possession-apostrophe',
        options: [
          ['sam-owns', 'Sam’s — Sam owns the parcel', 'Sam’s'],
          ['sams', 'Sams — no apostrophe', 'Sams'],
          ['sams-own', 'Sams’ — many Sams own the parcel', 'Sams’'],
        ],
      },
      {
        key: 'gap4',
        label: 'Gap 4 — end of the question',
        error: 'question-mark',
        options: [
          ['close', '” — closing speech marks only', '”'],
          ['full-close', '.” — full stop inside the speech marks', '.”'],
          [
            'question-close',
            '?” — question mark inside the speech marks',
            '?”',
          ],
        ],
      },
    ],
  },
  'punctuation-post-design': {
    template: '{greeting}\n{list}\n{speech}',
    controls: [
      {
        key: 'greeting',
        label: 'Greeting — first line of your postcard',
        error: 'design-greeting',
        options: [
          ['grandma', 'Dear Grandma,', 'Dear Grandma,'],
          ['uncle', 'Dear Uncle Tom,', 'Dear Uncle Tom,'],
          ['lower', 'dear Grandma,', 'dear Grandma,'],
          ['no-comma', 'Dear Grandma', 'Dear Grandma'],
        ],
      },
      {
        key: 'list',
        label: 'List — what you packed',
        error: 'design-list',
        options: [
          [
            'socks',
            'I packed socks, a hat and a book.',
            'I packed socks, a hat and a book.',
          ],
          [
            'pens',
            'I packed pens, paper and string.',
            'I packed pens, paper and string.',
          ],
          [
            'no-commas',
            'I packed socks a hat and a book.',
            'I packed socks a hat and a book.',
          ],
          [
            'no-stop',
            'I packed socks, a hat and a book',
            'I packed socks, a hat and a book',
          ],
        ],
      },
      {
        key: 'speech',
        label: 'Speech — what Pippa cooed',
        error: 'design-speech',
        options: [
          [
            'trip',
            'Pippa cooed, “Have a lovely trip!”',
            'Pippa cooed, “Have a lovely trip!”',
          ],
          [
            'arrived',
            '“We have arrived!” cooed Pippa.',
            '“We have arrived!” cooed Pippa.',
          ],
          [
            'small',
            'Pippa cooed “have a lovely trip!”',
            'Pippa cooed “have a lovely trip!”',
          ],
          [
            'outside',
            'Pippa cooed, “Have a lovely trip”!',
            'Pippa cooed, “Have a lovely trip”!',
          ],
        ],
      },
    ],
  },
};

/** The finished letter, postcard or message with the chosen stamps in place. */
export function renderPostText(level: Level, setup: Setup): string {
  const spec = SPECS[level.id];
  if (!spec) return 'A letter is waiting on the counter for its stamps.';
  let text = spec.template;
  for (const control of spec.controls) {
    const chosen = control.options.find(
      ([value]) => value === setup[control.key],
    );
    text = text.replace(`{${control.key}}`, chosen ? chosen[2] : '…');
  }
  return text;
}

/** Short stamp faces for the scene, one per control, in order. */
export function postMarks(level: Level, setup: Setup): string[] {
  const spec = SPECS[level.id];
  if (!spec) return [];
  return spec.controls.map((control) => {
    const chosen = control.options.find(
      ([value]) => value === setup[control.key],
    );
    const mark = chosen ? chosen[2] : '…';
    return mark === ''
      ? 'none'
      : mark.length > 9
        ? mark.slice(0, 8) + '…'
        : mark;
  });
}

const end = levelsFor('end-marks', 'stamp');
const commas = levelsFor('commas-apostrophes', 'stamp');
const speech = levelsFor('speech-marks', 'stamp');

export const punctuationPost: GameDefinition = {
  id: 'punctuation-post',
  title: 'The Punctuation Post',
  genre: 'Post office punctuation editing',
  setting:
    'A busy pigeon post office with letters, parcels, rubber stamps and a big red postbox.',
  role: 'Punctuation stamper',
  guide: {
    name: 'Pippa',
    description:
      'a pigeon postmaster with a tiny cap, a satchel of letters and a tray of punctuation stamps',
  },
  intro: [
    'Coo! I am Pippa, postmaster of this post office. Mind the parcels, please.',
    'Our letters have lost their punctuation. Without stamps, nobody knows if a sentence is telling, asking or shouting with joy.',
    'Stamp the right marks into the gaps: end marks, commas, apostrophes and speech marks. Then the letters can fly.',
  ],
  invitation: 'Pick up the stamp tray',
  mission:
    'Punctuate Pippa’s letters and messages so every one can be delivered.',
  testLabel: 'Post the letter',
  skills: [
    {
      id: 'end-marks',
      label: 'Choose full stops, question marks and exclamation marks',
      objective:
        'End statements with a full stop, questions with a question mark and strong feelings with an exclamation mark, and use capital letters for names and days.',
      mechanic:
        'Stamp an end mark into the gap at the end of each sentence, and choose capital letters where a name or day needs one.',
      evidence:
        'Matches each end mark to the sentence type and capitalises names and days of the week.',
    },
    {
      id: 'commas-apostrophes',
      label: 'Use commas in lists and apostrophes correctly',
      objective:
        'Put commas between items in a list, use an apostrophe for a shortened word (contraction), and place the apostrophe to show who owns something (possession).',
      mechanic:
        'Stamp commas into list gaps and choose the word form with the apostrophe in the right place.',
      evidence:
        'Separates list items with commas and distinguishes contraction apostrophes from possession apostrophes.',
    },
    {
      id: 'speech-marks',
      label: 'Punctuate direct speech',
      objective:
        'Wrap spoken words in speech marks, start them with a capital letter, and put the comma or end mark inside the closing speech marks.',
      mechanic:
        'Stamp opening and closing speech marks, the capital letter and the mark inside the speech.',
      evidence:
        'Punctuates direct speech with speech marks, a capital letter and correctly placed commas and end marks.',
    },
  ],
  levels: [
    end(
      {
        id: 'punctuation-post-l1',
        stage: 2,
        name: 'Three stamps for three sentences',
        story:
          'Pippa slides a letter across the counter. “One sentence tells, one asks, and one is full of surprise. Stamp each ending.”',
        task: 'Stamp the end mark for each sentence: telling, asking, then surprised.',
        hints: [
          'A telling sentence ends with a full stop. A question ends with a question mark.',
          '“Is it for Grandma” is asking something, so it needs a question mark.',
          'Full stop after “ready”, question mark after “Grandma”, exclamation mark after “parcel”.',
        ],
        success:
          '“Telling, asking, surprised!” coos Pippa. “Every stamp in its place.”',
        support:
          'Ask yourself: is the sentence telling, asking, or showing a strong feeling? The answer chooses the mark.',
      },
      { form: 'letter' },
      { gap1: 'question', gap2: 'full', gap3: 'full' },
      { gap1: 'full', gap2: 'question', gap3: 'exclaim' },
    ),
    commas(
      {
        id: 'punctuation-post-l2',
        stage: 3,
        name: 'String, tape and labels',
        story:
          '“A packing list!” says Pippa. “Without commas, the string and tape run into one long word.”',
        task: 'Stamp commas between the things in the list, and end the sentence.',
        hints: [
          'Commas separate the things in a list: string, tape, labels and stamps.',
          'You need a comma after “string” and after “tape”, but not before “and”.',
          'Comma, comma, then a full stop at the end.',
        ],
        success:
          '“String, tape, labels and stamps,” reads Pippa. “A list you can follow.”',
        support:
          'In a list, put a comma after each thing except the last two, which are joined by “and”.',
      },
      { form: 'list' },
      { gap1: 'none', gap2: 'none', gap3: 'question' },
      { gap1: 'comma', gap2: 'comma', gap3: 'full' },
    ),
    speech(
      {
        id: 'punctuation-post-l3',
        stage: 4,
        name: 'Mind the puddle, please',
        story:
          'A warning note for the delivery pigeons. “These are my exact words,” says Pippa. “Wrap them in speech marks.”',
        task: 'Stamp the opening speech marks, the comma and closing speech marks, and the end mark.',
        hints: [
          'Speech marks go around the exact words that were spoken.',
          'When “called Pippa” follows the speech, a comma sits inside the closing speech marks.',
          'Opening speech marks, then comma and closing speech marks, then a full stop.',
        ],
        success:
          '“Mind the puddle,” called Pippa — and every pigeon hops over it.',
        support:
          'Opening speech marks before the first spoken word, closing speech marks after the last one.',
      },
      { form: 'note' },
      { gap1: 'none', gap2: 'close', gap3: 'question' },
      { gap1: 'open', gap2: 'comma-close', gap3: 'full' },
    ),
    end(
      {
        id: 'punctuation-post-l4',
        stage: 4,
        name: 'How heavy is it?',
        story:
          'A parcel for the hill village. “Read the message,” says Pippa. “Which sentence is asking, and which is amazed?”',
        task: 'Stamp the end mark for the question, the answer and the amazed sentence.',
        hints: [
          '“Can you carry this parcel” asks for an answer, so it is a question.',
          '“How heavy it is” shows a strong feeling, not a question.',
          'Question mark, full stop, then exclamation mark.',
        ],
        success:
          '“A question, an answer and a gasp,” laughs Pippa, lifting the parcel with two wings.',
        support:
          'Look at the word order. “How heavy is it?” asks a question, but “How heavy it is!” shows strong feeling.',
      },
      { form: 'message' },
      { gap1: 'full', gap2: 'question', gap3: 'full' },
      { gap1: 'question', gap2: 'full', gap3: 'exclaim' },
    ),
    commas(
      {
        id: 'punctuation-post-l5',
        stage: 5,
        name: 'One pigeon, empty nest',
        story:
          '“One pigeon lives in that nest, and it has flown away,” says Pippa. “Two apostrophes, two different jobs.”',
        task: 'Choose the word that shows one pigeon owns the nest, the short form of “it has”, and the end mark.',
        hints: [
          'One owner: the apostrophe goes before the s — pigeon’s nest.',
          '“It has” shortens to it’s, with the apostrophe where the missing letters were.',
          'Pigeon’s, it’s, then a full stop.',
        ],
        success:
          '“The pigeon’s nest, and it’s flown away,” says Pippa. “Both apostrophes earning their keep.”',
        support:
          'Apostrophes do two jobs: showing belonging (the pigeon’s nest) and showing missing letters (it’s = it has).',
      },
      { form: 'note' },
      { gap1: 'plain', gap2: 'its-belonging', gap3: 'question' },
      { gap1: 'one', gap2: 'its-short', gap3: 'full' },
    ),
    speech(
      {
        id: 'punctuation-post-l6',
        stage: 5,
        name: 'The stamps are ready',
        story:
          'Pippa is announcing the morning post. “My words come after ‘cooed’ this time,” she says. “Watch the capital letter.”',
        task: 'Stamp the comma after “cooed”, the speech marks with a capital T, and the ending inside the speech marks.',
        hints: [
          'A comma comes before the speech marks when the speaking word comes first.',
          'Spoken words start with a capital letter, even in the middle of a sentence.',
          'Comma, then “T, then full stop inside the closing speech marks.',
        ],
        success: 'Pippa cooed, “The stamps are ready.” And indeed they are.',
        support:
          'Pattern to remember: Pippa cooed, “Capital letter … full stop inside.”',
      },
      { form: 'message' },
      { gap1: 'none', gap2: 'open-small', gap3: 'close-full' },
      { gap1: 'comma', gap2: 'open-capital', gap3: 'full-close' },
    ),
    end(
      {
        id: 'punctuation-post-l7',
        stage: 6,
        name: 'River Lane on Monday',
        story:
          '“An address and a delivery day,” says Pippa. “Names and days are important, so they wear capital letters.”',
        task: 'Choose the capital letters for the lane and the day, and stamp the question mark and full stop.',
        hints: [
          'Names of places and days of the week start with a capital letter.',
          '“Is the gate … open” is a question, so it ends with a question mark.',
          'River, question mark, Monday, full stop.',
        ],
        success:
          '“River Lane on Monday,” says Pippa, stamping the delivery book. “Capitals in all the right places.”',
        support:
          'Capital letters are for the start of sentences, names of people and places, and days of the week.',
      },
      { form: 'letter' },
      {
        gap1: 'small-river',
        gap2: 'full',
        gap3: 'small-monday',
        gap4: 'question',
      },
      { gap1: 'river', gap2: 'question', gap3: 'monday', gap4: 'full' },
    ),
    {
      id: 'punctuation-post-l8',
      stage: 7,
      skill: 'commas-apostrophes',
      mode: 'finale-owners',
      name: 'Whose bowls by the door?',
      story:
        '“A note about some bowls,” says Pippa. “Move one apostrophe and the owner changes! Predict: can this sentence mean two different things?”',
      task: 'Punctuate the sentence so it is correct, then choose the meaning your punctuation makes. The bowls need no apostrophe.',
      goal: { form: 'note' },
      start: {
        gap1: 'plain-cats',
        gap2: 'bowl-owns',
        gap3: 'question',
        meaning: 'one-cat',
      },
      solution: {
        gap1: 'one-cat',
        gap2: 'bowls',
        gap3: 'full',
        meaning: 'one-cat',
      },
      hints: [
        'The apostrophe shows who owns the bowls. Before the s means one cat; after the s means more than one.',
        'The bowls own nothing, so “bowls” takes no apostrophe, and the sentence is telling, not asking.',
        'Cat’s bowls with “one cat owns the bowls” works — and cats’ bowls with the other meaning works too.',
      ],
      success: 'One cat, two bowls, and an apostrophe that says so.',
      support:
        'Cat’s = one cat owns it. Cats’ = more than one cat owns it. Your meaning must match your apostrophe.',
    },
  ],
  reviews: [
    end(
      {
        id: 'punctuation-post-r1',
        stage: 4,
        name: 'A busy morning sorting',
        story:
          '“Another letter, same three jobs,” says Pippa. “Telling, asking, and full of feeling.”',
        task: 'Stamp the end mark for each of the three sentences.',
        hints: [
          'The first sentence tells you something. The second asks something.',
          '“What a busy morning” shows a strong feeling.',
          'Full stop, question mark, exclamation mark.',
        ],
        success: '“Sorted, asked and celebrated,” coos Pippa.',
        support:
          'Telling, asking or feeling? Let the sentence choose its mark.',
      },
      { form: 'letter' },
      { gap1: 'question', gap2: 'full', gap3: 'full' },
      { gap1: 'full', gap2: 'question', gap3: 'exclaim' },
    ),
    commas(
      {
        id: 'punctuation-post-r2',
        stage: 4,
        name: 'Pens, paper and string',
        story:
          '“We are making labels,” says Pippa. “That ‘we are’ can shrink, and the list needs its comma.”',
        task: 'Stamp the list comma, choose the short form of “we are”, and end the sentence.',
        hints: [
          'A comma separates pens from paper in the list.',
          '“We are” shortens to we’re — the apostrophe replaces the missing a.',
          'Comma, we’re, full stop.',
        ],
        success:
          '“Pens, paper and string, because we’re making labels,” reads Pippa.',
        support:
          'Were is a past-tense word. We’re is we are with letters missing.',
      },
      { form: 'list' },
      { gap1: 'none', gap2: 'were', gap3: 'question' },
      { gap1: 'comma', gap2: 'we-are', gap3: 'full' },
    ),
    speech(
      {
        id: 'punctuation-post-r3',
        stage: 4,
        name: 'Post has arrived at last',
        story:
          'Pippa sings the good news. “My exact words, with the excitement inside the speech marks,” she says.',
        task: 'Stamp the opening speech marks, the excited ending inside the speech, and the final full stop.',
        hints: [
          'The spoken words need opening speech marks before “The”.',
          'Pippa is excited, so an exclamation mark sits inside the closing speech marks.',
          'Opening speech marks, exclamation mark and closing speech marks, then a full stop.',
        ],
        success: '“The post has arrived!” sang Pippa, to great applause.',
        support:
          'When speech ends with ! or ?, that mark stays inside the speech marks.',
      },
      { form: 'note' },
      { gap1: 'none', gap2: 'comma-close', gap3: 'exclaim' },
      { gap1: 'open', gap2: 'exclaim-close', gap3: 'full' },
    ),
  ],
  bonus: speech(
    {
      id: 'punctuation-post-bonus',
      stage: 8,
      name: 'Sam and the missing parcel',
      story:
        '“A question inside speech marks, and a parcel that belongs to Sam,” says Pippa. “Four stamps for our best stamper.”',
      task: 'Stamp the comma, the speech marks with a capital H, Sam’s parcel, and the question ending.',
      hints: [
        'A comma follows “asked”, and the spoken question starts with a capital letter.',
        'The parcel belongs to Sam, so it is Sam’s parcel.',
        'Comma, “H, Sam’s, then question mark inside the closing speech marks.',
      ],
      success:
        'Pippa asked, “Have you seen Sam’s parcel?” It was under the counter all along.',
      support:
        'Combine the patterns: asked, “Capital … ?” and an apostrophe for belonging.',
    },
    { form: 'message' },
    {
      gap1: 'none',
      gap2: 'open-small',
      gap3: 'sams',
      gap4: 'close',
    },
    {
      gap1: 'comma',
      gap2: 'open-capital',
      gap3: 'sam-owns',
      gap4: 'question-close',
    },
  ),
  badges: {
    finish: 'Post Office Finisher',
    bounceBack: 'Careful Stamper Star',
    secure: 'Chief Punctuation Postmaster',
  },
  collectible: 'golden punctuation stamp',
  recap: [
    'Full stop for telling, question mark for asking, exclamation mark for strong feeling.',
    'Commas separate things in a list. Apostrophes show missing letters (it’s) or belonging (the pigeon’s nest).',
    'Speech marks wrap the exact words: Pippa cooed, “Capital letter first, mark inside.”',
  ],
  sceneNotes:
    'The letter sits on the post office counter and each chosen stamp appears in its gap and on the stamp tray, while Pippa the pigeon watches beside the red postbox.',
  controls: (level) => {
    const spec = SPECS[level.id];
    if (!spec) return [];
    return spec.controls.map((control) =>
      choice(
        control.key,
        control.label,
        Object.fromEntries(
          control.options.map(([value, label]) => [value, label]),
        ),
      ),
    );
  },
  evaluate: (level, setup) => {
    if (level.mode === 'design-postcard') {
      if (setup.greeting !== 'grandma' && setup.greeting !== 'uncle')
        return no('design-greeting');
      if (setup.list !== 'socks' && setup.list !== 'pens')
        return no('design-list');
      if (setup.speech !== 'trip' && setup.speech !== 'arrived')
        return no('design-speech');
      return yes;
    }
    if (level.mode === 'finale-owners') {
      if (setup.gap2 !== 'bowls') return no('possession-apostrophe');
      if (setup.gap3 !== 'full') return no('end-mark');
      if (setup.gap1 === 'plain-cats') return no('possession-apostrophe');
      if (setup.gap1 !== setup.meaning) return no('finale-meaning');
      return yes;
    }
    const spec = SPECS[level.id];
    if (!spec) return no('end-mark');
    for (const control of spec.controls)
      if (setup[control.key] !== level.solution[control.key]) {
        const stamp = control.options.find(
          ([value]) => value === setup[control.key],
        );
        return no(stamp?.[3] ?? control.error);
      }
    return yes;
  },
  describe: (level, setup) =>
    `Your punctuated ${String(level.goal.form ?? 'letter')} reads: ${fullStop(renderPostText(level, setup).replace(/\n/g, ' '))} Pippa checks every stamp before it flies.`,
  misconceptions: {
    'end-mark':
      '“That sentence is telling us something,” says Pippa. “A telling sentence ends with a full stop.”',
    'question-mark':
      '“That sentence asks something,” says Pippa. “Questions end with a question mark — or keep it inside the speech marks.”',
    'exclamation-mark':
      '“That sentence is full of strong feeling,” says Pippa. “Give it an exclamation mark.”',
    'capital-letter':
      '“Capital letters, please,” says Pippa. “Names, days and the first word of speech start with one capital. The other letters stay small.”',
    'list-comma':
      '“Commas keep the list tidy,” says Pippa. “Put one between each thing, except before ‘and’.”',
    'contraction-apostrophe':
      '“The apostrophe shows missing letters,” says Pippa. “It’s is it has, and we’re is we are.”',
    'possession-apostrophe':
      '“Check who owns it,” says Pippa. “One owner takes ’s, more than one owner takes s’, and a plain plural takes no apostrophe.”',
    'speech-marks':
      '“Speech marks wrap the exact words,” says Pippa. “Opening marks before, closing marks after, with the end mark inside.”',
    'speech-comma':
      '“A comma links the speech to the speaker,” says Pippa. “Cooed, ‘…’ or ‘…,’ called Pippa.”',
    'finale-meaning':
      '“Your meaning does not match your apostrophe,” says Pippa. “Cat’s is one cat; cats’ is more than one.”',
  },
  successLine: (level, setup) =>
    level.mode === 'finale-owners' && setup.gap1 === 'many-cats'
      ? 'More than one cat shares these bowls — the apostrophe after the s says so.'
      : level.success,
  compareEndings: {
    buttonLabel: 'Move the apostrophe',
    prompt:
      'Predict first: if the apostrophe moves to the other side of the s, who owns the bowls then? Then build that different sentence.',
    reflection:
      'Both sentences are punctuated correctly. What changed, and what stayed the same?',
    isDifferent: (first, second) => first.gap1 !== second.gap1,
    initialSetup: (first) => ({ ...first }),
    describeEnding: (_level, setup) =>
      setup.gap1 === 'many-cats'
        ? 'Cats’ bowls · more than one cat owns them'
        : 'Cat’s bowls · one cat owns them',
  },
  design: {
    id: 'punctuation-post-design',
    stage: 7,
    skill: 'speech-marks',
    mode: 'design-postcard',
    name: 'Design your own postcard',
    story:
      '“Design a postcard to send from the post office,” says Pippa. “Choose a greeting, a packing list and a line of speech — every line correctly punctuated.”',
    task: 'Choose a greeting with a capital letter and a comma, a list with commas and a full stop, and speech with marks and a capital letter. More than one postcard works.',
    goal: { form: 'postcard' },
    start: { greeting: 'lower', list: 'no-commas', speech: 'small' },
    solution: { greeting: 'grandma', list: 'socks', speech: 'trip' },
    hints: [
      'A greeting starts with a capital letter and ends with a comma: Dear Grandma,',
      'A list needs commas between the things and a full stop at the end.',
      'Dear Grandma, the socks list, and Pippa cooed, “Have a lovely trip!” — or mix other correct lines.',
    ],
    success:
      '“A postcard Pippa herself would post,” coos Pippa. “Every line punctuated.”',
    support:
      'Check each line on its own: greeting, list, then speech. Each line must be correct by itself.',
  },
  designMisconceptions: {
    'design-greeting':
      '“A greeting needs a capital letter and a comma,” says Pippa. “Dear Grandma, — like that.”',
    'design-list':
      '“Your list needs commas between the things and a full stop at the end,” says Pippa.',
    'design-speech':
      '“Speech needs speech marks, a capital letter and its end mark inside,” says Pippa.',
  },
};
