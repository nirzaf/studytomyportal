import {
  choice,
  no,
  yes,
  type GameDefinition,
  type Level,
  type Setup,
  type Stage,
} from './types';

/**
 * The Word Garden — Year 4 iPrimary English vocabulary.
 * Plant word-seeds: use sentence clues for meaning, choose synonyms,
 * antonyms and shades of meaning, and build words with prefixes and
 * suffixes. Every wrong option carries the misconception it reveals;
 * the finale and the design bed have their own rules below.
 */

/** [value, label] for the correct option, [value, label, misconception] otherwise. */
type OptionDef = readonly [string, string, string?];

interface ControlDef {
  readonly key: string;
  readonly label: string;
  readonly start: string;
  readonly options: readonly OptionDef[];
}

interface LevelDef {
  readonly id: string;
  readonly stage: Stage;
  readonly skill: string;
  readonly mode: string;
  readonly name: string;
  readonly story: string;
  readonly task: string;
  readonly prompt: string;
  readonly built: (labels: readonly string[]) => string;
  readonly controls: readonly ControlDef[];
  /** Only for the finale and design bed, which accept more than one setup. */
  readonly solution?: Setup;
  readonly hints: readonly [string, string, string];
  readonly success: string;
  readonly support: string;
}

const bed =
  (prefix: string) =>
  (labels: readonly string[]): string =>
    `${prefix}: ${labels.join(' · ')}`;

