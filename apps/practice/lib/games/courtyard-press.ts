import { levelsFor } from './level';
import {
  choice,
  no,
  yes,
  type GameDefinition,
  type Level,
  type Setup,
  type Verdict,
} from './types';
import { spokenList } from './words';

/**
 * Grade 8 English (Sri Lanka), Unit 01, Plan the Work, Work the Plan:
 * reading plans, negotiating appointments and sequencing instructions.
 * The week has six periods: Monday to Wednesday, morning and afternoon.
 */

export const PERIODS = [
  'Monday morning',
  'Monday afternoon',
  'Tuesday morning',
  'Tuesday afternoon',
  'Wednesday morning',
  'Wednesday afternoon',
] as const;

/** Period labels by slot number, 1 (Monday morning) to 6 (Wednesday afternoon). */
export const periodLabel = (slot: number): string =>
  PERIODS[slot - 1] ?? `period ${slot}`;

export interface PressJob {
  /** The job as printed on its card, in base form. */
  readonly label: string;
  /** A shorter label that fits on a diary card in the scene. */
  readonly short: string;
  /** Which little drawing the scene puts on the card. */
  readonly icon: string;
}

export interface PressNote {
  readonly text: string;
  /** A later signed change, written in ink over the pencil plan. */
  readonly ink?: boolean;
}

export type PressData =
  | {
      readonly mode: 'diary';
      readonly desk: string;
      readonly clipping: string;
      readonly jobs: readonly PressJob[];
      readonly notes: readonly PressNote[];
      /** The slot each job belongs in, in the listed order. */
      readonly answer: readonly number[];
    }
  | {
      readonly mode: 'reply';
      readonly desk: string;
      readonly clipping: string;
      readonly guest: string;
      readonly invitation: string;
      /** The invited slot. The guest is free then. */
      readonly invited: number;
      /** Your two existing bookings. Every other period is free. */
      readonly jobs: readonly (PressJob & { readonly slot: number })[];
      /** The guest's only later openings. */
      readonly openings: readonly number[];
      /** The meeting must be before this slot, when one is agreed. */
      readonly deadline?: number;
    }
  | {
      readonly mode: 'sequence';
      readonly desk: string;
      readonly clipping: string;
      readonly cards: readonly PressJob[];
      readonly notes: readonly PressNote[];
      /** Ordering rules as [earlier card, later card] index pairs, in note order. */
      readonly rules: readonly (readonly [number, number])[];
    };

