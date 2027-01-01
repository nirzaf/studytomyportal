import { mid } from './words';
import { levelsFor } from './level';
import {
  choice,
  no,
  range,
  yes,
  type Control,
  type GameDefinition,
  type Setup,
} from './types';

/** Fraction labels the learner can write on a bottle. */
export const LABELS: Readonly<Record<string, string>> = {
  '1/10': '1/10',
  '2/10': '2/10',
  '3/10': '3/10',
  '5/10': '5/10',
  '7/10': '7/10',
  '9/10': '9/10',
  '1/2': '1/2',
  '1/4': '1/4',
  '2/4': '2/4',
  '3/4': '3/4',
};

/** Ingredients for the mixing bottle, valued in twentieths of a bottle. */
export const INGREDIENTS: Readonly<Record<string, string>> = {
  '1/10': '1/10 moonwater',
  '2/10': '2/10 moonwater',
  '1/4': '1/4 berry juice',
  '3/10': '3/10 moonwater',
  '1/2': '1/2 berry juice',
  '2/4': '2/4 berry juice',
  '5/10': '5/10 moonwater',
  '7/10': '7/10 moonwater',
  '3/4': '3/4 berry juice',
  '9/10': '9/10 moonwater',
};

const TWENTIETHS: Readonly<Record<string, number>> = {
  '1/10': 2,
  '2/10': 4,
  '1/4': 5,
  '3/10': 6,
  '1/2': 10,
  '2/4': 10,
  '5/10': 10,
  '7/10': 14,
  '3/4': 15,
  '9/10': 18,
};

/** How much of a whole bottle an ingredient fills, in twentieths. */
export const ingredientTwentieths = (value: unknown): number =>
  TWENTIETHS[String(value)] ?? 0;

/** Which family of fractions an ingredient belongs to. */
export const ingredientFamily = (value: unknown): string => {
  const text = String(value);
  if (text.endsWith('/10')) return 'tenths';
  if (text.endsWith('/4')) return 'quarters';
  return 'halves';
};

/** The family mix of a two-ingredient bottle, e.g. "quarters and tenths". */
export function mixFamily(setup: Setup): string {
  const families = [
    ingredientFamily(setup.first),
    ingredientFamily(setup.second),
  ].sort();
  return families[0] === families[1]
    ? families[0]
    : `${families[0]} and ${families[1]}`;
}

const VERDICTS: Readonly<Record<string, string>> = {
  smaller: 'Smaller',
  bigger: 'Bigger',
  same: 'The same size',
};

/** The learner’s comparison, as it reads before the second fraction. */
export const comparedWith = (verdict: Setup[string]): string =>
  verdict === 'same'
    ? 'the same size as'
    : `${VERDICTS[String(verdict)]?.toLowerCase() ?? 'not compared'} than`;

const TOTALS: Readonly<Record<string, string>> = {
  '10/10': '10/10 — one whole bottle',
  '8/10': '8/10 of a bottle',
  '9/10': '9/10 of a bottle',
  '4/4': '4/4 — one whole bottle',
  '2/4': '2/4 of a bottle',
  '1/2': '1/2 of a bottle',
};

const tenths = levelsFor('tenths', 'pour');
const line = levelsFor('tenths', 'line');
const unit = levelsFor('tenths', 'unit');
const equivalent = levelsFor('equivalent', 'bar');
const amounts = levelsFor('amounts', 'amount');
const mix = levelsFor('equivalent', 'mix');

