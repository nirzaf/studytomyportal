import { levelsFor } from './level';
import {
  choice,
  no,
  yes,
  type Control,
  type GameDefinition,
  type Level,
  type Setup,
  type Verdict,
} from './types';

interface RouteSpec {
  readonly id: string;
  readonly present: string;
  readonly past: string;
  readonly result: string;
  readonly destId: string;
  readonly destLabel: string;
}

const LEVEL_ROUTES: Readonly<Record<string, readonly [RouteSpec, RouteSpec]>> =
  {
    'tomorrow-has-two-doors-l1': [
      {
        id: 'cord',
        present: 'pull the cord',
        past: 'pulled the cord',
        result: 'reach the tower',
        destId: 'tower',
        destLabel: 'reach the tower',
      },
      {
        id: 'knob',
        present: 'turn the knob',
        past: 'turned the knob',
        result: 'enter the pantry',
        destId: 'pantry',
        destLabel: 'enter the pantry',
      },
    ],
    'tomorrow-has-two-doors-l2': [
      {
        id: 'wings',
        present: 'have wings',
        past: 'had wings',
        result: 'fly to the loft',
        destId: 'loft',
        destLabel: 'fly to the loft',
      },
      {
        id: 'bridge',
        present: 'cross the bridge',
        past: 'crossed the bridge',
        result: 'reach the kitchen',
        destId: 'kitchen',
        destLabel: 'reach the kitchen',
      },
    ],
    'tomorrow-has-two-doors-l3': [
      {
        id: 'boat',
        present: 'take the boat',
        past: 'took the boat',
        result: 'reach the boathouse',
        destId: 'boathouse',
        destLabel: 'reach the boathouse',
      },
      {
        id: 'stairs',
        present: 'climb the stairs',
        past: 'climbed the stairs',
        result: 'reach the balcony',
        destId: 'balcony',
        destLabel: 'reach the balcony',
      },
    ],
    'tomorrow-has-two-doors-l4': [
      {
        id: 'shrink',
        present: 'shrink to the size of a bead',
        past: 'shrank to the size of a bead',
        result: 'fit through the tunnel',
        destId: 'tunnel',
        destLabel: 'fit through the tunnel',
      },
      {
        id: 'aisle',
        present: 'follow the aisle',
        past: 'followed the aisle',
        result: 'enter the hall',
        destId: 'hall',
        destLabel: 'enter the hall',
      },
    ],
    'tomorrow-has-two-doors-l5': [
      {
        id: 'a',
        present: 'use the ticket',
        past: 'used the ticket',
        result: 'reach the terrace',
        destId: 'terrace',
        destLabel: 'reach the terrace',
      },
      {
        id: 'b',
        present: 'have the key',
        past: 'had the key',
        result: 'enter the study',
        destId: 'study',
        destLabel: 'enter the study',
      },
    ],
    'tomorrow-has-two-doors-l6': [
      {
        id: 'lever',
        present: 'press the lever',
        past: 'pressed the lever',
        result: 'descend to the lobby',
        destId: 'lobby',
        destLabel: 'descend to the lobby',
      },
      {
        id: 'curtain',
        present: 'draw the curtain',
        past: 'drew the curtain',
        result: 'see the courtyard',
        destId: 'courtyard',
        destLabel: 'see the courtyard',
      },
    ],
    'tomorrow-has-two-doors-l7': [
      {
        id: 'alphabet',
        present: 'know the alphabet',
        past: 'knew the alphabet',
        result: 'read the inscription',
        destId: 'inscription',
        destLabel: 'read the inscription',
      },
      {
        id: 'carpet',
        present: 'follow the carpet',
        past: 'followed the carpet',
        result: 'find the bench',
        destId: 'bench',
        destLabel: 'find the bench',
      },
    ],
    'tomorrow-has-two-doors-l8': [
      {
        id: 'a',
        present: 'take the upper stair',
        past: 'took the upper stair',
        result: 'reach the roof',
        destId: 'roof',
        destLabel: 'reach the roof',
      },
      {
        id: 'b',
        present: 'take the lower stair',
        past: 'took the lower stair',
        result: 'reach the cellar',
        destId: 'cellar',
        destLabel: 'reach the cellar',
      },
    ],
    'tomorrow-has-two-doors-r1': [
      {
        id: 'handle',
        present: 'lift the handle',
        past: 'lifted the handle',
        result: 'open the hatch',
        destId: 'hatch',
        destLabel: 'open the hatch',
      },
      {
        id: 'bell',
        present: 'ring the bell',
        past: 'rang the bell',
        result: 'call the porter',
        destId: 'porter',
        destLabel: 'call the porter',
      },
    ],
    'tomorrow-has-two-doors-r2': [
      {
        id: 'language',
        present: 'speak cat language',
        past: 'spoke cat language',
        result: 'ask the cat for directions',
        destId: 'cat',
        destLabel: 'ask the cat for directions',
      },
      {
        id: 'map',
        present: 'consult the map',
        past: 'consulted the map',
        result: 'find the stairs',
        destId: 'stairs',
        destLabel: 'find the stairs',
      },
    ],
    'tomorrow-has-two-doors-r3': [
      {
        id: 'a',
        present: 'ride the flying chair',
        past: 'rode the flying chair',
        result: 'float upstairs',
        destId: 'upstairs',
        destLabel: 'float upstairs',
      },
      {
        id: 'b',
        present: 'sit on the bench',
        past: 'sat on the bench',
        result: 'rest here',
        destId: 'rest',
        destLabel: 'rest here',
      },
    ],
    'tomorrow-has-two-doors-bonus': [
      {
        id: 'a',
        present: 'follow the corridor',
        past: 'followed the corridor',
        result: 'reach the exit',
        destId: 'exit',
        destLabel: 'reach the exit',
      },
      {
        id: 'b',
        present: 'walk through solid stone',
        past: 'walked through solid stone',
        result: 'take a shortcut',
        destId: 'shortcut',
        destLabel: 'take a shortcut',
      },
    ],
  };

