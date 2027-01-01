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
 * Grade 9 English (Sri Lanka), Workbook Unit 04: adverbials of time, manner
 * and frequency. A stage direction is built from three phrases around one
 * present-tense action: “Every other day at noon, Pip plays the drum softly.”
 * The phrases drive a seven-day paper performance.
 */

export type Freq = 'daily' | 'alternate' | 'third' | 'weekly';
export type Time = 'dawn' | 'noon' | 'dusk' | 'night';
export type Manner = 'soft' | 'loud' | 'roll';
export type Field = 'freq' | 'time' | 'manner';

export const FREQS: readonly Freq[] = ['daily', 'alternate', 'third', 'weekly'];
export const TIMES: readonly Time[] = ['dawn', 'noon', 'dusk', 'night'];
export const MANNERS: readonly Manner[] = ['soft', 'loud', 'roll'];
/** The order in which a performance is read and checked. */
export const FIELDS: readonly Field[] = ['freq', 'time', 'manner'];

export const FREQ_PHRASE: Readonly<Record<Freq, string>> = {
  daily: 'Every day',
  alternate: 'Every other day',
  third: 'Every third day',
  weekly: 'Once a week',
};
export const TIME_PHRASE: Readonly<Record<Time, string>> = {
  dawn: 'at dawn',
  noon: 'at noon',
  dusk: 'at dusk',
  night: 'at night',
};
export const MANNER_PHRASE: Readonly<Record<Manner, string>> = {
  soft: 'softly',
  loud: 'loudly',
  roll: 'with a roll',
};
/** The sky sign shown for each time, as the pupil sees it named. */
export const SKY_SIGN: Readonly<Record<Time, string>> = {
  dawn: 'rising sun',
  noon: 'short shadow',
  dusk: 'setting sun',
  night: 'stars',
};
export const MARK_WORDS: Readonly<Record<Manner, string>> = {
  soft: 'one small ring',
  loud: 'one large ring',
  roll: 'three small linked rings',
};

/** The days of the week, one to seven, on which a frequency phrase plays. */
export const DAYS: Readonly<Record<Freq, readonly number[]>> = {
  daily: [1, 2, 3, 4, 5, 6, 7],
  alternate: [1, 3, 5, 7],
  third: [1, 4, 7],
  weekly: [1],
};
export const WEEK = [1, 2, 3, 4, 5, 6, 7] as const;

export interface Performance {
  readonly freq: Freq;
  readonly time: Time;
  readonly manner: Manner;
}

const isFreq = (v: unknown): v is Freq => FREQS.includes(v as Freq);
const isTime = (v: unknown): v is Time => TIMES.includes(v as Time);
const isManner = (v: unknown): v is Manner => MANNERS.includes(v as Manner);

/** One day of a performance: silent, or a mark under a sky. */
export type Day =
  | { readonly day: number; readonly plays: false }
  | {
      readonly day: number;
      readonly plays: true;
      readonly time: Time;
      readonly manner: Manner;
    };

export function week(p: Performance): Day[] {
  return WEEK.map((day) =>
    DAYS[p.freq].includes(day)
      ? { day, plays: true, time: p.time, manner: p.manner }
      : { day, plays: false },
  );
}

/** “Every other day at noon, Pip plays the drum softly.” */
export function direction(p: Performance, actor = 'Pip'): string {
  return `${FREQ_PHRASE[p.freq]} ${TIME_PHRASE[p.time]}, ${actor} plays the drum ${MANNER_PHRASE[p.manner]}.`;
}

