import { levelsFor, items } from './level';
import { mid } from './words';
import {
  choice,
  no,
  yes,
  validSetup,
  type Control,
  type GameDefinition,
  type Level,
  type Setup,
} from './types';

const cases: readonly Level[] = [
  levelsFor('order', 'cast')(
    {
      id: 'room-in-words-l1',
      stage: 2,
      name: 'One window too many',
      story:
        'Both shine blue. The label needs to tell the crew which one to carry.',
      task: 'Call for the smaller pane. Include its colour and material.',
      success: 'The small blue glass panel fits.',
      hints: [
        'Compare the widths.',
        'End with the material beside panel.',
        'Turn to small, blue, glass.',
      ],
      support:
        'Trace the width, the colour swatch and the glass edge to their separate drums.',
    },
    {
      noun: 'panel',
      mods: 'small,large,blue,glass',
      phrases: '',
      front: 'Two panes shine blue. The opening is round.',
      back: 'Only the smaller of the two blue glass panels fits the opening.',
    },
    { first: 'blue', second: 'small', third: 'glass' },
    { first: 'small', second: 'blue', third: 'glass' },
  ),
  levelsFor('link', 'light')(
    {
      id: 'room-in-words-l2',
      stage: 3,
      name: 'The sun indoors',
      story: 'I can turn that gold off with one switch.',
      task: 'Report only the audience’s visual impression of the colour.',
      success: 'It looks golden from the seats.',
      hints: [
        'Open Backstage.',
        'Which verb limits the claim to appearance?',
        'Use looks golden.',
      ],
      support: 'Compare the swatch beneath the filter with the unchanged wall.',
    },
    {
      noun: 'wall',
      mods: '',
      phrases: 'golden,rough,a heater,icy',
      front: 'The wall has a warm golden glow.',
      back: 'A gold filter lights a grey wall. No repainting or temperature reading was recorded.',
    },
    { verb: 'becomes', complement: 'golden' },
    { verb: 'looks', complement: 'golden' },
  ),
  levelsFor('order', 'cast')(
    {
      id: 'room-in-words-l3',
      stage: 4,
      name: 'The cartographer’s trunk',
      story: 'The cartographer kept every map in the older one.',
      task: 'Name the archive trunk by age, colour and material.',
      success: 'There’s our coastline.',
      hints: [
        'Read the two tags.',
        'Age comes before colour here.',
        'Use old, brown, leather.',
      ],
      support:
        'Read the age on each tag. Use age, colour and material in that order.',
    },
    {
      noun: 'trunk',
      mods: 'new,old,brown,leather',
      phrases: '',
      front: 'Two brown leather trunks sit side by side.',
      back: 'The old trunk has the archive stamp. The new one bears a fresh delivery label.',
    },
    { first: 'new', second: 'brown', third: 'leather' },
    { first: 'old', second: 'brown', third: 'leather' },
  ),
  levelsFor('link', 'light')(
    {
      id: 'room-in-words-l4',
      stage: 4,
      name: 'A bench through winter',
      story: 'The snow came. Our only seat stayed exactly where it was.',
      task: 'Explicitly say that the platform keeps its former role.',
      success: 'It remains a bench through winter.',
      hints: [
        'Read the captions before and after.',
        'Choose continuity.',
        'Use remains a bench.',
      ],
      support: 'Follow the unbroken seat line through the snowfall.',
    },
    {
      noun: 'platform',
      mods: '',
      phrases: 'a bench,a staircase,empty,invisible',
      front: 'The actors sit on the platform before the paper snow falls.',
      back: 'After the snow falls, the actors are still using the same platform as a bench.',
    },
    { verb: 'is', complement: 'a bench' },
    { verb: 'remains', complement: 'a bench' },
  ),
  levelsFor('direct', 'direct')(
    {
      id: 'room-in-words-l5',
      stage: 5,
      name: 'The folded harbour',
      story:
        'The harbour is waiting. Which sheet can hold a crease in our model?',
      task: 'Identify the marked sheet by size, colour and material. Give the crew its actual change of role.',
      success: 'Our paper boat is afloat.',
      hints: [
        'Find the marked material.',
        'Name the new role with a noun phrase.',
        'The long white paper sheet becomes a boat.',
      ],
      support:
        'Read the prop, the arrow of change and the new role in sequence.',
    },
    {
      noun: 'sheet',
      mods: 'long,white,paper,linen',
      phrases: 'a boat,a curtain,flat,transparent',
      front: 'Two long white sheets lie on the quay. A sailing boat appears.',
      back: 'One sheet is linen. Only the paper sheet has crease marks. The crew folds that sheet into the boat.',
    },
    {
      first: 'long',
      second: 'white',
      third: 'linen',
      verb: 'looks',
      complement: 'flat',
    },
    {
      first: 'long',
      second: 'white',
      third: 'paper',
      verb: 'becomes',
      complement: 'a boat',
    },
  ),
  levelsFor('order', 'cast')(
    {
      id: 'room-in-words-l6',
      stage: 5,
      name: 'A moon without colour',
      story:
        'The oval throws a moon on the sail. This time there’s no paint to guide us.',
      task: 'Call the moon frame by age, shape and material.',
      success: 'The old oval wooden frame did that.',
      hints: [
        'Choose the curved outline.',
        'Age precedes shape in the house order.',
        'Use old, oval, wooden.',
      ],
      support: 'Use the age tag, traced outline and wood grain.',
    },
    {
      noun: 'frame',
      mods: 'oval,old,square,wooden',
      phrases: '',
      front: 'A curved shadow forms a moon on the sail.',
      back: 'Both frames are old and wooden. One has an oval outline, the other is square.',
    },
    { first: 'oval', second: 'wooden', third: 'old' },
    { first: 'old', second: 'oval', third: 'wooden' },
  ),
  levelsFor('link', 'light')(
    {
      id: 'room-in-words-l7',
      stage: 6,
      name: 'The quiet seats',
      story: 'I checked every row. Put the confirmed condition in the report.',
      task: 'State the verified present condition directly. Do not imply a comparison with an earlier visit.',
      success: 'The seats are completely empty.',
      hints: [
        'This report has one observation.',
        'Use the plural of is.',
        'Use are completely empty.',
      ],
      support:
        'There is one confirmed observation. Keep the whole adjective phrase together.',
    },
    {
      noun: 'seats',
      mods: '',
      phrases: 'completely empty,unusually bright,a stage,nearly full',
      front: 'The seats appear vacant under the new auditorium lights.',
      back: 'The crew checked every row. Every seat is vacant. This is the first inspection.',
    },
    { verb: 'look', complement: 'completely empty' },
    { verb: 'are', complement: 'completely empty' },
  ),
  levelsFor('direct', 'direct')(
    {
      id: 'room-in-words-l8',
      stage: 7,
      name: 'Two signals',
      story: 'Two towers, two signals. Which will our audience take home?',
      task: 'Name one tower by height, colour and material. Direct the paper transformation or explicitly preserve the steel tower’s role.',
      success: 'We made a coast from a single fold.',
      hints: [
        'Choose a material first.',
        'Paper changes. Steel keeps its job.',
        'The tall red paper tower becomes a lighthouse.',
      ],
      support: 'Read each material above its own before and after drawings.',
    },
    {
      noun: 'tower',
      mods: 'tall,steel,red,paper',
      phrases: 'a lighthouse,a radio mast,a bridge,silent',
      front: 'Two tall red towers face the sea and the hillside.',
      back: 'On the left, paper unfolds into a lighthouse. On the right, steel has carried the radio aerial since the show began.',
      also: 'tall,red,steel,remains,a radio mast',
    },
    {
      first: 'tall',
      second: 'red',
      third: 'steel',
      verb: 'becomes',
      complement: 'a lighthouse',
    },
    {
      first: 'tall',
      second: 'red',
      third: 'paper',
      verb: 'becomes',
      complement: 'a lighthouse',
    },
  ),
  levelsFor('order', 'cast')(
    {
      id: 'room-in-words-r1',
      stage: 4,
      name: 'In the round',
      story: 'Find the round seat.',
      task: 'Specify height, shape and material.',
      success: 'That’s the round one.',
      hints: [
        'Trace the edge.',
        'Put height first.',
        'Use low, round, wooden.',
      ],
      support: 'Follow the height, outline and material in order.',
    },
    {
      noun: 'stool',
      mods: 'low,square,wooden,round',
      phrases: '',
      front: 'A round stool stands by a square one.',
      back: 'Both stools are low and wooden.',
    },
    { first: 'low', second: 'wooden', third: 'round' },
    { first: 'low', second: 'round', third: 'wooden' },
  ),
  levelsFor('link', 'light')(
    {
      id: 'room-in-words-r2',
      stage: 4,
      name: 'A larger room',
      story: 'Measure it from the wings.',
      task: 'Describe the impression created by the mirror.',
      success: 'Wider to the eye.',
      hints: [
        'Read both views.',
        'An impression needs a visual link.',
        'Use looks much wider.',
      ],
      support: 'Compare the unchanged floor plan with the reflection.',
    },
    {
      noun: 'room',
      mods: '',
      phrases: 'much wider,a corridor,smaller,a doorway',
      front: 'The room seems much wider beyond the mirror.',
      back: 'The mirror reflects the floor. The walls have stayed in place.',
    },
    { verb: 'is', complement: 'much wider' },
    { verb: 'looks', complement: 'much wider' },
  ),
  levelsFor('direct', 'direct')(
    {
      id: 'room-in-words-r3',
      stage: 4,
      name: 'Wings',
      story: 'The frame opens.',
      task: 'Name the screen by width, colour and material and show its change.',
      success: 'It flies.',
      hints: [
        'Read the fabric tag.',
        'Its role changes.',
        'The narrow green silk screen becomes a kite.',
      ],
      support: 'Follow the new outline after the old one.',
    },
    {
      noun: 'screen',
      mods: 'narrow,green,silk,wooden',
      phrases: 'a kite,a sail,rigid,invisible',
      front: 'Two narrow green screens open onto the sky.',
      back: 'One is silk and one is wood. The crew turns the silk screen into a kite.',
    },
    {
      first: 'narrow',
      second: 'green',
      third: 'silk',
      verb: 'remains',
      complement: 'a kite',
    },
    {
      first: 'narrow',
      second: 'green',
      third: 'silk',
      verb: 'becomes',
      complement: 'a kite',
    },
  ),
  levelsFor('direct', 'direct')(
    {
      id: 'room-in-words-bonus',
      stage: 8,
      name: 'A borrowed sky',
      story: 'Keep one illusion or make one change.',
      task: 'Give size, colour and material, then report the impression or direct the fold.',
      success: 'A new sky.',
      hints: [
        'Choose a material.',
        'Report how the glass looks. The paper changes.',
        'The large blue glass disc looks transparent.',
      ],
      support: 'Read the evidence beside each material swatch.',
    },
    {
      noun: 'disc',
      mods: 'large,blue,glass,paper',
      phrases: 'transparent,a fan,fixed,a drum',
      front: 'Two large blue discs glow beneath the lamp.',
      back: 'The glass disc seems transparent under the lamp. The crew refolds the paper disc as a fan.',
      also: 'large,blue,paper,becomes,a fan',
    },
    {
      first: 'large',
      second: 'blue',
      third: 'glass',
      verb: 'is',
      complement: 'transparent',
    },
    {
      first: 'large',
      second: 'blue',
      third: 'glass',
      verb: 'looks',
      complement: 'transparent',
    },
  ),
];

