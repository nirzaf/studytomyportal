import {
  choice,
  no,
  yes,
  type GameDefinition,
  type Level,
  type Setup,
  type Stage,
} from './types';

/** These are fictional museum exhibit records, not samples or culture instructions. */
export const groups = {
  bacteria: 'Bacteria',
  fungi: 'Microscopic fungi',
  virus: 'Virus',
};
export const roles = {
  help: 'Useful in this case',
  harm: 'Harmful in this case',
};
type Group = keyof typeof groups;
type Role = keyof typeof roles;
export const processes = {
  food: 'Helping food production',
  host: 'Infection inside a host',
  spoil: 'Spoiling food',
};
const histories = {
  history: 'Storage and handling history',
  photo: 'Photograph of the food',
};
const uptakeOptions = {
  roots: 'Roots take up some soil nutrients',
  create: 'Roots create all nutrients from nothing',
};
type Process = keyof typeof processes;
type RecordCard = {
  title: string;
  clue: string;
  group: Group;
  role: Role;
  process: Process;
  fact: string;
};
export const cards: Record<string, RecordCard> = {
  bread: {
    title: 'Rising bread dough',
    clue: 'Baker’s yeast releases gas that helps bread dough rise.',
    group: 'fungi',
    role: 'help',
    process: 'food',
    fact: 'Yeasts are microscopic fungi. Some are useful in bread making.',
  },
  yoghurt: {
    title: 'Yoghurt exhibit',
    clue: 'The makers use selected bacteria to change milk into yoghurt.',
    group: 'bacteria',
    role: 'help',
    process: 'food',
    fact: 'Selected bacteria make yoghurt; not every bacterium is harmful.',
  },
  cold: {
    title: 'Common cold exhibit',
    clue: 'This tiny infectious agent multiplies inside a living host cell.',
    group: 'virus',
    role: 'harm',
    process: 'host',
    fact: 'A virus may cause a cold. It needs a host cell to multiply.',
  },
  mould: {
    title: 'Spoiled fruit exhibit',
    clue: 'A patch of mould grew on fruit that was meant for eating.',
    group: 'fungi',
    role: 'harm',
    process: 'spoil',
    fact: 'Moulds are fungi. Spoilt food should not be tasted; ask an adult to discard it safely.',
  },
  cheese: {
    title: 'Cheese exhibit',
    clue: 'The maker uses selected bacteria to help develop the cheese.',
    group: 'bacteria',
    role: 'help',
    process: 'food',
    fact: 'Some bacteria contribute to cheese making. The role depends on the organism and context.',
  },
};
export const sources = {
  leaf: 'Dead leaf',
  insect: 'Dead insect',
  plastic: 'Plastic token',
};
export const nutrients = {
  soil: 'Return nutrients to soil',
  vanish: 'Nutrients disappear',
  light: 'Nutrients become sunlight',
};
const handOptions = {
  wash: 'Wash with soap and water',
  skip: 'Skip hand washing',
};
const benchOptions = {
  clean: 'Use a clean surface',
  skip: 'Ignore the surface',
};
const storeOptions = {
  chill: 'Refrigerate as instructed',
  look: 'Judge by appearance alone',
};
const whyOptions = {
  slow: 'Cold slows many harmful bacteria',
  kill: 'Cold kills every microbe',
  look: 'Appearance proves food is safe',
};
const evidenceOptions = {
  multiply: 'Harmful bacteria may multiply on food',
  visible: 'Food is safe when it looks fine',
  virus: 'Viruses reproduce independently on food',
};
const decisionOptions = {
  adult: 'Ask an adult to check or discard',
  taste: 'Taste it to find out',
};

