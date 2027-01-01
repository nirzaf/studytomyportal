import { levelsFor } from './level';
import {
  choice,
  no,
  range,
  yes,
  type Control,
  type GameDefinition,
  type Level,
} from './types';

/** Grade 6 Science (Sri Lanka National Curriculum, Ch. 11): Weather and Climate. */

export interface RainFrame {
  readonly id: 'A' | 'B' | 'C';
  readonly label: string;
  readonly short: string;
  readonly mm: number;
}

export interface ArchiveCard {
  readonly id: 'c1' | 'c2' | 'c3';
  readonly label: string;
  readonly month: string;
  readonly hour: string;
  readonly temp: number;
}

/** The lists use colons as separators, so a time is stored as 14·00. */
const clock = (label: string) => label.replace(/(\d\d)·(\d\d)/, '$1:$2');

export function parseFrames(level: Level): RainFrame[] {
  return String(level.goal.frames ?? '')
    .split('|')
    .filter(Boolean)
    .map((entry) => {
      const [id, label, short, mm] = entry.split(':');
      return {
        id: id as 'A' | 'B' | 'C',
        label: clock(label),
        short,
        mm: Number(mm),
      };
    });
}

export function parseCards(level: Level): ArchiveCard[] {
  return String(level.goal.cards ?? '')
    .split('|')
    .filter(Boolean)
    .map((entry) => {
      // Archive times are HH:MM. The separator inside a time belongs to the clock.
      const [id, label, month, hour, minute, temp] = entry.split(':');
      return {
        id: id as 'c1' | 'c2' | 'c3',
        label: clock(label),
        month,
        hour: hour + ':' + minute,
        temp: Number(temp),
      };
    });
}

/** A gauge reports accumulated depth. Only the difference fell during this cut. */
export function intervalFor(level: Level, cut: string) {
  const frames = parseFrames(level);
  const first = frames.find((f) => f.id === cut[0])!;
  const last = frames.find((f) => f.id === cut[1])!;
  return { first, last, depth: last.mm - first.mm };
}

export function compareLabel(today: number, typical: number): string {
  const diff = today - typical;
  if (diff === 0) return 'Same temperature';
  return diff > 0 ? `${diff} °C warmer` : `${Math.abs(diff)} °C cooler`;
}

export const DIRECTION_NAMES: Readonly<Record<string, string>> = {
  north: 'North',
  east: 'East',
  south: 'South',
  west: 'West',
};

export const OPPOSITE_DIR: Readonly<Record<string, string>> = {
  north: 'south',
  south: 'north',
  east: 'west',
  west: 'east',
};

function makeControls(level: Level): Control[] {
  if (level.mode === 'gauge') {
    return [
      choice('unit', 'Rainfall unit', {
        mm: 'mm',
        c: '°C',
        min: 'minutes',
      }),
      range('band', 'Rainfall depth', 0, 20, 1, ' mm'),
    ];
  }
  if (level.mode === 'vane') {
    return [
      choice('dir', 'Wind source direction', DIRECTION_NAMES),
      range('rate', 'Average rotor rate', 0, 20, 1, ' rpm'),
    ];
  }
  if (level.mode === 'cut') {
    return [
      choice('cut', 'Film strip interval', {
        AB: 'A–B',
        BC: 'B–C',
        AC: 'A–C',
      }),
      range('band', 'New rainfall depth', 0, 40, 1, ' mm'),
    ];
  }
  if (level.mode === 'join') {
    return [
      choice('dir', 'Wind source direction', DIRECTION_NAMES),
      range('mins', 'Total duration', 0, 6, 1, ' min'),
      range('rate', 'Average rotor rate', 0, 20, 1, ' rpm'),
    ];
  }
  // compare
  const cards = parseCards(level);
  return [
    choice(
      'card',
      'Archive card',
      Object.fromEntries(cards.map((c) => [c.id, c.label])),
    ),
    range('today', 'Today reading', 20, 32, 1, ' °C'),
    range('typical', 'Typical average', 20, 32, 1, ' °C'),
    range('gap', 'Temperature gap', 0, 12, 1, ' °C'),
  ];
}

