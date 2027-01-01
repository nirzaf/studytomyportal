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
 * Grade 11 English (Sri Lanka), Unit 9, Enigma: evidence and modal
 * language. A parcel always reaches exactly one of four lockers. Verified
 * entries carry a square stamp and the word Record; a Guess has no power to
 * close a route. The report uses the strongest justified description:
 * must be for a sole remaining destination, might be for a surviving one
 * among several, cannot be for a ruled-out one.
 */

export type Locker = 'A' | 'B' | 'C' | 'D';
export const LOCKERS: readonly Locker[] = ['A', 'B', 'C', 'D'];
export const MODALS = ['must', 'might', 'cannot'] as const;

export interface LockerInfo {
  readonly locker: Locker;
  readonly deck: 'Roof' | 'Quay';
  readonly badge: 'Leaf' | 'Star';
  readonly carrier: 'Wheel' | 'Feather';
}

export const LOCKER_TABLE: Readonly<Record<Locker, LockerInfo>> = {
  A: { locker: 'A', deck: 'Roof', badge: 'Leaf', carrier: 'Wheel' },
  B: { locker: 'B', deck: 'Roof', badge: 'Star', carrier: 'Feather' },
  C: { locker: 'C', deck: 'Quay', badge: 'Leaf', carrier: 'Feather' },
  D: { locker: 'D', deck: 'Quay', badge: 'Star', carrier: 'Wheel' },
};

export interface LogLine {
  readonly kind: 'record' | 'guess';
  readonly text: string;
}

export type ParcelData =
  | {
      readonly mode: 'map';
      readonly scene: string;
      readonly lines: readonly [LogLine, LogLine];
      /** Lockers compatible with every record, written together: “AB”. */
      readonly open: string;
    }
  | {
      readonly mode: 'claim';
      readonly scene: string;
      readonly lines: readonly [LogLine, LogLine];
      /** Lockers compatible with every record. */
      readonly open: string;
      /** The locker the brief identifies by its attributes. */
      readonly target: Locker;
      readonly modal: (typeof MODALS)[number];
      /** The verified line that alone supports the distinction: 1 or 2. */
      readonly pin: '1' | '2';
    }
  | {
      readonly mode: 'report';
      readonly scene: string;
      readonly lines: readonly [LogLine, LogLine];
      readonly open: string;
      /** Accepted [locker, modal] reports on the complete map. */
      readonly reports: readonly (readonly [Locker, string])[];
      /** Extra receipt wording shown above the log, for the finale. */
      readonly receipt?: string;
    };

const ID = 'parcel-zero';
const record = (text: string): LogLine => ({ kind: 'record', text });
const guess = (text: string): LogLine => ({ kind: 'guess', text });