const DEFS: readonly LevelDef[] = [
  {
    id: 'word-garden-l1',
    stage: 2,
    skill: 'context-clues',
    mode: 'clues',
    name: 'A very tired puppy',
    story:
      'Hazel the hedgehog opens the gate. “Read my seed label: The puppy was exhausted after running all day, so it curled up and slept. The other words are clues.”',
    task: 'Plant three seeds. Choose what exhausted means, the clue words that tell you, and a word that could replace exhausted.',
    prompt:
      'The puppy was exhausted after running all day, so it curled up and slept.',
    built: bed('Exhausted bed'),
    controls: [
      {
        key: 'meaning',
        label: 'What exhausted means',
        start: 'wide-awake',
        options: [
          ['very-tired', 'very tired'],
          ['wide-awake', 'wide awake', 'opposite-meaning'],
          ['very-hungry', 'very hungry', 'clue-missed'],
          ['very-noisy', 'very noisy', 'clue-missed'],
        ],
      },
      {
        key: 'clue',
        label: 'Clue words in the sentence',
        start: 'the-puppy',
        options: [
          ['the-puppy', 'the puppy', 'clue-missed'],
          ['running-slept', 'running all day, then slept'],
          ['was', 'was', 'clue-missed'],
          ['curled', 'curled', 'clue-missed'],
        ],
      },
      {
        key: 'replace',
        label: 'A word to replace exhausted',
        start: 'energetic',
        options: [
          ['energetic', 'energetic', 'opposite-meaning'],
          ['thirsty', 'thirsty', 'clue-missed'],
          ['worn-out', 'worn out'],
          ['exhaled', 'exhaled', 'similar-looking'],
        ],
      },
    ],
    hints: [
      'Look at what the puppy did before and after: running, then sleeping.',
      'A puppy that sleeps after running all day needs rest, not food.',
      'Exhausted means very tired. Worn out can replace it.',
    ],
    success: '“Exhausted means very tired,” says Hazel. “The clues told you.”',
    support:
      'Clue words sit around a new word. Running all day and then sleeping both point to tired.',
  },
  {
    id: 'word-garden-l2',
    stage: 3,
    skill: 'word-families',
    mode: 'families',
    name: 'How big is enormous?',
    story:
      '“Words for size grow in a row, from small to huge,” says Hazel. “The enormous elephant cannot fit through my little gate.”',
    task: 'Plant a synonym for enormous, its antonym (opposite), and a word that means big, but is weaker than enormous.',
    prompt: 'The enormous elephant cannot fit through the little gate.',
    built: bed('Size bed'),
    controls: [
      {
        key: 'synonym',
        label: 'Synonym for enormous',
        start: 'big',
        options: [
          ['big', 'big', 'shade-of-meaning'],
          ['huge', 'huge'],
          ['grey', 'grey', 'clue-missed'],
          ['sleepy', 'sleepy', 'clue-missed'],
        ],
      },
      {
        key: 'antonym',
        label: 'Antonym of enormous',
        start: 'gigantic',
        options: [
          ['gigantic', 'gigantic', 'opposite-meaning'],
          ['massive', 'massive', 'opposite-meaning'],
          ['tiny', 'tiny'],
          ['wide', 'wide', 'not-opposite'],
        ],
      },
      {
        key: 'shade',
        label: 'Means big, but weaker than enormous',
        start: 'enormous',
        options: [
          ['small', 'small', 'opposite-meaning'],
          ['enormous', 'enormous', 'shade-of-meaning'],
          ['large', 'large'],
          ['vast', 'vast', 'shade-of-meaning'],
        ],
      },
    ],
    hints: [
      'A synonym means nearly the same. An antonym means the opposite.',
      'Enormous is much stronger than big. Its opposite is very, very small.',
      'Huge is the synonym, tiny is the antonym, and large means big but is weaker than enormous.',
    ],
    success:
      '“Huge, tiny and large,” says Hazel. “Same family, different sizes.”',
    support:
      'Shades of meaning are like steps: small, large, huge, enormous. Big and large sit on the same step.',
  },
  {
    id: 'word-garden-l3',
    stage: 4,
    skill: 'build-words',
    mode: 'build',
    name: 'Prefixes at the front gate',
    story:
      '“A prefix grows at the front of a word and changes its meaning,” says Hazel. “Un- can mean not, and re- can mean again.”',
    task: 'Build three words: one meaning not happy, one meaning full of care, and one meaning do again.',
    prompt: 'Build: not happy · full of care · do again',
    built: (labels) => `Built words: ${labels.join(' · ')}`,
    controls: [
      {
        key: 'not-happy',
        label: 'Word meaning not happy',
        start: 're-happy',
        options: [
          ['re-happy', 're- + happy', 'prefix-meaning'],
          ['un-happy', 'un- + happy'],
          ['pre-happy', 'pre- + happy', 'prefix-meaning'],
          ['dis-happy', 'dis- + happy', 'not-a-word'],
        ],
      },
      {
        key: 'full-of-care',
        label: 'Word meaning full of care',
        start: 'care-less',
        options: [
          ['care-less', 'care + -less', 'suffix-meaning'],
          ['care-ness', 'care + -ness', 'suffix-meaning'],
          ['care-ful', 'care + -ful'],
          ['care-ly', 'care + -ly', 'suffix-meaning'],
        ],
      },
      {
        key: 'do-again',
        label: 'Word meaning do again',
        start: 'un-do',
        options: [
          ['un-do', 'un- + do', 'prefix-meaning'],
          ['pre-do', 'pre- + do', 'not-a-word'],
          ['dis-do', 'dis- + do', 'not-a-word'],
          ['re-do', 're- + do'],
        ],
      },
    ],
    hints: [
      'Un- means not. Re- means again. The suffix -ful means full of.',
      'Careless means without care, so it is the opposite of full of care.',
      'Unhappy, careful and redo are the three built words.',
    ],
    success:
      '“Unhappy, careful, redo,” says Hazel. “Three new words from old roots.”',
    support:
      'A prefix goes before the root word. A suffix goes after it. Both change the meaning.',
  },
  {
    id: 'word-garden-l4',
    stage: 4,
    skill: 'context-clues',
    mode: 'clues',
    name: 'The vase that cracked',
    story:
      'Hazel points to a label: “The fragile vase cracked when it fell, so we wrapped it in soft cloth. Which clue tells you most clearly?”',
    task: 'Choose what fragile means, the clearest clue words, and an antonym of fragile.',
    prompt:
      'The fragile vase cracked when it fell, so we wrapped it in soft cloth.',
    built: bed('Fragile bed'),
    controls: [
      {
        key: 'meaning',
        label: 'What fragile means',
        start: 'very-strong',
        options: [
          ['very-strong', 'very strong', 'opposite-meaning'],
          ['easily-broken', 'easily broken'],
          ['very-heavy', 'very heavy', 'clue-missed'],
          ['made-of-glass', 'made of glass', 'clue-missed'],
        ],
      },
      {
        key: 'clue',
        label: 'Clearest clue words',
        start: 'the-vase',
        options: [
          ['the-vase', 'the vase', 'clue-missed'],
          ['so-we', 'so we', 'clue-missed'],
          ['in-soft-cloth', 'in soft cloth', 'clue-missed'],
          ['cracked-fell', 'cracked when it fell'],
        ],
      },
      {
        key: 'antonym',
        label: 'Antonym of fragile',
        start: 'delicate',
        options: [
          ['delicate', 'delicate', 'opposite-meaning'],
          ['sturdy', 'sturdy'],
          ['breakable', 'breakable', 'opposite-meaning'],
          ['fragment', 'fragment', 'similar-looking'],
        ],
      },
    ],
    hints: [
      'Something that cracks when it falls is not strong.',
      'Fragile things break easily, so people wrap them to protect them.',
      'Fragile means easily broken. Sturdy is its opposite.',
    ],
    success: '“Fragile means easily broken,” says Hazel. “Handle with care.”',
    support:
      'Delicate and breakable mean nearly the same as fragile. An antonym must mean the opposite: sturdy.',
  },
  {
    id: 'word-garden-l5',
    stage: 5,
    skill: 'word-families',
    mode: 'families',
    name: 'Cross, angry, furious',
    story:
      '“Feelings have shades too,” says Hazel. “Tom was furious when his tower fell — much more than a bit cross.”',
    task: 'Plant a synonym for furious, its antonym, and the weakest word for feeling angry.',
    prompt: 'Tom was furious when his tower fell.',
    built: bed('Feeling bed'),
    controls: [
      {
        key: 'synonym',
        label: 'Synonym for furious',
        start: 'cross',
        options: [
          ['cross', 'cross', 'shade-of-meaning'],
          ['very-angry', 'very angry'],
          ['pleased', 'pleased', 'opposite-meaning'],
          ['tired', 'tired', 'clue-missed'],
        ],
      },
      {
        key: 'antonym',
        label: 'Antonym of furious',
        start: 'angry',
        options: [
          ['angry', 'angry', 'opposite-meaning'],
          ['shouting', 'shouting', 'clue-missed'],
          ['calm', 'calm'],
          ['furry', 'furry', 'similar-looking'],
        ],
      },
      {
        key: 'weakest',
        label: 'Weakest angry word',
        start: 'enraged',
        options: [
          ['enraged', 'enraged', 'shade-of-meaning'],
          ['livid', 'livid', 'shade-of-meaning'],
          ['fuming', 'fuming', 'shade-of-meaning'],
          ['slightly-annoyed', 'slightly annoyed'],
        ],
      },
    ],
    hints: [
      'Furious is a very strong angry word, stronger than cross.',
      'The opposite of furious is a quiet, peaceful feeling.',
      'Very angry, calm, and slightly annoyed as the weakest shade.',
    ],
    success:
      '“Furious is the top of the angry steps,” says Hazel. “Calm is far below.”',
    support:
      'Enraged, livid and fuming are all strong shades. Slightly annoyed is only a little bit angry.',
  },
  {
    id: 'word-garden-l6',
    stage: 5,
    skill: 'build-words',
    mode: 'build',
    name: 'Dislike, preview, kindness',
    story:
      '“Dis- can mean not, pre- means before, and -ness makes a word for a state or quality,” says Hazel, watering the roots.',
    task: 'Build three words: one meaning do not like, one meaning see before, and one meaning the quality of being kind.',
    prompt: 'Build: do not like · see before · quality of being kind',
    built: (labels) => `Built words: ${labels.join(' · ')}`,
    controls: [
      {
        key: 'not-like',
        label: 'Word meaning do not like',
        start: 'un-like',
        options: [
          ['un-like', 'un- + like', 'unlike'],
          ['dis-like', 'dis- + like'],
          ['re-like', 're- + like', 'not-a-word'],
          ['pre-like', 'pre- + like', 'not-a-word'],
        ],
      },
      {
        key: 'see-before',
        label: 'Word meaning see before',
        start: 're-view',
        options: [
          ['re-view', 're- + view', 'prefix-meaning'],
          ['un-view', 'un- + view', 'not-a-word'],
          ['pre-view', 'pre- + view'],
          ['dis-view', 'dis- + view', 'not-a-word'],
        ],
      },
      {
        key: 'kind-quality',
        label: 'Word for the quality of being kind',
        start: 'kind-ly',
        options: [
          ['kind-ly', 'kind + -ly', 'suffix-meaning'],
          ['kind-less', 'kind + -less', 'not-a-word'],
          ['kind-ful', 'kind + -ful', 'not-a-word'],
          ['kind-ness', 'kind + -ness'],
        ],
      },
    ],
    hints: [
      'Unlike means different from. The word for do not like needs another prefix.',
      'Review means look again. Preview means see something early, before the main event.',
      'Dislike, preview and kindness are the three built words.',
    ],
    success:
      '“Dislike, preview, kindness,” says Hazel. “Each affix did its job.”',
    support:
      'Kindly tells how someone acts. Kindness names the quality itself, because -ness makes a naming word.',
  },
  {
    id: 'word-garden-l7',
    stage: 6,
    skill: 'context-clues',
    mode: 'clues',
    name: 'Ice on the narrow path',
    story:
      'Hazel reads the last label slowly: “Although the path was treacherous with ice, Ana walked slowly and held the rail.”',
    task: 'Choose what treacherous means, the clue words, and a synonym for treacherous.',
    prompt:
      'Although the path was treacherous with ice, Ana walked slowly and held the rail.',
    built: bed('Treacherous bed'),
    controls: [
      {
        key: 'meaning',
        label: 'What treacherous means',
        start: 'safe',
        options: [
          ['safe', 'safe', 'opposite-meaning'],
          ['long', 'long', 'clue-missed'],
          ['dangerous', 'dangerous'],
          ['icy', 'icy', 'clue-missed'],
        ],
      },
      {
        key: 'clue',
        label: 'Clue words in the sentence',
        start: 'the-path',
        options: [
          ['the-path', 'the path', 'clue-missed'],
          ['ice-slowly-rail', 'ice, walked slowly, held the rail'],
          ['ana-walked', 'Ana walked', 'clue-missed'],
          ['although', 'although', 'clue-missed'],
        ],
      },
      {
        key: 'synonym',
        label: 'Synonym for treacherous',
        start: 'treasure',
        options: [
          ['treasure', 'treasure', 'similar-looking'],
          ['steady', 'steady', 'opposite-meaning'],
          ['slippery', 'slippery', 'clue-missed'],
          ['risky', 'risky'],
        ],
      },
    ],
    hints: [
      'Ana walked slowly and held the rail. Why would she do that?',
      'Ice on a path can make you fall. The word describes danger, not just ice.',
      'Treacherous means dangerous. Risky is a synonym.',
    ],
    success:
      '“Treacherous means dangerous,” says Hazel. “You used every clue.”',
    support:
      'Treasure looks a little like treacherous, but it means something precious. Similar spelling is not similar meaning.',
  },
  {
    id: 'word-garden-l8',
    stage: 7,
    skill: 'word-families',
    mode: 'finale-beds',
    name: 'Two story beds for the show',
    story:
      '“For the garden show, plant a pair of words that tells one story,” says Hazel. “Either not happy with full of care, or do not like with without hope. Predict: can both stories grow?”',
    task: 'Build a matching pair: a prefix and root for the first word, and a root and suffix for the second. The pair must tell one of Hazel’s two stories.',
    prompt:
      'Story pair: not happy + full of care, OR do not like + without hope',
    built: (labels) =>
      `Your pair: ${labels[0]}${labels[1]} + ${labels[2]}${labels[3]}`,
    controls: [
      {
        key: 'prefix',
        label: 'First word prefix',
        start: 're',
        options: [
          ['un', 'un-'],
          ['dis', 'dis-'],
          ['re', 're-'],
          ['pre', 'pre-'],
        ],
      },
      {
        key: 'root-one',
        label: 'First word root',
        start: 'do',
        options: [
          ['happy', 'happy'],
          ['like', 'like'],
          ['do', 'do'],
          ['view', 'view'],
        ],
      },
      {
        key: 'root-two',
        label: 'Second word root',
        start: 'help',
        options: [
          ['care', 'care'],
          ['hope', 'hope'],
          ['help', 'help'],
          ['joy', 'joy'],
        ],
      },
      {
        key: 'suffix',
        label: 'Second word suffix',
        start: 'ful',
        options: [
          ['ful', '-ful'],
          ['less', '-less'],
          ['ness', '-ness'],
          ['ly', '-ly'],
        ],
      },
    ],
    solution: {
      prefix: 'un',
      'root-one': 'happy',
      'root-two': 'care',
      suffix: 'ful',
    },
    hints: [
      'Choose one story first, then build both of its words.',
      'Not happy needs un-. Full of care needs -ful. The other story uses dis- and -less.',
      'Unhappy with careful works — and dislike with hopeless tells the other story.',
    ],
    success: 'A sad but caring bed: unhappy beside careful, both in bloom.',
    support:
      'The two words must match as a pair. Real words from different stories do not fit the show rules.',
  },
];

