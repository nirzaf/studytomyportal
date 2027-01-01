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

/**
 * Grade 11 English (Sri Lanka), Unit 5, Best Use of Time: time idioms in
 * context. One fixed centre drawing is reframed by the panels either side of
 * it, so the same action can carry two different motives. The four motive
 * keys below are development keys only; pupils always see the actual scenes
 * and words, never the keys.
 */

export type Motive = 'queue' | 'cover' | 'recover' | 'close';

export interface Panel {
  /** Caption printed under the opening panorama window. */
  readonly opening: string;
  /** The spoken idiom line for this motive. */
  readonly line: string;
  /** Caption printed under the ending panorama window. */
  readonly ending: string;
  /** What the opening window draws. */
  readonly openingScene: string;
  /** What the ending window draws. */
  readonly endingScene: string;
  /** The tiny literal joke the ink draws across the gutter after a test. */
  readonly joke: string;
  /** Short name for the motive, used in support overlays. */
  readonly need: string;
}

export const PANELS: Readonly<Record<Motive, Panel>> = {
  queue: {
    opening: 'I’m all set. My ride is still half an hour away.',
    line: 'I’ll pass the time.',
    ending: 'That kept me amused until my ride arrived.',
    openingScene: 'a waiting bench beside a ride notice',
    endingScene: 'the ride pulling in as the wait ends',
    joke: 'a clock passed hand to hand like a ball',
    need: 'time to spare',
  },
  cover: {
    opening: 'The others need longer. People are about to go in.',
    line: 'I’ll buy us some time.',
    ending: 'I kept everyone occupied until the others were ready.',
    openingScene: 'a restless audience at a closed door',
    endingScene: 'the others ready as the doors open',
    joke: 'a coin dropped into a till that dispenses a minute',
    need: 'time for someone else',
  },
  recover: {
    opening: 'I lost an hour. I have twice as much work left as usual.',
    line: 'I’ll make up for lost time.',
    ending: 'Working faster has put me back on schedule.',
    openingScene: 'a delayed work list with an hour crossed out',
    endingScene: 'the list finished and back on schedule',
    joke: 'a torn calendar stitched back together',
    need: 'missing time to recover',
  },
  close: {
    opening: 'That’s enough work for today.',
    line: 'I’ll call it a day.',
    ending: 'Tools away. I’m heading home to rest.',
    openingScene: 'a tired worker setting down the tools',
    endingScene: 'tools packed away and the walk home',
    joke: 'a telephone call to the setting sun',
    need: 'the end of the working day',
  },
};

/** Display orders from the script: openings, endings and spoken lines differ. */
export const OPENING_ORDER: readonly Motive[] = [
  'queue',
  'cover',
  'recover',
  'close',
];
export const ENDING_ORDER: readonly Motive[] = [
  'close',
  'recover',
  'queue',
  'cover',
];
export const LINE_ORDER: readonly Motive[] = [
  'recover',
  'cover',
  'close',
  'queue',
];

export interface Person {
  readonly name: string;
  /** What this person is doing in the shared panorama. */
  readonly action: string;
  /** The motive their action belongs to. */
  readonly motive: Motive;
}

export type MinuteData =
  | {
      readonly mode: 'frame';
      readonly centre: string;
      readonly centreScene: string;
      readonly speaker: string;
      /** The locked spoken line. */
      readonly fixed: Motive;
      readonly accepted: readonly (readonly Motive[])[];
    }
  | {
      readonly mode: 'voice';
      readonly centre: string;
      readonly centreScene: string;
      readonly people: readonly Person[];
      /** Accepted [speaker name, line motive] pairs. */
      readonly accepted: readonly (readonly [string, Motive])[];
    }
  | {
      readonly mode: 'twist';
      readonly centre: string;
      readonly centreScene: string;
      readonly speaker: string;
      /** Accepted [opening, line, ending] motive triples. */
      readonly accepted: readonly (readonly Motive[])[];
    };

