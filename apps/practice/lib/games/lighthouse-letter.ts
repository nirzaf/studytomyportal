import { mid } from './words';
import { controlsFor, items, levelsFor } from './level';
import { choice, no, range, yes, type GameDefinition } from './types';

/** Grade 1 Science, Unit 6: light and dark. */

export const OBJECTS: Readonly<Record<string, string>> = {
  mirror: 'Mirror',
  candle: 'Lit candle',
  headlights: 'Car headlights, switched on',
  sun: 'The Sun',
  puddle: 'Puddle',
  tv: 'Television, switched on',
  bulb: 'Lit bulb',
  tap: 'Metal tap',
  lava: 'Glowing lava',
  torch: 'Switched-on torch',
  fabric: 'Sparkly fabric',
  fireworks: 'Fireworks',
};
export const MAKES_LIGHT = new Set([
  'candle',
  'headlights',
  'sun',
  'tv',
  'bulb',
  'lava',
  'torch',
  'fireworks',
]);
export const BRIGHT: Readonly<Record<string, boolean>> = {
  floodlights: true,
  candles: false,
  fireworks: true,
  lanterns: false,
};
export const SCENES: Readonly<Record<string, string>> = {
  floodlights: 'Floodlights',
  candles: 'Candles',
  fireworks: 'Fireworks',
  lanterns: 'Paper lanterns',
};

/** Where the light goes after the mirror, on a board with north at the top. */
export function mirrorSends(tilt: string): 'north' | 'south' | 'back' {
  if (tilt === 'rising') return 'north';
  if (tilt === 'falling') return 'south';
  return 'back';
}

/** Places on the globe: the museum faces the Sun when the globe is at 0°. */
export const faceSun = (turnDeg: number) => Math.cos((turnDeg * Math.PI) / 180);
/** The quarter turns put both pins on the day/night boundary. */
export function harbourLight(turnDeg: number) {
  const face = faceSun(turnDeg);
  return face > 0.5 ? 'day' : face < -0.5 ? 'night' : 'edge';
}

const sources = levelsFor('light', 'sources');
const jobs = levelsFor('light', 'jobs');
const bright = levelsFor('light', 'bright');
const cave = levelsFor('light', 'cave');
const candle = levelsFor('reflect', 'candle');
const corner = levelsFor('reflect', 'corner');
const studio = levelsFor('earth', 'studio');
const harbours = levelsFor('earth', 'harbours');
const letter = levelsFor('earth', 'letter');

/** "on high", "on low" or simply "off" */
const lamp = (level: unknown) => (level === 'off' ? 'off' : `on ${level}`);