function classify(id: string, stage: Stage, name: string, card: string): Level {
  const c = cards[card]!;
  return {
    id,
    stage,
    skill: 'catalogue',
    name,
    mode: 'classify',
    goal: { card },
    story: c.clue,
    task: 'Read the exhibit record. Choose the microbe group, whether it is useful or harmful here, and the process in the record.',
    start: {
      group: c.group === 'virus' ? 'bacteria' : 'virus',
      role: c.role === 'help' ? 'harm' : 'help',
      process: c.process === 'spoil' ? 'food' : 'spoil',
    },
    solution: { group: c.group, role: c.role, process: c.process },
    hints: [
      'Use the recorded clue, not the decorative shape. Different microbes need different kinds of microscopy.',
      c.group === 'fungi'
        ? 'Yeasts and moulds belong to the fungi group.'
        : c.group === 'virus'
          ? 'Viruses depend on living host cells to reproduce.'
          : 'Some bacteria help produce foods.',
      'For this exhibit, choose ' +
        groups[c.group].toLowerCase() +
        ' and ' +
        roles[c.role].toLowerCase() +
        ', with the process ' +
        processes[c.process].toLowerCase() +
        '.',
    ],
    success: c.fact,
    support:
      'Use three separate tags: the group, the role in this situation, and the process in the record.',
  };
}
function hygiene(id: string, stage: Stage, name: string, story: string): Level {
  return {
    id,
    stage,
    skill: 'hygiene',
    name,
    mode: 'hygiene',
    goal: {},
    story,
    task: 'Build the food-hygiene plan card: clean hands, clean surface, suitable storage and the reason for chilling.',
    start: { hands: 'skip', bench: 'skip', store: 'look', why: 'kill' },
    solution: { hands: 'wash', bench: 'clean', store: 'chill', why: 'slow' },
    hints: [
      'Think about where unwanted microbes could be transferred from.',
      'Soap and water, a clean surface and suitable refrigeration reduce risk, but no single action removes every microbe.',
      'Select washing, a clean surface and the fridge option. Cold slows many harmful bacteria; it does not sterilise food.',
    ],
    success:
      'A careful plan! Washing hands, using a clean surface and following food storage instructions help reduce the risk, not guarantee zero risk.',
    support:
      'The museum has only model food. Never test whether real food is safe by tasting it. Ask an adult if uncertain.',
  };
}
function risk(id: string, stage: Stage, name: string, story: string): Level {
  return {
    id,
    stage,
    skill: 'hygiene',
    name,
    mode: 'risk',
    goal: {},
    story,
    task: 'Explain why food can be unsafe even when it looks fine, identify the missing evidence, then choose the sensible next decision.',
    start: { evidence: 'visible', history: 'photo', decision: 'taste' },
    solution: { evidence: 'multiply', history: 'history', decision: 'adult' },
    hints: [
      'Harmful microbes may be too small for our eyes to see.',
      'Some harmful bacteria increase in number on food, and contamination may not change its appearance.',
      'Choose harmful bacterial multiplication, the missing storage and handling history, and ask an adult rather than tasting.',
    ],
    success:
      'You found the hidden risk: harmful bacteria can multiply on food without changing how it looks. Ask an adult when food safety is uncertain.',
    support:
      'A picture alone cannot tell us whether food is safe. Food safety depends on its storage and handling history.',
  };
}
function recycle(
  id: string,
  stage: Stage,
  name: string,
  requiredSource: 'leaf' | 'insect' | 'either',
): Level {
  return {
    id,
    stage,
    skill: 'recycling',
    name,
    mode: 'recycle',
    goal: { requiredSource },
    story:
      'Our imaginary woodland needs one more nutrient-return route. The exhibit models how dead organic matter can break down.',
    task:
      (requiredSource === 'either'
        ? 'Choose either dead plant or dead animal material.'
        : requiredSource === 'leaf'
          ? 'Build the dead-leaf exhibit.'
          : 'Build the dead-insect exhibit.') +
      ' Choose a decomposer group, where released nutrients go, and how plants take them up.',
    start: {
      source: 'plastic',
      group: 'virus',
      destination: 'vanish',
      uptake: 'create',
    },
    solution: {
      source: requiredSource === 'insect' ? 'insect' : 'leaf',
      group: 'fungi',
      destination: 'soil',
      uptake: 'roots',
    },
    hints: [
      'Follow dead plant or animal matter, not a plastic token.',
      'Many bacteria and fungi break down dead material. Viruses do not decompose it on their own.',
      'Choose ' +
        (requiredSource === 'insect'
          ? 'the dead insect'
          : requiredSource === 'leaf'
            ? 'the dead leaf'
            : 'a dead leaf or insect') +
        ', bacteria or fungi, and the soil; roots can take up some soil nutrients.',
    ],
    success:
      'Route complete. Decomposers break down dead organic matter; some nutrients return to the soil and can be taken up by plant roots.',
    support:
      'Matter is recycled. Energy and matter are not the same thing: nutrients do not turn into sunlight or simply disappear.',
  };
}
const lowerRisk = (s: Setup) =>
  s.hands === 'wash' && s.bench === 'clean' && s.store === 'chill';
