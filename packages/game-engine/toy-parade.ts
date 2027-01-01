import { spokenList } from './words';
import { controlsFor, items, levelsFor } from './level';
import { choice, no, range, yes, type GameDefinition } from './types';

/** Grade 1 Science, Unit 7: pushes and pulls. */

export const TOYS: Readonly<Record<string, string>> = {
  car: 'Toy car',
  parachute: 'Parachute',
  horse: 'Rocking horse',
  boat: 'Swinging boat',
  spring: 'Coil spring on steps',
};
export const TOY_MOVES: Readonly<Record<string, string>> = {
  car: 'right',
  parachute: 'down',
  horse: 'rock',
  boat: 'rock',
  spring: 'curve',
};
export const MOVE_NAMES: Readonly<Record<string, string>> = {
  round: 'Round and round',
  right: 'Straight to the right',
  down: 'Down',
  rock: 'Back and forth',
  curve: 'Curving down to the right',
};

/** The model stops a rolling ball at speed² ÷ 2, with pins 6 spaces away. */
export const PINS_AT = 6;
export const rollDistance = (push: string) => {
  const speed = push === 'big' ? 4 : 2;
  return Math.min((speed * speed) / 2, PINS_AT);
};

/** The six-sector spinner, numbered clockwise from 12 o’clock. */
export const SPINNER = [
  'red',
  'yellow',
  'blue',
  'red',
  'yellow',
  'blue',
] as const;
export const spin = (start: number, steps: number, clockwise: boolean) =>
  (((start + (clockwise ? steps : -steps)) % 6) + 6) % 6;

/** A worker on the left pushes right (+1); a worker on the right pushes left (−1). */
export const stoneEffort = (a: string, b: string) =>
  (a === 'left' ? 1 : -1) + (b === 'left' ? 1 : -1);

const race = levelsFor('moving', 'race');
const tally = levelsFor('moving', 'tally');
const arrows = levelsFor('moving', 'arrows');
const bowl = levelsFor('forces', 'bowl');
const yard = levelsFor('forces', 'yard');
const stone = levelsFor('forces', 'stone');
const trolley = levelsFor('turning', 'trolley');
const spinner = levelsFor('turning', 'spinner');
const finale = levelsFor('turning', 'finale');

