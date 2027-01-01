import { controlsFor, firstDifference, levelsFor, pickOptions } from './level';
import { choice, no, range, yes, type GameDefinition } from './types';

export const MODEL_BALLS: Readonly<
  Record<string, { diameterMm: number; name: string; width: string }>
> = {
  grain: { diameterMm: 2.7, name: 'Seed', width: '2.7 mm' },
  bead: { diameterMm: 10, name: 'Bead', width: '1 cm' },
  giant: { diameterMm: 1090, name: 'Giant ball', width: '1.09 m' },
};
const SIZES: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(MODEL_BALLS).map(([key, ball]) => [
    key,
    ball.name + ', ' + ball.width + ' wide',
  ]),
);
export const PLANETS = [
  'mercury',
  'venus',
  'earth',
  'mars',
  'jupiter',
  'saturn',
  'uranus',
  'neptune',
] as const;
export const planetName = (id: string) =>
  id.charAt(0).toUpperCase() + id.slice(1);
const TIMES: Readonly<Record<string, string>> = {
  day: '24 hours',
  month: 'About 27.3 days',
  year: 'About 365 days',
};
export const SLOT_ORDER: Readonly<Record<string, string>> = {
  p1: 'First from the Sun',
  p2: 'Second from the Sun',
  p3: 'Third from the Sun',
  p4: 'Fourth from the Sun',
  p5: 'Fifth from the Sun',
  p6: 'Sixth from the Sun',
};

const clock = (hour: number) => {
  const h = hour % 24;
  return h === 0
    ? 'midnight'
    : h === 12
      ? '12 noon'
      : h < 12
        ? `${h} am`
        : `${h - 12} pm`;
};
/** How much of the Moon’s near side is lit, from 0 to 1. */
export const litPart = (day: number) =>
  (1 - Math.cos((day / 28) * 2 * Math.PI)) / 2;
function moonPlace(day: number): string {
  if (day === 28) return 'between the Earth and the Sun';
  if (day === 14) return 'on the opposite side of the Earth from the Sun';
  return day < 14
    ? 'on the first half of its journey'
    : 'on the second half of its journey';
}
function townPlace(hour: number): string {
  const h = hour % 24;
  if (h === 6 || h === 18) return 'on the line between light and dark';
  return h > 6 && h < 18 ? 'on the sunlit side' : 'on the dark side';
}

const spin = levelsFor('spin', 'spin');
const shadow = levelsFor('spin', 'shadow');
const moon = levelsFor('moon', 'moon');
const night = levelsFor('moon', 'night');
const model = levelsFor('system', 'model');
const gears = levelsFor('system', 'gears');
const planets = levelsFor('system', 'planets');

