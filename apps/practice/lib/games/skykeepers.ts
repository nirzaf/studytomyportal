import { mid } from './words';
import { controlsFor, items, levelsFor, pickOptions } from './level';
import {
  choice,
  no,
  range,
  yes,
  type GameDefinition,
  type Setup,
  type Verdict,
} from './types';

/** Grade 5 Science, Unit 5: Earth and space. */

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
export const PLANET_NAMES: Readonly<Record<string, string>> = {
  mercury: 'Mercury',
  venus: 'Venus',
  earth: 'Earth',
  mars: 'Mars',
  jupiter: 'Jupiter',
  saturn: 'Saturn',
  uranus: 'Uranus',
  neptune: 'Neptune',
};
export const PLANET_COLOURS: Readonly<Record<string, string>> = {
  mercury: '#9a9a9a',
  venus: '#d9b77a',
  earth: '#3a7bd5',
  mars: '#c1440e',
  jupiter: '#d8a36b',
  saturn: '#e3c98b',
  uranus: '#8fd3d6',
  neptune: '#3f5fbf',
};
const BODIES: Readonly<Record<string, string>> = {
  sun: 'The Sun',
  earth: 'Earth',
  moon: 'The Moon',
};
const HOSTS: Readonly<Record<string, string>> = {
  earth: 'Earth',
  mars: 'Mars',
  jupiter: 'Jupiter',
};
const DURATIONS: Readonly<Record<string, string>> = {
  day: 'About 24 hours',
  month: 'About 27 to 28 days',
  year: 'About 365 days',
};

/** Post height in centimetres for the shadow workshop. */
export const POST_CM = 20;
/** Shadow length of an upright post, for light at this angle above the ground. */
export const shadowCm = (heightCm: number, angleDeg: number) =>
  Math.round((heightCm / Math.tan((angleDeg * Math.PI) / 180)) * 10) / 10;

/** True when a place on Earth faces the Sun, after turning Earth this far. */
export const isDay = (turnDeg: number) =>
  Math.cos((turnDeg * Math.PI) / 180) > 0.01;
/** Well inside the day or night side, not on the edge where the Sun rises or sets. */
const facing = (turnDeg: number) => Math.cos((turnDeg * Math.PI) / 180);
export const isFullDay = (turnDeg: number) => facing(turnDeg) > 0.5;
export const isFullNight = (turnDeg: number) => facing(turnDeg) < -0.5;
export const lightAtPin = (degrees: number) =>
  isFullDay(degrees)
    ? 'daytime'
    : isFullNight(degrees)
      ? 'night'
      : 'the boundary between day and night';

const roles = levelsFor('solar-system', 'roles');
const gates = levelsFor('solar-system', 'gates');
const moons = levelsFor('solar-system', 'moons');
const broadcast = levelsFor('solar-system', 'broadcast');
const clocks = levelsFor('motion', 'clocks');
const daynight = levelsFor('motion', 'daynight');
const shadow = levelsFor('shadows', 'shadow');
const sundial = levelsFor('shadows', 'sundial');
const models = levelsFor('solar-system', 'models');

/** The planets a gates level asks for, by their place from the Sun. */
export const gatesOf = (goal: Setup) =>
  items(goal.gaps).map((n) => PLANETS[Number(n) - 1]);

function judgeShadow(goal: Setup, setup: Setup): Verdict {
  if (Number(setup.height) !== POST_CM) return no('unfair-test');
  const length = shadowCm(POST_CM, Number(setup.angle));
  const target = Number(goal.target);
  if (Math.abs(length - target) <= 2) return yes;
  return no(length < target ? 'shadow-height' : 'shadow-too-long');
}

