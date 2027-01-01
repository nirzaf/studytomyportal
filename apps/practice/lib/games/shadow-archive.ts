import { levelsFor } from './level';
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

/**
 * Grade 7 English (Sri Lanka), Workbook Unit 08, Wonders Around Us:
 * the past continuous in statements, negatives, questions and short answers.
 * Every time refers to yesterday morning.
 */

export interface Frame {
  readonly time: string;
  /** A literal description of what the film shows, never the target sentence. */
  readonly shows: string;
}
export interface VerbForms {
  readonly base: string;
  readonly past: string;
  readonly ing: string;
}
export interface Strip {
  readonly subject: string;
  readonly plural: boolean;
  /** The printed action, already in its -ing form. */
  readonly action: string;
  /** Whether the action was happening at the strip's time. */
  readonly happening: boolean;
}
export interface Exchange {
  readonly verb: VerbForms;
  readonly object: string;
  readonly happening: boolean;
  readonly label: string;
}

export type ArchiveData =
  | {
      readonly mode: 'focus';
      readonly reel: string;
      readonly subject: string;
      readonly plural: boolean;
      readonly verb: VerbForms;
      readonly object: string;
      readonly frames: readonly Frame[];
      readonly target: string;
    }
  | {
      readonly mode: 'verify';
      readonly reel: string;
      readonly time: string;
      readonly cameras: readonly [string, string];
      readonly strips: readonly [Strip, Strip];
    }
  | {
      readonly mode: 'ask';
      readonly reel: string;
      readonly time: string;
      readonly subject: string;
      readonly plural: boolean;
      readonly pronoun: string;
      readonly shows: string;
      /** One action set, or two for the finale with the requested one first. */
      readonly exchanges: readonly Exchange[];
    };