const ID = 'courtyard-press';
export const DATA: Readonly<Record<string, PressData>> = {
  [`${ID}-l1`]: {
    mode: 'diary',
    desk: 'The artist’s desk',
    clipping: 'sketch',
    jobs: [
      {
        label: 'sketch the courtyard',
        short: 'Sketch courtyard',
        icon: 'sketch',
      },
      {
        label: 'choose a headline',
        short: 'Choose headline',
        icon: 'headline',
      },
    ],
    notes: [
      {
        text: 'I’ll sketch the courtyard on Monday afternoon. On Wednesday morning I’ll choose a headline.',
      },
    ],
    answer: [2, 5],
  },
  [`${ID}-l2`]: {
    mode: 'reply',
    desk: 'The illustrator’s desk',
    clipping: 'cover',
    guest: 'The illustrator',
    invitation: 'Can we meet on Tuesday morning to choose a cover?',
    invited: 3,
    jobs: [
      { label: 'check the ink', short: 'Check the ink', icon: 'ink', slot: 1 },
      {
        label: 'file the sketches',
        short: 'File sketches',
        icon: 'file',
        slot: 4,
      },
    ],
    openings: [5, 6],
  },
  [`${ID}-l3`]: {
    mode: 'diary',
    desk: 'The photo desk',
    clipping: 'photograph',
    jobs: [
      {
        label: 'take the team photograph',
        short: 'Team photograph',
        icon: 'photo',
      },
      { label: 'write its caption', short: 'Write caption', icon: 'caption' },
    ],
    notes: [
      {
        text: 'The team meets on Tuesday afternoon. Take their photograph then. Write its caption the following morning.',
      },
    ],
    answer: [4, 5],
  },
  [`${ID}-l4`]: {
    mode: 'reply',
    desk: 'The writer’s desk',
    clipping: 'interview',
    guest: 'The writer',
    invitation: 'Could we meet on Monday afternoon to edit the interview?',
    invited: 2,
    jobs: [
      { label: 'draw the map', short: 'Draw the map', icon: 'map', slot: 2 },
      {
        label: 'check the names',
        short: 'Check names',
        icon: 'names',
        slot: 3,
      },
    ],
    openings: [3, 4, 6],
  },
  [`${ID}-l5`]: {
    mode: 'sequence',
    desk: 'The proof desk',
    clipping: 'title',
    cards: [
      { label: 'print the proof', short: 'Print proof', icon: 'proof' },
      { label: 'choose the story', short: 'Choose story', icon: 'story' },
      { label: 'add its title', short: 'Add title', icon: 'title' },
      { label: 'check the title', short: 'Check title', icon: 'check' },
    ],
    notes: [
      {
        text: 'Before adding a title, choose the story. Check the title after adding it. Print only after checking.',
      },
    ],
    rules: [
      [1, 2],
      [2, 3],
      [3, 0],
    ],
  },
  [`${ID}-l6`]: {
    mode: 'diary',
    desk: 'The artist’s desk',
    clipping: 'portrait',
    jobs: [
      { label: 'collect drawings', short: 'Collect drawings', icon: 'collect' },
      {
        label: 'select the portrait',
        short: 'Select portrait',
        icon: 'portrait',
      },
      { label: 'return the folder', short: 'Return folder', icon: 'folder' },
    ],
    notes: [
      {
        text: 'Collect the drawings on Monday morning. Select the portrait that afternoon. Return the folder on Wednesday afternoon.',
      },
      {
        text: 'Move only the portrait selection to the morning after collection.',
        ink: true,
      },
    ],
    answer: [1, 3, 6],
  },
  [`${ID}-l7`]: {
    mode: 'reply',
    desk: 'The printer’s desk',
    clipping: 'proof',
    guest: 'The printer',
    invitation:
      'Could you bring the proof on Tuesday morning? If that’s difficult, we must meet before Wednesday afternoon.',
    invited: 3,
    jobs: [
      {
        label: 'finish the index',
        short: 'Finish index',
        icon: 'index',
        slot: 4,
      },
      {
        label: 'check the quotations',
        short: 'Check quotations',
        icon: 'quote',
        slot: 3,
      },
    ],
    openings: [4, 5, 6],
    deadline: 6,
  },
  [`${ID}-l8`]: {
    mode: 'sequence',
    desk: 'The front-page desk',
    clipping: 'front page',
    cards: [
      {
        label: 'fit the photograph',
        short: 'Fit photograph',
        icon: 'photo',
      },
      { label: 'print the issue', short: 'Print issue', icon: 'print' },
      { label: 'attach the caption', short: 'Attach caption', icon: 'clip' },
      { label: 'approve the page', short: 'Approve page', icon: 'stamp' },
    ],
    notes: [
      {
        text: 'Do not approve the page until both the photograph and the caption are in place. Print after approval.',
      },
    ],
    rules: [
      [0, 3],
      [2, 3],
      [3, 1],
    ],
  },
  [`${ID}-r1`]: {
    mode: 'diary',
    desk: 'The puzzle desk',
    clipping: 'puzzle',
    jobs: [
      { label: 'draft clues', short: 'Draft clues', icon: 'clues' },
      { label: 'test clues', short: 'Test clues', icon: 'test' },
      { label: 'share answers', short: 'Share answers', icon: 'share' },
    ],
    notes: [
      {
        text: 'Draft Monday afternoon. Test the next morning. Share Wednesday morning.',
      },
      {
        text: 'Share answers on the afternoon of the test instead.',
        ink: true,
      },
    ],
    answer: [2, 3, 4],
  },
  [`${ID}-r2`]: {
    mode: 'reply',
    desk: 'The cartoon desk',
    clipping: 'cartoon',
    guest: 'The cartoonist',
    invitation: 'Can we meet on Wednesday morning to plan the cartoon?',
    invited: 5,
    jobs: [
      {
        label: 'collect paper',
        short: 'Collect paper',
        icon: 'paper',
        slot: 3,
      },
      {
        label: 'deliver copies',
        short: 'Deliver copies',
        icon: 'copies',
        slot: 6,
      },
    ],
    openings: [],
  },
  [`${ID}-r3`]: {
    mode: 'sequence',
    desk: 'The sports desk',
    clipping: 'chart',
    cards: [
      { label: 'check figures', short: 'Check figures', icon: 'figures' },
      { label: 'publish', short: 'Publish', icon: 'publish' },
      { label: 'collect figures', short: 'Collect figures', icon: 'collect' },
      { label: 'draw chart', short: 'Draw chart', icon: 'chart' },
    ],
    notes: [
      {
        text: 'Collect before checking. Draw only after checking. Publish after drawing.',
      },
    ],
    rules: [
      [2, 0],
      [0, 3],
      [3, 1],
    ],
  },
  [`${ID}-bonus`]: {
    mode: 'sequence',
    desk: 'The book desk',
    clipping: 'supplement',
    cards: [
      { label: 'post', short: 'Post', icon: 'post' },
      { label: 'add review', short: 'Add review', icon: 'review' },
      { label: 'preview', short: 'Preview', icon: 'preview' },
      { label: 'fit cover', short: 'Fit cover', icon: 'cover' },
    ],
    notes: [
      {
        text: 'Preview after adding the review and fitting the cover. Post after preview.',
      },
    ],
    rules: [
      [1, 2],
      [3, 2],
      [2, 0],
    ],
  },
};