export const skykeepers: GameDefinition = {
  id: 'skykeepers',
  title: 'Skykeepers: Restore the Solar Observatory',
  genre: 'Space observatory adventure and model-building',
  setting:
    'A hilltop observatory whose sky broadcast has gone wrong: the models of the Sun, Earth and Moon are muddled.',
  role: 'Skykeeper',
  guide: {
    name: 'Mira',
    description: 'an astronomer, helped by Orbit, a small observatory robot',
  },
  intro: [
    'Welcome to the observatory! I’m Mira. Our sky broadcast has been telling people the wrong things.',
    'It says the Moon makes its own light, and that the planets are in a jumble.',
    'Let’s repair every model with evidence. Distances and sizes here are not to scale.',
  ],
  mission:
    'Repair the observatory’s models of the Solar System, day and night, and shadows.',
  testLabel: 'Test the model',
  skills: [
    {
      id: 'solar-system',
      label: 'Sun, planets and moons',
      objective:
        'Describe the Sun as a star, order the eight planets, link moons to their planets and explain why models changed.',
      mechanic:
        'Assign roles, restore orbit gates and attach moons to their host planets.',
      evidence:
        'Names the Sun as the light source and puts planets and moons in the right places.',
    },
    {
      id: 'motion',
      label: 'Spin and orbit',
      objective:
        'Explain that Earth spins once in about 24 hours, causing day and night, and orbits the Sun in about 365 days.',
      mechanic: 'Match motions to times and turn Earth under fixed sunlight.',
      evidence:
        'Turns a home marker from day to night and names Earth’s spin as the cause.',
    },
    {
      id: 'shadows',
      label: 'Shadows and sundials',
      objective:
        'Explain that opaque objects make shadows, and that a lower light source makes a longer shadow.',
      mechanic:
        'Tilt a lamp over a 20 cm post, then mark a sundial’s shadows through a day.',
      evidence:
        'Keeps the post fixed, changes only the angle and predicts shadow direction.',
    },
  ],
  levels: [
    roles(
      {
        id: 'sk-roles',
        stage: 2,
        name: 'The Silent Sun',
        story:
          'The broadcast says the Moon makes its own light. Something is wrong. Let’s reconnect the Sun, Earth and Moon.',
        task: 'Choose which object is the star, where the Moon’s light comes from, and what the Moon travels around.',
        hints: [
          'Only one of these objects gives out its own light.',
          'Switch the Sun off in your mind. Would the Moon still shine?',
          'The Sun is the star. The Moon reflects sunlight and orbits Earth.',
        ],
        success:
          'Light path restored! The Sun is a star. The Moon reflects sunlight and orbits Earth.',
        support:
          'A mirror looks bright in a sunny room, but it does not make light. Which object is like the mirror?',
      },
      { scene: 'dome' },
      { star: 'moon', light: 'own', orbits: 'sun' },
      { star: 'sun', light: 'reflects', orbits: 'earth' },
    ),
    gates(
      {
        id: 'sk-gates',
        stage: 3,
        name: 'Eight Orbit Gates',
        story:
          'Two orbit gates are empty: the fourth and fifth from the Sun. Planets nearest the Sun come first.',
        task: 'Choose the planets for gates 4 and 5, then say which group Jupiter belongs to.',
        hints: [
          'The four inner planets are small and rocky.',
          'Mercury, Venus, Earth, then the red planet.',
          'Gate 4 is Mars and gate 5 is Jupiter, an outer giant.',
        ],
        success:
          'Mercury, Venus, Earth, Mars, then Jupiter, Saturn, Uranus and Neptune. You sorted the rocky inner planets from the outer giants.',
        support:
          'Say the order out loud from Mercury. Which name comes after Earth?',
      },
      { gaps: '4,5', ask: 'jupiter' },
      { g1: 'jupiter', g2: 'mars', group: 'inner' },
      { g1: 'mars', g2: 'jupiter', group: 'outer' },
    ),
    clocks(
      {
        id: 'sk-clocks',
        stage: 4,
        name: 'The Two Cosmic Clocks',
        story:
          'Two clocks have lost their labels. One shows Earth spinning on its axis. The other shows Earth travelling around the Sun.',
        task: 'Give each movement the time it takes.',
        hints: [
          'One spin makes one day and one night.',
          'One trip around the Sun makes a year.',
          'Spin: 24 hours. Earth’s orbit: about 365 days. The Moon’s orbit: about 27 to 28 days.',
        ],
        success:
          'One rotation takes about 24 hours. One orbit of the Sun takes about 365 days. The Moon orbits Earth in about 27 to 28 days.',
        support:
          'Turn round on the spot once, then walk a big circle round a chair. Which takes longer?',
      },
      { clock: 'three' },
      { spin: 'year', orbit: 'day', moon: 'day' },
      { spin: 'day', orbit: 'year', moon: 'month' },
    ),
    moons(
      {
        id: 'sk-moons',
        stage: 4,
        name: 'Moon Patrol',
        story:
          'Earth is not the only planet with moons. Mars has Phobos and Deimos. Jupiter has Io, Europa, Ganymede and Callisto, and many more.',
        task: 'Send Phobos and Ganymede to their host planets, then pick the largest of Jupiter’s four big moons.',
        hints: [
          'Phobos belongs to the red planet.',
          'Ganymede is one of the four big moons of the largest planet.',
          'Phobos orbits Mars. Ganymede orbits Jupiter and is the largest of the four.',
        ],
        success:
          'Ganymede is the largest of these four moons. It orbits Jupiter, just as the Moon orbits Earth.',
        support:
          'Each moon stays beside its own planet. Which planet is each one named with?',
      },
      { set: 'four' },
      { phobos: 'earth', ganymede: 'earth', largest: 'io' },
      { phobos: 'mars', ganymede: 'jupiter', largest: 'ganymede' },
    ),
    daynight(
      {
        id: 'sk-daynight',
        stage: 4,
        name: 'Light Up Half the World',
        story:
          'Sunlight shines from the left. The home pin is facing the Sun, so it is daytime there.',
        task: 'Turn Earth until the home pin has night, then choose what causes night.',
        hints: [
          'The Sun stays still in this model. Earth turns.',
          'Half a turn moves the pin to the side facing away from the Sun.',
          'Turn Earth 180°. Night happens because Earth spins.',
        ],
        success:
          'The pin is on the night side. Earth spins on its axis, so different places face the Sun at different times.',
        support:
          'Shine a torch at a ball with a sticker on it. Turn the ball slowly. When is the sticker in the dark?',
      },
      { want: 'night' },
      { turn: 0, cause: 'sun-off' },
      { turn: 180, cause: 'spin' },
    ),
    shadow(
      {
        id: 'sk-shadow',
        stage: 5,
        name: 'The Shadow Workshop',
        story:
          'This 20 cm post makes a shadow when the lamp shines on it. Can we change the shadow without changing the post?',
        task: 'Set the lamp angle so the shadow is about 35 cm long. Keep the test fair.',
        hints: [
          'Keep the post at 20 cm. Change only the lamp.',
          'A lower lamp makes a longer shadow.',
          'Keep the post at 20 cm and set the lamp to 30° above the ground.',
        ],
        success:
          'At 30° the shadow is 34.6 cm. When the same lamp is lower, the post makes a longer shadow.',
        support:
          'Think of your own shadow early in the morning and at midday. When is it longest?',
      },
      { target: 34.6 },
      { angle: 60, height: '30' },
      { angle: 30, height: '20' },
    ),
    sundial(
      {
        id: 'sk-sundial',
        stage: 6,
        name: 'Build a Sundial',
        story:
          'Our paper-plate sundial is north of the tropics. On this model day the morning Sun is low in the east. It reaches its highest point in the south at solar noon.',
        task: 'Mark where the stick’s shadow points in the morning and at midday, and say whether the sundial works at night.',
        hints: [
          'A shadow points away from the light.',
          'At midday the Sun is high in the south, so the shadow is short.',
          'Morning: west. Midday: short, pointing north. Night: no shadow, so it cannot tell the time.',
        ],
        success:
          'You used a shadow pattern to track the time. A real sundial must be lined up and checked carefully.',
        support:
          'Stand with a torch in front of you. Which way does your shadow fall?',
      },
      { place: 'north' },
      { morning: 'east', midday: 'south', night: 'works' },
      { morning: 'west', midday: 'north', night: 'none' },
    ),
    broadcast(
      {
        id: 'sk-final',
        stage: 7,
        name: 'Restore the Sky Broadcast',
        story:
          'One final transmission. The display has the Sun going around the Moon, a home pin in sunlight labelled night, and a headline saying Jupiter always has 79 moons.',
        task: 'Fix what the Moon orbits, turn the home pin to night, and decide what the number 79 is.',
        hints: [
          'The Moon travels around Earth as Earth travels around the Sun.',
          'Night comes when the home pin faces away from the Sun.',
          'The Moon orbits Earth. Turn Earth 180°. The 79 is an old count from a book; scientists keep finding more moons.',
        ],
        success:
          'Broadcast restored! The Moon orbits Earth, Earth’s spin gives day and night, and moon counts change as scientists discover more.',
        support:
          'Fix one thing at a time, starting with what travels around what.',
      },
      { want: 'night' },
      { moon: 'sun', turn: 0, count: 'fixed' },
      { moon: 'earth', turn: 180, count: 'dated' },
    ),
  ],
  reviews: [
    gates(
      {
        id: 'sk-solar-system-review',
        stage: 4,
        name: 'The Outer Gates',
        story:
          'Now two of the outer gates are empty: the sixth and the seventh.',
        task: 'Choose the planets for gates 6 and 7, then say which group Saturn belongs to.',
        hints: [
          'Jupiter is fifth. The ringed giant comes next.',
          'Uranus and Neptune are the last two.',
          'Gate 6 is Saturn and gate 7 is Uranus. Saturn is an outer giant.',
        ],
        success:
          'Saturn and Uranus are back. The outer planets are much bigger than the inner ones.',
        support:
          'Count outwards: Mercury 1, Venus 2, Earth 3, Mars 4, Jupiter 5…',
      },
      { gaps: '6,7', ask: 'saturn' },
      { g1: 'uranus', g2: 'saturn', group: 'inner' },
      { g1: 'saturn', g2: 'uranus', group: 'outer' },
    ),
    daynight(
      {
        id: 'sk-motion-review',
        stage: 4,
        name: 'Sunrise for the Pin',
        story:
          'This time the home pin starts on the night side, facing away from the Sun.',
        task: 'Turn Earth until the home pin has daytime again, and choose what causes it.',
        hints: [
          'Keep turning Earth in the same direction.',
          'A whole turn brings the pin back to where it started.',
          'Turn Earth another 180°, so the pin faces the Sun again. Day comes because Earth spins.',
        ],
        success:
          'The pin is back in daylight. In this model one spin brings a day and a night.',
        support: 'Count the half turns: night, then day, then night again.',
      },
      { want: 'day', start: 180 },
      { turn: 0, cause: 'moon' },
      { turn: 180, cause: 'spin' },
    ),
    shadow(
      {
        id: 'sk-shadows-review',
        stage: 4,
        name: 'Midday Shadow',
        story:
          'Now we need a short midday shadow: only about 11.5 cm long, from the same 20 cm post.',
        task: 'Set the lamp angle so the shadow is about 11.5 cm long, keeping the test fair.',
        hints: [
          'A shorter shadow needs a higher lamp.',
          'Keep the post at 20 cm.',
          'Raise the lamp to 60° above the ground.',
        ],
        success:
          'At 60° the shadow is 11.5 cm. A higher light source makes a shorter shadow.',
        support: 'Is the midday Sun high or low in the sky?',
      },
      { target: 11.5 },
      { angle: 30, height: '10' },
      { angle: 60, height: '20' },
    ),
  ],
  bonus: models(
    {
      id: 'sk-bonus',
      stage: 8,
      name: 'The Astronomers’ Archive',
      story:
        'Long ago, Ptolemy described a model with Earth at the centre. Later, Galileo used an improved telescope and saw four small moons moving around Jupiter.',
      task: 'Choose the centre of each model, and the observation that showed not everything orbits Earth.',
      hints: [
        'The older model put our own planet in the middle.',
        'Galileo’s moons stayed beside Jupiter, night after night.',
        'Old model: Earth. Modern model: the Sun. Evidence: moons orbiting Jupiter.',
      ],
      success:
        'Models change when better observations show where objects travel. Not everything orbits Earth.',
      support:
        'If four moons circle Jupiter, can it be true that everything circles Earth?',
    },
    { archive: 'two' },
    { old: 'sun', modern: 'earth', evidence: 'round' },
    { old: 'earth', modern: 'sun', evidence: 'jupiter' },
  ),
  misconceptions: {
    'earth-star':
      'Earth is lit from outside. It does not make the sunlight. Which object gives out its own light?',
    'moon-star':
      'A star makes its own light. Switch the Sun off in your mind: the Moon would go dark.',
    'moon-glows':
      'The Moon does not make its own light. It looks bright because it reflects sunlight.',
    'moon-orbits-sun':
      'The Moon travels around Earth, while Earth travels around the Sun.',
    order:
      'Check the gates from the Sun outwards: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune.',
    'inner-outer':
      'The four inner planets are small and rocky. The four outer planets are giants made mostly of gas and ice.',
    'spin-orbit':
      'One spin on Earth’s own axis takes about a day. The long trip around the Sun takes about a year.',
    'moon-month':
      'The Moon takes about 27 to 28 days to orbit Earth: about a month, not a day or a year.',
    'all-orbit-earth':
      'Not every moon orbits Earth. Watch which planet each moon stays beside.',
    'wrong-host':
      'That moon belongs to a different planet. Phobos goes with Mars and Ganymede with Jupiter.',
    'largest-moon':
      'Compare the four big moons of Jupiter. Ganymede is the largest of them.',
    'static-moons':
      'The 79 was printed at one time. Scientists keep discovering more small moons, so counts can change.',
    'still-day':
      'The home pin is not on the night side yet: it still gets sunlight, or is right on the edge at sunset. Keep turning Earth until it faces away from the Sun.',
    'still-night':
      'The home pin is not in full daylight yet. Keep turning Earth until it faces the Sun.',
    'sun-off':
      'The Sun is still shining at night. Your place is just facing away from it.',
    'moon-blocks':
      'No eclipse is needed for night. Earth spins, and the home pin turns away from the Sun.',
    'shadow-height':
      'That shadow is too short. Keep the post the same and make the lamp lower: a lower light makes a longer shadow.',
    'shadow-too-long':
      'That shadow is too long. Raise the lamp: a higher light makes a shorter shadow.',
    'unfair-test':
      'That changes two things. Keep the post at 20 cm for a fair comparison.',
    'shadow-towards-sun':
      'A shadow forms on the side away from the light. In the morning the Sun is in the east.',
    'midday-shadow':
      'At midday the Sun is high in the southern sky here, so the shadow is short and points north.',
    'sundial-night':
      'Without sunlight the stick casts no solar shadow. The sundial cannot tell the time at night.',
    geocentric:
      'The older model put Earth at the centre. The modern model of the Solar System has the Sun at the centre.',
    'weak-evidence':
      'That is true, but it does not show what orbits what. Which observation showed moons travelling around another planet?',
  },
  badges: {
    finish: 'Skykeeper',
    bounceBack: 'Steady Stargazer',
    secure: 'Independent Investigator',
  },
  collectible: 'star chart',
  recap: [
    'The Sun is a star. Earth is a planet, and the Moon reflects sunlight as it orbits Earth.',
    'Eight planets orbit the Sun: four small rocky inner planets and four outer giants.',
    'Earth spins once in about 24 hours, giving day and night, and orbits the Sun in about 365 days.',
    'A lower light source makes a longer shadow, and a sundial uses the changing shadow to tell the time.',
  ],
  sceneNotes:
    'All space models are schematic and not to scale. The shadow workshop uses a 20 cm post and the rule shadow = height ÷ tan(angle), rounded to one decimal place. The 79 moons of Jupiter are shown as a dated workbook count, not a current total.',
  controls: (level) => {
    const { mode, goal } = level;
    if (mode === 'roles')
      return controlsFor(level, {
        star: choice('star', 'Which object is a star?', BODIES),
        light: choice('light', 'The Moon’s light', {
          reflects: 'It reflects sunlight',
          own: 'It makes its own light',
        }),
        orbits: choice('orbits', 'The Moon orbits', {
          earth: 'Earth',
          sun: 'The Sun directly',
          mars: 'Mars',
        }),
      });
    if (mode === 'gates') {
      const [a, b] = items(goal.gaps);
      const options = pickOptions(PLANET_NAMES, [
        'earth',
        'mars',
        'jupiter',
        'saturn',
        'uranus',
      ]);
      return controlsFor(level, {
        g1: choice('g1', `Gate ${a}`, options),
        g2: choice('g2', `Gate ${b}`, options),
        group: choice('group', `${PLANET_NAMES[String(goal.ask)]} is`, {
          inner: 'A small rocky inner planet',
          outer: 'An outer giant planet',
        }),
      });
    }
    if (mode === 'clocks')
      return controlsFor(level, {
        spin: choice('spin', 'One spin of Earth', DURATIONS),
        orbit: choice('orbit', 'One orbit of Earth around the Sun', DURATIONS),
        moon: choice('moon', 'One orbit of the Moon around Earth', DURATIONS),
      });
    if (mode === 'moons')
      return controlsFor(level, {
        phobos: choice('phobos', 'Phobos orbits', HOSTS),
        ganymede: choice('ganymede', 'Ganymede orbits', HOSTS),
        largest: choice('largest', 'Largest of Jupiter’s four big moons', {
          io: 'Io',
          europa: 'Europa',
          ganymede: 'Ganymede',
          callisto: 'Callisto',
        }),
      });
    const turn = range('turn', 'Turn Earth', 0, 315, 45, '°');
    if (mode === 'daynight')
      return controlsFor(level, {
        turn,
        cause: choice('cause', 'What causes night?', {
          spin: 'Earth spins on its axis',
          'sun-off': 'The Sun switches off',
          moon: 'The Moon blocks the Sun',
        }),
      });
    if (mode === 'shadow')
      return controlsFor(level, {
        angle: range('angle', 'Lamp angle above the ground', 15, 85, 5, '°'),
        height: choice('height', 'Post height', {
          '10': '10 cm',
          '20': '20 cm',
          '30': '30 cm',
        }),
      });
    if (mode === 'sundial')
      return controlsFor(level, {
        morning: choice('morning', 'Morning shadow points', {
          west: 'West',
          east: 'East',
          north: 'North',
        }),
        midday: choice('midday', 'Midday shadow', {
          north: 'Short, pointing north',
          south: 'Short, pointing south',
          long: 'Very long, pointing west',
        }),
        night: choice('night', 'At midnight the sundial', {
          none: 'Has no sunlight, so it cannot tell the time',
          works: 'Still tells the time',
        }),
      });
    if (mode === 'broadcast')
      return controlsFor(level, {
        moon: choice('moon', 'The Moon orbits', {
          earth: 'Earth',
          sun: 'The Sun directly',
        }),
        turn,
        count: choice('count', 'The number 79 is', {
          dated: 'An old count printed in a book',
          fixed: 'Jupiter’s moons for ever',
        }),
      });
    return controlsFor(level, {
      old: choice('old', 'Centre of Ptolemy’s model', BODIES),
      modern: choice('modern', 'Centre of the modern model', BODIES),
      evidence: choice('evidence', 'Galileo’s evidence', {
        jupiter: 'Moons moving around Jupiter',
        round: 'Earth is round',
        hot: 'The Sun is hot',
      }),
    });
  },
  evaluate: (level, setup) => {
    const { mode, goal } = level;
    if (mode === 'roles') {
      if (setup.star === 'earth') return no('earth-star');
      if (setup.star === 'moon') return no('moon-star');
      if (setup.light !== 'reflects') return no('moon-glows');
      if (setup.orbits !== 'earth') return no('moon-orbits-sun');
      return yes;
    }
    if (mode === 'gates') {
      const [a, b] = gatesOf(goal);
      if (setup.g1 !== a || setup.g2 !== b) return no('order');
      const outer =
        PLANETS.indexOf(String(goal.ask) as (typeof PLANETS)[number]) >= 4;
      if ((setup.group === 'outer') !== outer) return no('inner-outer');
      return yes;
    }
    if (mode === 'clocks') {
      if (setup.spin !== 'day' || setup.orbit !== 'year')
        return no('spin-orbit');
      if (setup.moon !== 'month') return no('moon-month');
      return yes;
    }
    if (mode === 'moons') {
      if (setup.phobos === 'earth' || setup.ganymede === 'earth')
        return no('all-orbit-earth');
      if (setup.phobos !== 'mars' || setup.ganymede !== 'jupiter')
        return no('wrong-host');
      if (setup.largest !== 'ganymede') return no('largest-moon');
      return yes;
    }
    if (mode === 'daynight') {
      const angle = Number(goal.start ?? 0) + Number(setup.turn);
      if (goal.want === 'night' && !isFullNight(angle)) return no('still-day');
      if (goal.want === 'day' && !isFullDay(angle)) return no('still-night');
      if (setup.cause === 'sun-off') return no('sun-off');
      if (setup.cause === 'moon') return no('moon-blocks');
      return yes;
    }
    if (mode === 'shadow') return judgeShadow(goal, setup);
    if (mode === 'sundial') {
      if (setup.morning !== 'west') return no('shadow-towards-sun');
      if (setup.midday !== 'north') return no('midday-shadow');
      if (setup.night !== 'none') return no('sundial-night');
      return yes;
    }
    if (mode === 'broadcast') {
      if (setup.moon !== 'earth') return no('moon-orbits-sun');
      if (!isFullNight(Number(setup.turn))) return no('still-day');
      if (setup.count !== 'dated') return no('static-moons');
      return yes;
    }
    if (setup.old !== 'earth' || setup.modern !== 'sun')
      return no('geocentric');
    if (setup.evidence !== 'jupiter') return no('weak-evidence');
    return yes;
  },
  describe: (level, setup) => {
    const { mode, goal } = level;
    if (mode === 'roles')
      return `The observatory dome shows the Sun, Earth and the Moon. You chose ${setup.star === 'earth' ? BODIES.earth : mid(BODIES[String(setup.star)])} as the star.`;
    if (mode === 'gates')
      return `Eight orbit gates around the Sun, not to scale. Gates ${items(goal.gaps).join(' and ')} hold ${PLANET_NAMES[String(setup.g1)]} and ${PLANET_NAMES[String(setup.g2)]}.`;
    if (mode === 'clocks')
      return `Three clocks: Earth’s spin, Earth’s orbit and the Moon’s orbit. Your labels: ${mid(DURATIONS[String(setup.spin)])}, ${mid(DURATIONS[String(setup.orbit)])} and ${mid(DURATIONS[String(setup.moon)])}.`;
    if (mode === 'moons')
      return `Earth with the Moon, Mars, and Jupiter with four big moons. Phobos is sent to ${HOSTS[String(setup.phobos)]} and Ganymede to ${HOSTS[String(setup.ganymede)]}.`;
    if (mode === 'daynight' || mode === 'broadcast') {
      const angle = Number(goal.start ?? 0) + Number(setup.turn);
      return `Sunlight comes from the left. Earth has been turned ${setup.turn}°, so the home pin shows ${lightAtPin(angle)}.`;
    }
    if (mode === 'shadow')
      return `A ${setup.height} cm post lit by a lamp ${setup.angle}° above the ground. Its shadow is ${shadowCm(Number(setup.height), Number(setup.angle))} cm long. The goal is about ${goal.target} cm from a 20 cm post.`;
    if (mode === 'sundial')
      return `The Sun starts low in the east and is highest in the south. Your morning mark points ${setup.morning}. Your midday mark is ${setup.midday === 'long' ? 'long and points west' : 'short and points ' + setup.midday}.`;
    return `Two archive models: an Earth-centred model and a Sun-centred model, with Jupiter seen through a telescope.`;
  },
};