const tower = cases[7];
const fields = ['first', 'second', 'third', 'verb', 'complement'];
function both(line: Setup, tomorrow: string) {
  return {
    ...line,
    ...Object.fromEntries(
      fields.map((key) => [
        'next' + key,
        key === 'verb' ? tomorrow : line[key],
      ]),
    ),
  };
}
const design = levelsFor('direct', 'design')(
  {
    id: 'room-in-words-design',
    name: 'One prop, two truths',
    stage: 7,
    story: 'One tower takes on a role and keeps it in the following scene.',
    task: 'Name either tower. Make it a lighthouse or a radio mast, then carry that role into tomorrow.',
    hints: [
      'Use one material both times.',
      'Keep the new role tomorrow.',
      'Try a tall red steel tower that becomes a lighthouse and then remains a lighthouse.',
    ],
    success: 'Two consecutive scenes, one tower and a role that lasts.',
    support: 'Only the time relationship changes.',
  },
  {
    ...tower.goal,
    front: 'Two tall red towers. One is paper and the other steel.',
    back: 'Either tower can take either role in this new show. Tomorrow the same tower keeps its role.',
  },
  both(tower.solution, 'becomes'),
  both({ ...tower.solution, third: 'steel' }, 'remains'),
);

export const cueVerbs = ['is', 'looks', 'remains', 'becomes'];
const plural = ['are', 'look', 'remain', 'become'];
const labels = (words: string[]) =>
  Object.fromEntries(words.map((w) => [w, w]));
