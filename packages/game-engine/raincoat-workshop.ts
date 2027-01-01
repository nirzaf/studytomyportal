import { levelsFor, pickOptions } from './level';
import {
  choice,
  no,
  range,
  yes,
  type GameDefinition,
  type Level,
  type Setup,
} from './types';

export interface MaterialInfo {
  label: string;
  colour: string;
  /** Short trait words shown on the swatches. */
  traits: string;
  absorbent: boolean;
  waterproof: boolean;
}

export const MATERIALS: Readonly<Record<string, MaterialInfo>> = {
  plastic: {
    label: 'Thin plastic',
    colour: '#f2b01e',
    traits: 'waterproof, bendy',
    absorbent: false,
    waterproof: true,
  },
  cotton: {
    label: 'Cotton cloth',
    colour: '#a8c8e8',
    traits: 'absorbent, soft',
    absorbent: true,
    waterproof: false,
  },
  'thick-cotton': {
    label: 'Thick cotton',
    colour: '#7fa8d0',
    traits: 'absorbent, thick',
    absorbent: true,
    waterproof: false,
  },
  paper: {
    label: 'Paper',
    colour: '#f4ecd8',
    traits: 'absorbent, tears when wet',
    absorbent: true,
    waterproof: false,
  },
  wool: {
    label: 'Wool',
    colour: '#c96f4a',
    traits: 'warm, absorbent',
    absorbent: true,
    waterproof: false,
  },
  glass: {
    label: 'Glass',
    colour: '#cfe8ef',
    traits: 'transparent, hard',
    absorbent: false,
    waterproof: true,
  },
  wood: {
    label: 'Wood',
    colour: '#b07a45',
    traits: 'strong, hard',
    absorbent: false,
    waterproof: false,
  },
  metal: {
    label: 'Metal',
    colour: '#9aa5ad',
    traits: 'strong, very heavy',
    absorbent: false,
    waterproof: true,
  },
  sponge: {
    label: 'Sponge',
    colour: '#f6d860',
    traits: 'very absorbent, squashy',
    absorbent: true,
    waterproof: false,
  },
  rubber: {
    label: 'Rubber',
    colour: '#4a7a5c',
    traits: 'waterproof, bendy',
    absorbent: false,
    waterproof: true,
  },
  none: {
    label: 'No lining',
    colour: '#e3e3e3',
    traits: 'nothing there',
    absorbent: false,
    waterproof: false,
  },
};

export const PROPERTIES: Readonly<Record<string, string>> = {
  waterproof: 'Waterproof — water cannot soak through',
  absorbent: 'Absorbent — soaks water up',
  transparent: 'Transparent — light can pass through',
  strong: 'Strong — holds a heavy load',
  warm: 'Warm — traps air to keep heat in',
  bendy: 'Bendy — folds without breaking',
};

export const materialLabel = (key: unknown): string =>
  MATERIALS[String(key)]?.label ?? 'a material';

const pick = (names: Readonly<Record<string, string>>, list: unknown) =>
  pickOptions(names, String(list).split(','));
const materialOptions = (list: unknown) =>
  Object.fromEntries(
    String(list)
      .split(',')
      .map((key) => [key, MATERIALS[key]?.label ?? key]),
  );

const purpose = levelsFor('purpose', 'purpose');
const test = levelsFor('test', 'test');
const improve = levelsFor('improve', 'improve');
const finalTest = levelsFor('test', 'final');

