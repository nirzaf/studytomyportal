import { controlsFor, firstDifference, levelsFor } from './level';
import {
  choice,
  no,
  range,
  yes,
  type GameDefinition,
  type Setup,
} from './types';

export const MATERIALS: Readonly<
  Record<string, { name: string; shape: string; flow: string; squash: string }>
> = {
  juice: { name: 'Juice', shape: 'container', flow: 'yes', squash: 'no' },
  air: { name: 'Air', shape: 'fills', flow: 'yes', squash: 'yes' },
  grain: { name: 'One grain of sand', shape: 'own', flow: 'no', squash: 'no' },
  oil: { name: 'Cooking oil', shape: 'container', flow: 'yes', squash: 'no' },
};
const CONTENTS: Readonly<Record<string, string>> = {
  water: 'Water',
  wood: 'Wooden block',
  air: 'Air',
};
const WARMTH: Readonly<Record<string, string>> = {
  cold: 'Cold',
  mild: 'Mild',
  hot: 'Hot',
};
const WIND: Readonly<Record<string, string>> = {
  still: 'Still air',
  breeze: 'Light breeze',
  strong: 'Strong wind',
};
const AIR: Readonly<Record<string, string>> = {
  dry: 'Dry air',
  damp: 'Air full of water vapour',
};
const STEPS: Readonly<Record<string, string>> = {
  evaporate: 'Water evaporates',
  condense: 'Water vapour condenses',
  rain: 'Rain falls',
  flow: 'Rivers carry water to the sea',
};
const FORMS: Readonly<Record<string, string>> = {
  vapour: 'Invisible water vapour (gas)',
  drops: 'Tiny drops of liquid water',
  ice: 'Solid ice',
};

/** Hours needed to dry a towel in this model. */
export function dryingTime(setup: Setup): number {
  const warmth = { cold: 3, mild: 2, hot: 1 }[String(setup.warmth)] ?? 3;
  const wind = { still: 3, breeze: 2, strong: 1 }[String(setup.wind)] ?? 3;
  return warmth * wind * (setup.spread === 'open' ? 1 : 2);
}
export const plungerStop = (setup: Setup) =>
  setup.contents === 'air' ? Number(setup.plunger) : 20;

const scan = levelsFor('properties', 'scan');
const syringe = levelsFor('properties', 'syringe');
const dry = levelsFor('cycle', 'dry');
const mirror = levelsFor('cycle', 'mirror');
const loop = levelsFor('cycle', 'loop');
const kettle = levelsFor('cycle', 'kettle');

