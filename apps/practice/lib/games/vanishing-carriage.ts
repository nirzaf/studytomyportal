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
import { spoken, spokenList } from './words';

/**
 * Grade 9 English (Sri Lanka), Workbook Unit 10, Be Happy, Be Bright, Be You!:
 * reporting statements and questions from another speaker’s point of view.
 * The archive is compiled on the Friday of the same week, in the museum’s
 * house style: both people named, will → would, is → was, an explicit
 * weekday and whether for yes/no questions. All testimony is fictional.
 */

export type Person = 'aya' | 'beni' | 'kit';
export type Day = 'mon' | 'tue' | 'wed';
export type Focus = 'place' | 'time' | 'check';
export type Order = 'subject' | 'verb';
export type Camera = 'dispatch' | 'arrival';
/** The controls, in submission order. */
export type Field =
  'giver' | 'receiver' | 'day' | 'owner' | 'focus' | 'order' | 'camera';

export const PEOPLE: readonly Person[] = ['aya', 'beni', 'kit'];
export const DAYS: readonly Day[] = ['mon', 'tue', 'wed'];
export const FOCI: readonly Focus[] = ['place', 'time', 'check'];
export const NAMES: Readonly<Record<Person, string>> = {
  aya: 'Aya',
  beni: 'Beni',
  kit: 'Kit',
};
/** Each volunteer’s badge, so a portrait reads without colour. */
export const BADGES: Readonly<Record<Person, string>> = {
  aya: 'triangle',
  beni: 'square',
  kit: 'circle',
};
export const DAY_NAMES: Readonly<Record<Day, string>> = {
  mon: 'Monday',
  tue: 'Tuesday',
  wed: 'Wednesday',
};
export const FOCUS_WORDS: Readonly<Record<Focus, string>> = {
  place: 'where',
  time: 'when',
  check: 'whether',
};
export const FOCUS_NAMES: Readonly<Record<Focus, string>> = {
  place: 'Place',
  time: 'Time',
  check: 'Check',
};
/** What the magnifier slides to for each kind of enquiry. */
export const FOCUS_MARKS: Readonly<Record<Focus, string>> = {
  place: 'the place pin',
  time: 'the clock',
  check: 'the yes/no stamp',
};

/** A recorded promise to hand something over. */
export interface Promise {
  readonly speaker: Person;
  readonly listener: Person;
  readonly quote: string;
  readonly verb: string;
  /** The transferred object, without its article. */
  readonly object: string;
  readonly giver: Person;
  readonly receiver: Person;
  /** The weekday on which the promise is to be kept. */
  readonly due: Day;
}
/** A recorded question about someone’s belongings. */
export interface Question {
  readonly speaker: Person;
  readonly listener: Person;
  readonly quote: string;
  readonly owner: Person;
  readonly noun: string;
  /** The final action word or words, kept unchanged. */
  readonly action: string;
  readonly focus: Focus;
}

/** Evidence names used by the scene to choose a drawing. */
export type Evidence =
  | 'swatch'
  | 'brush'
  | 'ruler'
  | 'arch'
  | 'label'
  | 'bell'
  | 'clock'
  | 'frame'
  | 'key'
  | 'strip'
  | 'ticket'
  | 'mirror';

/** A specific line for one wrong value of one control. */
type Specific = Partial<Record<Field, readonly [value: string, key: string]>>;

export type CarriageData =
  | {
      readonly mode: 'trace';
      /** The day the conversation was recorded. */
      readonly recorded: Day;
      readonly promise: Promise;
      /** Show the I/me/my and you/your teaching labels (L1 and L2 only). */
      readonly labels: boolean;
      readonly evidence: Evidence;
      /** A textual description of the photographic discovery. */
      readonly found: string;
      readonly specific: Specific;
    }
  | {
      readonly mode: 'lens';
      readonly recorded: Day;
      readonly question: Question;
      readonly labels: boolean;
      readonly evidence: Evidence;
      readonly found: string;
      readonly specific: Specific;
    }
  | {
      readonly mode: 'link';
      /** The day stated for the first quotation, which applies to both. */
      readonly recorded: Day;
      readonly promise: Promise;
      /** The question’s owner is always the promise’s giver. */
      readonly question: Question;
      /** The accepted camera or cameras, in written order. */
      readonly cameras: readonly Camera[];
      readonly evidence: Evidence;
      /** What each camera reveals. */
      readonly found: Readonly<Record<Camera, string>>;
      readonly specific: Specific;
    };

const ID = 'vanishing-carriage';