const ID = 'shadow-archive';
export const DATA: Readonly<Record<string, ArchiveData>> = {
  [`${ID}-l1`]: {
    mode: 'focus',
    reel: 'shutters',
    subject: 'Mira',
    plural: false,
    verb: { base: 'open', past: 'opened', ing: 'opening' },
    object: 'the shutters',
    frames: [
      {
        time: '09:02',
        shows:
          'Cards fanned across the desk. Mira’s hands move between two piles.',
      },
      {
        time: '09:05',
        shows:
          'The shutters are half apart. Mira’s hands grip both handles and a strip of light reaches the desk.',
      },
      {
        time: '09:08',
        shows:
          'A lens on a cloth. Mira’s hand circles a soft rag on the glass.',
      },
    ],
    target: '09:05',
  },
  [`${ID}-l2`]: {
    mode: 'verify',
    reel: 'lamp',
    time: '09:10',
    cameras: [
      'Mira stands with a lamp held above her head, the flame lit.',
      'The twins kneel beside a folded screen. Their hands rest on it and its feet stay flat on the floor.',
    ],
    strips: [
      {
        subject: 'Mira',
        plural: false,
        action: 'holding a lamp',
        happening: true,
      },
      {
        subject: 'The twins',
        plural: true,
        action: 'lifting the screen',
        happening: false,
      },
    ],
  },
  [`${ID}-l3`]: {
    mode: 'focus',
    reel: 'cloth',
    subject: 'The twins',
    plural: true,
    verb: { base: 'stretch', past: 'stretched', ing: 'stretching' },
    object: 'the cloth',
    frames: [
      {
        time: '09:12',
        shows:
          'A white cloth between the twins grows smaller as its corners come together.',
      },
      {
        time: '09:16',
        shows:
          'The twins stand apart, pulling a white cloth flat across a wooden frame.',
      },
      {
        time: '09:20',
        shows:
          'The twins carry two folding seats towards the back of the room.',
      },
    ],
    target: '09:16',
  },
  [`${ID}-l4`]: {
    mode: 'verify',
    reel: 'cord',
    time: '09:23',
    cameras: [
      'Side camera: the twins knot a thin cord to a folded paper bird.',
      'Overhead camera: Mira draws on a plan with a pencil, both hands on the desk. Closed scissors lie on the shelf.',
    ],
    strips: [
      {
        subject: 'The twins',
        plural: true,
        action: 'tying a cord',
        happening: true,
      },
      {
        subject: 'Mira',
        plural: false,
        action: 'cutting the wings',
        happening: false,
      },
    ],
  },
  [`${ID}-l5`]: {
    mode: 'ask',
    reel: 'handprints',
    time: '09:26',
    subject: 'the twins',
    plural: true,
    pronoun: 'they',
    shows:
      'A wide shot: both twins sit on the bench with their hands in their laps. The paper bird hangs across the room.',
    exchanges: [
      {
        verb: { base: 'wave', past: 'waved', ing: 'waving' },
        object: 'the bird',
        happening: false,
        label: 'the bird',
      },
    ],
  },
  [`${ID}-l6`]: {
    mode: 'focus',
    reel: 'wheel',
    subject: 'Mira',
    plural: false,
    verb: { base: 'wind', past: 'wound', ing: 'winding' },
    object: 'the cord around the wheel',
    frames: [
      {
        time: '09:28',
        shows: 'Mira lays the cord along a ruler beside a wooden wheel.',
      },
      {
        time: '09:30',
        shows:
          'Mira lowers the wheel onto a wooden stand. The cord lies loose on the table.',
      },
      {
        time: '09:32',
        shows:
          'A coil of cord grows on the wheel as Mira’s hand travels round it.',
      },
    ],
    target: '09:32',
  },
  [`${ID}-l7`]: {
    mode: 'verify',
    reel: 'curtain',
    time: '09:35',
    cameras: [
      '09:34: Mira’s hand is on the handle and the wheel is turning. The twins stand still. 09:35: Mira has stepped back and the handle has stopped.',
      '09:35: the twins each hold one side of the curtain and draw it apart.',
    ],
    strips: [
      {
        subject: 'Mira',
        plural: false,
        action: 'turning the handle',
        happening: false,
      },
      {
        subject: 'The twins',
        plural: true,
        action: 'opening the curtain',
        happening: true,
      },
    ],
  },
  [`${ID}-l8`]: {
    mode: 'ask',
    reel: 'flight',
    time: '09:36',
    subject: 'Mira',
    plural: false,
    pronoun: 'she',
    shows:
      'First camera: a bird-shaped shadow crosses the screen. Second camera: Mira’s hand turns the handle and the curtain is tied open.',
    exchanges: [
      {
        verb: { base: 'turn', past: 'turned', ing: 'turning' },
        object: 'the handle',
        happening: true,
        label: 'the handle',
      },
      {
        verb: { base: 'pull', past: 'pulled', ing: 'pulling' },
        object: 'the curtain',
        happening: false,
        label: 'the curtain',
      },
    ],
  },
  [`${ID}-r1`]: {
    mode: 'focus',
    reel: 'lake',
    subject: 'The twins',
    plural: true,
    verb: { base: 'tap', past: 'tapped', ing: 'tapping' },
    object: 'the rim',
    frames: [
      {
        time: '10:02',
        shows: 'The twins set a shallow glass tray on the table.',
      },
      { time: '10:04', shows: 'Water falls from a jug into the tray.' },
      {
        time: '10:06',
        shows:
          'Fingertips touch the edge of the tray and circles spread across the water.',
      },
    ],
    target: '10:06',
  },
  [`${ID}-r2`]: {
    mode: 'verify',
    reel: 'rain',
    time: '10:08',
    cameras: [
      'Mira holds a silver sheet in both hands and it ripples. Silver specks dance in the light.',
      'The twins stand with empty hands beside a jug with its lid sealed.',
    ],
    strips: [
      {
        subject: 'Mira',
        plural: false,
        action: 'shaking the sheet',
        happening: true,
      },
      {
        subject: 'The twins',
        plural: true,
        action: 'pouring water',
        happening: false,
      },
    ],
  },
  [`${ID}-r3`]: {
    mode: 'ask',
    reel: 'mirror',
    time: '10:10',
    subject: 'the twins',
    plural: true,
    pronoun: 'they',
    shows:
      'Both twins hold an angled mirror. One edge rises in their hands and a patch of light moves across the wall.',
    exchanges: [
      {
        verb: { base: 'tilt', past: 'tilted', ing: 'tilting' },
        object: 'the mirror',
        happening: true,
        label: 'the mirror',
      },
    ],
  },
  [`${ID}-bonus`]: {
    mode: 'ask',
    reel: 'fan',
    time: '10:12',
    subject: 'Mira',
    plural: false,
    pronoun: 'she',
    shows:
      'A paper fan lies folded on the bench. Mira shakes a leafy branch with both hands and the leaves move.',
    exchanges: [
      {
        verb: { base: 'use', past: 'used', ing: 'using' },
        object: 'the fan',
        happening: false,
        label: 'the fan',
      },
    ],
  },
};