export const DATA: Readonly<Record<string, ParcelData>> = {
  [`${ID}-l1`]: {
    mode: 'map',
    scene: 'ramp',
    lines: [
      record('The carrier went up to the roof.'),
      guess('Probably a leaf badge.'),
    ],
    open: 'AB',
  },
  [`${ID}-l2`]: {
    mode: 'claim',
    scene: 'hatch',
    lines: [
      record('The parcel reached the roof.'),
      record('Its badge was a leaf.'),
    ],
    open: 'A',
    target: 'C',
    modal: 'cannot',
    pin: '1',
  },
  [`${ID}-l3`]: {
    mode: 'map',
    scene: 'feather',
    lines: [
      record('The carrier mark was not a wheel.'),
      record('The parcel stayed on the quay.'),
    ],
    open: 'C',
  },
  [`${ID}-l4`]: {
    mode: 'claim',
    scene: 'pencil',
    lines: [
      guess('I’m sure the delivery went upstairs.'),
      record('The carrier bore a feather.'),
    ],
    open: 'BC',
    target: 'B',
    modal: 'might',
    pin: '2',
  },
  [`${ID}-l5`]: {
    mode: 'report',
    scene: 'joint',
    lines: [
      record('The badge was a leaf.'),
      record('The carrier bore a wheel.'),
    ],
    open: 'A',
    reports: [['A', 'must']],
  },
  [`${ID}-l6`]: {
    mode: 'map',
    scene: 'fan',
    lines: [
      record('The parcel had a wheel mark or a star badge, or both.'),
      guess('It was definitely downstairs.'),
    ],
    open: 'ABD',
  },
  [`${ID}-l7`]: {
    mode: 'claim',
    scene: 'star',
    lines: [
      record('Neither a leaf nor a feather appeared on this delivery.'),
      guess('The roof office is usually busy.'),
    ],
    open: 'D',
    target: 'D',
    modal: 'must',
    pin: '1',
  },
  [`${ID}-l8`]: {
    mode: 'report',
    scene: 'zero',
    receipt: 'ZERO. Badge scanned. Deck unreadable.',
    lines: [
      record('The badge was a star.'),
      record(
        'The display repeats the parcel label at every locker with that badge.',
      ),
    ],
    open: 'BD',
    reports: [
      ['B', 'might'],
      ['D', 'might'],
    ],
  },
  [`${ID}-r1`]: {
    mode: 'map',
    scene: 'seal',
    lines: [record('A leaf, on either deck.'), guess('A wheel.')],
    open: 'AC',
  },
  [`${ID}-r2`]: {
    mode: 'claim',
    scene: 'stamp',
    lines: [guess('I saw a star.'), record('The badge was a leaf.')],
    open: 'AC',
    target: 'B',
    modal: 'cannot',
    pin: '2',
  },
  [`${ID}-r3`]: {
    mode: 'report',
    scene: 'quay',
    lines: [
      record('The carrier went to the quay.'),
      record('The badge was a star.'),
    ],
    open: 'D',
    reports: [['D', 'must']],
  },
  [`${ID}-bonus`]: {
    mode: 'report',
    scene: 'torn',
    lines: [record('The wheel mark is intact.'), guess('Probably a star.')],
    open: 'AD',
    reports: [
      ['A', 'might'],
      ['D', 'might'],
    ],
  },
};

export function parcelData(level: Level): ParcelData {
  const data = DATA[level.id];
  if (!data) throw new Error(`No parcel-zero data for ${level.id}`);
  return data;
}

/** The guess line in the finale file, read after the two records. */
export const FINALE_GUESS = 'I think I saw a wheel.';

/** Open lockers in a setup, written together in alphabetical order. */
export const openIn = (setup: Setup): string =>
  LOCKERS.filter((locker) => setup[locker.toLowerCase()] === 'open').join('');

/** The report sentence a setup currently makes, if it has one. */
export function claimSentence(setup: Setup): string | null {
  if (!setup.locker || !setup.modal) return null;
  return `The parcel ${String(setup.modal)} be in locker ${String(setup.locker)}.`;
}

const SPECIFIC: Readonly<Record<string, string>> = {
  'parcel-l1-leaf':
    'The leaf was somebody’s guess. Which other locker is on the roof?',
  'parcel-l2-deck':
    'The leaf agrees with C. It cannot overrule the roof record.',
  'parcel-l3-quay': 'B passes the first line. Does it stay on the quay?',
  'parcel-l4-voice':
    'Confidence in someone’s voice does not turn a guess into a scan.',
  'parcel-l5-leaf': 'A leaf alone leaves C open. Check its carrier mark.',
  'parcel-l6-both': 'D meets both descriptions. Read the last two words.',
  'parcel-l7-neither':
    'Neither excludes each sign. Try finding a second locker without either one.',
  'parcel-l8-wheel':
    'The wheel is unverified. A second light gives us another possible locker. The depot sent one book.',
  'parcel-r1-wheel': 'The wheel is a guess. Keep every leaf locker open.',
  'parcel-r2-guess': 'A guess cannot cancel the stamped leaf.',
  'parcel-r3-deck': 'B fails the deck clue.',
  'parcel-bonus-carrier': 'Only the carrier is confirmed.',
};