export const DATA: Readonly<Record<string, CarriageData>> = {
  [`${ID}-l1`]: {
    mode: 'trace',
    recorded: 'mon',
    promise: {
      speaker: 'aya',
      listener: 'beni',
      quote: 'I will lend you the paint tomorrow.',
      verb: 'lend',
      object: 'paint',
      giver: 'aya',
      receiver: 'beni',
      due: 'tue',
    },
    labels: true,
    evidence: 'swatch',
    found:
      'A tin lid lifts. Inside, the blue paint matches the painted sky behind the track.',
    specific: {
      giver: ['beni', 'carriage-l1-giver'],
      day: ['mon', 'carriage-l1-day'],
    },
  },
  [`${ID}-l2`]: {
    mode: 'lens',
    recorded: 'mon',
    question: {
      speaker: 'beni',
      listener: 'kit',
      quote: 'Where is my brush drying?',
      owner: 'beni',
      noun: 'brush',
      action: 'drying',
      focus: 'place',
    },
    labels: true,
    evidence: 'brush',
    found:
      'The pin enlarges a brush drying beside a tiny roof: the carriage workshop.',
    specific: {
      owner: ['kit', 'carriage-l2-owner'],
      order: ['verb', 'carriage-l2-order'],
    },
  },
  [`${ID}-l3`]: {
    mode: 'trace',
    recorded: 'tue',
    promise: {
      speaker: 'kit',
      listener: 'aya',
      quote: 'You will bring me the ruler today.',
      verb: 'bring',
      object: 'ruler',
      giver: 'aya',
      receiver: 'kit',
      due: 'tue',
    },
    labels: false,
    evidence: 'ruler',
    found:
      'A ruler slides out. Its measurement matches the side of carriage three.',
    specific: {
      giver: ['kit', 'carriage-l3-giver'],
      day: ['wed', 'carriage-l3-day'],
    },
  },
  [`${ID}-l4`]: {
    mode: 'lens',
    recorded: 'tue',
    question: {
      speaker: 'aya',
      listener: 'kit',
      quote: 'Is your paper curling?',
      owner: 'kit',
      noun: 'paper',
      action: 'curling',
      focus: 'check',
    },
    labels: false,
    evidence: 'arch',
    found: 'The curled corner flattens. A painted arch runs across the sheet.',
    specific: {
      owner: ['aya', 'carriage-l4-owner'],
      focus: ['place', 'carriage-l4-focus'],
    },
  },
  [`${ID}-l5`]: {
    mode: 'link',
    recorded: 'tue',
    promise: {
      speaker: 'kit',
      listener: 'beni',
      quote: 'I will send you the parcel tomorrow.',
      verb: 'send',
      object: 'parcel',
      giver: 'kit',
      receiver: 'beni',
      due: 'wed',
    },
    question: {
      speaker: 'kit',
      listener: 'beni',
      quote: 'Where is my parcel waiting?',
      owner: 'kit',
      noun: 'parcel',
      action: 'waiting',
      focus: 'place',
    },
    cameras: ['dispatch'],
    evidence: 'label',
    found: {
      dispatch:
        'A parcel turns under a lamp on Kit’s bench. The dispatch label confirms a painted sheet left Kit’s bench.',
      arrival:
        'Beni’s Wednesday photograph shows an empty shelf: the parcel has not arrived yet.',
    },
    specific: {
      focus: ['time', 'carriage-l5-focus'],
      camera: ['arrival', 'carriage-l5-camera'],
    },
  },
  [`${ID}-l6`]: {
    mode: 'trace',
    recorded: 'wed',
    promise: {
      speaker: 'beni',
      listener: 'aya',
      quote: 'I will lend you the bell today.',
      verb: 'lend',
      object: 'bell',
      giver: 'beni',
      receiver: 'aya',
      due: 'wed',
    },
    labels: false,
    evidence: 'bell',
    found:
      'A bell swings beside a labelled number three. The Wednesday receipt places it on the missing carriage.',
    specific: { day: ['mon', 'carriage-l6-day'] },
  },
  [`${ID}-l7`]: {
    mode: 'lens',
    recorded: 'wed',
    question: {
      speaker: 'kit',
      listener: 'aya',
      quote: 'When is your camera recording?',
      owner: 'aya',
      noun: 'camera',
      action: 'recording',
      focus: 'time',
    },
    labels: false,
    evidence: 'clock',
    found:
      'The platform clock stops at noon. At noon the camera looked straight through the painted arch.',
    specific: {
      focus: ['place', 'carriage-l7-focus'],
      order: ['verb', 'carriage-l7-order'],
    },
  },
  [`${ID}-l8`]: {
    mode: 'link',
    recorded: 'tue',
    promise: {
      speaker: 'aya',
      listener: 'kit',
      quote: 'You will bring me the frame tomorrow.',
      verb: 'bring',
      object: 'frame',
      giver: 'kit',
      receiver: 'aya',
      due: 'wed',
    },
    question: {
      speaker: 'kit',
      listener: 'aya',
      quote: 'Is my frame travelling?',
      owner: 'kit',
      noun: 'frame',
      action: 'travelling',
      focus: 'check',
    },
    cameras: ['dispatch', 'arrival'],
    evidence: 'frame',
    found: {
      dispatch:
        'From Kit’s end, wheels show below a painted sky. The painted side lines up exactly with the backdrop.',
      arrival:
        'From Aya’s end, a paper arch peels from the carriage side. The painted arch lines up exactly with the backdrop.',
    },
    specific: { giver: ['aya', 'carriage-l8-giver'] },
  },
  [`${ID}-r1`]: {
    mode: 'trace',
    recorded: 'mon',
    promise: {
      speaker: 'beni',
      listener: 'kit',
      quote: 'You will lend me the key tomorrow.',
      verb: 'lend',
      object: 'key',
      giver: 'kit',
      receiver: 'beni',
      due: 'tue',
    },
    labels: false,
    evidence: 'key',
    found: 'A small key turns in a lock. It opens the model shed.',
    specific: { giver: ['beni', 'carriage-r1-giver'] },
  },
  [`${ID}-r2`]: {
    mode: 'lens',
    recorded: 'mon',
    question: {
      speaker: 'aya',
      listener: 'beni',
      quote: 'Where is your glue drying?',
      owner: 'beni',
      noun: 'glue',
      action: 'drying',
      focus: 'place',
    },
    labels: false,
    evidence: 'strip',
    found: 'Beside the glue pot lies a long strip of painted paper.',
    specific: { owner: ['aya', 'carriage-r2-owner'] },
  },
  [`${ID}-r3`]: {
    mode: 'link',
    recorded: 'mon',
    promise: {
      speaker: 'beni',
      listener: 'aya',
      quote: 'I will send you the ticket today.',
      verb: 'send',
      object: 'ticket',
      giver: 'beni',
      receiver: 'aya',
      due: 'mon',
    },
    question: {
      speaker: 'beni',
      listener: 'aya',
      quote: 'When is my ticket arriving?',
      owner: 'beni',
      noun: 'ticket',
      action: 'arriving',
      focus: 'time',
    },
    cameras: ['arrival'],
    evidence: 'ticket',
    found: {
      dispatch:
        'Beni’s Monday photograph shows the ticket leaving, with no time stamp yet.',
      arrival:
        'Aya’s Monday photograph shows the receiving stamp: the ticket has a time stamp.',
    },
    specific: { camera: ['dispatch', 'carriage-r3-camera'] },
  },
  [`${ID}-bonus`]: {
    mode: 'link',
    recorded: 'mon',
    promise: {
      speaker: 'kit',
      listener: 'beni',
      quote: 'I will lend you the mirror tomorrow.',
      verb: 'lend',
      object: 'mirror',
      giver: 'kit',
      receiver: 'beni',
      due: 'tue',
    },
    question: {
      speaker: 'kit',
      listener: 'beni',
      quote: 'Is my mirror moving?',
      owner: 'kit',
      noun: 'mirror',
      action: 'moving',
      focus: 'check',
    },
    cameras: ['dispatch', 'arrival'],
    evidence: 'mirror',
    found: {
      dispatch:
        'From Kit’s end, a reflective edge shines along the platform: a mirror stands beside the train.',
      arrival:
        'From Beni’s end, carriage number three appears reversed: it is a reflection in a mirror.',
    },
    specific: { focus: ['time', 'carriage-bonus-focus'] },
  },
};