export function pressData(level: Level): PressData {
  const data = DATA[level.id];
  if (!data) throw new Error(`No press data for ${level.id}`);
  return data;
}

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const shortId = (level: Level) => level.id.slice(ID.length + 1);
const slotOf = (setup: Setup, key: string) => Number(setup[key]);

/** The three sentences of a reply, built from the current choices. */
export function replySentences(
  data: Extract<PressData, { mode: 'reply' }>,
  setup: Setup,
): readonly [string, string, string] {
  const opening =
    setup.opening === 'accept' ? 'Yes, I’d love to.' : 'I’m sorry, I can’t.';
  const reason =
    setup.reason === 'free'
      ? 'I’m free then.'
      : `I’m due to ${
          data.jobs[setup.reason === 'second' ? 1 : 0].label
        } then.`;
  const when = periodLabel(slotOf(setup, 'period'));
  const closing =
    setup.closing === 'confirm'
      ? `See you on ${when}.`
      : `Could we meet on ${when} instead?`;
  return [opening, reason, closing];
}

/**
 * The reply the policy asks for: keep the invitation when free, otherwise
 * decline with the real clash and offer the earliest later shared opening.
 */
export function expectedReply(
  data: Extract<PressData, { mode: 'reply' }>,
): Setup {
  const clash = data.jobs.findIndex((job) => job.slot === data.invited);
  if (clash < 0)
    return {
      opening: 'accept',
      reason: 'free',
      closing: 'confirm',
      period: String(data.invited),
    };
  const busy = new Set(data.jobs.map((job) => job.slot));
  const later = data.openings
    .filter(
      (slot) =>
        slot > data.invited &&
        !busy.has(slot) &&
        (data.deadline === undefined || slot < data.deadline),
    )
    .sort((a, b) => a - b)[0];
  return {
    opening: 'decline',
    reason: clash === 0 ? 'first' : 'second',
    closing: 'suggest',
    period: String(later ?? data.invited),
  };
}

/** The cards in the order the press runs them, station 1 first. */
export function stationOrder(
  data: Extract<PressData, { mode: 'sequence' }>,
  setup: Setup,
): readonly { card: PressJob; index: number; station: number }[] {
  return data.cards
    .map((card, index) => ({
      card,
      index,
      station: slotOf(setup, `card${'ABCD'[index]}`),
    }))
    .sort((a, b) => a.station - b.station || a.index - b.index);
}