export const toyParade: GameDefinition = {
  id: 'toy-parade',
  title: 'Pip’s Moving Toy Parade',
  genre: 'Hands-on investigation',
  setting:
    'A toy parade waiting behind a curtain, where only the clock above the stage is moving.',
  role: 'Parade designer',
  guide: {
    name: 'Pip',
    description:
      'a small seed-shaped workshop robot with a box of parts and no idea which movement belongs to which toy',
  },
  intro: [
    'The clock is moving, but our parade is standing still!',
    'Can you help the toys make their first move?',
    'Pushes and pulls will help us. Let’s find out how.',
  ],
  mission: 'Get every toy moving and start the parade.',
  testLabel: 'Try it',
  skills: [
    {
      id: 'moving',
      label: 'Ways of moving',
      objective:
        'Describe different ways people and toys move, compare speeds and record movements in a tally.',
      mechanic:
        'Race a walker and a runner, tally animals and add arrows to moving toys.',
      evidence: 'Compares speed over the same path and completes a tally.',
    },
    {
      id: 'forces',
      label: 'Pushes and pulls',
      objective:
        'Name pushes and pulls as forces, and use them to start, stop and change movement.',
      mechanic:
        'Bowl at pins, move a crate with two helpers and get a still stone moving.',
      evidence:
        'Says who pushes and who pulls, and explains why equal pushes keep something still.',
    },
    {
      id: 'turning',
      label: 'Turning',
      objective:
        'Follow a turning object clockwise or anticlockwise and count its turns.',
      mechanic:
        'Move a trolley, watch a hamster wheel and step round a spinner.',
      evidence: 'Names the direction of a turn and counts steps from a start.',
    },
  ],
  levels: [
    race(
      {
        id: 'tp-race',
        stage: 2,
        name: 'Movement Meadow',
        story:
          'A walker and a runner start together on six equal tiles. Let’s choose how the parade begins.',
        task: 'Choose who reaches the flag first, and say how you could tell.',
        hints: [
          'Look at where they started and where they finished.',
          'Step through the beats. Who is at the flag first?',
          'The runner reaches the flag in fewer beats on the same path.',
        ],
        success: 'The runner covered the same path in fewer beats.',
        support: 'Walk across the room, then run. Which took less time?',
      },
      { tiles: 6 },
      { winner: 'walker', why: 'taller' },
      { winner: 'runner', why: 'fewer' },
    ),
    bowl(
      {
        id: 'tp-bowl',
        stage: 3,
        name: 'The First Push',
        story:
          'These pins are standing still. Try a very small push and a big push with the same ball.',
        task: 'Choose the push that reaches the pins, what touches the pins, and what we call pushes and pulls.',
        hints: [
          'Watch where each ball stops.',
          'Pause just before the ball reaches the pins. What is touching them?',
          'The big push. The ball touches the pins. Pushes and pulls are forces.',
        ],
        success:
          'The bigger push sent the ball far enough to reach the pins. Pushes and pulls are forces.',
        support: 'Roll a ball gently, then harder. Which goes further?',
      },
      { pins: PINS_AT },
      { push: 'small', touch: 'hand', name: 'colours' },
      { push: 'big', touch: 'ball', name: 'forces' },
    ),
    tally(
      {
        id: 'tp-tally',
        stage: 4,
        name: 'The Animal Tally',
        story:
          'The meadow is full of walking cats, flying birds and jumping kangaroos.',
        task: 'Count each kind of movement, then find how many animals there are altogether.',
        hints: [
          'Mark each animal once as you count it.',
          'Count the cats, then the birds, then the kangaroos.',
          '6 walking, 9 flying, 4 jumping: 19 altogether.',
        ],
        success:
          'Six walking, nine flying and four jumping. That makes 19 animals!',
        support: 'Touch each animal as you count it so you only count it once.',
      },
      { walk: 6, fly: 9, jump: 4 },
      { walk: 0, fly: 0, jump: 0, total: 0 },
      { walk: 6, fly: 9, jump: 4, total: 19 },
    ),
    arrows(
      {
        id: 'tp-arrows',
        stage: 4,
        name: 'The Toy Workshop',
        story:
          'The spinning top goes round and round. How do the other toys move?',
        task: 'Choose an arrow for each toy.',
        hints: [
          'Watch the marked dot on each toy.',
          'Does it go all the way round, or come back?',
          'Car right, parachute down, horse and boat back and forth, spring curving down to the right.',
        ],
        success:
          'One goes round, some come back, some go one way. Every toy moves differently!',
        support: 'Rock in your chair, then spin round. How are they different?',
      },
      { toys: 'car,parachute,horse,boat,spring' },
      {
        car: 'round',
        parachute: 'round',
        horse: 'round',
        boat: 'round',
        spring: 'round',
      },
      {
        car: 'right',
        parachute: 'down',
        horse: 'rock',
        boat: 'rock',
        spring: 'curve',
      },
    ),
    yard(
      {
        id: 'tp-yard',
        stage: 5,
        name: 'The Delivery Yard',
        story:
          'Worker A holds a rope on the left. Worker B has flat hands on the right of the crate.',
        task: 'Choose which way the crate moves, and what A and B are doing.',
        hints: [
          'Look at each person’s hands.',
          'A rope can only pull. Flat hands push.',
          'The crate goes left. A pulls and B pushes.',
        ],
        success: 'A pulled and B pushed. Both helped the crate go left.',
        support: 'Pull a toy towards you with a string, then push it away.',
      },
      { dir: 'left' },
      { dir: 'right', a: 'push', b: 'pull' },
      { dir: 'left', a: 'pull', b: 'push' },
    ),
    stone(
      {
        id: 'tp-stone',
        stage: 6,
        name: 'The Still Stone',
        story:
          'Two helpers push the model stone from opposite sides, just as hard as each other. It does not move.',
        task: 'Say why the stone is still, then place the helpers so it moves right.',
        hints: [
          'Each helper pushes away from where they stand.',
          'Equal pushes the opposite way cancel out.',
          'The pushes balance. Put both helpers on the left so they push right.',
        ],
        success: 'Both pushes now go right, so the stone moves one space!',
        support: 'Press your hands together equally hard. Do they move?',
      },
      { want: 'right' },
      { why: 'heavy', a: 'left', b: 'right' },
      { why: 'balance', a: 'left', b: 'left' },
    ),
    trolley(
      {
        id: 'tp-trolley',
        stage: 6,
        name: 'The Turning Wheel',
        story:
          'Mia stands on the left of her trolley, holding the handle. Watch the wheel from this side.',
        task: 'Move the trolley right: name Mia’s action and the wheel’s turn. Then say what a faster hamster does to its wheel.',
        hints: [
          'Mia is behind the trolley. Moving it away from her is a…',
          'Follow the dot on the rim as the trolley goes right.',
          'Push, clockwise, and the wheel turns faster.',
        ],
        success:
          'Mia pushed and the wheel turned clockwise. A faster hamster turns its wheel faster.',
        support:
          'Roll a toy car to the right and watch a sticker on its wheel.',
      },
      { dir: 'right' },
      { action: 'pull', wheel: 'anticlockwise', hamster: 'stops' },
      { action: 'push', wheel: 'clockwise', hamster: 'faster' },
    ),
    spinner(
      {
        id: 'tp-spinner',
        stage: 7,
        name: 'The Big Spinner',
        story: 'The pointer starts on blue. Move it two spaces anticlockwise.',
        task: 'Choose the direction and the number of spaces, then say which colour you land on.',
        hints: [
          'Anticlockwise goes the opposite way to a clock’s hands.',
          'The start space counts as zero. Count each edge you cross.',
          'Anticlockwise, 2 spaces, and you land on red.',
        ],
        success:
          'Blue, yellow, red! You followed the pointer two spaces anticlockwise.',
        support:
          'Turn your body slowly the way a clock’s hands go, then the other way.',
      },
      { start: 2, steps: 2, way: 'anticlockwise' },
      { way: 'clockwise', steps: 0, lands: 'blue' },
      { way: 'anticlockwise', steps: 2, lands: 'red' },
    ),
  ],
  reviews: [
    tally(
      {
        id: 'tp-moving-review',
        stage: 4,
        name: 'A Fresh Tally',
        story: 'New animals have come to the meadow.',
        task: 'Count each kind of movement, then find how many animals there are altogether.',
        hints: [
          'Mark each animal once.',
          'Count one kind at a time.',
          '5 walking, 7 flying, 3 jumping: 15 altogether.',
        ],
        success: 'Five, seven and three make 15. Careful counting!',
        support: 'Count out loud and point at each one.',
      },
      { walk: 5, fly: 7, jump: 3 },
      { walk: 0, fly: 0, jump: 0, total: 0 },
      { walk: 5, fly: 7, jump: 3, total: 15 },
    ),
    yard(
      {
        id: 'tp-forces-review',
        stage: 4,
        name: 'The Other Way',
        story:
          'Now A has flat hands on the left of the crate, and B holds a rope on the right.',
        task: 'Choose which way the crate moves, and what A and B are doing.',
        hints: [
          'Look at each person’s hands again.',
          'Flat hands push away. A rope pulls towards.',
          'The crate goes right. A pushes and B pulls.',
        ],
        success: 'A pushed and B pulled. Both helped the crate go right.',
        support: 'Which helper is the crate moving towards?',
      },
      { dir: 'right' },
      { dir: 'left', a: 'pull', b: 'push' },
      { dir: 'right', a: 'push', b: 'pull' },
    ),
    trolley(
      {
        id: 'tp-turning-review',
        stage: 4,
        name: 'Back the Other Way',
        story:
          'Mia still stands on the left. Now bring the trolley back towards her.',
        task: 'Move the trolley left: name Mia’s action and the wheel’s turn, then say what a faster hamster does.',
        hints: [
          'Moving it towards Mia is a…',
          'The wheel turns the opposite way when the trolley goes left.',
          'Pull, anticlockwise, and faster.',
        ],
        success: 'Mia pulled and the wheel turned anticlockwise.',
        support: 'Roll the car back to the left and watch the sticker.',
      },
      { dir: 'left' },
      { action: 'push', wheel: 'anticlockwise', hamster: 'faster' },
      { action: 'pull', wheel: 'anticlockwise', hamster: 'faster' },
    ),
  ],
  bonus: finale(
    {
      id: 'tp-bonus',
      stage: 8,
      name: 'Parade Square',
      story:
        'You’re the director. The keeper stands on the right of the ribbon wagon, holding its handle.',
      task: 'Bring the wagon towards the keeper, stop the rolling drum at the stage, and turn the flag dial from 12 to 6 through 3.',
      hints: [
        'The wagon must come towards the keeper.',
        'Something must push against the drum to stop it.',
        'Pull the wagon, use the padded barrier, and turn the dial clockwise.',
      ],
      success:
        'Your pull started the wagon. The pad stopped the drum. Your turn raised the parade flag!',
      support: 'Which way is each thing moving? Which way must you act?',
    },
    { finale: 'parade' },
    { wagon: 'push', drum: 'coast', dial: 'anticlockwise' },
    { wagon: 'pull', drum: 'pad', dial: 'clockwise' },
  ),
  misconceptions: {
    'size-speed':
      'Look at where they started and finished, not how big they are.',
    'same-time': 'Step through the beats. One of them reaches the flag first.',
    'why-speed': 'The faster one covers the same path in less time.',
    'small-push': 'That ball stopped before the pins. Try a bigger push.',
    contact:
      'Pause just before the ball gets there. What is touching the pins?',
    'force-name': 'Scientists call pushes and pulls forces.',
    recount: 'Mark each animal once as you count it, then count again.',
    'total-add': 'Add the three numbers together to find the total.',
    'rock-spin':
      'Watch the marked dot. Does it go all the way round, or come back?',
    'arrow-way': 'Follow the toy with your finger. Which way does it go?',
    'box-direction':
      'Look at the arrows on the floor. Which way is the crate rolling?',
    'rope-pull': 'A rope can only pull. Look at the rope.',
    'left-is-pull':
      'The way the crate goes does not tell you. Look at the hands: flat hands push.',
    'push-always-moves':
      'The stone is not too heavy. Two equal pushes the opposite way balance.',
    balanced: 'The pushes still go opposite ways, so they balance.',
    'wrong-side':
      'Helpers push away from where they stand. Which side pushes right?',
    'push-pull-trolley':
      'Moving something away from you is a push. Moving it towards you is a pull.',
    'wheel-turn':
      'Follow the dot on the rim. Does it go the way a clock’s hands go?',
    'hamster-speed': 'A faster runner makes the wheel turn faster.',
    'wrong-way':
      'Anticlockwise and clockwise go opposite ways. Try the other way.',
    'count-start':
      'The start space counts as zero. Count only the edges you cross.',
    'step-count': 'Count the spaces again, one edge at a time.',
    'colour-land':
      'Follow the pointer to where it stops. What colour is that space?',
    'wagon-push':
      'The keeper is on the right, so bringing the wagon towards them is a pull.',
    'drum-stop': 'To stop the drum, something must push against it.',
    'dial-way': 'From 12, going through 3 to 6 is the way a clock’s hands go.',
  },
  badges: {
    finish: 'Parade Director',
    bounceBack: 'Force Detective',
    secure: 'Wheel Guide',
  },
  collectible: 'pennant',
  recap: [
    'People and things can move in many ways.',
    'Pushes and pulls are forces. They can start or stop movement.',
    'Equal pushes in opposite directions balance. A stone that starts still stays still.',
    'We can follow a turning object clockwise or anticlockwise.',
  ],
  sceneNotes:
    'All heavy loads, rides and play equipment are tabletop models. Every force shows the person giving it and where they touch the object. No timing is needed: the learner steps through each movement.',
  controls: (level) => {
    const { mode } = level;
    if (mode === 'race')
      return controlsFor(level, {
        winner: choice('winner', 'First to the flag', {
          runner: 'The runner',
          walker: 'The walker',
          same: 'Both together',
        }),
        why: choice('why', 'How could you tell?', {
          fewer: 'Fewer beats for the same path',
          taller: 'It is taller',
          colour: 'It has a brighter colour',
        }),
      });
    if (mode === 'bowl')
      return controlsFor(level, {
        push: choice('push', 'Push', {
          small: 'Very small push',
          big: 'Big push',
        }),
        touch: choice('touch', 'What touches the pins?', {
          ball: 'The ball',
          hand: 'The child’s hand',
        }),
        name: choice('name', 'Pushes and pulls are', {
          forces: 'Forces',
          colours: 'Colours',
          sounds: 'Sounds',
        }),
      });
    if (mode === 'tally')
      return controlsFor(level, {
        walk: range('walk', 'Walking', 0, 12),
        fly: range('fly', 'Flying', 0, 12),
        jump: range('jump', 'Jumping', 0, 12),
        total: range('total', 'Altogether', 0, 30),
      });
    if (mode === 'arrows')
      return controlsFor(
        level,
        Object.fromEntries(
          items(level.goal.toys).map((key) => [
            key,
            choice(key, TOYS[key], MOVE_NAMES),
          ]),
        ),
      );
    if (mode === 'yard')
      return controlsFor(level, {
        dir: choice('dir', 'The crate moves', {
          left: 'Left',
          right: 'Right',
          up: 'Up',
          down: 'Down',
        }),
        a: choice('a', 'Worker A', { pull: 'Pulls', push: 'Pushes' }),
        b: choice('b', 'Worker B', { pull: 'Pulls', push: 'Pushes' }),
      });
    if (mode === 'stone')
      return controlsFor(level, {
        why: choice('why', 'The stone is still because', {
          balance: 'The pushes are equal and opposite',
          heavy: 'It is too heavy to move',
          glued: 'It is stuck down',
        }),
        a: choice('a', 'Helper 1 stands', {
          left: 'On the left',
          right: 'On the right',
        }),
        b: choice('b', 'Helper 2 stands', {
          left: 'On the left',
          right: 'On the right',
        }),
      });
    if (mode === 'trolley')
      return controlsFor(level, {
        action: choice('action', 'Mia', { push: 'Pushes', pull: 'Pulls' }),
        wheel: choice('wheel', 'The wheel turns', {
          clockwise: 'Clockwise',
          anticlockwise: 'Anticlockwise',
        }),
        hamster: choice('hamster', 'When the hamster runs faster, its wheel', {
          faster: 'Turns faster',
          slower: 'Turns slower',
          stops: 'Stops',
        }),
      });
    if (mode === 'spinner')
      return controlsFor(level, {
        way: choice('way', 'Direction', {
          clockwise: 'Clockwise',
          anticlockwise: 'Anticlockwise',
        }),
        steps: range('steps', 'Spaces', 0, 5),
        lands: choice('lands', 'It lands on', {
          red: 'Red',
          yellow: 'Yellow',
          blue: 'Blue',
        }),
      });
    return controlsFor(level, {
      wagon: choice('wagon', 'Start the wagon', {
        pull: 'Pull the handle',
        push: 'Push the wagon',
      }),
      drum: choice('drum', 'Stop the drum', {
        pad: 'Padded barrier facing it',
        push: 'Another push forwards',
        coast: 'Let it roll',
      }),
      dial: choice('dial', 'Turn the flag dial', {
        clockwise: 'Clockwise, two quarter-turns',
        anticlockwise: 'Anticlockwise, two quarter-turns',
      }),
    });
  },
  evaluate: (level, setup) => {
    const { mode, goal } = level;
    if (mode === 'race') {
      if (setup.winner === 'walker') return no('size-speed');
      if (setup.winner !== 'runner') return no('same-time');
      if (setup.why !== 'fewer') return no('why-speed');
      return yes;
    }
    if (mode === 'bowl') {
      if (rollDistance(String(setup.push)) < PINS_AT) return no('small-push');
      if (setup.touch !== 'ball') return no('contact');
      if (setup.name !== 'forces') return no('force-name');
      return yes;
    }
    if (mode === 'tally') {
      for (const key of ['walk', 'fly', 'jump'])
        if (setup[key] !== goal[key]) return no('recount');
      const total = Number(goal.walk) + Number(goal.fly) + Number(goal.jump);
      if (setup.total !== total) return no('total-add');
      return yes;
    }
    if (mode === 'arrows') {
      for (const key of items(goal.toys)) {
        if (setup[key] === TOY_MOVES[key]) continue;
        return no(
          TOY_MOVES[key] === 'rock' && setup[key] === 'round'
            ? 'rock-spin'
            : 'arrow-way',
        );
      }
      return yes;
    }
    if (mode === 'yard') {
      const left = goal.dir === 'left';
      if (setup.dir !== goal.dir) return no('box-direction');
      if (setup.a !== (left ? 'pull' : 'push'))
        return no(left ? 'rope-pull' : 'left-is-pull');
      if (setup.b !== (left ? 'push' : 'pull'))
        return no(left ? 'left-is-pull' : 'rope-pull');
      return yes;
    }
    if (mode === 'stone') {
      if (setup.why !== 'balance') return no('push-always-moves');
      const effort = stoneEffort(String(setup.a), String(setup.b));
      if (effort === 0) return no('balanced');
      if ((effort > 0 ? 'right' : 'left') !== goal.want)
        return no('wrong-side');
      return yes;
    }
    if (mode === 'trolley') {
      const right = goal.dir === 'right';
      if (setup.action !== (right ? 'push' : 'pull'))
        return no('push-pull-trolley');
      if (setup.wheel !== (right ? 'clockwise' : 'anticlockwise'))
        return no('wheel-turn');
      if (setup.hamster !== 'faster') return no('hamster-speed');
      return yes;
    }
    if (mode === 'spinner') {
      if (setup.way !== goal.way) return no('wrong-way');
      const steps = Number(setup.steps);
      if (steps === Number(goal.steps) + 1) return no('count-start');
      if (steps !== goal.steps) return no('step-count');
      const end = spin(Number(goal.start), steps, goal.way === 'clockwise');
      if (setup.lands !== SPINNER[end]) return no('colour-land');
      return yes;
    }
    if (setup.wagon !== 'pull') return no('wagon-push');
    if (setup.drum !== 'pad') return no('drum-stop');
    if (setup.dial !== 'clockwise') return no('dial-way');
    return yes;
  },
  describe: (level, setup) => {
    const { mode, goal } = level;
    if (mode === 'race')
      return 'Two paths of six equal tiles with a flag at the end. A tall walker and a small runner start together on the same line.';
    if (mode === 'bowl')
      return `A level lane with a ball at the start and ten pins ${PINS_AT} spaces away. With a ${setup.push === 'big' ? 'big' : 'very small'} push the ball rolls ${rollDistance(String(setup.push))} spaces.`;
    if (mode === 'tally')
      return `A meadow with ${goal.walk} walking cats, ${goal.fly} flying birds and ${goal.jump} jumping kangaroos, and a tally chart.`;
    if (mode === 'arrows')
      return `A spinning top that goes round and round, beside ${spokenList(items(goal.toys).map((key) => `a ${TOYS[key].toLowerCase()}`))}.`;
    if (mode === 'yard')
      return goal.dir === 'left'
        ? 'A crate on wheels. Worker A on the left holds a tight rope tied to it. Worker B on the right has flat hands on it.'
        : 'A crate on wheels. Worker A on the left has flat hands on it. Worker B on the right holds a tight rope tied to it.';
    if (mode === 'stone')
      return `A model stone. Helper 1 stands on the ${setup.a} and helper 2 stands on the ${setup.b}, each pushing away from where they stand.`;
    if (mode === 'trolley')
      return `Mia stands on the left of a trolley holding its handle. The trolley must go ${goal.dir}. A hamster wheel turns beside it.`;
    if (mode === 'spinner')
      return `A spinner with six spaces: red, yellow, blue, red, yellow, blue, clockwise from the top. The pointer starts on ${SPINNER[Number(goal.start)]}.`;
    return `A ribbon wagon, a rolling drum and a flag dial. Your turn from 12 to 6 goes through ${setup.dial === 'clockwise' ? '3' : '9'}.`;
  },
};