export function carriageData(level: Level): CarriageData {
  const data = DATA[level.id];
  if (!data) throw new Error(`No archive data for ${level.id}`);
  return data;
}

/** The volunteers listed for descriptions. */
export const volunteers = spokenList(PEOPLE.map((person) => NAMES[person]));

const name = (value: unknown) => NAMES[value as Person] ?? String(value);
const dayName = (value: unknown) => DAY_NAMES[value as Day] ?? String(value);

/** The reported statement for a giver, receiver and day. */
export function statement(promise: Promise, setup: Setup): string {
  return `${name(promise.speaker)} told ${name(promise.listener)} that ${name(setup.giver)} would ${promise.verb} ${name(setup.receiver)} the ${promise.object} on ${dayName(setup.day)}.`;
}

/** The embedded clause for an owner and lens turn: “Beni’s brush was drying”. */
export function clause(question: Question, owner: unknown, order: unknown) {
  const subject = `${name(owner)}’s ${question.noun}`;
  return order === 'verb'
    ? `was ${subject} ${question.action}`
    : `${subject} was ${question.action}`;
}

/** The reported question for an owner, focus and order. */
export function reportedQuestion(
  question: Question,
  owner: unknown,
  setup: Setup,
): string {
  return `${name(question.speaker)} asked ${name(question.listener)} ${FOCUS_WORDS[setup.focus as Focus] ?? ''} ${clause(question, owner, setup.order)}.`;
}

