import { mid } from './words';
import { levelsFor, type LevelText } from './level';
import {
  choice,
  no,
  yes,
  type Control,
  type GameDefinition,
  type Level,
  type Setup,
} from './types';

interface Slot {
  readonly key: string;
  readonly label: string;
  readonly misconception: string;
  readonly options: Readonly<Record<string, string>>;
  /** Finale/design only: which coherent painting each value belongs to. */
  readonly tags?: Readonly<Record<string, string>>;
}

interface Spec {
  readonly slots: readonly Slot[];
  readonly kind: 'painting' | 'finale' | 'design';
}

const SPECS = new Map<string, Spec>();

const slot = (
  key: string,
  label: string,
  misconception: string,
  options: Readonly<Record<string, string>>,
  tags?: Readonly<Record<string, string>>,
): Slot => ({ key, label, misconception, options, tags });

function make(
  skill: string,
  mode: string,
  kind: Spec['kind'],
  text: LevelText,
  goal: Setup,
  slots: readonly Slot[],
  start: Setup,
  solution: Setup,
): Level {
  SPECS.set(text.id, { slots, kind });
  return levelsFor(skill, mode)(text, goal, start, solution);
}

const painting = (
  skill: string,
  text: LevelText,
  goal: Setup,
  slots: readonly Slot[],
  start: Setup,
  solution: Setup,
) => make(skill, skill, 'painting', text, goal, slots, start, solution);

/** The description sentence with the learner's chosen words painted in. */
export function paintingText(level: Level, setup: Setup): string {
  const spec = SPECS.get(level.id);
  let text = String(level.goal.sentence ?? '');
  for (const s of spec?.slots ?? [])
    text = text.replace(`{${s.key}}`, s.options[String(setup[s.key])] ?? '…');
  return text;
}

