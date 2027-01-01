import { mid } from './words';
import { controlsFor, items, levelsFor } from './level';
import {
  choice,
  no,
  yes,
  type Control,
  type GameDefinition,
  type Setup,
} from './types';

/** Grade 1 Science, Unit 5: sorting and grouping materials. */

export const MATERIALS: Readonly<Record<string, string>> = {
  wood: 'Wood',
  metal: 'Metal',
  plastic: 'Plastic',
  glass: 'Glass',
  fabric: 'Fabric',
  stone: 'Stone',
};
export const MATERIAL_COLOURS: Readonly<Record<string, string>> = {
  wood: '#b07a43',
  metal: '#9aa5b1',
  plastic: '#3a7bd5',
  glass: '#bfe3f7',
  fabric: '#e57399',
  stone: '#8d8d8d',
};
export const OBJECT_NAMES: Readonly<Record<string, string>> = {
  cutlery: 'Spoon and fork',
  fence: 'Garden fence',
  bucket: 'Bucket',
  headscarf: 'Headscarf',
  tower: 'Old tower',
  window: 'Window pane',
  scarf: 'Blue scarf',
  toy: 'Green soft toy',
  spade: 'Blue spade',
  ring: 'Metal ring',
  scourer: 'Metal scourer',
  pebble: 'Smooth pebble',
  spoon: 'Shiny spoon',
  shelf: 'Shelf',
  curtain: 'Curtain',
};

/** Parses "object:answer,object:answer" from a level’s goal. */
export const pairsOf = (value: unknown): [string, string][] =>
  items(value).map((pair) => pair.split(':') as [string, string]);

/** A three-question key, from the book’s guide to materials. */
export const KEY_STEPS = [
  { key: 'a1', ask: 'Can you see through it?', yes: 'glass' },
  { key: 'a2', ask: 'Is it soft?', yes: 'fabric' },
  { key: 'a3', ask: 'Does it shine?', yes: 'metal', no: 'wood' },
] as const;
/** The answers that lead to a material in the key. */
export function keyAnswers(material: string): Setup {
  if (material === 'glass') return { a1: 'yes', a2: 'no', a3: 'no' };
  if (material === 'fabric') return { a1: 'no', a2: 'yes', a3: 'no' };
  return { a1: 'no', a2: 'no', a3: material === 'metal' ? 'yes' : 'no' };
}
export function keyEnd(setup: Setup): string {
  if (setup.a1 === 'yes') return 'glass';
  if (setup.a2 === 'yes') return 'fabric';
  return setup.a3 === 'yes' ? 'metal' : 'wood';
}

const shelf = levelsFor('materials', 'shelf');
const curtain = levelsFor('materials', 'curtain');
const match = levelsFor('materials', 'match');
const pane = levelsFor('properties', 'window');
const step = levelsFor('properties', 'step');
const tool = levelsFor('properties', 'tool');
const venn = levelsFor('sorting', 'venn');
const key = levelsFor('sorting', 'key');

const materialChoice = (key: string, label: string): Control =>
  choice(key, label, MATERIALS);

