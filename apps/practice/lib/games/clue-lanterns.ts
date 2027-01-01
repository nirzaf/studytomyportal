import type { LevelText } from './level';
import {
  choice,
  no,
  yes,
  type GameDefinition,
  type Level,
  type Setup,
} from './types';

export interface LanternOption {
  readonly value: string;
  readonly label: string;
  /** Misconception returned when this wrong option is the first mistake. */
  readonly tag?: string;
}

export interface LanternControl {
  readonly key: string;
  readonly label: string;
  readonly short: string;
  readonly options: readonly LanternOption[];
}

const CASES: Record<string, readonly LanternControl[]> = {};

export function lanternControls(level: Level): readonly LanternControl[] {
  return CASES[level.id] ?? [];
}

export function lanternLabel(
  level: Level,
  key: string,
  value: unknown,
): string {
  const control = lanternControls(level).find((item) => item.key === key);
  return (
    control?.options.find((option) => option.value === value)?.label ??
    String(value)
  );
}

export function lanternIndex(
  level: Level,
  key: string,
  value: unknown,
): number {
  const control = lanternControls(level).find((item) => item.key === key);
  const index = control?.options.findIndex((option) => option.value === value);
  return index === undefined || index < 0 ? 0 : index;
}

const o = (value: string, label: string, tag?: string): LanternOption => ({
  value,
  label,
  tag,
});

/** The three lanterns every case uses: infer, prove, predict. */
const lanterns = (
  feeling: readonly LanternOption[],
  evidence: readonly LanternOption[],
  next: readonly LanternOption[],
): readonly LanternControl[] => [
  {
    key: 'feeling',
    label: 'Feeling lantern — what is not said',
    short: 'Feeling',
    options: feeling,
  },
  {
    key: 'evidence',
    label: 'Evidence lantern — the clue that proves it',
    short: 'Evidence',
    options: evidence,
  },
  {
    key: 'next',
    label: 'Next-step lantern — what may happen next',
    short: 'Next step',
    options: next,
  },
];

function make(
  skill: string,
  mode: string,
  text: LevelText,
  controls: readonly LanternControl[],
  start: Setup,
  solution: Setup,
): Level {
  CASES[text.id] = controls;
  return { ...text, skill, mode, goal: {}, start, solution };
}

const designControls: readonly LanternControl[] = [
  {
    key: 'action',
    label: 'Mystery action',
    short: 'Action',
    options: [
      o('present', 'Someone hides a wrapped present under a bed'),
      o('song', 'Someone practises a song behind a closed door'),
      o('kite', 'Someone mends a torn kite at the table'),
      o('coins', 'Someone drops coins into a jar every day'),
    ],
  },
  {
    key: 'clue',
    label: 'Clue left behind',
    short: 'Clue',
    options: [
      o('paper', 'Shiny wrapping paper and ribbon on the floor'),
      o('humming', 'The same tune hummed again and again'),
      o('string', 'Glue, string and patches on the table'),
      o('jar', 'A jar that grows heavier week by week'),
    ],
  },
  {
    key: 'feeling',
    label: 'Feeling behind it',
    short: 'Feeling',
    options: [
      o('excited', 'Excited to give someone a gift'),
      o('nervous', 'Nervous, but keen to do well'),
      o('careful', 'Patient, and keen to fix something'),
      o('hopeful', 'Hopeful and saving for something special'),
    ],
  },
];

/** In the design mystery, each action fits one clue and one feeling. */
const DESIGN_FITS: Record<string, { clue: string; feeling: string }> = {
  present: { clue: 'paper', feeling: 'excited' },
  song: { clue: 'humming', feeling: 'nervous' },
  kite: { clue: 'string', feeling: 'careful' },
  coins: { clue: 'jar', feeling: 'hopeful' },
};