function drums(level: Level) {
  const { mods, phrases, noun } = level.goal;
  const both = level.mode === 'design';
  return (both ? ['', 'next'] : ['']).flatMap((prefix) => {
    const title = prefix ? 'Tomorrow · ' : both ? 'Today · ' : '';
    const row: Control[] = [];
    if (mods) {
      const options = labels(items(mods));
      const names =
        level.stage === 2
          ? ['Size', 'Colour', 'Material']
          : ['First', 'Second', 'Third'];
      names.forEach((name, i) =>
        row.push(
          choice(prefix + fields[i], title + name + ' modifier', options),
        ),
      );
    }
    if (phrases) {
      row.push(
        choice(
          prefix + 'verb',
          title + 'Linking verb',
          labels(noun === 'seats' ? plural : cueVerbs),
        ),
      );
      row.push(
        choice(
          prefix + 'complement',
          title + 'Complement',
          labels(items(phrases)),
        ),
      );
    }
    return row;
  });
}
const controlsById = Object.fromEntries(
  [...cases, design].map((l) => [l.id, drums(l)]),
);
const misconceptions: Record<string, string> = {
  'room-in-words-l1':
    'Those are the right properties. In this caption give the size before the colour.',
  'room-in-words-l2':
    'That cue asks the crew to change the wall. The filter altered the view.',
  'room-in-words-l3': 'The delivery label belongs to the other trunk.',
  'room-in-words-l4':
    'That names its present role. Give the crew a word that carries the role across both scenes.',
  'room-in-words-l5':
    'To describe resemblance we could say ‘looks like a boat’. This crew actually folds one.',
  'room-in-words-l6': 'Let the material sit beside frame. Start with its age.',
  'room-in-words-l7':
    'That would imply earlier evidence. This is our first visit.',
  'room-in-words-l8':
    'Your subject names one tower and the rest of the line belongs to the other.',
  'room-in-words-r1': 'Wooden belongs closest to stool.',
  'room-in-words-r2': 'The measurements rule out actual growth.',
  'room-in-words-r3': 'It started as a screen.',
  'room-in-words-bonus': 'The light alone cannot establish transparency.',
  repeat: 'Use each property once.',
  property: 'Look for the property that distinguishes these two.',
  order: 'Move from the broad description towards the material.',
  verb: 'Compare the time and evidence in both views.',
  inspection: 'An impression understates the inspection.',
  complement: 'What does that phrase tell us about this subject?',
};
const designMisconceptions = {
  continuity:
    'Keep the tower and its new role. Only the time relationship changes.',
};