export const decayPath = (s: Setup) =>
  (s.source === 'leaf' || s.source === 'insect') &&
  (s.group === 'fungi' || s.group === 'bacteria') &&
  s.destination === 'soil';
const sourceMatches = (l: Level, s: Setup) =>
  l.goal.requiredSource === 'either' || l.goal.requiredSource === s.source;

/** Shared result text for the picture and its accessible caption. No live samples or diagnostic prediction. */
export function exhibitObservation(
  l: Level,
  s: Setup,
): { label: string; detail: string } {
  if (l.mode === 'classify') {
    const c = cards[String(l.goal.card)]!;
    return {
      label:
        s.group === c.group && s.role === c.role && s.process === c.process
          ? 'Exhibit confirmed'
          : 'Check the label',
      detail: c.fact,
    };
  }
  if (l.mode === 'hygiene')
    return lowerRisk(s)
      ? {
          label: 'Risk reduced',
          detail:
            'The chosen precautions help reduce risk, not guarantee that food is safe.',
        }
      : {
          label: 'Plan needs revision',
          detail:
            'The chosen precautions do not yet address every part of the food-hygiene plan.',
        };
  if (l.mode === 'risk')
    return {
      label:
        s.evidence === 'multiply' &&
        s.history === 'history' &&
        s.decision === 'adult'
          ? 'Risk recognised'
          : 'Recheck the evidence',
      detail:
        'Food appearance is not a safety test. Some harmful bacteria can multiply on food; ask an adult when uncertain.',
    };
  if (decayPath(s))
    return {
      label: !sourceMatches(l, s)
        ? 'Choose the named source'
        : s.uptake === 'roots'
          ? 'Route complete'
          : 'Check plant uptake',
      detail:
        'This decay route returns some nutrients to the soil, where plants can use them.',
    };
  return {
    label: 'Route incomplete',
    detail:
      'The proposed route does not show dead organic matter being broken down by decomposers and nutrients returning to soil.',
  };
}