export const clueLanterns: GameDefinition = {
  id: 'clue-lanterns',
  title: 'The Clue Lanterns',
  genre: 'Inference detective mystery',
  setting:
    'A quiet night garden where three paper lanterns hang over a detective’s notebook.',
  role: 'Clue detective',
  guide: {
    name: 'Flicker',
    description:
      'a firefly detective with a tiny hat, a scarf and a magnifying glass',
  },
  intro: [
    'Good evening. I am Flicker, the firefly detective. Mind the lanterns.',
    'Writers do not always say how a character feels. They leave clues in actions and words.',
    'Light three lanterns for each case: infer the feeling, choose the evidence, then predict what may happen next.',
  ],
  invitation: 'Hang up your first lantern',
  mission:
    'Solve Flicker’s cases by inferring feelings, proving them with evidence and predicting from clues.',
  testLabel: 'Light the lanterns',
  skills: [
    {
      id: 'infer-feelings',
      label: 'Infer feelings and motives',
      objective:
        'Work out how a character feels, or why they act, when the text does not say it directly.',
      mechanic:
        'Read a short scene and set the feeling lantern to the feeling the clues suggest.',
      evidence:
        'Chooses the inferred feeling or motive, not a literal detail or its opposite.',
    },
    {
      id: 'use-evidence',
      label: 'Choose the proving clue',
      objective:
        'Choose the action or words in the text that prove an inference.',
      mechanic:
        'Set the evidence lantern to the clue that best proves the feeling.',
      evidence:
        'Picks evidence about the right character that truly proves the inference.',
    },
    {
      id: 'predict',
      label: 'Predict from clues',
      objective:
        'Predict what may happen next, using clues in the text rather than guessing.',
      mechanic:
        'Set the next-step lantern to the prediction the clues make likely.',
      evidence:
        'Chooses a likely next step that follows from the clues in the scene.',
    },
  ],
  levels: [
    make(
      'infer-feelings',
      'case',
      {
        id: 'clue-lanterns-l1',
        stage: 2,
        name: 'The empty bag',
        story:
          'Maya held her empty bag upside down. She shook it twice and looked under the bench. “It was here this morning,” she whispered.',
        task: 'Infer means work out what is not said. Set the feeling lantern, then choose the evidence clue, then predict her next step.',
        hints: [
          'The writer does not say how Maya feels. Look at what she does.',
          'She shakes her bag and searches. Something she needs is missing.',
          'Maya feels worried. The searching proves it, and she will keep looking.',
        ],
        success:
          '“Worried, and searching,” says Flicker. “Your first lantern glows.”',
        support:
          'A feeling is often hidden in actions. Searching again and again can show worry.',
      },
      lanterns(
        [
          o('holding', 'She is holding a bag', 'literal-reading'),
          o('worried', 'She feels worried about a lost thing'),
          o('calm', 'She feels calm and relaxed', 'opposite-feeling'),
          o('angry', 'She feels angry with her friend', 'unsupported-guess'),
        ],
        [
          o('bench', 'The bench is made of wood', 'evidence-not-proof'),
          o('friend', 'Her friend is standing nearby', 'evidence-wrong-person'),
          o('searching', 'She shakes her bag and looks under the bench'),
          o('morning', 'It is the morning', 'evidence-not-proof'),
        ],
        [
          o(
            'sleep',
            'She will stop looking and go to sleep',
            'prediction-opposite',
          ),
          o('keep-looking', 'She will keep looking for her lost thing'),
          o('new-bag', 'She will buy a new bag tomorrow', 'prediction-no-clue'),
          o('sing', 'She will sing a song to her friend', 'prediction-no-clue'),
        ],
      ),
      { feeling: 'holding', evidence: 'bench', next: 'sleep' },
      { feeling: 'worried', evidence: 'searching', next: 'keep-looking' },
    ),
    make(
      'use-evidence',
      'case',
      {
        id: 'clue-lanterns-l2',
        stage: 3,
        name: 'One more slice',
        story:
          'Tom licked the spoon and reached for a second slice of cake. His eyes stayed on the cake tin. “Is there any left?” he asked.',
        task: 'Evidence is the clue that proves your idea. Infer how Tom feels, choose the proving clue, then predict his next step.',
        hints: [
          'Tom has already had one slice. What does he do next?',
          'Reaching for more, and asking if any is left, are strong clues.',
          'Tom wants more cake. His reaching hand proves it, and he will ask for another slice.',
        ],
        success:
          '“Still hungry,” chuckles Flicker. “The evidence lantern is bright.”',
        support:
          'Good evidence is about the same character. It must prove the feeling, not just be true.',
      },
      lanterns(
        [
          o('full', 'He feels full and finished', 'opposite-feeling'),
          o('spoon', 'He is holding a spoon', 'literal-reading'),
          o('hungry', 'He is still hungry and wants more cake'),
          o('bored', 'He feels bored by the party', 'unsupported-guess'),
        ],
        [
          o('tin', 'The cake is in a tin', 'evidence-not-proof'),
          o(
            'reaching',
            'He reaches for a second slice and asks if any is left',
          ),
          o('cook', 'Someone baked the cake earlier', 'evidence-wrong-person'),
          o('plate', 'There is a plate on the table', 'evidence-not-proof'),
        ],
        [
          o('leave', 'He will leave the table at once', 'prediction-opposite'),
          o('bake', 'He will bake a cake for next week', 'prediction-no-clue'),
          o('another', 'He will ask for another slice of cake'),
          o(
            'paint-spoon',
            'He will paint a picture of the spoon',
            'prediction-no-clue',
          ),
        ],
      ),
      { feeling: 'full', evidence: 'tin', next: 'leave' },
      { feeling: 'hungry', evidence: 'reaching', next: 'another' },
    ),
    make(
      'infer-feelings',
      'case',
      {
        id: 'clue-lanterns-l3',
        stage: 4,
        name: 'A letter in the top pocket',
        story:
          'Grandad read the letter twice. He smiled and put it in his top pocket, close to his heart. “Your aunt is coming home,” he said softly.',
        task: 'Infer Grandad’s feeling, choose the evidence that proves it, then predict what he may do next.',
        hints: [
          'He reads the letter twice. Why would someone do that?',
          'A smile, and a pocket close to his heart, show the letter matters to him.',
          'Grandad feels happy and moved. He will get ready for his daughter’s visit.',
        ],
        success:
          '“Happy, and keeping the news close,” says Flicker. “Case solved.”',
        support:
          'Reading something twice can show it is precious. Look for small, gentle actions.',
      },
      lanterns(
        [
          o('happy', 'He feels happy and moved by the news'),
          o('reading', 'He is reading a letter', 'literal-reading'),
          o('sad', 'He feels sad and disappointed', 'opposite-feeling'),
          o('cross', 'He feels cross with the postman', 'unsupported-guess'),
        ],
        [
          o('pocket', 'He smiles and keeps the letter close to his heart'),
          o('paper', 'The letter is written on paper', 'evidence-not-proof'),
          o('aunt', 'His daughter lives far away', 'evidence-wrong-person'),
          o('shirt', 'His shirt has a top pocket', 'evidence-not-proof'),
        ],
        [
          o('throw', 'He will throw the letter away', 'prediction-opposite'),
          o('ready', 'He will get ready for his daughter’s visit'),
          o(
            'write',
            'He will write a book about letters',
            'prediction-no-clue',
          ),
          o(
            'post',
            'He will post the letter to a stranger',
            'prediction-no-clue',
          ),
        ],
      ),
      { feeling: 'reading', evidence: 'paper', next: 'throw' },
      { feeling: 'happy', evidence: 'pocket', next: 'ready' },
    ),
    make(
      'use-evidence',
      'case',
      {
        id: 'clue-lanterns-l4',
        stage: 4,
        name: 'Nothing to see here',
        story:
          'Sam pushed the box behind the curtain when his sister came in. “Nothing to see here!” he said quickly, standing in front of it.',
        task: 'Infer why Sam acts this way, choose the evidence that proves it, then predict what may happen next.',
        hints: [
          'Sam moves fast when his sister arrives. What is he protecting?',
          'Hiding a box, then standing in front of it, suggests a secret.',
          'Sam is hiding a surprise. He will bring the box out when the time is right.',
        ],
        success:
          '“A surprise, well hidden,” whispers Flicker. “You read the motive.”',
        support:
          'A motive is the reason behind an action. Ask: why would he do that?',
      },
      lanterns(
        [
          o('tidy', 'He wants the room to look tidy', 'unsupported-guess'),
          o('surprise', 'He is hiding a surprise from his sister'),
          o('curtain', 'He is standing by a curtain', 'literal-reading'),
          o(
            'show',
            'He wants to show his sister the box now',
            'opposite-feeling',
          ),
        ],
        [
          o('room', 'The room has a curtain', 'evidence-not-proof'),
          o('sister', 'His sister has just come in', 'evidence-wrong-person'),
          o('hid', 'He pushes the box away and stands in front of it'),
          o('box', 'The box is behind the curtain', 'evidence-not-proof'),
        ],
        [
          o('bring-out', 'He will bring the box out when the time is right'),
          o(
            'tell-now',
            'He will tell his sister everything at once',
            'prediction-opposite',
          ),
          o('curtain-shop', 'He will buy new curtains', 'prediction-no-clue'),
          o('stand', 'He will stand still all day', 'prediction-no-clue'),
        ],
      ),
      { feeling: 'tidy', evidence: 'room', next: 'tell-now' },
      { feeling: 'surprise', evidence: 'hid', next: 'bring-out' },
    ),
    make(
      'predict',
      'case',
      {
        id: 'clue-lanterns-l5',
        stage: 5,
        name: 'Drops on the plates',
        story:
          'Dark clouds covered the sun. The wind pulled at the picnic blanket, and big drops splashed on the plates. Dad started packing the sandwiches into the box.',
        task: 'Infer what Dad is thinking, choose the evidence, then predict what the family will do next.',
        hints: [
          'Clouds, wind and big drops are weather clues.',
          'Dad packs the food away. He is getting ready to move.',
          'Rain is coming. The family will take the picnic under cover.',
        ],
        success:
          '“Rain on its way,” says Flicker, shaking a drop off one wing.',
        support:
          'A prediction uses clues about what is changing. Weather clues often point to weather next.',
      },
      lanterns(
        [
          o('sunny', 'Dad thinks it will stay sunny', 'opposite-feeling'),
          o('rain', 'Dad thinks rain is coming'),
          o('packing', 'Dad is packing a box', 'literal-reading'),
          o('tired', 'Dad feels tired of picnics', 'unsupported-guess'),
        ],
        [
          o('drops', 'Dark clouds gather and big drops splash on the plates'),
          o(
            'blanket',
            'The picnic blanket is on the grass',
            'evidence-not-proof',
          ),
          o('sandwiches', 'The sandwiches are in a box', 'evidence-not-proof'),
          o(
            'children',
            'The children are at the picnic',
            'evidence-wrong-person',
          ),
        ],
        [
          o(
            'stay',
            'The family will stay out in the rain to eat',
            'prediction-opposite',
          ),
          o(
            'swim',
            'The family will go swimming in the sea',
            'prediction-no-clue',
          ),
          o('cover', 'The family will take the picnic under cover'),
          o(
            'paint-table',
            'The family will paint the picnic table',
            'prediction-no-clue',
          ),
        ],
      ),
      { feeling: 'sunny', evidence: 'blanket', next: 'stay' },
      { feeling: 'rain', evidence: 'drops', next: 'cover' },
    ),
    make(
      'infer-feelings',
      'case',
      {
        id: 'clue-lanterns-l6',
        stage: 5,
        name: 'At the edge of the playground',
        story:
          'Priya stood at the edge of the playground, holding her skipping rope tightly. She watched the others jump, but she did not join in. When the bell rang, she walked in alone.',
        task: 'Infer how Priya feels, choose the evidence that proves it, then predict what might help next time.',
        hints: [
          'Priya has a rope, so she came ready to skip.',
          'She watches from the edge and does not join in. That can show shyness.',
          'Priya feels shy. If someone invites her, she may join in.',
        ],
        success:
          '“Shy, but hoping,” says Flicker gently. “You saw both clues.”',
        support:
          'Watching from the edge can mean a character wants to join but feels unsure.',
      },
      lanterns(
        [
          o('shy', 'She feels shy and unsure about joining in'),
          o('rope', 'She is holding a skipping rope', 'literal-reading'),
          o(
            'confident',
            'She feels confident and in charge',
            'opposite-feeling',
          ),
          o('dislikes', 'She dislikes everyone at school', 'unsupported-guess'),
        ],
        [
          o(
            'bell',
            'The bell rings at the end of playtime',
            'evidence-not-proof',
          ),
          o('edge', 'She watches from the edge and does not join in'),
          o(
            'others',
            'The other children are jumping',
            'evidence-wrong-person',
          ),
          o('playground', 'The playground is outside', 'evidence-not-proof'),
        ],
        [
          o(
            'never',
            'She will never play with anyone again',
            'prediction-opposite',
          ),
          o('move', 'She will move to a new school', 'prediction-no-clue'),
          o('invited', 'If someone invites her, she may join in'),
          o(
            'throw-rope',
            'She will throw her skipping rope away',
            'prediction-no-clue',
          ),
        ],
      ),
      { feeling: 'rope', evidence: 'bell', next: 'never' },
      { feeling: 'shy', evidence: 'edge', next: 'invited' },
    ),
    make(
      'use-evidence',
      'case',
      {
        id: 'clue-lanterns-l7',
        stage: 6,
        name: 'Only the tail moved',
        story:
          'The cat sat very still by the pond. Only the tip of her tail moved. Her eyes followed the orange fish round and round.',
        task: 'Infer what the cat wants, choose the evidence that proves it, then predict what she may do next.',
        hints: [
          'A very still cat is not always a resting cat.',
          'Her eyes follow the fish. Her tail tip twitches.',
          'The cat wants to catch the fish. She may pounce.',
        ],
        success:
          '“A hunter, waiting,” says Flicker. “Stillness can be a clue too.”',
        support:
          'Animals give clues with their bodies. Eyes fixed on prey can show hunting.',
      },
      lanterns(
        [
          o('sleepy', 'She feels sleepy and wants a nap', 'opposite-feeling'),
          o('sitting', 'She is sitting by a pond', 'literal-reading'),
          o('catch', 'She wants to catch the fish'),
          o('afraid', 'She is afraid of the water', 'unsupported-guess'),
        ],
        [
          o('orange', 'The fish is orange', 'evidence-not-proof'),
          o('pond', 'The pond is round', 'evidence-not-proof'),
          o('eyes', 'Her eyes follow the fish and her tail tip twitches'),
          o(
            'fish-swims',
            'The fish swims round and round',
            'evidence-wrong-person',
          ),
        ],
        [
          o('pounce', 'She may pounce towards the fish'),
          o(
            'walk-away',
            'She will walk away and forget the fish',
            'prediction-opposite',
          ),
          o('swim', 'She will dive in for a long swim', 'prediction-no-clue'),
          o('sit', 'She will sit still for ever', 'prediction-no-clue'),
        ],
      ),
      { feeling: 'sleepy', evidence: 'orange', next: 'walk-away' },
      { feeling: 'catch', evidence: 'eyes', next: 'pounce' },
    ),
    make(
      'predict',
      'finale-case',
      {
        id: 'clue-lanterns-l8',
        stage: 7,
        name: 'A key under the mat',
        story:
          'Ben found a small key under the mat. It was shiny and new. Next door, Mrs Lee was patting her pockets and looking at her front door.',
        task: 'Infer what has happened. Then choose a prediction, and the evidence clue that best supports that plan. Two plans can work, if each clue matches its plan.',
        hints: [
          'Mrs Lee pats her pockets by her door. What might she have lost?',
          'One plan gives her the key now. Another leaves the spare key in its hiding place.',
          'Either hand the key to Mrs Lee, proved by her patting her pockets, or leave the spare under the mat and tell her, proved by its hiding place.',
        ],
        success: 'A key, returned with care.',
        support:
          'Two predictions can both fit a text. Each one needs its own matching evidence.',
      },
      lanterns(
        [
          o('lost-key', 'Mrs Lee has probably lost her front-door key'),
          o('mat', 'Ben is looking at a mat', 'literal-reading'),
          o(
            'has-key',
            'Mrs Lee has her key safe in her pocket',
            'opposite-feeling',
          ),
          o('treasure', 'Ben has found buried treasure', 'unsupported-guess'),
        ],
        [
          o('pockets', 'Mrs Lee is patting her pockets by her front door'),
          o(
            'spare',
            'The key was hidden under the mat, where people keep a spare',
          ),
          o('shoes', 'Ben’s shoes are muddy', 'evidence-not-proof'),
          o('door', 'Mrs Lee’s door is painted blue', 'evidence-not-proof'),
        ],
        [
          o('hand-over', 'Ben will knock and hand the key to Mrs Lee'),
          o(
            'leave-spare',
            'Ben will leave the spare key under the mat and tell Mrs Lee it is there',
          ),
          o('keep', 'Ben will keep the key as treasure', 'prediction-no-clue'),
          o(
            'pond',
            'Ben will throw the key into a pond',
            'prediction-opposite',
          ),
        ],
      ),
      { feeling: 'mat', evidence: 'shoes', next: 'keep' },
      { feeling: 'lost-key', evidence: 'pockets', next: 'hand-over' },
    ),
  ],
  reviews: [
    make(
      'infer-feelings',
      'case',
      {
        id: 'clue-lanterns-r1',
        stage: 4,
        name: 'Hands that shook',
        story:
          'Leo’s hands shook as he stepped onto the stage. He took a deep breath and looked at the floor. The music was about to start.',
        task: 'Infer how Leo feels, choose the evidence that proves it, then predict what he will do next.',
        hints: [
          'Shaking hands and a deep breath are body clues.',
          'He is on a stage, and the music is about to start.',
          'Leo feels nervous. He will take a breath and begin when the music starts.',
        ],
        success:
          '“Nervous, but brave,” says Flicker. “Both can be true at once.”',
        support:
          'Body clues, like shaking hands, often show feelings the writer does not name.',
      },
      lanterns(
        [
          o('nervous', 'He feels nervous about performing'),
          o('stage', 'He is standing on a stage', 'literal-reading'),
          o('relaxed', 'He feels completely relaxed', 'opposite-feeling'),
          o('angry', 'He feels angry with the audience', 'unsupported-guess'),
        ],
        [
          o('music', 'Music is about to start', 'evidence-not-proof'),
          o('hands', 'His hands shake and he takes a deep breath'),
          o(
            'audience',
            'People are watching the stage',
            'evidence-wrong-person',
          ),
          o('floor', 'The stage has a wooden floor', 'evidence-not-proof'),
        ],
        [
          o('begin', 'He will begin when the music starts'),
          o('run', 'He will run off and never return', 'prediction-opposite'),
          o(
            'sing-opera',
            'He will become a famous singer tomorrow',
            'prediction-no-clue',
          ),
          o(
            'lunch',
            'He will sit down and eat his lunch',
            'prediction-no-clue',
          ),
        ],
      ),
      { feeling: 'stage', evidence: 'music', next: 'run' },
      { feeling: 'nervous', evidence: 'hands', next: 'begin' },
    ),
    make(
      'use-evidence',
      'case',
      {
        id: 'clue-lanterns-r2',
        stage: 4,
        name: 'Grow strong',
        story:
          'Aisha watered the little plant every morning. She turned its pot towards the sun and checked its leaves. “Grow strong,” she whispered.',
        task: 'Infer how Aisha feels about the plant, choose the evidence that proves it, then predict what may happen.',
        hints: [
          'Aisha cares for the plant every single morning.',
          'Water, sunlight and checking leaves are all acts of care.',
          'Aisha wants the plant to grow well. With her care, it may grow taller.',
        ],
        success:
          '“Care, repeated daily,” says Flicker. “Strong evidence indeed.”',
        support:
          'Repeated actions are strong evidence. They show what a character values.',
      },
      lanterns(
        [
          o(
            'careless',
            'She does not care about the plant',
            'opposite-feeling',
          ),
          o('watering', 'She is watering a plant', 'literal-reading'),
          o('cares', 'She cares for the plant and wants it to grow'),
          o(
            'sell',
            'She wants to sell the plant at a market',
            'unsupported-guess',
          ),
        ],
        [
          o('pot', 'The plant is in a pot', 'evidence-not-proof'),
          o('sun', 'The sun shines in the morning', 'evidence-not-proof'),
          o(
            'daily',
            'She waters it daily, turns it to the sun and checks its leaves',
          ),
          o('leaves', 'The plant has green leaves', 'evidence-wrong-person'),
        ],
        [
          o('taller', 'The plant may grow taller and stronger'),
          o(
            'forget',
            'She will forget the plant completely',
            'prediction-opposite',
          ),
          o(
            'tree',
            'The plant will become a huge tree overnight',
            'prediction-no-clue',
          ),
          o(
            'paint-pot',
            'She will paint the pot bright blue',
            'prediction-no-clue',
          ),
        ],
      ),
      { feeling: 'careless', evidence: 'pot', next: 'forget' },
      { feeling: 'cares', evidence: 'daily', next: 'taller' },
    ),
    make(
      'predict',
      'case',
      {
        id: 'clue-lanterns-r3',
        stage: 4,
        name: 'A note in the cover',
        story:
          'The library book had a torn page. Noah put a note inside the cover: “Sorry, page 12 is torn.” He walked to the desk with the book in both hands.',
        task: 'Infer what Noah is like, choose the evidence that proves it, then predict what he will do next.',
        hints: [
          'Noah writes a sorry note instead of hiding the damage.',
          'He carries the book to the desk in both hands.',
          'Noah is honest. He will tell the librarian about the torn page.',
        ],
        success: '“Honest, and owning up,” says Flicker. “The note proves it.”',
        support:
          'What a character chooses to do, when hiding would be easier, shows their character.',
      },
      lanterns(
        [
          o('honest', 'He is honest and wants to own up'),
          o('holding', 'He is holding a book', 'literal-reading'),
          o('hiding', 'He wants to hide the torn page', 'opposite-feeling'),
          o('author', 'He wants to become an author', 'unsupported-guess'),
        ],
        [
          o('note', 'He writes a sorry note and carries the book to the desk'),
          o('page', 'The book has at least twelve pages', 'evidence-not-proof'),
          o('desk', 'The library has a desk', 'evidence-not-proof'),
          o(
            'librarian',
            'A librarian works at the desk',
            'evidence-wrong-person',
          ),
        ],
        [
          o('tell', 'He will tell the librarian about the torn page'),
          o(
            'shelve',
            'He will hide the book back on a shelf',
            'prediction-opposite',
          ),
          o(
            'mend-shop',
            'He will open a book-mending shop',
            'prediction-no-clue',
          ),
          o('sports', 'He will run a race on sports day', 'prediction-no-clue'),
        ],
      ),
      { feeling: 'holding', evidence: 'page', next: 'shelve' },
      { feeling: 'honest', evidence: 'note', next: 'tell' },
    ),
  ],
  bonus: make(
    'predict',
    'case',
    {
      id: 'clue-lanterns-bonus',
      stage: 8,
      name: 'The bigger half',
      story:
        'When the last biscuit was left, Zara broke it in half. She gave the bigger half to her little brother. “I am full,” she said, though she had eaten only one.',
      task: 'Infer Zara’s real motive, choose the evidence that proves it, then predict what she may do another time.',
      hints: [
        'Zara says she is full. But she has eaten only one biscuit.',
        'She gives away the bigger half. Her words and actions do not match.',
        'Zara is being kind. If there is a treat to share, she will share it again.',
      ],
      success:
        '“Kindness, hiding behind small words,” says Flicker. “Masterful.”',
      support:
        'Sometimes actions tell the truth that words hide. Trust the stronger clue.',
    },
    lanterns(
      [
        o('full', 'She really is too full to eat', 'literal-reading'),
        o('kind', 'She is being kind and wants her brother to have more'),
        o(
          'greedy',
          'She wants all the biscuits for herself',
          'opposite-feeling',
        ),
        o('dislikes', 'She dislikes biscuits completely', 'unsupported-guess'),
      ],
      [
        o(
          'bigger',
          'She gives the bigger half away, though she has eaten only one',
        ),
        o('last', 'It is the last biscuit', 'evidence-not-proof'),
        o('brother', 'Her brother is little', 'evidence-wrong-person'),
        o('half', 'The biscuit breaks into two halves', 'evidence-not-proof'),
      ],
      [
        o(
          'share-again',
          'If there is a treat to share, she will share it again',
        ),
        o(
          'take-back',
          'She will take her brother’s half back',
          'prediction-opposite',
        ),
        o('bakery', 'She will open a biscuit bakery', 'prediction-no-clue'),
        o(
          'stop',
          'She will stop eating biscuits for ever',
          'prediction-no-clue',
        ),
      ],
    ),
    { feeling: 'full', evidence: 'last', next: 'take-back' },
    { feeling: 'kind', evidence: 'bigger', next: 'share-again' },
  ),
  badges: {
    finish: 'Lantern Detective',
    bounceBack: 'Second-Look Sleuth',
    secure: 'Chief Clue Reader',
  },
  collectible: 'glowing detective badge',
  recap: [
    'To infer, work out a feeling or motive that the writer has not said directly.',
    'Evidence must prove your idea. A true detail is not always proving evidence.',
    'A good prediction follows from clues. It is likely, not just possible.',
  ],
  sceneNotes:
    'Three paper lanterns hang over Flicker’s notebook, changing colour as each choice is set.',
  controls: (level) =>
    lanternControls(level).map((control) =>
      choice(
        control.key,
        control.label,
        Object.fromEntries(
          control.options.map((option) => [option.value, option.label]),
        ),
      ),
    ),
  evaluate: (level, setup) => {
    if (level.mode === 'design-mystery') {
      const fit = DESIGN_FITS[String(setup.action)];
      if (!fit || setup.clue !== fit.clue) return no('design-clue-mismatch');
      if (setup.feeling !== fit.feeling) return no('design-feeling-mismatch');
      return yes;
    }
    if (level.mode === 'finale-case') {
      if (setup.feeling !== level.solution.feeling) {
        const tag = lanternControls(level)[0].options.find(
          (option) => option.value === setup.feeling,
        )?.tag;
        return no(tag ?? 'unsupported-guess');
      }
      const pairs: Record<string, string> = {
        pockets: 'hand-over',
        spare: 'leave-spare',
      };
      if (pairs[String(setup.evidence)] === setup.next) return yes;
      if (
        pairs[String(setup.evidence)] &&
        Object.values(pairs).includes(String(setup.next))
      )
        return no('mismatched-clue-pair');
      if (!pairs[String(setup.evidence)]) {
        const tag = lanternControls(level)[1].options.find(
          (option) => option.value === setup.evidence,
        )?.tag;
        return no(tag ?? 'evidence-not-proof');
      }
      const tag = lanternControls(level)[2].options.find(
        (option) => option.value === setup.next,
      )?.tag;
      return no(tag ?? 'prediction-no-clue');
    }
    for (const control of lanternControls(level)) {
      if (setup[control.key] === level.solution[control.key]) continue;
      const tag = control.options.find(
        (option) => option.value === setup[control.key],
      )?.tag;
      return no(tag ?? 'unsupported-guess');
    }
    return yes;
  },
  describe: (level, setup) => {
    const parts = lanternControls(level).map(
      (control) =>
        `${control.short.toLowerCase()}: ${lanternLabel(level, control.key, setup[control.key])}`,
    );
    return `Your lanterns say — ${parts.join('; ')}. Flicker watches from the notebook.`;
  },
  misconceptions: {
    'literal-reading':
      '“That is what the text says, not what it suggests,” says Flicker. “Infer the feeling hiding behind the action.”',
    'opposite-feeling':
      '“That feeling points the wrong way,” says Flicker. “Check the actions again.”',
    'unsupported-guess':
      '“There is no clue for that idea,” says Flicker. “A guess needs evidence in the text.”',
    'evidence-not-proof':
      '“That detail may be true, but it does not prove the feeling,” says Flicker. “Choose the clue that shows it.”',
    'evidence-wrong-person':
      '“That clue is about someone or something else,” says Flicker. “Evidence must be about the character.”',
    'prediction-no-clue':
      '“Nothing in the scene points to that,” says Flicker. “Predict from the clues you have.”',
    'prediction-opposite':
      '“That goes against the clues,” says Flicker. “What is the character most likely to do?”',
    'mismatched-clue-pair':
      '“Both ideas could work, but not together,” says Flicker. “Match each prediction with its own proving clue.”',
  },
  successLine: (level, setup) =>
    level.mode === 'finale-case' && setup.next === 'leave-spare'
      ? 'The spare key stays in its hiding place, and Mrs Lee knows where to find it.'
      : level.mode === 'finale-case'
        ? 'Ben knocks, and Mrs Lee’s face lights up as he hands her the key.'
        : level.success,
  compareEndings: {
    buttonLabel: 'Try the other plan',
    prompt:
      'Predict first: can Ben help Mrs Lee without handing her the key? Then build that different ending, with its matching clue.',
    reflection:
      'Both plans help Mrs Lee. What evidence did each plan need, and why?',
    isDifferent: (first, second) => first.next !== second.next,
    initialSetup: (first) => ({ ...first }),
    describeEnding: (_level, setup) =>
      setup.next === 'leave-spare'
        ? 'Spare-key ending · the key stays under the mat'
        : 'Hand-over ending · Ben gives Mrs Lee the key',
  },
  design: make(
    'infer-feelings',
    'design-mystery',
    {
      id: 'clue-lanterns-design',
      stage: 7,
      name: 'Design your own mystery',
      story:
        '“Your turn, detective,” says Flicker. “Invent a mystery. Choose an action, the clue it leaves behind, and the feeling behind it. All three must fit together.”',
      task: 'Build a mystery ending: choose an action, a clue and a feeling that fit one another.',
      hints: [
        'Start with the action. What clue would that action leave behind?',
        'A hidden present leaves wrapping paper. A practised song leaves humming.',
        'Present, wrapping paper and excitement fit — and so do three other mysteries.',
      ],
      success:
        '“A mystery with matching clues,” says Flicker. “Another detective could solve it.”',
      support:
        'In a fair mystery, the clue and the feeling both point back to the action.',
    },
    designControls,
    { action: 'present', clue: 'humming', feeling: 'careful' },
    { action: 'present', clue: 'paper', feeling: 'excited' },
  ),
  designMisconceptions: {
    'design-clue-mismatch':
      '“That clue does not come from that action,” says Flicker. “What would this action leave behind?”',
    'design-feeling-mismatch':
      '“The clue fits, but the feeling does not,” says Flicker. “Why would someone do this?”',
  },
};
