/**
 * An answer key for every scored level of the Year 2 and Year 3 games,
 * worked out from each story and task and not read from the game's own rules.
 * Every setting a learner can reach is scored by both, so a wrong answer that
 * is accepted, or a right one that is turned away, fails here.
 */
import { expect, test } from 'bun:test';
import { everySetup } from '@/tests/game-settings';
import { games } from '.';
import { allLevels } from './engine';
import type { GameId } from './ids';

type Values = Record<string, string | number>;
type Key = Values | ((s: Record<string, never>) => boolean);

const is = (setup: Values, answer: Values) =>
  Object.entries(answer).every(([key, value]) => setup[key] === value);
/** Accepts any setting that passes the check. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- each level has its own number and word settings
const when = (check: (s: any) => boolean): Key => check;

const tensAndOnes = (total: number) => (s: Values) =>
  10 * +s.tens + +s.ones === total;
const digits = (n: number) => ({
  hundreds: Math.floor(n / 100),
  tens: Math.floor(n / 10) % 10,
  ones: n % 10,
});
/** Which columns carry when two numbers are added. */
const carry = (a: number, b: number) => {
  const ones = (a % 10) + (b % 10) > 9;
  const tens =
    (Math.floor(a / 10) % 10) + (Math.floor(b / 10) % 10) + +ones > 9;
  return ones && tens ? 'both' : ones ? 'ones' : tens ? 'tens' : 'none';
};
/** Which columns need an exchange when b is taken from a. */
const borrow = (a: number, b: number) => {
  const ones = a % 10 < b % 10;
  const tens = (Math.floor(a / 10) % 10) - +ones < Math.floor(b / 10) % 10;
  return ones && tens
    ? 'both'
    : ones
      ? 'ten-ones'
      : tens
        ? 'hundred-tens'
        : 'none';
};
const add = (a: number, b: number) => ({
  regroup: carry(a, b),
  ...digits(a + b),
});
const take = (a: number, b: number) => ({
  exchange: borrow(a, b),
  ...digits(a - b),
});
const missingPart = (whole: number, part: number) => ({
  method: 'add-back',
  ...digits(whole - part),
});
const product = (a: number, b: number) => ({ a, b, total: String(a * b) });
const sum = (a: number, b: number, bridged = true): Key =>
  when(
    (s) =>
      tensAndOnes(a + b)(s) && (!bridged || (a + Number(s.bridge)) % 10 === 0),
  );
const change = (paid: number, price: number): Key =>
  when((s) => s.method === 'count-up' && tensAndOnes(paid - price)(s));
const inverse = (missing: number): Key =>
  when((s) => s.missing === missing && tensAndOnes(missing)(s));
const rows = (r: number, each: number) => ({
  rows: r,
  perRow: each,
  total: r * each,
});
const shared = (total: number, plates: number) => ({
  plates,
  perPlate: total / plates,
  shared: total,
});
const packed = (total: number, bagSize: number) => ({
  bagSize,
  bags: total / bagSize,
  packed: total,
});
const divided = (total: number, groups: number) => ({
  statement: `${total} ÷ ${groups} = ${total / groups}`,
  groups,
  perGroup: total / groups,
});
const tally = (total: number) => ({
  bundles: Math.floor(total / 5),
  singles: total % 5,
  total,
});
const abc = (a: string, b: string, c: string) => ({ a, b, c });
const steps = (first: string, second: string, third: string) => ({
  first,
  second,
  third,
});
const lunch = (least: number, most: number): Key =>
  when(
    (s) =>
      s.meal === 'rainbow' && s.veg >= least && s.veg <= most && s.water >= 400,
  );
const active = (minutes: number, ...activities: string[]): Key =>
  when(
    (s) =>
      activities.includes(s.activity) &&
      s.minutes >= minutes &&
      s.rest === 'sleep',
  );
const fairPair = (a: string, b: string): Key =>
  when(
    (s) =>
      [s.first, s.second].sort().join() === [a, b].sort().join() &&
      s.weights === 'same',
  );