function condPhrase(route: RouteSpec, form: string): string {
  if (form === 'past') return route.past;
  if (form === 'future') return `will ${route.present}`;
  return route.present;
}

/** The condition a route puts after "if", in its present form. */
export function doorCondition(level: Level, routeId: string): string {
  const routes = LEVEL_ROUTES[level.id];
  return (routes.find((r) => r.id === routeId) ?? routes[0]).present;
}

export function buildDoorSentence(
  level: Level,
  routeId: string,
  form: string,
  aux: string,
  destId?: string,
): string {
  const routes = LEVEL_ROUTES[level.id];
  const route = routes.find((r) => r.id === routeId) ?? routes[0];
  const result =
    destId !== undefined
      ? (routes.find((r) => r.destId === destId)?.destLabel ?? route.result)
      : route.result;
  const condition = condPhrase(route, form);
  if (level.goal.reversed === 1) {
    return `I ${aux} ${result} if I ${condition}.`;
  }
  return `If I ${condition}, I ${aux} ${result}.`;
}

export function doorSentences(level: Level, setup: Setup): string[] {
  if (level.mode === 'single') {
    return [
      buildDoorSentence(
        level,
        String(setup.plaque),
        String(setup.form),
        String(setup.aux),
        String(setup.dest),
      ),
    ];
  }
  return [
    buildDoorSentence(
      level,
      String(setup.sRoute),
      String(setup.sForm),
      String(setup.sAux),
    ),
    buildDoorSentence(
      level,
      String(setup.cRoute),
      String(setup.cForm),
      String(setup.cAux),
    ),
  ];
}

const planLevel = levelsFor('plan', 'single');
const imagineLevel = levelsFor('imagine', 'single');
const bridgeLevel = levelsFor('bridge', 'bridge');