interface Judged {
  readonly verdict: Verdict;
  /** What the scene should highlight: a control key, or double:/collision:/rule: with a number. */
  readonly fault: string | null;
}
const pass: Judged = { verdict: yes, fault: null };
const fail = (key: string, fault: string): Judged => ({
  verdict: no(key),
  fault,
});

/** Scripted explanations for particular wrong settings, keyed by level. */
const SPECIFIC: Readonly<Record<string, string>> = {
  'press-l1-morning': 'Monday is right. Look below the morning row.',
  'press-l2-filing': 'Filing is on Tuesday too. Which half of Tuesday?',
  'press-l3-early':
    'That morning comes before the photograph. Move to the next day.',
  'press-l4-checking': 'The writer is free then. You are checking names.',
  'press-l4-late':
    'That works for both of you. The writer asked for the first opening.',
  'press-l5-unchecked': 'The proof reached the rollers with no check mark.',
  'press-l6-pencil': 'That matches the first note. Read the signed change.',
  'press-l6-folder': 'The new note names only one job.',
  'press-l7-index':
    'The index is later that day. Which job occupies the invited morning?',
  'press-l7-handover': 'Before the handover excludes the handover itself.',
  'press-l8-early': 'The editor needs both items before signing.',
  'press-r1-afternoon': 'That afternoon belongs to the test day.',
  'press-r2-delivery': 'Delivery is in the afternoon.',
  'press-r3-chart': 'A chart needs checked figures.',
  'press-bonus-preview': 'The preview needs both items.',
};

function judgeDiary(
  short: string,
  data: Extract<PressData, { mode: 'diary' }>,
  setup: Setup,
): Judged {
  const slots = data.jobs.map((_, i) => slotOf(setup, `job${i + 1}`));
  const doubled = slots.find((slot, i) => slots.indexOf(slot) !== i);
  if (doubled !== undefined) return fail('press-double', `double:${doubled}`);
  for (const [i, slot] of slots.entries()) {
    if (slot === data.answer[i]) continue;
    if (short === 'l1' && i === 0 && slot === 1)
      return fail('press-l1-morning', 'job1');
    if (short === 'l3' && i === 1 && slot === 3)
      return fail('press-l3-early', 'job2');
    if (short === 'l6' && i === 1 && slot === 2)
      return fail('press-l6-pencil', 'job2');
    if (short === 'l6' && i === 2 && slot === 4)
      return fail('press-l6-folder', 'job3');
    if (short === 'r1' && i === 2 && slot === 6)
      return fail('press-r1-afternoon', 'job3');
    return fail(`press-${short}-job-${i + 1}`, `job${i + 1}`);
  }
  return pass;
}

function judgeReply(
  short: string,
  data: Extract<PressData, { mode: 'reply' }>,
  setup: Setup,
): Judged {
  const want = expectedReply(data);
  if (setup.opening !== want.opening) return fail('press-opening', 'opening');
  if (setup.reason !== want.reason) {
    if (short === 'l2' && setup.reason === 'second')
      return fail('press-l2-filing', 'reason');
    if (short === 'l7' && setup.reason === 'first')
      return fail('press-l7-index', 'reason');
    if (short === 'r2' && setup.reason === 'second')
      return fail('press-r2-delivery', 'reason');
    return fail('press-reason', 'reason');
  }
  if (setup.closing !== want.closing) return fail('press-closing', 'closing');
  if (setup.period !== want.period) {
    if (short === 'l4' && setup.period === '3')
      return fail('press-l4-checking', 'period');
    if (short === 'l4' && setup.period === '6')
      return fail('press-l4-late', 'period');
    if (short === 'l7' && setup.period === '6')
      return fail('press-l7-handover', 'period');
    return fail(
      want.opening === 'accept' ? 'press-confirm-time' : 'press-period',
      'period',
    );
  }
  return pass;
}

