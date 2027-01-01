import { fullStop } from './words';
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
 * The Sentence Forge — Year 4 iPrimary English grammar for writing.
 * Forge sentences from word blocks: word classes, tense and agreement,
 * and joining sentences with conjunctions and fronted adverbials.
 * Every wrong option carries the misconception it reveals; the finale
 * and the design forge have their own rules below.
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
  /** Only for the finale and design forge, which accept more than one setup. */
  readonly solution?: Setup;
  readonly hints: readonly [string, string, string];
  readonly success: string;
  readonly support: string;
}

const forged =
  (prefix: string) =>
  (labels: readonly string[]): string =>
    `${prefix}: ${labels.join(' · ')}`;

const DEFS: readonly LevelDef[] = [
  {
    id: 'sentence-forge-l1',
    stage: 2,
    skill: 'word-classes',
    mode: 'classes',
    name: 'Naming, doing, describing',
    story:
      'Mabel the mole lifts her hammer. “Every word has a job. A noun names a person, place or thing. A verb is a doing word. An adjective describes a noun.”',
    task: 'Read the sentence on the anvil. Choose a noun, a verb, and the adjective that describes the tunnel.',
    prompt:
      'Yesterday, the brave mole dug a deep, dark tunnel under the hill and carried a shiny lantern carefully.',
    built: forged('Word blocks'),
    controls: [
      {
        key: 'noun',
        label: 'Noun (names a thing)',
        start: 'brave',
        options: [
          ['brave', 'brave', 'word-class'],
          ['tunnel', 'tunnel'],
          ['carried', 'carried', 'word-class'],
          ['carefully', 'carefully', 'word-class'],
        ],
      },
      {
        key: 'verb',
        label: 'Verb (doing word)',
        start: 'deep',
        options: [
          ['deep', 'deep', 'word-class'],
          ['lantern', 'lantern', 'word-class'],
          ['dug', 'dug'],
          ['shiny', 'shiny', 'word-class'],
        ],
      },
      {
        key: 'adjective',
        label: 'Adjective describing the tunnel',
        start: 'mole',
        options: [
          ['mole', 'mole', 'word-class'],
          ['under', 'under', 'word-class'],
          ['hill', 'hill', 'word-class'],
          ['dark', 'dark'],
        ],
      },
    ],
    hints: [
      'Ask: does the word name a thing, do an action, or describe a noun?',
      'Tunnel is a thing. Dug is what the mole did.',
      'Tunnel is the noun, dug is the verb, and dark describes the tunnel.',
    ],
    success: '“Tunnel, dug, dark,” says Mabel. “Naming, doing, describing.”',
    support:
      'Brave and shiny are adjectives too, but dark is the one describing the tunnel.',
  },
  {
    id: 'sentence-forge-l2',
    stage: 3,
    skill: 'tense-agreement',
    mode: 'tense',
    name: 'Yesterday, every day, she',
    story:
      '“Verbs change with time, and they must agree with who is doing the action,” says Mabel. “Yesterday is past. What she does every day now is present.”',
    task: 'Forge three sentences. Choose the verb or pronoun that fits each time clue and subject.',
    prompt: 'Yesterday, Mabel ___ a tunnel. Every day, she ___ . ___ digs.',
    built: (labels) =>
      `Forged: Yesterday, Mabel ${labels[0]} a tunnel. Every day, she ${labels[1]}. ${labels[2]} digs every day.`,
    controls: [
      {
        key: 'past-verb',
        label: 'Yesterday, Mabel ___ a tunnel',
        start: 'digs',
        options: [
          ['digs', 'digs', 'tense-mismatch'],
          ['dug', 'dug'],
          ['dig', 'dig', 'tense-mismatch'],
          ['will-dig', 'will dig', 'tense-mismatch'],
        ],
      },
      {
        key: 'present-verb',
        label: 'Present tense: every day, she ___',
        start: 'hammer',
        options: [
          ['hammer', 'hammer', 'subject-agreement'],
          ['hammered', 'hammered', 'tense-mismatch'],
          ['hammers', 'hammers'],
          ['hammering', 'hammering', 'tense-mismatch'],
        ],
      },
      {
        key: 'pronoun',
        label: '___ digs every day',
        start: 'they',
        options: [
          ['they', 'They', 'subject-agreement'],
          ['we', 'We', 'subject-agreement'],
          ['she', 'She'],
          ['i', 'I', 'subject-agreement'],
        ],
      },
    ],
    hints: [
      'Yesterday tells you the action already happened: past tense.',
      'With she, the present verb usually ends in -s: she digs.',
      'Dug, hammers, and She are the three blocks that agree.',
    ],
    success:
      '“Dug yesterday, hammers every day,” says Mabel. “The verbs agree.”',
    support:
      'They dig, we dig and I dig — but she digs. The pronoun and verb must match.',
  },
  {
    id: 'sentence-forge-l3',
    stage: 4,
    skill: 'join-sentences',
    mode: 'join',
    name: 'Because, but and so',
    story:
      '“Conjunctions join sentences,” says Mabel. “Because gives a reason, but shows a contrast, and so shows a result.”',
    task: 'Choose the ending that joins each sentence with the right meaning: reason, contrast, then result.',
    prompt:
      'Mabel wore gloves ___. The tunnel was dark, ___. The bell rang, ___.',
    built: (labels) =>
      `Forged: Mabel wore gloves ${labels[0]}. The tunnel was dark, ${labels[1]}. The bell rang, ${labels[2]}.`,
    controls: [
      {
        key: 'reason',
        label: 'Reason: Mabel wore gloves ___',
        start: 'but-hot',
        options: [
          ['but-hot', 'but the metal was hot', 'conjunction-meaning'],
          ['because-hot', 'because the metal was hot'],
          ['so-hot', 'so the metal was hot', 'conjunction-meaning'],
          ['when-hot', 'when the metal was hot', 'conjunction-meaning'],
        ],
      },
      {
        key: 'contrast',
        label: 'Contrast: The tunnel was dark, ___',
        start: 'because-not-afraid',
        options: [
          [
            'because-not-afraid',
            'because Mabel was not afraid',
            'conjunction-meaning',
          ],
          ['so-not-afraid', 'so Mabel was not afraid', 'conjunction-meaning'],
          ['but-not-afraid', 'but Mabel was not afraid'],
          [
            'when-not-afraid',
            'when Mabel was not afraid',
            'conjunction-meaning',
          ],
        ],
      },
      {
        key: 'result',
        label: 'Result: The bell rang, ___',
        start: 'because-tea',
        options: [
          [
            'because-tea',
            'because the moles came for tea',
            'conjunction-meaning',
          ],
          ['but-tea', 'but the moles came for tea', 'conjunction-meaning'],
          ['when-tea', 'when the moles came for tea', 'conjunction-meaning'],
          ['so-tea', 'so the moles came for tea'],
        ],
      },
    ],
    hints: [
      'Ask what the joining word must do: give a reason, show a contrast, or show a result?',
      'Gloves because of hot metal. Dark but not afraid. Bell, so moles came.',
      'Because, but and so — in that order.',
    ],
    success: '“Reason, contrast, result,” says Mabel. “Three strong joins.”',
    support:
      'When tells the time something happened. It does not give a reason, contrast or result here.',
  },
  {
    id: 'sentence-forge-l4',
    stage: 4,
    skill: 'word-classes',
    mode: 'classes',
    name: 'How she hammered',
    story:
      '“An adverb often tells how a verb is done,” says Mabel. “An adjective describes a noun. Do not mix their jobs.”',
    task: 'Read the sentence. Choose the adverb telling how Mabel hammered, the adjective describing the metal, and a noun.',
    prompt:
      'The careful mole hammered the glowing metal loudly beside the stone forge, and bright sparks flew under the bridge.',
    built: forged('Word blocks'),
    controls: [
      {
        key: 'adverb',
        label: 'Adverb: how she hammered',
        start: 'careful',
        options: [
          ['careful', 'careful', 'adjective-adverb'],
          ['loudly', 'loudly'],
          ['stone', 'stone', 'word-class'],
          ['mole', 'mole', 'word-class'],
        ],
      },
      {
        key: 'adjective',
        label: 'Adjective describing the metal',
        start: 'hammered',
        options: [
          ['hammered', 'hammered', 'word-class'],
          ['forge', 'forge', 'word-class'],
          ['glowing', 'glowing'],
          ['beside', 'beside', 'word-class'],
        ],
      },
      {
        key: 'noun',
        label: 'Noun (names a thing)',
        start: 'flew',
        options: [
          ['flew', 'flew', 'word-class'],
          ['bright', 'bright', 'word-class'],
          ['under', 'under', 'word-class'],
          ['sparks', 'sparks'],
        ],
      },
    ],
    hints: [
      'How did she hammer? The answer is the adverb.',
      'Careful describes the mole, so it is an adjective, not an adverb.',
      'Loudly is the adverb, glowing describes the metal, and sparks is a noun.',
    ],
    success: '“Loudly, glowing, sparks,” says Mabel, and the forge rings.',
    support:
      'Many adverbs end in -ly, like loudly and carefully. Adjectives sit with nouns: glowing metal, bright sparks.',
  },
  {
    id: 'sentence-forge-l5',
    stage: 5,
    skill: 'tense-agreement',
    mode: 'tense',
    name: 'Moles dig, Mabel built',
    story:
      '“One mole digs. Many moles dig,” says Mabel. “Check the subject and the time clue before you strike.”',
    task: 'Forge three sentences. Choose the verb or time phrase that agrees with the subject and tense.',
    prompt: 'The moles ___ every spring. Yesterday, they ___ . ___, Mabel dug.',
    built: (labels) =>
      `Forged: The moles ${labels[0]} tunnels every spring. Yesterday, they ${labels[1]} a new forge. ${labels[2]}, Mabel dug a tunnel.`,
    controls: [
      {
        key: 'plural-verb',
        label: 'Present tense: the moles ___ tunnels every spring',
        start: 'digs',
        options: [
          ['digs', 'digs', 'subject-agreement'],
          ['dig', 'dig'],
          ['dug', 'dug', 'tense-mismatch'],
          ['will-digs', 'will digs', 'subject-agreement'],
        ],
      },
      {
        key: 'past-verb',
        label: 'Yesterday, they ___ a new forge',
        start: 'build',
        options: [
          ['build', 'build', 'tense-mismatch'],
          ['builds', 'builds', 'tense-mismatch'],
          ['built', 'built'],
          ['will-build', 'will build', 'tense-mismatch'],
        ],
      },
      {
        key: 'time-phrase',
        label: '___, Mabel dug a tunnel',
        start: 'right-now',
        options: [
          ['right-now', 'Right now', 'tense-mismatch'],
          ['tomorrow', 'Tomorrow', 'tense-mismatch'],
          ['next-week', 'Next week', 'tense-mismatch'],
          ['yesterday', 'Yesterday'],
        ],
      },
    ],
    hints: [
      'The moles is plural, so the present verb has no -s: they dig.',
      'Yesterday needs a past verb: built, not build.',
      'Dig, built and Yesterday keep subject and time in agreement.',
    ],
    success: '“Moles dig, they built, yesterday,” says Mabel. “All agreed.”',
    support:
      'A fronted time phrase must match the verb tense. Dug is past, so Yesterday fits and Tomorrow does not.',
  },
  {
    id: 'sentence-forge-l6',
    stage: 5,
    skill: 'join-sentences',
    mode: 'join',
    name: 'At dawn, beside the river',
    story:
      '“A fronted adverbial starts a sentence and tells when, where or how,” says Mabel. “A comma usually follows it.”',
    task: 'Choose a fronted adverbial telling when, a joining word telling when, and a fronted adverbial telling where.',
    prompt: '___, the forge glowed. Mabel smiled ___ . ___, she rested.',
    built: (labels) =>
      `Forged: ${labels[0]} the forge glowed. Mabel smiled ${labels[1]}. ${labels[2]} she rested.`,
    controls: [
      {
        key: 'when-opener',
        label: 'Fronted adverbial telling when (sunrise)',
        start: 'in-the-garden',
        options: [
          ['in-the-garden', 'In the garden,', 'adverbial-meaning'],
          ['at-dawn', 'At dawn,'],
          ['carefully', 'Carefully,', 'adverbial-meaning'],
          ['with-a-hammer', 'With a hammer,', 'adverbial-meaning'],
        ],
      },
      {
        key: 'when-join',
        label: 'Joining word telling when: Mabel smiled ___',
        start: 'because-gate',
        options: [
          [
            'because-gate',
            'because she saw the finished gate',
            'conjunction-meaning',
          ],
          ['but-gate', 'but she saw the finished gate', 'conjunction-meaning'],
          ['when-gate', 'when she saw the finished gate'],
          ['so-gate', 'so she saw the finished gate', 'conjunction-meaning'],
        ],
      },
      {
        key: 'where-opener',
        label: 'Fronted adverbial telling where',
        start: 'at-midnight',
        options: [
          ['at-midnight', 'At midnight,', 'adverbial-meaning'],
          ['very-carefully', 'Very carefully,', 'adverbial-meaning'],
          ['after-lunch', 'After lunch,', 'adverbial-meaning'],
          ['beside-the-river', 'Beside the river,'],
        ],
      },
    ],
    hints: [
      'When means time. Where means place. How means the way something is done.',
      'Dawn is sunrise, so At dawn tells when. Beside the river tells where.',
      'At dawn, when she saw the gate, and Beside the river.',
    ],
    success: '“At dawn, when, beside the river,” says Mabel. “Lovely openers.”',
    support:
      'Because gives a reason. When tells the time one thing happened. Read the task to see which job is needed.',
  },
  {
    id: 'sentence-forge-l7',
    stage: 6,
    skill: 'word-classes',
    mode: 'classes',
    name: 'Carrying the iron gate',
    story:
      'Mabel reads the order: “The tiny moles carefully carried the heavy iron gate through the narrow tunnel.”',
    task: 'Choose the adverb, the adjective describing the tunnel, and the verb.',
    prompt:
      'The tiny moles carefully carried the heavy iron gate through the narrow tunnel.',
    built: forged('Word blocks'),
    controls: [
      {
        key: 'adverb',
        label: 'Adverb: how they carried it',
        start: 'tiny',
        options: [
          ['tiny', 'tiny', 'adjective-adverb'],
          ['carefully', 'carefully'],
          ['gate', 'gate', 'word-class'],
          ['moles', 'moles', 'word-class'],
        ],
      },
      {
        key: 'adjective',
        label: 'Adjective describing the tunnel',
        start: 'through',
        options: [
          ['through', 'through', 'word-class'],
          ['the', 'the', 'word-class'],
          ['narrow', 'narrow'],
          ['tunnel', 'tunnel', 'word-class'],
        ],
      },
      {
        key: 'verb',
        label: 'Verb (doing word)',
        start: 'heavy',
        options: [
          ['heavy', 'heavy', 'word-class'],
          ['tunnel', 'tunnel', 'word-class'],
          ['iron', 'iron', 'word-class'],
          ['carried', 'carried'],
        ],
      },
    ],
    hints: [
      'How did the moles carry the gate? That word is the adverb.',
      'Tiny describes the moles and heavy describes the gate. Which adjective describes the tunnel?',
      'Carefully, narrow and carried are the three blocks.',
    ],
    success: '“Carefully, narrow, carried,” says Mabel. “Every job named.”',
    support:
      'An adjective describes a noun: tiny moles, heavy gate, narrow tunnel. An adverb describes the verb: carried carefully.',
  },
  {
    id: 'sentence-forge-l8',
    stage: 7,
    skill: 'tense-agreement',
    mode: 'finale-tense',
    name: 'One event, two times',
    story:
      '“The order book asks for one event forged in the past or the present — not the future,” says Mabel. “Predict: can both times work if every block agrees?”',
    task: 'Forge the event in one tense only: time opener, verb and reason ending must all be past, or all be present.',
    prompt: '___, Mabel ___ a tunnel because she ___ a home.',
    built: (labels) =>
      `Forged: ${labels[0]}, Mabel ${labels[1]} a tunnel ${labels[2]}.`,
    controls: [
      {
        key: 'opener',
        label: 'Time opener',
        start: 'yesterday',
        options: [
          ['yesterday', 'Yesterday'],
          ['now', 'Now'],
          ['tomorrow', 'Tomorrow'],
          ['soon', 'Soon'],
        ],
      },
      {
        key: 'verb',
        label: 'Mabel ___ a tunnel',
        start: 'digs',
        options: [
          ['dug', 'dug'],
          ['digs', 'digs'],
          ['dig', 'dig'],
          ['will-dig', 'will dig'],
        ],
      },
      {
        key: 'ending',
        label: 'Reason ending',
        start: 'because-needs',
        options: [
          ['because-needed', 'because she needed a home'],
          ['because-needs', 'because she needs a home'],
          ['but-needed', 'but she needed a home'],
          ['so-needs', 'so she needs a home'],
        ],
      },
    ],
    solution: { opener: 'yesterday', verb: 'dug', ending: 'because-needed' },
    hints: [
      'Choose past or present first, then make every block match it.',
      'Yesterday needs dug and needed. Now needs digs and needs.',
      'Yesterday, dug, because she needed a home works — and the present version works too.',
    ],
    success:
      'A past-tense forging: Yesterday, Mabel dug a tunnel because she needed a home.',
    support:
      'Mixing Yesterday with digs breaks the tense. The opener, verb and ending must all tell the same time.',
  },
];