export const microbeCommons: GameDefinition = {
  id: 'microbe-commons',
  title: 'Microbe Commons: The Invisible City',
  genre: 'Exhibit curation and nutrient-route investigation',
  setting:
    'A tiny museum city with separate food, hygiene and woodland exhibits. All exhibits are fictional models, not real microbe cultures.',
  role: 'Microbe exhibit curator',
  guide: {
    name: 'Milo',
    description: 'a curious magnifying-glass guide with a leaf badge',
  },
  intro: [
    'I’m Milo. Our museum needs accurate labels for its invisible-world exhibits. Some microbes help us, and some do harm.',
    'Use the recorded clues; the tiny models are symbolic, not actual microscopes or a way to identify real microbes.',
    'Build a food-hygiene plan and trace a nutrient route back to the soil. All investigations stay inside the game.',
  ],
  mission:
    'Open three museum galleries by checking microbe labels, food-hygiene evidence and nutrient-return routes.',
  testLabel: 'Check the exhibit',
  skills: [
    {
      id: 'catalogue',
      label: 'Classify microbial roles',
      objective:
        'Distinguish bacteria, microscopic fungi and viruses in familiar useful and harmful examples.',
      mechanic:
        'Attach three separate labels: microbe group, role and process in the exhibit record.',
      evidence:
        'Matches group, role and process without deciding that every member of a group is harmful.',
    },
    {
      id: 'hygiene',
      label: 'Explain food hygiene',
      objective:
        'Explain why some bacteria on food can cause illness and why hygiene and suitable refrigeration help reduce risk.',
      mechanic:
        'Build a virtual hygiene plan and revise it using the model’s evidence.',
      evidence:
        'Chooses washing, a clean surface and suitable storage; explains slowing of many harmful bacteria and does not rely on food appearance.',
    },
    {
      id: 'recycling',
      label: 'Trace nutrient recycling',
      objective:
        'Describe how bacteria and fungi break down dead organic matter and return some nutrients to soil.',
      mechanic:
        'Join a source, decomposer group and soil destination; explain what the plant roots do next.',
      evidence:
        'Constructs a valid leaf or dead-insect route and explains how plant roots can take up soil nutrients.',
    },
  ],
  levels: [
    classify('mc-bread', 2, 'The bakery window', 'bread'),
    classify('mc-yoghurt', 3, 'The helpful bacteria', 'yoghurt'),
    classify('mc-cold', 4, 'The tiny visitor', 'cold'),
    hygiene(
      'mc-clean',
      4,
      'Prepare the exhibit café',
      'The model café prepares perishable food. Design a sensible hygiene sign for its visitors.',
    ),
    risk(
      'mc-risk',
      5,
      'The hidden risk',
      'A model lunchbox looks normal but its safe storage history is unknown.',
    ),
    classify('mc-mould', 5, 'The spoiled-fruit display', 'mould'),
    recycle('mc-leaf', 6, 'Return the fallen leaf', 'leaf'),
    recycle('mc-final', 7, 'The nutrient commons', 'either'),
  ],
  reviews: [
    classify('mc-cheese-review', 4, 'Revisit the dairy gallery', 'cheese'),
    hygiene(
      'mc-clean-review',
      4,
      'Another café plan',
      'Our second model café has the same responsibility: reduce contamination and follow storage instructions.',
    ),
    recycle('mc-insect-review', 4, 'Trace a different source', 'insect'),
  ],
  bonus: risk(
    'mc-bonus',
    8,
    'A second safety record',
    'The virtual café has an uncertain food-storage record. Its photo cannot establish whether the food is safe.',
  ),
  design: recycle('mc-design', 8, 'Create another nutrient exhibit', 'either'),
  misconceptions: {
    group:
      'Check the recorded clue. Yeasts and moulds belong to fungi; bacteria are another group; viruses need living host cells.',
    role: 'The group fits, but the role depends on this specific example. Some microbes are helpful and some are harmful.',
    process:
      'The group and role fit; now choose the process described in this particular record.',
    hands:
      'Wash hands with soap and water before handling food. This helps prevent transfer of unwanted microbes.',
    bench:
      'A clean surface helps reduce transfer of unwanted microbes to food.',
    store:
      'Follow the suitable storage instructions; appearance alone cannot establish safety.',
    why: 'Refrigeration slows the growth of many harmful bacteria, but does not kill every microbe or guarantee safety.',
    evidence:
      'Some harmful bacteria can multiply on food without visible changes. Viruses need living host cells to reproduce.',
    history:
      'A photo cannot establish safe food handling. The missing storage and handling record is the relevant evidence.',
    decision:
      'Do not taste food to test its safety. Ask an adult when uncertain.',
    source:
      'Choose dead organic matter for this named exhibit. A plastic token is not a source in this woodland model.',
    decomposer:
      'Choose bacteria or fungi as decomposers here; viruses do not break down dead matter by themselves.',
    destination:
      'Some nutrients from decaying plants and animals return to soil and can be taken up by plants.',
    uptake:
      'Plant roots can absorb some nutrients released into the soil. Roots do not create all nutrients from nothing.',
  },
  badges: {
    finish: 'Exhibit Curator',
    bounceBack: 'Curious Investigator',
    secure: 'Nutrient Route Keeper',
  },
  collectible: 'gallery seal',
  recap: [
    'Bacteria, viruses and microscopic fungi include many different microbes. Their role depends on the particular example.',
    'Washing hands, cleaning surfaces and suitable food storage reduce risk. Looking at food is not a safety test.',
    'Many bacteria and fungi break down dead organic matter, returning some nutrients to soil.',
  ],
  sceneNotes:
    'Three symbolic museum galleries show exhibit records, virtual hygiene plans and nutrient flow. Group silhouettes are illustrative and not diagnostic or to scale. No growth protocol, real microbe collection, tasting, health data, timing, or food-safety guarantee. The visual observation and its adjacent caption use one shared helper, withheld until the learner tests.',
  controls: (l) =>
    l.mode === 'classify'
      ? [
          choice('group', 'Microbe group', groups),
          choice('role', 'Role in this example', roles),
          choice('process', 'Case evidence', processes),
        ]
      : l.mode === 'hygiene'
        ? [
            choice('hands', 'Hands', handOptions),
            choice('bench', 'Surface', benchOptions),
            choice('store', 'Storage', storeOptions),
            choice('why', 'Why chilling helps', whyOptions),
          ]
        : l.mode === 'risk'
          ? [
              choice('evidence', 'Evidence', evidenceOptions),
              choice('history', 'Missing evidence', histories),
              choice('decision', 'Next decision', decisionOptions),
            ]
          : [
              choice('source', 'Organic source', sources),
              choice('group', 'Decomposer group', groups),
              choice('destination', 'Nutrient destination', nutrients),
              choice('uptake', 'Plant uptake', uptakeOptions),
            ],
  evaluate: (l, s) => {
    if (l.mode === 'classify') {
      const c = cards[String(l.goal.card)]!;
      return s.group !== c.group
        ? no('group')
        : s.role !== c.role
          ? no('role')
          : s.process !== c.process
            ? no('process')
            : yes;
    }
    if (l.mode === 'hygiene')
      return s.hands !== 'wash'
        ? no('hands')
        : s.bench !== 'clean'
          ? no('bench')
          : s.store !== 'chill'
            ? no('store')
            : s.why !== 'slow'
              ? no('why')
              : yes;
    if (l.mode === 'risk')
      return s.evidence !== 'multiply'
        ? no('evidence')
        : s.history !== 'history'
          ? no('history')
          : s.decision !== 'adult'
            ? no('decision')
            : yes;
    if ((s.source !== 'leaf' && s.source !== 'insect') || !sourceMatches(l, s))
      return no('source');
    return s.group !== 'bacteria' && s.group !== 'fungi'
      ? no('decomposer')
      : s.destination !== 'soil'
        ? no('destination')
        : s.uptake !== 'roots'
          ? no('uptake')
          : yes;
  },
  describe: (l, s, tested = false) => {
    const result = tested ? exhibitObservation(l, s) : null;
    const obs = result
      ? ' Observed: ' + result.label + '. ' + result.detail
      : '';
    if (l.mode === 'classify') {
      const c = cards[String(l.goal.card)]!;
      return (
        c.title +
        '. Record: ' +
        c.clue +
        ' Proposed group: ' +
        groups[s.group as Group] +
        '. Proposed role: ' +
        roles[s.role as Role] +
        '. Proposed process: ' +
        processes[s.process as Process] +
        '.' +
        obs
      );
    }
    if (l.mode === 'hygiene')
      return (
        'Virtual plan: ' +
        handOptions[s.hands as keyof typeof handOptions] +
        '; ' +
        benchOptions[s.bench as keyof typeof benchOptions] +
        '; ' +
        storeOptions[s.store as keyof typeof storeOptions] +
        '. Proposed reason: ' +
        whyOptions[s.why as keyof typeof whyOptions] +
        '.' +
        obs
      );
    if (l.mode === 'risk')
      return (
        'Model food-storage record is uncertain. Proposed evidence: ' +
        evidenceOptions[s.evidence as keyof typeof evidenceOptions] +
        '. Proposed missing evidence: ' +
        histories[s.history as keyof typeof histories] +
        '. Proposed decision: ' +
        decisionOptions[s.decision as keyof typeof decisionOptions] +
        '.' +
        obs
      );
    return (
      'Proposed nutrient route: ' +
      sources[s.source as keyof typeof sources] +
      ' → ' +
      groups[s.group as Group] +
      ' → ' +
      nutrients[s.destination as keyof typeof nutrients] +
      '. Proposed next step: ' +
      uptakeOptions[s.uptake as keyof typeof uptakeOptions] +
      '.' +
      obs
    );
  },
  compareEndings: {
    buttonLabel: 'Compare nutrient routes',
    prompt: 'Make a valid route starting from the other dead material.',
    reflection:
      'What is the common destination for some nutrients in both routes? Why are decomposers important?',
    isDifferent: (a, b) => a.source !== b.source,
    describeEnding: (_l, s) =>
      sources[s.source as keyof typeof sources] +
      ' → ' +
      groups[s.group as Group] +
      ' → soil nutrients → plant roots',
  },
};