export const lighthouseLetter: GameDefinition = {
  id: 'lighthouse-letter',
  title: 'The Lighthouse Letter',
  genre: 'Model-building and light investigation',
  setting:
    'A harbour museum where a letter has arrived from a child at another harbour, far away.',
  role: 'Lighthouse keeper',
  guide: {
    name: 'Pip',
    description: 'a seed-shaped robot who loves the lighthouse',
  },
  intro: [
    'A letter from the other harbour!',
    'Their sky is bright. Ours is dark. Can both pictures be right?',
    'Let’s build a little world and find out. Never look straight at the Sun: it can hurt your eyes.',
  ],
  mission: 'Build a little harbour world and answer the letter.',
  testLabel: 'Test it',
  skills: [
    {
      id: 'light',
      label: 'Light sources',
      objective:
        'Say what a light source is, compare bright and dim lights, and explain that we need light to see.',
      mechanic:
        'Sort glowing objects, set a lamp for two jobs and light a dark cave.',
      evidence: 'Picks out things that make their own light.',
    },
    {
      id: 'reflect',
      label: 'Shiny things and mirrors',
      objective:
        'Explain that shiny things and mirrors reflect light but do not make it.',
      mechanic:
        'Find the second candle in a mirror and turn a mirror to send light round a corner.',
      evidence: 'Says a mirror shows a reflection and does not make light.',
    },
    {
      id: 'earth',
      label: 'Day and night',
      objective:
        'Explain that the Sun gives us daylight and warmth, and that Earth turns to make day and night.',
      mechanic:
        'Light a globe, then turn it until one harbour has day and the other night.',
      evidence: 'Turns the globe and says that Earth turning makes night.',
    },
  ],
  levels: [
    sources(
      {
        id: 'll-sources',
        stage: 2,
        name: 'The Lantern Room',
        story: 'The water sparkles at night. Where did that light begin?',
        task: 'Say whether each thing makes its own light.',
        hints: [
          'Turn the room lamp off in your mind. What still glows?',
          'A mirror and a puddle only send light back.',
          'The candle, the headlights, the Sun and the television make light.',
        ],
        success:
          'Light sources make their own light. The mirror and the puddle do not.',
        support: 'Which of these could light up a dark room by itself?',
      },
      { items: 'mirror,candle,headlights,sun,puddle,tv' },
      {
        mirror: 'yes',
        candle: 'no',
        headlights: 'yes',
        sun: 'yes',
        puddle: 'yes',
        tv: 'no',
      },
      {
        mirror: 'no',
        candle: 'yes',
        headlights: 'yes',
        sun: 'yes',
        puddle: 'no',
        tv: 'yes',
      },
    ),
    jobs(
      {
        id: 'll-jobs',
        stage: 3,
        name: 'Two Jobs for One Lamp',
        story:
          'The football players need to see the ball. The passengers on the plane want to rest.',
        task: 'Set the lamp for the football pitch and for the plane, and choose what we see with.',
        hints: [
          'The players need to see the far goal.',
          'Resting people need only a little light.',
          'High for the pitch, low for the plane, and we see with our eyes.',
        ],
        success:
          'Bright light for the match, dim light for resting. Our eyes need light to see.',
        support: 'Think of bedtime and playtime. Which needs more light?',
      },
      { places: 'pitch,cabin' },
      { pitch: 'low', cabin: 'high', sense: 'ears' },
      { pitch: 'high', cabin: 'low', sense: 'eyes' },
    ),
    candle(
      {
        id: 'll-candle',
        stage: 4,
        name: 'The Missing Second Candle',
        story:
          'Pip can see two flames on the shelf. How many candles should we pack?',
        task: 'Say how many candles there are, whether the mirror makes light, and what the kitten sees.',
        hints: [
          'Cover the mirror. What changes?',
          'A mirror does not make light. It shows a reflection.',
          'One candle. The mirror is not a light source. The kitten sees its reflection.',
        ],
        success:
          'One real candle and its reflection in the mirror. The kitten sees itself!',
        support: 'Look in a mirror at home. Is there a second you in the room?',
      },
      { shelf: 'mirror' },
      { candles: '2', mirror: 'yes', kitten: 'friend' },
      { candles: '1', mirror: 'no', kitten: 'itself' },
    ),
    bright(
      {
        id: 'll-bright',
        stage: 4,
        name: 'Bright or Dim',
        story:
          'Our harbour has lots of lights. Some are bright and some are dim.',
        task: 'Say whether each light is bright or dim.',
        hints: [
          'Floodlights light up a whole football pitch.',
          'Candles and paper lanterns give a soft glow.',
          'Floodlights and fireworks are bright. Candles and lanterns are dim.',
        ],
        success:
          'Floodlights and fireworks are bright. Candles and paper lanterns are dim.',
        support: 'Which lights would make you squint?',
      },
      { items: 'floodlights,candles,fireworks,lanterns' },
      {
        floodlights: 'dim',
        candles: 'bright',
        fireworks: 'dim',
        lanterns: 'bright',
      },
      {
        floodlights: 'bright',
        candles: 'dim',
        fireworks: 'bright',
        lanterns: 'dim',
      },
    ),
    corner(
      {
        id: 'll-corner',
        stage: 4,
        name: 'Round the Corner',
        story:
          'The lamp shines to the right, towards a mirror. The star tile is above the mirror.',
        task: 'Turn the lamp on, open the shutter and tilt the mirror so the light reaches the star.',
        hints: [
          'Light starts at the lamp, so it must be on.',
          'A mirror tilted one way sends light up; tilted the other way, down.',
          'Lamp on, shutter open, mirror tilted up to the right.',
        ],
        success:
          'Your mirror sent the lamp’s light round the corner to the star!',
        support: 'Follow the light with your finger from the lamp.',
      },
      { target: 'north' },
      { tilt: 'flat', lamp: 'off', shutter: 'closed' },
      { tilt: 'rising', lamp: 'on', shutter: 'open' },
    ),
    cave(
      {
        id: 'll-cave',
        stage: 5,
        name: 'The Reading Cave',
        story: 'Pip wants to read a colourful book in a cave.',
        task: 'Choose the light for seeing colours, and say what we see with no light and with a little light.',
        hints: [
          'In very dim light, colours are hard to tell.',
          'With no light at all, waiting does not help.',
          'Bright light for colours. No light: nothing. A little light: shapes.',
        ],
        success:
          'Our eyes need light to see. With a little light we see shapes; with bright light we see colours.',
        support: 'Think of your bedroom at night with the door closed.',
      },
      { book: 'colours' },
      { colours: 'dim', dark: 'shapes', little: 'nothing' },
      { colours: 'bright', dark: 'nothing', little: 'shapes' },
    ),
    studio(
      {
        id: 'll-studio',
        stage: 6,
        name: 'The Earth Studio',
        story: 'We made a ball for Earth. The model Sun is on the left.',
        task: 'Choose which side of Earth is lit, what the Sun gives us, and how to stay safe.',
        hints: [
          'The side facing the Sun is lit.',
          'The Sun keeps us warm as well as giving light.',
          'The left side, light and warmth, and never look straight at the Sun.',
        ],
        success:
          'The side facing the Sun has daylight. The Sun gives us light and warmth.',
        support: 'Shine a torch on a ball. Which side is bright?',
      },
      { sun: 'left' },
      { lit: 'right', gives: 'night', safe: 'stare' },
      { lit: 'left', gives: 'warmth', safe: 'never' },
    ),
    harbours(
      {
        id: 'll-harbours',
        stage: 7,
        name: 'Two Harbours',
        story:
          'Our museum is on one side of the globe and the other harbour is on the far side.',
        task: 'Turn the globe so the museum has night and the other harbour has day. Then say why, and where moonlight comes from.',
        hints: [
          'Night comes when a place faces away from the Sun.',
          'Half a turn moves the museum to the dark side.',
          'Turn the globe 180°. Earth turns. The Moon reflects sunlight.',
        ],
        success:
          'Both pictures are right! Earth turns, so our museum has night while the other harbour has day.',
        support: 'Put a sticker on a ball and turn it in front of a lamp.',
      },
      { want: 'night' },
      { turn: 0, why: 'off', moon: 'own' },
      { turn: 180, why: 'turns', moon: 'reflects' },
    ),
  ],
  reviews: [
    sources(
      {
        id: 'll-light-review',
        stage: 4,
        name: 'More Glowing Things',
        story:
          'Some things shine because they make light. Others are just shiny.',
        task: 'Say whether each thing makes its own light.',
        hints: [
          'Something switched on or burning makes light.',
          'A metal tap and sparkly fabric only look bright.',
          'The bulb, lava, torch and fireworks make light.',
        ],
        success:
          'The bulb, the lava, the torch and the fireworks make light. The tap and fabric are shiny.',
        support: 'Would it glow in a dark cupboard?',
      },
      { items: 'bulb,tap,lava,torch,fabric,fireworks' },
      {
        bulb: 'no',
        tap: 'yes',
        lava: 'no',
        torch: 'yes',
        fabric: 'yes',
        fireworks: 'no',
      },
      {
        bulb: 'yes',
        tap: 'no',
        lava: 'yes',
        torch: 'yes',
        fabric: 'no',
        fireworks: 'yes',
      },
    ),
    corner(
      {
        id: 'll-reflect-review',
        stage: 4,
        name: 'The Lower Star',
        story: 'Now the star tile is below the mirror.',
        task: 'Turn the lamp on, open the shutter and tilt the mirror so the light reaches the star.',
        hints: [
          'The light must start at the lamp.',
          'This time the light must go down.',
          'Lamp on, shutter open, mirror tilted down to the right.',
        ],
        success: 'Down it goes! The mirror changed the direction of the light.',
        support: 'Which way must the light turn: up or down?',
      },
      { target: 'south' },
      { tilt: 'rising', lamp: 'on', shutter: 'closed' },
      { tilt: 'falling', lamp: 'on', shutter: 'open' },
    ),
    studio(
      {
        id: 'll-earth-review',
        stage: 4,
        name: 'The Sun Moves Over',
        story: 'Now the model Sun is on the right.',
        task: 'Choose which side of Earth is lit, what the Sun gives us, and how to stay safe.',
        hints: [
          'Look at where the Sun is now.',
          'The lit side always faces the Sun.',
          'The right side, light and warmth, and never look straight at the Sun.',
        ],
        success: 'The right side faces the Sun now, so it has daylight.',
        support: 'Point to the Sun, then to the side of Earth nearest it.',
      },
      { sun: 'right' },
      { lit: 'left', gives: 'warmth', safe: 'stare' },
      { lit: 'right', gives: 'warmth', safe: 'never' },
    ),
  ],
  bonus: letter(
    {
      id: 'll-bonus',
      stage: 8,
      name: 'The Letter Desk',
      story: 'Let’s write back to the other harbour.',
      task: 'Choose what our sky is like, what theirs is like, and why.',
      hints: [
        'Our window shows stars.',
        'Their picture shows a sunny sky.',
        'Ours is dark, theirs is bright, because Earth turns.',
      ],
      success: 'Letter sent! Both pictures were right, because Earth turns.',
      support: 'Look at both windows again.',
    },
    { reply: 'letter' },
    { ours: 'bright', theirs: 'dark', why: 'off' },
    { ours: 'dark', theirs: 'bright', why: 'turns' },
  ),
  misconceptions: {
    'mirror-source':
      'That only sends light back. It does not make its own light.',
    'source-missed': 'That one makes its own light: it is lit or switched on.',
    'pitch-dim':
      'The players cannot see the far goal. The pitch needs bright light.',
    'cabin-bright': 'The passengers want to rest. A little light is enough.',
    'sense-organ': 'We see light with our eyes.',
    'two-candles':
      'Cover the mirror: only one candle is left. The other is a reflection.',
    'mirror-glows':
      'A mirror does not make light. It reflects light from the candle.',
    'kitten-friend':
      'There is no second kitten. The kitten sees its own reflection.',
    'bright-dim': 'Look again at how much light each one gives.',
    'lamp-off': 'Trace the path back to its start. The lamp must be on.',
    'shutter-closed': 'The shutter is blocking the light. Open it.',
    'mirror-way': 'Where did the light land? Tilt the mirror the other way.',
    'no-light':
      'With no light, the cave is black. We need light to see the book.',
    'dim-colours': 'In dim light, colours are hard to tell. Use bright light.',
    'dark-see':
      'With no light at all, we cannot see anything, however long we wait.',
    'little-light': 'With a little light, our eyes can make out shapes.',
    'lit-side': 'The lit side is the side facing the Sun.',
    'sun-gives': 'The Sun gives us light and warmth.',
    'sun-safety': 'Never look straight at the Sun. It can hurt your eyes.',
    'still-day': 'The museum still faces the Sun. Keep turning the globe.',
    'day-edge':
      'Both places are on the edge between day and night. Turn the museum a little farther into the dark half.',
    'sun-off':
      'The Sun does not switch off. Earth turns, so places face away from it.',
    'moon-glows': 'The Moon does not make light. It reflects sunlight.',
    'letter-skies':
      'Look at the two windows again: our sky has stars, theirs is sunny.',
  },
  badges: {
    finish: 'Lighthouse Keeper',
    bounceBack: 'Bright Thinker',
    secure: 'Light Expert',
  },
  collectible: 'star',
  recap: [
    'A light source makes its own light, like the Sun, a candle or a lit bulb.',
    'Mirrors and shiny things reflect light. They do not make it.',
    'We need light to see. The Sun gives us light and warmth: never look straight at it.',
    'Earth turns, so one place has night while another has day.',
  ],
  sceneNotes:
    'Light sources are drawn glowing and reflectors are drawn shiny. There is no flashing or sudden darkness. The Sun is a soft symbol, and every scene that shows it repeats the safety rule.',
  controls: (level) => {
    const { mode } = level;
    if (mode === 'sources')
      return controlsFor(
        level,
        Object.fromEntries(
          items(level.goal.items).map((key) => [
            key,
            choice(key, OBJECTS[key], { yes: 'Makes light', no: 'Does not' }),
          ]),
        ),
      );
    const lamp = { off: 'Off', low: 'Low', high: 'High' };
    if (mode === 'jobs')
      return controlsFor(level, {
        pitch: choice('pitch', 'Football pitch', lamp),
        cabin: choice('cabin', 'Plane cabin', lamp),
        sense: choice('sense', 'We see with our', {
          eyes: 'Eyes',
          ears: 'Ears',
          nose: 'Nose',
        }),
      });
    if (mode === 'candle')
      return controlsFor(level, {
        candles: choice('candles', 'Candles to pack', { '1': '1', '2': '2' }),
        mirror: choice('mirror', 'Does the mirror make light?', {
          no: 'No',
          yes: 'Yes',
        }),
        kitten: choice('kitten', 'The kitten sees', {
          itself: 'Its reflection',
          friend: 'Another kitten',
        }),
      });
    if (mode === 'bright')
      return controlsFor(
        level,
        Object.fromEntries(
          items(level.goal.items).map((key) => [
            key,
            choice(key, SCENES[key], { bright: 'Bright', dim: 'Dim' }),
          ]),
        ),
      );
    if (mode === 'corner')
      return controlsFor(level, {
        tilt: choice('tilt', 'Mirror', {
          rising: 'Tilted up to the right',
          falling: 'Tilted down to the right',
          flat: 'Facing the lamp',
        }),
        lamp: choice('lamp', 'Lamp', { on: 'On', off: 'Off' }),
        shutter: choice('shutter', 'Shutter', {
          open: 'Open',
          closed: 'Closed',
        }),
      });
    if (mode === 'cave')
      return controlsFor(level, {
        colours: choice('colours', 'To see the colours', {
          bright: 'Bright light',
          dim: 'Dim light',
          none: 'No light',
        }),
        dark: choice('dark', 'With no light at all we see', {
          nothing: 'Nothing',
          shapes: 'Shapes',
        }),
        little: choice('little', 'With a little light we see', {
          shapes: 'Shapes',
          nothing: 'Nothing',
        }),
      });
    if (mode === 'studio')
      return controlsFor(level, {
        lit: choice('lit', 'The lit side of Earth', {
          left: 'Left side',
          right: 'Right side',
          all: 'All of it',
        }),
        gives: choice('gives', 'The Sun gives us', {
          warmth: 'Light and warmth',
          night: 'Night',
        }),
        safe: choice('safe', 'To stay safe', {
          never: 'Never look straight at the Sun',
          stare: 'Look at the Sun for a long time',
        }),
      });
    if (mode === 'harbours')
      return controlsFor(level, {
        turn: range('turn', 'Turn the globe', 0, 315, 45, '°'),
        why: choice('why', 'Night happens because', {
          turns: 'Earth turns',
          off: 'The Sun switches off',
        }),
        moon: choice('moon', 'Moonlight is', {
          reflects: 'Sunlight reflected by the Moon',
          own: 'The Moon’s own light',
        }),
      });
    return controlsFor(level, {
      ours: choice('ours', 'Our sky', {
        dark: 'Dark, with stars',
        bright: 'Bright and sunny',
      }),
      theirs: choice('theirs', 'Their sky', {
        bright: 'Bright and sunny',
        dark: 'Dark, with stars',
      }),
      why: choice('why', 'Because', {
        turns: 'Earth turns',
        off: 'Their Sun is switched on',
      }),
    });
  },
  evaluate: (level, setup) => {
    const { mode, goal } = level;
    if (mode === 'sources') {
      for (const key of items(goal.items)) {
        const makes = MAKES_LIGHT.has(key);
        if (makes && setup[key] !== 'yes') return no('source-missed');
        if (!makes && setup[key] !== 'no') return no('mirror-source');
      }
      return yes;
    }
    if (mode === 'jobs') {
      if (setup.pitch !== 'high') return no('pitch-dim');
      if (setup.cabin !== 'low') return no('cabin-bright');
      if (setup.sense !== 'eyes') return no('sense-organ');
      return yes;
    }
    if (mode === 'candle') {
      if (setup.candles !== '1') return no('two-candles');
      if (setup.mirror !== 'no') return no('mirror-glows');
      if (setup.kitten !== 'itself') return no('kitten-friend');
      return yes;
    }
    if (mode === 'bright') {
      for (const key of items(goal.items))
        if (setup[key] !== (BRIGHT[key] ? 'bright' : 'dim'))
          return no('bright-dim');
      return yes;
    }
    if (mode === 'corner') {
      if (setup.lamp !== 'on') return no('lamp-off');
      if (setup.shutter !== 'open') return no('shutter-closed');
      if (mirrorSends(String(setup.tilt)) !== goal.target)
        return no('mirror-way');
      return yes;
    }
    if (mode === 'cave') {
      if (setup.colours === 'none') return no('no-light');
      if (setup.colours !== 'bright') return no('dim-colours');
      if (setup.dark !== 'nothing') return no('dark-see');
      if (setup.little !== 'shapes') return no('little-light');
      return yes;
    }
    if (mode === 'studio') {
      if (setup.lit !== goal.sun) return no('lit-side');
      if (setup.gives !== 'warmth') return no('sun-gives');
      if (setup.safe !== 'never') return no('sun-safety');
      return yes;
    }
    if (mode === 'harbours') {
      const light = harbourLight(Number(setup.turn));
      if (light === 'edge') return no('day-edge');
      if (light === 'day') return no('still-day');
      if (setup.why !== 'turns') return no('sun-off');
      if (setup.moon !== 'reflects') return no('moon-glows');
      return yes;
    }
    if (setup.ours !== 'dark' || setup.theirs !== 'bright')
      return no('letter-skies');
    if (setup.why !== 'turns') return no('sun-off');
    return yes;
  },
  describe: (level, setup) => {
    const { mode, goal } = level;
    if (mode === 'sources')
      return `A night-time harbour with: ${items(goal.items)
        .map((key) => mid(OBJECTS[key]))
        .join('; ')}.`;
    if (mode === 'jobs')
      return `A football pitch with the lamp ${lamp(setup.pitch)}, and a plane cabin with the lamp ${lamp(setup.cabin)}.`;
    if (mode === 'candle')
      return 'A shelf with one lit candle in front of a mirror, and a kitten looking into the mirror.';
    if (mode === 'bright')
      return `Four pictures of lights: ${items(goal.items)
        .map((key) => SCENES[key].toLowerCase())
        .join(', ')}.`;
    if (mode === 'corner')
      return `A board with a lamp on the left, a mirror in the middle and a star tile ${goal.target === 'north' ? 'above' : 'below'} the mirror. The lamp is ${setup.lamp} and the shutter is ${setup.shutter}.`;
    if (mode === 'cave')
      return 'A cave with a colourful book, and a lamp with no light, a little light or bright light.';
    if (mode === 'studio')
      return `A model Earth with the model Sun on the ${goal.sun}. Never look straight at the Sun.`;
    if (mode === 'harbours') {
      const light = harbourLight(Number(setup.turn));
      if (light === 'edge')
        return `A globe turned ${setup.turn}°. Both harbours are on the boundary between day and night.`;
      return `A globe turned ${setup.turn}°. The museum is in ${light === 'day' ? 'daylight' : 'darkness'} and the other harbour is in ${light === 'day' ? 'darkness' : 'daylight'}.`;
    }
    return 'The museum window shows stars, and the letter shows a sunny sky.';
  },
};