const REVIEWS: readonly LevelDef[] = [
  {
    id: 'word-garden-r1',
    stage: 4,
    skill: 'context-clues',
    mode: 'clues',
    name: 'The two-hundred-year tree',
    story:
      '“One more label,” says Hazel. “The ancient tree was planted two hundred years ago, and birds sang in its branches.”',
    task: 'Choose what ancient means, the clue words, and an antonym of ancient.',
    prompt:
      'The ancient tree was planted two hundred years ago, and birds sang in its branches.',
    built: bed('Ancient bed'),
    controls: [
      {
        key: 'meaning',
        label: 'What ancient means',
        start: 'brand-new',
        options: [
          ['brand-new', 'brand new', 'opposite-meaning'],
          ['very-old', 'very old'],
          ['very-tall', 'very tall', 'clue-missed'],
          ['green', 'green', 'clue-missed'],
        ],
      },
      {
        key: 'clue',
        label: 'Clue words in the sentence',
        start: 'the-tree',
        options: [
          ['the-tree', 'the tree', 'clue-missed'],
          ['in-its-branches', 'in its branches', 'clue-missed'],
          ['two-hundred-years', 'planted two hundred years ago'],
          ['birds-sang', 'birds sang', 'clue-missed'],
        ],
      },
      {
        key: 'antonym',
        label: 'Antonym of ancient',
        start: 'old',
        options: [
          ['old', 'old', 'opposite-meaning'],
          ['antique', 'antique', 'opposite-meaning'],
          ['ancestor', 'ancestor', 'similar-looking'],
          ['modern', 'modern'],
        ],
      },
    ],
    hints: [
      'Two hundred years is a very long time.',
      'Ancient is stronger than just old.',
      'Ancient means very old. Modern is its opposite.',
    ],
    success: '“Ancient means very old,” says Hazel. “Older than my gate.”',
    support:
      'An ancestor is a person from long ago in your family. It looks like ancient but is not its opposite.',
  },
  {
    id: 'word-garden-r2',
    stage: 4,
    skill: 'word-families',
    mode: 'families',
    name: 'Brave words in a row',
    story:
      '“The brave mouse crossed the dark garden,” says Hazel. “Let us grow its word family.”',
    task: 'Plant a synonym for brave, its antonym, and a stronger word than brave.',
    prompt: 'The brave mouse crossed the dark garden.',
    built: bed('Brave bed'),
    controls: [
      {
        key: 'synonym',
        label: 'Synonym for brave',
        start: 'frightened',
        options: [
          ['frightened', 'frightened', 'opposite-meaning'],
          ['courageous', 'courageous'],
          ['strong', 'strong', 'clue-missed'],
          ['kind', 'kind', 'clue-missed'],
        ],
      },
      {
        key: 'antonym',
        label: 'Antonym of brave',
        start: 'bold',
        options: [
          ['bold', 'bold', 'opposite-meaning'],
          ['fearless', 'fearless', 'opposite-meaning'],
          ['timid', 'timid'],
          ['bravely', 'bravely', 'similar-looking'],
        ],
      },
      {
        key: 'stronger',
        label: 'Stronger than brave',
        start: 'a-little-brave',
        options: [
          ['a-little-brave', 'a little brave', 'shade-of-meaning'],
          ['careful', 'careful', 'clue-missed'],
          ['quiet', 'quiet', 'clue-missed'],
          ['heroic', 'heroic'],
        ],
      },
    ],
    hints: [
      'A brave person does something even when it is frightening.',
      'Timid means shy and easily frightened.',
      'Courageous, timid, and heroic as the stronger shade.',
    ],
    success: '“Courageous mouse, heroic heart,” says Hazel proudly.',
    support:
      'Bravely tells how someone acts. It is in the family, but it is not the opposite of brave.',
  },
  {
    id: 'word-garden-r3',
    stage: 4,
    skill: 'build-words',
    mode: 'build',
    name: 'Without hope, quickly, not kind',
    story:
      '“Three more seeds,” says Hazel. “Remember: -less means without, and -ly often tells how something is done.”',
    task: 'Build three words: one meaning without hope, one meaning in a quick way, and one meaning not kind.',
    prompt: 'Build: without hope · in a quick way · not kind',
    built: (labels) => `Built words: ${labels.join(' · ')}`,
    controls: [
      {
        key: 'without-hope',
        label: 'Word meaning without hope',
        start: 'hope-ful',
        options: [
          ['hope-ful', 'hope + -ful', 'suffix-meaning'],
          ['hope-less', 'hope + -less'],
          ['hope-ness', 'hope + -ness', 'suffix-meaning'],
          ['hope-ly', 'hope + -ly', 'suffix-meaning'],
        ],
      },
      {
        key: 'quick-way',
        label: 'Word meaning in a quick way',
        start: 'quick-ness',
        options: [
          ['quick-ness', 'quick + -ness', 'suffix-meaning'],
          ['quick-ful', 'quick + -ful', 'not-a-word'],
          ['quick-ly', 'quick + -ly'],
          ['quick-less', 'quick + -less', 'not-a-word'],
        ],
      },
      {
        key: 'not-kind',
        label: 'Word meaning not kind',
        start: 'dis-kind',
        options: [
          ['dis-kind', 'dis- + kind', 'not-a-word'],
          ['re-kind', 're- + kind', 'not-a-word'],
          ['pre-kind', 'pre- + kind', 'not-a-word'],
          ['un-kind', 'un- + kind'],
        ],
      },
    ],
    hints: [
      '-Less means without. -Ly tells how. Un- can mean not.',
      'Hopeful is the opposite of without hope.',
      'Hopeless, quickly and unkind are the three built words.',
    ],
    success: '“Hopeless, quickly, unkind,” says Hazel. “Neatly built.”',
    support:
      'Not every prefix fits every root. Diskind is not an English word, but unkind is.',
  },
];