const pots = (light: string, from: number, to: number, third: Values[string]) =>
  when(
    (s) =>
      s.light === light &&
      s.water >= from &&
      s.water <= to &&
      s.third === third,
  );
const pen = (fence: number, length?: number): Key =>
  when(
    (s) =>
      2 * (s.length + s.width) === fence &&
      s.perimeter === fence &&
      (length === undefined || s.length === length),
  );
const clock = (hour: number, minute: number, ampm: string) => ({
  hour,
  minute: String(minute),
  ampm,
});
const units = (big: number, small: number, per: number) => ({
  big,
  small: String(small),
  total: big * per + small,
});
const COMPASS = ['north', 'east', 'south', 'west'];
const PARTS = ['', 'quarter', 'half', 'three-quarter'];
const crane = (from: string, direction: string, rightAngles: number) => ({
  direction,
  amount: PARTS[rightAngles],
  rightAngles,
  facing:
    COMPASS[
      (COMPASS.indexOf(from) +
        (direction === 'clockwise' ? rightAngles : 4 - rightAngles)) %
        4
    ],
});
/** Faces, corners and edges. Each set satisfies Euler’s rule, F + V − E = 2. */
const PRISM = {
  shape: 'triangular-prism',
  faces: 5,
  vertices: 6,
  edges: 9,
};
const PYRAMID = { shape: 'square-pyramid', faces: 5, vertices: 5, edges: 8 };
const pictures = (scale: number, a: number, b: number, c?: number) => ({
  picsA: a / scale,
  picsB: b / scale,
  ...(c === undefined ? {} : { picsC: c / scale }),
  scale: String(scale),
});
const fraction = (text: string) => {
  const [top, bottom] = text.split('/').map(Number);
  return top / bottom;
};

