/**
 * Everything the AI Study Assistant preview can say.
 *
 * These are fixed sample answers written for this page. Nothing here comes from a
 * live model, and the "sample lesson" each answer points to is the one below.
 */

import type { PlaygroundActivityId } from './learningActivities';

/** A run of text with fractions in it, drawn as MathML. */
export type Formula = (string | { over: [string, string] })[];

export type VisualId = 'fraction-split' | 'cell-diagram' | 'electron-transfer' | 'collision' | 'verb-match';

export interface QuizQuestion {
  prompt: string;
  choices: string[];
  answer: number;
  explanation: string;
}

export interface Flashcard {
  front: string;
  back: string;
}

export interface SampleAnswer {
  paragraphs: string[];
  formula?: Formula;
  /** Read aloud in place of the formula. */
  formulaLabel?: string;
  visual?: VisualId;
  /** Positions in the sample lesson's key points. */
  sources: number[];
}

export type TopicId = 'plant-cell' | 'bonding' | 'collisions' | 'fractions' | 'be-verbs';

export interface Topic {
  id: TopicId;
  subject: 'Science' | 'Maths' | 'English';
  /** Shown beside the subject, such as Biology within Science. */
  strand: string;
  question: string;
  lesson: { title: string; points: string[] };
  explain: SampleAnswer;
  simpler: SampleAnswer;
  example: SampleAnswer;
  steps: { title: string; items: string[]; sources: number[] };
  quiz: QuizQuestion[];
  flashcards: Flashcard[];
  playground?: PlaygroundActivityId;
  lab?: 'momentum';
}

export const GREETING = 'Hi! What would you like to understand today?';
export const PREVIEW_LABEL = 'Interactive preview · Sample responses';