const BONUS: LevelDef = {
  id: 'word-garden-bonus',
  stage: 8,
  skill: 'build-words',
  mode: 'build',
  name: 'Ben and the lost map',
  story:
    'Hazel whispers, “A bonus label: After losing the map, Ben felt hopeless and sat down.”',
  task: 'Choose what hopeless means, build the word hopeless from its parts, and plant its antonym.',
  prompt: 'After losing the map, Ben felt hopeless and sat down.',
  built: bed('Hopeless bed'),
  controls: [
    {
      key: 'meaning',
      label: 'What hopeless means',
      start: 'full-of-hope',
      options: [
        ['full-of-hope', 'full of hope', 'opposite-meaning'],
        ['without-hope', 'without hope'],
        ['very-tired', 'very tired', 'clue-missed'],
        ['lost', 'lost', 'clue-missed'],
      ],
    },
    {
      key: 'build',
      label: 'Parts that build hopeless',
      start: 'hope-ful-parts',
      options: [
        ['hope-ful-parts', 'hope + -ful', 'suffix-meaning'],
        ['hope-ness-parts', 'hope + -ness', 'suffix-meaning'],
        ['hope-less-parts', 'hope + -less'],
        ['hope-ly-parts', 'hope + -ly', 'suffix-meaning'],
      ],
    },
    {
      key: 'antonym',
      label: 'Antonym of hopeless',
      start: 'sad',
      options: [
        ['sad', 'sad', 'not-opposite'],
        ['hopelessly', 'hopelessly', 'similar-looking'],
        ['helpful', 'helpful', 'similar-looking'],
        ['hopeful', 'hopeful'],
      ],
    },
  ],
  hints: [
    'Ben lost the map and sat down. He did not feel full of hope.',
    '-Less means without, and -ful means full of.',
    'Hopeless means without hope, built from hope + -less. Hopeful is its opposite.',
  ],
  success:
    '“Hopeless and hopeful, opposites from one root,” says Hazel. “Bonus bloom.”',
  support:
    'Helpful looks a little like hopeful, but it means giving help. Check the root and suffix.',
};