const REVIEWS: readonly LevelDef[] = [
  {
    id: 'sentence-forge-r1',
    stage: 4,
    skill: 'word-classes',
    mode: 'classes',
    name: 'The round stone',
    story:
      '“One more order,” says Mabel. “A strong mole lifted the round stone slowly beside the forge, and it rolled away.”',
    task: 'Choose a noun, a verb, and the adverb telling how she lifted the stone.',
    prompt:
      'A strong mole lifted the round stone slowly beside the forge, and it rolled away.',
    built: forged('Word blocks'),
    controls: [
      {
        key: 'noun',
        label: 'Noun (names a thing)',
        start: 'strong',
        options: [
          ['strong', 'strong', 'word-class'],
          ['stone', 'stone'],
          ['round', 'round', 'word-class'],
          ['the', 'the', 'word-class'],
        ],
      },
      {
        key: 'verb',
        label: 'Verb (doing word)',
        start: 'mole',
        options: [
          ['mole', 'mole', 'word-class'],
          ['round', 'round', 'word-class'],
          ['lifted', 'lifted'],
          ['forge', 'forge', 'word-class'],
        ],
      },
      {
        key: 'adverb',
        label: 'Adverb: how she lifted it',
        start: 'rolled',
        options: [
          ['rolled', 'rolled', 'word-class'],
          ['strong', 'strong', 'word-class'],
          ['beside', 'beside', 'word-class'],
          ['slowly', 'slowly'],
        ],
      },
    ],
    hints: [
      'A noun names a thing. A verb does an action. An adverb tells how.',
      'Stone is a thing, and lifted is what the mole did.',
      'Stone, lifted and slowly are the three blocks.',
    ],
    success: '“Stone, lifted, slowly,” says Mabel. “Jobs sorted.”',
    support:
      'Strong and round describe nouns, so they are adjectives. Slowly describes the verb lifted.',
  },
  {
    id: 'sentence-forge-r2',
    stage: 4,
    skill: 'tense-agreement',
    mode: 'tense',
    name: 'They hammer, she polished',
    story:
      '“Check who is acting and when,” says Mabel, tapping the anvil twice.',
    task: 'Forge three sentences. Choose the verb or pronoun that agrees with the subject and time.',
    prompt: 'They ___ every day. Last night, Mabel ___ . ___ are working.',
    built: (labels) =>
      `Forged: They ${labels[0]} every day. Last night, Mabel ${labels[1]} the gate. ${labels[2]} are working.`,
    controls: [
      {
        key: 'plural-verb',
        label: 'Present tense: they ___ every day',
        start: 'hammers',
        options: [
          ['hammers', 'hammers', 'subject-agreement'],
          ['hammer', 'hammer'],
          ['hammered', 'hammered', 'tense-mismatch'],
          ['will-hammers', 'will hammers', 'subject-agreement'],
        ],
      },
      {
        key: 'past-verb',
        label: 'Last night, Mabel ___ the gate',
        start: 'polish',
        options: [
          ['polish', 'polish', 'tense-mismatch'],
          ['polishes', 'polishes', 'tense-mismatch'],
          ['will-polish', 'will polish', 'tense-mismatch'],
          ['polished', 'polished'],
        ],
      },
      {
        key: 'pronoun',
        label: '___ are working',
        start: 'she',
        options: [
          ['she', 'She', 'subject-agreement'],
          ['he', 'He', 'subject-agreement'],
          ['it', 'It', 'subject-agreement'],
          ['they', 'They'],
        ],
      },
    ],
    hints: [
      'They is plural: they hammer, they are.',
      'Last night is past, so the verb must be past too.',
      'Hammer, polished and They keep everything in agreement.',
    ],
    success: '“They hammer, she polished, they are,” says Mabel. “Agreed.”',
    support:
      'She is, he is, it is — but they are. Pronouns and verbs travel in matching pairs.',
  },
  {
    id: 'sentence-forge-r3',
    stage: 4,
    skill: 'join-sentences',
    mode: 'join',
    name: 'Gloves, rain and tea',
    story:
      '“Join with meaning,” says Mabel. “A reason, a contrast, and an opener that tells when.”',
    task: 'Choose the reason ending, the contrast ending, and the fronted adverbial telling when.',
    prompt: 'Mabel rested ___. It rained, ___. ___, she drank tea.',
    built: (labels) =>
      `Forged: Mabel rested ${labels[0]}. It rained, ${labels[1]}. ${labels[2]} she drank tea.`,
    controls: [
      {
        key: 'reason',
        label: 'Reason: Mabel rested ___',
        start: 'but-tired',
        options: [
          ['but-tired', 'but she was tired', 'conjunction-meaning'],
          ['because-tired', 'because she was tired'],
          ['so-tired', 'so she was tired', 'conjunction-meaning'],
          ['when-tired', 'when she was tired', 'conjunction-meaning'],
        ],
      },
      {
        key: 'contrast',
        label: 'Contrast: It rained, ___',
        start: 'because-dry',
        options: [
          [
            'because-dry',
            'because the forge stayed dry',
            'conjunction-meaning',
          ],
          ['so-dry', 'so the forge stayed dry', 'conjunction-meaning'],
          ['but-dry', 'but the forge stayed dry'],
          ['when-dry', 'when the forge stayed dry', 'conjunction-meaning'],
        ],
      },
      {
        key: 'when-opener',
        label: 'Fronted adverbial telling when',
        start: 'in-the-tunnel',
        options: [
          ['in-the-tunnel', 'In the tunnel,', 'adverbial-meaning'],
          ['quietly', 'Quietly,', 'adverbial-meaning'],
          ['with-care', 'With care,', 'adverbial-meaning'],
          ['after-tea', 'After tea,'],
        ],
      },
    ],
    hints: [
      'Because gives a reason. But shows a contrast.',
      'After tea tells when. In the tunnel tells where.',
      'Because she was tired, but the forge stayed dry, and After tea.',
    ],
    success: '“Reason, contrast, when,” says Mabel. “A well-joined order.”',
    support:
      'Quietly and With care tell how. A fronted adverbial telling when must name a time.',
  },
];

