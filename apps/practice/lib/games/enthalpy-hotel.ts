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

const ticket = levelsFor('reverse', 'ticket');
const join = levelsFor('combine', 'join');
const repair = levelsFor('recover', 'repair');
export const signed = (n: number) =>
  n > 0 ? '+' + n : n < 0 ? '−' + Math.abs(n) : '0';
export const landing = (n: number) =>
  // “Below zero” already gives the sign, so the number has none.
  Math.abs(n) +
  ' kJ' +
  (n < 0 ? ' below zero' : n > 0 ? ' above zero' : ' at the desk');
export const stateName = (state: string, count: number) =>
  (count === 1 ? '' : String(count)) + state;
function leg(
  label: string,
  value: number,
  batch: number,
  back: boolean,
  copies: number,
) {
  const from = label[back ? 1 : 0],
    to = label[back ? 0 : 1],
    amount = batch * copies;
  const delta = value * copies * (back ? -1 : 1);
  return {
    from,
    to,
    amount,
    delta,
    back,
    copies,
    batch,
    value,
    printed: stateName(label[0], batch) + ' → ' + stateName(label[1], batch),
    equation: stateName(from, amount) + ' → ' + stateName(to, amount),
  };
}
/** Each page starts at zero. Keep printed values separate from the two journeys' signs. */
export function itinerary(level: Level, s: Setup) {
  const g = level.goal;
  const cellar = s.route === 'Cellar';
  const request = String(g.request);
  const fix = level.mode === 'repair';
  const firstLabel = String(cellar ? g.alternative : g.first);
  const secondLabel = String(cellar ? g.alternateSecond : g.second);
  const first = leg(
    firstLabel,
    Number(cellar ? g.alternateChange : g.change),
    Number(g.batch ?? 1),
    fix ? firstLabel[0] !== request[0] : s.direction === 'Back',
    Number(s.copies ?? 1),
  );
  const second = g.second
    ? leg(
        secondLabel,
        Number(fix ? s.print : g.change2),
        Number(g.batch2 ?? 1),
        fix ? secondLabel[1] !== request[1] : s.second === 'Back',
        Number(s.other ?? 1),
      )
    : null;
  const joined =
    !second || (first.to === second.from && first.amount === second.amount);
  return {
    first,
    second,
    request,
    joined,
    intermediate: first.delta,
    final: first.delta + (second?.delta ?? 0),
  };
}
const wheel = (field: string, label: string) => ({
  ...range(field, label, -12, 12, 1, ' kJ'),
  format: (value: number) => signed(value) + ' kJ',
});
const turn = (key: string, label: string) =>
  choice(key, label, { On: 'As printed', Back: 'Reverse' });