const misconceptions: Readonly<Record<string, string>> = {
  'l1-future':
    'We already have a future result. Use the present form after if for this plan.',
  'l2-will':
    'The guest has no wings. Use a result that belongs with that imagined condition.',
  'l3-past':
    'Took could introduce an imagined trip. Mina wants a plan she can try today.',
  'l4-present':
    'That version treats shrinking as an open possibility. The guest cannot shrink.',
  'l5-solid-b': 'Which object is actually in your pocket?',
  'l5-dup': 'The study still needs an account.',
  'l6-future':
    'The if-clause still takes the present here, even in second place.',
  'l7-will':
    'You are supposing that you know something you currently lack. Keep the result inside that supposition.',
  'l8-dup':
    'You have described one room twice. What about the other end of the house?',
  'r1-bell': 'Ringing calls for help.',
  'r2-map': 'A map cannot speak for you.',
  'r3-chair': 'The chair is a drawing.',
  'bonus-stone': 'Stone blocks the actual path.',
  'wrong-route': 'Trace what you can use.',
  'wrong-form': 'Is the condition open or imagined?',
  'wrong-aux': 'Match the result to the speaker’s stance.',
  'wrong-dest': 'Follow the passage to its landing.',
};

function evaluate(level: Level, setup: Setup): Verdict {
  if (level.mode === 'single') {
    if (setup.plaque !== level.goal.plaque) {
      if (level.id === 'tomorrow-has-two-doors-r1') return no('r1-bell');
      if (level.id === 'tomorrow-has-two-doors-r2') return no('r2-map');
      return no('wrong-route');
    }
    if (setup.form !== level.goal.form) {
      if (level.id === 'tomorrow-has-two-doors-l1' && setup.form === 'future')
        return no('l1-future');
      if (level.id === 'tomorrow-has-two-doors-l3' && setup.form === 'past')
        return no('l3-past');
      if (level.id === 'tomorrow-has-two-doors-l4' && setup.form === 'present')
        return no('l4-present');
      if (level.id === 'tomorrow-has-two-doors-l6' && setup.form === 'future')
        return no('l6-future');
      return no('wrong-form');
    }
    if (setup.aux !== level.goal.aux) {
      if (level.id === 'tomorrow-has-two-doors-l2') return no('l2-will');
      if (level.id === 'tomorrow-has-two-doors-l7') return no('l7-will');
      return no('wrong-aux');
    }
    if (setup.dest !== level.goal.dest) return no('wrong-dest');
    return yes;
  }

  // bridge
  if (level.id === 'tomorrow-has-two-doors-l8') {
    if (setup.sRoute === setup.cRoute) return no('l8-dup');
    if (setup.sForm !== 'present') return no('wrong-form');
    if (setup.sAux !== 'will') return no('wrong-aux');
    if (setup.cForm !== 'past') return no('wrong-form');
    if (setup.cAux !== 'would') return no('wrong-aux');
    return yes;
  }

  if (setup.sRoute !== level.goal.sRoute) {
    if (level.id === 'tomorrow-has-two-doors-l5') return no('l5-solid-b');
    if (level.id === 'tomorrow-has-two-doors-r3') return no('r3-chair');
    if (level.id === 'tomorrow-has-two-doors-bonus') return no('bonus-stone');
    return no('wrong-route');
  }
  if (setup.cRoute !== level.goal.cRoute) {
    if (level.id === 'tomorrow-has-two-doors-l5') return no('l5-dup');
    return no('wrong-route');
  }
  if (setup.sForm !== 'present') return no('wrong-form');
  if (setup.sAux !== 'will') return no('wrong-aux');
  if (setup.cForm !== 'past') return no('wrong-form');
  if (setup.cAux !== 'would') return no('wrong-aux');
  return yes;
}

function successLine(level: Level, setup: Setup): string {
  if (level.id === 'tomorrow-has-two-doors-l8') {
    return setup.sRoute === 'a'
      ? 'On the roof a bell swings with one muted clang. “I saw the bell swing. Something below might be pulling it.” (Cellar stays imagined.)'
      : 'In the cellar a taut string shivers with a soft twang. “I saw the string move. It might reach a bell above.” (Roof stays imagined.)';
  }
  return level.success;
}