const ID = 'borrowed-minute';
export const DATA: Readonly<Record<string, MinuteData>> = {
  [`${ID}-l1`]: {
    mode: 'frame',
    centre: 'marquee',
    centreScene:
      'A presenter addresses a queue beside a closed marquee while builders work inside.',
    speaker: 'The presenter',
    fixed: 'cover',
    accepted: [['cover', 'cover']],
  },
  [`${ID}-l2`]: {
    mode: 'voice',
    centre: 'stall',
    centreScene: 'Four people share one panorama around a market stall.',
    people: [
      {
        name: 'Tasha',
        action: 'sketches on a bench until her lift comes',
        motive: 'queue',
      },
      {
        name: 'Din',
        action: 'races through overdue labels',
        motive: 'recover',
      },
      {
        name: 'Faz',
        action: 'distracts the crowd for a colleague',
        motive: 'cover',
      },
      {
        name: 'Jan',
        action: 'closes a case for the night',
        motive: 'close',
      },
    ],
    accepted: [['Tasha', 'queue']],
  },
  [`${ID}-l3`]: {
    mode: 'frame',
    centre: 'stapler',
    centreScene: 'A stapler disappears into a bag at the end of the day.',
    speaker: 'The worker',
    fixed: 'close',
    accepted: [['close', 'close']],
  },
  [`${ID}-l4`]: {
    mode: 'voice',
    centre: 'folders',
    centreScene: 'Four workers fold paper at one long table.',
    people: [
      {
        name: 'Din',
        action: 'has finished and folds a paper toy while waiting',
        motive: 'queue',
      },
      {
        name: 'Tasha',
        action: 'packs up for bed',
        motive: 'close',
      },
      {
        name: 'Jan',
        action: 'folds overdue leaflets twice as quickly as before',
        motive: 'recover',
      },
      {
        name: 'Faz',
        action: 'entertains customers during a repair',
        motive: 'cover',
      },
    ],
    accepted: [['Jan', 'recover']],
  },
  [`${ID}-l5`]: {
    mode: 'twist',
    centre: 'poet',
    centreScene:
      'A poet signs a card while the artist behind the screen is still hanging the last prints.',
    speaker: 'The poet',
    accepted: [['cover', 'cover', 'cover']],
  },
  [`${ID}-l6`]: {
    mode: 'frame',
    centre: 'vendor',
    centreScene: 'A vendor folds a receipt into a tiny boat on the kerb.',
    speaker: 'The vendor',
    fixed: 'queue',
    accepted: [['queue', 'queue']],
  },
  [`${ID}-l7`]: {
    mode: 'voice',
    centre: 'roof',
    centreScene: 'Four workers wave, sign and doodle on a rooftop.',
    people: [
      {
        name: 'Jan',
        action:
          'waves an audience towards a side attraction while the stand is repaired',
        motive: 'cover',
      },
      {
        name: 'Faz',
        action: 'waves goodbye and puts away his tools for the night',
        motive: 'close',
      },
      {
        name: 'Din',
        action: 'signs a late batch of posters faster',
        motive: 'recover',
      },
      {
        name: 'Tasha',
        action: 'doodles until her bus arrives',
        motive: 'queue',
      },
    ],
    accepted: [['Faz', 'close']],
  },
  [`${ID}-l8`]: {
    mode: 'twist',
    centre: 'sketch',
    centreScene:
      'A seated illustrator draws at speed. The page shows no audience, destination or packing.',
    speaker: 'The illustrator',
    accepted: [
      ['queue', 'queue', 'queue'],
      ['recover', 'recover', 'recover'],
    ],
  },
  [`${ID}-r1`]: {
    mode: 'frame',
    centre: 'courier',
    centreScene:
      'A courier redraws an entire batch of maps at twice her usual speed.',
    speaker: 'The courier',
    fixed: 'recover',
    accepted: [['recover', 'recover']],
  },
  [`${ID}-r2`]: {
    mode: 'voice',
    centre: 'sign',
    centreScene: 'Four people work around a half-hung sign.',
    people: [
      {
        name: 'Tasha',
        action: 'chats to visitors while a colleague hangs a sign',
        motive: 'cover',
      },
      {
        name: 'Jan',
        action: 'relaxes until his lift comes',
        motive: 'queue',
      },
      {
        name: 'Faz',
        action: 'hurries to clear late orders',
        motive: 'recover',
      },
      { name: 'Din', action: 'packs for the night', motive: 'close' },
    ],
    accepted: [['Tasha', 'cover']],
  },
  [`${ID}-r3`]: {
    mode: 'twist',
    centre: 'apron',
    centreScene: 'A maker hangs up her apron for the night.',
    speaker: 'The maker',
    accepted: [['close', 'close', 'close']],
  },
  [`${ID}-bonus`]: {
    mode: 'twist',
    centre: 'story',
    centreScene:
      'The illustrator tells a story to pass or to buy a few minutes.',
    speaker: 'The illustrator',
    accepted: [
      ['queue', 'queue', 'queue'],
      ['cover', 'cover', 'cover'],
    ],
  },
};

