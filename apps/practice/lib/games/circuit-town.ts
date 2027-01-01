import {
  controlsFor,
  firstDifference,
  items,
  levelsFor,
  pickOptions,
} from './level';
import {
  choice,
  no,
  range,
  yes,
  type GameDefinition,
  type Level,
  type Setup,
} from './types';

export const OBJECTS: Readonly<
  Record<string, { name: string; conducts: boolean }>
> = {
  copper: { name: 'Copper wire', conducts: true },
  spoon: { name: 'Steel spoon', conducts: true },
  foil: { name: 'Aluminium foil', conducts: true },
  key: { name: 'Steel key', conducts: true },
  straw: { name: 'Plastic straw', conducts: false },
  ruler: { name: 'Plastic ruler', conducts: false },
  stick: { name: 'Dry wooden stick', conducts: false },
  band: { name: 'Rubber band', conducts: false },
  rod: { name: 'Glass rod', conducts: false },
};
const objectNames = Object.fromEntries(
  Object.entries(OBJECTS).map(([id, { name }]) => [id, name]),
);
const APPLIANCES: Readonly<Record<string, { name: string; gives: string }>> = {
  torch: { name: 'Torch', gives: 'light' },
  toaster: { name: 'Toaster', gives: 'heat' },
  radio: { name: 'Radio', gives: 'sound' },
  fan: { name: 'Fan', gives: 'movement' },
};
const applianceNames = Object.fromEntries(
  Object.entries(APPLIANCES).map(([id, { name }]) => [id, name]),
);
const SAFETY: Readonly<Record<string, string>> = {
  dry: 'Dry your hands first',
  wet: 'Use wet hands',
  cord: 'Pull the plug out by its cable',
  plug: 'Ask an adult, and hold the plug case',
  poke: 'Poke a fork in to get toast out',
  adult: 'Switch off, unplug and ask an adult',
  water: 'Stand a drink on top of it',
  away: 'Keep water well away from it',
};

/** The whole circuit: a level can fix some parts and let the learner set others. */
export function circuit(level: Level, setup: Setup) {
  const all: Setup = {
    cells: 1,
    lamps: 1,
    switch: 'closed',
    bridge: 'copper',
    ...level.goal,
    ...setup,
  };
  const cells = Number(all.cells);
  const lamps = Number(all.lamps);
  const complete = all.switch === 'closed' && OBJECTS[all.bridge].conducts;
  return {
    cells,
    lamps,
    switch: String(all.switch),
    bridge: String(all.bridge),
    glow: complete ? cells / lamps : 0,
  };
}

export const glowReading = (glow: number) => Math.round(glow * 10) / 10;

const build = levelsFor('circuits', 'circuit');
const home = levelsFor('home', 'home');
const sort = levelsFor('materials', 'sort');
const wire = levelsFor('materials', 'wire');