export const raincoatWorkshop: GameDefinition = {
  id: 'raincoat-workshop',
  title: 'The Raincoat Workshop',
  genre: 'Materials workshop simulation',
  setting: 'A cosy workshop with a rain-shower tester and shelves of swatches.',
  role: 'Materials maker',
  guide: {
    name: 'Waddles',
    description: 'a duck who loves puddles but hates soggy feathers',
  },
  intro: [
    'Quack! I’m Waddles. I love splashing in puddles, but soggy feathers make me shiver.',
    'My workshop makes coats, umbrellas and shelters. Every job needs the right material.',
    'Choose materials by their properties, test them fairly, and fix your designs when the tests teach you something.',
  ],
  mission: 'Make Waddles a coat that really keeps the rain out.',
  testLabel: 'Run the shower tester',
  skills: [
    {
      id: 'purpose',
      label: 'Choose a material for a job',
      objective:
        'Match a material to a purpose using its properties, such as waterproof, absorbent, transparent, strong or warm.',
      mechanic:
        'Pick a material and the property the job needs, then measure the piece to size.',
      evidence:
        'Chooses a material whose property fits the job and a size that works.',
    },
    {
      id: 'test',
      label: 'Test materials fairly',
      objective:
        'Plan a fair test of materials, changing only the material and keeping the water, size or load the same.',
      mechanic:
        'Set up tray B to match tray A in everything except the material.',
      evidence: 'Only the material changes between the two trays.',
    },
    {
      id: 'improve',
      label: 'Improve a design from test results',
      objective:
        'Use test evidence to redesign an object, balancing trade-offs such as waterproof but not warm.',
      mechanic:
        'Combine two materials so each does the job it is good at, then size the design.',
      evidence:
        'The redesign fixes the problem the test showed without making a new one.',
    },
  ],
  levels: [
    purpose(
      {
        id: 'rw-tutorial',
        stage: 2,
        name: 'A coat for Waddles',
        story:
          'Rain is coming! My body is 30 centimetres long. Make me a coat that keeps the rain out.',
        task: 'Choose the coat material and the property it needs. Make the coat just long enough to cover 30 centimetres.',
        hints: [
          'Rain must not soak through the coat.',
          'Thick cloth can still soak water up like a towel.',
          'Thin plastic is waterproof. A 30 centimetre coat just covers me.',
        ],
        success:
          'Splendid! The rain runs off my plastic coat and my feathers stay dry.',
        support:
          'Think of a duck’s own feathers. Water rolls off them instead of soaking in.',
      },
      {
        job: 'raincoat',
        mats: 'plastic,thick-cotton,paper,wool',
        props: 'waterproof,absorbent,warm,transparent',
        sizeLabel: 'Coat length',
        sizeMin: 20,
        sizeMax: 50,
        sizeStep: 10,
      },
      { material: 'thick-cotton', property: 'absorbent', size: 20 },
      { material: 'plastic', property: 'waterproof', size: 30 },
    ),
    test(
      {
        id: 'rw-guided',
        stage: 3,
        name: 'Drip test day',
        story:
          'Tray A holds thin plastic. I dripped 10 millilitres of water on a square 10 centimetres across. Now test cotton cloth fairly.',
        task: 'Set up tray B with cotton cloth, so only the material is different from tray A.',
        hints: [
          'A fair test changes only one thing.',
          'Tray A had 10 millilitres of water on a 10 centimetre square.',
          'Copy tray A exactly, then swap plastic for cotton cloth.',
        ],
        success:
          'A fair test! Same water, same size — only the material changed, so we can trust the result.',
        support:
          'If two ducks race, they start at the same line. Otherwise the race tells you nothing.',
      },
      {
        trayA: 'plastic',
        mats: 'cotton,plastic,wool,paper',
        amountLabel: 'Water dripped on',
        amountUnit: ' ml',
        amountMin: 0,
        amountMax: 30,
        amountStep: 5,
        sizeLabel: 'Square size across',
        sizeMin: 5,
        sizeMax: 20,
        sizeStep: 5,
      },
      { material: 'plastic', amount: 30, size: 20 },
      { material: 'cotton', amount: 10, size: 10 },
    ),
    improve(
      {
        id: 'rw-fix-coat',
        stage: 4,
        name: 'Fix the soggy coat',
        story:
          'The test showed cotton soaks rain up, and my plastic coat is dry but chilly. Redesign my coat so it is waterproof outside and warm inside. I am still 30 centimetres long!',
        task: 'Choose an outer material, a warm lining, and just enough length to cover 30 centimetres.',
        hints: [
          'The outside meets the rain first. What must it stop?',
          'The lining touches my feathers. Which material traps warm air?',
          'Plastic outside, wool inside, 30 centimetres long.',
        ],
        success:
          'Dry AND warm! Each material does the job it is good at. That is clever designing.',
        support:
          'Think of a house: the roof keeps rain out, and the blankets inside keep you warm.',
      },
      {
        job: 'coat',
        part1Label: 'Outer material',
        part2Label: 'Lining',
        mats1: 'plastic,cotton,paper,glass',
        mats2: 'wool,paper,plastic,none',
        part2Job: 'warm',
        qtyLabel: 'Coat length',
        qtyUnit: ' cm',
        qtyMin: 20,
        qtyMax: 50,
        qtyStep: 10,
      },
      { part1: 'cotton', part2: 'none', qty: 50 },
      { part1: 'plastic', part2: 'wool', qty: 30 },
    ),
    test(
      {
        id: 'rw-plank-test',
        stage: 4,
        name: 'Plank strength test',
        story:
          'Tray A holds a wood plank 40 centimetres long with 2 kilograms of weights on it. Now test a paper plank fairly to see which is stronger.',
        task: 'Set up tray B with paper, so only the material is different from tray A.',
        hints: [
          'What is the one thing we are testing?',
          'Tray A had 2 kilograms on a 40 centimetre plank.',
          'Same weights, same length — just swap wood for paper.',
        ],
        success:
          'Fair test! Under the same load, this paper strip bent more than the wooden strip.',
        support: 'To compare two bridges, the same duck must waddle over both.',
      },
      {
        trayA: 'wood',
        mats: 'paper,wood,cotton,sponge',
        amountLabel: 'Weights on plank',
        amountUnit: ' kg',
        amountMin: 0,
        amountMax: 5,
        amountStep: 1,
        sizeLabel: 'Plank length',
        sizeMin: 20,
        sizeMax: 60,
        sizeStep: 10,
      },
      { material: 'wood', amount: 5, size: 60 },
      { material: 'paper', amount: 2, size: 40 },
    ),
    purpose(
      {
        id: 'rw-window',
        stage: 4,
        name: 'A window for the workshop',
        story:
          'My workshop is gloomy. The window frame is 40 centimetres across. Choose a material that lets the light in and keeps the rain out.',
        task: 'Choose the window material and the property it needs. Make the pane exactly fit the 40 centimetre frame.',
        hints: [
          'We need to see through a window.',
          'Wood and wool block the light.',
          'Glass is transparent. The pane must be 40 centimetres across.',
        ],
        success:
          'Light floods in and the rain stays out. What a bright workshop!',
        support:
          'Hold a material up to the light in your mind. Can you see through it?',
      },
      {
        job: 'window',
        mats: 'glass,wood,wool,metal',
        props: 'transparent,absorbent,strong,warm',
        sizeLabel: 'Pane width',
        sizeMin: 20,
        sizeMax: 60,
        sizeStep: 10,
      },
      { material: 'wood', property: 'strong', size: 20 },
      { material: 'glass', property: 'transparent', size: 40 },
    ),
    purpose(
      {
        id: 'rw-bridge',
        stage: 5,
        name: 'Bridge over the stream',
        story:
          'The stream is 80 centimetres wide. A plank must be 90 centimetres long to rest safely on both banks, and I must be able to lift it into place.',
        task: 'Choose the plank material and the property it needs. Use the shortest plank that reaches safely.',
        hints: [
          'A bridge must hold Waddles without bending or snapping.',
          'Metal is strong, but far too heavy for a duck to lift.',
          'Wood is strong and lighter. The plank must be 90 centimetres long.',
        ],
        success:
          'Waddle, waddle, across! The wooden plank is strong, light enough to lift, and long enough.',
        support:
          'Think of the plank test. Which material bent, and which held the weights?',
      },
      {
        job: 'bridge plank',
        mats: 'wood,metal,paper,wool',
        props: 'strong,waterproof,warm,bendy',
        sizeLabel: 'Plank length',
        sizeMin: 60,
        sizeMax: 110,
        sizeStep: 10,
      },
      { material: 'paper', property: 'waterproof', size: 60 },
      { material: 'wood', property: 'strong', size: 90 },
    ),
    improve(
      {
        id: 'rw-shelter-build',
        stage: 6,
        name: 'Build the duckling shelter',
        story:
          'Our plastic roof kept rain out but flopped down. It needs strong supports. Each roof panel is 20 centimetres wide and the shelter is 60 centimetres wide.',
        task: 'Choose the roof material, strong supports, and the number of 20 centimetre panels that cover 60 centimetres.',
        hints: [
          'The roof still has to stop the rain.',
          'Supports must hold the roof up without bending.',
          'Count in twenties: 20, 40, 60. That is 3 panels.',
        ],
        success:
          'A dry roof on strong wooden supports, and exactly enough panels. The ducklings love it!',
        support: 'Think of a tent: the cover stops rain, the poles hold it up.',
      },
      {
        job: 'shelter',
        part1Label: 'Roof material',
        part2Label: 'Supports',
        mats1: 'plastic,cotton,paper,wool',
        mats2: 'wood,wool,paper,cotton',
        part2Job: 'strong',
        qtyLabel: 'Roof panels',
        qtyUnit: '',
        qtyMin: 1,
        qtyMax: 5,
        qtyStep: 1,
      },
      { part1: 'cotton', part2: 'wool', qty: 5 },
      { part1: 'plastic', part2: 'wood', qty: 3 },
    ),
    finalTest(
      {
        id: 'rw-final',
        stage: 7,
        name: 'Umbrella showdown',
        story:
          'For the show, test thick cotton against the thin plastic in tray A. Tray A had 20 millilitres of water on a 10 centimetre square. Then choose the winner for an umbrella.',
        task: 'Set up tray B fairly with thick cotton, then choose which material should cover the umbrella.',
        hints: [
          'Tray B must match tray A except for the material.',
          'Use 20 millilitres of water, just like tray A.',
          'Thick cotton soaks water up. Thin plastic lets it run off.',
        ],
        success:
          'A fair test and a wise winner! Thin plastic keeps the rain off, however thick the cotton is.',
        support: 'Remember the drip test. What happened when water met cotton?',
      },
      {
        trayA: 'plastic',
        mats: 'thick-cotton,plastic,wool,paper',
        fixedSize: 10,
        amountLabel: 'Water dripped on',
        amountUnit: ' ml',
        amountMin: 0,
        amountMax: 40,
        amountStep: 5,
      },
      { material: 'plastic', amount: 40, winner: 'thick-cotton' },
      { material: 'thick-cotton', amount: 20, winner: 'plastic' },
    ),
  ],
  reviews: [
    purpose(
      {
        id: 'rw-purpose-review',
        stage: 4,
        name: 'Towel for bath time',
        story:
          'After my bath I need a towel 50 centimetres long to dry my feathers. This time, soaking water up is exactly what we want!',
        task: 'Choose the towel material and the property it needs. Make it just long enough at 50 centimetres.',
        hints: [
          'A towel has the opposite job to a raincoat.',
          'Waterproof plastic would just push the water around.',
          'Cotton cloth is absorbent, and 50 centimetres is just right.',
        ],
        success: 'Warm, dry feathers! Absorbent is perfect — for a towel.',
        support: 'Think about what happens to a spill when you mop it up.',
      },
      {
        job: 'towel',
        mats: 'cotton,plastic,glass,wood',
        props: 'absorbent,waterproof,transparent,strong',
        sizeLabel: 'Towel length',
        sizeMin: 30,
        sizeMax: 70,
        sizeStep: 10,
      },
      { material: 'plastic', property: 'waterproof', size: 70 },
      { material: 'cotton', property: 'absorbent', size: 50 },
    ),
    test(
      {
        id: 'rw-test-review',
        stage: 4,
        name: 'Fair test for wool',
        story:
          'Tray A holds thin plastic with 10 millilitres of water on a 10 centimetre square. Test wool fairly this time.',
        task: 'Set up tray B with wool, so only the material is different from tray A.',
        hints: [
          'Change only the material.',
          'Tray A had 10 millilitres on a 10 centimetre square.',
          'Copy tray A, then swap plastic for wool.',
        ],
        success: 'Only the material changed, so the test is fair. Well done!',
        support: 'Same water, same size, different material. That is the rule.',
      },
      {
        trayA: 'plastic',
        mats: 'wool,plastic,paper,cotton',
        amountLabel: 'Water dripped on',
        amountUnit: ' ml',
        amountMin: 0,
        amountMax: 30,
        amountStep: 5,
        sizeLabel: 'Square size across',
        sizeMin: 5,
        sizeMax: 20,
        sizeStep: 5,
      },
      { material: 'paper', amount: 0, size: 5 },
      { material: 'wool', amount: 10, size: 10 },
    ),
    improve(
      {
        id: 'rw-improve-review',
        stage: 4,
        name: 'Umbrella repair',
        story:
          'My umbrella cover soaked through and its handle snapped. The new cover must stop rain, the handle must be strong, and the umbrella is 50 centimetres across.',
        task: 'Choose a cover material, a strong handle material, and the size that matches 50 centimetres.',
        hints: [
          'The cover meets the rain, like a roof.',
          'The handle must not snap in your wing.',
          'Plastic cover, wooden handle, 50 centimetres across.',
        ],
        success:
          'My umbrella is fixed! Waterproof on top, strong in the middle.',
        support: 'Each part of an umbrella has a different job to do.',
      },
      {
        job: 'umbrella',
        part1Label: 'Cover material',
        part2Label: 'Handle',
        mats1: 'plastic,cotton,paper,sponge',
        mats2: 'wood,paper,wool,cotton',
        part2Job: 'strong',
        qtyLabel: 'Umbrella width',
        qtyUnit: ' cm',
        qtyMin: 30,
        qtyMax: 70,
        qtyStep: 10,
      },
      { part1: 'sponge', part2: 'paper', qty: 30 },
      { part1: 'plastic', part2: 'wood', qty: 50 },
    ),
  ],
  bonus: purpose(
    {
      id: 'rw-bonus',
      stage: 8,
      name: 'Jumper for chilly days',
      story:
        'For frosty mornings I need a jumper 30 centimetres long. No rain today — I just need to trap warm air next to my feathers.',
      task: 'Choose the jumper material and the property it needs. Make it just long enough at 30 centimetres.',
      hints: [
        'Today the job is warmth, not stopping rain.',
        'Plastic is waterproof but does not trap much warm air.',
        'Wool is warm, and 30 centimetres just covers me.',
      ],
      success:
        'Cosy! Wool traps warm air, so I stay toasty on frosty mornings.',
      support: 'Think of the lining you chose for my rainy-day coat.',
    },
    {
      job: 'jumper',
      mats: 'wool,plastic,glass,paper',
      props: 'warm,waterproof,transparent,absorbent',
      sizeLabel: 'Jumper length',
      sizeMin: 20,
      sizeMax: 50,
      sizeStep: 10,
    },
    { material: 'plastic', property: 'waterproof', size: 50 },
    { material: 'wool', property: 'warm', size: 30 },
  ),
  misconceptions: {
    'thick-soaks':
      'Thick cotton still soaks water up, just like a thick towel. Thick does not mean waterproof.',
    'soaks-in':
      'That material is absorbent, so rain would soak through it. This job needs a waterproof material.',
    'too-stiff':
      'Glass keeps rain out, but it is hard and cannot bend. A coat must bend around Waddles, so choose a waterproof material that bends.',
    'blocks-light':
      'That material blocks the light, so the workshop would stay gloomy. A window needs a transparent material.',
    'will-not-soak':
      'That material cannot soak water up, so it cannot dry anything. A towel needs to be absorbent.',
    'not-warm':
      'That will not trap warm air, so Waddles will shiver. Wool is the warm material here.',
    'not-strong':
      'That is too weak and would bend or snap. This part needs a strong material like wood.',
    'too-heavy':
      'That is strong, but far too heavy for Waddles to lift and fit. A lighter strong material would be better.',
    'wrong-property':
      'The material is right, but that is not the property that makes it good for this job. Think about what the job needs.',
    'too-small':
      'That is too small — it leaves a gap. Measure again and choose enough to cover or fit.',
    'too-big':
      'That is more than needed. Extra material makes it heavy, floppy or hard to fit. Choose just enough.',
    'same-material':
      'Both trays hold the same material, so there is nothing to compare. Tray B must hold the material we are testing.',
    'wrong-material':
      'That is not the material we planned to test. Put the planned material in tray B.',
    'unfair-amount':
      'The amount is different from tray A, so the test is not fair. Keep it the same and change only the material.',
    'unfair-size':
      'The size is different from tray A, so the test is not fair. Keep it the same and change only the material.',
    'wrong-winner':
      'Look at the test again. The winner for an umbrella is the material water cannot soak through.',
  },
  badges: {
    finish: 'Workshop Wonder',
    bounceBack: 'Dry-feather Star',
    secure: 'Materials Expert',
  },
  collectible: 'golden swatch',
  recap: [
    'Choose a material by its properties: waterproof for rain, absorbent for towels, transparent for windows, strong for supports, warm for jumpers.',
    'Thick does not mean waterproof. Thick cotton soaks water up like a towel.',
    'A fair test changes only one thing. Good designs use test results and let each material do its best job.',
  ],
  sceneNotes:
    'The workshop has a rain-shower tester over Waddles, shelves of labelled swatches, and two test trays. The chosen material colours the coat, roof or cover, and drips show through absorbent materials only after testing.',
  controls: (level) => {
    if (level.mode === 'purpose')
      return [
        choice('material', 'Material', materialOptions(level.goal.mats)),
        choice(
          'property',
          'Property it needs',
          pick(PROPERTIES, level.goal.props),
        ),
        range(
          'size',
          String(level.goal.sizeLabel),
          Number(level.goal.sizeMin),
          Number(level.goal.sizeMax),
          Number(level.goal.sizeStep),
          ' cm',
        ),
      ];
    if (level.mode === 'improve')
      return [
        choice(
          'part1',
          String(level.goal.part1Label),
          materialOptions(level.goal.mats1),
        ),
        choice(
          'part2',
          String(level.goal.part2Label),
          materialOptions(level.goal.mats2),
        ),
        range(
          'qty',
          String(level.goal.qtyLabel),
          Number(level.goal.qtyMin),
          Number(level.goal.qtyMax),
          Number(level.goal.qtyStep),
          String(level.goal.qtyUnit),
        ),
      ];
    if (level.mode === 'final')
      return [
        choice('material', 'Tray B material', materialOptions(level.goal.mats)),
        range(
          'amount',
          String(level.goal.amountLabel),
          Number(level.goal.amountMin),
          Number(level.goal.amountMax),
          Number(level.goal.amountStep),
          String(level.goal.amountUnit),
        ),
        choice('winner', 'Umbrella winner', materialOptions(level.goal.mats)),
      ];
    return [
      choice('material', 'Tray B material', materialOptions(level.goal.mats)),
      range(
        'amount',
        String(level.goal.amountLabel),
        Number(level.goal.amountMin),
        Number(level.goal.amountMax),
        Number(level.goal.amountStep),
        String(level.goal.amountUnit),
      ),
      range(
        'size',
        String(level.goal.sizeLabel),
        Number(level.goal.sizeMin),
        Number(level.goal.sizeMax),
        Number(level.goal.sizeStep),
        ' cm',
      ),
    ];
  },
  evaluate: (level, setup) => {
    const solution = level.solution;
    if (level.mode === 'purpose') {
      if (setup.material !== solution.material) {
        if (setup.material === 'thick-cotton') return no('thick-soaks');
        if (setup.material === 'metal' && solution.property === 'strong')
          return no('too-heavy');
        const chosen = MATERIALS[String(setup.material)];
        if (solution.property === 'waterproof' && chosen?.absorbent)
          return no('soaks-in');
        if (solution.property === 'transparent') return no('blocks-light');
        if (solution.property === 'absorbent') return no('will-not-soak');
        if (solution.property === 'warm') return no('not-warm');
        if (solution.property === 'strong') return no('not-strong');
        return no('soaks-in');
      }
      if (setup.property !== solution.property) return no('wrong-property');
      if (Number(setup.size) < Number(solution.size)) return no('too-small');
      return Number(setup.size) > Number(solution.size) ? no('too-big') : yes;
    }
    if (level.mode === 'improve') {
      if (setup.part1 !== solution.part1) {
        if (setup.part1 === 'thick-cotton') return no('thick-soaks');
        if (setup.part1 === 'glass') return no('too-stiff');
        return no('soaks-in');
      }
      if (setup.part2 !== solution.part2)
        return no(level.goal.part2Job === 'warm' ? 'not-warm' : 'not-strong');
      if (Number(setup.qty) < Number(solution.qty)) return no('too-small');
      return Number(setup.qty) > Number(solution.qty) ? no('too-big') : yes;
    }
    // test and final share the fair-test tray
    if (setup.material !== solution.material)
      return no(
        setup.material === level.goal.trayA
          ? 'same-material'
          : 'wrong-material',
      );
    if (setup.amount !== solution.amount) return no('unfair-amount');
    if (level.mode === 'final') {
      if (setup.winner === 'thick-cotton') return no('thick-soaks');
      return setup.winner === solution.winner ? yes : no('wrong-winner');
    }
    return setup.size === solution.size ? yes : no('unfair-size');
  },
  describe: (level, setup) => {
    if (level.mode === 'purpose')
      return `The ${String(level.goal.job)} is made of ${materialLabel(setup.material).toLowerCase()}, chosen because it is ${String(setup.property)}. It measures ${setup.size} centimetres.`;
    if (level.mode === 'improve')
      return `The design uses ${materialLabel(setup.part1).toLowerCase()} for the ${String(level.goal.part1Label).toLowerCase()} and ${materialLabel(setup.part2).toLowerCase()} for the ${String(level.goal.part2Label).toLowerCase()}, with ${setup.qty}${String(level.goal.qtyUnit)} for the ${String(level.goal.qtyLabel).toLowerCase()}.`;
    if (level.mode === 'final')
      return `Both squares are ${level.goal.fixedSize} centimetres across. Tray A holds ${materialLabel(level.goal.trayA).toLowerCase()} with ${level.solution.amount} millilitres of water. Tray B holds ${materialLabel(setup.material).toLowerCase()} with ${setup.amount} millilitres. You chose ${materialLabel(setup.winner).toLowerCase()} for the umbrella.`;
    return `Tray A holds ${materialLabel(level.goal.trayA).toLowerCase()}. Tray B holds ${materialLabel(setup.material).toLowerCase()} with ${setup.amount}${String(level.goal.amountUnit)} and a size of ${setup.size} centimetres.`;
  },
};

export type { Level, Setup };