const DESIGN: LevelDef = {
  id: 'word-garden-design',
  stage: 7,
  skill: 'build-words',
  mode: 'design-garden',
  name: 'Grow your own word family',
  story:
    '“This bed is yours,” says Hazel. “Grow one word with exactly one affix — a prefix or a suffix, not both — and label what it means.”',
  task: 'Choose a prefix or no prefix, a root, a suffix or no suffix, and the meaning. Use exactly one affix, and make the meaning match your word.',
  prompt: 'Your word: one affix only, with a matching meaning label',
  built: (labels) =>
    `Your word: ${labels[0] === 'no prefix' ? '' : labels[0]}${labels[1]}${labels[2] === 'no suffix' ? '' : labels[2]} — ${labels[3]}`,
  controls: [
    {
      key: 'prefix',
      label: 'Prefix (or none)',
      start: 'un',
      options: [
        ['none', 'no prefix'],
        ['un', 'un-'],
        ['dis', 'dis-'],
        ['re', 're-'],
        ['pre', 'pre-'],
      ],
    },
    {
      key: 'root',
      label: 'Root word',
      start: 'care',
      options: [
        ['happy', 'happy'],
        ['care', 'care'],
        ['hope', 'hope'],
        ['kind', 'kind'],
        ['help', 'help'],
      ],
    },
    {
      key: 'suffix',
      label: 'Suffix (or none)',
      start: 'ful',
      options: [
        ['none', 'no suffix'],
        ['ful', '-ful'],
        ['less', '-less'],
        ['ness', '-ness'],
        ['ly', '-ly'],
      ],
    },
    {
      key: 'meaning',
      label: 'Meaning label',
      start: 'not-happy',
      options: [
        ['not-happy', 'not happy'],
        ['full-of-care', 'full of care'],
        ['without-hope', 'without hope'],
        ['not-kind', 'not kind'],
        ['full-of-help', 'giving help'],
      ],
    },
  ],
  solution: {
    prefix: 'un',
    root: 'happy',
    suffix: 'none',
    meaning: 'not-happy',
  },
  hints: [
    'Pick a meaning label first, then build the word that means it.',
    'Unhappy uses one prefix and no suffix. Careful uses one suffix and no prefix.',
    'Unhappy meaning not happy works — so do careful, hopeless, unkind and helpful with their labels.',
  ],
  success:
    '“Your own word, grown from a root and one affix,” says Hazel. “Label it proudly.”',
  support:
    'Check the affix meaning: un- can mean not, -ful means full of, and -less means without.',
};

