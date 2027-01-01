import { levelsFor } from './level';
import {
  choice,
  no,
  range,
  yes,
  type Control,
  type GameDefinition,
  type Level,
  type Setup,
  type Verdict,
} from './types';
import { spoken, spokenList } from './words';

/**
 * Grade 9 Mathematics (Sri Lanka), Part I, Chapter 2: binary numbers.
 *
 * A five-shutter projector reads 16, 8, 4, 2, 1 from left to right. A row is
 * written as five digits in that order, and the four bridges, left to right,
 * join 16 and 8, 8 and 4, 4 and 2, then 2 and 1. A carry travels left over a
 * bridge; a loan travels right.
 */

export const PLACES = [16, 8, 4, 2, 1] as const;
export const BIT_KEYS = ['b16', 'b8', 'b4', 'b2', 'b1'] as const;
/** Bridge keys, named by the larger place they touch: k16 joins 16 and 8. */
export const BRIDGE_KEYS = ['k16', 'k8', 'k4', 'k2'] as const;

export type Mode = 'expose' | 'reverse' | 'mix' | 'cut';
export type Prop =
  | 'roof'
  | 'lamp'
  | 'sign'
  | 'bell'
  | 'tram'
  | 'flag'
  | 'signal'
  | 'finale'
  | 'market'
  | 'popcorn'
  | 'ticket'
  | 'sky';

export interface Card {
  readonly id: string;
  readonly name: string;
  /** The amount the negative cuts from the stock. */
  readonly cut: number;
  /** The success line for this card's ending. */
  readonly ending: string;
}

export type FilmData =
  | { readonly mode: 'expose'; readonly prop: Prop; readonly target: number }
  | {
      readonly mode: 'reverse';
      readonly prop: Prop;
      /** The strip as seen from the back, left to right; ? is a scratched square. */
      readonly back: string;
      readonly clue:
        | { readonly kind: 'shelf'; readonly min: number; readonly max: number }
        | { readonly kind: 'ends'; readonly digit: number };
    }
  | {
      readonly mode: 'mix';
      readonly prop: Prop;
      readonly a: number;
      readonly b: number;
    }
  | {
      readonly mode: 'cut';
      readonly prop: Prop;
      readonly stock: number;
      /** One card for a fixed cut, two for a choice of negative. */
      readonly cards: readonly Card[];
    };

const ID = 'bitwing-cinema';

const ARCH: Card = {
  id: 'arch',
  name: 'Arch',
  cut: 7,
  ending:
    'The arch opens on its two outer posts and a latch clicks. Piri slips into a courtyard. You gave Piri a doorway.',
};
const TRAM: Card = {
  id: 'tram',
  name: 'Tram',
  cut: 10,
  ending:
    'A wheel rattles once and Piri rides along the unwinding film as if it were a cable. Piri rode right out of the story!',
};
const NIGHT: Card = {
  id: 'night',
  name: 'Night',
  cut: 5,
  ending:
    'Four pinpoints of starlight come out over the credits. The credits have their own sky.',
};
const NOON: Card = {
  id: 'noon',
  name: 'Noon',
  cut: 8,
  ending:
    'Two pennants flutter in the noon light over the credits. The credits have their own sky.',
};