export const potionMeasures: GameDefinition = {
  id: 'potion-measures',
  title: 'Potion Measures',
  genre: 'Fraction mixing workshop',
  setting: 'Mina’s potion stall, lined with measuring bottles and berries.',
  role: 'Potion mixer’s helper',
  guide: {
    name: 'Mina',
    description:
      'a careful owl potion mixer who measures every drop in fractions',
  },
  intro: [
    'Hello, helper! I am Mina. Every potion at my stall is measured in fractions of a bottle.',
    'A bottle split into ten equal parts gives us tenths. Five tenths fill exactly half the bottle.',
    'Help me pour tenths, match halves and quarters, and share berries fairly for each recipe.',
  ],
  invitation: 'Open the potion stall',
  mission:
    'Mix Mina’s potions by pouring, matching and sharing exact fractions.',
  testLabel: 'Check the potion',
  skills: [
    {
      id: 'tenths',
      label: 'Tenths and unit fractions',
      objective:
        'Count in tenths, write tenths and unit fractions, and compare them on a number line.',
      mechanic:
        'Fill a bottle marked in tenths, place fractions on a number line and compare unit fractions.',
      evidence:
        'Pours the right number of tenths and orders fractions against a half.',
    },
    {
      id: 'equivalent',
      label: 'Equivalent fractions',
      objective: 'Show that 1/2, 2/4 and 5/10 are the same amount of a whole.',
      mechanic:
        'Split a bottle into halves, quarters or tenths and shade the same amount each way.',
      evidence:
        'Builds the same amount with different equal parts and names it.',
    },
    {
      id: 'amounts',
      label: 'Fractions of amounts',
      objective:
        'Find unit and non-unit fractions of amounts by sharing into equal groups.',
      mechanic:
        'Share berries into equal piles, count one part, then take the parts the recipe needs.',
      evidence:
        'Shares into the right number of equal piles and takes the right number of parts.',
    },
  ],
  levels: [
    tenths(
      {
        id: 'potion-measures-tenths',
        stage: 2,
        name: 'Three tenths of moonwater',
        story:
          'Mina says, “This bottle is split into ten equal parts. Each part is one tenth.”',
        task: 'Pour 3/10 of a bottle of moonwater, then write the fraction.',
        hints: [
          'Each band on the bottle is one tenth.',
          'Count three bands up from the bottom.',
          'Fill 3 tenths and write 3/10.',
        ],
        success: '“Three tenths,” hoots Mina. “Counted drop by drop.”',
        support:
          'Ten equal bands make the whole bottle. The top number counts the bands you fill.',
      },
      { tenths: 3, label: '3/10' },
      { tenths: 1, label: '1/10' },
      { tenths: 3, label: '3/10' },
    ),
    equivalent(
      {
        id: 'potion-measures-half-quarters',
        stage: 3,
        name: 'Half in quarters',
        story:
          '“This recipe card uses quarters,” says Mina. “Show me one half, but in quarters.”',
        task: 'Split the bottle into quarters, fill the same amount as 1/2, then write the fraction in quarters.',
        hints: [
          'Quarters means four equal parts.',
          'Half of four parts is two parts.',
          'Split into 4, fill 2 parts and write 2/4.',
        ],
        success: '“Two quarters is one half,” says Mina. “Same potion!”',
        support:
          'Picture a cake in four equal slices. Two slices make half the cake.',
      },
      { parts: 4, shaded: 2, label: '2/4' },
      { parts: 2, shaded: 1, label: '1/2' },
      { parts: 4, shaded: 2, label: '2/4' },
    ),
    amounts(
      {
        id: 'potion-measures-quarter-berries',
        stage: 4,
        name: 'Berries for four jugs',
        story:
          'Mina has 20 berries. One quarter of them go into the first jug.',
        task: 'Share the 20 berries into four equal piles. How many berries are in one pile, and how many does the jug take?',
        hints: [
          'A quarter means sharing into 4 equal piles.',
          'Deal the berries round and round the four piles.',
          'Four piles of 5 make 20, so the jug takes 5 berries.',
        ],
        success: '“Five berries,” says Mina. “One quarter of 20 is 5.”',
        support:
          'Finding a quarter of an amount is sharing it between four, not taking 4 away.',
      },
      { total: 20, groups: 4, each: 5, taken: 5 },
      { groups: 2, each: 10, taken: 10 },
      { groups: 4, each: 5, taken: 5 },
    ),
    line(
      {
        id: 'potion-measures-past-half',
        stage: 4,
        name: 'Past the half mark',
        story:
          'Mina pins the recipe on her number line. “Seven tenths — is that past half?”',
        task: 'Place 7/10 on the number line, say whether it is bigger or smaller than 1/2, then write the fraction.',
        hints: [
          'Half of the line is 5/10.',
          'Count seven tenths from zero. You pass the half mark.',
          'Place the marker at 7 tenths. 7/10 is bigger than 1/2.',
        ],
        success: '“Past half by two tenths,” says Mina. “Well spotted.”',
        support:
          'One half is the same as 5/10, so compare 7 tenths with 5 tenths.',
      },
      { tenths: 7, verdict: 'bigger', label: '7/10', compare: '1/2' },
      { tenths: 3, verdict: 'smaller', label: '3/10' },
      { tenths: 7, verdict: 'bigger', label: '7/10' },
    ),
    equivalent(
      {
        id: 'potion-measures-half-tenths',
        stage: 4,
        name: 'Half in tenths',
        story:
          '“Now the same half in tenths,” says Mina. “The bottle has ten equal bands.”',
        task: 'Split the bottle into tenths, fill the same amount as 1/2, then write the fraction in tenths.',
        hints: [
          'Tenths means ten equal parts.',
          'Half of ten parts is five parts.',
          'Split into 10, fill 5 parts and write 5/10.',
        ],
        success: '“Five tenths is one half,” hoots Mina. “Exactly level.”',
        support:
          'Count the bands: five filled and five empty means the bottle is half full.',
      },
      { parts: 10, shaded: 5, label: '5/10' },
      { parts: 2, shaded: 1, label: '1/2' },
      { parts: 10, shaded: 5, label: '5/10' },
    ),
    amounts(
      {
        id: 'potion-measures-three-quarters-petals',
        stage: 5,
        name: 'Three quarters of petals',
        story:
          'Mina picks 24 petals. Three quarters of them go into the sunset potion.',
        task: 'Share the 24 petals into four equal piles. How many petals are in one pile, and how many does the potion take?',
        hints: [
          'First find one quarter of 24.',
          'Four piles of 6 make 24, so one quarter is 6.',
          'Three quarters is three piles: 6 + 6 + 6 = 18 petals.',
        ],
        success: '“Eighteen petals,” says Mina. “Three quarters of 24.”',
        support:
          'Find one part first, then take as many parts as the top number says.',
      },
      { total: 24, groups: 4, each: 6, taken: 18 },
      { groups: 4, each: 6, taken: 6 },
      { groups: 4, each: 6, taken: 18 },
    ),
    unit(
      {
        id: 'potion-measures-fifth-third',
        stage: 6,
        name: 'One fifth, not one third',
        story:
          '“Careful,” says Mina. “This spoon holds one fifth. Is that bigger than one third?”',
        task: 'Split the bottle into fifths and fill one part. Say whether 1/5 is bigger or smaller than 1/3.',
        hints: [
          'Fifths means five equal parts, and you fill just one.',
          'More equal parts means each part is smaller.',
          'One part of five is 1/5, and it is smaller than 1/3.',
        ],
        success:
          '“Smaller!” says Mina. “A bigger bottom number means smaller parts.”',
        support:
          'Share one bottle between five friends, then between three. Each of the five gets less.',
      },
      { parts: 5, shaded: 1, verdict: 'smaller', compare: '1/3' },
      { parts: 3, shaded: 1, verdict: 'bigger' },
      { parts: 5, shaded: 1, verdict: 'smaller' },
    ),
    mix(
      {
        id: 'potion-measures-full-bottle',
        stage: 7,
        name: 'A bottle filled two ways',
        story:
          'For the fair, Mina needs one whole bottle. “Fill it exactly,” she says. “There is more than one way!”',
        task: 'Choose two ingredients that fill the bottle exactly, then write the total in tenths.',
        hints: [
          'The two ingredients together must make one whole bottle.',
          'One half is the same as 2/4 and the same as 5/10.',
          'Try 3/4 berry juice with 1/4 berry juice, or 7/10 with 3/10 moonwater.',
        ],
        success: '“A whole bottle, filled your way,” says Mina proudly.',
        support:
          'Think in tenths: 1/2 is 5/10 and 1/4 is half of a half. The parts must add to 10/10.',
      },
      { sum: 20, total: '10/10' },
      { first: '1/2', second: '1/4', total: '10/10' },
      { first: '3/4', second: '1/4', total: '10/10' },
    ),
  ],
  reviews: [
    tenths(
      {
        id: 'potion-measures-tenth-review',
        stage: 4,
        name: 'One tenth of starlight',
        story: '“Just a splash,” says Mina. “One tenth of starlight, please.”',
        task: 'Pour 1/10 of a bottle of starlight, then write the fraction.',
        hints: [
          'One tenth is one of ten equal parts.',
          'Fill only the bottom band.',
          'Fill 1 tenth and write 1/10.',
        ],
        success: '“One tenth,” whispers Mina. “Just a splash.”',
        support: 'A unit fraction has 1 on top: one part out of ten.',
      },
      { tenths: 1, label: '1/10' },
      { tenths: 5, label: '5/10' },
      { tenths: 1, label: '1/10' },
    ),
    equivalent(
      {
        id: 'potion-measures-quarters-tenths-review',
        stage: 4,
        name: 'Two quarters in tenths',
        story:
          'A customer asks for 2/4 of a bottle. Mina’s bottle is marked in tenths.',
        task: 'Split the bottle into tenths, fill the same amount as 2/4, then write the fraction in tenths.',
        hints: [
          'Two quarters is the same amount as one half.',
          'One half of ten tenths is five tenths.',
          'Split into 10, fill 5 parts and write 5/10.',
        ],
        success: '“2/4 is 5/10,” says Mina. “Same amount, new name.”',
        support: 'First turn 2/4 into a half, then turn the half into tenths.',
      },
      { parts: 10, shaded: 5, label: '5/10' },
      { parts: 4, shaded: 2, label: '2/4' },
      { parts: 10, shaded: 5, label: '5/10' },
    ),
    amounts(
      {
        id: 'potion-measures-third-review',
        stage: 4,
        name: 'A third of the plums',
        story: 'Mina has 18 plums. One third of them go into the plum potion.',
        task: 'Share the 18 plums into three equal piles. How many plums are in one pile, and how many does the potion take?',
        hints: [
          'A third means sharing into 3 equal piles.',
          'Three piles of 6 make 18.',
          'One pile is 6 plums, so the potion takes 6.',
        ],
        success: '“Six plums,” says Mina. “One third of 18 is 6.”',
        support:
          'Deal the plums one at a time into three piles, then count one pile.',
      },
      { total: 18, groups: 3, each: 6, taken: 6 },
      { groups: 2, each: 9, taken: 9 },
      { groups: 3, each: 6, taken: 6 },
    ),
  ],
  bonus: amounts(
    {
      id: 'potion-measures-bonus',
      stage: 8,
      name: 'Seven tenths of the seeds',
      story:
        'Mina counts 20 seeds. Seven tenths of them must be planted tonight.',
      task: 'Share the 20 seeds into ten equal piles. How many seeds are in one pile, and how many are planted?',
      hints: [
        'Tenths of an amount means sharing into 10 equal piles.',
        'Ten piles of 2 make 20, so one tenth is 2 seeds.',
        'Seven tenths is seven piles: 7 × 2 = 14 seeds.',
      ],
      success: '“Fourteen seeds planted,” says Mina. “Seven tenths of 20.”',
      support: 'Find one tenth first, then count seven of those parts.',
    },
    { total: 20, groups: 10, each: 2, taken: 14 },
    { groups: 2, each: 10, taken: 10 },
    { groups: 10, each: 2, taken: 14 },
  ),
  design: {
    id: 'potion-measures-design',
    stage: 7,
    skill: 'equivalent',
    mode: 'design',
    name: 'Your own full bottle',
    story:
      '“Invent your own recipe,” says Mina. “Fill the bottle with two different amounts.”',
    task: 'Choose two ingredients of different sizes that fill the bottle exactly, then write the total in tenths.',
    goal: { sum: 20, total: '10/10' },
    start: { first: '1/2', second: '2/4', total: '10/10' },
    solution: { first: '7/10', second: '3/10', total: '10/10' },
    hints: [
      'The two ingredients must add up to one whole bottle.',
      'The two amounts must be different sizes, so two halves will not do.',
      'Try 7/10 moonwater with 3/10 moonwater.',
    ],
    success: '“Your own recipe, exactly one bottle,” says Mina. “Lovely!”',
    support: 'Pairs that make a whole include 3/4 with 1/4 and 9/10 with 1/10.',
  },
  designMisconceptions: {
    'design-short':
      '“The bottle is not full yet,” says Mina. “Your two ingredients add up to less than one whole bottle.”',
    'design-over':
      '“Too much!” cries Mina. “Your two ingredients would spill over one whole bottle.”',
    'design-same':
      '“Those two amounts are the same size,” says Mina. “For your own recipe, choose two different amounts.”',
    'design-label':
      '“The bottle is full,” says Mina. “Now write the total in tenths: ten tenths make one whole.”',
  },
  misconceptions: {
    'too-little':
      '“Not enough yet,” says Mina. “Count the tenths bands and pour a little more.”',
    'too-much':
      '“Too much!” says Mina. “Pour some back so the level matches the recipe.”',
    'label-count':
      '“Check the label,” says Mina. “The bottom number counts all the equal parts, and the top number counts the filled parts.”',
    'same-amount':
      '“That is the right amount,” says Mina, “but the recipe asks for it in different parts. Split the bottle the way the card says.”',
    'wrong-parts':
      '“Count the equal parts,” says Mina. “The bottom number tells you how many parts to split the bottle into.”',
    'shade-count':
      '“Count the filled parts,” says Mina. “The top number tells you how many parts to fill.”',
    'unit-parts':
      '“That splits the bottle into the wrong number of parts,” says Mina. “The bottom number says how many equal parts to make.”',
    'unit-one':
      '“A unit fraction is just one part,” says Mina. “Fill only one of the equal parts.”',
    'unit-compare':
      '“Careful!” says Mina. “A bigger bottom number means more parts, so each part is smaller, not bigger.”',
    'share-groups':
      '“How many equal piles do we need?” asks Mina. “The bottom number tells you how many piles to share into.”',
    'share-each':
      '“The piles must use everything and be equal,” says Mina. “Deal them out one at a time and count one pile.”',
    'one-part-only':
      '“That is just one part,” says Mina. “The top number tells you how many parts to take.”',
    'taken-count':
      '“Count the parts you take,” says Mina. “Take the number of piles the top number says, no more and no less.”',
    'line-place':
      '“Count along the line in tenths from zero,” says Mina. “Each step is one tenth.”',
    'compare-half':
      '“Compare with the half mark,” says Mina. “One half is 5/10, so count whether your fraction is past five tenths.”',
    'bottle-short':
      '“The bottle is not full yet,” says Mina. “Your two ingredients add up to less than one whole bottle.”',
    'bottle-over':
      '“Too much!” cries Mina. “Your two ingredients would spill over one whole bottle.”',
    'total-label':
      '“The bottle is full,” says Mina. “Now write the total in tenths, as the recipe asks.”',
  },
  badges: {
    finish: 'Potion Mixer',
    bounceBack: 'Careful Measurer',
    secure: 'Fraction Brewer',
  },
  collectible: 'glowing bottle',
  recap: [
    'Tenths are ten equal parts. Five tenths fill half a bottle, and 7/10 is past the half mark.',
    '1/2, 2/4 and 5/10 are the same amount with different names.',
    'To find a fraction of an amount, share into equal piles, count one part, then take the parts you need.',
  ],
  sceneNotes:
    'A measuring bottle is split into equal bands and filled to the chosen fraction. Berries are shared into equal piles, and fractions sit on a number line from 0 to 1.',
  controls: (level) => {
    const all: Record<string, Control> = {
      tenths: range(
        'tenths',
        level.mode === 'line' ? 'Marker on the number line' : 'Tenths to pour',
        0,
        10,
        1,
        'tenths',
      ),
      parts: range('parts', 'Equal parts in the bottle', 2, 10),
      shaded:
        level.mode === 'unit'
          ? range('shaded', 'Parts to fill', 0, 5)
          : range('shaded', 'Parts to fill', 0, 10),
      label: choice('label', 'Write the fraction', LABELS),
      verdict: choice(
        'verdict',
        `Compared with ${level.goal.compare ?? '1/2'}, it is`,
        VERDICTS,
      ),
      groups: range('groups', 'Equal piles to share into', 2, 10),
      each: range('each', 'In one pile', 0, 10),
      taken: range('taken', 'Taken for the potion', 0, 30),
      first: choice('first', 'First ingredient', INGREDIENTS),
      second: choice('second', 'Second ingredient', INGREDIENTS),
      total: choice('total', 'Write the total', TOTALS),
    };
    return Object.keys(level.start).map((key) => all[key]);
  },
  evaluate: (level, setup) => {
    const goal = level.goal;
    if (level.mode === 'design') {
      const sum =
        ingredientTwentieths(setup.first) + ingredientTwentieths(setup.second);
      if (sum < Number(goal.sum)) return no('design-short');
      if (sum > Number(goal.sum)) return no('design-over');
      if (
        ingredientTwentieths(setup.first) === ingredientTwentieths(setup.second)
      )
        return no('design-same');
      if (setup.total !== goal.total) return no('design-label');
      return yes;
    }
    if (level.mode === 'pour') {
      if (Number(setup.tenths) < Number(goal.tenths)) return no('too-little');
      if (Number(setup.tenths) > Number(goal.tenths)) return no('too-much');
      if (setup.label !== goal.label) return no('label-count');
      return yes;
    }
    if (level.mode === 'line') {
      if (setup.tenths !== goal.tenths) return no('line-place');
      if (setup.verdict !== goal.verdict) return no('compare-half');
      if (setup.label !== goal.label) return no('label-count');
      return yes;
    }
    if (level.mode === 'unit') {
      if (setup.parts !== goal.parts) return no('unit-parts');
      if (setup.shaded !== goal.shaded) return no('unit-one');
      if (setup.verdict !== goal.verdict) return no('unit-compare');
      return yes;
    }
    if (level.mode === 'bar') {
      if (setup.parts !== goal.parts) {
        const sameAmount =
          Number(setup.shaded) * Number(goal.parts) ===
          Number(goal.shaded) * Number(setup.parts);
        return no(sameAmount ? 'same-amount' : 'wrong-parts');
      }
      if (setup.shaded !== goal.shaded) return no('shade-count');
      if (setup.label !== goal.label) return no('label-count');
      return yes;
    }
    if (level.mode === 'mix') {
      const sum =
        ingredientTwentieths(setup.first) + ingredientTwentieths(setup.second);
      if (sum < Number(goal.sum)) return no('bottle-short');
      if (sum > Number(goal.sum)) return no('bottle-over');
      if (setup.total !== goal.total) return no('total-label');
      return yes;
    }
    // amount
    if (setup.groups !== goal.groups) return no('share-groups');
    if (setup.each !== goal.each) return no('share-each');
    if (setup.taken !== goal.taken)
      return no(
        Number(setup.taken) === Number(setup.each) &&
          Number(goal.taken) > Number(goal.each)
          ? 'one-part-only'
          : 'taken-count',
      );
    return yes;
  },
  describe: (level, setup) => {
    if (level.mode === 'pour')
      return `The bottle is marked in tenths and filled to ${setup.tenths} ${Number(setup.tenths) === 1 ? 'tenth' : 'tenths'}. You have written the fraction ${LABELS[String(setup.label)] ?? 'not written'}.`;
    if (level.mode === 'line')
      return `A number line runs from 0 to 1 in tenths. Your marker sits at ${setup.tenths} ${Number(setup.tenths) === 1 ? 'tenth' : 'tenths'}, which you say is ${comparedWith(setup.verdict)} ${level.goal.compare ?? '1/2'}. You have written ${LABELS[String(setup.label)] ?? 'no fraction'}.`;
    if (level.mode === 'unit')
      return `One bottle is split into ${setup.parts} equal parts with ${setup.shaded} filled. Beside it, a bottle split into thirds has one part filled. You say your fraction is ${comparedWith(setup.verdict)} 1/3.`;
    if (level.mode === 'bar')
      return `The bottle is split into ${setup.parts} equal parts. ${setup.shaded} ${Number(setup.shaded) === 1 ? 'is' : 'are'} filled. You have written the fraction ${LABELS[String(setup.label)] ?? 'not written'}.`;
    if (level.mode === 'mix' || level.mode === 'design')
      return `The bottle holds ${mid(INGREDIENTS[String(setup.first)] ?? 'an ingredient')} and ${mid(INGREDIENTS[String(setup.second)] ?? 'another ingredient')}. You have written the total as ${TOTALS[String(setup.total)] ?? 'not written'}.`;
    return `There are ${level.goal.total} to share. You have made ${setup.groups} equal piles with ${setup.each} in one pile, and you take ${setup.taken} for the potion.`;
  },
  successLine: (level, setup) =>
    level.mode === 'mix'
      ? `“A whole bottle of ${mixFamily(setup)},” says Mina proudly. “Filled exactly your way.”`
      : level.success,
  compareEndings: {
    buttonLabel: 'Fill it another way',
    prompt:
      'Predict first: which other family of fractions could fill the same bottle? Then fill it exactly using a different family from your first bottle.',
    reflection:
      'Why can halves, quarters and tenths all fill exactly the same bottle?',
    sameEnding:
      'That bottle uses the same family of fractions as your first one. Predict a different family, then try again.',
    isDifferent: (first, second) => mixFamily(first) !== mixFamily(second),
    initialSetup: (_first, level) => ({ ...level.start }),
    describeEnding: (_level, setup) =>
      `Filled with ${mixFamily(setup)}: ${setup.first} and ${setup.second}`,
  },
};