export function minuteData(level: Level): MinuteData {
  const data = DATA[level.id];
  if (!data) throw new Error(`No borrowed-minute data for ${level.id}`);
  return data;
}

const motive = (value: unknown): Motive =>
  (Object.keys(PANELS) as Motive[]).includes(value as Motive)
    ? (value as Motive)
    : 'queue';

/** The three captions a setup currently reads as, left to right. */
export function stripText(
  data: MinuteData,
  setup: Setup,
): { opening: string; speaker: string; line: string; ending: string } {
  if (data.mode === 'frame')
    return {
      opening: PANELS[motive(setup.opening)].opening,
      speaker: data.speaker,
      line: PANELS[data.fixed].line,
      ending: PANELS[motive(setup.ending)].ending,
    };
  if (data.mode === 'voice') {
    const person =
      data.people.find((p) => p.name === setup.speaker) ?? data.people[0];
    return {
      opening: `${person.name} ${person.action}.`,
      speaker: person.name,
      line: PANELS[motive(setup.line)].line,
      ending: PANELS[motive(setup.line)].ending,
    };
  }
  return {
    opening: PANELS[motive(setup.opening)].opening,
    speaker: data.speaker,
    line: PANELS[motive(setup.line)].line,
    ending: PANELS[motive(setup.ending)].ending,
  };
}

/** The motive whose literal joke is revealed once a page has been tested. */
export function jokeMotive(data: MinuteData, setup: Setup): Motive {
  if (data.mode === 'frame') return data.fixed;
  return motive(setup.line);
}

const SPECIFIC: Readonly<Record<string, string>> = {
  'minute-l1-spare':
    'That opening gives the presenter spare time. Who needs the extra minutes here?',
  'minute-l2-delay': 'Tasha is waiting. She is not delaying anyone else.',
  'minute-l3-catchup':
    'Catching up would require more work now. Whose plan ends here?',
  'minute-l4-toy':
    'Din’s paper toy fills a gap. Look for work that should already be finished.',
  'minute-l5-idle':
    'An idle signature would fill the poet’s own wait. The artist needs the time.',
  'minute-l6-closed': 'The shop has already closed. What explains the folding?',
  'minute-l7-stays': 'Jan stays to help. Follow the tools going away.',
  'minute-l8-audience': 'There’s no audience to hold back.',
  'minute-l8-crossed': 'Was she filling spare time or recovering missing time?',
  'minute-r1-waiting': 'More waiting would deepen the delay.',
  'minute-r2-jan': 'Jan needs no extra time.',
  'minute-r3-tomorrow': 'Tomorrow’s list can wait. End the shift today.',
  'minute-bonus-beneficiary': 'Follow whose time matters.',
};

function judge(data: MinuteData, short: string, setup: Setup): Verdict {
  // Check the eligible opening or speaker, the spoken intention, then the
  // ending, omitting locked controls. In multi-ending scenes every later
  // choice must follow the selected eligible opening.
  if (data.mode === 'voice') {
    const wanted = data.accepted[0];
    if (setup.speaker !== wanted[0]) {
      if (short === 'l4' && setup.speaker === 'Din') return no('minute-l4-toy');
      if (short === 'l7' && setup.speaker === 'Jan')
        return no('minute-l7-stays');
      if (short === 'r2' && setup.speaker === 'Jan') return no('minute-r2-jan');
      return no('minute-speaker');
    }
    if (setup.line !== wanted[1]) {
      if (short === 'l2' && setup.line === 'cover')
        return no('minute-l2-delay');
      return no('minute-line');
    }
    return yes;
  }
  const opening = motive(setup.opening);
  const eligible = data.accepted.filter((row) => row[0] === opening);
  if (eligible.length === 0) {
    if (short === 'l1' && opening === 'queue') return no('minute-l1-spare');
    if (short === 'l3' && opening === 'recover') return no('minute-l3-catchup');
    if (short === 'l5' && opening === 'queue') return no('minute-l5-idle');
    if (short === 'l6' && opening === 'close') return no('minute-l6-closed');
    if (short === 'l8' && opening === 'cover') return no('minute-l8-audience');
    if (short === 'r1' && (opening === 'cover' || opening === 'queue'))
      return no('minute-r1-waiting');
    if (short === 'r3' && opening === 'queue') return no('minute-r3-tomorrow');
    if (short === 'bonus') return no('minute-bonus-beneficiary');
    return no('minute-opening');
  }
  if (data.mode === 'twist' && !eligible.some((row) => row[1] === setup.line))
    return no('minute-line');
  const endingIndex = data.mode === 'twist' ? 2 : 1;
  if (!eligible.some((row) => row[endingIndex] === setup.ending)) {
    if (short === 'l8') return no('minute-l8-crossed');
    return no('minute-ending');
  }
  return yes;
}