function judgeSequence(
  short: string,
  data: Extract<PressData, { mode: 'sequence' }>,
  setup: Setup,
): Judged {
  const stations = data.cards.map((_, i) => slotOf(setup, `card${'ABCD'[i]}`));
  const doubled = stations.find(
    (station, i) => stations.indexOf(station) !== i,
  );
  if (doubled !== undefined)
    return fail('press-collision', `collision:${doubled}`);
  for (const [rule, [earlier, later]] of data.rules.entries()) {
    if (stations[earlier] < stations[later]) continue;
    if (short === 'l5' && rule === 2)
      return fail('press-l5-unchecked', `rule:${rule}`);
    if (short === 'l8' && rule < 2)
      return fail('press-l8-early', `rule:${rule}`);
    if (short === 'r3' && rule === 1)
      return fail('press-r3-chart', `rule:${rule}`);
    if (short === 'bonus' && rule < 2)
      return fail('press-bonus-preview', `rule:${rule}`);
    return fail(`press-${short}-rule-${rule + 1}`, `rule:${rule}`);
  }
  return pass;
}

function judge(level: Level, setup: Setup): Judged {
  const data = pressData(level);
  const short = shortId(level);
  if (data.mode === 'diary') return judgeDiary(short, data, setup);
  if (data.mode === 'reply') return judgeReply(short, data, setup);
  return judgeSequence(short, data, setup);
}

/** The first fault in a setup, for the scene to highlight, or null. */
export const pressFault = (level: Level, setup: Setup): string | null =>
  judge(level, setup).fault;

/** Feedback for every diary job and every ordering rule, from the data. */
function generatedFeedback(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [id, data] of Object.entries(DATA)) {
    const short = id.slice(ID.length + 1);
    if (data.mode === 'diary')
      data.jobs.forEach((job, i) => {
        out[`press-${short}-job-${i + 1}`] =
          `Read the note again for “${job.label}”. Which day does it name, and is it morning or afternoon?`;
      });
    if (data.mode === 'sequence')
      data.rules.forEach(([earlier, later], rule) => {
        // These rules have a scripted explanation in SPECIFIC instead.
        const scripted =
          (short === 'l5' && rule === 2) ||
          (short === 'l8' && rule < 2) ||
          (short === 'r3' && rule === 1) ||
          (short === 'bonus' && rule < 2);
        if (scripted) return;
        out[`press-${short}-rule-${rule + 1}`] =
          `“${capital(data.cards[later].label)}” needs “${data.cards[earlier].label}” first. Move “${data.cards[earlier].label}” to an earlier station.`;
      });
  }
  return out;
}

const diary = levelsFor('diary', 'diary');
const reply = levelsFor('reply', 'reply');
const sequence = levelsFor('sequence', 'sequence');

const periodOptions = Object.fromEntries(
  PERIODS.map((label, i) => [String(i + 1), label]),
);
const stationOptions = {
  '1': 'Station 1',
  '2': 'Station 2',
  '3': 'Station 3',
  '4': 'Station 4',
};