export interface RainData {
  /** The story setting, used by the scene for its props and ending. */
  readonly act:
    | 'cups'
    | 'stones'
    | 'canopy'
    | 'alley'
    | 'canal'
    | 'awning'
    | 'page'
    | 'banks'
    | 'lighthouse'
    | 'bakery'
    | 'bells'
    | 'parade';
  /** Controls the level does not let the pupil change. */
  readonly fixed: Partial<Performance>;
  /** What is accepted for each editable control. */
  readonly accept: {
    readonly freq: readonly Freq[];
    readonly time: readonly Time[];
    readonly manner: readonly Manner[];
  };
  /** The second performer, in the duets. */
  readonly rill?: Performance;
  /** The evidence pinned above the roof for gesture and rhythm scenes. */
  readonly note?: Performance;
  /** Days of the note that are torn away and must be inferred. */
  readonly torn?: readonly number[];
  /** An older direction that the pupil revises. */
  readonly old?: Performance;
  /** The paper prop added when the scene succeeds. */
  readonly prop: string;
  /** Specific feedback for a wrong value, keyed by control then value. */
  readonly specific?: Partial<Record<Field, Partial<Record<string, string>>>>;
}

const ID = 'paper-rainmakers';
const all = {
  freq: FREQS,
  time: TIMES,
  manner: MANNERS,
};

export const DATA: Readonly<Record<string, RainData>> = {
  [`${ID}-l1`]: {
    act: 'cups',
    fixed: { freq: 'daily' },
    accept: { ...all, time: ['dawn'], manner: ['soft'] },
    note: { freq: 'daily', time: 'dawn', manner: 'soft' },
    prop: 'paper cup',
    specific: {
      time: { noon: 'rain-l1-noon' },
      manner: { loud: 'rain-l1-loud' },
    },
  },
  [`${ID}-l2`]: {
    act: 'stones',
    fixed: { manner: 'soft' },
    accept: { ...all, freq: ['alternate'], time: ['dusk'] },
    note: { freq: 'alternate', time: 'dusk', manner: 'soft' },
    prop: 'stepping stone',
    specific: {
      freq: { third: 'rain-l2-third' },
      time: { night: 'rain-l2-night' },
    },
  },
  [`${ID}-l3`]: {
    act: 'canopy',
    fixed: { freq: 'weekly' },
    accept: { ...all, time: ['noon'], manner: ['roll'] },
    note: { freq: 'weekly', time: 'noon', manner: 'roll' },
    prop: 'brass flap',
    specific: { manner: { loud: 'rain-l3-loud' } },
  },
  [`${ID}-l4`]: {
    act: 'alley',
    fixed: { manner: 'loud' },
    accept: { ...all, freq: ['third'], time: ['night'] },
    note: { freq: 'third', time: 'night', manner: 'loud' },
    prop: 'cut-paper star',
    specific: { freq: { alternate: 'rain-l4-alternate' } },
  },
  [`${ID}-l5`]: {
    act: 'canal',
    fixed: {},
    accept: { freq: ['alternate'], time: ['dusk'], manner: ['loud'] },
    rill: { freq: 'alternate', time: 'noon', manner: 'soft' },
    prop: 'paper ferry',
    specific: {
      time: { noon: 'rain-l5-noon' },
      manner: { roll: 'rain-l5-roll' },
    },
  },
  [`${ID}-l6`]: {
    act: 'awning',
    fixed: { freq: 'third' },
    accept: { ...all, time: ['dusk'], manner: ['soft'] },
    note: { freq: 'third', time: 'dusk', manner: 'soft' },
    old: { freq: 'third', time: 'dawn', manner: 'roll' },
    prop: 'striped awning',
    specific: {
      time: { dawn: 'rain-l6-dawn' },
      manner: { roll: 'rain-l6-roll' },
    },
  },
  [`${ID}-l7`]: {
    act: 'page',
    fixed: { manner: 'roll' },
    accept: { ...all, freq: ['alternate'], time: ['dawn'] },
    note: { freq: 'alternate', time: 'dawn', manner: 'roll' },
    torn: [1],
    prop: 'mended page',
    specific: { freq: { third: 'rain-l7-third' } },
  },
  [`${ID}-l8`]: {
    act: 'banks',
    fixed: {},
    accept: { freq: ['third'], time: ['dawn', 'dusk'], manner: ['roll'] },
    rill: { freq: 'third', time: 'noon', manner: 'loud' },
    prop: 'rain scene',
    specific: {
      time: { night: 'rain-l8-night', noon: 'rain-l8-noon' },
    },
  },
  [`${ID}-r1`]: {
    act: 'lighthouse',
    fixed: { freq: 'weekly' },
    accept: { ...all, time: ['night'], manner: ['loud'] },
    note: { freq: 'weekly', time: 'night', manner: 'loud' },
    prop: 'beacon',
    specific: { manner: { roll: 'rain-r1-roll' } },
  },
  [`${ID}-r2`]: {
    act: 'bakery',
    fixed: { manner: 'loud' },
    accept: { ...all, freq: ['daily'], time: ['dawn'] },
    note: { freq: 'daily', time: 'dawn', manner: 'loud' },
    prop: 'paper loaf',
    specific: { freq: { weekly: 'rain-r2-weekly' } },
  },
  [`${ID}-r3`]: {
    act: 'bells',
    fixed: {},
    accept: { freq: ['daily'], time: ['night'], manner: ['soft'] },
    rill: { freq: 'daily', time: 'dusk', manner: 'loud' },
    prop: 'bell',
    specific: {
      freq: {
        alternate: 'rain-r3-between',
        third: 'rain-r3-between',
        weekly: 'rain-r3-between',
      },
    },
  },
  [`${ID}-bonus`]: {
    act: 'parade',
    fixed: {},
    accept: { freq: ['weekly'], time: ['noon'], manner: ['loud', 'roll'] },
    rill: { freq: 'weekly', time: 'dawn', manner: 'soft' },
    prop: 'roof flag',
    specific: { manner: { soft: 'rain-bonus-same' } },
  },
};

