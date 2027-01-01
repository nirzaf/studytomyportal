import {
  choice,
  no,
  yes,
  type GameDefinition,
  type Level,
  type Setup,
} from './types';

export const WATER_STATES = {
  solid: 'Solid',
  liquid: 'Liquid',
  gas: 'Gas',
} as const;
export type WaterState = keyof typeof WATER_STATES;

export const CHANGES = {
  melting: { label: 'Melting', from: 'solid', to: 'liquid', energy: 'warm' },
  freezing: { label: 'Freezing', from: 'liquid', to: 'solid', energy: 'cool' },
  evaporation: {
    label: 'Evaporation',
    from: 'liquid',
    to: 'gas',
    energy: 'warm',
  },
  condensation: {
    label: 'Condensation',
    from: 'gas',
    to: 'liquid',
    energy: 'cool',
  },
} as const satisfies Record<
  string,
  { label: string; from: WaterState; to: WaterState; energy: 'warm' | 'cool' }
>;
export type Change = keyof typeof CHANGES;

const isChange = (value: unknown): value is Change =>
  typeof value === 'string' && Object.hasOwn(CHANGES, value);
const isState = (value: unknown): value is WaterState =>
  typeof value === 'string' && Object.hasOwn(WATER_STATES, value);

const stops = (setup: Setup) =>
  Object.keys(setup)
    .filter((key) => key.startsWith('step'))
    .sort();
const clues = (level: Level) =>
  Object.keys(level.goal)
    .filter((key) => key.startsWith('clue'))
    .sort();

/** Follows a route until a change does not match Dew's state. */
export function travel(
  level: Level,
  setup: Setup,
): { path: readonly WaterState[]; stuckAt: number | null } {
  const from = level.goal.from;
  const path: WaterState[] = [isState(from) ? from : 'liquid'];
  for (const [index, key] of stops(setup).entries()) {
    const value = setup[key];
    const change = isChange(value) ? CHANGES[value] : undefined;
    if (!change || change.from !== path[path.length - 1])
      return { path, stuckAt: index };
    path.push(change.to);
  }
  return { path, stuckAt: null };
}

const changeLabels = Object.fromEntries(
  Object.entries(CHANGES).map(([key, { label }]) => [key, label]),
);

const changeLevel = (
  level: Omit<Level, 'skill' | 'mode' | 'goal' | 'start' | 'solution'>,
  answer: Change,
  start: Setup,
): Level => ({
  ...level,
  skill: 'changes',
  mode: 'change',
  goal: { from: CHANGES[answer].from, to: CHANGES[answer].to, answer },
  start,
  solution: { energy: CHANGES[answer].energy, change: answer },
});

const identifyLevel = (
  level: Omit<Level, 'skill' | 'mode' | 'goal' | 'start' | 'solution'>,
  items: readonly (readonly [string, WaterState])[],
  start: readonly WaterState[],
): Level => ({
  ...level,
  skill: 'states',
  mode: 'identify',
  goal: Object.fromEntries(
    items.flatMap(([text, state], i) => [
      [`clue${i + 1}`, text],
      [`answer${i + 1}`, state],
    ]),
  ),
  start: Object.fromEntries(start.map((state, i) => [`state${i + 1}`, state])),
  solution: Object.fromEntries(
    items.map(([, state], i) => [`state${i + 1}`, state]),
  ),
});

const routeLevel = (
  level: Omit<Level, 'skill' | 'mode' | 'goal' | 'start' | 'solution'>,
  from: WaterState,
  to: WaterState,
  route: readonly Change[],
  start: readonly Change[],
  visit?: WaterState | 'all',
): Level => {
  const fill = (values: readonly Change[]) =>
    Object.fromEntries(values.map((value, i) => [`step${i + 1}`, value]));
  return {
    ...level,
    skill: 'routes',
    mode: 'route',
    goal: visit ? { from, to, visit } : { from, to },
    start: fill(start),
    solution: fill(route),
  };
};