function judge(data: ParcelData, short: string, setup: Setup): Verdict {
  // Check map membership in A–D order, then the selected locker, the
  // strength of the claim and the pinned line, skipping absent controls.
  if (data.mode !== 'claim') {
    for (const locker of LOCKERS) {
      const shouldOpen = data.open.includes(locker);
      const isOpen = setup[locker.toLowerCase()] === 'open';
      if (shouldOpen === isOpen) continue;
      if (short === 'l1' && openIn(setup) === 'A') return no('parcel-l1-leaf');
      if (short === 'l3' && locker === 'B' && isOpen)
        return no('parcel-l3-quay');
      if (short === 'l5' && locker === 'C' && isOpen)
        return no('parcel-l5-leaf');
      if (short === 'l6' && locker === 'D' && !isOpen)
        return no('parcel-l6-both');
      if (short === 'l8' && locker === 'B' && !isOpen)
        return no('parcel-l8-wheel');
      if (short === 'r1' && locker === 'C' && !isOpen)
        return no('parcel-r1-wheel');
      if (short === 'r3' && locker === 'B' && isOpen)
        return no('parcel-r3-deck');
      return no(isOpen ? 'parcel-open' : 'parcel-closed');
    }
  }
  if (data.mode === 'claim') {
    if (setup.locker !== data.target) return no('parcel-locker');
    if (setup.modal !== data.modal) {
      if (short === 'l7') return no('parcel-l7-neither');
      return no('parcel-modal');
    }
    if (setup.pin !== data.pin) {
      if (short === 'l2') return no('parcel-l2-deck');
      if (short === 'l4') return no('parcel-l4-voice');
      if (short === 'r2') return no('parcel-r2-guess');
      return no('parcel-pin');
    }
    return yes;
  }
  if (data.mode === 'report') {
    const rows = data.reports.filter(([locker]) => locker === setup.locker);
    if (rows.length === 0) return no('parcel-locker');
    if (!rows.some(([, modal]) => modal === setup.modal)) {
      if (short === 'l8') return no('parcel-modal');
      if (short === 'bonus') return no('parcel-bonus-carrier');
      return no('parcel-modal');
    }
  }
  return yes;
}

const narrow = levelsFor('narrow', 'map');
const qualify = levelsFor('qualify', 'claim');
const defend = levelsFor('defend', 'report');

/** Branch buttons for a map or report, in A, B, C, D order. */
const branchControls = () =>
  LOCKERS.map((locker) => {
    const info = LOCKER_TABLE[locker];
    return choice(
      locker.toLowerCase(),
      `Locker ${locker} route (${info.deck}, ${info.badge} badge, ${info.carrier} mark)`,
      { open: `Locker ${locker} open`, closed: `Locker ${locker} closed` },
    );
  });