export const travellingWorkshop: GameDefinition = {
  id: 'travelling-workshop',
  title: 'The Travelling Workshop',
  genre: 'Investigation and building',
  setting:
    'A little exhibition cart whose shelves have come loose and whose labels have slipped off.',
  role: 'Workshop curator',
  guide: {
    name: 'Pip',
    description:
      'a small workshop robot who can carry things but cannot tell what they are made from',
  },
  intro: [
    'Our cart is full of things to explore.',
    'This spoon and this spoon look alike. Will they feel the same?',
    'Let’s find out what things are made from, and open the workshop!',
  ],
  mission: 'Fix the cart by choosing the right material for every part.',
  testLabel: 'Try it',
  skills: [
    {
      id: 'materials',
      label: 'Name materials',
      objective:
        'Name wood, stone, glass, fabric, plastic and metal, and say where some come from.',
      mechanic:
        'Follow wood from a tree, trace cotton and wool, and match objects to materials.',
      evidence: 'Names the material of each object or part.',
    },
    {
      id: 'properties',
      label: 'Describe materials',
      objective:
        'Describe materials as hard, soft, rough, smooth, shiny or see-through, and choose one for a job.',
      mechanic:
        'Test a window, a step and a tool, and pick the material that works.',
      evidence: 'Chooses a material because of what it is like.',
    },
    {
      id: 'sorting',
      label: 'Sort and use keys',
      objective:
        'Sort things in different ways and use a key to name a material.',
      mechanic:
        'Place objects in two overlapping mats and follow a three-question key.',
      evidence:
        'Uses both and neither correctly, and follows each question in the key.',
    },
  ],
  levels: [
    shelf(
      {
        id: 'tw-shelf',
        stage: 2,
        name: 'The Missing Shelf',
        story:
          'The cart has lost its shelf. Wood comes from trees: logs are cut into flat boards.',
        task: 'Find the wooden box, choose a piece for the shelf, and say which parts of a tree make logs.',
        hints: [
          'Wood has lines called grain.',
          'A shelf needs a flat piece. A log is round.',
          'The wooden crate, a flat board, and the trunk and big branches.',
        ],
        success:
          'The flat board holds our crate! It came from the trunk of a tree.',
        support: 'Look at the ends of each piece. Which one is flat?',
      },
      { tree: 'logs' },
      { box: 'plastic', piece: 'log', part: 'leaves' },
      { box: 'crate', piece: 'board', part: 'trunk' },
    ),
    pane(
      {
        id: 'tw-window',
        stage: 3,
        name: 'The Lookout Window',
        story:
          'A marble lion is hidden behind a blank window. Our visitor needs to see it.',
        task: 'Choose a pane the visitor can see through, say what light does, and say why marble is good for a statue.',
        hints: [
          'Light needs to pass through the pane.',
          'Marble is a kind of stone.',
          'Clear glass for the window. Marble is hard, so it lasts.',
        ],
        success:
          'The lion appears! Light passes through glass, and hard marble lasts a long time.',
        support:
          'Hold each pane up to the light. Which one can you see through?',
      },
      { exhibit: 'lion' },
      { pane: 'stone', light: 'blocked', marble: 'soft' },
      { pane: 'glass', light: 'through', marble: 'hard' },
    ),
    curtain(
      {
        id: 'tw-curtain',
        stage: 4,
        name: 'The Curtain Studio',
        story:
          'The curtain rail is bare. Fabrics are made from fibres such as cotton and wool.',
        task: 'Say where cotton and wool come from, then choose a curtain that folds.',
        hints: [
          'Cotton grows on a plant.',
          'Sheep and goats give us wool.',
          'Cotton from plants, wool from sheep and goats, and a fabric curtain.',
        ],
        success: 'The fabric gathers into soft folds, so the curtain opens!',
        support: 'Fold a T-shirt and try to fold a book. Which one bends?',
      },
      { rail: 'bare' },
      { cotton: 'sheep', wool: 'plants', hang: 'board' },
      { cotton: 'plants', wool: 'animals', hang: 'fabric' },
    ),
    step(
      {
        id: 'tw-step',
        stage: 4,
        name: 'A Safer Step',
        story:
          'Our model shoe keeps slipping on the plastic step. Two step tops are the same colour, but one has ridges.',
        task: 'Choose the step top that grips, say what most plastic is made from, and why it grips.',
        hints: [
          'A rough surface stops things sliding.',
          'Most plastic is made from oil.',
          'The ridged top, made from oil, because rough grips.',
        ],
        success:
          'The shoe slid less on the rough, ridged top. Rough surfaces grip.',
        support:
          'Rub your hand on a rough mat and on a smooth table. Which slides more?',
      },
      { shoe: 'model' },
      { top: 'smooth', from: 'wood', why: 'colour' },
      { top: 'ridged', from: 'oil', why: 'rough' },
    ),
    match(
      {
        id: 'tw-match',
        stage: 4,
        name: 'Label the Exhibits',
        story:
          'The labels have fallen off three exhibits. What is each one made from?',
        task: 'Choose the material for each exhibit.',
        hints: [
          'Spoons and forks are hard and shiny.',
          'Fences are often made from cut trees.',
          'Metal cutlery, a wooden fence and a plastic bucket.',
        ],
        success:
          'Every label is back: metal cutlery, a wooden fence and a plastic bucket.',
        support: 'Think about how each one looks and feels.',
      },
      { items: 'cutlery:metal,fence:wood,bucket:plastic' },
      { cutlery: 'plastic', fence: 'metal', bucket: 'wood' },
      { cutlery: 'metal', fence: 'wood', bucket: 'plastic' },
    ),
    tool(
      {
        id: 'tw-tool',
        stage: 5,
        name: 'The Turning Handle',
        story:
          'The handle is loose. Pip needs a tool that keeps its shape when it turns the nut.',
        task: 'Choose the tool, say why, and choose two words for the foil.',
        hints: [
          'Foil bends very easily.',
          'A hard metal spanner keeps its shape.',
          'The spanner, because it keeps its shape. The foil is shiny and smooth.',
        ],
        success:
          'The hard spanner turned the nut and kept its shape. The foil is shiny and smooth.',
        support: 'Squeeze a piece of foil. What happens to its shape?',
      },
      { nut: 'loose' },
      { pick: 'foil', why: 'shiny', foil: 'rough' },
      { pick: 'spanner', why: 'shape', foil: 'shiny' },
    ),
    venn(
      {
        id: 'tw-venn',
        stage: 6,
        name: 'The Overlapping Mats',
        story:
          'Two mats overlap: one for soft things and one for blue things. The middle is for things that are both.',
        task: 'Put each object on the right part of the mats.',
        hints: [
          'Check each object twice: is it soft? Is it blue?',
          'The scarf is soft and blue.',
          'Toy: soft only. Scarf: both. Spade: blue only.',
        ],
        success:
          'Sorted! The blue scarf belongs in both groups, so it goes in the middle.',
        support: 'Ask two questions for each object, one for each mat.',
      },
      { a: 'Soft', b: 'Blue', items: 'toy:a,scarf:both,spade:b' },
      { toy: 'both', scarf: 'a', spade: 'neither' },
      { toy: 'a', scarf: 'both', spade: 'b' },
    ),
    key(
      {
        id: 'tw-key',
        stage: 7,
        name: 'The Visitor Guide',
        story:
          'The cart is almost open. Visitors will use our key to find out what things are made from. Let’s test it with a shiny spoon.',
        task: 'Answer each question in the key for the spoon, then choose its material.',
        hints: [
          'Can you see through a spoon? Is it soft?',
          'A spoon is not see-through and not soft, but it shines.',
          'No, no, yes: it is metal.',
        ],
        success:
          'The key works: not see-through, not soft, shiny. The spoon is metal. The workshop is open!',
        support: 'Answer one question, then follow the arrow to the next.',
      },
      { object: 'spoon', material: 'metal' },
      { a1: 'yes', a2: 'yes', a3: 'no', name: 'glass' },
      { a1: 'no', a2: 'no', a3: 'yes', name: 'metal' },
    ),
  ],
  reviews: [
    match(
      {
        id: 'tw-materials-review',
        stage: 4,
        name: 'More Labels',
        story: 'Three more exhibits have lost their labels.',
        task: 'Choose the material for each exhibit.',
        hints: [
          'A headscarf is soft and folds.',
          'Old towers were built from hard blocks.',
          'A fabric headscarf, a stone tower and a glass window.',
        ],
        success: 'Fabric, stone and glass: all labelled.',
        support: 'Which one is soft? Which one is see-through?',
      },
      { items: 'headscarf:fabric,tower:stone,window:glass' },
      { headscarf: 'plastic', tower: 'wood', window: 'metal' },
      { headscarf: 'fabric', tower: 'stone', window: 'glass' },
    ),
    pane(
      {
        id: 'tw-properties-review',
        stage: 4,
        name: 'The Display Case',
        story: 'A display case needs a front that visitors can see through.',
        task: 'Choose the pane, say what light does, and say why marble suits the statue inside.',
        hints: [
          'Wood and stone block the light.',
          'Statues need to last a long time.',
          'Clear glass, and marble because it is hard.',
        ],
        success: 'Clear glass lets light through, and hard marble lasts.',
        support: 'What do windows at home have in them?',
      },
      { exhibit: 'statue' },
      { pane: 'wood', light: 'through', marble: 'soft' },
      { pane: 'glass', light: 'through', marble: 'hard' },
    ),
    venn(
      {
        id: 'tw-sorting-review',
        stage: 4,
        name: 'Rough and Metal',
        story: 'New mats: one for rough things and one for metal things.',
        task: 'Put each object on the right part of the mats.',
        hints: [
          'A smooth pebble is not rough and not metal.',
          'A scourer is rough and made of metal.',
          'Ring: metal only. Scourer: both. Pebble: neither.',
        ],
        success:
          'The ring is metal only, the scourer is both, and the pebble is neither.',
        support: 'Something can go outside both mats if it fits neither.',
      },
      { a: 'Rough', b: 'Metal', items: 'ring:b,scourer:both,pebble:neither' },
      { ring: 'a', scourer: 'b', pebble: 'both' },
      { ring: 'b', scourer: 'both', pebble: 'neither' },
    ),
  ],
  bonus: match(
    {
      id: 'tw-bonus',
      stage: 8,
      name: 'Open the Cart',
      story:
        'A visitor is coming! Let’s check every part of the cart one last time.',
      task: 'Choose the material for the shelf, the window and the curtain.',
      hints: [
        'The shelf is a flat board.',
        'The window must be see-through, and the curtain must fold.',
        'A wooden shelf, a glass window and a fabric curtain.',
      ],
      success:
        'The cart opens! Each part is made from a material that suits its job.',
      support: 'Think about what each part has to do.',
    },
    { items: 'shelf:wood,window:glass,curtain:fabric' },
    { shelf: 'glass', window: 'fabric', curtain: 'wood' },
    { shelf: 'wood', window: 'glass', curtain: 'fabric' },
  ),
  misconceptions: {
    'not-wood':
      'Look for grain, the lines in wood. Which box is made of boards?',
    'log-curved':
      'This piece has a curved side, so it rolls. A shelf needs a flat board.',
    'tree-part': 'Logs come from the trunk and the big branches of a tree.',
    'not-see-through':
      'The statue is hidden. Light cannot pass through that pane.',
    'light-blocked':
      'Look through the glass. Light passes through it, so we can see the statue.',
    'why-marble':
      'Marble is a hard stone. That is why statues made from it last.',
    'cotton-source': 'Cotton grows on a plant.',
    'wool-source': 'Wool comes from animals such as sheep and goats.',
    'stiff-curtain':
      'The board cannot fold, so the curtain would not open. Try fabric.',
    'smooth-slips':
      'The shoe slides further on the smooth top. Choose the top that grips.',
    'plastic-source': 'Most plastic is made from oil.',
    'colour-not-grip':
      'Both tops are the same colour. It is the rough ridges that grip.',
    'object-material':
      'Look again at what that exhibit is made from. How does it look and feel?',
    'foil-bends': 'The foil bent. A tool needs to keep its shape.',
    'tool-why':
      'Shine does not help a tool. It must be hard and keep its shape.',
    'foil-words': 'Look closely at the foil. It is shiny and smooth.',
    'venn-both':
      'That object fits both mats, so it goes in the middle where they overlap.',
    'venn-place':
      'Check that object again. Ask both questions: does it fit each mat?',
    'key-decision': 'Look at the object again for that question in the key.',
    'key-name':
      'Follow your answers to the end of the key to find the material.',
  },
  badges: {
    finish: 'Workshop Curator',
    bounceBack: 'Careful Explorer',
    secure: 'Materials Expert',
  },
  collectible: 'label',
  recap: [
    'Things are made from materials such as wood, stone, glass, fabric, plastic and metal.',
    'We describe materials with words like hard, soft, rough, smooth, shiny and see-through.',
    'We choose a material because of what it is like, and we can sort things in different ways.',
  ],
  sceneNotes:
    'Every exhibit is an original drawing with its material shown by its look: grain for wood, weave for fabric and shine for metal. All handling is pretend: nothing sharp, hot or breakable is touched.',
  controls: (level) => {
    const { mode, goal } = level;
    if (mode === 'shelf')
      return controlsFor(level, {
        box: choice('box', 'The wooden box', {
          carton: 'Cardboard carton',
          plastic: 'Plastic tub',
          grey: 'Grey box',
          crate: 'Crate with boards',
        }),
        piece: choice('piece', 'Shelf piece', {
          log: 'Round log',
          board: 'Flat board',
          bark: 'Loose bark',
        }),
        part: choice('part', 'Logs come from', {
          trunk: 'Trunk and big branches',
          leaves: 'Leaves and flowers',
          roots: 'Roots',
        }),
      });
    if (mode === 'window')
      return controlsFor(level, {
        pane: choice('pane', 'Pane', {
          glass: 'Clear glass',
          stone: 'Stone slab',
          wood: 'Wooden board',
        }),
        light: choice('light', 'Light and clear glass', {
          through: 'Light passes through',
          blocked: 'Light is blocked',
        }),
        marble: choice('marble', 'Marble is good for a statue because it is', {
          hard: 'Hard',
          soft: 'Soft',
        }),
      });
    if (mode === 'curtain')
      return controlsFor(level, {
        cotton: choice('cotton', 'Cotton comes from', {
          plants: 'Plants',
          sheep: 'Sheep',
          oil: 'Oil',
        }),
        wool: choice('wool', 'Wool comes from', {
          animals: 'Sheep and goats',
          plants: 'Plants',
          rocks: 'Rocks',
        }),
        hang: choice('hang', 'Curtain', {
          fabric: 'Fabric panel',
          board: 'Stiff board',
        }),
      });
    if (mode === 'step')
      return controlsFor(level, {
        top: choice('top', 'Step top', {
          ridged: 'Ridged',
          smooth: 'Smooth',
        }),
        from: choice('from', 'Most plastic is made from', {
          oil: 'Oil',
          wood: 'Wood',
          stone: 'Stone',
        }),
        why: choice('why', 'It grips because it is', {
          rough: 'Rough',
          colour: 'A nice colour',
        }),
      });
    if (mode === 'tool')
      return controlsFor(level, {
        pick: choice('pick', 'Tool', {
          spanner: 'Metal spanner',
          foil: 'Foil shape',
        }),
        why: choice('why', 'Because it', {
          shape: 'Keeps its shape',
          shiny: 'Is shiny',
        }),
        foil: choice('foil', 'Foil is', {
          shiny: 'Shiny and smooth',
          rough: 'Rough and dull',
          hard: 'Hard and rough',
        }),
      });
    if (mode === 'venn') {
      const [a, b] = [String(goal.a), String(goal.b)];
      return controlsFor(
        level,
        Object.fromEntries(
          pairsOf(goal.items).map(([object]) => [
            object,
            choice(object, OBJECT_NAMES[object], {
              a: `${a} only`,
              b: `${b} only`,
              both: 'Both',
              neither: 'Neither',
            }),
          ]),
        ),
      );
    }
    if (mode === 'key')
      return controlsFor(level, {
        ...Object.fromEntries(
          KEY_STEPS.map(({ key: k, ask }) => [
            k,
            choice(k, ask, { yes: 'Yes', no: 'No' }),
          ]),
        ),
        name: choice('name', 'It is made from', {
          glass: 'Glass',
          fabric: 'Fabric',
          metal: 'Metal',
          wood: 'Wood',
        }),
      });
    return controlsFor(
      level,
      Object.fromEntries(
        pairsOf(goal.items).map(([object]) => [
          object,
          materialChoice(object, OBJECT_NAMES[object]),
        ]),
      ),
    );
  },
  evaluate: (level, setup) => {
    const { mode, goal } = level;
    if (mode === 'shelf') {
      if (setup.box !== 'crate') return no('not-wood');
      if (setup.piece !== 'board') return no('log-curved');
      if (setup.part !== 'trunk') return no('tree-part');
      return yes;
    }
    if (mode === 'window') {
      if (setup.pane !== 'glass') return no('not-see-through');
      if (setup.light !== 'through') return no('light-blocked');
      if (setup.marble !== 'hard') return no('why-marble');
      return yes;
    }
    if (mode === 'curtain') {
      if (setup.cotton !== 'plants') return no('cotton-source');
      if (setup.wool !== 'animals') return no('wool-source');
      if (setup.hang !== 'fabric') return no('stiff-curtain');
      return yes;
    }
    if (mode === 'step') {
      if (setup.top !== 'ridged') return no('smooth-slips');
      if (setup.from !== 'oil') return no('plastic-source');
      if (setup.why !== 'rough') return no('colour-not-grip');
      return yes;
    }
    if (mode === 'tool') {
      if (setup.pick !== 'spanner') return no('foil-bends');
      if (setup.why !== 'shape') return no('tool-why');
      if (setup.foil !== 'shiny') return no('foil-words');
      return yes;
    }
    if (mode === 'venn') {
      for (const [object, place] of pairsOf(goal.items))
        if (setup[object] !== place)
          return no(place === 'both' ? 'venn-both' : 'venn-place');
      return yes;
    }
    if (mode === 'key') {
      const answers = keyAnswers(String(goal.material));
      // Questions after the key has already given an answer do not count.
      for (const { key: k, yes: end } of KEY_STEPS) {
        if (setup[k] !== answers[k]) return no('key-decision');
        if (answers[k] === 'yes' && end) break;
      }
      if (setup.name !== keyEnd(setup)) return no('key-name');
      return yes;
    }
    for (const [object, material] of pairsOf(goal.items))
      if (setup[object] !== material) return no('object-material');
    return yes;
  },
  describe: (level, setup) => {
    const { mode, goal } = level;
    if (mode === 'shelf')
      return 'The cart with an empty shelf slot, four boxes and a tree-to-board picture strip.';
    if (mode === 'window')
      return `A window frame in front of a hidden marble ${goal.exhibit === 'lion' ? 'lion' : 'statue'}. You chose ${setup.pane === 'glass' ? 'clear glass' : setup.pane === 'stone' ? 'a stone slab' : 'a wooden board'}.`;
    if (mode === 'curtain')
      return 'A bare curtain rail, a cotton plant, a ball of wool, a fabric panel and a stiff board.';
    if (mode === 'step')
      return 'A model shoe on a test track with two blue plastic step tops, one ridged and one smooth.';
    if (mode === 'tool')
      return 'A loose handle with a nut, a metal spanner and a piece of foil.';
    if (mode === 'venn')
      return `Two overlapping mats: ${goal.a} and ${goal.b}. ${pairsOf(
        goal.items,
      )
        .map(
          ([object]) =>
            `${OBJECT_NAMES[object]}: ${setup[object] === 'a' ? `${goal.a} only` : setup[object] === 'b' ? `${goal.b} only` : setup[object]}`,
        )
        .join('; ')}.`;
    if (mode === 'key')
      return `A key with three questions, being used for a ${OBJECT_NAMES[String(goal.object)].toLowerCase()}. Your answers lead to ${MATERIALS[keyEnd(setup)].toLowerCase()}.`;
    return `Exhibits to label: ${pairsOf(goal.items)
      .map(
        ([object]) =>
          `${OBJECT_NAMES[object]}: ${mid(MATERIALS[String(setup[object])])}`,
      )
      .join('; ')}.`;
  },
};
