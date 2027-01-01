import { levelsFor } from './level';
import {
  choice,
  no,
  range,
  yes,
  type Control,
  type GameDefinition,
} from './types';

export const NAMES: Readonly<Record<string, string>> = {
  half: 'One half (1/2)',
  quarter: 'One quarter (1/4)',
  third: 'One third (1/3)',
  none: 'Not a fraction name yet',
};
export const LABELS: Readonly<Record<string, string>> = {
  '1/2': '1/2',
  '1/4': '1/4',
  '1/3': '1/3',
  '2/4': '2/4',
  '3/4': '3/4',
};
const SIZES: Readonly<Record<string, string>> = {
  even: 'All the same size',
  uneven: 'One big, the rest small',
};

/** How many equal parts a fraction name or label talks about. */
const partsIn = (value: unknown): number =>
  ({ half: 2, quarter: 4, third: 3, none: 0 })[String(value)] ??
  Number(String(value).split('/')[1] ?? 0);

const equal = levelsFor('equal', 'equal');
const shape = levelsFor('shape', 'shape');
const amount = levelsFor('amount', 'amount');

export const quiltQuarters: GameDefinition = {
  id: 'quilt-quarters',
  title: 'The Quilt Quarters',
  genre: 'Patchwork fraction workshop',
  setting: 'Rosa’s sewing table, covered in fabric patches and buttons.',
  role: 'Patchwork helper',
  guide: {
    name: 'Rosa',
    description: 'a kind tailor bird who sews quilts for the whole street',
  },
  intro: [
    'Hello, little stitcher! I am Rosa. I sew quilts for everyone on our street.',
    'A quilt must be shared fairly. Every patch in a fraction must be the same size.',
    'Help me cut halves, quarters and thirds, colour patches and share buttons into equal piles.',
  ],
  mission: 'Finish fair, equal quilts for Rosa’s neighbours.',
  testLabel: 'Check the quilt',
  skills: [
    {
      id: 'equal',
      label: 'Spot equal parts',
      objective:
        'Tell equal from unequal parts and name a half, a quarter and a third of a shape.',
      mechanic: 'Cut a quilt into pieces, make them equal and name one piece.',
      evidence: 'Makes equal pieces and gives one piece its fraction name.',
    },
    {
      id: 'shape',
      label: 'Colour a fraction of a shape',
      objective: 'Find and write 1/2, 1/4, 1/3, 2/4 and 3/4 of a shape.',
      mechanic: 'Split a quilt into equal patches and colour the right number.',
      evidence:
        'Colours the right number of equal patches and writes the fraction.',
    },
    {
      id: 'amount',
      label: 'Share an amount fairly',
      objective:
        'Find a half and a quarter of small amounts by sharing into equal piles.',
      mechanic: 'Share buttons into equal piles and count one pile.',
      evidence: 'Shares into 2 or 4 equal piles and counts one pile correctly.',
    },
  ],
  levels: [
    equal(
      {
        id: 'y2fr-halves',
        stage: 2,
        name: 'Two fair patches',
        story:
          'Rosa says, “This baby quilt is for twins. Each twin must get the same amount.”',
        task: 'Cut the quilt into halves. Make the pieces equal and name one piece.',
        hints: [
          'Halves means two pieces.',
          'The two pieces must be exactly the same size.',
          'Cut into 2 equal pieces. One piece is one half.',
        ],
        success:
          'Rosa claps her wings. “Two equal pieces. Each one is a half!”',
        support:
          'Fold a piece of paper so the edges meet. The fold makes two halves.',
      },
      { ask: 'half' },
      { pieces: 3, sizes: 'uneven', name: 'quarter' },
      { pieces: 2, sizes: 'even', name: 'half' },
    ),
    shape(
      {
        id: 'y2fr-quarter-colour',
        stage: 3,
        name: 'One red quarter',
        story:
          'Rosa has red fabric for just one quarter of this cushion quilt.',
        task: 'Split the quilt into quarters, colour one quarter red, then write the fraction.',
        hints: [
          'Quarters means the whole is split into four equal patches.',
          'Colour only one of the four patches.',
          'One patch out of four equal patches is written 1/4.',
        ],
        success:
          '“Lovely,” says Rosa. “One quarter is red, and three quarters are plain.”',
        support:
          'Think of a square cake cut into four equal slices. One slice is a quarter.',
      },
      { ask: '1/4' },
      { parts: 2, shaded: 2, label: '1/2' },
      { parts: 4, shaded: 1, label: '1/4' },
    ),
    amount(
      {
        id: 'y2fr-half-buttons',
        stage: 4,
        name: 'Buttons for two coats',
        story:
          'Rosa has 12 buttons. Two coats must share them fairly, so each coat gets half.',
        task: 'Share the 12 buttons into equal piles for the two coats. How many buttons are in one pile?',
        hints: [
          'Half means sharing into 2 equal piles.',
          'Deal the buttons out: one for you, one for me, again and again.',
          'Two piles of 6 make 12. Half of 12 is 6.',
        ],
        success: '“Six buttons each,” chirps Rosa. “Half of 12 is 6.”',
        support:
          'Finding half of an amount is sharing it between two. Deal the buttons one at a time.',
      },
      { total: 12, ask: 'half' },
      { groups: 4, each: 3 },
      { groups: 2, each: 6 },
    ),
    equal(
      {
        id: 'y2fr-thirds',
        stage: 4,
        name: 'Three kittens, one blanket',
        story:
          'Three kittens sleep on one blanket. Rosa wants each kitten to have a third.',
        task: 'Cut the blanket into thirds. Make the pieces equal and name one piece.',
        hints: [
          'Thirds means three pieces.',
          'All three pieces must be the same size.',
          'Cut into 3 equal pieces. One piece is one third.',
        ],
        success:
          '“Purrfect,” says Rosa. “Three equal pieces, and each is a third.”',
        support:
          'A third is one of three equal parts, like sharing a bar between three friends.',
      },
      { ask: 'third' },
      { pieces: 2, sizes: 'uneven', name: 'half' },
      { pieces: 3, sizes: 'even', name: 'third' },
    ),
    shape(
      {
        id: 'y2fr-two-quarters',
        stage: 4,
        name: 'Two quarters of blue',
        story:
          'Rosa wants two quarters of this quilt to be blue, like the sky.',
        task: 'Split the quilt into quarters, colour two quarters blue, then write the fraction in quarters.',
        hints: [
          'First split the whole quilt into four equal patches.',
          'Now colour two of those patches.',
          'Two patches out of four equal patches is written 2/4.',
        ],
        success:
          '“Two quarters!” says Rosa. “Look — that is the same amount as one half.”',
        support:
          'Count the coloured patches first. Then count all the equal patches.',
      },
      { cloth: 'blue', ask: '2/4' },
      { parts: 2, shaded: 1, label: '1/2' },
      { parts: 4, shaded: 2, label: '2/4' },
    ),
    equal(
      {
        id: 'y2fr-fair-quarters',
        stage: 5,
        name: 'The lopsided quilt',
        story:
          'Oh dear! Rosa cut four pieces, but one piece is much bigger. “Are these quarters?” she asks.',
        task: 'Fix the quilt so it really shows quarters, and name one piece.',
        hints: [
          'Four pieces are not always quarters.',
          'Quarters must all be the same size.',
          'Keep 4 pieces, make them equal, and name one piece a quarter.',
        ],
        success:
          '“Now they are quarters,” says Rosa. “Equal pieces every time!”',
        support:
          'If one piece is bigger, the sharing is not fair, so the pieces have no fraction name.',
      },
      { ask: 'quarter' },
      { pieces: 4, sizes: 'uneven', name: 'quarter' },
      { pieces: 4, sizes: 'even', name: 'quarter' },
    ),
    amount(
      {
        id: 'y2fr-quarter-buttons',
        stage: 6,
        name: 'Four pockets to fill',
        story:
          'Rosa has 20 shiny buttons for four pockets. Each pocket gets one quarter.',
        task: 'Share the 20 buttons into four equal piles. How many buttons are in one pile?',
        hints: [
          'A quarter means sharing into 4 equal piles.',
          'Deal the buttons round and round the four piles.',
          'Four piles of 5 make 20. One quarter of 20 is 5.',
        ],
        success: '“Five in every pocket,” says Rosa. “A quarter of 20 is 5.”',
        support:
          'You can halve, then halve again. Half of 20 is 10, and half of 10 is 5.',
      },
      { total: 20, ask: 'quarter' },
      { groups: 2, each: 10 },
      { groups: 4, each: 5 },
    ),
    shape(
      {
        id: 'y2fr-third-ribbon',
        stage: 7,
        name: 'A third for the fair',
        story:
          'For the fair, Rosa needs one third of this quilt in gold. “Careful,” she says. “A quarter would be smaller.”',
        task: 'Split the quilt into thirds, colour one third gold, then write the fraction.',
        hints: [
          'Thirds means three equal patches, not four.',
          'Colour just one of the three patches.',
          'One patch out of three equal patches is written 1/3.',
        ],
        success:
          '“One third in gold!” says Rosa. “You did not let the bigger bottom number trick you.”',
        support:
          'The more equal pieces you cut, the smaller each piece gets. A third is bigger than a quarter.',
      },
      { cloth: 'gold', ask: '1/3' },
      { parts: 4, shaded: 1, label: '1/4' },
      { parts: 3, shaded: 1, label: '1/3' },
    ),
  ],
  reviews: [
    equal(
      {
        id: 'y2fr-equal-review',
        stage: 4,
        name: 'Ribbon for two plaits',
        story: 'Rosa has one ribbon for two plaits. Each plait needs a half.',
        task: 'Cut the ribbon quilt into halves. Make the pieces equal and name one piece.',
        hints: [
          'Halves means two pieces.',
          'Make both pieces the same size.',
          'Two equal pieces, and one piece is one half.',
        ],
        success: '“Two equal halves,” says Rosa. “One for each plait.”',
        support: 'Fold the ribbon in the middle. The two sides match exactly.',
      },
      { ask: 'half' },
      { pieces: 4, sizes: 'even', name: 'quarter' },
      { pieces: 2, sizes: 'even', name: 'half' },
    ),
    shape(
      {
        id: 'y2fr-shape-review',
        stage: 4,
        name: 'Three quarters of stars',
        story: 'Rosa wants star fabric on three quarters of this night quilt.',
        task: 'Split the quilt into quarters, colour three quarters, then write the fraction.',
        hints: [
          'Split the whole into four equal patches first.',
          'Colour three of the four patches.',
          'Three patches out of four is written 3/4.',
        ],
        success: '“Three quarters of stars,” sighs Rosa. “Time for bed.”',
        support: 'Only one quarter stays plain. Colour all the rest.',
      },
      { ask: '3/4' },
      { parts: 4, shaded: 1, label: '1/4' },
      { parts: 4, shaded: 3, label: '3/4' },
    ),
    amount(
      {
        id: 'y2fr-amount-review',
        stage: 4,
        name: 'Eight buttons, four hats',
        story: 'Rosa has 8 buttons for four hats. Each hat gets one quarter.',
        task: 'Share the 8 buttons into four equal piles. How many buttons are in one pile?',
        hints: [
          'A quarter means sharing into 4 equal piles.',
          'Do not take 4 away from 8. Share the buttons out instead.',
          'Four piles of 2 make 8. One quarter of 8 is 2.',
        ],
        success:
          '“Two buttons on every hat,” says Rosa. “A quarter of 8 is 2.”',
        support:
          'Deal one button to each hat, then deal again. Count one hat’s buttons.',
      },
      { total: 8, ask: 'quarter' },
      { groups: 2, each: 4 },
      { groups: 4, each: 2 },
    ),
  ],
  bonus: amount(
    {
      id: 'y2fr-bonus',
      stage: 8,
      name: 'The button tin puzzle',
      story:
        'Rosa tips out 12 buttons. One quarter go on a cardigan. The rest stay in the tin.',
      task: 'Share the 12 buttons into four equal piles. Say how many are in one pile and how many stay in the tin.',
      hints: [
        'A quarter means sharing into 4 equal piles.',
        'Four piles of 3 make 12.',
        'One pile is used, so three piles stay in the tin: 3 + 3 + 3.',
      ],
      success:
        '“Three on the cardigan and nine in the tin,” says Rosa. “You are a fraction star!”',
      support:
        'Find one quarter first. Then count the three piles that are left.',
    },
    { total: 12, ask: 'quarter' },
    { groups: 2, each: 6, left: 6 },
    { groups: 4, each: 3, left: 9 },
  ),
  misconceptions: {
    'wrong-pieces':
      'Rosa shakes her head. “Count the pieces again. Halves need 2, thirds need 3 and quarters need 4 equal pieces.”',
    'unequal-pieces':
      '“Those pieces are not the same size,” says Rosa. “Fraction pieces must be equal, or the sharing is not fair.”',
    'bigger-bottom':
      '“Careful!” says Rosa. “A bigger bottom number means more pieces, so each piece is smaller — not bigger.”',
    'wrong-name':
      '“That is not the name of this piece,” says Rosa. “Count the equal pieces to find its name.”',
    'shade-count':
      '“Count the coloured patches,” says Rosa. “The top number tells us how many patches to colour.”',
    'wrong-label':
      '“Look at the quilt again,” says Rosa. “The bottom number counts all the equal patches, and the top number counts the coloured ones.”',
    'share-groups':
      '“How many piles do we need?” asks Rosa. “Half means 2 piles and a quarter means 4 piles.”',
    'subtract-not-share':
      '“Do not take away,” says Rosa gently. “Finding a half or a quarter means sharing into equal piles: 2 piles for a half, 4 piles for a quarter.”',
    'share-each':
      '“The piles must use every button and be equal,” says Rosa. “Deal them out one at a time and count one pile.”',
    'left-count':
      '“Count the piles left in the tin,” says Rosa. “Three of the four piles stay behind.”',
  },
  badges: {
    finish: 'Quilt Finisher',
    bounceBack: 'Unpick-and-Try-Again Star',
    secure: 'Fair Sharing Expert',
  },
  collectible: 'golden button',
  recap: [
    'Fraction pieces must be equal. Halves are 2 equal parts, thirds are 3 and quarters are 4.',
    'The bottom number counts all the equal parts. The top number counts the parts we colour.',
    'Half of an amount is sharing by 2. A quarter of an amount is sharing by 4.',
  ],
  sceneNotes:
    'A patchwork quilt is cut into the chosen number of pieces, equal or lopsided, with the chosen patches coloured. Buttons are dealt into the chosen piles.',
  controls: (level) => {
    const all: Record<string, Control> = {
      pieces: range('pieces', 'Pieces to cut', 2, 5),
      sizes: choice('sizes', 'Piece sizes', SIZES),
      name: choice('name', 'Name of one piece', NAMES),
      parts: range('parts', 'Equal patches in the whole quilt', 2, 6),
      shaded: range('shaded', 'Patches to colour', 0, 6),
      label: choice('label', 'Write the fraction', LABELS),
      groups: range('groups', 'Equal piles to share into', 2, 5),
      each: range('each', 'Buttons in one pile', 0, 12),
      left: range('left', 'Buttons left in the tin', 0, 12),
    };
    return Object.keys(level.start).map((key) => all[key]);
  },
  evaluate: (level, setup) => {
    const want = level.solution;
    if (level.mode === 'equal') {
      if (setup.pieces !== want.pieces) return no('wrong-pieces');
      if (setup.sizes !== want.sizes) return no('unequal-pieces');
      if (setup.name !== want.name)
        return no(
          partsIn(setup.name) > partsIn(want.name)
            ? 'bigger-bottom'
            : 'wrong-name',
        );
      return yes;
    }
    if (level.mode === 'shape') {
      if (setup.parts !== want.parts) return no('wrong-pieces');
      if (setup.shaded !== want.shaded) return no('shade-count');
      if (setup.label !== want.label)
        return no(
          partsIn(setup.label) > partsIn(want.label)
            ? 'bigger-bottom'
            : 'wrong-label',
        );
      return yes;
    }
    if (setup.groups !== want.groups) return no('share-groups');
    if (setup.each !== want.each)
      return no(
        Number(setup.each) === Number(level.goal.total) - Number(setup.groups)
          ? 'subtract-not-share'
          : 'share-each',
      );
    if ('left' in want && setup.left !== want.left) return no('left-count');
    return yes;
  },
  describe: (level, setup) => {
    if (level.mode === 'equal')
      return `The quilt is cut into ${setup.pieces} pieces. The pieces are ${setup.sizes === 'even' ? 'all the same size' : 'not the same size'}. You have named one piece: ${NAMES[String(setup.name)] ?? 'not named'}.`;
    if (level.mode === 'shape') {
      // The quilt cannot have more coloured patches than it has patches.
      const shaded = Math.min(Number(setup.shaded), Number(setup.parts));
      return `The quilt is split into ${setup.parts} equal patches. ${shaded} of them ${shaded === 1 ? 'is' : 'are'} coloured. You have written the fraction ${LABELS[String(setup.label)] ?? 'not written'}.`;
    }
    const left =
      'left' in setup ? ` You say ${setup.left} buttons stay in the tin.` : '';
    return `There are ${level.goal.total} buttons to share. You have made ${setup.groups} piles with ${setup.each} buttons in one pile.${left}`;
  },
};