export function archiveData(level: Level): ArchiveData {
  const data = DATA[level.id];
  if (!data) throw new Error(`No archive data for ${level.id}`);
  return data;
}

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const helperFor = (plural: boolean) => (plural ? 'were' : 'was');
const formWord = (verb: VerbForms, form: unknown) =>
  form === 'past' ? verb.past : form === 'ing' ? verb.ing : verb.base;

/** The exchange an Ask setup is about. */
export const chosenExchange = (
  data: Extract<ArchiveData, { mode: 'ask' }>,
  setup: Setup,
) => data.exchanges[setup.action === 'curtain' ? 1 : 0];

/** The caption or captions the projector shows for a setup. */
export function captions(data: ArchiveData, setup: Setup): string[] {
  if (data.mode === 'focus')
    return [
      `${data.subject} ${setup.helper} ${formWord(data.verb, setup.form)} ${data.object} at ${setup.time}.`,
    ];
  if (data.mode === 'verify')
    return data.strips.map((strip, i) => {
      const helper = String(setup[`s${i + 1}Helper`]);
      const not = setup[`s${i + 1}Not`] === 'not' ? ' not' : '';
      return `${strip.subject} ${helper}${not} ${strip.action}.`;
    });
  const exchange = chosenExchange(data, setup);
  const verb = formWord(exchange.verb, setup.form);
  const helper = String(setup.helper);
  const question =
    setup.order === 'before'
      ? `${capital(helper)} ${data.subject} ${verb} ${exchange.object}?`
      : `${capital(data.subject)} ${helper} ${verb} ${exchange.object}?`;
  const reply = `${setup.answer === 'yes' ? 'Yes' : 'No'}, ${data.pronoun} ${String(setup.ending)}.`;
  return [question, reply];
}

const SPECIFIC: Readonly<Record<string, string>> = {
  'archive-l1-opened':
    'Mira is doing the opening. Let us see her in the middle of it.',
  'archive-l2-screen':
    'Their hands are ready. The screen is still resting on its feet.',
  'archive-l3-folding':
    'The cloth is getting smaller in that frame. Find the moment it spreads out.',
  'archive-l4-scissors':
    'The scissors stayed on the shelf. Look at Mira’s hands.',
  'archive-l5-laps':
    'Their hands are in their laps. Could either be waving the bird?',
  'archive-l6-wound':
    'Mira wound the cord describes the event. This caption needs the action in progress after was.',
  'archive-l7-minute':
    'That belongs to 09:34. At 09:35 there is space between her hand and the handle.',
  'archive-l8-curtain':
    'That tells us about the curtain. Investigate the part connected to the wheel.',
  'archive-r1-falling':
    'Water is falling into the tray. Look for fingertips touching its edge.',
  'archive-r2-lid': 'Check the jug’s lid.',
  'archive-r3-edge': 'Trace the rising edge in their hands.',
  'archive-bonus-fan': 'Look where the fan lies.',
};

function judgeFocus(
  short: string,
  data: Extract<ArchiveData, { mode: 'focus' }>,
  setup: Setup,
): Verdict {
  if (setup.time !== data.target) {
    if (short === 'l3' && setup.time === '09:12')
      return no('archive-l3-folding');
    if (short === 'r1' && setup.time === '10:04')
      return no('archive-r1-falling');
    return no('archive-time');
  }
  if (setup.helper !== helperFor(data.plural)) return no('archive-agree');
  if (setup.form !== 'ing') {
    if (short === 'l1' && setup.form === 'past') return no('archive-l1-opened');
    if (short === 'l6' && setup.form === 'past') return no('archive-l6-wound');
    return no('archive-verb');
  }
  return yes;
}