const ALL: readonly LevelDef[] = [...DEFS, ...REVIEWS, BONUS, DESIGN];
const byId = new Map(ALL.map((def) => [def.id, def]));

function solutionOf(def: LevelDef): Setup {
  if (def.solution) return def.solution;
  return Object.fromEntries(
    def.controls.map((control) => [
      control.key,
      control.options.find((option) => !option[2])?.[0] ?? control.start,
    ]),
  );
}

function toLevel(def: LevelDef): Level {
  return {
    id: def.id,
    stage: def.stage,
    skill: def.skill,
    mode: def.mode,
    name: def.name,
    story: def.story,
    task: def.task,
    goal: { prompt: def.prompt },
    start: Object.fromEntries(
      def.controls.map((control) => [control.key, control.start]),
    ),
    solution: solutionOf(def),
    hints: def.hints,
    success: def.success,
    support: def.support,
  };
}

/** The sentence or target shown on the garden sign for a level. */
export function wordGardenPrompt(level: Level): string {
  return byId.get(level.id)?.prompt ?? String(level.goal.prompt ?? '');
}

/** Chosen option labels, in control order, for scenes and tools. */
export function wordGardenChoices(
  level: Level,
  setup: Setup,
): readonly { key: string; label: string; chosen: string; value: string }[] {
  const def = byId.get(level.id);
  if (!def) return [];
  return def.controls.map((control) => {
    const value = String(setup[control.key] ?? control.start);
    const option = control.options.find(([v]) => v === value);
    return {
      key: control.key,
      label: control.label,
      chosen: option?.[1] ?? value,
      value,
    };
  });
}