export const DATA: Readonly<Record<string, FilmData>> = {
  [`${ID}-l1`]: { mode: 'expose', prop: 'roof', target: 21 },
  [`${ID}-l2`]: { mode: 'mix', prop: 'lamp', a: 6, b: 2 },
  [`${ID}-l3`]: {
    mode: 'reverse',
    prop: 'sign',
    back: '01101',
    clue: { kind: 'shelf', min: 0, max: 31 },
  },
  [`${ID}-l4`]: { mode: 'mix', prop: 'bell', a: 11, b: 6 },
  [`${ID}-l5`]: {
    mode: 'cut',
    prop: 'tram',
    stock: 16,
    cards: [{ id: 'fare', name: 'Fare', cut: 3, ending: '' }],
  },
  [`${ID}-l6`]: {
    mode: 'reverse',
    prop: 'flag',
    back: '01?11',
    clue: { kind: 'shelf', min: 28, max: 31 },
  },
  [`${ID}-l7`]: { mode: 'mix', prop: 'signal', a: 13, b: 11 },
  [`${ID}-l8`]: { mode: 'cut', prop: 'finale', stock: 24, cards: [ARCH, TRAM] },
  [`${ID}-r1`]: {
    mode: 'reverse',
    prop: 'market',
    back: '100?1',
    clue: { kind: 'ends', digit: 5 },
  },
  [`${ID}-r2`]: { mode: 'mix', prop: 'popcorn', a: 7, b: 5 },
  [`${ID}-r3`]: {
    mode: 'cut',
    prop: 'ticket',
    stock: 21,
    cards: [{ id: 'ticket', name: 'Ticket', cut: 9, ending: '' }],
  },
  [`${ID}-bonus`]: {
    mode: 'cut',
    prop: 'sky',
    stock: 20,
    cards: [NIGHT, NOON],
  },
};

export function filmData(level: Level): FilmData {
  const data = DATA[level.id];
  if (!data) throw new Error(`No film data for ${level.id}`);
  return data;
}

/* ---------- Rows, values and traces ---------- */

/** A whole number from 0 to 31 as five digits, 16s first. */
export const bitsOf = (value: number) =>
  value.toString(2).padStart(5, '0').slice(-5);
export const valueOf = (row: string) =>
  [...row].reduce(
    (total, digit, i) => total + (digit === '1' ? PLACES[i] : 0),
    0,
  );
/** The five output shutters of a setup, 16s first. */
export const rowOf = (setup: Setup) =>
  BIT_KEYS.map((key) => (setup[key] === '1' ? '1' : '0')).join('');
/** The four bridges of a setup, left to right. */
export const bridgesOf = (setup: Setup) =>
  BRIDGE_KEYS.map((key) => (setup[key] === '1' ? '1' : '0')).join('');

export interface CarryColumn {
  readonly place: number;
  readonly top: number;
  readonly bottom: number;
  /** A unit arriving from the place on the right. */
  readonly incoming: number;
  readonly total: number;
  readonly keep: number;
  readonly send: number;
}

/** Adds two rows column by column from the ones end. Columns are 16s first. */
export function carryTrace(a: number, b: number) {
  const top = bitsOf(a);
  const bottom = bitsOf(b);
  const columns: CarryColumn[] = [];
  let incoming = 0;
  for (let i = 4; i >= 0; i -= 1) {
    const total = Number(top[i]) + Number(bottom[i]) + incoming;
    const column = {
      place: PLACES[i],
      top: Number(top[i]),
      bottom: Number(bottom[i]),
      incoming,
      total,
      keep: total % 2,
      send: total >= 2 ? 1 : 0,
    };
    columns.unshift(column);
    incoming = column.send;
  }
  return {
    columns,
    row: columns.map((c) => c.keep).join(''),
    // Bridge k joins column k (larger) and k + 1; it carries what k + 1 sends.
    bridges: [1, 2, 3, 4].map((i) => columns[i].send).join(''),
  };
}

export interface BorrowColumn {
  readonly place: number;
  readonly stock: number;
  readonly cut: number;
  /** A unit this column owes the place on its right, after lending to it. */
  readonly owed: number;
  readonly keep: number;
  /** One when this column has to borrow from the place on its left. */
  readonly debt: number;
}

/** Subtracts a cut from a stock column by column from the ones end. */
export function borrowTrace(stock: number, cut: number) {
  const s = bitsOf(stock);
  const c = bitsOf(cut);
  const columns: BorrowColumn[] = [];
  let owed = 0;
  for (let i = 4; i >= 0; i -= 1) {
    let left = Number(s[i]) - Number(c[i]) - owed;
    const debt = left < 0 ? 1 : 0;
    if (debt) left += 2;
    columns.unshift({
      place: PLACES[i],
      stock: Number(s[i]),
      cut: Number(c[i]),
      owed,
      keep: left,
      debt,
    });
    owed = debt;
  }
  return {
    columns,
    row: columns.map((col) => col.keep).join(''),
    // Bridge k carries a loan from column k down to column k + 1.
    bridges: [1, 2, 3, 4].map((i) => columns[i].debt).join(''),
  };
}