export const orbitStation: GameDefinition = {
  id: 'orbit-station',
  title: 'Orbit Station',
  genre: 'Space simulation',
  setting:
    'A friendly space station with a big window and a model of the Solar System.',
  role: 'Station navigator',
  guide: {
    name: 'Nova',
    description: 'a small floating robot who loves to look out of the window',
  },
  intro: [
    'Welcome aboard! I’m Nova, and this is Orbit Station.',
    'Our Solar System model has stopped, and all its labels have floated away.',
    'Turn the Earth, move the Moon and put the planets back, so that explorers can find their way.',
  ],
  mission: 'Restart the station’s model of the Earth, Sun, Moon and planets.',
  testLabel: 'Start the model',
  skills: [
    {
      id: 'spin',
      label: 'Explain day, night and shadows',
      objective:
        'Explain how Earth’s 24-hour rotation causes day, night and changing shadows.',
      mechanic: 'Turn the Earth, or move through the day, and watch the light.',
      evidence:
        'Links the Earth’s turn to the time of day and the length of a shadow.',
    },
    {
      id: 'moon',
      label: 'Explain the Moon’s phases',
      objective:
        'Explain how the Moon’s movement changes how much of its sunlit side we see.',
      mechanic:
        'Move the Moon around the Earth and look at it from the ground.',
      evidence:
        'Puts the Moon in the right place for the phase that is needed.',
    },
    {
      id: 'system',
      label: 'Model the Solar System',
      objective:
        'Describe the shapes, relative scales and movements of the Sun, Earth, Moon and planets.',
      mechanic:
        'Choose model sizes, match movements to times and place planets.',
      evidence: 'Sizes, times and planet order are right.',
    },
  ],
  levels: [
    spin(
      {
        id: 'os-tutorial',
        stage: 2,
        name: 'Good morning, town',
        story:
          'It’s midnight in the little red town. The Earth spins once every 24 hours. Let’s turn it.',
        task: 'Turn the Earth until it is 12 noon in the town, when the town faces the Sun.',
        hints: [
          'At midnight the town faces away from the Sun.',
          'How many hours are there from midnight to noon?',
          'A half turn takes 12 hours.',
        ],
        success:
          'It’s noon! The Sun didn’t move. The Earth turned the town to face it.',
        support:
          'Stand with your back to a lamp, then turn slowly on the spot. When does your face light up?',
      },
      { hour: 12, word: 'noon' },
      { turn: 0 },
      { turn: 12 },
    ),
    model(
      {
        id: 'os-guided',
        stage: 3,
        name: 'Three balls in a box',
        story:
          'All three are shaped like balls, but their sizes are very different. Let’s build a scale model.',
        task: 'Choose balls that show the relative widths of the Sun, Earth and Moon.',
        hints: [
          'The Sun is enormous. About 109 Earths would fit across it.',
          'The Moon is smaller than the Earth, about a quarter as wide.',
          'If the Earth is a 1 cm bead, the Sun must be more than 1 m wide!',
        ],
        success:
          'A good model! A giant Sun, a bead for the Earth and a seed for the Moon.',
        support:
          'The Sun looks small only because it is so far away, like a bus at the end of a long road.',
      },
      {},
      { sun: 'bead', earth: 'giant', moon: 'giant' },
      { sun: 'giant', earth: 'bead', moon: 'grain' },
    ),
    moon(
      {
        id: 'os-moon-1',
        stage: 4,
        name: 'The big bright Moon',
        story:
          'The explorers want a full Moon tonight. We use a 28-day model to make the phases easy to count. Real full Moons are about 29.5 days apart.',
        task: 'Move the Moon to the day when people on Earth see a full Moon.',
        hints: [
          'The Sun always lights half of the Moon.',
          'For a full Moon, the lit half must face the Earth.',
          'Put the Moon on the opposite side of the Earth from the Sun, about halfway round.',
        ],
        success: 'Beautiful! We can see the whole lit half from Earth.',
        support:
          'Hold a ball at arm’s length with a lamp behind you. The side you see is lit up.',
      },
      { day: 14 },
      { day: 2 },
      { day: 14 },
    ),
    shadow(
      {
        id: 'os-shadow-1',
        stage: 4,
        name: 'The shortest shadow',
        story:
          'There’s a flagpole in the town. Its shadow changes all day long as the Earth turns.',
        task: 'Set the time of day when the flagpole’s shadow is shortest.',
        hints: [
          'Shadows are long when the Sun looks low in the sky.',
          'When does the Sun look highest?',
          'The Sun looks highest in the middle of the day.',
        ],
        success: 'The shortest shadow is at noon, when the Sun looks highest.',
        support:
          'Shine a torch on a pencil from low down, then from high up. Watch the shadow.',
      },
      { time: 12, word: 'shortest' },
      { time: 7 },
      { time: 12 },
    ),
    gears(
      {
        id: 'os-gears',
        stage: 4,
        name: 'Three great gears',
        story:
          'The three gears have lost their labels. The Moon orbits Earth in about 27.3 days. Earth moves around the Sun too, so it takes a little longer for the same Moon phase to return.',
        task: 'Match each movement to the time it takes.',
        hints: [
          'One day and night is one spin of the Earth.',
          'The Moon’s phases repeat about once a month.',
          'We have a birthday once every orbit of the Sun.',
        ],
        success: 'Click, click, click! A day, about a month and a year.',
        support:
          'Think of what each one gives us: bedtime, a full Moon or a birthday.',
      },
      {},
      { spins: 'year', moonOrbit: 'day', earthOrbit: 'month' },
      { spins: 'day', moonOrbit: 'month', earthOrbit: 'year' },
    ),
    spin(
      {
        id: 'os-spin-2',
        stage: 5,
        name: 'Sunset in town',
        story:
          'It’s midnight in the town again. The explorers would love to watch the sun set.',
        task: 'Turn the Earth until it is 6 pm in the town, when it moves from light into dark.',
        hints: [
          'At sunset, the town is on the line between day and night.',
          'There are two places on that line. One is sunrise and one is sunset.',
          'Count the hours from midnight to 6 pm.',
        ],
        success: 'What a view! The Earth turned the town out of the sunlight.',
        support:
          'Turn on the spot by a lamp. The light first reaches one cheek, and it leaves from the other.',
      },
      { hour: 18, word: 'sunset' },
      { turn: 3 },
      { turn: 18 },
    ),
    planets(
      {
        id: 'os-planets',
        stage: 6,
        name: 'Put the planets back',
        story:
          'Four planets have come loose! The inner ones are small and rocky. Then come the giants.',
        task: 'Put these four planets back in order from the Sun: Earth, Jupiter, Mars and Venus.',
        hints: [
          'Mercury is still in first place. Who is next to it?',
          'We live on the third planet.',
          'Mars is rocky and comes before giant Jupiter.',
        ],
        success: 'Perfect order: Venus, Earth, Mars, Jupiter.',
        support:
          'Start from home. Which planet is just closer to the Sun than ours? Which is just further away?',
      },
      { options: 'earth,jupiter,mars,venus' },
      { p2: 'jupiter', p3: 'venus', p4: 'earth', p5: 'mars' },
      { p2: 'venus', p3: 'earth', p4: 'mars', p5: 'jupiter' },
    ),
    night(
      {
        id: 'os-final',
        stage: 7,
        name: 'The midnight picnic',
        story:
          'Our last job is a moonlit picnic. It’s noon in the town now. Use our 28-day Moon model to plan the picnic.',
        task: 'Turn the Earth until it is midnight in the town, and move the Moon so it is full.',
        hints: [
          'Work on one thing at a time.',
          'From noon to midnight is half a turn.',
          'A full Moon is on the opposite side of the Earth from the Sun.',
        ],
        success:
          'A full Moon at midnight! The model works, and the explorers can see the way.',
        support:
          'At midnight the town faces away from the Sun. Where must the Moon be so the town can see it?',
      },
      { from: 12, hour: 24, day: 14 },
      { turn: 3, day: 1 },
      { turn: 12, day: 14 },
    ),
  ],
  reviews: [
    shadow(
      {
        id: 'os-spin-review',
        stage: 4,
        name: 'The longest shadow',
        story:
          'Let’s look at the flagpole again. On this summer day, the Sun rises at 5 am.',
        task: 'Set the time, between 6 am and 6 pm, when it is evening and the shadow is longest.',
        hints: [
          'A low Sun makes a long shadow.',
          'The Sun looks low near sunrise and near sunset.',
          'Evening is at the end of the day, so go as late as you can.',
        ],
        success: 'A very long shadow! The Sun looks low in the evening.',
        support:
          'Think of your shadow on the way home on a summer evening. It has very long legs.',
      },
      { time: 18, word: 'longest in the evening' },
      { time: 12 },
      { time: 18 },
    ),
    moon(
      {
        id: 'os-moon-review',
        stage: 4,
        name: 'Half a Moon',
        story:
          'Let’s use our 28-day model to find a half-lit Moon that’s still growing towards full.',
        task: 'Move the Moon to the day when half of the side we see is lit, on its way to a full Moon.',
        hints: [
          'It is between a new Moon and a full Moon.',
          'The Moon will be to one side of the Earth, not in line with the Sun.',
          'A quarter of 28 days is 7 days.',
        ],
        success: 'Half lit and growing. That’s one quarter of the way round.',
        support:
          'Cut the circle into four equal parts. Go one part along from the new Moon.',
      },
      { day: 7 },
      { day: 20 },
      { day: 7 },
    ),
    gears(
      {
        id: 'os-system-review',
        stage: 4,
        name: 'Check the gears',
        story: 'I’ve oiled the gears. Can you label them once more?',
        task: 'Match each movement to the time it takes.',
        hints: [
          'Spinning gives us day and night.',
          'The Moon travels round the Earth.',
          'The longest journey takes the longest time.',
        ],
        success:
          'All labelled! A day is 24 hours. The Moon orbits Earth in about 27.3 days and Earth orbits the Sun in about 365 days.',
        support:
          'Put the three times in order, from shortest to longest. Then do the same with the journeys.',
      },
      {},
      { spins: 'month', moonOrbit: 'year', earthOrbit: 'day' },
      { spins: 'day', moonOrbit: 'month', earthOrbit: 'year' },
    ),
  ],
  bonus: planets(
    {
      id: 'os-bonus',
      stage: 8,
      name: 'The long line-up',
      story:
        'A bonus trip across the Solar System! Five planets are waiting for their places.',
      task: 'Place Mercury, Venus, Mars, Jupiter and Saturn. The Earth is already in place.',
      hints: [
        'Two planets are closer to the Sun than we are.',
        'Mercury is the closest of all.',
        'After Mars come the two gas giants. The one with the famous rings is second.',
      ],
      success: 'Amazing! You could guide a spaceship from Mercury to Saturn.',
      support:
        'Split them into two teams, rocky planets and giants. The rocky ones are nearer the Sun.',
    },
    { options: 'jupiter,mercury,saturn,venus,mars', fixed: 'earth' },
    { p1: 'venus', p2: 'jupiter', p4: 'saturn', p5: 'mars', p6: 'mercury' },
    { p1: 'mercury', p2: 'venus', p4: 'mars', p5: 'jupiter', p6: 'saturn' },
  ),
  misconceptions: {
    'still-dark':
      'The town is on the dark side, so it is night there. Keep turning it towards the Sun.',
    'wrong-hour':
      'Check the time in town. Count the hours from the start to the time you need.',
    'too-light':
      'The town is still in sunlight, so it is daytime there. Which way should it face at that time?',
    'other-side':
      'You found the line between day and night, but this side is sunrise. The town is turning into the light here.',
    shadow:
      'The shadow is not right for this task. A high Sun makes a short shadow, and a low Sun makes a long one.',
    'too-little-lit':
      'We can see too little of the lit half from there. The Moon has not lost any pieces. We just see it from a different angle.',
    'too-much-lit':
      'We can see too much of the lit half from there. Move the Moon a little and look again.',
    shrinking:
      'The right amount is lit, but this Moon is shrinking, not growing. Try the other half of its journey.',
    'sun-size':
      'The Sun needs the largest ball. It only looks small because it is so far away.',
    'moon-size':
      'Compare the Earth and the Moon again. The Moon is about a quarter as wide as the Earth.',
    'spin-time':
      'One spin of the Earth gives us one day and one night. How long is that?',
    'orbit-time':
      'Two journeys are mixed up. The Earth’s trip round the Sun is much longer than the Moon’s trip round the Earth.',
    'planet-order':
      'One planet is out of place. The rocky planets are closest to the Sun, then come the giants.',
    'same-planet':
      'The same planet is in two places. Each planet needs its own orbit.',
  },
  badges: {
    finish: 'Station Navigator',
    bounceBack: 'Re-entry Ribbon',
    secure: 'Solar System Expert',
  },
  collectible: 'star sticker',
  recap: [
    'The Earth spins once every 24 hours. That gives us day and night, and shadows that change.',
    'The Sun lights half of the Moon. We see different amounts of that half as the Moon goes round the Earth.',
    'The Sun is far larger than the Earth, and the Earth is larger than the Moon. All three are shaped like balls.',
  ],
  sceneNotes:
    'The Sun shines from the right. The Earth is seen from above the North Pole and turns anticlockwise, with the town as a red dot. The Moon panel shows the view from the northern half of the Earth. Distances and most sizes are not to scale.',
  controls: (level) => {
    const places = pickOptions(
      Object.fromEntries(PLANETS.map((id) => [id, planetName(id)])),
      String(level.goal.options ?? '')
        .split(',')
        .filter(Boolean),
    );
    return controlsFor(level, {
      turn: range('turn', 'Turn the Earth by', 0, 21, 3, ' hours'),
      day: range('day', 'Day of the 28-day phase model', 1, 28),
      time: range('time', 'Hour of the day', 6, 18),
      sun: choice('sun', 'The Sun', SIZES),
      earth: choice('earth', 'The Earth', SIZES),
      moon: choice('moon', 'The Moon', SIZES),
      spins: choice('spins', 'The Earth spins once', TIMES),
      moonOrbit: choice('moonOrbit', 'The Moon goes round the Earth', TIMES),
      earthOrbit: choice('earthOrbit', 'The Earth goes round the Sun', TIMES),
      ...Object.fromEntries(
        Object.entries(SLOT_ORDER).map(([key, name]) => [
          key,
          choice(key, name, places),
        ]),
      ),
    });
  },
  evaluate: (level, setup) => {
    const { goal } = level;
    const spinCheck = () => {
      const hour = (Number(goal.from ?? 0) + Number(setup.turn)) % 24;
      const want = Number(goal.hour) % 24;
      if (hour === want) return yes;
      if (want === 0)
        return no(hour > 6 && hour < 18 ? 'too-light' : 'wrong-hour');
      if (want === 18 && hour === 6) return no('other-side');
      return no(hour < 6 || hour > 18 ? 'still-dark' : 'wrong-hour');
    };
    const moonCheck = () => {
      const day = Number(setup.day);
      const want = Number(goal.day);
      if (day === want) return yes;
      if (want !== 14 && day === 28 - want) return no('shrinking');
      return no(
        litPart(day) < litPart(want) ? 'too-little-lit' : 'too-much-lit',
      );
    };
    switch (level.mode) {
      case 'spin':
        return spinCheck();
      case 'moon':
        return moonCheck();
      case 'night': {
        const turned = spinCheck();
        return turned.ok ? moonCheck() : turned;
      }
      case 'shadow':
        return setup.time === goal.time ? yes : no('shadow');
      case 'model':
        return firstDifference(setup, level.solution, {
          sun: 'sun-size',
          earth: 'moon-size',
          moon: 'moon-size',
        });
      case 'gears':
        return firstDifference(setup, level.solution, {
          spins: 'spin-time',
          moonOrbit: 'orbit-time',
          earthOrbit: 'orbit-time',
        });
      default: {
        const used = Object.values(setup);
        if (new Set(used).size < used.length) return no('same-planet');
        return firstDifference(setup, level.solution, 'planet-order');
      }
    }
  },
  describe: (level, setup) => {
    const hour = Number(level.goal.from ?? 0) + Number(setup.turn ?? 0);
    const day = Number(setup.day ?? 0);
    switch (level.mode) {
      case 'spin':
        return `The Sun is on the right. The Earth has turned for ${setup.turn} hours since midnight. The town is ${townPlace(hour)}.`;
      case 'moon':
        return `The Sun is on the right. In this model it is day ${day} of 28, and the Moon is ${moonPlace(day)}.`;
      case 'night':
        return `The Earth has turned for ${setup.turn} hours since noon. The town is ${townPlace(hour)}. On model day ${day} of 28 the Moon is ${moonPlace(day)}.`;
      case 'shadow': {
        const time = Number(setup.time);
        const gap = Math.abs(time - 12);
        return `It is ${clock(time)}. The Sun looks ${gap === 0 ? 'as high as it gets' : gap < 3 ? 'high' : gap < 5 ? 'quite low' : 'very low'} in the sky.`;
      }
      case 'model':
        return `Your model. Sun: ${SIZES[setup.sun].toLowerCase()}. Earth: ${SIZES[setup.earth].toLowerCase()}. Moon: ${SIZES[setup.moon].toLowerCase()}.`;
      case 'gears':
        return `Three gears. Your labels: Earth’s spin, ${TIMES[setup.spins].toLowerCase()}; Moon’s orbit, ${TIMES[setup.moonOrbit].toLowerCase()}; Earth’s orbit, ${TIMES[setup.earthOrbit].toLowerCase()}.`;
      default:
        return `Your order from the Sun: ${Object.keys(SLOT_ORDER)
          .map((slot) =>
            slot in setup
              ? String(setup[slot])
              : slot === 'p3' && level.goal.fixed
                ? 'earth'
                : slot === 'p1'
                  ? 'mercury'
                  : '',
          )
          .filter(Boolean)
          .map(planetName)
          .join(', ')}.`;
    }
  },
};