function controls(l: Level, s: Setup): Control[] {
  if (l.mode === 'design')
    return [
      wheel('a', 'West wing · first leg'),
      wheel('b', 'West wing · second leg'),
      wheel('c', 'East wing · first leg'),
      wheel('d', 'East wing · second leg'),
    ];
  const { first, second } = itinerary(l, s);
  if (l.mode === 'repair')
    return [
      ...(l.goal.alternative
        ? [
            choice('route', 'Choose a key', {
              Glasshouse: 'Glasshouse',
              Cellar: 'Cellar',
            }),
          ]
        : []),
      wheel('pin', 'First landing at ' + first.to),
      wheel('print', 'Restore as printed · ' + second?.printed),
    ];
  return [
    turn('direction', 'First ticket · ' + first.printed),
    range('copies', 'Copies of ' + first.printed, 1, second ? 2 : 3),
    ...(second
      ? [
          turn('second', 'Second ticket · ' + second.printed),
          range('other', 'Copies of ' + second.printed, 1, 2),
        ]
      : []),
    wheel('pin', 'Final pin'),
  ];
}
export function wings(s: Setup) {
  return [
    [0, Number(s.a), Number(s.a) + Number(s.b)],
    [0, Number(s.c), Number(s.c) + Number(s.d)],
  ];
}
function evaluate(l: Level, s: Setup): Verdict {
  if (l.mode === 'design') {
    const [west, east] = wings(s);
    if (west[2] !== -1 || east[2] !== -1) return no('wing');
    return west[1] === east[1] ? no('same') : yes;
  }
  const { first, second, request, final } = itinerary(l, s);
  const id = l.id.split('-').at(-1);
  if (l.mode === 'repair') {
    if (s.pin !== first.delta)
      return no(id === 'r3' && s.pin === 3 ? 'hatch' : 'first');
    if (final !== l.goal.direct) {
      if (id === 'l5' && s.print === -2) return no('missing');
      if (id === 'l8' && s.print === 3) return no('direct');
      if (id === 'bonus' && first.delta + Number(s.print) === l.goal.direct)
        return no('address');
      return no('print');
    }
    return yes;
  }
  if (first.from !== request[0])
    return no(id === 'r1' && s.direction === 'On' ? 'linen' : 'direction');
  if (second) {
    if (second.to !== request[1] || first.to !== second.from)
      return no('connect');
    if (first.amount !== second.amount)
      return no(
        id === 'l7' && first.amount === 1 && second.amount === 2
          ? 'tongue'
          : 'surplus',
      );
    if (first.amount !== l.goal.quantity)
      return no(id === 'r2' ? 'clock' : 'net');
  } else if (first.amount !== l.goal.quantity)
    return no(id === 'l6' && s.copies === 2 ? 'twins' : 'amount');
  if (s.pin === final) return yes;
  if (id === 'l1' && s.pin === -5) return no('sign');
  if (id === 'l2' && s.pin === 10) return no('ink');
  if (id === 'l3' && s.pin === -4) return no('luggage');
  if (id === 'l4' && s.pin === -10) return no('stair');
  return no('sum');
}
function describe(l: Level, s: Setup) {
  if (l.mode === 'design')
    return wings(s)
      .map(
        (path, i) =>
          (i ? 'East' : 'West') +
          ' wing from zero to ' +
          landing(path[1]) +
          ' then ' +
          landing(path[2]) +
          '.',
      )
      .join(' ');
  const { first, second } = itinerary(l, s);
  const text = (card: typeof first) =>
    card.copies +
    ' × ' +
    card.printed +
    ' (' +
    signed(card.value) +
    ' kJ), ' +
    (card.back ? 'reversed' : 'as printed') +
    '.';
  return (
    (s.route ? s.route + '. ' : '') +
    text(first) +
    (second ? ' ' + text(second) : '') +
    (l.mode === 'repair' ? ' First landing pin ' : ' Final pin ') +
    landing(Number(s.pin)) +
    '.'
  );
}
export const enthalpyHotel: GameDefinition = {
  title: 'The Enthalpy Hotel',
  id: 'enthalpy-hotel',
  testLabel: 'Run the lift',
  intro: [
    'My two directions disagree about the first stop. They agree about the garden.',
    'Restore the lift diagrams and test the two keys.',
  ],
  invitation: 'Take the porter’s desk',
  genre: 'A pop-up hotel mystery',
  setting: 'The porter’s desk, luggage exchange and roof garden',
  role: 'Evening dispatcher',
  guide: {
    name: 'Vimo',
    description:
      'The night porter wears a striped pillbox hat and a brass key on his lapel.',
  },
  mission:
    'Restore eight journeys, repair the missing tickets and reach the garden through the glasshouse or the cellar.',
  badges: {
    finish: 'Night Porter',
    bounceBack: 'Ticket Repairer',
    secure: 'Cycle Designer',
  },
  collectible: 'Room stamp',
  recap: [
    'Reverse the sign.',
    'Scale the whole ticket.',
    'Keep the endpoints fixed when comparing paths.',
  ],
  sceneNotes:
    'Each page is a separate fictional thermochemical puzzle at constant temperature and pressure. Height means net change in enthalpy for the stated quantity. It does not represent activation energy.',
  skills: [
    {
      id: 'reverse',
      label: 'Reverse and scale',
      objective:
        'Reversal changes the sign. Scaling multiplies coefficients and the entire enthalpy change.',
      mechanic:
        'Turn a ticket, choose the number of copies and pin the destination.',
      evidence:
        'Both the requested equation and the signed landing are correct.',
    },
    {
      id: 'combine',
      label: 'Eliminate an intermediate',
      objective: 'Equal amounts of the same state cancel on opposite sides.',
      mechanic:
        'Orient and scale each of two tickets. Clip the equations together.',
      evidence:
        'The combined equation reduces to the full request and the pin equals the signed sum.',
    },
    {
      id: 'recover',
      label: 'Infer a missing change',
      objective:
        'At fixed conditions the enthalpy change depends on the endpoints.',
      mechanic:
        'Choose a corridor, mark the intermediate stop and repair an unreadable ticket.',
      evidence:
        'The intermediate pin and missing printed value close the cycle exactly.',
    },
  ],
  levels: [
    ticket(
      {
        id: 'enthalpy-hotel-l1',
        stage: 2,
        name: 'The upside-down bell',
        story: 'The bell is already at B. We need the return journey.',
        task: 'Send one B to one A. Mark the final change in kJ.',
        hints: [
          'Begin at B.',
          'Undo a drop of five.',
          'Set Back, one and plus five.',
        ],
        success: 'Back to A means the opposite change.',
        support:
          'Draw a five-division arrow down, then an equal arrow back up.',
      },
      { first: 'AB', change: -5, request: 'BA', quantity: 1 },
      { direction: 'On', copies: 1, pin: -5 },
      { direction: 'Back', copies: 1, pin: 5 },
    ),
    join(
      {
        id: 'enthalpy-hotel-l2',
        stage: 3,
        name: 'Disappearing ink',
        story:
          'Fold the ticket at B. Can the lift still be ten floors above us?',
        task: 'Make A → C. Place the final pin.',
        hints: [
          'Find the common state.',
          'Add positive six and negative four.',
          'Leave both tickets as printed, one each. Set plus two.',
        ],
        success: 'Only two above the desk.',
        support: 'The downward leg retraces four of the six divisions climbed.',
      },
      {
        first: 'AB',
        change: 6,
        second: 'BC',
        change2: -4,
        request: 'AC',
        quantity: 1,
      },
      { direction: 'On', copies: 1, second: 'On', other: 1, pin: 10 },
      { direction: 'On', copies: 1, second: 'On', other: 1, pin: 2 },
    ),
    ticket(
      {
        id: 'enthalpy-hotel-l3',
        stage: 4,
        name: 'Double luggage',
        story: 'The manifest has doubled.',
        task: 'Build 2C → 2D and predict the whole change.',
        hints: [
          'The arrow is already right.',
          'Scale both sides and the signed value.',
          'Use On, two, minus eight.',
        ],
        success: 'Two batches give twice the drop in enthalpy.',
        support: 'Place two equal four-division drops end to end.',
      },
      { first: 'CD', change: -4, request: 'CD', quantity: 2 },
      { direction: 'On', copies: 2, pin: -4 },
      { direction: 'On', copies: 2, pin: -8 },
    ),
    join(
      {
        id: 'enthalpy-hotel-l4',
        stage: 4,
        name: 'The backwards staircase',
        story: 'Both staircases lead into B. Neither gets out.',
        task: 'Connect A to C in one batch. Cancel B and pin the change.',
        hints: [
          'Leave B on the second leg.',
          'Reverse the second sign.',
          'Use On one, Back one and minus four.',
        ],
        success: 'Down seven and up three.',
        support:
          'Both printed arrows point at B. One has to lead away from it.',
      },
      {
        first: 'AB',
        change: -7,
        second: 'CB',
        change2: -3,
        request: 'AC',
        quantity: 1,
      },
      { direction: 'On', copies: 1, second: 'On', other: 1, pin: -10 },
      { direction: 'On', copies: 1, second: 'Back', other: 1, pin: -4 },
    ),
    repair(
      {
        id: 'enthalpy-hotel-l5',
        stage: 5,
        name: 'The missing line',
        story: 'We’ve climbed above the desk. The destination is below it.',
        task: 'Pin B, then restore the printed B → C change.',
        hints: [
          'Mark the first landing.',
          'Measure from plus five to minus two.',
          'Pin plus five and print minus seven.',
        ],
        success: 'The second leg crosses zero.',
        support: 'Count five divisions above zero, then two below it.',
      },
      { first: 'AB', change: 5, second: 'BC', request: 'AC', direct: -2 },
      { pin: 5, print: -2 },
      { pin: 5, print: -7 },
    ),
    ticket(
      {
        id: 'enthalpy-hotel-l6',
        stage: 5,
        name: 'The triple return',
        story: 'This printer sold tickets in pairs.',
        task: 'Move 6D to 6B. Predict the signed change.',
        hints: [
          'Reverse first.',
          'Divide six by the printed two.',
          'Set Back, three and minus nine.',
        ],
        success: 'Three copies carry six batches.',
        support:
          'Make three pairs of tags for the six batches. Turn each pair back.',
      },
      { first: 'BD', change: 3, batch: 2, request: 'DB', quantity: 6 },
      { direction: 'Back', copies: 2, pin: -6 },
      { direction: 'Back', copies: 3, pin: -9 },
    ),
    join(
      {
        id: 'enthalpy-hotel-l7',
        stage: 6,
        name: 'The spare label',
        story: 'There’s one B poking out of the fold.',
        task: 'Deliver 2A → 2C with no intermediate left. Mark the total.',
        hints: [
          'Make A the starting state.',
          'Reverse and double the first ticket.',
          'Use Back two, On one and minus two.',
        ],
        success: 'We paid for two returns.',
        support: 'Stack two A → B tickets opposite one 2B → 2C ticket.',
      },
      {
        first: 'BA',
        change: -4,
        second: 'BC',
        change2: -10,
        batch2: 2,
        request: 'AC',
        quantity: 2,
      },
      { direction: 'Back', copies: 1, second: 'On', other: 1, pin: -6 },
      { direction: 'Back', copies: 2, second: 'On', other: 1, pin: -2 },
    ),
    repair(
      {
        id: 'enthalpy-hotel-l8',
        stage: 7,
        name: 'Two keys to the garden',
        story: 'Take either key. Tell me where we’ll stop on the way.',
        task: 'Choose a route. Pin its intermediate landing and repair its last ticket.',
        hints: [
          'Read your key’s first change.',
          'Subtract it from three.',
          'Use Glasshouse at plus eight then minus five, or Cellar at minus four then plus seven.',
        ],
        success: 'The garden was below the glasshouse.',
        support:
          'The two routes begin at zero and end at plus three. Mark each first landing in between.',
      },
      {
        first: 'AB',
        change: 8,
        second: 'BD',
        alternative: 'AC',
        alternateChange: -4,
        alternateSecond: 'CD',
        request: 'AD',
        direct: 3,
      },
      { route: 'Glasshouse', pin: 8, print: 3 },
      { route: 'Glasshouse', pin: 8, print: -5 },
    ),
  ],
  reviews: [
    ticket(
      {
        id: 'enthalpy-hotel-r1',
        stage: 4,
        name: 'Linen room',
        story: 'Return three bundles.',
        task: 'Set 3B → 3A.',
        hints: [
          'Read the starting state.',
          'Reverse three copies.',
          'Set Back, three, minus six.',
        ],
        success: 'Six down.',
        support:
          'Pair each outward arrow with its return. All three return arrows point down.',
      },
      { first: 'AB', change: 2, request: 'BA', quantity: 3 },
      { direction: 'On', copies: 3, pin: 6 },
      { direction: 'Back', copies: 3, pin: -6 },
    ),
    join(
      {
        id: 'enthalpy-hotel-r2',
        stage: 4,
        name: 'Clock room',
        story: 'Two clocks together.',
        task: 'Build 2A → 2C.',
        hints: [
          'Reverse the second.',
          'Double both changes.',
          'Use On two, Back two, minus ten.',
        ],
        success: 'Both clocks agree.',
        support: 'Lay out two complete chains, each from A through B to C.',
      },
      {
        first: 'AB',
        change: -3,
        second: 'CB',
        change2: 2,
        request: 'AC',
        quantity: 2,
      },
      { direction: 'On', copies: 1, second: 'Back', other: 1, pin: -5 },
      { direction: 'On', copies: 2, second: 'Back', other: 2, pin: -10 },
    ),
    repair(
      {
        id: 'enthalpy-hotel-r3',
        stage: 4,
        name: 'Laundry hatch',
        story: 'Enter through A.',
        task: 'Pin B and restore B → C.',
        hints: [
          'Turn B to A round.',
          'Rise from minus three to plus one.',
          'Pin minus three and print plus four.',
        ],
        success: 'Back above zero.',
        support: 'Turn the first arrow round so the journey begins at A.',
      },
      { first: 'BA', change: 3, second: 'BC', request: 'AC', direct: 1 },
      { pin: 3, print: -2 },
      { pin: -3, print: 4 },
    ),
  ],
  bonus: repair(
    {
      id: 'enthalpy-hotel-bonus',
      stage: 8,
      name: 'Return address',
      story: 'These final tickets were printed backwards.',
      task: 'Pin the stop and repair the value as printed.',
      hints: [
        'Find the height after leg one.',
        'Subtract the unknown from that height.',
        'Use Glasshouse plus five and plus eight, or Cellar minus seven and minus four.',
      ],
      success: 'Home again.',
      support:
        'Draw the printed second arrow separately from the one you travel along. They point in opposite directions.',
    },
    {
      first: 'DB',
      change: 5,
      second: 'AB',
      alternative: 'DC',
      alternateChange: -7,
      alternateSecond: 'AC',
      request: 'DA',
      direct: -3,
    },
    { route: 'Glasshouse', pin: 5, print: -8 },
    { route: 'Glasshouse', pin: 5, print: 8 },
  ),
  design: {
    id: 'enthalpy-hotel-design',
    stage: 7,
    skill: 'recover',
    mode: 'design',
    name: 'A new wing',
    story: 'The hotel needs two new wings with one shared landing.',
    task: 'Draw two different two-leg journeys that each finish at −1 kJ.',
    goal: { direct: -1 },
    start: { a: 0, b: 0, c: 0, d: 0 },
    solution: { a: 4, b: -5, c: -3, d: 2 },
    hints: [
      'Each pair starts at zero.',
      'Aim one below zero after both legs.',
      'Try plus four and minus five against minus three and plus two.',
    ],
    support: 'Line up the final landing of each wing.',
    success: 'Both wings open onto the same landing from different stops.',
  },
  controls,
  evaluate,
  describe,
  misconceptions: {
    direction: 'Follow the printed arrow.',
    amount: 'Count batches per copy.',
    connect: 'Cancel identical labels on opposite sides.',
    surplus: 'Count the unmatched intermediate labels.',
    net: 'Check the net amount.',
    sum: 'Sum the signed changes.',
    first: 'How far from the start is this stop?',
    print: 'Does the printed arrow face your journey?',
    sign: 'You reversed the arrow. The change has to reverse with it.',
    ink: 'Four divisions of travel go back down.',
    luggage: 'That tag covers a single batch.',
    stair: 'The second ticket was printed for the opposite route.',
    missing: 'That is the final height. How far down from five?',
    twins: 'Two printed pairs account for only four D.',
    tongue: 'The right ticket consumes two B. Your first gives one.',
    direct: 'A direct change starts at the lobby. This leg starts elsewhere.',
    linen: 'Change the sign on the return.',
    clock: 'One pair gives half the request.',
    hatch: 'Travel opposite the first printing.',
    address: 'Negate the travelled second change before printing.',
  },
  designMisconceptions: {
    wing: 'Check where each pair finishes. Both sums must be minus one.',
    same: 'Can one intermediate floor move while its destination stays fixed?',
  },
  successLine: (l, s) =>
    l.stage === 7 && l.mode === 'repair' && s.route === 'Cellar'
      ? 'The cellar was seven below the garden.'
      : l.success,
  compareEndings: {
    buttonLabel: 'Try the other key',
    predictionInvite:
      'Before opening the lift, predict whether the other corridor stops above or below zero on its way to +3 kJ.',
    prompt:
      'Choose the unvisited route. Which way will the last ticket carry the lift to the garden?',
    reflection:
      'Why do two intermediate stops on opposite sides of zero both reach the same final height?',
    initialSetup: (first) => ({
      ...first,
      route: first.route === 'Cellar' ? 'Glasshouse' : 'Cellar',
    }),
    describeEnding: (_, s) =>
      s.route +
      ' · ' +
      signed(Number(s.pin)) +
      ' kJ then ' +
      signed(Number(s.print)) +
      ' kJ, arriving at +3 kJ.',
    isDifferent: (a, b) => a.route !== b.route,
  },
};