/** The back strip turned over into front order (the ? stays where it lands). */
export const turnOver = (back: string) => [...back].reverse().join('');

/** Every front row the turned-over back strip could be. */
export function candidates(
  data: Extract<FilmData, { mode: 'reverse' }>,
): string[] {
  const front = turnOver(data.back);
  return front.includes('?')
    ? [front.replace('?', '0'), front.replace('?', '1')]
    : [front];
}

export function fitsClue(
  data: Extract<FilmData, { mode: 'reverse' }>,
  value: number,
): boolean {
  return data.clue.kind === 'shelf'
    ? value >= data.clue.min && value <= data.clue.max
    : value % 10 === data.clue.digit;
}

export function chosenCard(
  data: Extract<FilmData, { mode: 'cut' }>,
  setup: Setup,
): Card {
  return data.cards.find((card) => card.id === setup.card) ?? data.cards[0];
}

/** The row, bridges and label that a level needs for the current setup. */
export function expected(
  data: FilmData,
  setup: Setup,
): { row: string; bridges?: string; label?: number } {
  if (data.mode === 'expose') return { row: bitsOf(data.target) };
  if (data.mode === 'reverse') {
    const row =
      candidates(data).find((c) => fitsClue(data, valueOf(c))) ??
      candidates(data)[0];
    return { row, label: valueOf(row) };
  }
  if (data.mode === 'mix') {
    const { row, bridges } = carryTrace(data.a, data.b);
    return { row, bridges };
  }
  const { row, bridges } = borrowTrace(data.stock, chosenCard(data, setup).cut);
  return { row, bridges };
}

export type Fault =
  | {
      readonly kind: 'bridge';
      readonly index: number;
      readonly missing: boolean;
    }
  | { readonly kind: 'bit'; readonly index: number }
  | { readonly kind: 'label' };

/**
 * The first thing that is wrong, in the scripted order: bridges from the ones
 * end, then output shutters from the ones end, then the canister label.
 */
export function firstFault(data: FilmData, setup: Setup): Fault | null {
  const want = expected(data, setup);
  if (want.bridges) {
    const made = bridgesOf(setup);
    for (let i = 3; i >= 0; i -= 1)
      if (made[i] !== want.bridges[i])
        return { kind: 'bridge', index: i, missing: want.bridges[i] === '1' };
  }
  const row = rowOf(setup);
  for (let i = 4; i >= 0; i -= 1)
    if (row[i] !== want.row[i]) return { kind: 'bit', index: i };
  if (want.label !== undefined && Number(setup.label) !== want.label)
    return { kind: 'label' };
  return null;
}

/* ---------- Checking ---------- */

function special(
  short: string,
  data: FilmData,
  setup: Setup,
  fault: Fault,
): string | null {
  const row = rowOf(setup);
  const bridges = bridgesOf(setup);
  switch (short) {
    case 'l1':
      return row === '11100' ? 'bit-l1-heavy' : null;
    case 'l2':
      return fault.kind === 'bridge' && fault.missing && fault.index === 1
        ? 'bit-l2-second'
        : null;
    case 'l3':
      return data.mode === 'reverse' && row === data.back
        ? 'bit-l3-back'
        : null;
    case 'l4':
      if (fault.kind === 'bridge' && !fault.missing && fault.index === 3)
        return 'bit-l4-lone';
      return fault.kind === 'bit' && row === '01111' ? 'bit-l4-occupied' : null;
    case 'l5':
      if (fault.kind === 'bit' && row === '01111') return 'bit-l5-two';
      return fault.kind === 'bridge' && fault.missing && bridges.includes('1')
        ? 'bit-l5-short'
        : null;
    case 'l6':
      return row === '11010' ? 'bit-l6-shelf' : null;
    case 'l7':
      return fault.kind === 'bit' && row === '10000' ? 'bit-l7-spare' : null;
    case 'l8': {
      if (fault.kind !== 'bridge' || data.mode !== 'cut') return null;
      const card = chosenCard(data, setup);
      const other = data.cards.find((c) => c.id !== card.id) ?? card;
      const mine = borrowTrace(data.stock, card.cut);
      const theirs = borrowTrace(data.stock, other.cut);
      return row === mine.row && bridges === theirs.bridges
        ? 'bit-l8-path'
        : null;
    }
    case 'r1':
      return row === '10001' ? 'bit-r1-hidden' : null;
    case 'r2':
      return fault.kind === 'bit' && row === '01000' ? 'bit-r2-spare' : null;
    case 'r3':
      return fault.kind === 'bridge' && !fault.missing && fault.index === 3
        ? 'bit-r3-one'
        : null;
    default:
      return null;
  }
}

