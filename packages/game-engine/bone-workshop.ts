import {
  controlsFor,
  firstDifference,
  items,
  levelsFor,
  pickOptions,
} from './level';
import { choice, no, yes, type GameDefinition, type Setup } from './types';

const PARTS: Readonly<Record<string, string>> = {
  skull: 'Skull',
  ribs: 'Rib cage',
  spine: 'Spine',
  marrow: 'Bone marrow',
  joints: 'Joints',
};
export const SLOTS: Readonly<Record<string, string>> = {
  brain: 'Protect the brain',
  chest: 'Protect the heart and lungs',
  cord: 'Protect the spinal cord',
  blood: 'Make new blood cells',
  bend: 'Let the body bend',
};
export const LIMBS: Readonly<
  Record<string, { front: string; back: string; frontBends: boolean }>
> = {
  elbow: {
    front: 'Biceps, at the front',
    back: 'Triceps, at the back',
    frontBends: true,
  },
  knee: {
    front: 'Front thigh muscle',
    back: 'Back thigh muscle',
    frontBends: false,
  },
};

/** 1 when the limb is bent, 0 when it is straight and null when it cannot move. */
export function limbPosition(limb: string, setup: Setup): 0 | 1 | null {
  if (setup.joint !== 'hinge' || setup.front === setup.back) return null;
  const front = setup.front === 'contract';
  return front === LIMBS[limb].frontBends ? 1 : 0;
}

const FOOD: Readonly<Record<string, string>> = {
  yoghurt: 'Yoghurt',
  cheese: 'Cheese',
  fortified: 'Oat drink with added calcium',
  squash: 'Fruit squash',
  jelly: 'Jelly',
  water: 'Water',
  beans: 'Beans',
  egg: 'Egg',
  lentils: 'Lentils',
  cucumber: 'Cucumber',
  melon: 'Melon',
  lettuce: 'Lettuce',
};
const MOVES: Readonly<Record<string, string>> = {
  skipping: 'Skipping',
  dancing: 'Dancing',
  running: 'Running about outside',
  reading: 'Reading',
  drawing: 'Drawing',
  film: 'Watching a film',
};

const move = levelsFor('muscles', 'move');
const fit = levelsFor('skeleton', 'fit');
const plan = levelsFor('healthy', 'plan');