export function rainData(level: Level): RainData {
  const data = DATA[level.id];
  if (!data) throw new Error(`No stage data for ${level.id}`);
  return data;
}

/** Pip's whole performance: the fixed controls with the pupil's choices. */
export function performance(level: Level, setup: Setup): Performance {
  const data = rainData(level);
  const merged = { ...data.fixed, ...setup };
  return {
    freq: isFreq(merged.freq) ? merged.freq : 'weekly',
    time: isTime(merged.time) ? merged.time : 'noon',
    manner: isManner(merged.manner) ? merged.manner : 'soft',
  };
}

/** The performance the scene wants, for the evidence row. */
export function wanted(level: Level, setup?: Setup): Performance {
  const data = rainData(level);
  if (data.note) return data.note;
  const pick = <T extends string>(list: readonly T[], value: unknown): T =>
    list.includes(value as T) ? (value as T) : list[0];
  return {
    freq: data.accept.freq[0],
    time: pick(data.accept.time, setup?.time),
    manner: pick(data.accept.manner, setup?.manner),
  };
}

/** The first day on which Pip's performance and the target differ. */
export function firstMismatch(
  mine: Performance,
  want: Performance,
): number | null {
  const a = week(mine);
  const b = week(want);
  for (const day of WEEK) {
    const x = a[day - 1];
    const y = b[day - 1];
    if (x.plays !== y.plays) return day;
    if (x.plays && y.plays && (x.time !== y.time || x.manner !== y.manner))
      return day;
  }
  return null;
}

const GENERIC: Readonly<Record<Field, string>> = {
  freq: 'rain-frequency',
  time: 'rain-time',
  manner: 'rain-manner',
};

/** The first editable control, in frequency, time, manner order, that is wrong. */
export function failingField(level: Level, setup: Setup): Field | null {
  const data = rainData(level);
  const p = performance(level, setup);
  for (const field of FIELDS) {
    if (!(field in level.start)) continue;
    if (!(data.accept[field] as readonly string[]).includes(p[field]))
      return field;
  }
  return null;
}

/** Checks frequency, then time, then manner; the first error wins. */
function judge(level: Level, setup: Setup): Verdict {
  const field = failingField(level, setup);
  if (!field) return yes;
  const value = performance(level, setup)[field];
  return no(rainData(level).specific?.[field]?.[value] ?? GENERIC[field]);
}