function judge(level: Level, setup: Setup): Verdict {
  const data = filmData(level);
  const fault = firstFault(data, setup);
  if (!fault) return yes;
  const short = level.id.slice(ID.length + 1);
  const named = special(short, data, setup, fault);
  if (named) return no(named);
  if (fault.kind === 'bridge') {
    if (data.mode === 'mix')
      return no(fault.missing ? 'carry-missing' : 'carry-extra');
    return no(fault.missing ? 'borrow-missing' : 'borrow-extra');
  }
  if (fault.kind === 'label') return no('label');
  return no('output');
}

/** The unscored “Sign the film” check: a frame plays only when its label is its value. */
export const frameMatches = (row: string, label: number) =>
  /^[01]{5}$/.test(row) && valueOf(row) === label;
/** The sample swoop for the signature strip. */
export const SIGNATURE_SAMPLE = [
  { row: '10000', label: 16 },
  { row: '00100', label: 4 },
  { row: '00001', label: 1 },
] as const;

/* ---------- Words ---------- */

export const digitsSpoken = (row: string) =>
  [...row]
    .map((d) => (d === '1' ? 'one' : d === '0' ? 'zero' : 'scratched'))
    .join(', ');

/** “sixteen, four and one, which make twenty-one”. */
export function weightsSpoken(row: string): string {
  const open = PLACES.filter((_, i) => row[i] === '1');
  if (!open.length) return 'no shutters open, which makes zero';
  return `${spokenList(open.map(spoken))} open, which make${
    open.length === 1 ? 's' : ''
  } ${spoken(valueOf(row))}`;
}

const placeName = (place: number) =>
  place === 1 ? 'ones' : `${spoken(place)}s`;

function bridgesSpoken(mode: 'mix' | 'cut', setup: Setup): string {
  const on = BRIDGE_KEYS.map((_, i) => i).filter(
    (i) => bridgesOf(setup)[i] === '1',
  );
  if (!on.length) return 'No bridges are connected.';
  const count = spoken(on.length);
  return `${on.length === 1 ? 'One bridge is' : `${count[0].toUpperCase()}${count.slice(1)} bridges are`} connected: ${spokenList(
    on.map((i) =>
      mode === 'mix'
        ? `a carry from the ${placeName(PLACES[i + 1])} to the ${placeName(PLACES[i])}`
        : `a loan from the ${placeName(PLACES[i])} to the ${placeName(PLACES[i + 1])}`,
    ),
  )}.`;
}