export const boneWorkshop: GameDefinition = {
  id: 'bone-workshop',
  title: 'Clank’s Bone Workshop',
  genre: 'Building and simulation',
  setting: 'A sunny workshop full of springs, levers and spare robot parts.',
  role: 'Apprentice body builder',
  guide: {
    name: 'Clank',
    description: 'a gentle robot who wants a skeleton like yours',
  },
  intro: [
    'Clank here! I’m a robot, and I wobble. You have something much better: a skeleton.',
    'Yours holds you up, protects you, helps you move and even makes blood cells.',
    'Help me copy it. We’ll fit bones, pull muscles and plan how to stay strong.',
  ],
  mission: 'Build Clank a body that can stand, move and stay strong.',
  testLabel: 'Test the body',
  skills: [
    {
      id: 'muscles',
      label: 'Make muscles work in pairs',
      objective:
        'Describe joints and how antagonistic muscle pairs contract and relax to pull bones.',
      mechanic:
        'Choose a joint and set each muscle to contract or relax, then watch the limb.',
      evidence:
        'Moves the limb the right way with one muscle pulling and one relaxing.',
    },
    {
      id: 'skeleton',
      label: 'Match bones to jobs',
      objective:
        'Explain how the skeleton supports, protects organs, enables movement and makes blood cells.',
      mechanic: 'Fit a part of the skeleton to each job.',
      evidence: 'Every job has a part that can do it.',
    },
    {
      id: 'healthy',
      label: 'Care for bones and muscles',
      objective:
        'Relate balanced diet and exercise to healthy bones and muscles.',
      mechanic:
        'Plan food and activity for a day, then see what each choice supports.',
      evidence:
        'Chooses calcium for bones, protein for muscles and an activity that works them.',
    },
  ],
  levels: [
    move(
      {
        id: 'bw-tutorial',
        stage: 2,
        name: 'Lift the cup',
        story:
          'I’d like to lift a cup. My arm needs a joint and two muscles that take turns.',
        task: 'Choose a joint and set both muscles so the arm bends at the elbow.',
        hints: [
          'An elbow opens and closes like a door.',
          'A muscle that contracts gets shorter and pulls.',
          'The biceps is at the front. When it pulls, the forearm comes up.',
        ],
        success:
          'Up it goes! The biceps contracted and pulled. The triceps relaxed.',
        support:
          'Put a hand on the front of your upper arm and bend your elbow. Can you feel it get thicker?',
      },
      { limb: 'elbow', aim: 'bend' },
      { joint: 'fixed', front: 'relax', back: 'relax' },
      { joint: 'hinge', front: 'contract', back: 'relax' },
    ),
    fit(
      {
        id: 'bw-guided',
        stage: 3,
        name: 'Soft bits, hard bones',
        story:
          'Some parts of a body are soft and very important. Bones keep them safe.',
        task: 'Fit the bones that protect the brain, the heart and lungs, and the spinal cord.',
        hints: [
          'Tap gently on your head. Which bone is that?',
          'Breathe in with your hands on your sides. Those bones make a cage.',
          'The spinal cord runs down the middle of your back.',
        ],
        success:
          'All safe! The skull, rib cage and spine each protect something soft.',
        support:
          'Think of a helmet, a cage and a tunnel. Which bone is most like each one?',
      },
      { parts: 'skull,ribs,spine' },
      { brain: 'ribs', chest: 'ribs', cord: 'ribs' },
      { brain: 'skull', chest: 'ribs', cord: 'spine' },
    ),
    move(
      {
        id: 'bw-move-2',
        stage: 4,
        name: 'Put the cup down',
        story:
          'Now my arm is stuck in the bent position! How do I straighten it?',
        task: 'Set the joint and both muscles so the arm straightens.',
        hints: [
          'The biceps cannot push the arm back down.',
          'The other muscle has to pull this time.',
          'The triceps is at the back. Let the biceps relax.',
        ],
        success: 'Straight again! The triceps pulled while the biceps relaxed.',
        support:
          'Imagine two people with ropes on each side of a door. One pulls it open. The other pulls it shut.',
      },
      { limb: 'elbow', aim: 'straighten' },
      { joint: 'ball', front: 'contract', back: 'contract' },
      { joint: 'hinge', front: 'relax', back: 'contract' },
    ),
    fit(
      {
        id: 'bw-fit-2',
        stage: 4,
        name: 'More than a coat rack',
        story: 'Bones do more than protect. Some of these jobs surprised me!',
        task: 'Fit a part to each job: protect the heart and lungs, make blood cells, and let the body bend.',
        hints: [
          'One of these jobs happens in soft tissue inside large bones.',
          'Bodies bend where two bones meet.',
          'The heart and lungs sit inside a cage of bones.',
        ],
        success:
          'Well matched! Marrow makes blood cells, and joints are where bones meet and move.',
        support:
          'Think inside, around and between. Which part is inside a bone, around organs, or between bones?',
      },
      { parts: 'skull,ribs,marrow,joints' },
      { chest: 'skull', blood: 'skull', bend: 'skull' },
      { chest: 'ribs', blood: 'marrow', bend: 'joints' },
    ),
    plan(
      {
        id: 'bw-plan-1',
        stage: 4,
        name: 'A strong start',
        story:
          'I run on batteries, but you run on food. Plan a morning that helps bones and muscles.',
        task: 'Choose a food with plenty of calcium, a food with plenty of protein, and an activity that works your bones.',
        hints: [
          'Bones need calcium. Milky foods have plenty of it.',
          'Muscles use protein to grow and repair.',
          'Bones get stronger when they carry your weight as you move.',
        ],
        success:
          'A great plan. Calcium for bones, protein for muscles, and skipping to work them both.',
        support:
          'Sort your choices into three boxes: “for bones”, “for muscles” and “gets me moving”.',
      },
      {
        bone: 'squash,yoghurt,water',
        muscle: 'cucumber,melon,beans',
        activity: 'reading,skipping,film',
      },
      { bone: 'squash', muscle: 'cucumber', activity: 'reading' },
      { bone: 'yoghurt', muscle: 'beans', activity: 'skipping' },
    ),
    move(
      {
        id: 'bw-move-3',
        stage: 5,
        name: 'Kick the ball',
        story:
          'Football time! My knee is bent, ready to kick. Careful: legs are not quite like arms.',
        task: 'Set the joint and both muscles so the leg straightens at the knee.',
        hints: [
          'A knee bends one way, like an elbow.',
          'Which side of the leg must pull to swing the foot forward?',
          'The front thigh muscle pulls the lower leg forward and straight.',
        ],
        success:
          'Goal! The front thigh muscle contracted and the back thigh muscle relaxed.',
        support:
          'Sit down, hold the top of your leg and straighten your knee. Which muscle goes hard?',
      },
      { limb: 'knee', aim: 'straighten' },
      { joint: 'fixed', front: 'relax', back: 'contract' },
      { joint: 'hinge', front: 'contract', back: 'relax' },
    ),
    plan(
      {
        id: 'bw-plan-2',
        stage: 6,
        name: 'The picnic plan',
        story:
          'My friend doesn’t drink milk. Can we still plan a picnic that’s good for bones?',
        task: 'Choose a milk-free drink with calcium, a food with plenty of protein, and an activity that works your bones.',
        hints: [
          'Look for a drink with calcium added to it.',
          'Pulses, such as beans and lentils, have plenty of protein.',
          'Pick the activity where your legs carry your weight.',
        ],
        success:
          'Lovely! There is more than one way to get calcium and protein.',
        support:
          'Ask what the body gets from each choice, not whether it is the usual one.',
      },
      {
        bone: 'water,squash,fortified',
        muscle: 'lettuce,lentils,cucumber',
        activity: 'film,drawing,dancing',
      },
      { bone: 'water', muscle: 'lettuce', activity: 'film' },
      { bone: 'fortified', muscle: 'lentils', activity: 'dancing' },
    ),
    fit(
      {
        id: 'bw-final',
        stage: 7,
        name: 'Clank stands up',
        story:
          'This is it! One last check, and I’ll have a skeleton with all its jobs filled.',
        task: 'Fit a different part to each of the four jobs.',
        hints: [
          'Start with the two you are most sure about.',
          'Blood cells are made in the soft tissue inside large bones.',
          'The cord down your back is protected by a column of small bones.',
        ],
        success: 'I’m standing! Protected, bendy and ready to go. Thank you!',
        support:
          'Point to each part on your own body, then say what it does for you.',
      },
      { parts: 'skull,spine,marrow,joints' },
      { brain: 'joints', cord: 'joints', blood: 'joints', bend: 'skull' },
      { brain: 'skull', cord: 'spine', blood: 'marrow', bend: 'joints' },
    ),
  ],
  reviews: [
    move(
      {
        id: 'bw-muscles-review',
        stage: 4,
        name: 'Bend the knee',
        story: 'Let’s try a leg again. I want to bend my knee so I can hop.',
        task: 'Set the joint and both muscles so the knee bends.',
        hints: [
          'The foot needs to swing backwards.',
          'The muscle at the back must do the pulling.',
          'When one muscle of a pair contracts, the other relaxes.',
        ],
        success:
          'Hop! The back thigh muscle pulled, and the front one relaxed.',
        support:
          'Stand up and lift one heel behind you. Feel the back of your leg.',
      },
      { limb: 'knee', aim: 'bend' },
      { joint: 'ball', front: 'contract', back: 'relax' },
      { joint: 'hinge', front: 'relax', back: 'contract' },
    ),
    fit(
      {
        id: 'bw-skeleton-review',
        stage: 4,
        name: 'Three quick repairs',
        story: 'Three parts fell off my workbench. Can you put them back?',
        task: 'Fit a part to each job: protect the brain, protect the spinal cord, and let the body bend.',
        hints: [
          'The brain is inside your head.',
          'The spinal cord is inside your back.',
          'Bending happens where bones meet.',
        ],
        success: 'All repaired. Each part has its own job.',
        support:
          'Nod, bend your elbow, then run a finger down your back. Which parts did you use?',
      },
      { parts: 'joints,spine,skull' },
      { brain: 'joints', cord: 'joints', bend: 'spine' },
      { brain: 'skull', cord: 'spine', bend: 'joints' },
    ),
    plan(
      {
        id: 'bw-healthy-review',
        stage: 4,
        name: 'After-school plan',
        story:
          'Let’s plan one more snack and activity for strong bones and muscles.',
        task: 'Choose a food with plenty of calcium, a food with plenty of protein, and an activity that works your bones.',
        hints: [
          'Which choice is made from milk?',
          'Which choice has plenty of protein?',
          'Which activity gets you on your feet?',
        ],
        success: 'Just right. Food and movement work together.',
        support:
          'Bones need building material and practice. Food is the material. Moving is the practice.',
      },
      {
        bone: 'jelly,cheese,squash',
        muscle: 'melon,lettuce,egg',
        activity: 'drawing,running,reading',
      },
      { bone: 'jelly', muscle: 'melon', activity: 'drawing' },
      { bone: 'cheese', muscle: 'egg', activity: 'running' },
    ),
  ],
  bonus: fit(
    {
      id: 'bw-bonus',
      stage: 8,
      name: 'The complete robot',
      story:
        'Bonus build! Can you fill all five jobs, with no part used twice?',
      task: 'Fit a different part to each of the five jobs.',
      hints: [
        'Three of the jobs protect something soft.',
        'One part is inside bones, and one part is where bones meet.',
        'Check that you have used every part once.',
      ],
      success: 'Five out of five! I’m the best-built robot in town.',
      support:
        'Work from top to bottom: head, chest, back, inside the bones, between the bones.',
    },
    { parts: 'skull,ribs,spine,marrow,joints' },
    {
      brain: 'spine',
      chest: 'spine',
      cord: 'skull',
      blood: 'skull',
      bend: 'skull',
    },
    {
      brain: 'skull',
      chest: 'ribs',
      cord: 'spine',
      blood: 'marrow',
      bend: 'joints',
    },
  ),
  misconceptions: {
    fixed:
      'The bones in a fixed joint are joined tightly, like those in your skull, so nothing moved. This limb needs a joint that opens and closes.',
    'ball-joint':
      'A ball-and-socket joint swings in every direction, like your shoulder. Elbows and knees open and close like a door.',
    'both-pull':
      'Both muscles pulled against each other, so the limb stayed still. When one contracts, its partner needs to relax.',
    'no-pull':
      'Both muscles relaxed, so nothing pulled on the bone. Muscles only move a bone by contracting.',
    'wrong-way':
      'The limb moved the other way. A muscle can only pull, never push, so its partner has to do this job.',
    'same-part':
      'The same part is doing two jobs here. Each of these jobs needs a different part.',
    'wrong-part':
      'One part does not suit its job yet. Think about where each part is in your body.',
    'bone-food':
      'That choice has little calcium. Bones need calcium to stay strong.',
    'muscle-food':
      'That food is fine to eat, but it has little protein. Muscles use protein to grow and repair.',
    activity:
      'That’s a nice way to rest, but it does not work your bones. Look for an activity where your legs carry your weight.',
  },
  badges: {
    finish: 'Body Builder',
    bounceBack: 'Try-again Tinkerer',
    secure: 'Skeleton Expert',
  },
  collectible: 'golden bolt',
  recap: [
    'The skeleton supports and protects the body, helps it move and makes blood cells.',
    'Muscles can only pull. They work in pairs: one contracts while the other relaxes.',
    'Calcium, protein and activity that carries your weight help to keep bones and muscles strong.',
  ],
  sceneNotes:
    'A limb with two muscles bends or straightens as the rules say. Muscles that contract look short and thick. The body outline shows each part in its place.',
  controls: (level) => {
    const { goal } = level;
    if (level.mode === 'move') {
      const limb = LIMBS[String(goal.limb)];
      const pull = { contract: 'Contract', relax: 'Relax' };
      return [
        choice('joint', 'Joint', {
          fixed: 'Fixed joint',
          hinge: 'Hinge joint',
          ball: 'Ball-and-socket joint',
        }),
        choice('front', limb.front, pull),
        choice('back', limb.back, pull),
      ];
    }
    if (level.mode === 'plan')
      return [
        choice('bone', 'For bones', pickOptions(FOOD, items(goal.bone))),
        choice('muscle', 'For muscles', pickOptions(FOOD, items(goal.muscle))),
        choice(
          'activity',
          'Activity',
          pickOptions(MOVES, items(goal.activity)),
        ),
      ];
    const parts = pickOptions(PARTS, items(goal.parts));
    return controlsFor(
      level,
      Object.fromEntries(
        Object.entries(SLOTS).map(([key, name]) => [
          key,
          choice(key, name, parts),
        ]),
      ),
    );
  },
  evaluate: (level, setup) => {
    if (level.mode === 'move') {
      if (setup.joint === 'fixed') return no('fixed');
      if (setup.joint === 'ball') return no('ball-joint');
      if (setup.front === setup.back)
        return no(setup.front === 'contract' ? 'both-pull' : 'no-pull');
      const bent = limbPosition(String(level.goal.limb), setup) === 1;
      return bent === (level.goal.aim === 'bend') ? yes : no('wrong-way');
    }
    if (level.mode === 'plan')
      return firstDifference(setup, level.solution, {
        bone: 'bone-food',
        muscle: 'muscle-food',
        activity: 'activity',
      });
    const used = Object.values(setup);
    if (new Set(used).size < used.length) return no('same-part');
    return firstDifference(setup, level.solution, 'wrong-part');
  },
  describe: (level, setup) => {
    if (level.mode === 'move') {
      const joint = { fixed: 'fixed', hinge: 'hinge', ball: 'ball-and-socket' }[
        String(setup.joint)
      ];
      return `The ${String(level.goal.limb)} model has a ${joint} joint. Front muscle: ${setup.front}. Back muscle: ${setup.back}.`;
    }
    if (level.mode === 'plan')
      return `Today’s plan: ${FOOD[setup.bone].toLowerCase()}, ${FOOD[setup.muscle].toLowerCase()} and ${MOVES[setup.activity].toLowerCase()}.`;
    return `Clank’s parts: ${Object.entries(setup)
      .map(
        ([slot, part]) =>
          `${SLOTS[slot].toLowerCase()}, ${PARTS[part].toLowerCase()}`,
      )
      .join('; ')}.`;
  },
};