export const simileStudio: GameDefinition = {
  id: 'simile-studio',
  title: 'The Simile Studio',
  genre: 'Writer’s language painting puzzle',
  setting:
    'A sunny artist studio with a big easel, pots of paint and word cards pinned around the walls.',
  role: 'Word painter',
  guide: {
    name: 'Cleo',
    description:
      'a chameleon artist with a paint-splashed apron, a curly tail and a favourite paintbrush',
  },
  intro: [
    'Hello! I am Cleo the chameleon. I paint pictures, but my favourite paints are words.',
    'A simile compares two things using as…as or like. Strong verbs and adjectives make a description shine.',
    'Help me choose words that fit each scene, so readers can see the picture and feel its mood.',
  ],
  invitation: 'Pick up a word brush',
  mission:
    'Paint descriptions with similes, powerful words and moods for the studio wall.',
  testLabel: 'Show the painting',
  skills: [
    {
      id: 'similes',
      label: 'Choose similes that fit',
      objective:
        'Choose as…as and like comparisons that fit what is being described.',
      mechanic:
        'Paint a description by choosing comparison words that match the scene.',
      evidence:
        'Picks comparisons whose picture matches the thing described, not just any funny phrase.',
    },
    {
      id: 'powerful-words',
      label: 'Use powerful verbs and adjectives',
      objective:
        'Choose precise verbs and adjectives, including alliteration, instead of weak words like went, said and nice.',
      mechanic:
        'Swap weak words on the canvas for strong verbs and describing words that fit the action.',
      evidence:
        'Selects verbs that show exactly how something moves or speaks, and adjectives that add a clear picture.',
    },
    {
      id: 'mood',
      label: 'Create a mood with words',
      objective:
        'Choose words, including personification, that create a calm, exciting or scary mood.',
      mechanic:
        'Paint the same kind of scene with words that all pull towards one feeling.',
      evidence:
        'Keeps every word choice in the same mood and uses personification that fits that mood.',
    },
  ],
  levels: [
    painting(
      'similes',
      {
        id: 'simile-studio-l1',
        stage: 2,
        name: 'Sunshine over the garden gate',
        story:
          'Cleo dips her brush in gold paint. “A sunny morning in the garden! A simile compares two things. Let us say the sun was as bright as something, and the pond shone like something.”',
        task: 'Choose comparisons that fit a shining sun and a shining pond.',
        hints: [
          'Picture the sun. Is it bright, loud, hungry or square?',
          'A gold coin shines. A mirror shines and reflects the sky.',
          'As bright as a gold coin, and the pond shone like a mirror.',
        ],
        success:
          '“As bright as a gold coin!” beams Cleo. “Now readers can see the sunshine.”',
        support:
          'A simile uses as…as or like to compare. Picture both things: do they match?',
      },
      {
        sentence:
          'The sun was as {shine} as {thing}, and the pond shone like {pond}.',
        sceneLabel: 'A sunny garden',
        palette: 'sunny',
        motif: 'sun',
      },
      [
        slot('shine', 'The sun was as … as', 'simile-fit', {
          bright: 'bright',
          loud: 'loud',
          hungry: 'hungry',
          square: 'square',
        }),
        slot('thing', '… as what?', 'simile-fit', {
          coin: 'a gold coin',
          drum: 'a drum',
          sandwich: 'a sandwich',
          brick: 'a brick',
        }),
        slot('pond', 'The pond shone like …', 'simile-fit', {
          mirror: 'a mirror',
          boot: 'a boot',
          thunder: 'thunder',
          soup: 'tomato soup',
        }),
      ],
      { shine: 'loud', thing: 'drum', pond: 'boot' },
      { shine: 'bright', thing: 'coin', pond: 'mirror' },
    ),
    painting(
      'mood',
      {
        id: 'simile-studio-l2',
        stage: 3,
        name: 'Moonlight on the quiet water',
        story:
          '“Now a bedtime picture,” whispers Cleo. “Every word must feel calm and sleepy. We can even let the moon smile, as if it were a person. That is personification.”',
        task: 'Choose words that all create a calm, sleepy mood.',
        hints: [
          'Calm words are soft and quiet. Shouting and crashing are not calm.',
          'A lullaby is a quiet song that helps babies sleep.',
          'The gentle moon smiled, and the waves whispered like a lullaby.',
        ],
        success:
          '“So calm,” sighs Cleo, turning a sleepy blue. “The moon is smiling at us.”',
        support:
          'Mood is the feeling words create. Ask of each word: does it feel calm, or does it feel noisy?',
      },
      {
        sentence:
          'The {moon} moon {verb} over the sea, and the waves whispered like {sound}.',
        sceneLabel: 'A calm bedtime sea',
        palette: 'night',
        motif: 'moon',
      },
      [
        slot('moon', 'The … moon', 'mood-fit', {
          gentle: 'gentle',
          furious: 'furious',
          noisy: 'noisy',
          spiky: 'spiky',
        }),
        slot('verb', 'The moon … over the sea', 'personification-fit', {
          smiled: 'smiled',
          shouted: 'shouted',
          crashed: 'crashed',
          stomped: 'stomped',
        }),
        slot('sound', 'The waves whispered like …', 'mood-fit', {
          lullaby: 'a lullaby',
          alarm: 'a fire alarm',
          plates: 'breaking plates',
          lion: 'a roaring lion',
        }),
      ],
      { moon: 'furious', verb: 'shouted', sound: 'alarm' },
      { moon: 'gentle', verb: 'smiled', sound: 'lullaby' },
    ),
    painting(
      'powerful-words',
      {
        id: 'simile-studio-l3',
        stage: 4,
        name: 'The fast fox at the fence',
        story:
          '“Alliteration is when nearby words start with the same sound,” says Cleo. “Fox, fence and field all start with f. Can we keep the f sound going, with a strong verb too?”',
        task: 'Choose f-words and a powerful verb for the fox jumping the fence.',
        hints: [
          'Listen for the f sound: fox, fence, field. Your words should start with f too.',
          'Went is a weak verb. Which f-verb shows the fox jumping through the air?',
          'The fast fox flew over the fence into the foggy field.',
        ],
        success:
          '“Fast fox flew — f, f, f!” laughs Cleo. “Alliteration makes it fun to say.”',
        support:
          'Say the sentence aloud. Alliteration repeats the same starting sound in nearby words.',
      },
      {
        sentence: 'The {fox} fox {verb} over the fence into the {field} field.',
        sceneLabel: 'A fox in the fields',
        palette: 'meadow',
        motif: 'sun',
      },
      [
        slot('fox', 'The … fox', 'alliteration-fit', {
          fast: 'fast',
          slow: 'slow',
          brown: 'brown',
          little: 'little',
        }),
        slot('verb', 'The fox … over the fence', 'verb-choice', {
          flew: 'flew',
          went: 'went',
          sat: 'sat',
          looked: 'looked',
        }),
        slot('field', 'Into the … field', 'alliteration-fit', {
          foggy: 'foggy',
          dry: 'dry',
          green: 'green',
          wide: 'wide',
        }),
      ],
      { fox: 'slow', verb: 'went', field: 'green' },
      { fox: 'fast', verb: 'flew', field: 'foggy' },
    ),
    painting(
      'similes',
      {
        id: 'simile-studio-l4',
        stage: 4,
        name: 'A heart like a drum',
        story:
          '“Mina is exploring a dark cave,” says Cleo. “Her heart is beating fast because she is excited and a little scared — but she is brave. Paint that with similes.”',
        task: 'Choose similes that fit a fast-beating heart, a brave girl and scary rocks.',
        hints: [
          'A heart that beats fast and loud is like something you hit to make a beat.',
          'Which animal is famous for being brave?',
          'Like a drum, as brave as a lion, past rocks like sleeping giants.',
        ],
        success:
          '“Boom, boom, like a drum,” says Cleo. “And brave as a lion. Poor Mina!”',
        support:
          'Match the feeling as well as the picture: fast and loud, brave, big and scary.',
      },
      {
        sentence:
          'Mina’s heart beat like {heart}. She was as {brave} as {animal}, so she tiptoed past rocks that looked like {rock}.',
        sceneLabel: 'Mina in the cave',
        palette: 'cave',
        motif: 'heart',
      },
      [
        slot('heart', 'Her heart beat like …', 'simile-fit', {
          drum: 'a drum',
          feather: 'a feather',
          puddle: 'a puddle',
          sandwich: 'a sandwich',
        }),
        slot('brave', 'She was as … as', 'simile-fit', {
          brave: 'brave',
          sleepy: 'sleepy',
          hungry: 'hungry',
          round: 'round',
        }),
        slot('animal', '… as which animal?', 'simile-fit', {
          lion: 'a lion',
          snail: 'a snail',
          teapot: 'a teapot',
          sock: 'a sock',
        }),
        slot('rock', 'Rocks that looked like …', 'simile-fit', {
          giants: 'sleeping giants',
          cakes: 'birthday cakes',
          socks: 'wet socks',
          books: 'open books',
        }),
      ],
      { heart: 'feather', brave: 'sleepy', animal: 'snail', rock: 'socks' },
      { heart: 'drum', brave: 'brave', animal: 'lion', rock: 'giants' },
    ),
    painting(
      'mood',
      {
        id: 'simile-studio-l5',
        stage: 5,
        name: 'The whispering wood at dusk',
        story:
          '“A scary picture now,” says Cleo, turning dark green. “The trees can groan like people — personification again. Every word must help the scary mood.”',
        task: 'Choose words that all create a scary mood in the wood.',
        hints: [
          'Scary words are dark, twisted and shadowy. Cheerful and sunny spoil the mood.',
          'Trees that groan and a path that creeps feel alive — and frightening.',
          'Twisted trees groaned, and the shadowy path seemed to creep.',
        ],
        success:
          '“Brrr,” shivers Cleo. “Twisted, groaning, shadowy, creeping. Properly scary.”',
        support:
          'Check every word against the mood. One cheerful word can break a scary picture.',
      },
      {
        sentence:
          'The {trees} trees {verb} in the wind, and the {path} path seemed to {pathverb} towards the house.',
        sceneLabel: 'A scary wood at dusk',
        palette: 'forest',
        motif: 'tree',
      },
      [
        slot('trees', 'The … trees', 'mood-fit', {
          twisted: 'twisted',
          cheerful: 'cheerful',
          tidy: 'tidy',
          sleepy: 'sleepy',
        }),
        slot('verb', 'The trees … in the wind', 'personification-fit', {
          groaned: 'groaned',
          giggled: 'giggled',
          sang: 'sang a happy song',
          waved: 'waved hello',
        }),
        slot('path', 'The … path', 'mood-fit', {
          shadowy: 'shadowy',
          sunny: 'sunny',
          flowery: 'flowery',
          golden: 'golden',
        }),
        slot('pathverb', 'The path seemed to …', 'personification-fit', {
          creep: 'creep',
          dance: 'dance',
          skip: 'skip',
          smile: 'smile',
        }),
      ],
      { trees: 'cheerful', verb: 'giggled', path: 'sunny', pathverb: 'dance' },
      { trees: 'twisted', verb: 'groaned', path: 'shadowy', pathverb: 'creep' },
    ),
    painting(
      'powerful-words',
      {
        id: 'simile-studio-l6',
        stage: 5,
        name: 'The pirate captain’s dash',
        story:
          '“A huge wave is coming!” cries Cleo. “Captain Rosa must run fast and shout loudly. Went and said are too weak. Choose precise verbs that show exactly what she does.”',
        task: 'Choose powerful verbs for running and shouting, and a precise adjective for the wet rope.',
        hints: [
          'Sprinted means ran very fast. Bellowed means shouted very loudly.',
          'The rope is wet from the sea. Which adjective tells us it is hard to hold?',
          'Captain Rosa sprinted, bellowed at the crew, and grabbed the slippery rope.',
        ],
        success:
          '“Sprinted and bellowed!” cheers Cleo. “Now we can see and hear the captain.”',
        support:
          'A precise verb does the job of a verb and an adverb: sprinted is ran quickly, in one word.',
      },
      {
        sentence:
          'Captain Rosa {verb} across the deck, {shout} at the crew, and grabbed the {rope} rope before the wave hit.',
        sceneLabel: 'A pirate ship in a wave',
        palette: 'sea',
        motif: 'wave',
      },
      [
        slot('verb', 'Captain Rosa … across the deck', 'verb-choice', {
          sprinted: 'sprinted',
          went: 'went',
          moved: 'moved',
          was: 'was',
        }),
        slot('shout', 'She … at the crew', 'verb-choice', {
          bellowed: 'bellowed',
          said: 'said',
          whispered: 'whispered',
          mumbled: 'mumbled',
        }),
        slot('rope', 'The … rope', 'adjective-choice', {
          slippery: 'slippery',
          nice: 'nice',
          big: 'big',
          good: 'good',
        }),
      ],
      { verb: 'went', shout: 'said', rope: 'nice' },
      { verb: 'sprinted', shout: 'bellowed', rope: 'slippery' },
    ),
    painting(
      'similes',
      {
        id: 'simile-studio-l7',
        stage: 6,
        name: 'Quiet feet, brave heart',
        story:
          '“Tom creeps into the castle without a sound,” whispers Cleo. “But when the bell rings, he stands up bravely. Two similes: one for quiet, one for brave.”',
        task: 'Choose similes that fit creeping quietly and then being brave.',
        hints: [
          'Which small animal is famous for being quiet?',
          'Quiet as a mouse is a simile people love. Brave has a famous animal too.',
          'As quiet as a mouse, but as brave as a lion.',
        ],
        success:
          '“Quiet as a mouse, brave as a lion,” says Cleo. “Two similes, one hero.”',
        support:
          'Each simile must fit its own moment: quiet for creeping, brave for standing up.',
      },
      {
        sentence:
          'Tom was as {quiet} as {animal} when he crept in, but as {brave} as {lion} when the bell rang.',
        sceneLabel: 'Tom in the castle',
        palette: 'cave',
        motif: 'star',
      },
      [
        slot('quiet', 'Tom was as … as', 'simile-fit', {
          quiet: 'quiet',
          loud: 'loud',
          hungry: 'hungry',
          square: 'square',
        }),
        slot('animal', '… as which animal?', 'simile-fit', {
          mouse: 'a mouse',
          elephant: 'an elephant',
          teapot: 'a teapot',
          drum: 'a drum',
        }),
        slot('brave', 'But as … as', 'simile-fit', {
          brave: 'brave',
          sleepy: 'sleepy',
          round: 'round',
          sweet: 'sweet',
        }),
        slot('lion', '… as what?', 'simile-fit', {
          lion: 'a lion',
          snail: 'a snail',
          cushion: 'a cushion',
          spoon: 'a spoon',
        }),
      ],
      { quiet: 'loud', animal: 'elephant', brave: 'sleepy', lion: 'snail' },
      { quiet: 'quiet', animal: 'mouse', brave: 'brave', lion: 'lion' },
    ),
    make(
      'mood',
      'finale-painting',
      'finale',
      {
        id: 'simile-studio-l8',
        stage: 7,
        name: 'One sea, two skies',
        story:
          '“The last painting is the sea,” says Cleo. “Paint it calm, or paint it stormy — both are wonderful. But every word must match the mood you choose. Predict: can the same sea feel two ways?”',
        task: 'Choose a calm or a stormy mood, then choose a simile, a verb and light that all match that mood.',
        hints: [
          'Decide your mood first: calm or stormy. Then check every word against it.',
          'Calm: smooth glass, whispered, soft and golden. Stormy words are loud and wild.',
          'Calm with smooth glass, whispered and soft golden light works — and the stormy set works too.',
        ],
        success:
          '“A calm sea, like smooth glass,” sighs Cleo. “Every word is peaceful.”',
        support:
          'Mixing calm and stormy words muddles the mood. Keep all four choices in one mood.',
      },
      {
        sentence:
          'Paint the sea with a {mood} mood: the waves were like {simile}, the wind {verb} over the water, and the light was {light}.',
        sceneLabel: 'The sea in two moods',
        palette: 'sea',
        motif: 'wave',
      },
      [
        slot(
          'mood',
          'Choose your mood',
          'mood-fit',
          {
            calm: 'calm',
            stormy: 'stormy',
            giggly: 'giggly',
            hungry: 'hungry',
          },
          { calm: 'calm', stormy: 'stormy', giggly: 'other', hungry: 'other' },
        ),
        slot(
          'simile',
          'The waves were like …',
          'simile-fit',
          {
            glass: 'smooth glass',
            horses: 'angry horses',
            socks: 'wet socks',
            cake: 'birthday cake',
          },
          { glass: 'calm', horses: 'stormy', socks: 'other', cake: 'other' },
        ),
        slot(
          'verb',
          'The wind … over the water',
          'verb-choice',
          {
            whispered: 'whispered',
            howled: 'howled',
            munched: 'munched',
            counted: 'counted sheep',
          },
          {
            whispered: 'calm',
            howled: 'stormy',
            munched: 'other',
            counted: 'other',
          },
        ),
        slot(
          'light',
          'The light was …',
          'adjective-choice',
          {
            golden: 'soft and golden',
            flashing: 'grey and flashing',
            spotty: 'spotty',
            stripy: 'stripy',
          },
          {
            golden: 'calm',
            flashing: 'stormy',
            spotty: 'other',
            stripy: 'other',
          },
        ),
      ],
      { mood: 'giggly', simile: 'socks', verb: 'munched', light: 'spotty' },
      { mood: 'calm', simile: 'glass', verb: 'whispered', light: 'golden' },
    ),
  ],
  reviews: [
    painting(
      'similes',
      {
        id: 'simile-studio-r1',
        stage: 4,
        name: 'Snow like a soft blanket',
        story:
          '“A winter picture,” says Cleo, turning white. “Snow covers everything softly. Choose similes that fit snow, a white roof and sharp icicles.”',
        task: 'Choose comparisons that fit snow, whiteness and icicles.',
        hints: [
          'Snow lies softly over the ground, like something warm on a bed.',
          'Icicles are long, sharp and made of ice. What sharp thing are they like?',
          'Like a soft white blanket, as white as paper, icicles like glass daggers.',
        ],
        success:
          '“A soft white blanket of snow,” says Cleo. “And glass daggers for icicles.”',
        support:
          'Picture each thing first, then choose the comparison that looks like it.',
      },
      {
        sentence:
          'The snow lay like {snow}, the roof was as {white} as {thing}, and icicles hung like {icicles}.',
        sceneLabel: 'A snowy rooftop',
        palette: 'snow',
        motif: 'star',
      },
      [
        slot('snow', 'The snow lay like …', 'simile-fit', {
          blanket: 'a soft white blanket',
          soup: 'a bowl of soup',
          drum: 'a noisy drum',
          field: 'a green field',
        }),
        slot('white', 'The roof was as … as', 'simile-fit', {
          white: 'white',
          loud: 'loud',
          hot: 'hot',
          square: 'square',
        }),
        slot('thing', '… as what?', 'simile-fit', {
          paper: 'a sheet of paper',
          tomato: 'a tomato',
          banana: 'a banana',
          boot: 'a boot',
        }),
        slot('icicles', 'Icicles hung like …', 'simile-fit', {
          daggers: 'glass daggers',
          socks: 'woolly socks',
          spoons: 'spoons',
          pancakes: 'pancakes',
        }),
      ],
      { snow: 'soup', white: 'loud', thing: 'tomato', icicles: 'socks' },
      { snow: 'blanket', white: 'white', thing: 'paper', icicles: 'daggers' },
    ),
    painting(
      'powerful-words',
      {
        id: 'simile-studio-r2',
        stage: 4,
        name: 'The dragon’s mighty roar',
        story:
          '“Daring dragon dived — hear the d alliteration?” asks Cleo. “Choose d-words, a loud verb for the roar, and a precise adjective for the castle windows.”',
        task: 'Choose alliterative d-words, a powerful roaring verb and a precise window adjective.',
        hints: [
          'Dragon, dived and daring all start with d. Nice and sleepy do not.',
          'A dragon does not whisper. Which verb is loudest?',
          'The daring dragon dived and bellowed, and the stained-glass windows rattled.',
        ],
        success:
          '“Daring dragon dived and bellowed!” roars Cleo, quite loudly for a chameleon.',
        support:
          'Alliteration repeats a starting sound. Precise adjectives paint a clearer picture than nice or big.',
      },
      {
        sentence:
          'The {dragon} dragon {verb} over the castle and {roar} so loudly that the {windows} windows rattled.',
        sceneLabel: 'A dragon over the castle',
        palette: 'sunset',
        motif: 'sun',
      },
      [
        slot('dragon', 'The … dragon', 'alliteration-fit', {
          daring: 'daring',
          sleepy: 'sleepy',
          small: 'small',
          nice: 'nice',
        }),
        slot('verb', 'The dragon … over the castle', 'verb-choice', {
          dived: 'dived',
          went: 'went',
          sat: 'sat',
          looked: 'looked',
        }),
        slot('roar', 'It … so loudly', 'verb-choice', {
          bellowed: 'bellowed',
          whispered: 'whispered',
          said: 'said',
          mumbled: 'mumbled',
        }),
        slot('windows', 'The … windows', 'adjective-choice', {
          stained: 'stained-glass',
          nice: 'nice',
          big: 'big',
          good: 'good',
        }),
      ],
      { dragon: 'sleepy', verb: 'went', roar: 'whispered', windows: 'nice' },
      { dragon: 'daring', verb: 'dived', roar: 'bellowed', windows: 'stained' },
    ),
    painting(
      'mood',
      {
        id: 'simile-studio-r3',
        stage: 4,
        name: 'Lanterns at the street party',
        story:
          '“A joyful street party!” cheers Cleo, turning orange and pink. “The lanterns can dance like people. Every word must feel happy and bright.”',
        task: 'Choose words that all create a joyful mood.',
        hints: [
          'Joyful words are golden and dancing. Gloomy and scary belong to other moods.',
          'Happy music makes feet want to move. How do they move?',
          'Golden lanterns danced, and the music made feet tap with joy.',
        ],
        success:
          '“Golden, dancing, tapping with joy,” beams Cleo. “A party on the page.”',
        support: 'Ask of each word: does it feel joyful, gloomy or scary?',
      },
      {
        sentence:
          'The {lanterns} lanterns {verb} above the street, and the music made everyone’s feet {feet}.',
        sceneLabel: 'A joyful street party',
        palette: 'festival',
        motif: 'star',
      },
      [
        slot('lanterns', 'The … lanterns', 'mood-fit', {
          golden: 'golden',
          gloomy: 'gloomy',
          scary: 'scary',
          dull: 'dull',
        }),
        slot('verb', 'The lanterns … above the street', 'personification-fit', {
          danced: 'danced',
          sulked: 'sulked',
          hid: 'hid',
          grumbled: 'grumbled',
        }),
        slot('feet', 'Everyone’s feet …', 'mood-fit', {
          tap: 'tap with joy',
          drag: 'drag sadly',
          freeze: 'freeze with fear',
          asleep: 'fall asleep',
        }),
      ],
      { lanterns: 'gloomy', verb: 'sulked', feet: 'drag' },
      { lanterns: 'golden', verb: 'danced', feet: 'tap' },
    ),
  ],
  bonus: painting(
    'similes',
    {
      id: 'simile-studio-bonus',
      stage: 8,
      name: 'The phoenix over the rooftops',
      story:
        'Cleo gasps. “A phoenix! A magical fire bird, rising over the rooftops at dawn. This painting needs your finest similes.”',
      task: 'Choose similes that fit a fiery bird rising, shining wings and a clear cry.',
      hints: [
        'A phoenix rises from fire. What does it rise like?',
        'Its wings shine like the morning sun, and its cry is clear like a bell.',
        'Like a flame from the fire, as bright as the morning sun, a cry like a silver bell.',
      ],
      success:
        '“Like a flame, bright as the sun, clear as a silver bell,” whispers Cleo. “Magnificent.”',
      support:
        'Match each simile to its sense: sight for the wings, sound for the cry.',
    },
    {
      sentence:
        'The phoenix rose like {rise}, its wings were as {bright} as {thing}, and its cry rang like {cry} over the rooftops.',
      sceneLabel: 'A phoenix at dawn',
      palette: 'sunset',
      motif: 'sun',
    },
    [
      slot('rise', 'The phoenix rose like …', 'simile-fit', {
        flame: 'a flame from the fire',
        sock: 'a wet sock',
        puddle: 'a puddle',
        sandwich: 'a sandwich',
      }),
      slot('bright', 'Its wings were as … as', 'simile-fit', {
        bright: 'bright',
        dull: 'dull',
        quiet: 'quiet',
        square: 'square',
      }),
      slot('thing', '… as what?', 'simile-fit', {
        sun: 'the morning sun',
        stone: 'a grey stone',
        boot: 'a boot',
        cabbage: 'a cabbage',
      }),
      slot('cry', 'Its cry rang like …', 'simile-fit', {
        bell: 'a silver bell',
        tap: 'a dripping tap',
        snore: 'a snore',
        whisper: 'a tiny whisper',
      }),
    ],
    { rise: 'sock', bright: 'dull', thing: 'stone', cry: 'tap' },
    { rise: 'flame', bright: 'bright', thing: 'sun', cry: 'bell' },
  ),
  badges: {
    finish: 'Word Painter',
    bounceBack: 'Try Another Colour Star',
    secure: 'Master of Similes',
  },
  collectible: 'golden paintbrush',
  recap: [
    'A simile compares two things using as…as or like, and the comparison must fit the picture.',
    'Powerful verbs and precise adjectives show exactly what happens; alliteration repeats a starting sound.',
    'Mood comes from every word pulling the same way, and personification lets things act like people.',
  ],
  sceneNotes:
    'Each description is painted on Cleo’s easel as the words are chosen, with the scene’s colours and mood changing around the canvas.',
  controls: (level) =>
    (SPECS.get(level.id)?.slots ?? []).map((s): Control =>
      choice(s.key, s.label, s.options),
    ),
  evaluate: (level, setup) => {
    const spec = SPECS.get(level.id);
    if (!spec) return no('simile-fit');
    if (spec.kind === 'painting') {
      for (const s of spec.slots)
        if (setup[s.key] !== level.solution[s.key]) return no(s.misconception);
      return yes;
    }
    const tags = spec.slots.map(
      (s) => s.tags?.[String(setup[s.key])] ?? 'other',
    );
    if (tags.every((tag) => tag === tags[0] && tag !== 'other')) return yes;
    if (spec.kind === 'finale') {
      const stray = spec.slots.findIndex((s, i) => tags[i] === 'other');
      if (stray >= 0) return no(spec.slots[stray].misconception);
      return no('finale-mixed-mood');
    }
    // Design: name the kind of word that does not belong.
    if (tags[1] === 'other') return no('design-simile-fit');
    if (tags[2] === 'other' || tags[3] === 'other')
      return no('design-weak-word');
    if (tags[0] === 'other') return no('design-setting');
    return no('design-mixed-scene');
  },
  describe: (level, setup) =>
    `On Cleo's easel, ${String(level.goal.sceneLabel ?? 'a scene').replace(/^(A|The) /, mid)} is painted in words: “${paintingText(level, setup)}”`,
  misconceptions: {
    'simile-fit':
      '“That comparison does not fit the picture,” says Cleo. “Picture both things. Do they match in how they look, sound or feel?”',
    'verb-choice':
      '“That verb is too weak, or it does not fit the action,” says Cleo. “Choose a verb that shows exactly how it happens.”',
    'adjective-choice':
      '“That adjective does not paint a clear picture,” says Cleo. “Nice and big tell us very little. Be precise.”',
    'alliteration-fit':
      '“Listen to the starting sounds,” says Cleo. “Alliteration repeats the same sound in nearby words.”',
    'mood-fit':
      '“That word pulls against the mood,” says Cleo. “Ask how the word feels: calm, joyful, scary or stormy?”',
    'personification-fit':
      '“Personification lets a thing act like a person,” says Cleo. “Choose the human action that fits this mood.”',
    'finale-mixed-mood':
      '“You have mixed calm and stormy words,” says Cleo. “Choose one mood for the sea and make every word match it.”',
  },
  successLine: (level, setup) =>
    level.mode === 'finale-painting' && setup.mood === 'stormy'
      ? '“A stormy sea, like angry horses!” cries Cleo. “Every word is wild.”'
      : level.success,
  compareEndings: {
    buttonLabel: 'Paint the sea the other way',
    prompt:
      'Predict first: if you painted the sea with the opposite mood, which words would have to change? Then paint that different sea.',
    reflection:
      'Both seas use a simile, a verb and light words. What changed to turn calm into stormy, or stormy into calm?',
    isDifferent: (first, second) => first.mood !== second.mood,
    initialSetup: (first) => ({ ...first }),
    describeEnding: (_level, setup) =>
      setup.mood === 'stormy'
        ? 'Stormy sea · waves like angry horses, wind howling'
        : 'Calm sea · waves like smooth glass, wind whispering',
  },
  design: make(
    'similes',
    'design-painting',
    'design',
    {
      id: 'simile-studio-design',
      stage: 7,
      name: 'Paint a place of your own',
      story:
        '“Your turn to be the artist,” says Cleo. “Choose a favourite place — a sunny garden, a busy harbour or a deep forest — then paint it with a simile, a verb and light that all belong there.”',
      task: 'Choose a setting, then choose a simile, a verb and light that all fit that setting. Do not mix places.',
      hints: [
        'Choose your place first. Then ask of each word: does it belong in this place?',
        'Bees and warm honey belong in a garden. Salty spray belongs at a harbour.',
        'A sunny garden with warm honey, humming bees and soft golden light works — and so do the harbour and forest sets.',
      ],
      success:
        '“Your own place, painted in words that all belong together,” says Cleo. “On the studio wall it goes.”',
      support:
        'Organise your words by place: garden words, harbour words and forest words each make one coherent painting.',
    },
    {
      sentence:
        'In {setting}, the air felt like {simile}; something {verb} nearby, and the light was {light}.',
      sceneLabel: 'A place of your own',
      palette: 'meadow',
      motif: 'sun',
    },
    [
      slot(
        'setting',
        'Choose your setting',
        'design-setting',
        {
          garden: 'a sunny garden',
          harbour: 'a busy harbour',
          forest: 'a deep forest',
          carpark: 'a car park',
        },
        {
          garden: 'garden',
          harbour: 'harbour',
          forest: 'forest',
          carpark: 'other',
        },
      ),
      slot(
        'simile',
        'The air felt like …',
        'design-simile-fit',
        {
          honey: 'warm honey',
          spray: 'salty spray',
          blanket: 'a cool green blanket',
          custard: 'a bowl of custard',
        },
        {
          honey: 'garden',
          spray: 'harbour',
          blanket: 'forest',
          custard: 'other',
        },
      ),
      slot(
        'verb',
        'Something … nearby',
        'design-weak-word',
        {
          bees: 'hummed among the flowers',
          ropes: 'clanged against the boats',
          leaves: 'rustled in the tall trees',
          homework: 'did its homework',
        },
        {
          bees: 'garden',
          ropes: 'harbour',
          leaves: 'forest',
          homework: 'other',
        },
      ),
      slot(
        'light',
        'The light was …',
        'design-weak-word',
        {
          golden: 'soft and golden',
          sparkling: 'bright and sparkling',
          green: 'dim and green',
          spotty: 'spotty and square',
        },
        {
          golden: 'garden',
          sparkling: 'harbour',
          green: 'forest',
          spotty: 'other',
        },
      ),
    ],
    { setting: 'garden', simile: 'spray', verb: 'leaves', light: 'spotty' },
    { setting: 'garden', simile: 'honey', verb: 'bees', light: 'golden' },
  ),
  designMisconceptions: {
    'design-setting':
      '“That setting has no matching word paints in the studio,” says Cleo. “Choose the garden, the harbour or the forest.”',
    'design-simile-fit':
      '“That simile does not belong in any of our places,” says Cleo. “Picture the air in your setting and compare it with something that fits.”',
    'design-weak-word':
      '“That word does not belong in your place,” says Cleo. “Choose a verb and light that fit your setting.”',
    'design-mixed-scene':
      '“You have mixed words from different places,” says Cleo. “Keep every word in one setting so the painting holds together.”',
  },
};