export const weatherWorkshop: GameDefinition = {
  id: 'weather-workshop',
  title: 'The Weather Workshop',
  genre: 'Science lab simulation',
  setting: 'A workshop in the clouds, where weather is made by hand.',
  role: 'Weather maker',
  guide: {
    name: 'Gale',
    description: 'a cheerful weather balloon with a basket full of tools',
  },
  intro: [
    'Up here! I’m Gale, and this is the Weather Workshop.',
    'We make puddles, breezes and clouds. For that, we need to know our solids, liquids and gases.',
    'The rain machine has stopped. Learn how each material behaves, then get the water moving again.',
  ],
  mission: 'Test materials and restart the water cycle.',
  testLabel: 'Run the workshop',
  skills: [
    {
      id: 'properties',
      label: 'Compare solids, liquids and gases',
      objective:
        'Compare the shape, flow and compressibility of solids, liquids and gases.',
      mechanic:
        'Set a scanner to match a material, and push a plunger into a sealed syringe.',
      evidence: 'All three properties match the material.',
    },
    {
      id: 'cycle',
      label: 'Move water around the water cycle',
      objective:
        'Relate evaporation and condensation to drying puddles and the water cycle.',
      mechanic:
        'Set the weather for drying, make droplets and put the cycle in order.',
      evidence:
        'Chooses conditions that make water evaporate or condense when it is needed.',
    },
  ],
  levels: [
    scan(
      {
        id: 'ww-tutorial',
        stage: 2,
        name: 'Scan the juice',
        story:
          'My scanner tells the workshop how a material behaves. Let’s set it for juice.',
        task: 'Set the scanner to describe juice in a sealed container.',
        hints: [
          'Pour juice from a tall glass into a bowl. What happens to its shape?',
          'It flows, so you can pour it.',
          'The particles in a liquid are close together, so it cannot be squashed.',
        ],
        success:
          'Scanned! Liquids flow and take the shape of their container, but they can’t be squashed.',
        support:
          'Think of a full, sealed bottle of water. Can you squeeze the water into half the space?',
      },
      { material: 'juice' },
      { shape: 'own', flow: 'no', squash: 'yes' },
      { shape: 'container', flow: 'yes', squash: 'no' },
    ),
    dry(
      {
        id: 'ww-guided',
        stage: 3,
        name: 'The soggy towel',
        story:
          'This towel is dripping, and I need it in one hour. How can we make the water evaporate quickly?',
        task: 'Set the weather and hang the towel so it dries in one hour.',
        hints: [
          'Water evaporates faster when it is warm.',
          'Moving air carries water vapour away.',
          'A folded towel hides the wet parts. Open it out.',
        ],
        success:
          'Dry in an hour! Warmth, wind and lots of open surface all helped.',
        support:
          'Think of the best day for drying washing. Is it cold and still, or warm and windy?',
      },
      { limit: 1 },
      { warmth: 'cold', wind: 'still', spread: 'folded' },
      { warmth: 'hot', wind: 'strong', spread: 'open' },
    ),
    scan(
      {
        id: 'ww-scan-2',
        stage: 4,
        name: 'Scan the air',
        story: 'You can’t see this one, but it’s in the jar. It’s air!',
        task: 'Set the scanner to describe air in a sealed container.',
        hints: [
          'Air does not stay at the bottom of the jar.',
          'A gas spreads out until it fills all the space.',
          'There are big spaces between the particles, so they can be pushed closer.',
        ],
        success:
          'Perfect. A gas fills its container, flows and can be squashed.',
        support:
          'Blow up a balloon in your mind. The air reaches every part, and you can squeeze it.',
      },
      { material: 'air' },
      { shape: 'container', flow: 'no', squash: 'no' },
      { shape: 'fills', flow: 'yes', squash: 'yes' },
    ),
    mirror(
      {
        id: 'ww-mirror',
        stage: 4,
        name: 'Droplets on demand',
        story:
          'I need tiny drops of water on this glass, but I’m not allowed to pour any on.',
        task: 'Choose the air and set the temperature of the glass so droplets form on it. The glass needs to be 10 °C or colder.',
        hints: [
          'The water has to come from somewhere. Which air has water in it?',
          'Water vapour turns back into liquid when it cools.',
          'Use air full of water vapour and a cold glass.',
        ],
        success:
          'Look at those drops! Water vapour cooled on the glass and condensed.',
        support:
          'Think of a cold drink on a warm day. The outside gets wet, even though nothing has spilt.',
      },
      { cold: 10 },
      { air: 'dry', glass: 50 },
      { air: 'damp', glass: 5 },
    ),
    syringe(
      {
        id: 'ww-syringe',
        stage: 4,
        name: 'The springy seat',
        story:
          'My workshop chair needs a springy cushion. I’ll use a sealed syringe with 20 millilitres inside.',
        task: 'Choose what to seal inside, then push the plunger so it takes up exactly 10 ml.',
        hints: [
          'Only one of these can be squashed into a smaller space.',
          'Solids and liquids have particles that are already close together.',
          'Seal in air, then push the plunger to 10 ml.',
        ],
        success:
          'Boing! Air can be squashed from 20 ml to 10 ml, so it makes a springy seat.',
        support:
          'Imagine a crowded lift and an empty hall. Where could people squeeze closer together?',
      },
      { target: 10 },
      { contents: 'water', plunger: 20 },
      { contents: 'air', plunger: 10 },
    ),
    loop(
      {
        id: 'ww-loop',
        stage: 5,
        name: 'Restart the rain machine',
        story:
          'The rain machine has three stages, and they’re all in a muddle.',
        task: 'The Sun is warming the sea. Put the next three stages in order.',
        hints: [
          'Warm water at the surface of the sea changes state first.',
          'High up, the air is cooler. What happens to the water vapour there?',
          'Clouds must form before rain can fall.',
        ],
        success: 'The machine is running! Evaporate, condense, then rain.',
        support:
          'Follow one drop. Up it goes, it cools down, then down it comes.',
      },
      {},
      { one: 'rain', two: 'evaporate', three: 'condense' },
      { one: 'evaporate', two: 'condense', three: 'rain' },
    ),
    scan(
      {
        id: 'ww-scan-3',
        stage: 6,
        name: 'The sand puzzle',
        story:
          'Sand pours like water. Does that make it a liquid? Let’s scan just one grain.',
        task: 'Set the scanner to describe one grain of sand.',
        hints: [
          'Imagine one grain under a magnifying glass. It looks like a tiny rock.',
          'Does one grain change shape when you move it to another pot?',
          'A single grain keeps its shape and does not flow.',
        ],
        success:
          'Sand is a solid. It pours because it is lots of tiny solid grains.',
        support:
          'A box of marbles pours too, but each marble is still a hard, solid ball.',
      },
      { material: 'grain' },
      { shape: 'container', flow: 'yes', squash: 'yes' },
      { shape: 'own', flow: 'no', squash: 'no' },
    ),
    kettle(
      {
        id: 'ww-final',
        stage: 7,
        name: 'The mystery of the mist',
        story:
          'A grown-up is boiling the kettle. What’s in the clear gap by the spout, in the white mist and on the cold window?',
        task: 'Label the water in all three places.',
        hints: [
          'Can you see a gas such as water vapour?',
          'If you can see the white mist, it cannot be invisible water vapour.',
          'The clear gap is water vapour. When it cools, it turns into tiny drops.',
        ],
        success:
          'Mystery solved! The mist is tiny liquid drops, just like a cloud.',
        support:
          'You can see your breath on a cold day because tiny drops form in the air.',
      },
      {},
      { gap: 'drops', mist: 'vapour', window: 'ice' },
      { gap: 'vapour', mist: 'drops', window: 'drops' },
    ),
  ],
  reviews: [
    scan(
      {
        id: 'ww-properties-review',
        stage: 4,
        name: 'Scan the oil',
        story:
          'One more scan. This is cooking oil. It’s thick, but how does it behave?',
        task: 'Set the scanner to describe cooking oil in a sealed container.',
        hints: [
          'Tip the bottle. Does the oil keep its shape?',
          'It flows slowly, but it still flows.',
          'It behaves like juice.',
        ],
        success:
          'Oil is a liquid. Thick liquids flow slowly, but they still flow.',
        support: 'Think of honey on toast. It’s slow, but it spreads.',
      },
      { material: 'oil' },
      { shape: 'fills', flow: 'no', squash: 'yes' },
      { shape: 'container', flow: 'yes', squash: 'no' },
    ),
    loop(
      {
        id: 'ww-cycle-review',
        stage: 4,
        name: 'Round we go again',
        story:
          'Rain is falling on the hills this time. What happens after that?',
        task: 'Start with the rain on the hills. Put the next three stages in order.',
        hints: [
          'Water runs downhill.',
          'At the sea, the Sun warms the water.',
          'Water vapour rises and cools at the end.',
        ],
        success: 'It’s a cycle, so you can start anywhere and still go round.',
        support: 'Draw a circle in the air: hills, sea, sky, and back again.',
      },
      { from: 'hills' },
      { one: 'condense', two: 'rain', three: 'flow' },
      { one: 'flow', two: 'evaporate', three: 'condense' },
    ),
  ],
  bonus: dry(
    {
      id: 'ww-bonus',
      stage: 8,
      name: 'The winter wash',
      story:
        'It’s a cold day, and the heater is off. Can we still dry the towel in three hours?',
      task: 'The weather stays cold. Set the wind and hang the towel so it dries in three hours.',
      hints: [
        'We cannot use warmth, so use the other two helpers.',
        'Strong wind carries water vapour away.',
        'Open the towel out as well.',
      ],
      success:
        'Dry! Water can evaporate on a cold day too, especially when it is windy.',
      support:
        'Puddles dry up in winter as well. It just takes longer without wind.',
    },
    { limit: 3, cold: 'yes' },
    { warmth: 'hot', wind: 'still', spread: 'folded' },
    { warmth: 'cold', wind: 'strong', spread: 'open' },
  ),
  misconceptions: {
    shape:
      'The shape setting does not match. Does this material keep its own shape, take the shape of the container, or spread out to fill it all?',
    flow: 'Check whether it flows. Could you pour just this material from one pot to another?',
    squash:
      'Check the squash setting. Only gases have big spaces between their particles, so only gases squash easily.',
    'cannot-squash':
      'The plunger would not move. The particles in solids and liquids are already close together.',
    plunger:
      'You chose the right material. Now push the plunger to the mark in the instructions.',
    'dry-cold':
      'It is still damp. Water evaporates more slowly when it is cooler.',
    'dry-still':
      'It is still damp. The air around the towel is full of water vapour, and nothing is moving it away quickly.',
    'dry-folded':
      'The outside is dry, but the folds are wet. Water evaporates from surfaces that touch the air.',
    'not-cold':
      'Today’s weather has to stay cold. Which other two things can help?',
    'no-vapour':
      'No drops formed, because dry air has very little water vapour in it to condense.',
    'glass-warm':
      'The glass was too warm, so the water stayed as vapour. Vapour has to cool to condense.',
    'cycle-order':
      'The machine got stuck. Follow one drop of water from where it is now. What must happen before the next stage can start?',
    'mist-gas':
      'Water vapour is invisible. If you can see white mist, you are seeing something else.',
    form: 'Look at that label again. Water vapour leaves the kettle, then cools and turns into liquid drops.',
  },
  badges: {
    finish: 'Weather Maker',
    bounceBack: 'Try-again Breeze',
    secure: 'Water Cycle Expert',
  },
  collectible: 'raindrop',
  recap: [
    'Solids keep their shape. Liquids take the shape of their container. Gases spread out to fill it.',
    'Gases can be squashed, because there are big spaces between their particles.',
    'Water evaporates, condenses into clouds and falls as rain, again and again.',
  ],
  sceneNotes:
    'Each machine shows its result: particles in a jar, a plunger that stops when it cannot squash the contents, a towel with a drying clock, droplets on glass, and a landscape for the water cycle.',
  controls: (level) =>
    controlsFor(level, {
      shape: choice('shape', 'Its shape', {
        own: 'Keeps its own shape',
        container: 'Takes the shape of the bottom of its container',
        fills: 'Spreads out to fill its whole container',
      }),
      flow: choice('flow', 'Can it flow?', {
        yes: 'It flows',
        no: 'It does not flow',
      }),
      squash: choice('squash', 'Can it be squashed?', {
        yes: 'It can be squashed smaller',
        no: 'It cannot be squashed smaller',
      }),
      contents: choice('contents', 'Seal inside', CONTENTS),
      plunger: range('plunger', 'Push the plunger to', 5, 20, 5, ' ml'),
      warmth: choice('warmth', 'Warmth', WARMTH),
      wind: choice('wind', 'Wind', WIND),
      spread: choice('spread', 'Towel', {
        folded: 'Folded up',
        open: 'Opened out',
      }),
      air: choice('air', 'Air', AIR),
      glass: range('glass', 'Glass temperature', 5, 50, 5, ' °C'),
      one: choice('one', 'Stage 1', STEPS),
      two: choice('two', 'Stage 2', STEPS),
      three: choice('three', 'Stage 3', STEPS),
      gap: choice('gap', 'Clear gap by the spout', FORMS),
      mist: choice('mist', 'White mist', FORMS),
      window: choice('window', 'Cold window', FORMS),
    }),
  evaluate: (level, setup) => {
    switch (level.mode) {
      case 'scan':
        return firstDifference(setup, level.solution, {
          shape: 'shape',
          flow: 'flow',
          squash: 'squash',
        });
      case 'syringe':
        if (setup.contents !== 'air') return no('cannot-squash');
        return Number(setup.plunger) === level.goal.target
          ? yes
          : no('plunger');
      case 'mirror':
        if (setup.air === 'dry') return no('no-vapour');
        return Number(setup.glass) <= Number(level.goal.cold)
          ? yes
          : no('glass-warm');
      case 'loop':
        return firstDifference(setup, level.solution, 'cycle-order');
      case 'kettle':
        if (setup.mist === 'vapour') return no('mist-gas');
        return firstDifference(setup, level.solution, 'form');
      default:
        if (level.goal.cold && setup.warmth !== 'cold') return no('not-cold');
        if (dryingTime(setup) <= Number(level.goal.limit)) return yes;
        if (setup.spread === 'folded') return no('dry-folded');
        return no(setup.wind === 'strong' ? 'dry-cold' : 'dry-still');
    }
  },
  describe: (level, setup) => {
    switch (level.mode) {
      case 'scan':
        return `In the scanner: ${MATERIALS[level.goal.material].name.toLowerCase()} in a sealed container.`;
      case 'syringe':
        return `A sealed syringe holds ${setup.contents === 'wood' ? 'a 20 ml wooden block' : `20 ml of ${CONTENTS[setup.contents].toLowerCase()}`}. You will push the plunger towards ${setup.plunger} ml.`;
      case 'mirror':
        return `${AIR[setup.air]} is next to glass at ${setup.glass} °C.`;
      case 'loop':
        return `Starting at the ${level.goal.from === 'hills' ? 'hills, where rain is falling' : 'warm sea'}. Your order: ${[setup.one, setup.two, setup.three].map((step) => STEPS[step].toLowerCase()).join('; ')}.`;
      case 'kettle':
        return 'A kettle by a cold window. There is a clear gap at the spout, then white mist, then drops on the window.';
      default:
        return `${WARMTH[setup.warmth]} weather, ${WIND[setup.wind].toLowerCase()}, towel ${setup.spread === 'open' ? 'opened out' : 'folded up'}. The towel must dry in ${level.goal.limit} ${level.goal.limit === 1 ? 'hour' : 'hours'}.`;
    }
  },
};