const visitWords = (p: Performance) => {
  const days = DAYS[p.freq];
  return days.length === 7
    ? 'on all seven days'
    : days.length === 1
      ? 'on day one only'
      : `on days ${spokenList(days.map(spoken))}`;
};

/** A spoken seven-row programme, as shown in the narrow layout. */
export function programme(p: Performance, actor: string): string {
  const rows = week(p).map((d) =>
    d.plays
      ? `day ${spoken(d.day)}, ${d.time}, ${MARK_WORDS[d.manner]}`
      : `day ${spoken(d.day)}, silent`,
  );
  return `${actor}’s week: ${rows.join('; ')}`;
}

function noteWords(level: Level, data: RainData): string {
  if (data.rill)
    return `Rill’s direction: ${direction(data.rill, 'Rill')} Rill plays ${visitWords(data.rill)}, under the ${SKY_SIGN[data.rill.time]}, making ${MARK_WORDS[data.rill.manner]}.`;
  const note = data.note ?? wanted(level);
  const torn = data.torn ?? [];
  const shown = week(note).filter((d) => !torn.includes(d.day));
  const marks = shown
    .map((d) =>
      d.plays
        ? `day ${spoken(d.day)} shows ${MARK_WORDS[d.manner]} under the ${SKY_SIGN[d.time]}`
        : `day ${spoken(d.day)} is quiet`,
    )
    .join(', ');
  const tornText = torn.length
    ? ` Day ${spokenList(torn.map(spoken))} is torn away.`
    : '';
  const old = data.old
    ? ` The old roof direction read: ${direction(data.old)}`
    : '';
  return `The stage note: ${marks}.${tornText}${old}`;
}

const gesture = levelsFor('gesture', 'gesture');
const rhythm = levelsFor('rhythm', 'rhythm');
const duet = levelsFor('duet', 'duet');