function describe(level: Level, setup: Setup): string {
  const data = filmData(level);
  const row = rowOf(setup);
  const output = `The output shutters read ${digitsSpoken(row)}: ${weightsSpoken(row)}.`;
  if (data.mode === 'expose')
    return `The canister is labelled ${spoken(data.target)}. The shutters weigh sixteen, eight, four, two and one from left to right. ${output}`;
  if (data.mode === 'reverse') {
    const clue =
      data.clue.kind === 'shelf'
        ? data.clue.min === 0
          ? ''
          : ` The film register says ${spoken(data.clue.min)} to ${spoken(data.clue.max)} inclusive.`
        : ` The label must end in ${spoken(data.clue.digit)}.`;
    return `The back of the strip reads ${digitsSpoken(data.back)}, with the corner notch on the right as seen from behind.${clue} ${output} The canister label is set to ${spoken(
      Number(setup.label),
    )}.`;
  }
  if (data.mode === 'mix')
    return `The top strip reads ${digitsSpoken(bitsOf(data.a))} and the lower strip reads ${digitsSpoken(
      bitsOf(data.b),
    )}. ${bridgesSpoken('mix', setup)} ${output}`;
  const card = chosenCard(data, setup);
  const choiceText =
    data.cards.length > 1
      ? `The ${card.name} negative is chosen, cutting ${digitsSpoken(bitsOf(card.cut))}. `
      : `The cut reads ${digitsSpoken(bitsOf(card.cut))}. `;
  return `The stock strip reads ${digitsSpoken(bitsOf(data.stock))}. ${choiceText}${bridgesSpoken(
    'cut',
    setup,
  )} ${output}`;
}

/* ---------- Controls ---------- */

const SHUTTER = { '0': 'Closed', '1': 'Open' } as const;
const BRIDGE = { '0': 'Not connected', '1': 'Connected' } as const;

const bitControls = (): Control[] =>
  BIT_KEYS.map((key, i) => choice(key, `Output shutter ${PLACES[i]}`, SHUTTER));
const bridgeControls = (mode: 'mix' | 'cut'): Control[] =>
  BRIDGE_KEYS.map((key, i) =>
    choice(
      key,
      mode === 'mix'
        ? `Carry bridge: ${PLACES[i + 1]}s to ${PLACES[i]}s`
        : `Loan bridge: ${PLACES[i]}s to ${PLACES[i + 1]}s`,
      BRIDGE,
    ),
  );

function controls(level: Level): Control[] {
  const data = filmData(level);
  const all: Record<string, Control> = {};
  for (const c of bitControls()) all[c.key] = c;
  if (data.mode === 'reverse')
    all.label = range('label', 'Canister label', 0, 31);
  if (data.mode === 'mix' || data.mode === 'cut')
    for (const c of bridgeControls(data.mode)) all[c.key] = c;
  if (data.mode === 'cut' && data.cards.length > 1)
    all.card = choice(
      'card',
      'Negative',
      Object.fromEntries(
        data.cards.map((card) => [
          card.id,
          `${card.name} (${bitsOf(card.cut)})`,
        ]),
      ),
    );
  return Object.keys(level.start).map((key) => all[key]);
}

/* ---------- Setups ---------- */

/** A setup from developer notation: “row / bridges”, with an optional card first. */
export function setupOf(row: string, bridges?: string, card?: string): Setup {
  const setup: Record<string, string> = {};
  if (card) setup.card = card;
  BIT_KEYS.forEach((key, i) => {
    setup[key] = row[i];
  });
  if (bridges)
    BRIDGE_KEYS.forEach((key, i) => {
      setup[key] = bridges[i];
    });
  return setup;
}
const labelled = (row: string, label: number): Setup => ({
  ...setupOf(row),
  label,
});

const expose = levelsFor('expose', 'expose');
const reverse = levelsFor('expose', 'reverse');
const mix = levelsFor('carry', 'mix');
const cut = levelsFor('borrow', 'cut');