/** The built word or planted bed, as one readable line. */
export function wordGardenBuilt(level: Level, setup: Setup): string {
  const def = byId.get(level.id);
  const labels = wordGardenChoices(level, setup).map((c) => c.chosen);
  return def ? def.built(labels) : labels.join(' · ');
}

const FINALE_ACCEPTED: readonly Setup[] = [
  { prefix: 'un', 'root-one': 'happy', 'root-two': 'care', suffix: 'ful' },
  { prefix: 'dis', 'root-one': 'like', 'root-two': 'hope', suffix: 'less' },
];
const REAL_FIRST = new Set([
  'unhappy',
  'unlike',
  'undo',
  'dislike',
  'redo',
  'review',
  'preview',
]);
const REAL_SECOND = new Set([
  'careful',
  'careless',
  'hopeful',
  'hopeless',
  'helpful',
  'helpless',
  'joyful',
  'joyless',
]);

/** Design bed: built word -> the meaning label that matches it. */
const DESIGN_WORDS: Readonly<Record<string, string>> = {
  unhappy: 'not-happy',
  careful: 'full-of-care',
  hopeless: 'without-hope',
  unkind: 'not-kind',
  helpful: 'full-of-help',
};
/** Real one-affix words whose meaning is not one of the labels. */
const DESIGN_REAL_UNLABELLED = new Set([
  'unkindly',
  'careless',
  'hopeful',
  'helpless',
  'kindness',
  'kindly',
  'happily',
  'happiness',
  'carefully',
  'hopelessly',
  'helpfully',
  'unhelpful',
  'dislike',
  'unlike',
]);

function evaluateDesign(setup: Setup) {
  const prefix = String(setup.prefix);
  const root = String(setup.root);
  const suffix = String(setup.suffix);
  const meaning = String(setup.meaning);
  if (prefix !== 'none' && suffix !== 'none') return no('design-two-affixes');
  if (prefix === 'none' && suffix === 'none') return no('design-no-affix');
  const word = `${prefix === 'none' ? '' : prefix}${root}${
    suffix === 'none' ? '' : suffix
  }`;
  if (DESIGN_WORDS[word] === meaning) return yes;
  if (DESIGN_WORDS[word] || DESIGN_REAL_UNLABELLED.has(word))
    return no('design-meaning');
  return no('design-not-a-word');
}