export const paperRainmakers: GameDefinition = {
  id: 'paper-rainmakers',
  title: 'The Paper Rainmakers',
  genre: 'Paper-theatre conducting puzzle',
  setting:
    'A folding paper theatre whose seven pleats are the seven days of a week, perched over the roofs of a dry paper town.',
  role: 'Conductor of the paper performance',
  guide: {
    name: 'Nila',
    description:
      'the stage engineer, who has lost the performance notes and needs every stage direction rebuilt',
  },
  intro: [
    'A loud drumbeat throws seven paper umbrellas inside out. Pip, a folded tree frog, peeks out of one of them.',
    'I asked for a gentle shower. Pip thought I meant Thursday.',
    'Tell Pip when to play, how to play and how often to return.',
  ],
  invitation: 'Unfold the theatre',
  mission:
    'Rebuild the stage directions for all eight scenes of the paper performance, so the paper rain falls on the dry town.',
  testLabel: 'Play the week',
  skills: [
    {
      id: 'gesture',
      label: 'Tell time from manner',
      objective: 'Distinguish when an action happens from how it happens.',
      mechanic:
        'Turn the sky wheel and choose a striking gesture for the practice drum.',
      evidence:
        'The drum plays in the right part of the day and leaves the specified mark.',
    },
    {
      id: 'rhythm',
      label: 'Read frequency',
      objective: 'Infer how often an action repeats from its traces.',
      mechanic:
        'Stretch the repeating frequency strip over the seven days and set its sky.',
      evidence:
        'All seven days, including the silent ones, and the sky match the evidence.',
    },
    {
      id: 'duet',
      label: 'Direct a response',
      objective:
        'Change frequency, time and manner to direct a second performer without altering the simple present.',
      mechanic: 'Compare the two performers and change Pip’s whole direction.',
      evidence:
        'Pip’s performance meets every relationship to Rill’s, with the verb unchanged.',
    },
  ],
  levels: [
    gesture(
      {
        id: `${ID}-l1`,
        stage: 2,
        name: 'A roof of cups',
        story: 'The cups must tremble without turning over.',
        task: 'Play at sunrise. Give each cup one gentle tap.',
        hints: [
          'Read the sky first.',
          'Choose the rising sun.',
          'Use at dawn and softly.',
        ],
        success: 'At dawn tells Pip when. Softly tells Pip how.',
        support:
          'A clock labelled When? sits apart from a hand labelled How?, so the sky and the gesture can be read one at a time.',
      },
      {},
      { time: 'noon', manner: 'loud' },
      { time: 'dawn', manner: 'soft' },
    ),
    rhythm(
      {
        id: `${ID}-l2`,
        stage: 3,
        name: 'Stepping stones',
        story:
          'Listen for the gaps. An empty day belongs in the performance too.',
        task: 'Land a tap on each stone at sunset. Leave the water between stones still.',
        hints: [
          'Start on one.',
          'Step from one to three.',
          'Use every other day at dusk.',
        ],
        success: 'One quiet day separates each pair.',
        support:
          'A two-panel stencil lies over the strip: one day to play, one day to rest.',
      },
      {},
      { freq: 'daily', time: 'night' },
      { freq: 'alternate', time: 'dusk' },
    ),
    gesture(
      {
        id: `${ID}-l3`,
        stage: 4,
        name: 'The brass canopy',
        story: 'One visit left three marks. I wonder how.',
        task: 'Make the marks during the shortest shadow. Keep the visit count.',
        hints: [
          'Read the shadow.',
          'Find three linked rings.',
          'Play at noon with a roll.',
        ],
        success: 'One roll made three marks in a single visit.',
        support:
          'A magnifier shows one panel and groups its three dents inside one visit boundary.',
      },
      {},
      { time: 'dusk', manner: 'loud' },
      { time: 'noon', manner: 'roll' },
    ),
    rhythm(
      {
        id: `${ID}-l4`,
        stage: 4,
        name: 'Prints in the alley',
        story: 'All three prints came from the same drum.',
        task: 'Rebuild the night visits. Leave every unmarked panel silent.',
        hints: [
          'Subtract the first day from the second.',
          'Count two quiet panels.',
          'Choose every third day at night.',
        ],
        success: 'A gap of three days takes us from one to four to seven.',
        support:
          'Brackets mark the equal intervals from day one to day four and from day four to day seven.',
      },
      {},
      { freq: 'alternate', time: 'dawn' },
      { freq: 'third', time: 'night' },
    ),
    duet(
      {
        id: `${ID}-l5`,
        stage: 5,
        name: 'Call across the canal',
        story: 'Rill sends a small circle. Send one big circle back.',
        task: 'Answer on exactly Rill’s days, one sky position later, with one large ring.',
        hints: [
          'Match Rill’s visits.',
          'Move from noon to dusk.',
          'Use every other day at dusk and play loudly.',
        ],
        success: 'Same days, later sky, stronger gesture.',
        support:
          'Both banks are stacked, with one forward arrow from Rill’s sky to the next sky along.',
      },
      {},
      { freq: 'daily', time: 'noon', manner: 'soft' },
      { freq: 'alternate', time: 'dusk', manner: 'loud' },
    ),
    gesture(
      {
        id: `${ID}-l6`,
        stage: 5,
        name: 'A stubborn verb',
        story:
          'The actor and the action stay. The director has changed two details.',
        task: 'Replace when and how. Keep plays and the same returning days.',
        hints: [
          'Read the revised note.',
          'Find the sun going down.',
          'Replace the details with at dusk and softly.',
        ],
        success: 'Pip still plays. Now the street hears a gentle evening tap.',
        support:
          'The verb plays is pinned in place, and the two phrases that can change are outlined.',
      },
      {},
      { time: 'dawn', manner: 'roll' },
      { time: 'dusk', manner: 'soft' },
    ),
    rhythm(
      {
        id: `${ID}-l7`,
        stage: 6,
        name: 'The torn first page',
        story: 'Can you restore the missing start?',
        task: 'Match every surviving day and recover the time of the first roll.',
        hints: [
          'Compare days three and five.',
          'Count forward by two.',
          'Choose every other day at dawn.',
        ],
        success: 'Three, five and seven continue the run that began on one.',
        support: 'A dotted outline shows where the missing first day belongs.',
      },
      {},
      { freq: 'third', time: 'noon' },
      { freq: 'alternate', time: 'dawn' },
    ),
    duet(
      {
        id: `${ID}-l8`,
        stage: 7,
        name: 'Rain on either side',
        story:
          'We can open the market before Rill or float the boats afterwards.',
        task: 'Play on Rill’s days. Make three linked rings exactly one sky position before or after Rill.',
        hints: [
          'Follow days one, four and seven.',
          'Look on either side of noon.',
          'Try every third day at dawn with a roll.',
        ],
        success:
          'Your timing chose the ending. The visits and the gesture stayed the same.',
        support:
          'The two permitted neighbouring skies, dawn and dusk, stand beside Rill’s noon card.',
      },
      {},
      { freq: 'weekly', time: 'noon', manner: 'loud' },
      { freq: 'third', time: 'dawn', manner: 'roll' },
    ),
  ],
  reviews: [
    gesture(
      {
        id: `${ID}-r1`,
        stage: 4,
        name: 'The lighthouse',
        story: 'One great flash, please.',
        task: 'Make a single large ring under the stars.',
        hints: [
          'Read the stars.',
          'One big ring.',
          'Choose at night and loudly.',
        ],
        success: 'One flash lights the bay.',
        support: 'The lamp room shows one large circular window.',
      },
      {},
      { time: 'dawn', manner: 'roll' },
      { time: 'night', manner: 'loud' },
    ),
    rhythm(
      {
        id: `${ID}-r2`,
        stage: 4,
        name: 'Morning deliveries',
        story: 'The baker has seven trays.',
        task: 'Reach every tray at sunrise, one per day.',
        hints: [
          'Look for gaps.',
          'Use all seven panels.',
          'Choose every day at dawn.',
        ],
        success: 'Every tray has arrived.',
        support: 'Seven trays line up beneath seven rising suns.',
      },
      {},
      { freq: 'weekly', time: 'dusk' },
      { freq: 'daily', time: 'dawn' },
    ),
    duet(
      {
        id: `${ID}-r3`,
        stage: 4,
        name: 'A small answer',
        story: 'Catch every call.',
        task: 'Answer every visit one sky later with one small ring.',
        hints: [
          'Answer seven times.',
          'Night follows dusk.',
          'Use every day at night and play softly.',
        ],
        success: 'Seven calls met seven replies.',
        support: 'Each of Rill’s seven dusk cards is paired with a night card.',
      },
      {},
      { freq: 'alternate', time: 'dusk', manner: 'loud' },
      { freq: 'daily', time: 'night', manner: 'soft' },
    ),
  ],
  bonus: duet(
    {
      id: `${ID}-bonus`,
      stage: 8,
      name: 'The roof parade',
      story: 'Surprise Rill.',
      task: 'Answer once on that same day, one sky later. Make a different gesture from Rill.',
      hints: [
        'Visit just once.',
        'Noon follows dawn.',
        'Try once a week at noon and play loudly.',
      ],
      success: 'The roof has a new flag!',
      support:
        'The three drum marks sit side by side, with Rill’s small ring marked as already taken.',
    },
    {},
    { freq: 'weekly', time: 'dawn', manner: 'soft' },
    { freq: 'weekly', time: 'noon', manner: 'loud' },
  ),
  misconceptions: {
    'rain-frequency': 'Read the gap between visits.',
    'rain-time': 'Compare that sky with the stage note.',
    'rain-manner': 'Study one visit. What shape did it leave?',
    'rain-l1-noon': 'The shortest shadow appears later than sunrise.',
    'rain-l1-loud': 'That large ring turned the cup over.',
    'rain-l2-third': 'That leaves two quiet days between taps.',
    'rain-l2-night': 'The sun is still setting on the stones.',
    'rain-l3-loud':
      'A stronger strike gives one larger mark. The dents here are separate.',
    'rain-l4-alternate':
      'Your second print lands on three. The alley needs it on four.',
    'rain-l5-noon': 'Those rings arrive together. The answer comes afterwards.',
    'rain-l5-roll': 'Three replies hide the single large one.',
    'rain-l6-dawn': 'You kept the original time as well as the verb.',
    'rain-l6-roll': 'Only one ring is wanted now.',
    'rain-l7-third':
      'Three surviving rolls tell us the count. Their spacing tells us the frequency.',
    'rain-l8-night': 'That is two positions after noon.',
    'rain-l8-noon': 'Give Rill the middle position alone.',
    'rain-r1-roll': 'Three small rings would make three flashes.',
    'rain-r2-weekly': 'A weekly delivery reaches only one tray.',
    'rain-r3-between': 'The days in between need replies too.',
    'rain-bonus-same': 'The reply needs a different mark.',
  },
  badges: {
    finish: 'Paper Conductor',
    bounceBack: 'Second Rehearsal',
    secure: 'Three Ways to Tell',
  },
  collectible: 'paper prop',
  recap: [
    'Time picks the sky: at dawn, at noon, at dusk and at night tell us when the action happens.',
    'Frequency spreads the visits: every day, every other day, every third day and once a week tell us how often it returns.',
    'Manner changes the gesture: softly, loudly and with a roll tell us how it is done, while the verb plays stays the same.',
  ],
  sceneNotes:
    'An accordion-folded paper roof in side view, with the stage direction pinned above it. Each of the seven pleats is one day, with its own sky sign (rising sun, short shadow, setting sun or stars) and a written label. A small ring, a large ring and three linked rings show softly, loudly and with a roll, so the gesture reads by shape as well as colour. Silent days stay blank with a rest mark. Before testing the week shows pencil marks; after testing it shows inked marks and flags the first day that differs from the stage note or from Rill’s row.',
  controls: (level) => {
    const out: Control[] = [];
    if ('freq' in level.start)
      out.push(choice('freq', 'Frequency strip', FREQ_PHRASE));
    if ('time' in level.start)
      out.push(
        choice('time', 'Sky wheel', {
          dawn: 'At dawn',
          noon: 'At noon',
          dusk: 'At dusk',
          night: 'At night',
        }),
      );
    if ('manner' in level.start)
      out.push(
        choice('manner', 'Drum gesture', {
          soft: 'Softly',
          loud: 'Loudly',
          roll: 'With a roll',
        }),
      );
    return out;
  },
  evaluate: judge,
  describe: (level, setup) => {
    const data = rainData(level);
    const p = performance(level, setup);
    return `Pip’s direction: ${direction(p)} ${noteWords(level, data)} ${programme(p, 'Pip')}.`;
  },
  tone: (level, setup) => {
    const p = performance(level, setup);
    return {
      frequency: { soft: 196, loud: 131, roll: 247 }[p.manner],
      volume: { soft: 0.04, loud: 0.12, roll: 0.07 }[p.manner],
    };
  },
  successFor: (level, setup) => {
    const p = performance(level, setup);
    if (level.id === `${ID}-l8`)
      return p.time === 'dusk'
        ? 'At dusk, paper boats slide into the canal with a splash. Your timing chose the ending. The visits and the gesture stayed the same.'
        : 'At dawn, striped stalls unfold with a paper flutter and the market opens. Your timing chose the ending. The visits and the gesture stayed the same.';
    if (level.id === `${ID}-bonus`)
      return p.manner === 'loud'
        ? 'The whole street fits underneath!'
        : 'The roof has a new flag!';
    return level.success;
  },
  ending: {
    label: 'Try the other bank',
    invite:
      'Keep every third day and the roll, and move Pip to the other side of noon. Which bank do you think the rain will reach now?',
    question:
      'Keep the visits and the gesture fixed. Which phrase changes the ending when you move from dawn to dusk?',
    alternate: (solved) => ({
      ...solved,
      time: solved.time === 'dusk' ? 'dawn' : 'dusk',
    }),
    name: (level, setup) =>
      performance(level, setup).time === 'dusk'
        ? 'Paper boats at dusk'
        : 'Market at dawn',
  },
};