const frame = levelsFor('frame', 'frame');
const voice = levelsFor('voice', 'voice');
const twist = levelsFor('twist', 'twist');

export const borrowedMinute: GameDefinition = {
  id: 'borrowed-minute',
  title: 'The Borrowed Minute',
  genre: 'Comic editor with a mischievous second illustrator',
  setting:
    'A night market for independent comics, where Yara has printed her first issue in ink that takes figures of speech literally.',
  role: 'Comic editor',
  guide: {
    name: 'Yara',
    description:
      'the comic artist whose literal ink turns every idiom into a drawing',
  },
  intro: [
    'I asked the ink for another minute. It gave me a receipt.',
    'Coins roll out of a clock in my first issue, because the ink takes figures of speech literally. Say “buy time” and a till dispenses minutes.',
    'Give the joke a story a reader can follow. Move the edges of the drawing to expose a motive, point a speech bubble at a speaker and let the reader see the consequence.',
  ],
  invitation: 'Open the proof',
  mission:
    'Complete eight strips to open the fold-out cover, where one drawing of a person sketching can mean two different things.',
  testLabel: 'Turn the page',
  skills: [
    {
      id: 'frame',
      label: 'Infer meaning',
      objective: 'Infer an expression from what happens on either side of it.',
      mechanic: 'Crop the panel before and after a fixed line.',
      evidence:
        'The opening establishes a need and the ending resolves it in the stated way.',
    },
    {
      id: 'voice',
      label: 'Attribute intention',
      objective: 'Give a speaker a line that fits the speaker’s motive.',
      mechanic: 'Bend a balloon tail towards a speaker and letter the balloon.',
      evidence:
        'The chosen person performs the requested action and the line explains its purpose.',
    },
    {
      id: 'twist',
      label: 'Compose a change of meaning',
      objective:
        'Create a coherent ending by changing the context of one action.',
      mechanic:
        'Keep one middle drawing while moving both crops and rewriting the line.',
      evidence: 'One uninterrupted chain survives both page turns.',
    },
  ],
  levels: [
    frame(
      {
        id: `${ID}-l1`,
        stage: 2,
        name: 'A minute for sale',
        story: 'The display inside still needs a shelf.',
        task: 'Crop the problem and its solution around the presenter’s line.',
        hints: [
          'Look behind the presenter.',
          'The others are still working.',
          'Show people about to enter, then the others ready.',
        ],
        success: 'The presenter gave the builders longer.',
        support:
          'Two tracks are traced: the conversation outside and the work continuing inside.',
      },
      { opening: 'cover', ending: 'cover' },
      { opening: 'queue', ending: 'recover' },
      { opening: 'cover', ending: 'cover' },
    ),
    voice(
      {
        id: `${ID}-l2`,
        stage: 3,
        name: 'Four hands at the stall',
        story: 'One of them has nothing left to do.',
        task: 'Give the idle sketcher a line explaining the drawing.',
        hints: [
          'Find the bench.',
          'Tasha is already ready.',
          'Let Tasha say ‘I’ll pass the time.’',
        ],
        success: 'Drawing makes the wait pleasant.',
        support: 'The empty task list beside the lift booking is outlined.',
      },
      { speaker: 'Tasha', line: 'queue' },
      { speaker: 'Din', line: 'cover' },
      { speaker: 'Tasha', line: 'queue' },
    ),
    frame(
      {
        id: `${ID}-l3`,
        stage: 4,
        name: 'The last staple',
        story: 'Leave the rest for tomorrow.',
        task: 'Frame a decision to finish work for today.',
        hints: [
          'Study the bag.',
          'Look for the decision to stop.',
          'Choose enough work, then home to rest.',
        ],
        success: 'Stopping makes sense even with a few jobs left.',
        support: 'A closed day column stands beside an open tomorrow column.',
      },
      { opening: 'close', ending: 'close' },
      { opening: 'recover', ending: 'cover' },
      { opening: 'close', ending: 'close' },
    ),
    voice(
      {
        id: `${ID}-l4`,
        stage: 4,
        name: 'Half a stack behind',
        story: 'Two folders. Only one is behind.',
        task: 'Give the worker clearing a backlog the right thought.',
        hints: [
          'Find the backlog.',
          'Jan has doubled the pace.',
          'Give Jan ‘I’ll make up for lost time.’',
        ],
        success: 'Jan is catching up.',
        support: 'Planned and actual leaflet totals are overlaid.',
      },
      { speaker: 'Jan', line: 'recover' },
      { speaker: 'Din', line: 'queue' },
      { speaker: 'Jan', line: 'recover' },
    ),
    twist(
      {
        id: `${ID}-l5`,
        stage: 5,
        name: 'A long autograph',
        story: 'That wonderfully long signature was a favour.',
        task: 'Explain how signing cards kept visitors outside for the artist.',
        hints: [
          'Trace the audience.',
          'The poet is delaying entry.',
          'Use the waiting crowd, ‘buy us some time’ and the ready team.',
        ],
        success: 'The signing gave the artist a few minutes.',
        support:
          'A moving line is drawn from the queue to the unfinished wall.',
      },
      { opening: 'cover', line: 'cover', ending: 'cover' },
      { opening: 'queue', line: 'queue', ending: 'cover' },
      { opening: 'cover', line: 'cover', ending: 'cover' },
    ),
    frame(
      {
        id: `${ID}-l6`,
        stage: 5,
        name: 'Origami on the kerb',
        story:
          'The shop is shut, but our last strip is about the next half hour.',
        task: 'Show the vendor amusing herself while she waits for transport.',
        hints: [
          'Find the transport clue.',
          'The vendor has no work left.',
          'Use the delayed ride and the enjoyable wait.',
        ],
        success: 'The wait is the point of the drawing.',
        support: 'Only the interval between closing and collection is shaded.',
      },
      { opening: 'queue', ending: 'queue' },
      { opening: 'close', ending: 'close' },
      { opening: 'queue', ending: 'queue' },
    ),
    voice(
      {
        id: `${ID}-l7`,
        stage: 6,
        name: 'A wave from the roof',
        story: 'A wave can greet people or dismiss them.',
        task: 'Give the departing worker a line about ending the shift.',
        hints: [
          'Compare the waves.',
          'Look for packed tools.',
          'Let Faz call it a day.',
        ],
        success: 'Faz has finished for today.',
        support:
          'Both hands are frozen, then what each worker does next is revealed.',
      },
      { speaker: 'Faz', line: 'close' },
      { speaker: 'Jan', line: 'close' },
      { speaker: 'Faz', line: 'close' },
    ),
    twist(
      {
        id: `${ID}-l8`,
        stage: 7,
        name: 'The same sketch twice',
        story: 'One drawing, two completely different reasons for drawing.',
        task: 'Use the sketch as a private pastime or a rush to finish overdue drawings. Give your cover a cause, a line and a result.',
        hints: [
          'Choose a motive.',
          'Follow the ride or the overdue work.',
          'Try the ride, ‘pass the time’ and the enjoyable wait.',
        ],
        success: 'She was ready all along.',
        support: 'A blank job list is contrasted with a full one.',
      },
      { opening: 'queue', line: 'queue', ending: 'queue' },
      { opening: 'recover', line: 'queue', ending: 'close' },
      { opening: 'queue', line: 'queue', ending: 'queue' },
    ),
  ],
  reviews: [
    frame(
      {
        id: `${ID}-r1`,
        stage: 4,
        name: 'The redrawn map',
        story: 'The broken copier cost us an hour.',
        task: 'Show the courier recovering an hour.',
        hints: [
          'Find the lost hour.',
          'Catch up.',
          'Pair the backlog with working faster.',
        ],
        success: 'Back on course.',
        support: 'Progress is marked against the original schedule.',
      },
      { opening: 'recover', ending: 'recover' },
      { opening: 'cover', ending: 'queue' },
      { opening: 'recover', ending: 'recover' },
    ),
    voice(
      {
        id: `${ID}-r2`,
        stage: 4,
        name: 'The late sign',
        story: 'The sign needs another hook.',
        task: 'Give the person delaying entry a line.',
        hints: [
          'Find the colleague.',
          'Look for visitors.',
          'Tasha buys time.',
        ],
        success: 'They’re ready.',
        support: 'The visitors are connected to the hook.',
      },
      { speaker: 'Tasha', line: 'cover' },
      { speaker: 'Jan', line: 'cover' },
      { speaker: 'Tasha', line: 'cover' },
    ),
    twist(
      {
        id: `${ID}-r3`,
        stage: 4,
        name: 'Empty apron',
        story: 'No more orders today.',
        task: 'Edit the decision to stop.',
        hints: [
          'Look at the apron.',
          'End the shift.',
          'Use enough work, ‘call it a day’ and rest.',
        ],
        success: 'That’s the last job.',
        support: 'Further work today is crossed out.',
      },
      { opening: 'close', line: 'close', ending: 'close' },
      { opening: 'queue', line: 'close', ending: 'recover' },
      { opening: 'close', line: 'close', ending: 'close' },
    ),
  ],
  bonus: twist(
    {
      id: `${ID}-bonus`,
      stage: 8,
      name: 'One last story',
      story: 'Who benefits from these extra minutes?',
      task: 'Make the story entertain its teller while waiting or delay entry for the team.',
      hints: [
        'Pick one motive.',
        'Look for a ride or a queue.',
        'Use the waiting crowd, buying time and a ready team.',
      ],
      success: 'A second story fits.',
      support:
        'Motives are paired with their beneficiaries: the teller, or the team inside.',
    },
    { opening: 'queue', line: 'queue', ending: 'queue' },
    { opening: 'close', line: 'queue', ending: 'recover' },
    { opening: 'queue', line: 'queue', ending: 'queue' },
  ),
  misconceptions: {
    'minute-opening': 'Find the need in the opening.',
    'minute-speaker': 'Follow the person doing this.',
    'minute-line': 'Whose time is being used?',
    'minute-ending': 'Trace the result back to that decision.',
    ...SPECIFIC,
  },
  badges: {
    finish: 'Issue One',
    bounceBack: 'Second Draft',
    secure: 'Double Meaning',
  },
  collectible: 'pin-up',
  recap: [
    'Read what came before.',
    'Check who needs the time.',
    'Look for the result that fits.',
  ],
  sceneNotes:
    'A living comic strip at a night market: inked panels with halftone shading, one caption per window and a fixed centre illustration. Speaker tails carry a high-contrast outline. The literal joke across the gutter appears only after the page is turned, so it never gives the answer away. Comparing endings keeps the centre art and moves the opening to the other accepted motive; the design challenge gives two people at one table different reasons to keep drawing.',
  controls: (level) => {
    const data = minuteData(level);
    const opening = choice(
      'opening',
      'Opening panel',
      Object.fromEntries(
        OPENING_ORDER.map((key) => [key, PANELS[key].opening]),
      ),
    );
    const ending = choice(
      'ending',
      'Ending panel',
      Object.fromEntries(ENDING_ORDER.map((key) => [key, PANELS[key].ending])),
    );
    const line = choice(
      'line',
      'Spoken line',
      Object.fromEntries(LINE_ORDER.map((key) => [key, PANELS[key].line])),
    );
    if (data.mode === 'frame') return [opening, ending];
    if (data.mode === 'voice')
      return [
        choice(
          'speaker',
          'Speaker',
          Object.fromEntries(
            data.people.map((person) => [
              person.name,
              `${person.name} — ${person.action}`,
            ]),
          ),
        ),
        line,
      ];
    return [opening, line, ending];
  },
  evaluate: (level, setup) =>
    judge(minuteData(level), level.id.slice(ID.length + 1), setup),
  successLine: (level, setup) => {
    if (level.id === `${ID}-l8`)
      return setup.opening === 'recover'
        ? 'She caught up just in time.'
        : 'She was ready all along.';
    return level.success;
  },
  describe: (level, setup) => {
    const data = minuteData(level);
    const strip = stripText(data, setup);
    const cast =
      data.mode === 'voice'
        ? ` In the panorama, ${data.people
            .map((person) => `${person.name} ${person.action}`)
            .join('; ')}.`
        : ` Centre panel: ${data.centreScene}`;
    return `Opening caption: “${strip.opening}” Speaker: ${strip.speaker}. Line: “${strip.line}” Closing caption: “${strip.ending}”${cast}`;
  },
  ending: {
    label: 'Change her reason',
    invite:
      'The centre drawing stays exactly as it is. Predict what her line and the last panel must say if her reason changes.',
    question:
      'Same sketch, two covers. Which panels told you why she was really drawing?',
    alternate: (solved) => ({
      ...solved,
      opening: solved.opening === 'queue' ? 'recover' : 'queue',
    }),
    name: (_level, setup) =>
      setup.opening === 'recover' ? 'She caught up' : 'She was ready',
  },
};