const BONUS: LevelDef = {
  id: 'sentence-forge-bonus',
  stage: 8,
  skill: 'join-sentences',
  mode: 'join',
  name: 'The bonus order from yesterday',
  story:
    'Mabel opens a golden order: “Tell what happened yesterday, and give the reason. Every block must stay in the past.”',
  task: 'Forge the bonus sentence: a past time opener, a past verb that agrees with Mabel, and a reason ending in the past.',
  prompt: '___, Mabel ___ a tunnel because she ___ a home.',
  built: (labels) =>
    `Forged: ${labels[0]}, Mabel ${labels[1]} a tunnel ${labels[2]}.`,
  controls: [
    {
      key: 'opener',
      label: 'Past time opener',
      start: 'next-week',
      options: [
        ['next-week', 'Next week', 'tense-mismatch'],
        ['yesterday', 'Yesterday'],
        ['tomorrow', 'Tomorrow', 'tense-mismatch'],
        ['soon', 'Soon', 'tense-mismatch'],
      ],
    },
    {
      key: 'verb',
      label: 'Mabel ___ a tunnel',
      start: 'digs',
      options: [
        ['digs', 'digs', 'tense-mismatch'],
        ['dig', 'dig', 'tense-mismatch'],
        ['dug', 'dug'],
        ['will-dig', 'will dig', 'tense-mismatch'],
      ],
    },
    {
      key: 'ending',
      label: 'Reason ending in the past',
      start: 'because-needs',
      options: [
        ['because-needs', 'because she needs a home', 'tense-mismatch'],
        ['but-needed', 'but she needed a home', 'conjunction-meaning'],
        ['so-needed', 'so she needed a home', 'conjunction-meaning'],
        ['because-needed', 'because she needed a home'],
      ],
    },
  ],
  hints: [
    'The order says yesterday, so every block must be past.',
    'Mabel dug, not Mabel dig. The reason needs because and a past verb.',
    'Yesterday, dug, because she needed a home.',
  ],
  success:
    '“Yesterday, dug, because she needed a home,” cheers Mabel. “Bonus forged.”',
  support:
    'The order is about yesterday, so the opener must say Yesterday. Dug and needed keep the whole sentence in the past.',
};