/** The draft report or reports the archive shows for a setup. */
export function drafts(data: CarriageData, setup: Setup): string[] {
  if (data.mode === 'trace') return [statement(data.promise, setup)];
  if (data.mode === 'lens')
    return [reportedQuestion(data.question, setup.owner, setup)];
  return [
    statement(data.promise, setup),
    reportedQuestion(data.question, setup.giver, setup),
  ];
}

/** The photograph a setup opens: whose drawer and which day. */
export function drawer(
  data: CarriageData,
  setup: Setup,
): { person: Person; day: Day } | null {
  if (data.mode === 'lens') return null;
  if (data.mode === 'trace')
    return { person: setup.receiver as Person, day: setup.day as Day };
  return {
    person: (setup.camera === 'dispatch'
      ? setup.giver
      : setup.receiver) as Person,
    day: setup.day as Day,
  };
}

const ORDER: Readonly<Record<CarriageData['mode'], readonly Field[]>> = {
  trace: ['giver', 'receiver', 'day'],
  lens: ['owner', 'focus', 'order'],
  link: ['giver', 'receiver', 'day', 'focus', 'order', 'camera'],
};
const GENERIC: Readonly<Record<Field, string>> = {
  giver: 'carriage-giver',
  receiver: 'carriage-receiver',
  day: 'carriage-day',
  owner: 'carriage-owner',
  focus: 'carriage-enquiry',
  order: 'carriage-order',
  // Every camera mistake has a scripted local line (L5 and R3).
  camera: 'carriage-r3-camera',
};

/** The value each control must take, or the accepted values for the camera. */
export function expected(data: CarriageData, field: Field): readonly string[] {
  switch (field) {
    case 'giver':
    case 'receiver':
      return data.mode === 'lens' ? [] : [data.promise[field]];
    case 'day':
      return data.mode === 'lens' ? [] : [data.promise.due];
    case 'owner':
      return data.mode === 'lens' ? [data.question.owner] : [];
    case 'focus':
      return data.mode === 'trace' ? [] : [data.question.focus];
    case 'order':
      return ['subject'];
    case 'camera':
      return data.mode === 'link' ? data.cameras : [];
  }
}

/** The first control, in checking order, whose value is wrong; null when all fit. */
export function firstMismatch(data: CarriageData, setup: Setup): Field | null {
  for (const field of ORDER[data.mode])
    if (!expected(data, field).includes(String(setup[field]))) return field;
  return null;
}

/** The misconception the archive reports for a field and a wrong value. */
function lineFor(data: CarriageData, field: Field, value: unknown): string {
  const local = data.specific[field];
  return local && local[0] === value ? local[1] : GENERIC[field];
}

export function judge(data: CarriageData, setup: Setup): Verdict {
  const field = firstMismatch(data, setup);
  return field ? no(lineFor(data, field, setup[field])) : yes;
}

const trace = levelsFor('transfer', 'trace');
const lens = levelsFor('enquiry', 'lens');
const link = levelsFor('proof', 'link');