function judgeVerify(
  short: string,
  data: Extract<ArchiveData, { mode: 'verify' }>,
  setup: Setup,
): Verdict {
  for (const [i, strip] of data.strips.entries()) {
    if (setup[`s${i + 1}Helper`] !== helperFor(strip.plural))
      return no('archive-agree');
    const positive = setup[`s${i + 1}Not`] === 'keep';
    if (positive !== strip.happening) {
      if (short === 'l2' && i === 1 && positive) return no('archive-l2-screen');
      if (short === 'l4' && i === 1 && positive)
        return no('archive-l4-scissors');
      if (short === 'l7' && i === 0 && positive) return no('archive-l7-minute');
      if (short === 'r2' && i === 1 && positive) return no('archive-r2-lid');
      return no('archive-time');
    }
  }
  return yes;
}

function judgeAsk(
  short: string,
  data: Extract<ArchiveData, { mode: 'ask' }>,
  setup: Setup,
): Verdict {
  const exchange = chosenExchange(data, setup);
  const helper = helperFor(data.plural);
  const grammar = (): Verdict => {
    if (setup.order !== 'before') return no('archive-order');
    if (setup.helper !== helper) return no('archive-agree');
    if (setup.form !== 'ing') return no('archive-verb');
    return yes;
  };
  const ending = (answer: unknown) =>
    answer === 'yes' ? helper : `${helper}n’t`;
  if (exchange !== data.exchanges[0]) {
    const form = grammar();
    if (!form.ok) return form;
    if (setup.ending !== ending(setup.answer)) return no('archive-reply');
    if (short === 'l8') return no('archive-l8-curtain');
  }
  const form = grammar();
  if (!form.ok) return form;
  const answer = exchange.happening ? 'yes' : 'no';
  if (setup.answer !== answer) {
    if (short === 'l5') return no('archive-l5-laps');
    if (short === 'r3') return no('archive-r3-edge');
    if (short === 'bonus') return no('archive-bonus-fan');
    return no('archive-time');
  }
  if (setup.ending !== ending(answer)) return no('archive-reply');
  return yes;
}

const focus = levelsFor('focus', 'focus');
const verify = levelsFor('verify', 'verify');
const ask = levelsFor('ask', 'ask');

const helperOptions = { was: 'was', were: 'were' };