export const wordGarden: GameDefinition = {
  id: 'word-garden',
  title: 'The Word Garden',
  genre: 'Vocabulary planting puzzle',
  setting:
    'A sunny walled garden where word-seeds grow in labelled beds, with a watering can, seed packets and a potting bench.',
  role: 'Word gardener',
  guide: {
    name: 'Hazel',
    description:
      'a hedgehog gardener with a leaf hat, a watering can and seed packets in her apron',
  },
  intro: [
    'Hello. I am Hazel the hedgehog, and I grow words in this garden.',
    'Every seed label has a sentence. The words around a new word are clues to its meaning.',
    'Help me plant synonyms and antonyms, and build new words with prefixes and suffixes.',
  ],
  invitation: 'Open the garden gate',
  mission:
    'Plant Hazel’s word beds for the garden show, using clues, word families and affixes.',
  testLabel: 'Check the bed',
  skills: [
    {
      id: 'context-clues',
      label: 'Work out word meanings from clues',
      objective:
        'Work out the meaning of an unfamiliar word from the words around it in a sentence.',
      mechanic:
        'Read the sentence on the seed label, choose the meaning, and pick the clue words that prove it.',
      evidence:
        'Chooses a meaning that fits the sentence and identifies the clue words.',
    },
    {
      id: 'word-families',
      label: 'Use synonyms, antonyms and shades',
      objective:
        'Choose synonyms and antonyms and order words by shade of meaning, such as small, large, huge and enormous.',
      mechanic:
        'Plant word family members in a bed: same meaning, opposite meaning, weaker and stronger shades.',
      evidence:
        'Distinguishes synonyms from antonyms and picks the right shade for the sentence.',
    },
    {
      id: 'build-words',
      label: 'Build words with prefixes and suffixes',
      objective:
        'Build words with prefixes un-, dis-, re- and pre- and suffixes -ful, -less, -ness and -ly, and say how the meaning changes.',
      mechanic:
        'Join a prefix or suffix seed to a root word to build a word with the target meaning.',
      evidence:
        'Chooses the affix that gives the target meaning and rejects affixes that reverse it or make no word.',
    },
  ],
  levels: DEFS.map(toLevel),
  reviews: REVIEWS.map(toLevel),
  bonus: toLevel(BONUS),
  design: toLevel(DESIGN),
  badges: {
    finish: 'Word Garden Finisher',
    bounceBack: 'Clue-Spotting Star',
    secure: 'Chief Word Gardener',
  },
  collectible: 'golden seed packet',
  recap: [
    'Clue words around a new word tell you its meaning. Check that your meaning fits the whole sentence.',
    'Synonyms mean nearly the same and antonyms mean the opposite. Shades go from weak to strong, like large, huge, enormous.',
    'Prefixes grow at the front (un- not, dis- not, re- again, pre- before) and suffixes at the end (-ful full of, -less without, -ness a quality, -ly how).',
  ],
  sceneNotes:
    'Word-seeds sprout in labelled beds as choices are planted, Hazel watches with her watering can, and the garden sign shows the sentence.',
  controls: (level) => {
    const def = byId.get(level.id);
    if (!def) return [];
    return def.controls.map((control) =>
      choice(
        control.key,
        control.label,
        Object.fromEntries(
          control.options.map(([value, label]) => [value, label]),
        ),
      ),
    );
  },
  evaluate: (level, setup) => {
    const def = byId.get(level.id);
    if (!def) return no('clue-missed');
    if (level.mode === 'design-garden') return evaluateDesign(setup);
    if (level.mode === 'finale-beds') {
      if (
        FINALE_ACCEPTED.some((accepted) =>
          Object.entries(accepted).every(
            ([key, value]) => setup[key] === value,
          ),
        )
      )
        return yes;
      const first = `${setup.prefix}${setup['root-one']}`;
      const second = `${setup['root-two']}${setup.suffix}`;
      // Unlike is a real word that nearly means the target, so it has its own reply.
      if (first === 'unlike') return no('unlike');
      if (!REAL_FIRST.has(first)) return no('not-a-word');
      if (!REAL_SECOND.has(second)) return no('suffix-meaning');
      return no('pair-mismatch');
    }
    const solution = solutionOf(def);
    for (const control of def.controls) {
      if (setup[control.key] === solution[control.key]) continue;
      const option = control.options.find(([v]) => v === setup[control.key]);
      return no(option?.[2] ?? 'clue-missed');
    }
    return yes;
  },
  describe: (level, setup) => {
    const choices = wordGardenChoices(level, setup)
      .map((c) => `${c.label}: ${c.chosen}`)
      .join('; ');
    return `The garden sign says: ${wordGardenPrompt(level).replace(/[^.?!]$/, '$&.')} You planted ${choices}. ${wordGardenBuilt(level, setup)}. Hazel the hedgehog is watching the bed.`;
  },
  misconceptions: {
    'clue-missed':
      '“That does not fit the clue words,” says Hazel. “Read the whole sentence again and look for words that point to the meaning.”',
    'opposite-meaning':
      '“That is the opposite meaning,” says Hazel. “Check whether you need a synonym, an antonym, or the meaning itself.”',
    'not-opposite':
      '“That word is not the opposite,” says Hazel. “An antonym means the opposite. Say what the first word means, then turn that meaning round.”',
    'similar-looking':
      '“That word only looks similar,” says Hazel. “Similar spelling does not mean similar meaning. Check the root.”',
    'shade-of-meaning':
      '“Right family, wrong shade,” says Hazel. “Is the word too weak or too strong for this sentence?”',
    'prefix-meaning':
      '“That prefix changes the meaning the wrong way,” says Hazel. “Un- and dis- can mean not, re- means again, and pre- means before.”',
    unlike:
      '“Unlike is a real word, but it means different from,” says Hazel. “Which other prefix makes the word for do not like?”',
    'suffix-meaning':
      '“That suffix does not give the meaning you need,” says Hazel. “-Ful means full of, -less means without, -ness names a quality, and -ly tells how.”',
    'not-a-word':
      '“That seed did not grow — it is not an English word,” says Hazel. “Not every prefix or suffix fits every root.”',
    'pair-mismatch':
      '“Both words are real, but they tell different stories,” says Hazel. “Plant one matching pair: not happy with full of care, or do not like with without hope.”',
  },
  successLine: (level, setup) =>
    level.mode === 'finale-beds' && setup.prefix === 'dis'
      ? 'A bed that says do not like and without hope: dislike beside hopeless, both in bloom.'
      : level.success,
  compareEndings: {
    buttonLabel: 'Grow the other story bed',
    prompt:
      'Predict first: if your pair told the sad-but-caring story, can the story of do not like and without hope also fit every rule? Then grow that different pair.',
    reflection:
      'Both pairs use a prefix meaning not and a suffix. What changed between the stories, and what stayed the same?',
    isDifferent: (first, second) => first.prefix !== second.prefix,
    initialSetup: (first) => ({ ...first }),
    describeEnding: (_level, setup) =>
      setup.prefix === 'dis'
        ? 'Do-not-like story · dislike + hopeless'
        : 'Sad-but-caring story · unhappy + careful',
  },
  designMisconceptions: {
    'design-no-affix':
      '“Your word needs one affix to grow,” says Hazel. “Add a prefix or a suffix to the root.”',
    'design-two-affixes':
      '“One affix only in this bed,” says Hazel. “Keep the prefix or the suffix, not both.”',
    'design-not-a-word':
      '“That combination is not an English word,” says Hazel. “Try a different affix with your root.”',
    'design-meaning':
      '“Your word grew, but the label does not match it,” says Hazel. “Read the affix: un- not, -ful full of, -less without.”',
  },
};