export const bitwingCinema: GameDefinition = {
  id: 'bitwing-cinema',
  title: 'Bitwing Cinema',
  genre: 'Stop-motion film editor and binary calculator',
  setting:
    'A travelling cinema at its final screening, where a gecko has slipped out of a damaged film and the last strip is blank.',
  role: 'Film restorer',
  guide: {
    name: 'Suli',
    description:
      'the travelling cinema’s projectionist, who knows every click and rustle of the soundtrack',
  },
  intro: [
    'At the final screening a little gecko named Piri slipped out of a damaged film and is sitting on the lens.',
    'That shadow isn’t on the film. Piri has climbed into the projector!',
    'Repair the pictures and give Piri a way back into the story.',
  ],
  invitation: 'Thread the film',
  mission:
    'Restore eight film frames with the five-shutter projector and give Piri a way back into the story.',
  testLabel: 'Project the frame',
  skills: [
    {
      id: 'expose',
      label: 'Read and write five places',
      objective:
        'Encode and decode a five-place binary row, reading place values in both directions.',
      mechanic:
        'Turn over a strip, open individual shutters and label a canister.',
      evidence:
        'The projected bits and the decimal label identify the same row in its proper orientation.',
    },
    {
      id: 'carry',
      label: 'Add two binary numbers',
      objective: 'Add two binary numbers and show which columns pass a carry.',
      mechanic: 'Connect adjacent carry bridges and punch the output strip.',
      evidence:
        'Every exchange connects the correct columns and every remaining bit is recorded.',
    },
    {
      id: 'borrow',
      label: 'Subtract binary numbers',
      objective:
        'Subtract binary numbers, tracing a borrow across empty columns.',
      mechanic:
        'Split larger tokens over loan bridges to make change for a film cut.',
      evidence:
        'The selected cut, all transfer paths and the remaining row agree.',
    },
  ],
  levels: [
    expose(
      {
        id: `${ID}-l1`,
        stage: 2,
        name: 'Roof aerials',
        story:
          'This row has room for five windows. Can you get twenty-one out of them?',
        task: 'Open the shutters whose values make 21.',
        hints: [
          'Find the largest weight that fits.',
          'Sixteen leaves five.',
          'Open sixteen, four and one.',
        ],
        success:
          'Three aerials click up and lift Piri above the roof. The spaces matter. They keep four and one in place.',
        support:
          'The weights become five strips of unit squares beside an empty tray with twenty-one places.',
      },
      {},
      setupOf('00000'),
      setupOf('10101'),
    ),
    mix(
      {
        id: `${ID}-l2`,
        stage: 3,
        name: 'The single streetlamp',
        story:
          'My lamp has gone out. I can hear two tokens rattling in one slot.',
        task: 'Mix the two strips. Connect every exchange and punch the final row.',
        hints: [
          'Start where two tokens meet.',
          'Follow the new four.',
          'Join two to four and four to eight. Open only eight.',
        ],
        success:
          'The lamp rises with two small clacks. One trade started another.',
        support:
          'Each pair of counters moves over its bridge in its own numbered still.',
      },
      {},
      setupOf('00100', '0000'),
      setupOf('01000', '0110'),
    ),
    reverse(
      {
        id: `${ID}-l3`,
        stage: 4,
        name: 'The backwards sign',
        story:
          'Piri can read this shop sign from inside the film. We need to read it from our seats.',
        task: 'Restore the front row and choose its decimal canister label.',
        hints: [
          'The outer shutters exchange places.',
          'The centre stays put.',
          'Use 10110 and twenty-two.',
        ],
        success:
          'The shop blind rolls up with a soft zip. The one nearest us on the right ended up in the sixteens place.',
        support:
          'Matching marks appear on the same two ends of the strip in both views.',
      },
      {},
      labelled('01101', 13),
      labelled('10110', 22),
    ),
    mix(
      {
        id: `${ID}-l4`,
        stage: 4,
        name: 'The bell tower',
        story: 'The little bell is caught in the middle of the mechanism.',
        task: 'Mix both strips and let every pair travel as far as it needs to.',
        hints: [
          'Leave the lone one alone.',
          'Start at two. Check the next two landings.',
          'Connect two to four to eight to sixteen. Open sixteen and one.',
        ],
        success:
          'The two outer pixels lift a bell on a thread with one tap. The ones place kept its single token.',
        support:
          'The two strips line up over a see-through row for incoming tokens.',
      },
      {},
      setupOf('01111', '0000'),
      setupOf('10001', '1110'),
    ),
    cut(
      {
        id: `${ID}-l5`,
        stage: 5,
        name: 'Change for the tram',
        story: 'I have one sixteen. The tram needs three units of film.',
        task: 'Split the larger token, remove three and punch what stays.',
        hints: [
          'Find the first place with a token.',
          'Pass change down all four bridges.',
          'Keep eight, four and one.',
        ],
        success:
          'The boarding ramp drops with a hollow thump. One, four and eight remain.',
        support:
          'A sixteen-unit bar breaks into halves again and again, and the two paid pieces are crossed out.',
      },
      {},
      setupOf('01111', '1111'),
      setupOf('01101', '1111'),
    ),
    reverse(
      {
        id: `${ID}-l6`,
        stage: 5,
        name: 'A scratch through the station flag',
        story:
          'I can see the signal through a scratch. Can the canister record settle this?',
        task: 'Restore the front, resolve the middle shutter and label the film.',
        hints: [
          'Reverse only the positions you know.',
          'Compare the two values with the shelf limits.',
          'Open the four as well. Choose thirty.',
        ],
        success:
          'The flag snaps open with a canvas rustle. Four was the difference between the two versions.',
        support:
          'The two possible rows sit above a number line with the permitted shelf shaded.',
      },
      {},
      labelled('11010', 26),
      labelled('11110', 30),
    ),
    mix(
      {
        id: `${ID}-l7`,
        stage: 6,
        name: 'Three in one slot',
        story:
          'Listen. I heard the bridge lift four times. Why is the signal still missing?',
        task: 'Mix both rows. Keep any token left over after the final pair travels.',
        hints: [
          'Count arrivals as well as originals.',
          'Three eights fill one pair and leave one eight.',
          'Keep sixteen and eight. Connect all four bridges.',
        ],
        success:
          'The signal rises with a pulley squeak. Three means send one and leave one.',
        support:
          'Three discs in the eights column are grouped into a bracketed pair and one separate disc.',
      },
      {},
      setupOf('10000', '1111'),
      setupOf('11000', '1111'),
    ),
    cut(
      {
        id: `${ID}-l8`,
        stage: 7,
        name: 'The director’s cut',
        story:
          'We have enough film for either ending. The cut you make decides where Piri goes.',
        task: 'Choose a negative. Connect its loans and punch the row left after the cut.',
        hints: [
          'Which is the smallest place your cut needs?',
          'Arch borrows down to one. Tram stops at two but needs another eight.',
          'For Arch split eight down to one and leave sixteen and one. For Tram use the three left bridges and leave eight, four and two.',
        ],
        success: 'The film runs again and Piri finds a way out of the picture.',
        support:
          'The chosen negative separates into paid and remaining bars under the stock.',
      },
      {},
      setupOf('01110', '0111', 'arch'),
      setupOf('10001', '0111', 'arch'),
    ),
  ],
  reviews: [
    reverse(
      {
        id: `${ID}-r1`,
        stage: 4,
        name: 'Market flag',
        story: 'The label ends in five.',
        task: 'Turn over 100?1 and find a decimal label ending in five.',
        hints: [
          'Track the question mark.',
          'Compare seventeen with seventeen plus eight.',
          'Choose 11001 and twenty-five.',
        ],
        success: 'The flag is facing us.',
        support: 'The two front weights sit under the two possible flag rows.',
      },
      {},
      labelled('10001', 17),
      labelled('11001', 25),
    ),
    mix(
      {
        id: `${ID}-r2`,
        stage: 4,
        name: 'Popcorn cart',
        story: 'Two scoops are meeting.',
        task: 'Mix 00111 and 00101.',
        hints: [
          'Start with the two ones.',
          'The fours column receives a third token.',
          'Connect one through eight and open eight and four.',
        ],
        success: 'The cart rolls again.',
        support: 'The spare four waits beside the outgoing pair.',
      },
      {},
      setupOf('01000', '0111'),
      setupOf('01100', '0111'),
    ),
    cut(
      {
        id: `${ID}-r3`,
        stage: 4,
        name: 'Ticket punch',
        story: 'Borrow only where the cut needs it.',
        task: 'Take 01001 from 10101.',
        hints: [
          'Compare corresponding bits.',
          'Only eight is short.',
          'Split sixteen once. Keep eight and four.',
        ],
        success: 'One exchange was enough.',
        support: 'The paid one sits beside the loan from sixteen.',
      },
      {},
      setupOf('01100', '1111'),
      setupOf('01100', '1000'),
    ),
  ],
  bonus: cut(
    {
      id: `${ID}-bonus`,
      stage: 8,
      name: 'Night or noon',
      story: 'Choose the light for the credits.',
      task: 'From 10100 cut either 00101 for Night or 01000 for Noon.',
      hints: [
        'Begin at the ones end.',
        'Night needs a one and then a four. Noon needs just an eight.',
        'Night uses every bridge and leaves fifteen. Noon uses the leftmost and leaves twelve.',
      ],
      success: 'The credits have their own sky.',
      support: 'The paid pieces line up under the selected card.',
    },
    {},
    setupOf('01100', '1000', 'night'),
    setupOf('01111', '1111', 'night'),
  ),
  misconceptions: {
    'carry-missing': 'A pair is waiting here.',
    'carry-extra': 'There are fewer than two to send.',
    'borrow-missing': 'This column owes more than it has.',
    'borrow-extra': 'This place can already pay.',
    output: 'Compare the weight at the first different shutter.',
    label: 'Add just the weights of the open shutters.',
    'bit-l1-heavy':
      'Three shutters are open, but those three weigh twenty-eight. Which two smaller weights would go with sixteen?',
    'bit-l2-second':
      'The new four has landed beside another four. They need a second bridge.',
    'bit-l3-back':
      'Thirteen describes the back view. Track the notch as you turn the strip over.',
    'bit-l4-lone':
      'Only one strip brought a one to that column. A lone token stays.',
    'bit-l4-occupied':
      'Lighting every occupied place loses the value of the pairs.',
    'bit-l5-two': 'That pays just one. The cut also takes a two.',
    'bit-l5-short': 'An empty column has to borrow before it can lend.',
    'bit-l6-shelf':
      'This version would sit outside the labelled shelf. How much does the covered square add?',
    'bit-l7-spare':
      'One of the three eights is still on the landing. Which shutter records it?',
    'bit-l8-path':
      'The result fits. Follow the loans for the negative you actually chose.',
    'bit-r1-hidden':
      'That label would end in seven. The hidden place is eight from the front.',
    'bit-r2-spare': 'How many fours are there after the delivery?',
    'bit-r3-one': 'You already have a one to pay with.',
  },
  badges: {
    finish: 'Film Restorer',
    bounceBack: 'Second Take',
    secure: 'Projectionist',
  },
  collectible: 'film still',
  recap: [
    'Read the places from the front: sixteen, eight, four, two, one, and keep every zero in its place.',
    'Trade two for one on the way up: a pair in one column becomes one token in the next, and three leave one behind.',
    'Split one into two on the way down: an empty column borrows before it can lend.',
  ],
  sceneNotes:
    'A face-on brass shutter rail reads 16, 8, 4, 2, 1 from left to right. An open shutter is a bright square with a raised dot; a closed one is a dark recessed outline with slats, so the state reads without colour. Bridges are solid arcs with an arrow when connected (left for a carry, right for a loan) and broken dashed arcs when not. The projected film frame on the screen is a five-by-five pixel insert in an original illustrated still, with Piri the gecko, and every number is also printed as text.',
  controls: (level) => controls(level),
  evaluate: judge,
  describe,
  successFor: (level, setup) => {
    const data = filmData(level);
    if (data.mode === 'cut' && data.cards.length > 1)
      return chosenCard(data, setup).ending;
    return level.success;
  },
  ending: {
    label: 'Change the ending',
    invite:
      'Before you cut the other negative, predict: which bridges will carry a loan this time, and where will Piri go?',
    question:
      'Switch the final cut. Which loan changed, and how did that change the picture?',
    alternate: (solved) => {
      const other = solved.card === 'tram' ? 'arch' : 'tram';
      return setupOf('00000', '0000', other);
    },
    name: (level, setup) => {
      const data = filmData(level);
      return data.mode === 'cut' ? chosenCard(data, setup).name : 'Ending';
    },
  },
};