export const dropletJourney: GameDefinition = {
  id: 'droplet-journey',
  title: 'Dew’s Great Journey',
  genre: 'Adventure and simulation',
  setting:
    'A small world with a snowy peak, a sunny pool and a wide sky, all joined by the changes of state.',
  role: 'Weather guide',
  guide: {
    name: 'Dew',
    description: 'a curious water character who can be solid, liquid or gas',
  },
  intro: [
    'Hello! I’m Dew, and I’m made of water. Sometimes I’m ice, sometimes I flow, and sometimes nobody can see me at all.',
    'I want to visit the snowy peak, the sunny pool and the open sky. To travel, I have to change state.',
    'You control the warming and cooling. Will you be my weather guide?',
  ],
  mission: 'Guide Dew around the world by choosing the right changes of state.',
  testLabel: 'Try it with Dew',
  skills: [
    {
      id: 'states',
      label: 'Spot solid, liquid and gas',
      objective: 'Identify water as a solid, a liquid or a gas.',
      mechanic: 'Match three sightings of water to the right place on the map.',
      evidence: 'Sorts all three sightings on the first test.',
    },
    {
      id: 'changes',
      label: 'Name each change of state',
      objective:
        'Name melting, freezing, evaporation and condensation using the starting and ending states.',
      mechanic: 'Choose warming or cooling, then name the change it causes.',
      evidence: 'Matches the energy change and the name together.',
    },
    {
      id: 'routes',
      label: 'Link changes into a journey',
      objective:
        'Name melting, freezing, evaporation and condensation using the starting and ending states.',
      mechanic:
        'Plan a route where every change begins where the last one ended.',
      evidence: 'Plans a complete route that Dew can follow.',
    },
  ],
  levels: [
    changeLevel(
      {
        id: 'dj-tutorial',
        stage: 2,
        name: 'Wake up, Dew',
        story:
          'Brrr! I’m ice, stuck to a snowy rock. I want to flow down to the stream.',
        task: 'Turn Dew from a solid into a liquid. Choose warm or cool, then name the change.',
        hints: [
          'What happens to an ice cube in a warm room?',
          'Choose warming.',
          'Solid to liquid is called melting.',
        ],
        success:
          'I’m flowing! Warming changed solid ice into liquid water. That’s melting.',
        support:
          'Picture an ice lolly on a hot day. It drips because it is melting.',
      },
      'melting',
      { energy: 'cool', change: 'freezing' },
    ),
    changeLevel(
      {
        id: 'dj-guided',
        stage: 3,
        name: 'The frozen slide',
        story:
          'I’m a puddle by the slide, and it’s getting colder. I’d like to be ice again.',
        task: 'Turn Dew from a liquid into a solid.',
        hints: [
          'This change goes the opposite way to melting.',
          'Choose cooling.',
          'Liquid to solid is called freezing.',
        ],
        success:
          'Solid again! Cooling changed liquid water into ice. That’s freezing.',
        support:
          'Think of filling an ice-cube tray. The water goes in as a liquid and comes out solid.',
      },
      'freezing',
      { energy: 'warm', change: 'evaporation' },
    ),
    identifyLevel(
      {
        id: 'dj-states-1',
        stage: 4,
        name: 'Where is Dew?',
        story:
          'I’ve left clues around the kitchen. Can you tell what state I’m in?',
        task: 'Choose solid, liquid or gas for each clue.',
        hints: [
          'Ask whether the water keeps its own shape, flows or cannot be seen.',
          'A solid keeps its own shape. A liquid takes the shape of its container.',
          'Water you cannot see, mixed with the air, is a gas.',
        ],
        success:
          'You found me three times. Ice is solid, flowing water is liquid and invisible vapour is gas.',
        support:
          'Solid: you can pick it up and it keeps its shape. Liquid: you can pour it. Gas: it spreads out in the air.',
      },
      [
        ['Water filling the shape of a jug', 'liquid'],
        ['Invisible water mixed with the air', 'gas'],
        ['A hard ice cube on a plate', 'solid'],
      ],
      ['solid', 'solid', 'solid'],
    ),
    changeLevel(
      {
        id: 'dj-changes-1',
        stage: 4,
        name: 'The shrinking puddle',
        story:
          'I’m a puddle in the sunshine. I’m not boiling, but there is less of me every hour!',
        task: 'Turn Dew from a liquid into a gas.',
        hints: [
          'Dew is leaving the surface of the puddle and mixing with the air.',
          'The sunshine is warming the puddle.',
          'Liquid to gas at the surface is called evaporation.',
        ],
        success:
          'Up I go! Water evaporated from the surface, and the puddle never had to boil.',
        support:
          'Think of wet hair drying. The water has not vanished. It has gone into the air.',
      },
      'evaporation',
      { energy: 'cool', change: 'melting' },
    ),
    routeLevel(
      {
        id: 'dj-routes-1',
        stage: 5,
        name: 'From the peak to the sky',
        story: 'I’m ice on the snowy peak. Can you plan my trip to the sky?',
        task: 'Plan two changes to take Dew from solid to gas.',
        hints: [
          'Dew has to become a liquid first.',
          'The second change must begin with a liquid.',
          'Melt first, then evaporate.',
        ],
        success: 'Solid, liquid, gas! I melted, then evaporated into the air.',
        support:
          'Draw three stepping stones: solid, liquid, gas. Move Dew one stone at a time.',
      },
      'solid',
      'gas',
      ['melting', 'evaporation'],
      ['evaporation', 'melting'],
    ),
    identifyLevel(
      {
        id: 'dj-states-2',
        stage: 5,
        name: 'Tricky sightings',
        story: 'These are harder. Look closely, because I like to hide!',
        task: 'Choose solid, liquid or gas for each clue.',
        hints: [
          'Frost is made of tiny pieces of ice.',
          'Drops can run down the glass, so they flow.',
          'If water is above a drying puddle and you cannot see it, it is a gas.',
        ],
        success:
          'Frost is solid, the drops are liquid and the vapour is a gas. Great detective work!',
        support:
          'Touch test: frost feels hard and cold, drops wet your finger, and you cannot see or hold water vapour.',
      },
      [
        ['Drops on the outside of a cold glass', 'liquid'],
        ['Hard frost on a window', 'solid'],
        ['Invisible vapour above a drying puddle', 'gas'],
      ],
      ['gas', 'gas', 'gas'],
    ),
    changeLevel(
      {
        id: 'dj-changes-2',
        stage: 6,
        name: 'The mystery drops',
        story:
          'I’m invisible in the air. There’s a cold glass on the table, and nobody has spilled a drop.',
        task: 'Turn Dew from a gas into a liquid on the outside of the glass.',
        hints: [
          'The water starts in the air next to the glass.',
          'The cold glass cools that air.',
          'Gas to liquid is called condensation.',
        ],
        success:
          'Plip! The cold glass cooled the air, and I condensed into drops. I didn’t leak through the glass.',
        support:
          'Think of a bathroom mirror after a bath. Vapour in the air meets a cool surface and turns to drops.',
      },
      'condensation',
      { energy: 'warm', change: 'evaporation' },
    ),
    routeLevel(
      {
        id: 'dj-routes-2',
        stage: 7,
        name: 'The grand journey',
        story:
          'This is the big one! I start as ice, fly through the sky and land as a raindrop.',
        task: 'Plan three changes to take Dew from solid to gas, then back to liquid.',
        hints: [
          'Begin with a change that starts from a solid.',
          'Dew needs to be a gas after the second change.',
          'The last change is gas to liquid.',
        ],
        success:
          'What a trip! I melted, evaporated and then condensed. I was water the whole time.',
        support:
          'Say the states out loud: solid, liquid, gas, liquid. Then name the change between each pair.',
      },
      'solid',
      'liquid',
      ['melting', 'evaporation', 'condensation'],
      ['freezing', 'condensation', 'melting'],
      'gas',
    ),
  ],
  reviews: [
    identifyLevel(
      {
        id: 'dj-states-review',
        stage: 5,
        name: 'More hiding places',
        story: 'I’ve found three new hiding places. Ready to look again?',
        task: 'Choose solid, liquid or gas for each clue.',
        hints: [
          'Water vapour is invisible. If you can see mist, you are seeing tiny drops.',
          'An icicle keeps its shape.',
          'Mist is liquid, the icicle is solid and the vapour is a gas.',
        ],
        success:
          'You got them all. Mist looks like a gas, but it is lots of tiny liquid drops.',
        support:
          'Ask: can I see it? If water in the air is truly a gas, you cannot see it.',
      },
      [
        ['White mist you can see above a kettle', 'liquid'],
        ['An icicle hanging from a roof', 'solid'],
        ['Water vapour in the air around you', 'gas'],
      ],
      ['gas', 'liquid', 'solid'],
    ),
    changeLevel(
      {
        id: 'dj-changes-review',
        stage: 6,
        name: 'Washing day',
        story:
          'I’m soaked into a wet T-shirt on the washing line. It’s a warm day.',
        task: 'Turn Dew from a liquid into a gas so the T-shirt can dry.',
        hints: [
          'The T-shirt dries as water moves into the air.',
          'The warm day is warming the water.',
          'Liquid to gas is evaporation.',
        ],
        success: 'The T-shirt is dry! I evaporated into the air.',
        support:
          'Dry does not mean gone. The water is now in the air as a gas.',
      },
      'evaporation',
      { energy: 'cool', change: 'condensation' },
    ),
    routeLevel(
      {
        id: 'dj-routes-review',
        stage: 6,
        name: 'From the sky to the ice rink',
        story: 'I’m vapour in the sky. I’d love to end up on the ice rink.',
        task: 'Plan two changes to take Dew from gas to solid, visiting liquid on the way.',
        hints: [
          'Start with a change that begins with a gas.',
          'After condensing, Dew is a liquid.',
          'Condense first, then freeze.',
        ],
        success: 'Gas, liquid, solid. I condensed, then froze. Time to skate!',
        support:
          'Both changes need cooling. First cool the gas to a liquid, then cool the liquid to a solid.',
      },
      'gas',
      'solid',
      ['condensation', 'freezing'],
      ['freezing', 'condensation'],
    ),
  ],
  bonus: routeLevel(
    {
      id: 'dj-bonus',
      stage: 8,
      name: 'All the way round',
      story:
        'I’m liquid in the pool. Can I visit the sky and the snowy peak, then come home?',
      task: 'Use all four changes so Dew visits gas and solid, then finishes as a liquid.',
      hints: [
        'There is more than one route that works.',
        'Each change must begin where the last one ended.',
        'Try evaporating, condensing, freezing and then melting.',
      ],
      success: 'Home again! I used all four changes, and I’m still water.',
      support:
        'Do one round trip at a time: liquid to gas and back, then liquid to solid and back.',
    },
    'liquid',
    'liquid',
    ['evaporation', 'condensation', 'freezing', 'melting'],
    ['melting', 'melting', 'melting', 'melting'],
    'all',
  ),
  misconceptions: {
    'wrong-energy':
      'You’ve named the right change, but the temperature is going the wrong way. Does this change need warming or cooling?',
    'wrong-both':
      'Neither part fits yet. Start with the weather: would warming or cooling cause this change?',
    'wrong-name':
      'The temperature is going the right way. Now check the name: say the starting state, then the ending state.',
    'reversed-change':
      'That would take Dew the opposite way. Look at the starting state again.',
    'gas-confusion':
      'Check the clue about seeing the water. Water vapour is an invisible gas.',
    'shape-confusion':
      'Check whether the water keeps its own shape or flows to fit its container.',
    'route-blocked':
      'Dew got stuck. Each change has to begin with the state Dew is in at that moment.',
    'wrong-destination':
      'Every step worked, but Dew ended up in the wrong place. Check the last state.',
    'missed-stop':
      'Dew got home but missed part of the journey. Read which states to visit.',
  },
  badges: {
    finish: 'Weather Guide',
    bounceBack: 'Try Another Route',
    secure: 'Changes of State Expert',
  },
  collectible: 'snowflake',
  recap: [
    'Ice is solid water. Liquid water flows. Water vapour is an invisible gas.',
    'Warming can cause melting and evaporation. Cooling can cause freezing and condensation.',
    'Water can evaporate from its surface without boiling.',
  ],
  sceneNotes:
    'Three places on a map: snowy peak for solid, pool for liquid and open sky for gas, with no cloud because clouds are liquid drops. Dew changes shape and moves along the arrows. Particle dots show the state: packed in rows, close together, or spread apart.',
  controls(level) {
    if (level.mode === 'identify')
      return clues(level).map((key, i) =>
        choice(`state${i + 1}`, String(level.goal[key]), WATER_STATES),
      );
    if (level.mode === 'change')
      return [
        choice('energy', 'Weather', {
          warm: 'Warm Dew up',
          cool: 'Cool Dew down',
        }),
        choice('change', 'Name of the change', changeLabels),
      ];
    return stops(level.start).map((key, i) =>
      choice(key, `Change ${i + 1}`, changeLabels),
    );
  },
  evaluate(level, setup) {
    const { goal } = level;
    if (level.mode === 'identify') {
      for (const [i] of clues(level).entries()) {
        const given = setup[`state${i + 1}`];
        const answer = goal[`answer${i + 1}`];
        if (given !== answer)
          return no(
            given === 'gas' || answer === 'gas'
              ? 'gas-confusion'
              : 'shape-confusion',
          );
      }
      return yes;
    }
    if (level.mode === 'change') {
      const answer = isChange(goal.answer) ? CHANGES[goal.answer] : undefined;
      const right = setup.change === goal.answer;
      const energy = setup.energy === answer?.energy;
      if (right) return energy ? yes : no('wrong-energy');
      const given = isChange(setup.change) ? CHANGES[setup.change] : undefined;
      if (given?.from === answer?.to && given?.to === answer?.from)
        return no('reversed-change');
      return no(energy ? 'wrong-name' : 'wrong-both');
    }
    const { path, stuckAt } = travel(level, setup);
    if (stuckAt !== null) return no('route-blocked');
    if (path[path.length - 1] !== goal.to) return no('wrong-destination');
    const middle = path.slice(1, -1);
    const visited =
      goal.visit === 'all'
        ? middle.includes('gas') && middle.includes('solid')
        : !isState(goal.visit) || middle.includes(goal.visit);
    return visited ? yes : no('missed-stop');
  },
  describe(level, setup) {
    if (level.mode === 'identify')
      return `Three clues. ${clues(level)
        .map((key, i) => `${level.goal[key]}: ${setup[`state${i + 1}`]}`)
        .join('. ')}.`;
    if (level.mode === 'change')
      return `Dew is a ${level.goal.from} and wants to become a ${level.goal.to}. The weather is set to ${setup.energy}.`;
    return `Dew starts as a ${level.goal.from} and should finish as a ${level.goal.to}. The planned route is ${stops(
      setup,
    )
      .map((key) => setup[key])
      .join(', then ')}.`;
  },
};