export const parcelZero: GameDefinition = {
  id: 'parcel-zero',
  title: 'Parcel Zero',
  genre: 'A deduction game in a floating parcel depot',
  setting:
    'A floating parcel depot where the label ZERO has appeared over two different lockers, although a single travelling sketchbook was sent.',
  role: 'Apprentice dispatcher',
  guide: {
    name: 'Ravi',
    description:
      'the apprentice dispatcher who watched the double label appear and refuses to trust a feeling',
  },
  intro: [
    'One parcel. Two labels. I’ve got a feeling about the roof, but a feeling won’t do.',
    'A single travelling sketchbook was sent. Did it somehow arrive twice?',
    'Read the earlier records. Keep every route that still fits.',
  ],
  invitation: 'Unfold the depot',
  mission:
    'Finish eight files to discover the difference between the receipt’s shared routing mark and a unique delivery address.',
  testLabel: 'Test the route',
  skills: [
    {
      id: 'narrow',
      label: 'Read for evidence',
      objective: 'Distinguish a record from speculation.',
      mechanic: 'Fold away routes contradicted by the text.',
      evidence:
        'The open branches are exactly those compatible with the whole record.',
    },
    {
      id: 'qualify',
      label: 'Choose the strength of a claim',
      objective: 'Express what is possible, necessary or ruled out.',
      mechanic: 'Pin a record to a locker and turn a modal dial.',
      evidence:
        'The specific sentence and its supporting record meet the brief.',
    },
    {
      id: 'defend',
      label: 'Preserve alternatives',
      objective:
        'Build a defensible claim while keeping alternative explanations visible.',
      mechanic:
        'Send a test parcel from the surviving map and attach a report.',
      evidence:
        'The map is complete, the named route fits the task and the wording reflects the remaining alternatives.',
    },
  ],
  levels: [
    narrow(
      {
        id: `${ID}-l1`,
        stage: 2,
        name: 'Up the ramp',
        story: 'I heard someone mention a leaf. Did the scanner say that?',
        task: 'Close the paths the record rules out. Keep all others.',
        hints: [
          'Read the labels beside each line.',
          'Use the roof record.',
          'Leave A and B open.',
        ],
        success: 'The scanner settled the deck only.',
        support:
          'A bar is laid across the roof row and the guess label is dimmed.',
      },
      { a: 'open', b: 'open', c: 'closed', d: 'closed' },
      { a: 'open', b: 'open', c: 'open', d: 'open' },
      { a: 'open', b: 'open', c: 'closed', d: 'closed' },
    ),
    qualify(
      {
        id: `${ID}-l2`,
        stage: 3,
        name: 'The leaf below',
        story: 'A leaf is only half an address.',
        task: 'Point to the quay’s leaf locker. State whether the parcel can be there. Pin the line that settles that question.',
        hints: [
          'Locate the lower leaf.',
          'Find the deck statement.',
          'Choose C, cannot, line one.',
        ],
        success: 'The deck is the decisive clue.',
        support: 'The two leaf lockers are put beside the floor stamp.',
      },
      { locker: 'C', modal: 'cannot', pin: '1' },
      { locker: 'C', modal: 'might', pin: '2' },
      { locker: 'C', modal: 'cannot', pin: '1' },
    ),
    narrow(
      {
        id: `${ID}-l3`,
        stage: 4,
        name: 'A missing wheel',
        story: 'The little word ‘not’ survived the smudge.',
        task: 'Keep only destinations consistent with both lines.',
        hints: [
          'Remove both wheels.',
          'Read the second record as well.',
          'Leave C open alone.',
        ],
        success: 'The quay’s feather fits both.',
        support:
          'The non-wheel and quay selections are overlaid with different hatch marks.',
      },
      { a: 'closed', b: 'closed', c: 'open', d: 'closed' },
      { a: 'closed', b: 'open', c: 'open', d: 'closed' },
      { a: 'closed', b: 'closed', c: 'open', d: 'closed' },
    ),
    qualify(
      {
        id: `${ID}-l4`,
        stage: 4,
        name: 'A persuasive voice',
        story: 'They sound very sure. What does the written evidence allow?',
        task: 'Make the strongest justified claim about the roof’s feather locker and pin the supporting record.',
        hints: [
          'Find both feathers.',
          'Only the carrier mark is verified.',
          'Use B, might, line two.',
        ],
        success: 'The other feather is still possible.',
        support: 'An empty verification square is shown beside the first line.',
      },
      { locker: 'B', modal: 'might', pin: '2' },
      { locker: 'B', modal: 'must', pin: '1' },
      { locker: 'B', modal: 'might', pin: '2' },
    ),
    defend(
      {
        id: `${ID}-l5`,
        stage: 5,
        name: 'A single address',
        story: 'The address line is blank. Can the symbols do its job?',
        task: 'Keep the complete map and make a report naming the only possible destination.',
        hints: [
          'Look among leaf lockers.',
          'The feather cannot stay.',
          'Keep A and report A with must.',
        ],
        success: 'Only one locker carries both.',
        support: 'The two badge lists are superimposed.',
      },
      {
        a: 'open',
        b: 'closed',
        c: 'closed',
        d: 'closed',
        locker: 'A',
        modal: 'must',
      },
      {
        a: 'open',
        b: 'closed',
        c: 'open',
        d: 'closed',
        locker: 'A',
        modal: 'might',
      },
      {
        a: 'open',
        b: 'closed',
        c: 'closed',
        d: 'closed',
        locker: 'A',
        modal: 'must',
      },
    ),
    narrow(
      {
        id: `${ID}-l6`,
        stage: 5,
        name: 'The word between',
        story: 'One locker has the two marks together.',
        task: 'Keep every address the complete record permits.',
        hints: ['Keep the wheels.', 'Add every star.', 'Open A, B and D.'],
        success: 'Both signs together still qualify.',
        support:
          'Two overlapping transparent lists are shown, with D printed once in the overlap.',
      },
      { a: 'open', b: 'open', c: 'closed', d: 'open' },
      { a: 'open', b: 'open', c: 'closed', d: 'closed' },
      { a: 'open', b: 'open', c: 'closed', d: 'open' },
    ),
    qualify(
      {
        id: `${ID}-l7`,
        stage: 6,
        name: 'Neither sign',
        story: 'A list of things it wasn’t might tell us exactly what it was.',
        task: 'Report on the quay’s wheel locker. Pin the statement that supports the strongest claim.',
        hints: [
          'Remove every leaf.',
          'Remove every feather too.',
          'D, must, line one.',
        ],
        success: 'The star and wheel survive.',
        support: 'The excluded signs are crossed out one group at a time.',
      },
      { locker: 'D', modal: 'must', pin: '1' },
      { locker: 'D', modal: 'might', pin: '2' },
      { locker: 'D', modal: 'must', pin: '1' },
    ),
    defend(
      {
        id: `${ID}-l8`,
        stage: 7,
        name: 'Two lights, one book',
        story: 'Two lights came on. Did we actually send two books?',
        task: 'Keep every possible destination. Trace one surviving route and report only what we know about it.',
        hints: [
          'Use the confirmed badge.',
          'The deck is missing.',
          'Keep B and D. Trace either with might.',
        ],
        success: 'The parcel might be in locker B.',
        support:
          'One receipt fans into two projected labels while one sealed book icon is retained.',
      },
      {
        a: 'closed',
        b: 'open',
        c: 'closed',
        d: 'open',
        locker: 'B',
        modal: 'might',
      },
      {
        a: 'closed',
        b: 'closed',
        c: 'closed',
        d: 'open',
        locker: 'D',
        modal: 'must',
      },
      {
        a: 'closed',
        b: 'open',
        c: 'closed',
        d: 'open',
        locker: 'B',
        modal: 'might',
      },
    ),
  ],
  reviews: [
    narrow(
      {
        id: `${ID}-r1`,
        stage: 4,
        name: 'Green seal',
        story: 'Don’t lose the lower route.',
        task: 'Keep every compatible locker.',
        hints: ['Keep the leaves.', 'Inspect both decks.', 'Keep A and C.'],
        success: 'Two choices.',
        support: 'The leaf signs on the two decks are joined.',
      },
      { a: 'open', b: 'closed', c: 'open', d: 'closed' },
      { a: 'open', b: 'closed', c: 'closed', d: 'closed' },
      { a: 'open', b: 'closed', c: 'open', d: 'closed' },
    ),
    qualify(
      {
        id: `${ID}-r2`,
        stage: 4,
        name: 'A clear stamp',
        story: 'Check the rooftop star.',
        task: 'Pin the decisive line and report on that locker.',
        hints: ['Locate B.', 'Read the second line.', 'B, cannot, two.'],
        success: 'The parcel cannot be in locker B.',
        support: 'Both badges are placed side by side.',
      },
      { locker: 'B', modal: 'cannot', pin: '2' },
      { locker: 'B', modal: 'might', pin: '1' },
      { locker: 'B', modal: 'cannot', pin: '2' },
    ),
    defend(
      {
        id: `${ID}-r3`,
        stage: 4,
        name: 'No upstairs route',
        story: 'Two records arrived.',
        task: 'Trace and report the only route.',
        hints: [
          'Start on the quay.',
          'Keep the star.',
          'D only. Trace D with must.',
        ],
        success: 'The parcel must be in locker D.',
        support: 'The lower row is shaded.',
      },
      {
        a: 'closed',
        b: 'closed',
        c: 'closed',
        d: 'open',
        locker: 'D',
        modal: 'must',
      },
      {
        a: 'closed',
        b: 'open',
        c: 'closed',
        d: 'open',
        locker: 'B',
        modal: 'might',
      },
      {
        a: 'closed',
        b: 'closed',
        c: 'closed',
        d: 'open',
        locker: 'D',
        modal: 'must',
      },
    ),
  ],
  bonus: defend(
    {
      id: `${ID}-bonus`,
      stage: 8,
      name: 'The torn receipt',
      story: 'Half the receipt is gone.',
      task: 'Keep all routes, trace one possible route and report its status.',
      hints: [
        'Ignore the guess.',
        'Find both wheels.',
        'Keep A and D. Use might for either.',
      ],
      success: 'The parcel might be in locker A.',
      support: 'Both wheel marks are fitted under the torn edge.',
    },
    {
      a: 'open',
      b: 'closed',
      c: 'closed',
      d: 'open',
      locker: 'A',
      modal: 'might',
    },
    {
      a: 'open',
      b: 'closed',
      c: 'closed',
      d: 'open',
      locker: 'A',
      modal: 'must',
    },
    {
      a: 'open',
      b: 'closed',
      c: 'closed',
      d: 'open',
      locker: 'A',
      modal: 'might',
    },
  ),
  misconceptions: {
    'parcel-closed': 'Which record excludes this closed route?',
    'parcel-open': 'Which record contradicts this open route?',
    'parcel-locker':
      'Check the parcel brief and the recorded evidence against the locker you chose.',
    'parcel-modal': 'Count the alternatives still possible.',
    'parcel-pin': 'Pin the verified sentence that settles this claim.',
    ...SPECIFIC,
  },
  badges: {
    finish: 'Careful Dispatcher',
    bounceBack: 'Reopened File',
    secure: 'Evidence Reader',
  },
  collectible: 'stamped file',
  recap: [
    'Separate guesses from records.',
    'Keep every route the evidence allows.',
    'Match your confidence to the routes left.',
  ],
  sceneNotes:
    'A noir locker-room investigation board in a floating depot: solid lines for records, a pencil texture for guesses, square stamps on verified entries and both surviving routes always visible beside the route under inspection. Comparing endings traces the other deck and can add a clearly hypothetical deck record; the design challenge asks for a fair clue of two positive records.',
  controls: (level) => {
    const data = parcelData(level);
    const locker = choice(
      'locker',
      'Locker',
      Object.fromEntries(
        LOCKERS.map((letter) => {
          const info = LOCKER_TABLE[letter];
          return [
            letter,
            `Locker ${letter} — ${info.deck}, ${info.badge} badge, ${info.carrier} mark`,
          ];
        }),
      ),
    );
    const modal = choice('modal', 'Strength of claim', {
      must: 'must be',
      might: 'might be',
      cannot: 'cannot be',
    });
    if (data.mode === 'map') return branchControls();
    if (data.mode === 'claim')
      return [
        locker,
        modal,
        choice(
          'pin',
          'Pin the supporting line',
          Object.fromEntries(
            data.lines.map((line, i) => [
              String(i + 1),
              `Line ${i + 1} (${line.kind === 'record' ? 'Record' : 'Guess'}): ${line.text}`,
            ]),
          ),
        ),
      ];
    return [...branchControls(), locker, modal];
  },
  evaluate: (level, setup) =>
    judge(parcelData(level), level.id.slice(ID.length + 1), setup),
  successLine: (level, setup) => {
    if (level.id === `${ID}-l8`)
      return setup.locker === 'D'
        ? 'The parcel might be in locker D. The sign repeated the label. The parcel travelled once.'
        : 'The parcel might be in locker B. The sign repeated the label. The parcel travelled once.';
    if (level.id === `${ID}-bonus`)
      return setup.locker === 'D'
        ? 'The parcel might be in locker D.'
        : 'The parcel might be in locker A.';
    return level.success;
  },
  describe: (level, setup) => {
    const data = parcelData(level);
    const lines = data.lines
      .map(
        (line, i) =>
          `Line ${i + 1}, ${line.kind === 'record' ? 'Record' : 'Guess'}: “${line.text}”`,
      )
      .join(' ');
    const receipt =
      data.mode === 'report' && data.receipt
        ? ` Receipt: “${data.receipt}” Guess: “${FINALE_GUESS}”`
        : '';
    const lockers = LOCKERS.map((letter) => {
      const info = LOCKER_TABLE[letter];
      const state =
        data.mode === 'claim'
          ? letter === setup.locker
            ? 'selected'
            : 'not selected'
          : setup[letter.toLowerCase()] === 'open'
            ? 'route open'
            : 'route closed';
      return `Locker ${letter}: ${info.deck} deck, ${info.badge} badge, ${info.carrier} carrier mark, ${state}`;
    }).join('. ');
    const claim = claimSentence(setup);
    const pin =
      data.mode === 'claim' ? ` The pin is on line ${String(setup.pin)}.` : '';
    const open =
      data.mode === 'claim'
        ? ''
        : ` Routes left open: ${openIn(setup).split('').join(', ') || 'none'}.`;
    return `${lines}${receipt} ${lockers}.${claim ? ` Report: “${claim}”` : ''}${pin}${open}`;
  },
  ending: {
    label: 'Trace the other deck',
    invite:
      'The map is frozen and the report resets to “must”. Predict whether the other locker can honestly keep that word.',
    question:
      'Both reports are equally defensible. Why does “might” fit each locker, but “must” fit neither?',
    alternate: (solved) => ({
      ...solved,
      locker: solved.locker === 'B' ? 'D' : 'B',
      modal: 'must',
    }),
    name: (_level, setup) => `Locker ${String(setup.locker)}`,
  },
};