export const circuitTown: GameDefinition = {
  id: 'circuit-town',
  title: 'Lights On in Circuit Town',
  genre: 'Circuit-building simulation',
  setting: 'A tiny model town on a tabletop, powered by safe 1.5-volt cells.',
  role: 'Town electrician',
  guide: { name: 'Lumi', description: 'a firefly who loves things that glow' },
  intro: [
    'Bzz! I’m Lumi. Welcome to Circuit Town, a model town on a table.',
    'The Festival of Lights starts at sunset, and nothing is glowing except me!',
    'We’ll use small, safe cells. Never do experiments with the sockets on your wall.',
  ],
  mission: 'Build complete circuits and light up the town for the festival.',
  testLabel: 'Switch on',
  skills: [
    {
      id: 'circuits',
      label: 'Build and mend circuits',
      objective:
        'Build complete series circuits and diagnose breaks or open switches.',
      mechanic:
        'Set the cells, lamps, switch and connecting piece, then switch on.',
      evidence:
        'The loop is complete and the lamp has the brightness that was asked for.',
    },
    {
      id: 'materials',
      label: 'Test conductors and insulators',
      objective:
        'Test electrical conductors (metals) and insulators (plastic, wood, rubber, glass).',
      mechanic:
        'Predict what each object does in a test circuit, and design a safe wire.',
      evidence: 'Every prediction matches the test lamp.',
    },
    {
      id: 'home',
      label: 'Use electricity safely',
      objective:
        'Identify appliances that change electricity to light, heat, sound or movement, and practise safety.',
      mechanic: 'Pick an appliance for a job and a safe way to use it.',
      evidence: 'The appliance does the job and the action is safe.',
    },
  ],
  levels: [
    build(
      {
        id: 'ct-tutorial',
        stage: 2,
        name: 'The first street lamp',
        story:
          'One lamp, one loop. Electricity can only flow if the loop has no gaps.',
        task: 'Fill the gap and set the switch so the glow meter reads 1.',
        hints: [
          'Follow the loop with your finger. Where does it stop?',
          'An open switch leaves a gap, just like a missing wire.',
          'Close the switch and fill the gap with something made of metal.',
        ],
        success:
          'It’s glowing! The loop is complete, so electricity can flow all the way round.',
        support:
          'Think of a toy train track. If one piece is missing, the train cannot get round.',
      },
      { cells: 1, lamps: 1, want: 1, bridges: 'straw,copper,stick,band,rod' },
      { switch: 'open', bridge: 'straw' },
      { switch: 'closed', bridge: 'copper' },
    ),
    sort(
      {
        id: 'ct-guided',
        stage: 3,
        name: 'The testing table',
        story:
          'I found these three things. Which of them will let electricity through?',
        task: 'Predict what each object does. The test lamp will check.',
        hints: [
          'What is each object made of?',
          'Metals conduct electricity well.',
          'Steel and copper are metals. Plastic is not.',
        ],
        success:
          'All three are right. The metal ones conduct, and the plastic one insulates.',
        support: 'Ask one question about each object: “Is it metal?”',
      },
      { objects: 'key,ruler,copper' },
      { key: 'insulates', ruler: 'conducts', copper: 'insulates' },
      { key: 'conducts', ruler: 'insulates', copper: 'conducts' },
    ),
    home(
      {
        id: 'ct-home-1',
        stage: 4,
        name: 'The dark cupboard',
        story:
          'I’ve dropped my map in the cupboard under the stairs. My glow isn’t bright enough!',
        task: 'Choose something that gives light, and the safe way to use it.',
        hints: [
          'What do we need more of in a dark cupboard?',
          'A torch changes electricity into light.',
          'Water and electricity are dangerous together, so think about your hands.',
        ],
        success: 'Found it! A torch gives light, and dry hands are safe hands.',
        support:
          'Ask two questions: “What do I need?” and “Could this hurt anyone?”',
      },
      { need: 'light', actions: 'wet,cord,dry' },
      { appliance: 'toaster', action: 'wet' },
      { appliance: 'torch', action: 'dry' },
    ),
    build(
      {
        id: 'ct-circuit-2',
        stage: 4,
        name: 'A brighter bandstand',
        story:
          'The band needs an extra-bright lamp. With one cell and one lamp, my glow meter reads 1.',
        task: 'Make the glow meter read 2.',
        hints: [
          'Something in the loop pushes the electricity round. What if there were more of it?',
          'Two cells give a bigger push than one.',
          'Use two cells, close the switch and fill the gap with metal.',
        ],
        success: 'Dazzling! Two cells and one lamp make a brighter light.',
        support:
          'Imagine one friend pushing a swing, and then two friends pushing together.',
      },
      { lamps: 1, want: 2, bridges: 'band,spoon,rod' },
      { cells: 1, switch: 'open', bridge: 'band' },
      { cells: 2, switch: 'closed', bridge: 'spoon' },
    ),
    wire(
      {
        id: 'ct-wire-1',
        stage: 4,
        name: 'A safe new wire',
        story:
          'We’ve run out of wire, so let’s make some. The inside and the outside have different jobs.',
        task: 'Choose a material for the inside of the wire and one for the outside, so it works and is safe to touch.',
        hints: [
          'The inside has to carry electricity.',
          'The outside has to stop electricity from reaching your hands.',
          'You need metal inside and plastic outside.',
        ],
        success:
          'A perfect wire. Copper carries the electricity, and plastic keeps hands safe.',
        support:
          'Think of a hot drink in a cup with a sleeve. One part does the job, and the other protects you.',
      },
      { inside: 'band,rod,copper,stick', outside: 'foil,spoon,straw,key' },
      { core: 'band', sleeve: 'foil' },
      { core: 'copper', sleeve: 'straw' },
    ),
    build(
      {
        id: 'ct-circuit-3',
        stage: 5,
        name: 'Two lamps on the bridge',
        story: 'I added a second lamp to this loop, and now they’re both dim!',
        task: 'This loop has two lamps. Make the glow meter read 1 again.',
        hints: [
          'Two lamps in one loop share the push from the cells.',
          'If one cell suits one lamp, how many cells suit two?',
          'Use two cells. Then check the switch and the gap.',
        ],
        success: 'Just right! Two cells for two lamps gives a normal glow.',
        support:
          'Share two biscuits between two friends, and they get one each.',
      },
      { lamps: 2, want: 1, bridges: 'stick,foil,straw' },
      { cells: 1, switch: 'open', bridge: 'stick' },
      { cells: 2, switch: 'closed', bridge: 'foil' },
    ),
    home(
      {
        id: 'ct-home-2',
        stage: 6,
        name: 'The stuck toast',
        story:
          'The baker wants warm toast, but a slice is stuck. Please be careful!',
        task: 'Choose the appliance that gives heat, and the safe thing to do about the stuck toast.',
        hints: [
          'Which appliance turns electricity into heat?',
          'A fork is metal. What do metals do?',
          'Always switch off and unplug first, and let an adult help.',
        ],
        success:
          'Safe and sound. A metal fork could have carried electricity to your hand.',
        support: 'Remember the testing table. Would a fork light the lamp?',
      },
      { need: 'heat', actions: 'poke,adult,water' },
      { appliance: 'fan', action: 'poke' },
      { appliance: 'toaster', action: 'adult' },
    ),
    sort(
      {
        id: 'ct-final',
        stage: 7,
        name: 'The festival switch-on',
        story:
          'The last box of parts! Sort it, and we can light the whole town.',
        task: 'Predict what all four objects do in the test circuit.',
        hints: [
          'Think about the material, not the shape or the size.',
          'Foil looks thin, but what is it made of?',
          'Two of these are metal and two are not.',
        ],
        success: 'Every street is glowing. Happy Festival of Lights!',
        support:
          'Make two piles: “metal” and “not metal”. Then label each pile.',
      },
      { objects: 'foil,rod,spoon,stick' },
      {
        foil: 'insulates',
        rod: 'conducts',
        spoon: 'insulates',
        stick: 'conducts',
      },
      {
        foil: 'conducts',
        rod: 'insulates',
        spoon: 'conducts',
        stick: 'insulates',
      },
    ),
  ],
  reviews: [
    build(
      {
        id: 'ct-circuits-review',
        stage: 4,
        name: 'The clock-tower lamp',
        story:
          'The clock tower is dark. Something in this loop is wrong, maybe more than one thing.',
        task: 'Make the glow meter read 1.',
        hints: [
          'Check the cells, the switch and the gap, one at a time.',
          'With no cell, there is nothing to push the electricity.',
          'One cell, a closed switch and a metal piece will do it.',
        ],
        success: 'Fixed! You checked each part of the loop.',
        support: 'Be a detective. Start at the cell and go all the way round.',
      },
      { lamps: 1, want: 1, bridges: 'ruler,rod,key' },
      { cells: 0, switch: 'open', bridge: 'ruler' },
      { cells: 1, switch: 'closed', bridge: 'key' },
    ),
    sort(
      {
        id: 'ct-materials-review',
        stage: 4,
        name: 'Three more objects',
        story: 'Let’s test three more things from my pocket.',
        task: 'Predict what each object does in the test circuit.',
        hints: [
          'Ask what each one is made of.',
          'Rubber and wood are not metals.',
          'Only one of these three conducts.',
        ],
        success: 'Right again. Only the metal key let electricity through.',
        support:
          'Metals say “come through”. Plastic, wood, rubber and glass say “stop”.',
      },
      { objects: 'band,key,stick' },
      { band: 'conducts', key: 'insulates', stick: 'conducts' },
      { band: 'insulates', key: 'conducts', stick: 'insulates' },
    ),
    home(
      {
        id: 'ct-home-review',
        stage: 4,
        name: 'Music in the square',
        story: 'It’s too quiet in the square. Let’s have some music!',
        task: 'Choose the appliance that gives sound, and the safe way to use it.',
        hints: [
          'Which appliance would you listen to?',
          'Think about what a spilt drink could do.',
          'Water and mains electricity must stay apart.',
        ],
        success: 'Lovely music, and everyone is safe.',
        support:
          'Close your eyes and listen. Which of the four could you hear a song from?',
      },
      { need: 'sound', actions: 'water,wet,away' },
      { appliance: 'torch', action: 'water' },
      { appliance: 'radio', action: 'away' },
    ),
  ],
  bonus: build(
    {
      id: 'ct-bonus',
      stage: 8,
      name: 'The grand arch',
      story:
        'The arch has room for up to three lamps and three cells. Can you design it?',
      task: 'Choose the cells and lamps, and make the glow meter read 3.',
      hints: [
        'More lamps in the loop make each one dimmer.',
        'If three cells share between three lamps, each lamp only has a normal glow.',
        'Give all three cells to a single lamp.',
      ],
      success:
        'What an arch! Three cells and one lamp give the brightest light of all.',
      support:
        'Three biscuits for three friends is one each. Who gets three biscuits?',
    },
    { want: 3, bridges: 'straw,copper' },
    { cells: 1, lamps: 3, switch: 'open', bridge: 'straw' },
    { cells: 3, lamps: 1, switch: 'closed', bridge: 'copper' },
  ),
  misconceptions: {
    'no-cell':
      'There is no cell in the loop, so nothing pushes the electricity round.',
    'open-switch':
      'The switch is open, and that leaves a gap. Electricity needs a loop with no gaps.',
    insulator:
      'The loop looks complete, but that piece is an insulator, so electricity cannot get through it.',
    dim: 'It works, but the glow is too dim. Think about how many cells there are for the lamps in this loop.',
    bright:
      'It works, but the glow is brighter than we need. Try fewer cells for these lamps.',
    'metal-conducts':
      'The test lamp lit up for an object you marked as an insulator. What is that object made of?',
    'blocks-electricity':
      'The test lamp stayed off for an object you marked as a conductor. Which kinds of material block electricity?',
    core: 'Electricity cannot travel through the inside of this wire. Choose a conductor for the middle.',
    sleeve:
      'This wire works, but it is not safe to touch. The outside must be an insulator.',
    'wrong-output':
      'That appliance changes electricity into something else. What does this job need: light, heat, sound or movement?',
    cable:
      'Stop! Pulling the cable can break it and leave bare wires that could give someone an electric shock. Hold the plug, never the cable.',
    unsafe:
      'Stop! That could give someone an electric shock. Water, wet hands and metal tools must stay away from mains electricity.',
  },
  badges: {
    finish: 'Festival Electrician',
    bounceBack: 'Spark of Persistence',
    secure: 'Circuit Expert',
  },
  collectible: 'tiny lantern',
  recap: [
    'Electricity flows only when a circuit is a complete loop with a cell.',
    'More cells make a lamp brighter. More lamps in the same loop make each one dimmer.',
    'Metals conduct electricity. Plastic, rubber, glass and dry wood are insulators.',
  ],
  sceneNotes:
    'The circuit is drawn with its cells, lamps, switch and connecting piece. A glow meter shows a simple model: cells shared between lamps. There is no glow if there is a gap or an insulator.',
  controls: (level) => {
    if (level.mode === 'sort')
      return items(level.goal.objects).map((id) =>
        choice(id, objectNames[id], {
          conducts: 'Conducts',
          insulates: 'Insulates',
        }),
      );
    return controlsFor(level, {
      cells: range('cells', 'Cells', 0, 3),
      lamps: range('lamps', 'Lamps', 1, 3),
      switch: choice('switch', 'Switch', { open: 'Open', closed: 'Closed' }),
      bridge: choice(
        'bridge',
        'Fill the gap with',
        pickOptions(objectNames, items(level.goal.bridges)),
      ),
      core: choice(
        'core',
        'Inside of the wire',
        pickOptions(objectNames, items(level.goal.inside)),
      ),
      sleeve: choice(
        'sleeve',
        'Outside of the wire',
        pickOptions(objectNames, items(level.goal.outside)),
      ),
      appliance: choice('appliance', 'Appliance', applianceNames),
      action: choice(
        'action',
        'What to do',
        pickOptions(SAFETY, items(level.goal.actions)),
      ),
    });
  },
  evaluate: (level, setup) => {
    if (level.mode === 'home' && setup.action === 'cord') return no('cable');
    if (level.mode === 'home')
      return firstDifference(setup, level.solution, {
        action: 'unsafe',
        appliance: 'wrong-output',
      });
    if (level.mode === 'wire') {
      if (!OBJECTS[setup.core].conducts) return no('core');
      return OBJECTS[setup.sleeve].conducts ? no('sleeve') : yes;
    }
    if (level.mode === 'sort') {
      for (const id of items(level.goal.objects))
        if ((setup[id] === 'conducts') !== OBJECTS[id].conducts)
          return no(
            OBJECTS[id].conducts ? 'metal-conducts' : 'blocks-electricity',
          );
      return yes;
    }
    const made = circuit(level, setup);
    if (made.cells === 0) return no('no-cell');
    if (made.switch === 'open') return no('open-switch');
    if (made.glow === 0) return no('insulator');
    const want = Number(level.goal.want);
    if (made.glow === want) return yes;
    return no(made.glow < want ? 'dim' : 'bright');
  },
  describe: (level, setup, tested = false) => {
    if (level.mode === 'home')
      return `Job: we need ${level.goal.need}. Your choice: ${applianceNames[setup.appliance].toLowerCase()}. ${SAFETY[setup.action]}.`;
    if (level.mode === 'wire')
      return `A cut-away wire. Inside: ${objectNames[setup.core].toLowerCase()}. Outside: ${objectNames[setup.sleeve].toLowerCase()}.`;
    if (level.mode === 'sort')
      return `Your predictions: ${items(level.goal.objects)
        .map((id) => `${objectNames[id].toLowerCase()} ${setup[id]}`)
        .join('; ')}.`;
    const made = circuit(level, setup);
    const description = `One loop with ${made.cells} ${made.cells === 1 ? 'cell' : 'cells'} and ${made.lamps} ${made.lamps === 1 ? 'lamp' : 'lamps'}. The switch is ${made.switch}. In the gap: ${objectNames[made.bridge].toLowerCase()}.`;
    return (
      description +
      (tested
        ? ` Glow meter: ${glowReading(made.glow)}. ${made.glow > 0 ? 'The lamps light up.' : 'The lamps stay off.'}`
        : ` Target glow: ${level.goal.want}. The circuit has not been tested.`)
    );
  },
};