const KEYS: Partial<Record<GameId, Record<string, Key>>> = {
  'tens-harbour': {
    'th-build-34': { tens: 3, ones: 4 },
    'th-47-or-74': { bigger: 'right', tens: 7, ones: 4 },
    'th-buoy-67': { position: 67, nearest: 70 },
    'th-split-58': { tens: 4, ones: 58 - 40 },
    'th-69-or-65': { bigger: 'left', tens: 6, ones: 9 },
    'th-ten-less': { position: 73 - 10, nearest: 60 },
    'th-82-or-79': { bigger: 'left', tens: 8, ones: 2 },
    'th-final-76': { tens: 5, ones: 76 - 50 },
    'th-partition-review': when(tensAndOnes(62)),
    'th-compare-review': { bigger: 'right', tens: 8, ones: 3 },
    'th-line-review': { position: 48, nearest: 50 },
    'th-bonus-89': { tens: 7, ones: 89 - 70 },
  },
  'market-change': {
    'mc-dates-and-honey': sum(23, 14, false),
    'mc-change-from-20': change(20, 13),
    'mc-missing-box': inverse(58 - 26),
    'mc-bridge-the-ten': sum(28, 15),
    'mc-change-from-50': change(50, 34),
    'mc-spent-unknown': inverse(84 - 37),
    'mc-price-difference': change(72, 38),
    'mc-big-market-day': sum(46, 37),
    'mc-add-review': sum(35, 26),
    'mc-subtract-review': change(20, 9),
    'mc-inverse-review': inverse(44 + 19),
    'mc-bonus-banquet': sum(57, 28),
  },
  'array-orchard': {
    'ao-mirror-seven': { mirror: 7, total: 7 + 7 },
    'ao-three-rows-five': rows(3, 5),
    'ao-turn-three-five': rows(5, 3),
    'ao-near-double': { mirror: 8, total: 8 + 9 },
    'ao-four-rows-five': rows(4, 5),
    'ao-missing-rows': rows(5, 30 / 5),
    'ao-ten-rows-two': rows(10, 2),
    'ao-half-eighteen': { mirror: 18 / 2, total: 18 },
    'ao-doubles-review': { mirror: 9, total: 9 + 9 },
    'ao-arrays-review': rows(8, 2),
    'ao-turn-review': rows(7, 2),
    'ao-bonus-near': { mirror: 9, total: 9 + 8 },
  },
  'picnic-sharing': {
    'ps-share-twelve': shared(12, 2),
    'ps-bags-of-five': packed(20, 5),
    'ps-statement-fifteen': divided(15, 5),
    'ps-share-twenty-five': shared(20, 5),
    'ps-bags-of-ten': packed(30, 10),
    'ps-choose-divide': divided(24, 4),
    'ps-bags-of-two': packed(18, 2),
    'ps-quarter-blanket': shared(20, 4),
    'ps-share-review': shared(15, 5),
    'ps-group-review': packed(35, 5),
    'ps-statement-review': divided(30, 10),
    'ps-bonus-ten-plates': shared(40, 10),
  },
  'quilt-quarters': {
    'y2fr-halves': { pieces: 2, sizes: 'even', name: 'half' },
    'y2fr-quarter-colour': { parts: 4, shaded: 1, label: '1/4' },
    'y2fr-half-buttons': { groups: 2, each: 12 / 2 },
    'y2fr-thirds': { pieces: 3, sizes: 'even', name: 'third' },
    'y2fr-two-quarters': { parts: 4, shaded: 2, label: '2/4' },
    'y2fr-fair-quarters': { pieces: 4, sizes: 'even', name: 'quarter' },
    'y2fr-quarter-buttons': { groups: 4, each: 20 / 4 },
    'y2fr-third-ribbon': { parts: 3, shaded: 1, label: '1/3' },
    'y2fr-equal-review': { pieces: 2, sizes: 'even', name: 'half' },
    'y2fr-shape-review': { parts: 4, shaded: 3, label: '3/4' },
    'y2fr-amount-review': { groups: 4, each: 8 / 4 },
    'y2fr-bonus': { groups: 4, each: 12 / 4, left: 12 - 12 / 4 },
  },
  'workshop-measures': {
    'y2me-plank': { zeroAt: 'edge', read: 6 },
    'y2me-parcel': { weights: 2, label: '2 kg' },
    'y2me-half-past': { hour: 3, minute: '30' },
    'y2me-pencil': { zeroAt: 'edge', read: 9 },
    'y2me-big-box': { heavier: 'brick', weights: 4 },
    'y2me-ribbon-rope': { longer: 'ribbon', centimetres: 2 * 100 },
    'y2me-flour': { weights: 5, label: '500 g' },
    'y2me-quarter-to': { hour: 5, minute: '45' },
    'y2me-length-review': { zeroAt: 'edge', read: 12 },
    'y2me-mass-review': { weights: 5, label: '5 kg' },
    'y2me-time-review': steps('breakfast', 'lunch', 'bedtime'),
    'y2me-bonus': { fill: 3, label: '3 litres' },
  },
  'turning-tile-yard': {
    'y2sh-square-tile': { sides: 4, vertices: 4, name: 'square' },
    'y2sh-straight-curved': { groupA: 5, groupB: 3, rule: 'curved' },
    'y2sh-quarter-turn': {
      direction: 'clockwise',
      amount: 'quarter',
      facing: 'east',
    },
    'y2sh-cube': { solid: 'cube', faces: 6 },
    'y2sh-sort-sides': { groupA: 3, groupB: 7 - 3, rule: 'sides' },
    'y2sh-hexagon': { sides: 6, vertices: 6, name: 'hexagon' },
    'y2sh-butterfly-fold': { fold: 'vertical', pairs: 3 },
    'y2sh-half-turn': {
      direction: 'anticlockwise',
      amount: 'half',
      facing: 'south',
    },
    'y2sh-shapes-review': { solid: 'sphere', faces: 0, edges: 0 },
    'y2sh-sort-review': { groupA: 4, groupB: 2, rule: 'curved' },
    // Tilly faces the learner, so her left is the learner's right.
    'y2sh-turns-review': { place: 'left', column: 3, row: 2 },
    'y2sh-bonus': { solid: 'cuboid', faces: 6, edges: 12 },
  },
  'birdwatch-chart': {
    'y2st-seven-robins': tally(7),
    'y2st-first-pictogram': { robinPics: 5, sparrowPics: 3, scale: '1' },
    'y2st-most-birds': { most: 'robins', more: 9 - 5, total: 9 + 5 + 3 },
    'y2st-sparrow-flurry': tally(14),
    'y2st-block-chart': { robinPics: 7, sparrowPics: 4, scale: '1' },
    'y2st-blackbird-evening': tally(17),
    'y2st-pictures-of-two': {
      robinPics: 10 / 2,
      sparrowPics: 6 / 2,
      scale: '2',
    },
    'y2st-big-chart-day': { most: 'robins', more: 10 - 6, total: 10 + 6 + 4 },
    'y2st-tally-review': tally(12),
    'y2st-chart-review': { robinPics: 6 / 2, sparrowPics: 2 / 2, scale: '2' },
    'y2st-compare-review': { most: 'robins', least: 'blackbirds', more: 8 - 2 },
    'y2st-bonus': {
      robinPics: 8 / 2,
      sparrowPics: 6 / 2,
      blackbirdPics: 4 / 2,
      scale: '2',
    },
  },
  'rainbow-lunchbox': {
    'rl-sorting-basket': abc('fruitveg', 'starchy', 'protein'),
    'rl-filling-bottle': lunch(2, 3),
    'rl-flower-race': {
      need: 'energy',
      helper: 'starchy',
      amount: 'sensible',
    },
    'rl-market-mixup': abc('dairy', 'starchy', 'fruitveg'),
    'rl-whole-day': lunch(5, Infinity),
    'rl-grazed-knee': {
      need: 'repair',
      helper: 'protein',
      amount: 'sensible',
    },
    'rl-vegetarian-swap': abc('protein', 'dairy', 'fruitveg'),
    'rl-rainbow-picnic': lunch(2, 3),
    'rl-groups-review': abc('fruitveg', 'oils', 'starchy'),
    'rl-balance-review': lunch(2, 3),
    'rl-needs-review': { need: 'thirst', helper: 'water', amount: 'sensible' },
    'rl-bonus': abc('treat', 'oils', 'protein'),
  },
  'healthy-habits': {
    'hh-garden-run': active(30, 'run', 'dance'),
    'hh-bubble-sink': steps('wetsoap', 'rub', 'rinsedry'),
    'hh-medicine-cabinet': {
      action: 'adult',
      who: 'trusted',
      storage: 'locked',
    },
    'hh-heartbeat-hop': active(15, 'run', 'dance'),
    'hh-when-to-wash': abc('wash', 'wash', 'wash'),
    'hh-sunny-berries': { sun: 'hat', unknown: 'leave', tell: 'adult' },
    'hh-active-day': active(60, 'run', 'dance'),
    'hh-tooth-time': { brush: 'twice', paste: 'pea', help: 'adult' },
    'hh-move-review': active(30, 'dance'),
    'hh-clean-review': abc('wash', 'wash', 'wash'),
    'hh-safe-review': { action: 'adult', who: 'trusted', storage: 'locked' },
    'hh-bonus': steps('wetsoap', 'rub', 'rinsedry'),
  },
  'growing-up-hollow': {
    'gu-first-families': abc('cow', 'hen', 'sheep'),
    'gu-rabbit-kit': { food: 'milk', shelter: 'warm', carer: 'parent' },
    'gu-human-stages': steps('baby', 'toddler', 'child'),
    'gu-foal-duckling': abc('horse', 'duck', 'human'),
    'gu-growing-lamb': { food: 'grass', shelter: 'warm', carer: 'parent' },
    'gu-height-chart': { height: 112, change: 'taller', other: 'skills' },
    'gu-look-alikes': abc('hen', 'cow', 'human'),
    'gu-toddler-kit': { food: 'family', shelter: 'warm', carer: 'parent' },
    'gu-match-review': abc('sheep', 'horse', 'duck'),
    'gu-needs-review': { food: 'brought', shelter: 'warm', carer: 'parent' },
    'gu-change-review': steps('newborn', 'growing', 'young'),
    'gu-bonus': steps('baby', 'child', 'adult'),
  },
  'texture-trail': {
    'tt-first-finds': abc('hard', 'soft', 'stretchy'),
    'tt-wooden-spoon': { material: 'wood', origin: 'natural', source: 'tree' },
    'tt-bend-bench': fairPair('card', 'rubber'),
    'tt-shiny-rough-smooth': abc('shiny', 'rough', 'smooth'),
    'tt-glass-jar': {
      material: 'glass',
      origin: 'manufactured',
      source: 'factory',
    },
    'tt-absorb-test': { water: 10, height: 'same', time: 'same' },
    'tt-stiff-bendy-soft': abc('stiff', 'bendy', 'soft'),
    'tt-metal-key': {
      material: 'metal',
      origin: 'manufactured',
      source: 'factory',
    },
    'tt-describe-review': abc('soft', 'hard', 'stretchy'),
    'tt-origin-review': {
      material: 'wool',
      origin: 'natural',
      source: 'sheep',
    },
    'tt-test-review': fairPair('elastic', 'string'),
    'tt-bonus': abc('shiny', 'rough', 'soft'),
  },
  'raincoat-workshop': {
    'rw-tutorial': { material: 'plastic', property: 'waterproof', size: 30 },
    // A fair test changes the material and nothing else.
    'rw-guided': { material: 'cotton', amount: 10, size: 10 },
    'rw-fix-coat': { part1: 'plastic', part2: 'wool', qty: 30 },
    'rw-plank-test': { material: 'paper', amount: 2, size: 40 },
    'rw-window': { material: 'glass', property: 'transparent', size: 40 },
    'rw-bridge': { material: 'wood', property: 'strong', size: 90 },
    'rw-shelter-build': { part1: 'plastic', part2: 'wood', qty: 60 / 20 },
    'rw-final': { material: 'thick-cotton', amount: 20, winner: 'plastic' },
    'rw-purpose-review': {
      material: 'cotton',
      property: 'absorbent',
      size: 50,
    },
    'rw-test-review': { material: 'wool', amount: 10, size: 10 },
    'rw-improve-review': { part1: 'plastic', part2: 'wood', qty: 50 },
    'rw-bonus': { material: 'wool', property: 'warm', size: 30 },
  },
  'hedgerow-homes': {
    'hh-tutorial': { habitat: 'pond', provides: 'swim-eggs', qty: 6 / 2 },
    'hh-guided': { food: 'nuts-berries', shelter: 'hedge-nest', qty: 6 / 2 },
    'hh-under-log': { spot: 'under-log', condition: 'damp-dark', qty: 10 / 5 },
    'hh-crab-home': {
      habitat: 'seashore',
      provides: 'salty-pools',
      qty: 8 / 2,
    },
    'hh-frog-needs': {
      food: 'flies-slugs',
      shelter: 'pond-reeds',
      qty: 8 / 2,
    },
    'hh-bluebells': {
      habitat: 'woodland',
      provides: 'shady-soil',
      qty: 10 / 5,
    },
    'hh-ladybirds': {
      spot: 'sunny-leaves',
      condition: 'bright-warm',
      qty: 8 / 4,
    },
    'hh-final': { food: 'beetles-worms', shelter: 'leaf-pile', qty: 3 },
    'hh-home-review': {
      habitat: 'hedgerow',
      provides: 'branches-berries',
      qty: 4 / 2,
    },
    'hh-needs-review': {
      food: 'tiny-shellfish',
      shelter: 'rock-cracks',
      qty: 6 / 2,
    },
    'hh-micro-review': {
      spot: 'leaf-litter',
      condition: 'damp-dark',
      qty: 12 / 4,
    },
    'hh-bonus': { habitat: 'pond', provides: 'pondweed-eggs', qty: 8 / 2 },
  },
  'sprout-station': {
    'ss-tutorial': { water: 'damp', warmth: 'warm', third: 'open-lid' },
    'ss-guided': pots('bright', 20, 30, 'warm'),
    'ss-fair-water': { water: 30, light: 'bright', warmth: 'warm' },
    'ss-dark-seeds': { water: 'damp', warmth: 'warm', third: 'dark-cupboard' },
    'ss-leggy-beans': pots('bright', 30, 40, 'leaves-make'),
    'ss-seed-food': { water: 'damp', warmth: 'warm', third: 'seed-store' },
    'ss-measure': { height: 5, unit: 'cm', taller: 'a' },
    'ss-final': pots('bright', 30, 40, 2 * 6),
    'ss-germinate-review': { water: 'damp', warmth: 'warm', third: 'open-lid' },
    'ss-grow-review': pots('bright', 20, 30, 'warm'),
    'ss-measure-review': { water: 20, light: 'dark', warmth: 'warm' },
    'ss-bonus': steps('root', 'shoot', 'leaves'),
  },
  'season-wheel': {
    'sw-tutorial': { season: 'spring', month: 'march', sign: 'blossom-lambs' },
    'sw-guided': { sunPath: 'high', dayLength: 16, coat: 'brown-thin' },
    'sw-rainy-diary': {
      symbol: 'rainy',
      temperature: 10,
      third: 'waterproof-boots',
    },
    'sw-autumn': { season: 'autumn', month: 'september', sign: 'leaves-fall' },
    'sw-winter-days': { sunPath: 'low', dayLength: 8, coat: 'white-thick' },
    'sw-winter': { season: 'winter', month: 'december', sign: 'frost-bare' },
    'sw-snowy-spring': { symbol: 'snowy', temperature: 0, third: 'spring' },
    'sw-final': { sunPath: 'medium', dayLength: 12, coat: 'patchy' },
    'sw-seasons-review': { season: 'summer', month: 'june', sign: 'long-warm' },
    'sw-daylight-review': {
      sunPath: 'medium-low',
      dayLength: 10,
      coat: 'patchy-white',
    },
    'sw-record-review': {
      symbol: 'sunny',
      temperature: 25,
      third: 'hat-shorts',
    },
    'sw-bonus': { season: 'spring', month: 'april', sign: 'new-leaves' },
  },
  'hundreds-observatory': {
    'hundreds-observatory-l1': digits(342),
    'hundreds-observatory-l2': { bigger: 'right', ...digits(485) },
    'hundreds-observatory-l3': { position: 638 + 10, flag: 650 },
    'hundreds-observatory-l4': { hundreds: 4, tens: 6, ones: 472 - 460 },
    'hundreds-observatory-l5': { order: '295-529-592', ...digits(529) },
    'hundreds-observatory-l6': { position: 815 - 100, flag: 700 },
    'hundreds-observatory-l7': { bigger: 'left', ...digits(908) },
    'hundreds-observatory-l8': when(
      (s) => 100 * s.hundreds + 10 * s.tens + s.ones === 635,
    ),
    'hundreds-observatory-r1': when(
      (s) => 100 * s.hundreds + 10 * s.tens + s.ones === 384,
    ),
    'hundreds-observatory-r2': { bigger: 'right', ...digits(436) },
    'hundreds-observatory-r3': { position: 467, flag: 470 },
    'hundreds-observatory-bonus': { hundreds: 9, tens: 9, ones: 1000 - 990 },
  },
  'parcel-post-office': {
    'parcel-post-office-l1': add(342, 215),
    'parcel-post-office-l2': take(542, 318),
    'parcel-post-office-l3': add(468, 375),
    'parcel-post-office-l4': missingPart(715, 286),
    'parcel-post-office-l5': take(814, 356),
    'parcel-post-office-l6': missingPart(500, 237),
    'parcel-post-office-l7': take(902, 475),
    'parcel-post-office-l8': when(
      (s) => 120 * s.small + 200 * s.medium + 320 * s.large === 640,
    ),
    'parcel-post-office-r1': add(587, 264),
    'parcel-post-office-r2': take(731, 486),
    'parcel-post-office-r3': missingPart(802, 394),
    'parcel-post-office-bonus': take(1000, 468),
  },
  'honeycomb-works': {
    'hw-three-frames': product(3, 4),
    'hw-share-jars': product(4, 24 / 4),
    'hw-cake-three-times': product(3, 4),
    'hw-four-frames-eight': product(4, 8),
    'hw-grouping-cells': product(32 / 8, 8),
    'hw-missing-trays': product(48 / 8, 8),
    'hw-eight-jars': product(8, 48 / 8),
    // The task names the two ways to pack 24 cells.
    'hw-market-order': when(
      (s) => is(s, product(3, 8)) || is(s, product(4, 6)),
    ),
    'hw-facts-review': product(6, 3),
    'hw-division-review': product(3, 27 / 3),
    'hw-scaling-review': product(4, 7),
    'hw-bonus-feast': product(9, 8),
  },
  'expedition-supplies': {
    'es-share-bottles': { op: 'divide', result: 24 / 4, check: '24' },
    'es-missing-bottles': { op: 'subtract', missing: 84 - 36, check: '84' },
    'es-bars-two-steps': { op1: 'multiply', op2: 'subtract', final: 4 * 6 - 5 },
    'es-rope-length': { op: 'multiply', result: 8 * 7, check: '7' },
    'es-missing-eaten': { op: 'subtract', missing: 96 - 58, check: '96' },
    'es-tent-change': { op: 'subtract', result: 100 - 64, check: '100' },
    'es-missing-teams': { op: 'divide', missing: 72 / 9, check: '72' },
    'es-final-plan': when(
      (s) =>
        s.oatPacks >= 1 &&
        s.datePacks >= 1 &&
        4 * s.oatPacks + 6 * s.datePacks === 30 &&
        5 * s.oatPacks + 9 * s.datePacks <= 42 &&
        Number(s.spend) === 5 * s.oatPacks + 9 * s.datePacks,
    ),
    'es-choose-review': { op: 'add', result: 47 + 38, check: '47' },
    'es-missing-review': { op: 'divide', missing: 56 / 8, check: '56' },
    'es-two-step-review': { op1: 'divide', op2: 'add', final: 48 / 6 + 15 },
    'es-bonus-river': { op1: 'add', op2: 'divide', final: (45 + 27) / 8 },
  },
  'potion-measures': {
    'potion-measures-tenths': { tenths: 3, label: '3/10' },
    'potion-measures-half-quarters': { parts: 4, shaded: 4 / 2, label: '2/4' },
    'potion-measures-quarter-berries': {
      groups: 4,
      each: 20 / 4,
      taken: 20 / 4,
    },
    'potion-measures-past-half': {
      tenths: 7,
      verdict: 'bigger',
      label: '7/10',
    },
    'potion-measures-half-tenths': {
      parts: 10,
      shaded: 10 / 2,
      label: '5/10',
    },
    'potion-measures-three-quarters-petals': {
      groups: 4,
      each: 24 / 4,
      taken: 3 * (24 / 4),
    },
    'potion-measures-fifth-third': { parts: 5, shaded: 1, verdict: 'smaller' },
    // The total must be written in tenths, as the task asks.
    'potion-measures-full-bottle': when(
      (s) =>
        Math.abs(fraction(s.first) + fraction(s.second) - 1) < 1e-9 &&
        s.total === '10/10',
    ),
    'potion-measures-tenth-review': { tenths: 1, label: '1/10' },
    'potion-measures-quarters-tenths-review': {
      parts: 10,
      shaded: (10 * 2) / 4,
      label: '5/10',
    },
    'potion-measures-third-review': { groups: 3, each: 18 / 3, taken: 18 / 3 },
    'potion-measures-bonus': {
      groups: 10,
      each: 20 / 10,
      taken: 7 * (20 / 10),
    },
  },
  'festival-grounds': {
    'festival-grounds-first-pen': pen(24, 8),
    'festival-grounds-gates': clock(3, 25, 'pm'),
    'festival-grounds-bunting-ribbon': units(3, 50, 100),
    'festival-grounds-puppet-show': clock(2, 10 + 45, 'pm'),
    // Pushing the inner corner out leaves the fence as long as the rectangle's.
    'festival-grounds-l-stall': { width: 9, height: 6, perimeter: 2 * (9 + 6) },
    'festival-grounds-bake-sacks': units(2, 500, 1000),
    'festival-grounds-midday': clock(12, 40 + 35 - 60, 'pm'),
    'festival-grounds-two-pens': pen(24),
    'festival-grounds-herb-review': pen(22, 7),
    'festival-grounds-rehearsal-review': clock(9, 5, 'am'),
    'festival-grounds-badge-review': units(4, 5, 10),
    'festival-grounds-bonus': units(1, 750, 1000),
  },
  'angle-architects': {
    'angle-architects-l1': crane('north', 'clockwise', 1),
    'angle-architects-l2': {
      shape: 'regular-pentagon',
      sides: 5,
      vertices: 5,
      rightAngles: 0,
    },
    'angle-architects-l3': {
      railPair: 'parallel',
      rungJoin: 'perpendicular',
      gap: 'same',
      rightAngles: 2,
    },
    'angle-architects-l4': crane('east', 'anticlockwise', 1),
    'angle-architects-l5': PRISM,
    'angle-architects-l6': crane('south', 'anticlockwise', 3),
    'angle-architects-l7': {
      shape: 'parallelogram',
      symmetryLines: 0,
      fold: 'none',
    },
    'angle-architects-l8': when((s) => is(s, PRISM) || is(s, PYRAMID)),
    'angle-architects-r1': crane('west', 'clockwise', 2),
    'angle-architects-r2': PYRAMID,
    'angle-architects-r3': {
      shape: 'isosceles-triangle',
      symmetryLines: 1,
      fold: 'vertical',
    },
    'angle-architects-bonus': crane('north', 'clockwise', 3),
  },
  'library-data-desk': {
    'library-data-desk-l1': pictures(2, 12, 8),
    'library-data-desk-l2': { monday: 10, tuesday: 15, total: 10 + 15 },
    'library-data-desk-l3': {
      most: 'story',
      least: 'poems',
      difference: 30 - 10,
      total: 30 + 20 + 10,
    },
    'library-data-desk-l4': pictures(5, 25, 15),
    'library-data-desk-l5': {
      missing: 45 - 20 - 10,
      subtotal: 45 - 10,
      most: 'monday',
    },
    'library-data-desk-l6': {
      most: 'story',
      least: 'poems',
      difference: 10 * (4 - 3),
      total: 10 * (4 + 3 + 1),
    },
    'library-data-desk-l7': pictures(10, 40, 70, 30),
    'library-data-desk-l8': when(
      (s) =>
        s.monday + s.tuesday + s.wednesday === 60 &&
        s.monday === s.wednesday + 20 &&
        Math.min(s.monday, s.tuesday, s.wednesday) >= 10 &&
        s.monday > s.tuesday &&
        s.most === 'monday',
    ),
    'library-data-desk-r1': pictures(5, 20, 10),
    'library-data-desk-r2': {
      missing: 55 - 15 - 25,
      subtotal: 55 - 15,
      most: 'wednesday',
    },
    'library-data-desk-r3': {
      most: 'comics',
      least: 'poems',
      difference: 25 - 5,
      total: 25 + 15 + 5,
    },
    'library-data-desk-bonus': {
      most: 'monday',
      least: 'tuesday',
      difference: 60 - 30,
      total: 60 + 30 + 50,
    },
  },
};

for (const [id, levels] of Object.entries(KEYS))
  test(`${id} accepts exactly the answers in the independent key`, () => {
    const game = games[id as GameId];
    expect(
      allLevels(game)
        .map((level) => level.id)
        .sort(),
    ).toEqual(Object.keys(levels).sort());
    for (const level of allLevels(game)) {
      const key = levels[level.id];
      let accepted = 0;
      for (const setup of everySetup(game, level)) {
        const expected =
          typeof key === 'function'
            ? key(setup as Record<string, never>)
            : is(setup as Values, key);
        const { ok } = game.evaluate(level, setup);
        if (ok !== expected)
          throw new Error(
            `${level.id}: ${JSON.stringify(setup)} was ${ok ? 'accepted' : 'rejected'}`,
          );
        accepted += +ok;
      }
      // A key that matches nothing would agree with a game nobody can finish.
      expect(accepted).toBeGreaterThan(0);
    }
  });