export const shadowArchive: GameDefinition = {
  id: 'shadow-archive',
  title: 'The Shadow Archive',
  genre: 'Visual mystery',
  setting:
    'A school gallery where, yesterday, a giant bird seemed to fly across a wall in a room with every window closed.',
  role: 'Film restorer',
  guide: {
    name: 'Dinu',
    description:
      'the museum’s curious keeper, with a box of silent films and unreliable captions',
  },
  intro: [
    'Yesterday morning a giant bird seemed to fly across the gallery wall.',
    'The visitors saw a bird. The windows were closed. Can you show me what was going on?',
    'Use yesterday’s pictures to rebuild the story.',
  ],
  invitation: 'Open the film tin',
  mission:
    'Match eight captions to yesterday’s films and explain how the shadow flew.',
  testLabel: 'Restore the frame',
  skills: [
    {
      id: 'focus',
      label: 'Describe an action in progress',
      objective:
        'Use a past time, the right helper and the -ing form to describe an ongoing action.',
      mechanic: 'Scrub to a frame, fit the helper verb and develop a caption.',
      evidence:
        'The chosen time, helper and action reproduce the requested event on film.',
    },
    {
      id: 'verify',
      label: 'Check what was and was not happening',
      objective:
        'Place not after the right form of be when the evidence contradicts a claim.',
      mechanic:
        'Synchronise two camera views and repair two claims about the same moment.',
      evidence:
        'Both captions are true at the time shown and agree with their subjects.',
    },
    {
      id: 'ask',
      label: 'Ask and answer about the past',
      objective:
        'Ask a past continuous question with the helper first and give a matching short answer.',
      mechanic:
        'Reorder an interview strip, choose the action form and build the witness’s reply.',
      evidence:
        'The question investigates the requested event and the reply fits the evidence.',
    },
  ],
  levels: [
    focus(
      {
        id: `${ID}-l1`,
        stage: 2,
        name: 'The bright rectangle',
        story: 'We need the moment the light first came through.',
        task: 'Find the shutter job. Build a caption for Mira’s action at that moment.',
        hints: [
          'Find the moving shutters.',
          'One person takes was here.',
          'At 09:05 use was opening.',
        ],
        success: 'Now we know how the room filled with light.',
        support:
          'Three pictures show a closed, a half-open and a fully open shutter. The middle one is enlarged: she is in the middle of opening them.',
      },
      {},
      { time: '09:02', helper: 'were', form: 'past' },
      { time: '09:05', helper: 'was', form: 'ing' },
    ),
    verify(
      {
        id: `${ID}-l2`,
        stage: 3,
        name: 'The first two labels',
        story: 'Holding something ready and lifting it can look very similar.',
        task: 'Make both labels true at 09:10. Keep the printed actions.',
        hints: [
          'Check the lamp first.',
          'The twins need were.',
          'Keep was holding. Use were not lifting.',
        ],
        success: 'One action was happening. The other had yet to start.',
        support:
          'A line is drawn at floor height, and a close-up shows the screen’s feet still resting on the floor.',
      },
      {},
      { s1Helper: 'were', s1Not: 'not', s2Helper: 'was', s2Not: 'keep' },
      { s1Helper: 'was', s1Not: 'keep', s2Helper: 'were', s2Not: 'not' },
    ),
    focus(
      {
        id: `${ID}-l3`,
        stage: 4,
        name: 'The white wall',
        story: 'The wall in the photograph has a little seam down the middle.',
        task: 'Find when the twins were making the cloth taut. Caption that frame.',
        hints: [
          'Watch the two ends of the cloth.',
          'The twins are two people.',
          'Choose 09:16 and were stretching.',
        ],
        success: 'The wall was really a screen.',
        support:
          'A measuring line shows the distance between the twins’ hands in each picture. It is widest at one time.',
      },
      {},
      { time: '09:20', helper: 'was', form: 'base' },
      { time: '09:16', helper: 'were', form: 'ing' },
    ),
    verify(
      {
        id: `${ID}-l4`,
        stage: 4,
        name: 'The still wings',
        story: 'A pair of scissors proves very little on its own.',
        task: 'Make the two labels agree with the cameras at 09:23.',
        hints: [
          'Trace the cord to the hands.',
          'Which tool was lying still?',
          'Use were tying and was not cutting.',
        ],
        success: 'The bird had a cord attached.',
        support:
          'A patterned line links each person to the tool in their hands. One tool has no line.',
      },
      {},
      { s1Helper: 'was', s1Not: 'not', s2Helper: 'were', s2Not: 'keep' },
      { s1Helper: 'were', s1Not: 'keep', s2Helper: 'was', s2Not: 'not' },
    ),
    ask(
      {
        id: `${ID}-l5`,
        stage: 5,
        name: 'The first theory',
        story: 'A visitor thinks the twins waved the bird by hand.',
        task: 'Ask me about the twins’ action in that frame. Build my reply from the picture.',
        hints: [
          'Move the helper ahead of the twins.',
          'Use were and the ongoing form of wave.',
          'Ask: Were the twins waving the bird? Reply: No, they weren’t.',
        ],
        success: 'That rules out waving it by hand.',
        support:
          'A model turns “They were sitting” into “Were they sitting?” and shows the matching short answer, “Yes, they were.”',
      },
      {},
      {
        helper: 'was',
        order: 'after',
        form: 'past',
        answer: 'yes',
        ending: 'was',
      },
      {
        helper: 'were',
        order: 'before',
        form: 'ing',
        answer: 'no',
        ending: 'weren’t',
      },
    ),
    focus(
      {
        id: `${ID}-l6`,
        stage: 5,
        name: 'Follow the thread',
        story: 'Which frame shows the cord actually going round the wheel?',
        task: 'Follow the thread and describe Mira’s movement at that time.',
        hints: [
          'Find the growing coil.',
          'Keep was and add the ongoing form.',
          'At 09:32 use was winding.',
        ],
        success: 'We found the other end of the bird’s cord.',
        support:
          'The wheel is magnified at each time. Wind rhymes with find: the coil grows in one frame only.',
      },
      {},
      { time: '09:30', helper: 'was', form: 'past' },
      { time: '09:32', helper: 'was', form: 'ing' },
    ),
    verify(
      {
        id: `${ID}-l7`,
        stage: 6,
        name: 'A minute too early',
        story: 'Both reports sound convincing. Check the minute on each.',
        task: 'Repair both strips for 09:35. You can replay the previous minute.',
        hints: [
          'Freeze both clocks together.',
          'At 09:35 the handle is still.',
          'Choose was not turning and were opening.',
        ],
        success: 'The earlier caption was accurate one minute ago.',
        support:
          'The two minutes are stacked one above the other, with a bracket round the later pair.',
      },
      {},
      { s1Helper: 'was', s1Not: 'keep', s2Helper: 'were', s2Not: 'not' },
      { s1Helper: 'was', s1Not: 'not', s2Helper: 'were', s2Not: 'keep' },
    ),
    ask(
      {
        id: `${ID}-l8`,
        stage: 7,
        name: 'The flight',
        story:
          'The shadow moves exactly when the wheel moves. Who set it going?',
        task: 'Ask about Mira’s action on the wheel’s handle at 09:36. Answer from the second camera.',
        hints: [
          'Follow the cord to the handle.',
          'Begin with Was Mira.',
          'Ask: Was Mira turning the handle? Reply: Yes, she was.',
        ],
        success: 'The turning wheel drew the bird through the light!',
        support:
          'A close-up of the hand on the handle lines up with the exact frame where the shadow crosses the screen.',
      },
      {},
      {
        action: 'curtain',
        helper: 'were',
        order: 'after',
        form: 'past',
        answer: 'no',
        ending: 'weren’t',
      },
      {
        action: 'handle',
        helper: 'was',
        order: 'before',
        form: 'ing',
        answer: 'yes',
        ending: 'was',
      },
    ),
  ],
  reviews: [
    focus(
      {
        id: `${ID}-r1`,
        stage: 4,
        name: 'The glass lake',
        story: 'Find the ripple.',
        task: 'Caption the twins’ tapping action.',
        hints: [
          'Find the ripples.',
          'Two people take were.',
          'Use 10:06 and were tapping.',
        ],
        success: 'There’s our ripple!',
        support:
          'The fingers are enlarged in each picture. Only one frame shows them touching the rim.',
      },
      {},
      { time: '10:02', helper: 'was', form: 'base' },
      { time: '10:06', helper: 'were', form: 'ing' },
    ),
    verify(
      {
        id: `${ID}-r2`,
        stage: 4,
        name: 'False rain',
        story: 'What made that shower?',
        task: 'Repair both claims for 10:08.',
        hints: [
          'Watch the hands.',
          'The jug is sealed.',
          'Use was shaking and were not pouring.',
        ],
        success: 'It only looked like rain.',
        support:
          'The silver sheet and the jug’s lid are magnified side by side.',
      },
      {},
      { s1Helper: 'were', s1Not: 'not', s2Helper: 'were', s2Not: 'keep' },
      { s1Helper: 'was', s1Not: 'keep', s2Helper: 'were', s2Not: 'not' },
    ),
    ask(
      {
        id: `${ID}-r3`,
        stage: 4,
        name: 'The mirror',
        story: 'Watch the angled glass.',
        task: 'Ask and answer about the twins and the mirror.',
        hints: [
          'Start with the helper.',
          'Use were.',
          'Ask with tilting. Reply: Yes, they were.',
        ],
        success: 'They steered the light.',
        support:
          'Three pictures show the mirror at changing angles while the twins hold it.',
      },
      {},
      {
        helper: 'was',
        order: 'after',
        form: 'base',
        answer: 'no',
        ending: 'wasn’t',
      },
      {
        helper: 'were',
        order: 'before',
        form: 'ing',
        answer: 'yes',
        ending: 'were',
      },
    ),
  ],
  bonus: ask(
    {
      id: `${ID}-bonus`,
      stage: 8,
      name: 'The silent fan',
      story: 'The leaves are moving!',
      task: 'Ask and answer about Mira’s fan.',
      hints: [
        'Check her hands.',
        'Start with Was Mira.',
        'Use using. Reply: No, she wasn’t.',
      ],
      success: 'Another illusion explained!',
      support:
        'The folded fan on the bench is outlined, away from Mira’s hands.',
    },
    {},
    {
      helper: 'were',
      order: 'after',
      form: 'past',
      answer: 'yes',
      ending: 'were',
    },
    {
      helper: 'was',
      order: 'before',
      form: 'ing',
      answer: 'no',
      ending: 'wasn’t',
    },
  ),
  misconceptions: {
    'archive-time':
      'Freeze the requested moment. What can the hands be seen doing?',
    'archive-agree': 'Read the subject. Is it one person or the twins?',
    'archive-verb': 'After the helper, use the form ending in -ing.',
    'archive-order': 'Begin the question with the helper.',
    'archive-reply':
      'Check what happened. Match the helper to the pronoun. For a negative answer choose wasn’t or weren’t.',
    ...SPECIFIC,
  },
  badges: {
    finish: 'Film Restorer',
    bounceBack: 'Second Look',
    secure: 'Archive Detective',
  },
  collectible: 'film strip',
  recap: [
    'Find the exact moment: the past continuous describes an action in progress at a past time.',
    'Match was or were to the subject, add not for something that was not happening, and use the -ing form.',
    'Move the helper to the front to ask. Match the helper to the subject in your answer. “Were you painting?” “Yes, I was.”',
  ],
  sceneNotes:
    'Silent black-and-white film frames with original characters Mira and the twins. Each frame carries a literal caption and still movement traces, so a muted still frame shows every clue. Captions are built automatically with capitals and punctuation from one phrase table.',
  controls: (level, setup) => {
    const data = archiveData(level);
    if (data.mode === 'focus')
      return [
        choice(
          'time',
          'Time mark',
          Object.fromEntries(
            data.frames.map((frame) => [frame.time, frame.time]),
          ),
        ),
        choice('helper', 'Helper verb', helperOptions),
        choice('form', 'Verb form', {
          base: data.verb.base,
          past: data.verb.past,
          ing: data.verb.ing,
        }),
      ];
    if (data.mode === 'verify')
      return data.strips.flatMap((strip, i): Control[] => [
        choice(
          `s${i + 1}Helper`,
          `${strip.subject} … ${strip.action}: helper`,
          helperOptions,
        ),
        choice(
          `s${i + 1}Not`,
          `${strip.subject} … ${strip.action}: positive or negative`,
          {
            keep: 'Keep positive',
            not: 'Add not',
          },
        ),
      ]);
    const exchange = chosenExchange(data, setup);
    const out: Control[] = [];
    if (data.exchanges.length > 1)
      out.push(
        choice(
          'action',
          'Ask about',
          Object.fromEntries(
            data.exchanges.map((item, i) => [
              i === 0 ? 'handle' : 'curtain',
              `${item.verb.base} ${item.object}`,
            ]),
          ),
        ),
      );
    out.push(
      choice('helper', 'Helper', helperOptions),
      choice('order', 'Helper position', {
        before: `Before “${data.subject}”`,
        after: `After “${data.subject}”`,
      }),
      choice('form', 'Verb form', {
        base: `${exchange.verb.base} ${exchange.object}`,
        past: `${exchange.verb.past} ${exchange.object}`,
        ing: `${exchange.verb.ing} ${exchange.object}`,
      }),
      choice('answer', 'Reply', { yes: 'Yes', no: 'No' }),
      choice('ending', `Reply ending after “${data.pronoun}”`, {
        was: 'was',
        were: 'were',
        'wasn’t': 'wasn’t',
        'weren’t': 'weren’t',
      }),
    );
    return out;
  },
  evaluate: (level, setup) => {
    const data = archiveData(level);
    const short = level.id.slice(ID.length + 1);
    if (data.mode === 'focus') return judgeFocus(short, data, setup);
    if (data.mode === 'verify') return judgeVerify(short, data, setup);
    return judgeAsk(short, data, setup);
  },
  describe: (level, setup) => {
    const data = archiveData(level);
    const text = captions(data, setup);
    if (data.mode === 'focus') {
      const frame = data.frames.find((item) => item.time === setup.time);
      return `Film at ${String(setup.time)}: ${frame?.shows ?? ''} Caption: “${text[0]}”`;
    }
    if (data.mode === 'verify')
      return `Two cameras at ${data.time}. ${data.cameras.join(' ')} Labels: “${text[0]}” and “${text[1]}”`;
    return `Film at ${data.time}: ${data.shows} Interview strip: “${text[0]}” Reply: “${text[1]}”`;
  },
};