const DESIGN: LevelDef = {
  id: 'sentence-forge-design',
  stage: 7,
  skill: 'join-sentences',
  mode: 'design-forge',
  name: 'Forge a sentence of your own',
  story:
    '“This anvil is yours,” says Mabel. “Forge any sentence where the subject and verb agree, the opener matches the tense, and the ending matches your tense too.”',
  task: 'Choose a subject, a verb, a fronted adverbial and an ending. Subject and verb must agree, and opener and ending must match the verb tense.',
  prompt: '___, ___ ___ a tunnel ___.',
  built: (labels) =>
    `Forged: ${labels[2]} ${labels[0]} ${labels[1]} a tunnel ${labels[3]}.`,
  controls: [
    {
      key: 'subject',
      label: 'Subject',
      start: 'the-moles',
      options: [
        ['the-mole', 'the mole'],
        ['the-moles', 'the moles'],
        ['she', 'she'],
        ['they', 'they'],
      ],
    },
    {
      key: 'verb',
      label: 'Verb',
      start: 'digs',
      options: [
        ['digs', 'digs'],
        ['dig', 'dig'],
        ['dug', 'dug'],
        ['will-dig', 'will dig'],
      ],
    },
    {
      key: 'adverbial',
      label: 'Fronted adverbial',
      start: 'yesterday',
      options: [
        ['right-now', 'Right now,'],
        ['yesterday', 'Yesterday,'],
        ['tomorrow', 'Tomorrow,'],
        ['in-the-garden', 'In the garden,'],
      ],
    },
    {
      key: 'ending',
      label: 'Ending',
      start: 'because-soft-present',
      options: [
        ['because-soft-past', 'because the soil was soft'],
        ['because-soft-present', 'because the soil is soft'],
        ['so-grow-future', 'so the tunnel will grow'],
        ['but-hard-past', 'but the soil was hard'],
      ],
    },
  ],
  solution: {
    subject: 'the-mole',
    verb: 'digs',
    adverbial: 'right-now',
    ending: 'because-soft-present',
  },
  hints: [
    'Choose a tense first: present, past or future. Then match every block to it.',
    'The mole digs and she digs are present. The moles dig and they dig are present too.',
    'Right now, the mole digs a tunnel because the soil is soft — or try a past sentence with dug and was.',
  ],
  success:
    '“Your own sentence, and every block agrees,” says Mabel. “Stamp it with pride.”',
  support:
    'In the garden tells where, so it fits any tense. Time openers must match: Right now present, Yesterday past, Tomorrow future.',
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

/** The sentence frame shown on the forge board for a level. */
export function sentenceForgePrompt(level: Level): string {
  return byId.get(level.id)?.prompt ?? String(level.goal.prompt ?? '');
}

/** Chosen option labels, in control order, for scenes and tools. */
export function sentenceForgeChoices(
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

/** The forged sentence or word blocks, as one readable line. */
export function sentenceForgeBuilt(level: Level, setup: Setup): string {
  const def = byId.get(level.id);
  const labels = sentenceForgeChoices(level, setup).map((c) => c.chosen);
  return def ? def.built(labels) : labels.join(' · ');
}

const FINALE_ACCEPTED: readonly Setup[] = [
  { opener: 'yesterday', verb: 'dug', ending: 'because-needed' },
  { opener: 'now', verb: 'digs', ending: 'because-needs' },
];

const SINGULAR = new Set(['the-mole', 'she']);
const VERB_TENSE: Readonly<Record<string, string>> = {
  digs: 'present',
  dig: 'present',
  dug: 'past',
  'will-dig': 'future',
};
const ADVERBIAL_TENSE: Readonly<Record<string, string>> = {
  'right-now': 'present',
  yesterday: 'past',
  tomorrow: 'future',
  'in-the-garden': 'any',
};
const ENDING_TENSE: Readonly<Record<string, string>> = {
  'because-soft-past': 'past',
  'because-soft-present': 'present',
  'so-grow-future': 'future',
  'but-hard-past': 'past',
};

function evaluateDesign(setup: Setup) {
  const subject = String(setup.subject);
  const verb = String(setup.verb);
  const tense = VERB_TENSE[verb];
  if (verb === 'digs' && !SINGULAR.has(subject)) return no('design-agreement');
  if (verb === 'dig' && SINGULAR.has(subject)) return no('design-agreement');
  const adverbialTense = ADVERBIAL_TENSE[String(setup.adverbial)];
  if (adverbialTense !== 'any' && adverbialTense !== tense)
    return no('design-time');
  if (ENDING_TENSE[String(setup.ending)] !== tense) return no('design-ending');
  return yes;
}

export const sentenceForge: GameDefinition = {
  id: 'sentence-forge',
  title: 'The Sentence Forge',
  genre: 'Grammar forging puzzle',
  setting:
    'A cosy underground forge with an anvil, glowing coals, word blocks on shelves and tunnels leading away into the dark.',
  role: 'Sentence smith',
  guide: {
    name: 'Mabel',
    description:
      'a mole blacksmith with a leather apron, round goggles and a small hammer',
  },
  intro: [
    'Hello. I am Mabel the mole, and I forge sentences in this workshop.',
    'Every word has a job: nouns name, verbs do, adjectives describe and adverbs tell how.',
    'Help me make verbs agree, keep tenses together, and join sentences with conjunctions.',
  ],
  invitation: 'Step up to the anvil',
  mission:
    'Forge Mabel’s sentences for the tunnel noticeboard, with agreeing verbs and strong joins.',
  testLabel: 'Test the sentence',
  skills: [
    {
      id: 'word-classes',
      label: 'Name word classes in a sentence',
      objective:
        'Identify nouns, verbs, adjectives and adverbs in a sentence and say what job each word does.',
      mechanic:
        'Pick word blocks from a sentence by their job: naming, doing, describing a noun, or telling how a verb is done.',
      evidence:
        'Distinguishes nouns and verbs from adjectives and adverbs in context.',
    },
    {
      id: 'tense-agreement',
      label: 'Keep tense and agreement together',
      objective:
        'Use past and present tense verbs correctly and make subjects, verbs and pronouns agree.',
      mechanic:
        'Choose verb and pronoun blocks that match the subject and the time clue in the sentence.',
      evidence:
        'Chooses dug for yesterday, digs with she, dig with they, and matching pronouns.',
    },
    {
      id: 'join-sentences',
      label: 'Join sentences and open with adverbials',
      objective:
        'Join sentences with because, but, so and when, and start sentences with fronted adverbials telling when, where or how.',
      mechanic:
        'Choose joining endings by meaning and fronted adverbial blocks by whether they tell when, where or how.',
      evidence:
        'Uses because for a reason, but for a contrast, so for a result, when for time, and matching fronted adverbials.',
    },
  ],
  levels: DEFS.map(toLevel),
  reviews: REVIEWS.map(toLevel),
  bonus: toLevel(BONUS),
  design: toLevel(DESIGN),
  badges: {
    finish: 'Sentence Forge Finisher',
    bounceBack: 'Agreement Star',
    secure: 'Chief Sentence Smith',
  },
  collectible: 'golden hammer',
  recap: [
    'Nouns name, verbs do, adjectives describe nouns and adverbs tell how a verb is done.',
    'Verbs agree with their subject and tense: she digs, they dig, yesterday she dug.',
    'Because gives a reason, but shows a contrast, so shows a result and when tells the time. Fronted adverbials open a sentence and tell when, where or how.',
  ],
  sceneNotes:
    'Word blocks stack on the anvil as they are chosen, the forged sentence glows on the board, and Mabel watches from the coals.',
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
    if (!def) return no('word-class');
    if (level.mode === 'design-forge') return evaluateDesign(setup);
    if (level.mode === 'finale-tense') {
      if (
        FINALE_ACCEPTED.some((accepted) =>
          Object.entries(accepted).every(
            ([key, value]) => setup[key] === value,
          ),
        )
      )
        return yes;
      if (
        String(setup.ending).startsWith('but-') ||
        String(setup.ending).startsWith('so-')
      )
        return no('conjunction-meaning');
      // Agreement only decides the verb once the time is the present.
      if (setup.verb === 'dig' && setup.opener === 'now')
        return no('subject-agreement');
      return no('tense-mismatch');
    }
    const solution = solutionOf(def);
    for (const control of def.controls) {
      if (setup[control.key] === solution[control.key]) continue;
      const option = control.options.find(([v]) => v === setup[control.key]);
      return no(option?.[2] ?? 'word-class');
    }
    return yes;
  },
  describe: (level, setup) => {
    const choices = sentenceForgeChoices(level, setup)
      .map((c) => `${c.label}: ${c.chosen.replace(/,$/, '')}`)
      .join('; ');
    return `The forge board shows: ${sentenceForgePrompt(level)} You chose ${choices}. ${fullStop(sentenceForgeBuilt(level, setup))} Mabel the mole is watching the anvil.`;
  },
  misconceptions: {
    'word-class':
      '“That word does a different job,” says Mabel. “Nouns name, verbs do, adjectives describe nouns and adverbs tell how.”',
    'adjective-adverb':
      '“That describes a noun, not the verb,” says Mabel. “Adjectives sit with nouns. Adverbs tell how the action is done, often ending in -ly.”',
    'tense-mismatch':
      '“The time does not match,” says Mabel. “Yesterday needs a past verb, right now needs a present verb, and tomorrow needs will.”',
    'subject-agreement':
      '“The subject and verb do not agree,” says Mabel. “She digs and he digs, but they dig and the moles dig.”',
    'conjunction-meaning':
      '“That joining word does the wrong job,” says Mabel. “Because gives a reason, but shows a contrast, so shows a result and when tells the time.”',
    'adverbial-meaning':
      '“That opener tells the wrong thing,” says Mabel. “Check whether the task asks for when, where or how.”',
  },
  successLine: (level, setup) =>
    level.mode === 'finale-tense' && setup.opener === 'now'
      ? 'A present-tense forging: Now, Mabel digs a tunnel because she needs a home.'
      : level.success,
  compareEndings: {
    buttonLabel: 'Forge it in the other tense',
    prompt:
      'Predict first: if you forged the event in the past, can the present tense also fit every rule? Then forge that different version.',
    reflection:
      'Both sentences give the same reason. Which blocks changed when the tense changed, and which stayed the same?',
    isDifferent: (first, second) => first.opener !== second.opener,
    initialSetup: (first) => ({ ...first }),
    describeEnding: (_level, setup) =>
      setup.opener === 'now'
        ? 'Present tense · Now, Mabel digs'
        : 'Past tense · Yesterday, Mabel dug',
  },
  designMisconceptions: {
    'design-agreement':
      '“The subject and verb do not agree,” says Mabel. “The mole digs and she digs, but the moles dig and they dig.”',
    'design-time':
      '“Your opener and verb tell different times,” says Mabel. “Right now is present, Yesterday is past and Tomorrow is future. In the garden fits any tense.”',
    'design-ending':
      '“Your ending is in a different tense from your verb,” says Mabel. “Was is past, is is present, and will grow is future.”',
  },
};