export const TOPICS: Topic[] = [
  {
    id: 'plant-cell',
    subject: 'Science',
    strand: 'Biology',
    question: 'How does a plant cell work?',
    lesson: {
      title: 'Inside a plant cell',
      points: [
        'The cell wall is made mostly of cellulose. It supports the cell and helps it keep its shape.',
        'The cell membrane, just inside the wall, controls what enters and leaves.',
        'Chlorophyll in chloroplasts absorbs light. Photosynthesis uses that energy to make glucose from carbon dioxide and water, releasing oxygen.',
        'Mitochondria release most of the energy in aerobic respiration.',
        'The nucleus contains most of the cell’s DNA and controls its activities.',
        'The central vacuole holds cell sap. Pressure against the cell wall keeps the cell firm.',
        'Palisade cells contain many chloroplasts. The inner epidermis of a white onion bulb normally has none.',
      ],
    },
    explain: {
      paragraphs: [
        'This model shows a green leaf cell. Its parts work together to make food, release energy and keep the cell firm.',
        'In chloroplasts, light energy helps turn carbon dioxide and water into glucose and oxygen. The cell releases energy from glucose during respiration, much of it in the mitochondria. The nucleus holds the instructions, and the membrane controls what goes in and out.',
        'As the vacuole fills with water, the cell contents press against the wall. This pressure keeps the cell firm. Leaves can wilt when cells lose water.',
      ],
      visual: 'cell-diagram',
      sources: [0, 1, 2, 3, 4, 5],
    },
    simpler: {
      paragraphs: [
        'Picture a small workshop. The wall is the building. The membrane is the door. The nucleus is the office with the plans.',
        'Chloroplasts are the kitchen, because they make food using light. Mitochondria are like generators, because they release energy from that food.',
      ],
      sources: [0, 1, 2, 3, 4],
    },
    example: {
      paragraphs: [
        'Under a microscope, the thin inner skin of a white onion bulb shows cell walls. A stain can help you see the nuclei.',
        'These cells normally develop in the dark and lack chloroplasts. By contrast, a palisade cell in a green leaf has many chloroplasts for photosynthesis.',
      ],
      sources: [0, 2, 4, 6],
    },
    steps: {
      title: 'Work out what a cell part does',
      items: [
        'Ask what the part is made of or what it contains. Chloroplasts contain chlorophyll.',
        'Ask what that substance does. Chlorophyll absorbs light.',
        'Link it to a process. Light energy is needed for photosynthesis.',
        'Say why the cell needs it. Photosynthesis makes glucose, which the cell uses for energy in respiration.',
      ],
      sources: [2, 3],
    },
    quiz: [
      {
        prompt: 'Which part of a plant cell absorbs light for photosynthesis?',
        choices: ['Mitochondrion', 'Chloroplast', 'Vacuole', 'Nucleus'],
        answer: 1,
        explanation: 'Chloroplasts contain chlorophyll, the green substance that absorbs light.',
      },
      {
        prompt: 'A plant has not been watered and its leaves droop. Which part stores cell sap and shrinks as water leaves?',
        choices: ['Cell wall', 'Nucleus', 'Central vacuole', 'Ribosome'],
        answer: 2,
        explanation: 'When the vacuole loses water, pressure against the wall falls and the cell becomes less firm.',
      },
    ],
    flashcards: [
      { front: 'What does the cell wall do?', back: 'It supports the cell and helps it keep its shape.' },
      { front: 'Where does photosynthesis happen?', back: 'In the chloroplasts.' },
      { front: 'What do mitochondria do?', back: 'They release energy during aerobic respiration.' },
      { front: 'What keeps a plant cell firm?', back: 'Pressure of the cell contents against the wall as the vacuole fills with water.' },
    ],
    playground: 'cell',
  },
  {
    id: 'bonding',
    subject: 'Science',
    strand: 'Chemistry',
    question: 'Why do atoms form bonds?',
    lesson: {
      title: 'Why atoms bond',
      points: [
        'Atoms bond when the bonded arrangement has less energy than the separate atoms, which makes it more stable.',
        'For many common elements, bonding leaves each atom with a full outer shell of electrons.',
        'Electron transfer forms ions. An ionic bond is the strong electrostatic attraction between oppositely charged ions.',
        'In covalent bonding, atoms share pairs of electrons.',
      ],
    },
    explain: {
      paragraphs: [
        'Atoms bond when they are more stable together than apart. More stable means the bonded arrangement has less energy.',
        'For many common elements, that happens when each atom ends up with a full outer shell. Sodium has one outer electron and chlorine has seven. When sodium’s electron moves to chlorine, both are left with full outer shells.',
        'Sodium has become a positive sodium ion and chlorine a negative chloride ion. Strong electrostatic attractions between oppositely charged ions hold the sodium chloride lattice together. The diagram shows one transfer. The equation shows how the elements react.',
      ],
      formula: ['2Na', ' + ', 'Cl₂', ' → ', '2NaCl'],
      formulaLabel: 'Two sodium atoms react with one chlorine molecule to give two formula units of sodium chloride',
      visual: 'electron-transfer',
      sources: [0, 1, 2],
    },
    simpler: {
      paragraphs: [
        'Think of two magnets with opposite poles facing. They pull together, and you need energy to separate them. Bonded atoms are like that: being together is the lower-energy, steadier state.',
        'In these examples, atoms transfer electrons to form ions or share pairs of electrons.',
      ],
      sources: [0, 2, 3],
    },
    example: {
      paragraphs: [
        'In a water molecule, covalent bonds hold the atoms together. Oxygen has six outer electrons and room for two more. Each hydrogen atom has one electron and room for one more.',
        'Oxygen shares one pair of electrons with each hydrogen atom. Oxygen then has eight outer electrons and each hydrogen has two, so every shell is full.',
      ],
      formula: ['2H₂', ' + ', 'O₂', ' → ', '2H₂O'],
      formulaLabel: 'Two hydrogen molecules react with one oxygen molecule to form two water molecules',
      sources: [1, 3],
    },
    steps: {
      title: 'Decide how two elements will bond',
      items: [
        'Find how many outer electrons each atom has. Magnesium has 2 and oxygen has 6.',
        'Check whether one is a metal. A metal and a non-metal usually form an ionic bond.',
        'Work out what moves. Magnesium gives both outer electrons to oxygen.',
        'Write the ions, Mg²⁺ and O²⁻. The charges balance, so the formula is MgO.',
      ],
      sources: [1, 2],
    },
    quiz: [
      {
        prompt: 'What holds sodium and chloride ions together in table salt?',
        choices: ['A shared pair of electrons', 'Attraction between opposite charges', 'Gravity', 'A layer of glue-like atoms'],
        answer: 1,
        explanation: 'The sodium ion is positive and the chloride ion is negative, so they attract. That is an ionic bond.',
      },
      {
        prompt: 'Two non-metal atoms bond with each other. What usually happens to the electrons?',
        choices: ['They are shared', 'They disappear', 'They all move to one atom', 'They join the nucleus'],
        answer: 0,
        explanation: 'Non-metals usually share pairs of electrons, which makes a covalent bond.',
      },
    ],
    flashcards: [
      { front: 'Why do atoms bond?', back: 'The bonded arrangement has less energy, so it is more stable.' },
      { front: 'What is an ionic bond?', back: 'Strong electrostatic attraction between ions with opposite charges.' },
      { front: 'What is a covalent bond?', back: 'A bond in which two atoms share one or more pairs of electrons.' },
    ],
  },
  {
    id: 'collisions',
    subject: 'Science',
    strand: 'Physics',
    question: 'What happens when two objects collide?',
    lesson: {
      title: 'Momentum and collisions',
      points: [
        'Momentum is mass multiplied by velocity: p = mv. Velocity has a direction, so momentum does too.',
        'When two objects collide, they push on each other with forces that are equal in size and opposite in direction.',
        'If the resultant external force is zero, the total momentum before a collision equals the total momentum after it.',
        'In a perfectly elastic collision, the total kinetic energy is the same before and after the collision.',
      ],
    },
    explain: {
      paragraphs: [
        'They push on each other, equally hard and in opposite directions, for the same length of time. Whatever momentum one object loses, the other gains.',
        'So if external forces balance, the total momentum is the same before and after. Momentum is mass multiplied by velocity, and direction counts.',
        'The two 2 kg carts below approach at +5 m/s and −3 m/s. Right is positive. In this elastic collision they swap velocities. Watch the total momentum.',
      ],
      formula: ['m₁v₁', ' + ', 'm₂v₂', ' = ', 'constant'],
      formulaLabel: 'Mass one times velocity one, plus mass two times velocity two, stays constant',
      visual: 'collision',
      sources: [0, 1, 2, 3],
    },
    simpler: {
      paragraphs: [
        'At the same speed, a heavier object has more momentum. For the same mass, moving faster increases the magnitude of the momentum.',
        'Momentum has direction. If external forces balance, the two objects’ changes in momentum are equal and opposite, so their total momentum stays the same.',
      ],
      sources: [0, 2],
    },
    example: {
      paragraphs: [
        'A 2 kg trolley moving at 3 m/s hits a 1 kg trolley that is standing still, and they stick together.',
        'The momentum before is 2 × 3 = 6 kg m/s. Afterwards the joined trolleys have a mass of 3 kg and the same 6 kg m/s, so they move at 2 m/s.',
      ],
      formula: ['v', ' = ', { over: ['2 × 3', '2 + 1'] }, ' = ', '2 m/s'],
      formulaLabel: 'v equals 2 times 3, divided by 2 plus 1, which is 2 metres per second',
      sources: [0, 2],
    },
    steps: {
      title: 'Find the velocity after a collision',
      items: [
        'Choose a positive direction. Here, right is positive.',
        'Calculate each cart’s momentum. 2 kg × 5 m/s = 10 kg m/s and 3 kg × (−3 m/s) = −9 kg m/s.',
        'Add them. The total is 10 + (−9) = 1 kg m/s.',
        'The carts stick, so use the joined mass. 1 ÷ (2 + 3) = 0.2 m/s to the right.',
      ],
      sources: [0, 2],
    },
    quiz: [
      {
        prompt: 'Two carts of equal mass meet head-on at 5 m/s and 3 m/s in a perfectly elastic collision. What happens?',
        choices: ['Both stop', 'They stick together', 'They swap velocities', 'Both bounce back at 4 m/s'],
        answer: 2,
        explanation: 'With equal masses and no kinetic energy lost, each cart leaves with the other’s velocity.',
      },
      {
        prompt: 'A 2 kg cart moves right at 4 m/s. What is the magnitude of its momentum?',
        choices: ['2 kg m/s', '6 kg m/s', '8 kg m/s', '16 kg m/s'],
        answer: 2,
        explanation: 'Momentum is mass × velocity, and 2 × 4 = 8 kg m/s.',
      },
    ],
    flashcards: [
      { front: 'What is momentum?', back: 'Mass multiplied by velocity, p = mv. It has a direction.' },
      { front: 'When is total momentum conserved?', back: 'When the resultant external force on the system is zero.' },
      { front: 'What is special about an elastic collision?', back: 'Total kinetic energy is the same before and after.' },
    ],
    playground: 'momentum',
    lab: 'momentum',
  },
  {
    id: 'fractions',
    subject: 'Maths',
    strand: 'Fractions',
    question: 'Why are 2/3 and 4/6 equal?',
    lesson: {
      title: 'Equivalent fractions',
      points: [
        'The bottom number says how many equal parts make the whole. The top number says how many of them you have.',
        'Cutting every part into the same number of smaller parts does not change how much you have.',
        'Multiplying the top and bottom by the same non-zero number gives an equivalent fraction.',
      ],
    },
    explain: {
      paragraphs: [
        'Imagine dividing a chocolate bar into three equal pieces and taking two.',
        'Now divide each piece into two equal parts. You still have exactly the same amount of chocolate, but you now have four pieces out of six.',
      ],
      formula: [{ over: ['2', '3'] }, ' = ', { over: ['2 × 2', '3 × 2'] }, ' = ', { over: ['4', '6'] }],
      formulaLabel: 'Two thirds equals two times two over three times two, which equals four sixths',
      visual: 'fraction-split',
      sources: [0, 1, 2],
    },
    simpler: {
      paragraphs: [
        'Cutting food into smaller pieces does not give you more to eat.',
        'Two big pieces out of three is the same amount as four small pieces out of six. The pieces are half the size, so you need twice as many.',
      ],
      sources: [1],
    },
    example: {
      paragraphs: [
        'Fold a sheet of paper into 4 equal strips and colour 3 of them. That is 3/4.',
        'Fold it once more across the strips. There are now 8 parts and 6 are coloured, but you have not coloured anything new. So 3/4 and 6/8 are equal.',
      ],
      formula: [{ over: ['3', '4'] }, ' = ', { over: ['3 × 2', '4 × 2'] }, ' = ', { over: ['6', '8'] }],
      formulaLabel: 'Three quarters equals three times two over four times two, which equals six eighths',
      sources: [1, 2],
    },
    steps: {
      title: 'Find the missing number in 3/4 = ?/12',
      items: [
        'Compare the bottom numbers, 4 and 12.',
        'Find what 4 is multiplied by to make 12. It is 3, so every quarter is cut into 3.',
        'Multiply the top number by 3 as well. 3 × 3 = 9.',
        'Write the answer. 3/4 = 9/12.',
      ],
      sources: [1, 2],
    },
    quiz: [
      {
        prompt: 'Which fraction is equal to 3/5?',
        choices: ['5/7', '6/10', '3/10', '9/12'],
        answer: 1,
        explanation: 'Multiplying the top and bottom of 3/5 by 2 gives 6/10.',
      },
      {
        prompt: 'What number completes 2/3 = ?/12?',
        choices: ['6', '8', '10', '11'],
        answer: 1,
        explanation: '3 is multiplied by 4 to make 12, so 2 is multiplied by 4 as well. That gives 8.',
      },
    ],
    flashcards: [
      { front: 'What are equivalent fractions?', back: 'Fractions that have the same value, such as 2/3 and 4/6.' },
      { front: 'How do you make an equivalent fraction?', back: 'Multiply or divide the top and bottom by the same non-zero number.' },
      { front: 'Is 4/6 bigger than 2/3?', back: 'No. They are equal, because each third was cut into two sixths.' },
    ],
    playground: 'fractions',
  },
  {
    id: 'be-verbs',
    subject: 'English',
    strand: 'Grammar',
    question: 'What is the difference between “is”, “am” and “are”?',
    lesson: {
      title: 'The verb “be” in the present',
      points: [
        '“Am”, “is” and “are” are all present forms of the verb “be”.',
        'Use “am” only with “I”.',
        'Use “is” with “he”, “she”, “it” or a singular noun like “the bus”.',
        'Use “are” with “you”, “we”, “they” and plural nouns. “You” can mean one person or several.',
      ],
    },
    explain: {
      paragraphs: [
        'They are the same verb, “be”, in the present. The subject of the sentence decides which one you need.',
        'Use “am” with “I”. Use “is” with “he”, “she”, “it” or a singular noun like “the bus”. Use “are” with “you”, “we”, “they” or a plural noun. Even when speaking to one person, say “you are”.',
        'Pick a subject below and see which word it takes.',
      ],
      visual: 'verb-match',
      sources: [0, 1, 2, 3],
    },
    simpler: {
      paragraphs: [
        'Ask one question: who is the sentence about?',
        'Me: “I am”. One other person or thing: “she is”, “the bus is”. You, or a group: “you are”, “the buses are”.',
      ],
      sources: [1, 2, 3],
    },
    example: {
      paragraphs: [
        '“Nimal is in the library.” Nimal is one person, so the verb is “is”.',
        '“Nimal and Sara are in the library.” Now there are two people, so the verb changes to “are”.',
        '“I am in the library with them.” The subject is “I”, so the verb is “am”.',
      ],
      sources: [1, 2, 3],
    },
    steps: {
      title: 'Choose the right word',
      items: [
        'Find the subject. In “The books on the table ___ new”, it is “the books”.',
        'Ignore words in between. “On the table” only says which books.',
        'Decide whether the subject is singular or plural. “Books” is plural.',
        'Use “are” with this plural subject. “The books on the table are new.”',
      ],
      sources: [3],
    },
    quiz: [
      {
        prompt: 'My brother and I ___ ready.',
        choices: ['am', 'is', 'are'],
        answer: 2,
        explanation: '“My brother and I” means “we”, which is more than one person, so it takes “are”.',
      },
      {
        prompt: 'The box of pencils ___ on the desk.',
        choices: ['am', 'is', 'are'],
        answer: 1,
        explanation: 'The subject is “the box”. There is one box, so it takes “is”, however many pencils are inside.',
      },
    ],
    flashcards: [
      { front: 'Which word goes with “I”?', back: '“Am”: I am ready.' },
      { front: 'Which form goes with “he”, “she”, “it” or “the bus”?', back: '“Is”: the bus is late.' },
      { front: 'Which form goes with “you”, “we” or “they”?', back: '“Are”: you are early, they are late.' },
    ],
  },
];

export const topicById = (id: TopicId): Topic => TOPICS.find((topic) => topic.id === id)!;