const people = { aya: 'Aya', beni: 'Beni', kit: 'Kit' };
const days = { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday' };
const CONTROLS: Readonly<Record<Field, Control>> = {
  giver: choice('giver', 'Giver: who passes it', people),
  receiver: choice('receiver', 'Drawer: receiver', people),
  day: choice('day', 'Drawer: day', days),
  owner: choice('owner', 'Owner', people),
  focus: choice('focus', 'Lens focus', {
    place: 'Place (where)',
    time: 'Time (when)',
    check: 'Check (whether)',
  }),
  order: choice('order', 'Lens turn', {
    subject: 'Subject first',
    verb: 'Verb first',
  }),
  camera: choice('camera', 'Camera', {
    dispatch: 'Dispatch: giver’s photograph',
    arrival: 'Arrival: receiver’s photograph',
  }),
};

/** “Aya told Beni: …” with the day, for spoken descriptions. */
const recording = (
  day: Day,
  who: { speaker: Person; listener: Person; quote: string },
  verb: string,
) =>
  `On ${DAY_NAMES[day]}, ${NAMES[who.speaker]} ${verb} ${NAMES[who.listener]}, “${who.quote}”`;

export const vanishingCarriage: GameDefinition = {
  id: 'vanishing-carriage',
  title: 'The Vanishing Carriage',
  genre: 'Photographic mystery',
  setting:
    'A museum’s miniature railway, where three carriages entered a tunnel and only two roofs appeared in the exit photograph, and its archive of contact sheets, compiled on the Friday of the same week.',
  role: 'Photographic investigator',
  guide: {
    name: 'Rumi',
    description:
      'keeper of the museum’s miniature railway, who counted three bells and only two roofs',
  },
  intro: [
    'A museum model train enters a tunnel with three carriages. In the photograph taken at the exit there appear to be two. The rails are continuous, and the third carriage still rings its little bell in the recording.',
    'I can count three bells and only two roofs. Will you look through the archive with me?',
    'Follow the volunteers’ words. Find a photograph that explains the gap.',
  ],
  invitation: 'Inspect the first recording',
  mission:
    'Follow Aya’s, Beni’s and Kit’s reported words into the right drawers, recover eight pieces of evidence and reveal the third carriage.',
  testLabel: 'Open the archive',
  skills: [
    {
      id: 'transfer',
      label: 'Report statements',
      objective:
        'Recover the participants and dates of a reported promise: I and you depend on the speaker, will becomes would and a named weekday keeps the intended day.',
      mechanic:
        'Trace the direction of a promised handover and open the dated drawer.',
      evidence:
        'The complete report names the giver, the receiver and the day of fulfilment.',
    },
    {
      id: 'enquiry',
      label: 'Report questions',
      objective:
        'Report a question with the intended owner, meaning and word order: where, when or whether, then the subject before was.',
      mechanic:
        'Choose the owner, focus the lens on the information sought and turn it to put the subject first.',
      evidence:
        'The owner, the kind of enquiry and the embedded order all match the recording.',
    },
    {
      id: 'proof',
      label: 'Link reports to evidence',
      objective:
        'Join a promise to a follow-up question and use a separate photograph to confirm what happened.',
      mechanic:
        'Report both entries, then inspect the camera at the right end of the handover.',
      evidence:
        'Both reports are accurate and the chosen photograph supplies the requested evidence.',
    },
  ],
  levels: [
    trace(
      {
        id: `${ID}-l1`,
        stage: 2,
        name: 'A tin of blue',
        story: 'Whose hand starts this thread?',
        task: 'Trace the paint from the person lending it to the person receiving it. Open the promised day.',
        hints: [
          'Look behind the speech bubble.',
          'Start at Aya and end at Beni.',
          'Open Beni’s Tuesday drawer.',
        ],
        success: 'The paint matches the sky behind the track.',
        support:
          'Both portraits turn towards the speech bubble: I belongs to Aya, you belongs to Beni. The day after Monday is highlighted.',
      },
      {},
      { giver: 'beni', receiver: 'aya', day: 'mon' },
      { giver: 'aya', receiver: 'beni', day: 'tue' },
    ),
    lens(
      {
        id: `${ID}-l2`,
        stage: 3,
        name: 'A brush in the rafters',
        story: 'The question tells the lens what to look for.',
        task: 'Find the brush’s owner. Report the question and reveal the place.',
        hints: [
          'Find the speaker.',
          'Choose Beni and the place pin.',
          'Use where Beni’s brush was drying.',
        ],
        success: 'The paint reached the carriage workshop.',
        support:
          'The owner’s badge is enlarged beside the brush, and the reported clause is outlined: where, then the brush, then was.',
      },
      {},
      { owner: 'kit', focus: 'place', order: 'verb' },
      { owner: 'beni', focus: 'place', order: 'subject' },
    ),
    trace(
      {
        id: `${ID}-l3`,
        stage: 4,
        name: 'The long ruler',
        story: 'The speaker is waiting with an empty hand.',
        task: 'Open the intended receiver’s drawer on the right day. Trace the ruler’s journey.',
        hints: [
          'Listen for me.',
          'Kit receives the ruler.',
          'Trace Aya to Kit on Tuesday.',
        ],
        success: 'The measurement matches the side of carriage three.',
        support:
          'A ruler sits beside each pronoun, and a receiving hand is drawn under me.',
      },
      {},
      { giver: 'kit', receiver: 'aya', day: 'wed' },
      { giver: 'aya', receiver: 'kit', day: 'tue' },
    ),
    lens(
      {
        id: `${ID}-l4`,
        stage: 4,
        name: 'The curling sheet',
        story: 'Would the answer need a place name?',
        task: 'Find the owner. Report what Aya wanted to check.',
        hints: [
          'Who heard your?',
          'Choose Kit and Check.',
          'Use whether Kit’s paper was curling.',
        ],
        success: 'A painted arch runs across the sheet.',
        support:
          'A yes/no stamp sits over the curled corner, and both badges are shown: your points to Kit, the listener.',
      },
      {},
      { owner: 'aya', focus: 'place', order: 'subject' },
      { owner: 'kit', focus: 'check', order: 'subject' },
    ),
    link(
      {
        id: `${ID}-l5`,
        stage: 5,
        name: 'A parcel at the platform',
        story: 'We need the picture taken before it travelled.',
        task: 'Link both reports. Open the outgoing photograph on the promised day.',
        hints: [
          'Start at Kit’s bench.',
          'Go to Wednesday. Keep where.',
          'Use Kit to Beni, Wednesday, Place, Subject first, Dispatch.',
        ],
        success:
          'The dispatch label confirms a painted sheet left Kit’s bench.',
        support:
          'The two reports are separated, and a lens rests over the sender’s bench.',
      },
      {},
      {
        giver: 'kit',
        receiver: 'beni',
        day: 'tue',
        focus: 'time',
        order: 'verb',
        camera: 'arrival',
      },
      {
        giver: 'kit',
        receiver: 'beni',
        day: 'wed',
        focus: 'place',
        order: 'subject',
        camera: 'dispatch',
      },
    ),
    trace(
      {
        id: `${ID}-l6`,
        stage: 5,
        name: 'An extra bell',
        story: 'That old picture keeps pulling my eye away.',
        task: 'Use the recording to locate the promised handover.',
        hints: [
          'Read the names above the quote.',
          'Today means Wednesday here.',
          'Trace Beni to Aya on Wednesday.',
        ],
        success:
          'The Wednesday receipt places this bell on the missing carriage.',
        support:
          'The old Monday photograph is put into a separate envelope, away from the recording.',
      },
      {},
      { giver: 'beni', receiver: 'kit', day: 'mon' },
      { giver: 'beni', receiver: 'aya', day: 'wed' },
    ),
    lens(
      {
        id: `${ID}-l7`,
        stage: 6,
        name: 'The platform clock',
        story: 'The timetable might tell us which frame to enlarge.',
        task: 'Report the question. Reveal the detail that answers it.',
        hints: [
          'Find the listener.',
          'Choose Aya and the clock.',
          'Use when Aya’s camera was recording.',
        ],
        success: 'At noon the camera looked straight through the painted arch.',
        support:
          'The platform pin and the clock are separated into labelled windows.',
      },
      {},
      { owner: 'kit', focus: 'place', order: 'verb' },
      { owner: 'aya', focus: 'time', order: 'subject' },
    ),
    link(
      {
        id: `${ID}-l8`,
        stage: 7,
        name: 'The gap in the train',
        story:
          'Kit stood to the left of the arch. Aya stood to the right. Choose a view.',
        task: 'Reconstruct the handover and the yes/no enquiry. Inspect either end of the delivery.',
        hints: [
          'Read the first speaker’s you.',
          'Kit brings the frame to Aya the next day.',
          'Use Kit to Aya, Wednesday, Check, Subject first, then either camera.',
        ],
        success:
          'Carriage three was there all along. Its painted side hid it from one camera.',
        support:
          'The two conversations are drawn on separate rows, and the same frame is tracked between them.',
      },
      {},
      {
        giver: 'aya',
        receiver: 'kit',
        day: 'tue',
        focus: 'place',
        order: 'verb',
        camera: 'arrival',
      },
      {
        giver: 'kit',
        receiver: 'aya',
        day: 'wed',
        focus: 'check',
        order: 'subject',
        camera: 'dispatch',
      },
    ),
  ],
  reviews: [
    trace(
      {
        id: `${ID}-r1`,
        stage: 4,
        name: 'A spare key',
        story: 'Follow the key.',
        task: 'Trace the loan and choose its day.',
        hints: ['Find you.', 'Begin at Kit.', 'Open Beni’s Tuesday drawer.'],
        success: 'The key opens the model shed.',
        support:
          'An empty hand is drawn under Beni, who is waiting for the key.',
      },
      {},
      { giver: 'beni', receiver: 'kit', day: 'mon' },
      { giver: 'kit', receiver: 'beni', day: 'tue' },
    ),
    lens(
      {
        id: `${ID}-r2`,
        stage: 4,
        name: 'Glue pot',
        story: 'We need the place.',
        task: 'Report the question and inspect the print.',
        hints: [
          'Look opposite Aya.',
          'Use the place pin.',
          'Choose Beni, Place, Subject first.',
        ],
        success: 'A strip of paper lies beside the glue.',
        support: 'A line runs from your to the listening badge.',
      },
      {},
      { owner: 'aya', focus: 'check', order: 'verb' },
      { owner: 'beni', focus: 'place', order: 'subject' },
    ),
    link(
      {
        id: `${ID}-r3`,
        stage: 4,
        name: 'The delivery slip',
        story: 'Find the receiving stamp.',
        task: 'Report both entries and inspect the incoming picture.',
        hints: [
          'Start at Beni.',
          'Use Monday and the clock.',
          'Send to Aya, use Subject first and inspect Arrival.',
        ],
        success: 'The ticket has a time stamp.',
        support: 'A receiving stamp is drawn at Aya’s drawer.',
      },
      {},
      {
        giver: 'aya',
        receiver: 'beni',
        day: 'tue',
        focus: 'place',
        order: 'subject',
        camera: 'dispatch',
      },
      {
        giver: 'beni',
        receiver: 'aya',
        day: 'mon',
        focus: 'time',
        order: 'subject',
        camera: 'arrival',
      },
    ),
  ],
  bonus: link(
    {
      id: `${ID}-bonus`,
      stage: 8,
      name: 'One more illusion',
      story: 'Now there seem to be four carriages!',
      task: 'Report both entries and inspect either end.',
      hints: [
        'Start with the promised loan.',
        'Check whether the mirror is moving.',
        'Choose Kit to Beni, Tuesday, Check, Subject first and either camera.',
      ],
      success: 'A reflection supplied the extra carriage.',
      support: 'Both ends of the mirror are marked.',
    },
    {},
    {
      giver: 'kit',
      receiver: 'beni',
      day: 'tue',
      focus: 'time',
      order: 'verb',
      camera: 'arrival',
    },
    {
      giver: 'kit',
      receiver: 'beni',
      day: 'tue',
      focus: 'check',
      order: 'subject',
      camera: 'dispatch',
    },
  ),
  misconceptions: {
    'carriage-giver': 'Who passes the object?',
    'carriage-receiver': 'Who receives it?',
    'carriage-day': 'Read today or tomorrow from the recording day.',
    'carriage-owner': 'Which person owns it?',
    'carriage-enquiry': 'Would a place, a time or yes/no answer this?',
    'carriage-order': 'Put the subject before was.',
    'carriage-l1-giver': 'Beni heard the word I. Aya spoke it.',
    'carriage-l1-day': 'Monday is the recording day.',
    'carriage-l2-owner': 'Kit was listening. Who said my?',
    'carriage-l2-order': 'Read the part after where. Put the brush before was.',
    'carriage-l3-giver': 'Kit said you. Who was facing Kit?',
    'carriage-l3-day': 'Today stays on the recorded date.',
    'carriage-l4-owner': 'Your points across the conversation.',
    'carriage-l4-focus':
      'Yes or no would answer this question. Choose the stamp.',
    'carriage-l5-focus':
      'The promise gives a date. The question asks for a place.',
    'carriage-l5-camera': 'The receiver’s picture would show the other end.',
    'carriage-l6-day':
      'That date belongs to a different photograph. Find the day Beni spoke.',
    'carriage-l7-focus': 'The platform is already known. Kit needs a time.',
    'carriage-l7-order':
      'The question sits inside a report. Begin that part with Aya’s camera.',
    'carriage-l8-giver':
      'Aya says me in the promise. Kit says my in the question. Follow each speaker separately.',
    'carriage-r1-giver': 'Beni needs the key.',
    'carriage-r2-owner': 'The listener owns the glue.',
    'carriage-r3-camera':
      'Inspect the end of the journey. Check which end the photograph must show.',
    'carriage-bonus-focus': 'A time would not answer the question.',
  },
  badges: {
    finish: 'Railway Investigator',
    bounceBack: 'Second Look',
    secure: 'Reliable Reporter',
  },
  collectible: 'evidence card',
  recap: [
    'Follow each speaker: I, me and my belong to the person speaking; you and your belong to the listener. Name both people, use would and give the weekday: “Aya told Beni that Aya would lend Beni the paint on Tuesday.”',
    'Put the subject before the verb in a reported question. Keep where or when, or use whether for a yes/no question: “Beni asked Kit where Beni’s brush was drying.”',
    'Compare the report with independent evidence. A promise shows an intention; only a dated photograph or receipt confirms what happened.',
  ],
  sceneNotes:
    'Original drawings of Rumi’s miniature railway and its archive: three volunteers with shape badges (Aya a triangle, Beni a square, Kit a circle), a 3 × 3 cabinet of contact-sheet drawers by receiver and weekday, a magnifier that slides to a place pin, a clock or a yes/no stamp, and two cameras at either end of the platform. Every discovery has a textual description, and the draft report marks its first mismatch with an underline as well as colour.',
  controls: (level) => {
    const data = carriageData(level);
    return ORDER[data.mode].map((field) => CONTROLS[field]);
  },
  evaluate: (level, setup) => judge(carriageData(level), setup),
  describe: (level, setup) => {
    const data = carriageData(level);
    const text = drafts(data, setup);
    const archive = `The archive is compiled on Friday. Portraits of ${volunteers}.`;
    if (data.mode === 'trace') {
      const open = drawer(data, setup);
      return `${archive} ${recording(data.recorded, data.promise, 'told')} A thread runs from ${name(setup.giver)}’s ${BADGES[setup.giver as Person]} badge to ${name(setup.receiver)}’s ${BADGES[setup.receiver as Person]} badge. Open drawer: ${name(open?.person)}, ${dayName(open?.day)}. Draft report: “${text[0]}”`;
    }
    if (data.mode === 'lens')
      return `${archive} ${recording(data.recorded, data.question, 'asked')} Owner chosen: ${name(setup.owner)}. The magnifier rests on ${FOCUS_MARKS[setup.focus as Focus] ?? 'nothing'}, turned ${setup.order === 'verb' ? 'verb first' : 'subject first'}. Draft report: “${text[0]}”`;
    const open = drawer(data, setup);
    const end = setup.camera === 'dispatch' ? 'dispatch' : 'arrival';
    return `${archive} ${recording(data.recorded, data.promise, 'told')} Then ${NAMES[data.question.speaker]} asked ${NAMES[data.question.listener]}, “${data.question.quote}” A thread runs from ${name(setup.giver)} to ${name(setup.receiver)}. The magnifier rests on ${FOCUS_MARKS[setup.focus as Focus] ?? 'nothing'}, turned ${setup.order === 'verb' ? 'verb first' : 'subject first'}. The ${end} camera inspects ${name(open?.person)}’s ${dayName(open?.day)} photograph. Draft reports: “${text[0]}” and “${text[1]}”`;
  },
  successFor: (level, setup) => {
    const data = carriageData(level);
    if (data.mode !== 'link' || data.cameras.length < 2) return level.success;
    const view = setup.camera === 'arrival' ? 'arrival' : 'dispatch';
    if (level.id === `${ID}-bonus`)
      return view === 'dispatch'
        ? 'A reflective edge shines beside the track. A reflection supplied the extra carriage.'
        : 'Carriage three’s number reads backwards. A reflection supplied the extra carriage.';
    return view === 'dispatch'
      ? 'Wheels show below a painted sky. Carriage three was there all along. Its painted side hid it from one camera.'
      : 'A paper arch peels from the carriage side. Carriage three was there all along. Its painted side hid it from one camera.';
  },
  ending: {
    label: 'Visit the other camera',
    invite:
      'Before you look, predict: what will the photograph from the other end of the platform show on carriage three?',
    question:
      'Compare both photographs. Which part of the report stayed true from either camera angle?',
    alternate: (solved) => ({
      ...solved,
      camera: solved.camera === 'arrival' ? 'dispatch' : 'arrival',
    }),
    name: (_level, setup) =>
      setup.camera === 'arrival'
        ? 'Arrival camera: the peeling paper arch'
        : 'Dispatch camera: wheels below the painted sky',
  },
};

/** Spoken summary of the train in the exit photograph, for the scene. */
export const trainWords = (carriages: number, roofs: number) =>
  `${spoken(carriages)} carriages, ${spoken(roofs)} roofs`;