export const courtyardPress: GameDefinition = {
  id: 'courtyard-press',
  title: 'The Courtyard Press',
  genre: 'Newsroom planning',
  setting:
    'A school newspaper newsroom opening onto a sunny courtyard, with a magnetic diary, a message tray and four printing stations.',
  role: 'Production editor',
  guide: {
    name: 'Tara',
    description:
      'the pupil editor, whose front page is blank and whose illustrator has been promised to two desks',
  },
  intro: [
    'The press works beautifully. We just haven’t given it anything to print! Can you get our people and pages together?',
    'Read the notes. Move the jobs. Then see what your plan makes.',
    'A photograph has arrived without a caption, and the front page is still blank.',
  ],
  invitation: 'Take the editor’s chair',
  mission:
    'Read the notes, resolve the double booking and put the school newspaper into print.',
  testLabel: 'Run the newsroom',
  skills: [
    {
      id: 'diary',
      label: 'Interpret time expressions',
      objective:
        'Pin named jobs to a weekly board, resolving day names, parts of the day and expressions such as the following morning.',
      mechanic: 'Move magnetic job cards around a Monday-to-Wednesday diary.',
      evidence: 'Every named activity starts in the period its note describes.',
    },
    {
      id: 'reply',
      label: 'Negotiate a meeting',
      objective:
        'Agree when free or decline politely, give the correct reason and propose a shared opening.',
      mechanic: 'Build a three-sentence reply and watch both diaries update.',
      evidence:
        'The opening, explanation, closing phrase and meeting time all match the invitation and both schedules.',
    },
    {
      id: 'sequence',
      label: 'Interpret dependencies',
      objective:
        'Read before, after, until and only once, even when a later job is mentioned first.',
      mechanic:
        'Move production jobs to numbered printing stations, then run the line.',
      evidence: 'Every input is ready when its job starts.',
    },
  ],
  levels: [
    diary(
      {
        id: `${ID}-l1`,
        stage: 2,
        name: 'The first two appointments',
        story: 'The sketch needs afternoon shadows.',
        task: 'Put both jobs into the diary. Follow the artist’s note.',
        hints: [
          'Find Monday.',
          'The sketch comes after lunch.',
          'Use Monday afternoon and Wednesday morning.',
        ],
        success: 'Both appointments are in the right part of the day.',
        support:
          'Two enlarged day cards are split by a lunch line, so morning sits above it and afternoon below.',
      },
      {},
      { job1: '1', job2: '5' },
      { job1: '2', job2: '5' },
    ),
    reply(
      {
        id: `${ID}-l2`,
        stage: 3,
        name: 'A chair for the illustrator',
        story: 'Our illustrator wants to know whether to keep a seat.',
        task: 'Keep the original meeting if you can. Explain your answer and confirm the time.',
        hints: [
          'Find the invited square.',
          'It has no job in it.',
          'Accept, say you’re free and confirm Tuesday morning.',
        ],
        success:
          'Tuesday morning is booked. The sketches can wait until the afternoon.',
        support:
          'The invitation sits directly over the empty Tuesday morning square in your diary.',
      },
      {},
      {
        opening: 'decline',
        reason: 'second',
        closing: 'suggest',
        period: '5',
      },
      { opening: 'accept', reason: 'free', closing: 'confirm', period: '3' },
    ),
    diary(
      {
        id: `${ID}-l3`,
        stage: 4,
        name: 'The following morning',
        story: 'The caption writer needs to see the photograph first.',
        task: 'Book the photograph and its caption using the two time clues.',
        hints: [
          'What does then refer to?',
          'Start with Tuesday afternoon.',
          'The caption belongs on Wednesday morning.',
        ],
        success: 'Tuesday afternoon leads into Wednesday morning.',
        support:
          'An overnight arrow links Tuesday afternoon to the morning of the next day.',
      },
      {},
      { job1: '3', job2: '4' },
      { job1: '4', job2: '5' },
    ),
    reply(
      {
        id: `${ID}-l4`,
        stage: 4,
        name: 'A double booking',
        story: 'The writer has offered three other times.',
        task: 'Protect your existing bookings. Explain the clash and suggest the first later time you both have free.',
        hints: [
          'Check Monday afternoon.',
          'Cross out your two bookings.',
          'Decline because of the map. Suggest Tuesday afternoon.',
        ],
        success: 'The map keeps its slot and the interview has a new home.',
        support:
          'The two paper diaries overlap, with solid blocks on every occupied period.',
      },
      {},
      { opening: 'accept', reason: 'free', closing: 'confirm', period: '2' },
      {
        opening: 'decline',
        reason: 'first',
        closing: 'suggest',
        period: '4',
      },
    ),
    sequence(
      {
        id: `${ID}-l5`,
        stage: 5,
        name: 'The missing title',
        story: 'Someone printed a very nice empty box.',
        task: 'Give every job its own station. Make a proof with a checked title.',
        hints: [
          'Find the job that needs no earlier work.',
          'Choose, add, check.',
          'Choose the story, add its title, check it, then print.',
        ],
        success: 'Now the title has made it all the way to print.',
        support:
          'Each card’s input is drawn as a matching outline on the card before it.',
      },
      {},
      { cardA: '1', cardB: '2', cardC: '3', cardD: '4' },
      { cardA: '4', cardB: '1', cardC: '2', cardD: '3' },
    ),
    diary(
      {
        id: `${ID}-l6`,
        stage: 5,
        name: 'A change in the margin',
        story: 'The artist changed just one appointment.',
        task: 'Make the revised diary. Keep every booking the artist left untouched.',
        hints: [
          'Keep collection on Monday morning.',
          'The next morning is Tuesday.',
          'Use Monday morning, Tuesday morning and Wednesday afternoon.',
        ],
        success:
          'The ink note changed the selection. The folder still goes back on Wednesday afternoon.',
        support:
          'Each card is paired with its latest valid instruction, pencil or ink.',
      },
      {},
      { job1: '1', job2: '2', job3: '3' },
      { job1: '1', job2: '3', job3: '6' },
    ),
    reply(
      {
        id: `${ID}-l7`,
        stage: 6,
        name: 'Before the handover',
        story: 'The handover starts on Wednesday afternoon.',
        task: 'Explain the real clash. Propose the earliest later time you can both attend before handover.',
        hints: [
          'Check the quotation appointment.',
          'Tuesday afternoon is taken too.',
          'Decline because of quotations. Suggest Wednesday morning.',
        ],
        success: 'Wednesday morning leaves the handover clear.',
        support:
          'Every slot at or after the handover is masked, so only earlier openings show.',
      },
      {},
      {
        opening: 'decline',
        reason: 'first',
        closing: 'suggest',
        period: '6',
      },
      {
        opening: 'decline',
        reason: 'second',
        closing: 'suggest',
        period: '5',
      },
    ),
    sequence(
      {
        id: `${ID}-l8`,
        stage: 7,
        name: 'Stop the presses',
        story: 'Two editors disagree about which job comes first.',
        task: 'Build any working line. Follow only the restrictions in the note.',
        hints: [
          'Find the word both.',
          'Save the last two stations for approval and printing.',
          'Try photograph, caption, approval, print.',
        ],
        success:
          'Either item could go first. Both had to arrive before approval.',
        support:
          'Two parallel inputs feed one approval stamp, and either can arrive first.',
      },
      {},
      { cardA: '1', cardB: '2', cardC: '3', cardD: '4' },
      { cardA: '1', cardB: '4', cardC: '2', cardD: '3' },
    ),
  ],
  reviews: [
    diary(
      {
        id: `${ID}-r1`,
        stage: 4,
        name: 'The puzzle desk',
        story: 'Only the last booking moved.',
        task: 'Update the setter’s plan.',
        hints: [
          'Keep the first two.',
          'Test on Tuesday.',
          'Share Tuesday afternoon.',
        ],
        success: 'The puzzle is ready.',
        support:
          'The repeated day is highlighted: the test and the sharing share one day.',
      },
      {},
      { job1: '2', job2: '3', job3: '5' },
      { job1: '2', job2: '3', job3: '4' },
    ),
    reply(
      {
        id: `${ID}-r2`,
        stage: 4,
        name: 'The cartoon desk',
        story: 'A chair is available again.',
        task: 'Reply to the cartoonist’s Wednesday morning invitation.',
        hints: [
          'Read the morning row.',
          'The slot is clear.',
          'Accept, say you’re free and confirm Wednesday morning.',
        ],
        success: 'The cartoonist has your confirmation.',
        support: 'The invitation aligns with its Wednesday morning slot.',
      },
      {},
      {
        opening: 'decline',
        reason: 'second',
        closing: 'suggest',
        period: '6',
      },
      { opening: 'accept', reason: 'free', closing: 'confirm', period: '5' },
    ),
    sequence(
      {
        id: `${ID}-r3`,
        stage: 4,
        name: 'The sports desk',
        story: 'Check the scores!',
        task: 'Arrange the jobs: check figures, publish, collect figures and draw chart.',
        hints: [
          'Collect first.',
          'Check before drawing.',
          'Collect, check, draw, publish.',
        ],
        success: 'The chart is ready.',
        support:
          'The four successive states are shown, from raw figures to the finished chart.',
      },
      {},
      { cardA: '1', cardB: '2', cardC: '3', cardD: '4' },
      { cardA: '2', cardB: '4', cardC: '1', cardD: '3' },
    ),
  ],
  bonus: sequence(
    {
      id: `${ID}-bonus`,
      stage: 8,
      name: 'The book supplement',
      story: 'Our readers want book reviews.',
      task: 'Order the jobs: post, add review, preview and fit cover.',
      hints: [
        'Post last.',
        'Preview third.',
        'Try cover, review, preview, post.',
      ],
      success: 'The supplement is out!',
      support: 'Both inputs, cover and review, join before the preview.',
    },
    {},
    { cardA: '1', cardB: '2', cardC: '3', cardD: '4' },
    { cardA: '4', cardB: '1', cardC: '3', cardD: '2' },
  ),
  misconceptions: {
    'press-double': 'Two jobs occupy this slot. Give each job its own period.',
    'press-opening':
      'Check your availability at the invited time before you answer.',
    'press-reason': 'Find your actual booking at the invited time.',
    'press-closing':
      'Confirm or propose a change — which does this reply need?',
    'press-confirm-time':
      'You said yes to the invitation. Confirm the day and time it asked for.',
    'press-period':
      'Compare both diaries and choose the first later time you can both attend.',
    'press-collision': 'Give each station one job.',
    ...generatedFeedback(),
    ...SPECIFIC,
  },
  badges: {
    finish: 'Issue Editor',
    bounceBack: 'Proofreader',
    secure: 'Newsroom Director',
  },
  collectible: 'newspaper clipping',
  recap: [
    'Anchor each time phrase to its day, then check whether it is morning or afternoon.',
    'Match the reply to both diaries: keep the invitation when you are free, and otherwise give the real reason and the first shared opening.',
    'Check what each job needs first, and only run a job once its inputs are ready.',
  ],
  sceneNotes:
    'A warm school newsroom opening onto a courtyard: a magnetic diary with Monday-to-Wednesday morning and afternoon rows, pinned notes, a message tray with two chairs, and four roller printing stations feeding a front page. Job cards carry small original drawings and short labels, and every note stays visible beside the board it belongs to.',
  controls: (level, setup) => {
    const data = pressData(level);
    if (data.mode === 'diary')
      return data.jobs.map((job, i) =>
        choice(`job${i + 1}`, capital(job.label), periodOptions),
      );
    if (data.mode === 'reply') {
      const when = periodLabel(slotOf(setup, 'period'));
      return [
        choice('opening', 'Opening', {
          accept: 'Yes, I’d love to.',
          decline: 'I’m sorry, I can’t.',
        }),
        choice('reason', 'Reason', {
          free: 'I’m free then.',
          first: `I’m due to ${data.jobs[0].label} then.`,
          second: `I’m due to ${data.jobs[1].label} then.`,
        }),
        choice('closing', 'Closing', {
          confirm: `See you on ${when}.`,
          suggest: `Could we meet on ${when} instead?`,
        }),
        choice('period', 'Meeting time', periodOptions),
      ];
    }
    return data.cards.map((card, i) =>
      choice(`card${'ABCD'[i]}`, capital(card.label), stationOptions),
    );
  },
  evaluate: (level, setup) => judge(level, setup).verdict,
  describe: (level, setup) => {
    const data = pressData(level);
    if (data.mode === 'diary') {
      const placed = data.jobs.map(
        (job, i) =>
          `${job.label} on ${periodLabel(slotOf(setup, `job${i + 1}`))}`,
      );
      return `${data.desk}. Note: “${data.notes.map((note) => note.text).join(' ')}” Diary: ${spokenList(placed)}.`;
    }
    if (data.mode === 'reply') {
      const yours = data.jobs.map(
        (job) => `${job.label} on ${periodLabel(job.slot)}`,
      );
      const theirs = data.openings.length
        ? ` ${data.guest} can also meet on ${spokenList(
            data.openings.map(periodLabel),
          )}.`
        : ` ${data.guest} has no later openings.`;
      const deadline = data.deadline
        ? ` The meeting must be before ${periodLabel(data.deadline)}.`
        : '';
      return `${data.desk}. Invitation: “${data.invitation}” Your diary: ${spokenList(yours)}.${theirs}${deadline} Your reply: “${replySentences(data, setup).join(' ')}”`;
    }
    const run = stationOrder(data, setup).map(
      ({ card, station }) => `station ${station}: ${card.label}`,
    );
    return `${data.desk}. Note: “${data.notes.map((note) => note.text).join(' ')}” The press runs ${spokenList(run)}.`;
  },
};