const gauge = levelsFor('rain', 'gauge');
const cut = levelsFor('rain', 'cut');
const vane = levelsFor('wind', 'vane');
const join = levelsFor('wind', 'join');
const compare = levelsFor('record', 'compare');

export const rainlineRadio: GameDefinition = {
  id: 'rainline-radio',
  title: 'The Rainline Radio Club',
  genre: 'Studio observation simulator',
  setting:
    'A sunlit school radio desk editing field recordings from fictional Reedbank Station into accurate weather bulletins.',
  role: 'Sound editor',
  guide: {
    name: 'Nila',
    description:
      'a young radio presenter with a yellow pencil tucked into her headphones',
  },
  intro: [
    'The labels fell off our field tapes. Listen to this splash.',
    'Can you work out how much rain we caught and edit each weather clip?',
  ],
  mission:
    'Turn rain gauge frames, wind vane ribbons, rotor-turn strips and archive cards into accurate radio captions.',
  testLabel: 'Rehearse',
  skills: [
    {
      id: 'rain',
      label: 'Find a 24-hour rainfall depth',
      objective:
        'Read a millimetre gauge, pick matching consecutive mornings and subtract any starting water.',
      mechanic:
        'Select rainfall units, splice two film frames and set the new rainfall band.',
      evidence:
        'Matches the 24-hour window and subtracts starting water accurately.',
    },
    {
      id: 'wind',
      label: 'Report direction and compare rotation rates',
      objective:
        'Report the wind source from the vane arrowhead and convert turn counts into turns per minute.',
      mechanic:
        'Align the studio compass dial and scale one, two or three minute recordings.',
      evidence:
        'Reports source direction (not ribbon direction) and calculates weighted mean turns per minute.',
    },
    {
      id: 'record',
      label: 'Separate weather from a climate comparison',
      objective:
        'Match a current reading with the right month-and-hour 30-year average and measure the gap.',
      mechanic:
        'Patch Today and Typical bars to the matching 1991–2020 archive card.',
      evidence:
        'Selects matching month and hour, places each reading on the right track and sets the exact gap.',
    },
  ],
  levels: [
    gauge(
      {
        id: 'rainline-radio-l1',
        stage: 2,
        name: 'A splash in the headphones',
        story:
          'That splash sounded enormous. Let’s give our listeners a measurement.',
        task: 'Choose the rainfall unit. Slide the paper band up to the waterline.',
        hints: [
          'Follow the flat top of the water.',
          'Each little space is one millimetre.',
          'Set mm and move three spaces above 10.',
        ],
        success: 'Thirteen millimetres in one day. Our first caption fits!',
        support:
          'Unfold a horizontal ruler aligned directly beside the 0–20 mm gauge.',
      },
      { target: 13, startMm: 0 },
      { unit: 'c', band: 0 },
      { unit: 'mm', band: 13 },
    ),
    vane(
      {
        id: 'rainline-radio-l2',
        stage: 3,
        name: 'The backwards ribbon',
        story:
          'Our ribbon and our arrow disagree. Look closely. They’re telling two parts of one story.',
        task: 'Turn the studio dial to the direction the wind comes from. Set the cup turns in one minute.',
        hints: [
          'Find the pointed end.',
          'The strip already lasts one minute.',
          'Choose west and count the six marks.',
        ],
        success: 'From the west, six turns per minute.',
        support:
          'A straight left-to-right airflow strip shows six embossed marks, one per complete turn.',
      },
      { arrow: 'west', ribbon: 'east', turns: 6, minutes: 1 },
      { dir: 'north', rate: 0 },
      { dir: 'west', rate: 6 },
    ),
    cut(
      {
        id: 'rainline-radio-l3',
        stage: 4,
        name: 'Cut at eight',
        story:
          'One frame came from the evening camera. Which two belong in our daily report?',
        task: 'Choose the start and end frames for the 24 hours ending Tuesday at eight in the morning. Set the rainfall band.',
        hints: [
          'Find Tuesday morning.',
          'Look exactly one day back.',
          'Use A–C. The gauge rose from zero to sixteen.',
        ],
        success: 'Sixteen millimetres. Both halves of the day are in the clip.',
        support:
          'A clock strip shows two 12-hour blocks linking Monday 08:00 to Tuesday 08:00.',
      },
      {
        frames:
          'A:Mon 08·00:Mon 08, 0 mm:0|B:Mon 20·00:Mon 20, 7 mm:7|C:Tue 08·00:Tue 08, 16 mm:16',
        needCut: 'AC',
        needMm: 16,
        startMm: 0,
        endMm: 16,
        sumTrap: 23,
      },
      { cut: 'BC', band: 0 },
      { cut: 'AC', band: 16 },
    ),
    vane(
      {
        id: 'rainline-radio-l4',
        stage: 4,
        name: 'The long recording',
        story:
          'The tape is twice as long as our studio loop. Make the loop run at the right rate.',
        task: 'Point the dial towards the wind’s source. Set the average turns per minute.',
        hints: [
          'Trace the arrowhead.',
          'Share the marks between two equal minute boxes.',
          'South is the source. Half of eighteen is nine.',
        ],
        success: 'Nine turns per minute, with air arriving from the south.',
        support:
          'Deal 18 tokens equally into two minute trays labelled Average per minute.',
      },
      { arrow: 'south', ribbon: 'north', turns: 18, minutes: 2 },
      { dir: 'north', rate: 0 },
      { dir: 'south', rate: 9 },
    ),
    compare(
      {
        id: 'rainline-radio-l5',
        stage: 5,
        name: 'Two voices on one tape',
        story:
          'I want to tell listeners how this afternoon compares with a typical June afternoon.',
        task: 'Connect the matching archive card. Set Today and Typical on the two bars. Set how many degrees apart they are.',
        hints: [
          'Match June to June.',
          'Both clocks must show two in the afternoon.',
          'Put 31 beside 28. Three degrees separate them.',
        ],
        success:
          'At two today it was three degrees warmer than the June average for that hour.',
        support:
          'Lay both bars flat on one shared thermometer scale with distinct end shapes.',
      },
      {
        dateLabel: '12 Jun 2026 · 14:00',
        todayReadings: '14:00 at 31 °C',
        cards:
          'c1:June 14·00 (28 °C):June:14:00:28|c2:June 08·00 (24 °C):June:08:00:24|c3:July 14·00 (29 °C):July:14:00:29',
        needCard: 'c1',
        needToday: 31,
        needTypical: 28,
        needGap: 3,
      },
      { card: 'c2', today: 20, typical: 20, gap: 0 },
      { card: 'c1', today: 31, typical: 28, gap: 3 },
    ),
    cut(
      {
        id: 'rainline-radio-l6',
        stage: 5,
        name: 'Water left in the tube',
        story:
          'Our gauge was already part full. Help me describe the new rain.',
        task: 'Cut the day ending Thursday at 08:00. Set only the extra rainfall.',
        hints: [
          'Find the two eight o’clock labels.',
          'Cover the old water.',
          'Cut A–B and subtract eleven from twenty-five.',
        ],
        success: 'Fourteen new millimetres. We’ve counted every drop once.',
        support:
          'Mask the matching 11 mm lower water section and start a movable ruler at 11.',
      },
      {
        frames:
          'A:Wed 08·00:Wed 08, 11 mm:11|B:Thu 08·00:Thu 08, 25 mm:25|C:Thu 12·00:Thu 12, 31 mm:31',
        needCut: 'AB',
        needMm: 14,
        startMm: 11,
        endMm: 25,
        sumTrap: 25,
      },
      { cut: 'BC', band: 0 },
      { cut: 'AB', band: 14 },
    ),
    join(
      {
        id: 'rainline-radio-l7',
        stage: 6,
        name: 'A reel and a half',
        story:
          'Two reporters took turns at the same desk. I need one rate for their whole shift.',
        task: 'Set the source direction. Join the strips by setting their total duration, then set the average rotor rate.',
        hints: [
          'Follow the arrow to the east.',
          'Count one minute plus two minutes.',
          'Share 24 turns across three minutes.',
        ],
        success: 'From the east, averaging eight turns per minute.',
        support:
          'Expand the shift into three equal minute columns holding 12, 6 and 6 tokens.',
      },
      {
        arrow: 'east',
        ribbon: 'west',
        t1: 12,
        m1: 1,
        t2: 12,
        m2: 2,
        needRate: 8,
      },
      { dir: 'north', mins: 0, rate: 0 },
      { dir: 'east', mins: 3, rate: 8 },
    ),
    compare(
      {
        id: 'rainline-radio-l8',
        stage: 7,
        name: 'The closing line',
        story:
          'Someone wrote ‘September has turned cold’ on my script. What can we actually say about this morning?',
        task: 'Build the eight o’clock morning comparison. Connect the archive card, set both bars and measure the gap.',
        hints: [
          'Look for the morning clock on both records.',
          'Match September with September.',
          'Today is 22 and Typical is 25. The gap is three.',
        ],
        success:
          'This morning was three degrees cooler than usual at eight. One morning cannot tell us that the climate has changed.',
        support:
          'Compare one daily sheet beside a stack of thirty September sheets above one shared scale.',
      },
      {
        dateLabel: '5 Sep 2026 · 08:00',
        todayReadings: '08:00 at 22 °C · 14:00 at 30 °C',
        cards:
          'c2:Sept 14·00 (30 °C):Sept:14:00:30|c3:Aug 08·00 (24 °C):Aug:08:00:24|c1:Sept 08·00 (25 °C):Sept:08:00:25',
        needCard: 'c1',
        needToday: 22,
        needTypical: 25,
        needGap: 3,
        afternoonTemp: 30,
      },
      { card: 'c2', today: 20, typical: 20, gap: 0 },
      { card: 'c1', today: 22, typical: 25, gap: 3 },
    ),
  ],
  reviews: [
    cut(
      {
        id: 'rainline-radio-r1',
        stage: 5,
        name: 'Dawn cut',
        story: 'Another tube started part full.',
        task: 'Cut the 24 hours ending Saturday at 08:00. Set only the new rainfall.',
        hints: ['Match mornings.', 'Cover eight.', 'Take eight from 27.'],
        success: 'Nineteen millimetres in that day.',
        support: 'Mask the matching 8 mm lower water section and count upward.',
      },
      {
        frames:
          'A:Fri 08·00:Fri 08, 8 mm:8|B:Fri 20·00:Fri 20, 13 mm:13|C:Sat 08·00:Sat 08, 27 mm:27',
        needCut: 'AC',
        needMm: 19,
        startMm: 8,
        endMm: 27,
        sumTrap: 27,
      },
      { cut: 'BC', band: 0 },
      { cut: 'AC', band: 19 },
    ),
    vane(
      {
        id: 'rainline-radio-r2',
        stage: 5,
        name: 'North loop',
        story: 'Fit this tape to one minute.',
        task: 'Set the wind source direction and average turns per minute.',
        hints: ['Trace the point.', 'Use three trays.', 'Share 15 by three.'],
        success: 'North wind, five turns per minute.',
        support: 'Share 15 tokens equally across three minute trays.',
      },
      { arrow: 'north', ribbon: 'south', turns: 15, minutes: 3 },
      { dir: 'south', rate: 0 },
      { dir: 'north', rate: 5 },
    ),
    compare(
      {
        id: 'rainline-radio-r3',
        stage: 5,
        name: 'March mix',
        story: 'Match the March afternoon.',
        task: 'Connect the matching March 14:00 archive card. Set both bars and the gap.',
        hints: ['Match March.', 'Find 14:00.', 'Compare 32 with 30.'],
        success: 'Two degrees warmer this afternoon.',
        support:
          'Place Today (32 °C) and Typical (30 °C) side by side on one scale.',
      },
      {
        dateLabel: '3 Mar 2026 · 14:00',
        todayReadings: '14:00 at 32 °C',
        cards:
          'c2:Mar 08·00 (25 °C):Mar:08:00:25|c1:Mar 14·00 (30 °C):Mar:14:00:30|c3:Apr 14·00 (31 °C):Apr:14:00:31',
        needCard: 'c1',
        needToday: 32,
        needTypical: 30,
        needGap: 2,
      },
      { card: 'c2', today: 20, typical: 20, gap: 0 },
      { card: 'c1', today: 32, typical: 30, gap: 2 },
    ),
  ],
  bonus: cut(
    {
      id: 'rainline-radio-bonus',
      stage: 8,
      name: 'Quiet day',
      story: 'Can our report include zero?',
      task: 'Cut the 24 hours ending Wednesday at 08:00. Set only the new rainfall.',
      hints: [
        'Match the morning times.',
        'Compare the two nines.',
        'Nine minus nine is zero.',
      ],
      success: 'No new rain during that day.',
      support:
        'Mask the 9 mm lower section so both gauges show the same flat surface.',
    },
    {
      frames:
        'A:Tue 08·00:Tue 08, 9 mm:9|B:Wed 08·00:Wed 08, 9 mm:9|C:Wed 12·00:Wed 12, 15 mm:15',
      needCut: 'AB',
      needMm: 0,
      startMm: 9,
      endMm: 9,
      sumTrap: 9,
    },
    { cut: 'BC', band: 0 },
    { cut: 'AB', band: 0 },
  ),
  misconceptions: {
    'gauge-unit': 'The gauge shows a depth. Which unit measures length?',
    'gauge-ticks': 'Read the thin marks between the numbers too.',
    'gauge-count': 'Begin at ten and count the spaces up to the surface.',
    'vane-ribbon':
      'The ribbon follows the air away from its source. Start at the arrowhead.',
    'vane-bearing': 'Read the compass letter under the pointed arrowhead.',
    'vane-single-count':
      'Each mark means one whole turn. Count every mark once.',
    'vane-total-tally':
      'That tally covers all the minutes. Share it equally per minute.',
    'vane-rate':
      'Multiply your rate by the number of minutes. Does that rebuild the tally?',
    'cut-half-day':
      'That strip covers twelve hours. Match the clock time on consecutive days.',
    'cut-wrong-window':
      'Finish at the requested morning mark and go back 24 hours.',
    'cut-added-evening':
      'The later frame still contains the evening rain already counted.',
    'cut-leftover': 'Subtract the water that was already in the tube.',
    'cut-diff':
      'Put your band above the first waterline. Does it reach the second?',
    'join-mins': 'Add both strip durations: one minute plus two minutes.',
    'join-unweighted':
      'One rate ran for twice as long. Give each minute equal weight.',
    'join-rate': 'Divide all the turns by all the minutes.',
    'compare-card': 'Match both the month and the observation hour.',
    'compare-afternoon': 'That thermometer was read in the afternoon.',
    'compare-swapped':
      'Keep Today on the Today bar and Typical on the archive bar.',
    'compare-today':
      'Read the thermometer at the requested hour for today’s bar.',
    'compare-typical':
      'Copy the temperature on the matching archive card to the Typical bar.',
    'compare-gap':
      'Count the intervals between the two bar tops, whichever bar is taller.',
  },
  badges: {
    finish: 'Broadcast complete',
    bounceBack: 'Careful editor',
    secure: 'Evidence expert',
  },
  collectible: 'observation caption',
  recap: [
    'Rain needs a clear 24-hour time window minus any starting water.',
    'Wind needs its source direction (arrowhead) and turns scaled to one minute.',
    'A typical temperature uses 30 years of readings matched by month and hour.',
  ],
  sceneNotes:
    'A cosy school radio desk with walnut finish, twin reel-to-reel tape deck, left Source Evidence bay and right Broadcast Edit console, rain gauge with hatched starting water, film cutter, brass compass vane, punched tape strips, archive cards, dual comparison bars, and a matching 3D radio desk.',
  controls: (level) => makeControls(level),
  evaluate(level, setup) {
    if (level.mode === 'gauge') {
      const unit = String(setup.unit);
      const band = Number(setup.band);
      if (unit !== 'mm') return no('gauge-unit');
      if (band === 15) return no('gauge-ticks');
      if (band !== Number(level.goal.target)) return no('gauge-count');
      return yes;
    }
    if (level.mode === 'vane') {
      const dir = String(setup.dir);
      const rate = Number(setup.rate);
      const arrow = String(level.goal.arrow);
      const ribbon = String(level.goal.ribbon);
      const turns = Number(level.goal.turns);
      const minutes = Number(level.goal.minutes);
      const target = turns / minutes;
      if (dir === ribbon) return no('vane-ribbon');
      if (dir !== arrow) return no('vane-bearing');
      if (minutes > 1 && rate === turns) return no('vane-total-tally');
      if (minutes === 1 && rate !== target) return no('vane-single-count');
      if (rate !== target) return no('vane-rate');
      return yes;
    }
    if (level.mode === 'cut') {
      const cutChoice = String(setup.cut);
      const band = Number(setup.band);
      const needCut = String(level.goal.needCut);
      if (cutChoice !== needCut) {
        if (
          level.id === 'rainline-radio-l3' &&
          (cutChoice === 'AB' || cutChoice === 'BC')
        )
          return no('cut-half-day');
        return no('cut-wrong-window');
      }
      if (
        level.id === 'rainline-radio-l3' &&
        band === Number(level.goal.sumTrap)
      )
        return no('cut-added-evening');
      const { first, last, depth } = intervalFor(level, cutChoice);
      if (first.mm > 0 && band === last.mm) return no('cut-leftover');
      if (band !== depth) return no('cut-diff');
      return yes;
    }
    if (level.mode === 'join') {
      const dir = String(setup.dir);
      const mins = Number(setup.mins);
      const rate = Number(setup.rate);
      if (dir === String(level.goal.ribbon)) return no('vane-ribbon');
      if (dir !== String(level.goal.arrow)) return no('vane-bearing');
      if (mins !== Number(level.goal.m1) + Number(level.goal.m2))
        return no('join-mins');
      if (rate === 9) return no('join-unweighted');
      if (rate * mins !== Number(level.goal.t1) + Number(level.goal.t2))
        return no('join-rate');
      return yes;
    }
    // compare
    const card = String(setup.card);
    const today = Number(setup.today);
    const typical = Number(setup.typical);
    const gap = Number(setup.gap);
    const needCard = String(level.goal.needCard);
    const needToday = Number(level.goal.needToday);
    if (card !== needCard) return no('compare-card');
    const needTypical = parseCards(level).find((c) => c.id === card)!.temp;
    if (
      level.id === 'rainline-radio-l8' &&
      today === Number(level.goal.afternoonTemp)
    )
      return no('compare-afternoon');
    if (today === needTypical && typical === needToday)
      return no('compare-swapped');
    if (today !== needToday) return no('compare-today');
    if (typical !== needTypical) return no('compare-typical');
    if (gap !== Math.abs(today - typical)) return no('compare-gap');
    return yes;
  },
  describe(level, setup) {
    if (level.mode === 'gauge') {
      const unitLabel =
        setup.unit === 'mm' ? 'mm' : setup.unit === 'c' ? '°C' : 'minutes';
      return `Rain gauge from 0 to 20. The water is ${level.goal.target} small divisions above zero. Selected unit ${unitLabel}, paper band at ${setup.band}.`;
    }
    if (level.mode === 'vane') {
      const minWord = Number(level.goal.minutes) === 1 ? 'minute' : 'minutes';
      return `Wind vane points ${level.goal.arrow}, ribbon streams ${level.goal.ribbon}. Strip shows ${level.goal.turns} whole turns in ${level.goal.minutes} ${minWord}. Studio dial: ${setup.dir}, rotor rate: ${setup.rate} turns per minute.`;
    }
    if (level.mode === 'cut') {
      const frames = parseFrames(level);
      return `Frames: ${frames.map((f) => `${f.id} ${f.short}`).join('; ')}. Selected interval ${setup.cut}, rainfall band ${setup.band} mm.`;
    }
    if (level.mode === 'join') {
      return `Wind vane points ${level.goal.arrow}, ribbon streams ${level.goal.ribbon}. Two strips: 12 turns in 1 min and 12 turns in 2 min. Dial: ${setup.dir}, total duration: ${setup.mins} min, rate: ${setup.rate} turns per minute.`;
    }
    const cards = parseCards(level);
    const chosen = cards.find((c) => c.id === setup.card)?.label ?? '';
    return `Reedbank ${level.goal.dateLabel}, ${level.goal.todayReadings}. Selected card: ${chosen}. Today bar ${setup.today} °C, Typical bar ${setup.typical} °C (${compareLabel(Number(setup.today), Number(setup.typical))}), gap ${setup.gap} °C.`;
  },
};