export function cue(level: Level, s: Setup, prefix = '') {
  const modifiers = level.goal.mods
    ? [s[prefix + 'first'], s[prefix + 'second'], s[prefix + 'third']]
    : [];
  const subject = ['The', ...modifiers, level.goal.noun].join(' ');
  const verb = String(s[prefix + 'verb'] ?? '');
  const complement = String(s[prefix + 'complement'] ?? '');
  const line = verb ? `${subject} ${verb} ${complement}.` : subject;
  return { modifiers, subject, verb, complement, line };
}
function validDesign(s: Setup) {
  return (
    s.first === 'tall' &&
    s.second === 'red' &&
    ['paper', 'steel'].includes(String(s.third)) &&
    ['a lighthouse', 'a radio mast'].includes(String(s.complement)) &&
    s.verb === 'becomes' &&
    s.nextverb === 'remains' &&
    ['first', 'second', 'third', 'complement'].every(
      (key) => s[key] === s['next' + key],
    )
  );
}
function evaluate(l: Level, s: Setup) {
  if (!validSetup(controlsById[l.id], s)) return no('property');
  if (l.mode === 'design') return validDesign(s) ? yes : no('continuity');
  const { modifiers, verb, complement } = cue(l, s);
  const alternative = items(l.goal.also);
  let script = l.solution;
  if (modifiers.length) {
    if (new Set(modifiers).size !== modifiers.length) return no('repeat');
    if (
      alternative.length &&
      alternative.slice(0, 3).every((x) => modifiers.includes(x))
    ) {
      script = Object.fromEntries(fields.map((k, i) => [k, alternative[i]]));
    } else if (!cue(l, script).modifiers.every((x) => modifiers.includes(x))) {
      return no(
        l.id === cases[2].id && modifiers.includes('new') ? l.id : 'property',
      );
    }
    if (modifiers.some((word, i) => word !== script[fields[i]])) {
      if (
        l.id === cases[0].id &&
        modifiers.indexOf('small') > modifiers.indexOf('blue')
      )
        return no(l.id);
      if (
        l.id === cases[5].id &&
        modifiers.indexOf('wooden') < modifiers.indexOf('old')
      )
        return no(l.id);
      if (l.id === cases[8].id && s.third !== 'wooden') return no(l.id);
      return no('order');
    }
  }
  if (!verb) return yes;
  if (verb !== script.verb) {
    if (l.id === cases[6].id && verb === 'look') return no('inspection');
    if (
      (l.id === cases[1].id && verb === 'becomes') ||
      (l.id === cases[3].id && verb === 'is') ||
      (l.id === cases[4].id && verb === 'looks' && complement === 'a boat') ||
      (l.id === cases[6].id && verb === 'remain') ||
      (l.id === tower.id && ['becomes', 'remains'].includes(verb)) ||
      (l.id === cases[9].id && verb === 'is') ||
      (l.id === cases[10].id && verb === 'remains') ||
      (l.id === cases[11].id && s.third === 'glass' && verb === 'is')
    )
      return no(l.id);
    return no('verb');
  }
  if (complement !== script.complement)
    return no(
      l.id === tower.id && ['a lighthouse', 'a radio mast'].includes(complement)
        ? l.id
        : 'complement',
    );
  return yes;
}
export function consequence(verb: string) {
  const index = Math.max(cueVerbs.indexOf(verb), plural.indexOf(verb));
  return (
    [
      'A direct statement describes the prop now.',
      'The audience gets a visual impression.',
      'The crew carries the previous state forward.',
      'The crew changes the state or role.',
    ][index] ?? ''
  );
}
export const roomInWords: GameDefinition = {
  title: 'A Room in Words',
  genre: 'Theatre direction puzzle',
  setting: 'The design college’s miniature theatre',
  role: 'Director of a silent show',
  guide: {
    name: 'Nilu',
    description: 'A student set designer with a pencil behind one ear.',
  },
  intro: [
    'Did we change the moon, or just the light?',
    'From the seats a flat disc glows. In the wings a lamp stands behind a sheet. Your sentence is the crew’s entire set of instructions.',
  ],
  invitation: 'Take the director’s chair',
  mission:
    'You have eight lines to build a show. Read what the audience sees and what the crew knows.',
  badges: {
    finish: 'Director',
    bounceBack: 'Second Take',
    secure: 'House Writer',
  },
  collectible: 'prop sketch',
  recap: [
    'Put the describing words in a clear order.',
    'Choose the verb your evidence supports.',
    'Let the complement tell us about the subject.',
  ],
  sceneNotes:
    'Stage the complete cue. The house order is size, age, shape, colour, origin, material and noun. A direct statement, an impression, a continuing state and a change ask for different lighting or scenery.',
  id: 'room-in-words',
  skills: [
    {
      id: 'order',
      label: 'Identify and order modifiers',
      mechanic:
        'Set three rotating word drums to isolate a prop among near doubles.',
      objective:
        'Neutral descriptive order and the difference between a property and the noun it modifies.',
      evidence:
        'The prop matches the crew card and its caption sounds natural in the specified house style.',
    },
    {
      id: 'link',
      label: 'Choose a relationship and complement',
      mechanic:
        'Operate the lighting booth through a verb, then supply the matching state or role.',
      objective:
        'The complement says something about the subject. Apparent, sustained and changed states carry different claims.',
      evidence:
        'The audience image and backstage record support the whole line.',
    },
    {
      id: 'direct',
      label: 'Join reference and predication',
      mechanic:
        'Write one complete cue that picks out a prop and determines what happens to it.',
      objective:
        'A noun phrase can name a new role. An adjective phrase can describe a state. The choice of subject constrains the rest of the sentence.',
      evidence:
        'One complete storyboard plays without borrowing a caption from the other prop.',
    },
  ],
  testLabel: 'Stage the room',
  levels: cases.slice(0, 8),
  reviews: cases.slice(8, 11),
  bonus: cases[11],
  design,
  misconceptions,
  designMisconceptions,
  controls: (level) => controlsById[level.id],
  evaluate,
  feedback(l, s, error) {
    if (l.mode === 'design') return designMisconceptions.continuity;
    const text = misconceptions[error];
    if (
      error === 'verb' ||
      error === 'inspection' ||
      (error === l.id &&
        l.mode !== 'cast' &&
        l.id !== tower.id &&
        l.id !== cases[4].id)
    )
      return `${consequence(String(s.verb))} ${text}`;
    return text;
  },
  describe(l, s) {
    const { line } = cue(l, s);
    const script =
      l.mode === 'design'
        ? `Today ${mid(line)} Tomorrow ${mid(cue(l, s, 'next').line)}`
        : line + (l.mode === 'cast' ? '.' : '');
    return `${script} Front view. ${l.goal.front} Backstage. ${l.goal.back}`;
  },
  successLine: (l, s) =>
    l.id === tower.id && s.third === 'steel'
      ? 'The same signal reaches every window.'
      : l.success,
  compareEndings: {
    buttonLabel: 'Send the other signal',
    predictionInvite:
      'Before you change towers, predict which three words shift when you trade the paper lighthouse for the steel radio mast.',
    prompt:
      'Identify the other tower. Choose the relationship and role its crew card supports.',
    initialSetup: (first) => ({
      ...first,
      third: first.third === 'steel' ? 'paper' : 'steel',
    }),
    isDifferent: (a, b) =>
      a.third !== b.third && a.verb !== b.verb && a.complement !== b.complement,
    describeEnding: (l, s) => cue(l, s).line,
    reflection:
      'Which words pick the tower, and which tell the crew whether to rebuild it?',
  },
};