function describe(level: Level, setup: Setup): string {
  const sentences = doorSentences(level, setup);
  if (level.mode === 'single') {
    return `Guesthouse arch: “${sentences[0]}”`;
  }
  return `Solid passage (Seen): “${sentences[0]}” Chalk passage (Imagined): “${sentences[1]}”`;
}

export const tomorrowHasTwoDoors: GameDefinition = {
  id: 'tomorrow-has-two-doors',
  title: 'Tomorrow Has Two Doors',
  genre: 'Branching conditional mystery',
  setting:
    'An old guesthouse with solid wooden doors and curled chalk outlines',
  role: 'Guesthouse explorer',
  guide: {
    name: 'Mina',
    description: 'The observant guesthouse keeper holding a brass bell key.',
  },
  intro: [
    'One of these passages takes your feet. The other takes an idea.',
    'Build a journey with an if-clause and its result. Decide what you can test.',
  ],
  invitation: 'Enter the guesthouse',
  mission:
    'Form first conditionals for open plans, second conditionals for imagined routes, and keep observed facts apart from sketches.',
  testLabel: 'Step through',
  skills: [
    {
      id: 'plan',
      label: 'Describe an open possibility',
      objective:
        'Use present simple in the if-clause and will + base verb in the result.',
      mechanic:
        'Match an available action plaque, verb form, auxiliary and landing.',
      evidence: 'Two independent plans (L3 and L6).',
    },
    {
      id: 'imagine',
      label: 'Describe a remote possibility',
      objective:
        'Use past simple in the if-clause and would + base verb in the result.',
      mechanic: 'Build a chalk passage for an unavailable ability or object.',
      evidence: 'Two independent imagined journeys (L4 and L7).',
    },
    {
      id: 'bridge',
      label: 'Compare claims',
      objective:
        'Coordinate one real observation with one imagined alternative.',
      mechanic:
        'Assign separate routes to solid and chalk arches with matching forms.',
      evidence: 'Two independent paired journeys (L5 and L8).',
    },
  ],
  levels: [
    planLevel(
      {
        id: 'tomorrow-has-two-doors-l1',
        stage: 2,
        name: 'Two cords',
        story: 'The tower is open today.',
        task: 'Plan a real visit to the tower. Follow the line from the cord.',
        hints: [
          'Trace the tower line.',
          'Begin with If I pull.',
          'Join pull the cord to will reach the tower.',
        ],
        success: 'A present form sets up a future result.',
        support:
          'Bracket the condition (If I pull) and result (I will reach) across the hinge.',
      },
      {
        plaque: 'cord',
        form: 'present',
        aux: 'will',
        dest: 'tower',
        reversed: 0,
      },
      { plaque: 'knob', form: 'past', aux: 'would', dest: 'pantry' },
      { plaque: 'cord', form: 'present', aux: 'will', dest: 'tower' },
    ),
    imagineLevel(
      {
        id: 'tomorrow-has-two-doors-l2',
        stage: 3,
        name: 'The absent wings',
        story: 'The loft is beyond our reach. Try a thought.',
        task: 'Imagine reaching the loft with wings you do not have.',
        hints: [
          'Find the missing ability.',
          'Start with If I had.',
          'Pair had wings with would fly to the loft.',
        ],
        success: 'Had describes an imagined ability now.',
        support: 'A chalk wing rests beside the guest’s empty shoulder.',
      },
      {
        plaque: 'wings',
        form: 'past',
        aux: 'would',
        dest: 'loft',
        reversed: 0,
      },
      { plaque: 'bridge', form: 'present', aux: 'will', dest: 'kitchen' },
      { plaque: 'wings', form: 'past', aux: 'would', dest: 'loft' },
    ),
    planLevel(
      {
        id: 'tomorrow-has-two-doors-l3',
        stage: 4,
        name: 'A wet footprint',
        story: 'The boat is here. Where will that paddle take you?',
        task: 'Plan a crossing to the building across the water.',
        hints: [
          'Follow the wet trace.',
          'Keep take in the present.',
          'Use take the boat and will reach the boathouse.',
        ],
        success: 'Take sets the condition. Will reach gives the result.',
        support: 'A waterline links the damp paddle to the far shore.',
      },
      {
        plaque: 'boat',
        form: 'present',
        aux: 'will',
        dest: 'boathouse',
        reversed: 0,
      },
      { plaque: 'boat', form: 'future', aux: 'would', dest: 'balcony' },
      { plaque: 'boat', form: 'present', aux: 'will', dest: 'boathouse' },
    ),
    imagineLevel(
      {
        id: 'tomorrow-has-two-doors-l4',
        stage: 4,
        name: 'A scale too small',
        story: 'You can see the garden through a hole the size of your thumb.',
        task: 'Imagine becoming small enough to enter the model.',
        hints: [
          'Compare the two sizes.',
          'The past of shrink here is shrank.',
          'Use shrank and would fit.',
        ],
        success: 'Shrank puts the change in your imagination.',
        support:
          'Compare the real silhouette with the tiny chalk outline at the opening.',
      },
      {
        plaque: 'shrink',
        form: 'past',
        aux: 'would',
        dest: 'tunnel',
        reversed: 0,
      },
      { plaque: 'aisle', form: 'past', aux: 'will', dest: 'tunnel' },
      { plaque: 'shrink', form: 'past', aux: 'would', dest: 'tunnel' },
    ),
    bridgeLevel(
      {
        id: 'tomorrow-has-two-doors-l5',
        stage: 5,
        name: 'One ticket',
        story: 'Bring back one observation and one idea.',
        task: 'Visit the place your ticket admits you to. Imagine the room beyond the locked door.',
        hints: [
          'Check the pocket.',
          'Keep A solid.',
          'Use the ticket with will. Use had the key with would.',
        ],
        success: 'You saw the terrace. The study is still a sketch.',
        support: 'The lift ticket is solid; the absent key is dotted chalk.',
      },
      {
        sRoute: 'a',
        sForm: 'present',
        sAux: 'will',
        cRoute: 'b',
        cForm: 'past',
        cAux: 'would',
        reversed: 0,
      },
      {
        sRoute: 'b',
        sForm: 'present',
        sAux: 'will',
        cRoute: 'a',
        cForm: 'present',
        cAux: 'will',
      },
      {
        sRoute: 'a',
        sForm: 'present',
        sAux: 'will',
        cRoute: 'b',
        cForm: 'past',
        cAux: 'would',
      },
    ),
    planLevel(
      {
        id: 'tomorrow-has-two-doors-l6',
        stage: 5,
        name: 'The staircase speaks first',
        story: 'Tell me where you’ll go before you tell me how.',
        task: 'Plan a descent. End with the condition (no comma before if).',
        hints: [
          'Find the downward arrow.',
          'Start with I will descend.',
          'End with if I press the lever.',
        ],
        success: 'The result moved. Its verb pattern stayed.',
        support: 'Swap the two clause panels while keeping their verbs intact.',
      },
      {
        plaque: 'lever',
        form: 'present',
        aux: 'will',
        dest: 'lobby',
        reversed: 1,
      },
      { plaque: 'curtain', form: 'past', aux: 'would', dest: 'lobby' },
      { plaque: 'lever', form: 'present', aux: 'will', dest: 'lobby' },
    ),
    imagineLevel(
      {
        id: 'tomorrow-has-two-doors-l7',
        stage: 6,
        name: 'The guest who knows',
        story: 'We still cannot read this writing.',
        task: 'Imagine understanding the inscription right now. Put the missing knowledge last.',
        hints: [
          'What is missing now?',
          'Use knew at the end.',
          'Pair would read with if I knew the alphabet.',
        ],
        success: 'Knew is a past form. Here it imagines knowledge now.',
        support:
          'The caption “now” spans both halves of the imagined statement.',
      },
      {
        plaque: 'alphabet',
        form: 'past',
        aux: 'would',
        dest: 'inscription',
        reversed: 1,
      },
      { plaque: 'alphabet', form: 'present', aux: 'would', dest: 'bench' },
      { plaque: 'alphabet', form: 'past', aux: 'would', dest: 'inscription' },
    ),
    bridgeLevel(
      {
        id: 'tomorrow-has-two-doors-l8',
        stage: 7,
        name: 'The banister answers',
        story: 'Choose where to stand when the sound returns.',
        task: 'Use your pass for one visit. Imagine the other journey. Keep the observation separate from the sketch.',
        hints: [
          'Choose one actual visit.',
          'Take goes with will. Took goes with would.',
          'Try upper, take, will and lower, took, would.',
        ],
        success:
          'On the roof a bell swings with one muted clang. “I saw the bell swing. Something below might be pulling it.” (Cellar stays imagined.)',
        support:
          'One visitor pass sits between the Seen stair and the Imagined stair.',
      },
      { branching: 1, reversed: 0 },
      {
        sRoute: 'a',
        sForm: 'past',
        sAux: 'would',
        cRoute: 'a',
        cForm: 'present',
        cAux: 'will',
      },
      {
        sRoute: 'a',
        sForm: 'present',
        sAux: 'will',
        cRoute: 'b',
        cForm: 'past',
        cAux: 'would',
      },
    ),
  ],
  reviews: [
    planLevel(
      {
        id: 'tomorrow-has-two-doors-r1',
        stage: 4,
        name: 'The service hatch',
        story: 'Do it yourself.',
        task: 'Plan to open the hatch.',
        hints: [
          'Find the handle.',
          'Start with lift.',
          'Pair lift with will open.',
        ],
        success: 'You opened it.',
        support: 'Trace the hinge from the handle to the service hatch.',
      },
      {
        plaque: 'handle',
        form: 'present',
        aux: 'will',
        dest: 'hatch',
        reversed: 0,
      },
      { plaque: 'bell', form: 'past', aux: 'would', dest: 'hatch' },
      { plaque: 'handle', form: 'present', aux: 'will', dest: 'hatch' },
    ),
    imagineLevel(
      {
        id: 'tomorrow-has-two-doors-r2',
        stage: 4,
        name: 'A silent request',
        story: 'Suppose you could talk to her.',
        task: 'Imagine asking the cat.',
        hints: [
          'Imagine a language.',
          'Use spoke.',
          'Pair spoke with would ask.',
        ],
        success: 'An imagined conversation.',
        support: 'A chalk speech bubble curls beside the sleeping cat.',
      },
      {
        plaque: 'language',
        form: 'past',
        aux: 'would',
        dest: 'cat',
        reversed: 0,
      },
      { plaque: 'map', form: 'present', aux: 'will', dest: 'cat' },
      { plaque: 'language', form: 'past', aux: 'would', dest: 'cat' },
    ),
    bridgeLevel(
      {
        id: 'tomorrow-has-two-doors-r3',
        stage: 4,
        name: 'The spare chair',
        story: 'Feel the bench beneath you.',
        task: 'Rest here and imagine floating.',
        hints: [
          'Find the real seat.',
          'Put B first.',
          'Use sit with will and rode with would.',
        ],
        success: 'Rest observed, flight imagined.',
        support:
          'The flying chair is outlined in chalk; the bench is solid wood.',
      },
      {
        sRoute: 'b',
        sForm: 'present',
        sAux: 'will',
        cRoute: 'a',
        cForm: 'past',
        cAux: 'would',
        reversed: 0,
      },
      {
        sRoute: 'a',
        sForm: 'present',
        sAux: 'will',
        cRoute: 'b',
        cForm: 'past',
        cAux: 'would',
      },
      {
        sRoute: 'b',
        sForm: 'present',
        sAux: 'will',
        cRoute: 'a',
        cForm: 'past',
        cAux: 'would',
      },
    ),
  ],
  bonus: bridgeLevel(
    {
      id: 'tomorrow-has-two-doors-bonus',
      stage: 8,
      name: 'The impossible shortcut',
      story: 'Two ways out?',
      task: 'Leave by the real route. Imagine the shortcut.',
      hints: [
        'Walk round the wall.',
        'Keep B in chalk.',
        'Pair follow with will and walked with would.',
      ],
      success: 'Only the long way left a footprint.',
      support: 'Solid stone blocks route B; footprints follow corridor A.',
    },
    {
      sRoute: 'a',
      sForm: 'present',
      sAux: 'will',
      cRoute: 'b',
      cForm: 'past',
      cAux: 'would',
      reversed: 0,
    },
    {
      sRoute: 'b',
      sForm: 'present',
      sAux: 'will',
      cRoute: 'b',
      cForm: 'past',
      cAux: 'would',
    },
    {
      sRoute: 'a',
      sForm: 'present',
      sAux: 'will',
      cRoute: 'b',
      cForm: 'past',
      cAux: 'would',
    },
  ),
  misconceptions,
  badges: {
    finish: 'Guesthouse Explorer',
    bounceBack: 'Turned Around',
    secure: 'Careful Witness',
  },
  collectible: 'guest book clue',
  recap: [
    'Use the present simple and will for an open, realistic plan.',
    'Use a past form and would for an imagined or remote situation.',
    'An imagined route never replaces a direct observation.',
  ],
  sceneNotes:
    'Warm timber guesthouse landing split between a solid wooden door (continuous footprints) and a curled chalk doorway (broken outline).',
  controls: (level, setup): readonly Control[] => {
    const routes = LEVEL_ROUTES[level.id];
    if (level.mode === 'single') {
      const active = routes.find((r) => r.id === setup.plaque) ?? routes[0];
      return [
        choice('plaque', 'Action plaque', {
          [routes[0].id]: routes[0].present,
          [routes[1].id]: routes[1].present,
        }),
        choice('form', 'Condition verb form', {
          present: active.present,
          past: active.past,
          future: `will ${active.present}`,
        }),
        choice('aux', 'Result hinge', {
          will: 'will',
          would: 'would',
        }),
        choice('dest', 'Landing mat', {
          [routes[0].destId]: routes[0].destLabel,
          [routes[1].destId]: routes[1].destLabel,
        }),
      ];
    }
    const sActive = routes.find((r) => r.id === setup.sRoute) ?? routes[0];
    const cActive = routes.find((r) => r.id === setup.cRoute) ?? routes[1];
    return [
      choice('sRoute', 'Solid door route (Seen)', {
        [routes[0].id]: `${routes[0].present} → ${routes[0].destLabel}`,
        [routes[1].id]: `${routes[1].present} → ${routes[1].destLabel}`,
      }),
      choice('sForm', 'Solid verb form', {
        present: sActive.present,
        past: sActive.past,
      }),
      choice('sAux', 'Solid hinge', { will: 'will', would: 'would' }),
      choice('cRoute', 'Chalk door route (Imagined)', {
        [routes[0].id]: `${routes[0].present} → ${routes[0].destLabel}`,
        [routes[1].id]: `${routes[1].present} → ${routes[1].destLabel}`,
      }),
      choice('cForm', 'Chalk verb form', {
        present: cActive.present,
        past: cActive.past,
      }),
      choice('cAux', 'Chalk hinge', { will: 'will', would: 'would' }),
    ];
  },
  evaluate,
  describe,
  successLine,
  compareEndings: {
    buttonLabel: 'Take the other stair',
    prompt:
      'Swap the solid and chalk stairs to collect the other observation, leaving the unvisited room imagined.',
    reflection:
      'Which part of your first account was an observation? What new evidence did the second journey give you?',
    isDifferent: (first, second) => first.sRoute !== second.sRoute,
    initialSetup: (first) => ({
      sRoute: first.sRoute === 'a' ? 'b' : 'a',
      sForm: 'past',
      sAux: 'would',
      cRoute: first.sRoute === 'a' ? 'a' : 'b',
      cForm: 'present',
      cAux: 'will',
    }),
    describeEnding: (_level, setup) =>
      setup.sRoute === 'a'
        ? 'Seen: Roof — bell swings with a muted clang. Imagined: Cellar (?).'
        : 'Seen: Cellar — taut string shivers with a soft twang. Imagined: Roof (?).',
  },
};
