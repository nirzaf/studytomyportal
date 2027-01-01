import { controlsFor, items, levelsFor } from './level';
import {
  choice,
  no,
  range,
  yes,
  type Control,
  type GameDefinition,
  type Setup,
} from './types';

/** Grade 5 Science, Unit 6: seeing and reflecting. */

export const THINGS: Readonly<Record<string, string>> = {
  torch: 'Switched-on torch',
  moon: 'The Moon',
  mirror: 'Mirror',
  tv: 'Switched-on television',
  flame: 'Candle flame',
  diamond: 'Diamond',
  kettle: 'Polished kettle',
  bulb: 'Lit bulb',
};
export const EMITS = new Set(['torch', 'tv', 'flame', 'bulb']);

/** Heights of the holes in the three cards, in millimetres from the torch’s line. */
export const holesOf = (goal: Setup) => items(goal.holes).map(Number);
export const cardsOf = (setup: Setup) =>
  ['c1', 'c2', 'c3'].map((key) => Number(setup[key]));
/** The first card that still blocks the light, or -1 when the path is clear. */
export function firstBlock(goal: Setup, setup: Setup): number {
  const holes = holesOf(goal);
  return cardsOf(setup).findIndex((shift, i) => holes[i] + shift !== 0);
}

/** Lamp at 0 cm and screen at 400 cm in the puppet theatre model. */
export const SCREEN = 400;
export const shadowSize = (puppetCm: number, distance: number) =>
  Math.round((puppetCm * SCREEN) / distance);

const MATERIALS: Readonly<Record<string, string>> = {
  opaque: 'Card (opaque)',
  clear: 'Clear plastic (transparent)',
  tracing: 'Tracing paper (translucent)',
};

const sources = levelsFor('light', 'sources');
const tunnel = levelsFor('light', 'tunnel');
const seeing = levelsFor('light', 'seeing');
const puppet = levelsFor('shadows', 'puppet');
const visibility = levelsFor('shadows', 'visibility');
const mirror = levelsFor('mirrors', 'mirror');
const surfaces = levelsFor('light', 'surfaces');
const rescue = levelsFor('mirrors', 'rescue');
const lake = levelsFor('mirrors', 'lake');

const tray = (key: string): Control =>
  choice(key, THINGS[key], {
    emits: 'Makes its own light',
    reflects: 'Reflects light from a source',
  });

export const lightkeepers: GameDefinition = {
  id: 'lightkeepers',
  title: 'Lightkeepers: The Reflection Rescue',
  genre: 'Light-path puzzles and instrument simulation',
  setting:
    'A lakeside science museum after a blackout, where the light exhibits have stopped working.',
  role: 'Lightkeeper',
  guide: {
    name: 'Dr Rowan',
    description: 'a museum scientist, helped by Lumi, a small lantern robot',
  },
  intro: [
    'Welcome to the museum. I’m Dr Rowan. A blackout has scrambled our light exhibits.',
    'Some things make light. Others reflect it. Watch how each beam travels in a straight line through the air in our museum.',
    'Let’s test each exhibit and put the museum back together.',
  ],
  mission:
    'Repair the museum’s light exhibits by tracing rays, making shadows and aiming mirrors.',
  testLabel: 'Test the light',
  skills: [
    {
      id: 'light',
      label: 'Sources and rays',
      objective:
        'Tell light sources from reflectors, show how rays travel through air, explain how we see objects, and compare smooth and rough surfaces.',
      mechanic:
        'Sort objects, line up cards for a straight beam and route rays to the eye.',
      evidence:
        'Says where light starts and draws arrows from the source to the eye.',
    },
    {
      id: 'shadows',
      label: 'Shadows and visibility',
      objective:
        'Explain how opaque objects make shadows, and choose materials that help people be seen.',
      mechanic:
        'Move a puppet to change its shadow and test clothes by day and night.',
      evidence:
        'Predicts how distance changes a shadow and why reflective strips help at night.',
    },
    {
      id: 'mirrors',
      label: 'Mirrors and reflection',
      objective:
        'Use the rule that a ray leaves a mirror at the same angle to the normal as it arrives, and explain periscopes.',
      mechanic:
        'Set reflected rays at the right angle and aim the two mirrors of a periscope.',
      evidence:
        'Draws the reflected ray at the right angle and on the right side, with its arrow pointing away.',
    },
  ],
  levels: [
    sources(
      {
        id: 'lk-sources',
        stage: 2,
        name: 'Light Source Detective',
        story:
          'The storeroom is dark. A source makes its own light. Shiny things can look bright without making any light.',
        task: 'Put each object in the right tray: makes its own light, or reflects light from a source.',
        hints: [
          'Turn the room light off in your mind. What would still glow?',
          'The Moon only looks bright because sunlight reaches it first.',
          'The torch and the television make light. The Moon and the mirror reflect it.',
        ],
        success:
          'Good evidence: the light starts at the torch and the screen. The Moon and the mirror only send incoming light onwards.',
        support:
          'Which of these would you still see in a room with no lights and no windows?',
      },
      { items: 'torch,moon,mirror,tv' },
      { torch: 'reflects', moon: 'emits', mirror: 'emits', tv: 'reflects' },
      { torch: 'emits', moon: 'reflects', mirror: 'reflects', tv: 'emits' },
    ),
    tunnel(
      {
        id: 'lk-tunnel',
        stage: 3,
        name: 'The Three-Hole Tunnel',
        story:
          'Three cards stand between the torch and the screen. Each has a hole, but the holes are at different heights.',
        task: 'Slide each card so all three holes line up with the torch, then choose why it works.',
        hints: [
          'Each hole needs to sit exactly on the torch’s line, at 0 mm.',
          'A card with its hole 15 mm too high must move 15 mm down.',
          'Move the cards −15, +10 and −5 mm. All the holes lie on one straight path.',
        ],
        success:
          'Exactly. You lined up a clear straight path for the light, and it reached the screen.',
        support:
          'Look along a straight ruler laid from the torch to the screen. Where must each hole be?',
      },
      { holes: '15,-10,5' },
      { c1: 0, c2: 0, c3: 0, why: 'bends' },
      { c1: -15, c2: 10, c3: -5, why: 'straight' },
    ),
    seeing(
      {
        id: 'lk-seeing',
        stage: 4,
        name: 'The Seeing Station',
        story:
          'A lamp shines on a book. You can see the book, but how does the light get to your eye?',
        task: 'Choose where the light starts, the path it takes, and whether you could see the book with the lamp off.',
        hints: [
          'Eyes do not send out light. They receive it.',
          'The book has to be lit before light can bounce from it to your eye.',
          'The light starts at the lamp: lamp to book to eye. With the lamp off, you cannot see the book.',
        ],
        success:
          'The eye receives light. It does not send light out to find things.',
        support:
          'Think of a dark cinema. Can you read a programme until a light shines on it?',
      },
      { object: 'book' },
      { start: 'eye', path: 'eye-book', dark: 'see' },
      { start: 'lamp', path: 'lamp-book-eye', dark: 'cannot' },
    ),
    puppet(
      {
        id: 'lk-puppet',
        stage: 4,
        name: 'Shadow Puppet Theatre',
        story:
          'Our 40 cm puppet stands between the lamp and the screen, 400 cm away. The audience wants a giant shadow, about 160 cm tall.',
        task: 'Choose a material for the puppet and how far it stands from the lamp.',
        hints: [
          'Only an opaque material blocks the light completely.',
          'The closer the puppet is to the lamp, the bigger its shadow.',
          'Use card, 100 cm from the lamp.',
        ],
        success:
          'A 160 cm shadow! The card blocks the light, and moving it closer to the lamp makes the shadow bigger.',
        support:
          'Hold your hand near a torch, then far from it. When does your hand’s shadow look biggest?',
      },
      { puppet: 40, target: 160 },
      { material: 'clear', distance: 300 },
      { material: 'opaque', distance: 100 },
    ),
    mirror(
      {
        id: 'lk-mirror',
        stage: 4,
        name: 'Mirror Ray Workshop',
        story:
          'A ray arrives at the mirror 30° from the normal, the dashed line at right angles to the mirror.',
        task: 'Set the reflected ray: its angle from the normal, which side it leaves on, and which way its arrow points.',
        hints: [
          'Measure angles from the dashed normal, not from the mirror’s surface.',
          'The ray leaves on the other side of the normal at the same angle.',
          '30° on the opposite side, with the arrow pointing away from the mirror.',
        ],
        success:
          'Thirty degrees in, measured from the normal; thirty degrees out on the opposite side.',
        support:
          'Bounce a ball off a wall at a slant. Which way does it come back?',
      },
      { incidence: 30 },
      { angle: 60, side: 'same', arrow: 'towards' },
      { angle: 30, side: 'opposite', arrow: 'away' },
    ),
    surfaces(
      {
        id: 'lk-surfaces',
        stage: 5,
        name: 'The Shiny and Dull Gallery',
        story:
          'A visitor wants to see their reflection. We have a mirror, a brick wall and a wooden board.',
        task: 'Choose the surface that gives a clear reflection, and say what each surface does to parallel rays.',
        hints: [
          'All three surfaces reflect some light.',
          'A smooth surface keeps neighbouring rays in order. A rough one sends them in different directions.',
          'Use the mirror. Its rays stay parallel; the brick scatters them.',
        ],
        success:
          'Yes. Ray directions stay organised on a smooth surface, so it makes a clear reflection.',
        support:
          'Throw a handful of balls at a smooth floor and at a pile of rocks. Where do they go?',
      },
      { surface: 'gallery' },
      { surface: 'brick', brick: 'none', rays: 'scattered' },
      { surface: 'mirror', brick: 'scatters', rays: 'parallel' },
    ),
    visibility(
      {
        id: 'lk-visibility',
        stage: 6,
        name: 'Visibility Research Station',
        story:
          'Museum staff walk to work by day and home at night along a road. Which clothing helps drivers see them?',
        task: 'Choose the best clothing for daytime and for night-time, and say why the night choice works.',
        hints: [
          'In daylight, bright fluorescent colours stand out.',
          'At night, a reflective strip sends a car’s headlight straight back towards the driver.',
          'Day: fluorescent. Night: reflective strip, because it reflects the headlights back.',
        ],
        success:
          'Right. Bright colours help in daylight, and a reflective strip sends headlight beams back to the driver at night. This is a model, not a safety guarantee.',
        support:
          'Which needs light shining on it first: the strip, or the headlights?',
      },
      { road: 'two-walks' },
      { day: 'dark', night: 'fabric', why: 'glows' },
      { day: 'fluorescent', night: 'strip', why: 'returns' },
    ),
    rescue(
      {
        id: 'lk-final',
        stage: 7,
        name: 'The Periscope Rescue',
        story:
          'The last exhibit, a lit sculpture, is hidden behind a wall. Visitors must see it through a periscope with two mirrors.',
        task: 'Tilt the top and bottom mirrors, then explain how the light reaches the eye.',
        hints: [
          'Each mirror must turn the light through a right angle.',
          'A mirror at 45° turns a ray through 90°.',
          'Set both mirrors to 45°. The light is reflected twice.',
        ],
        success:
          'The light from the sculpture was reflected twice and reached the visitor’s eye. It never bent round the wall.',
        support:
          'Trace the light: across into the top of the tube, down the tube, then across to the eye.',
      },
      { tube: 'two' },
      { top: 0, bottom: 90, why: 'bends' },
      { top: 45, bottom: 45, why: 'twice' },
    ),
  ],
  reviews: [
    sources(
      {
        id: 'lk-light-review',
        stage: 4,
        name: 'The Night Shelf',
        story:
          'Another shelf: a candle flame, a diamond, a lit bulb and a polished kettle.',
        task: 'Put each object in the right tray.',
        hints: [
          'Shininess does not mean there is a lamp inside.',
          'Something burning or switched on makes light.',
          'The flame and the bulb make light. The diamond and the kettle reflect it.',
        ],
        success:
          'The flame and the bulb are sources. The diamond and the kettle sparkle only because light hits them.',
        support: 'Which would you still see if every other light went out?',
      },
      { items: 'flame,diamond,bulb,kettle' },
      { flame: 'reflects', diamond: 'emits', bulb: 'emits', kettle: 'emits' },
      {
        flame: 'emits',
        diamond: 'reflects',
        bulb: 'emits',
        kettle: 'reflects',
      },
    ),
    puppet(
      {
        id: 'lk-shadows-review',
        stage: 4,
        name: 'The Little Ball',
        story:
          'Now we want a small shadow of a 40 cm ball, only about 64 cm tall.',
        task: 'Choose the material and how far the ball stands from the lamp.',
        hints: [
          'A smaller shadow needs the object further from the lamp.',
          'Keep it opaque so it makes a dark shadow.',
          'Use card, 250 cm from the lamp.',
        ],
        success:
          'A 64 cm shadow. Further from the lamp, the shadow is smaller.',
        support: 'Move your hand towards the wall. What happens to its shadow?',
      },
      { puppet: 40, target: 64 },
      { material: 'tracing', distance: 100 },
      { material: 'opaque', distance: 250 },
    ),
    mirror(
      {
        id: 'lk-mirrors-review',
        stage: 4,
        name: 'The Steeper Ray',
        story: 'This ray arrives 45° from the normal.',
        task: 'Set the reflected ray’s angle, side and arrow.',
        hints: [
          'The angle out equals the angle in.',
          'It leaves on the other side of the normal.',
          '45° on the opposite side, arrow pointing away.',
        ],
        success:
          '45° in and 45° out. The angles match on each side of the normal.',
        support:
          'Draw the normal first, then copy the arriving angle onto the other side.',
      },
      { incidence: 45 },
      { angle: 15, side: 'same', arrow: 'away' },
      { angle: 45, side: 'opposite', arrow: 'away' },
    ),
  ],
  bonus: lake(
    {
      id: 'lk-bonus',
      stage: 8,
      name: 'A Reflection Has Gone Missing',
      story:
        'Yesterday the lake showed a perfect reflection of the trees. Today the wind is blowing and the reflection has gone.',
      task: 'Choose which water gives a clear reflection, how the reflected trees look, and why.',
      hints: [
        'A clear reflection needs a smooth surface.',
        'In still water, the treetops appear at the bottom of the reflection.',
        'Calm water, upside down, because the smooth surface reflects rays in order.',
      ],
      success:
        'Calm water is smooth, so it reflects rays in an orderly way and shows the trees upside down. Ripples scatter the light.',
      support:
        'Picture the lake as a mirror lying flat. What happens when it is crumpled?',
    },
    { water: 'lake' },
    { water: 'rippled', image: 'same', why: 'glows' },
    { water: 'calm', image: 'upside', why: 'orderly' },
  ),
  misconceptions: {
    'moon-source':
      'The Moon looks bright, but watch the sunlight reach it first. It reflects light; it does not make it.',
    'shiny-source':
      'Shininess does not mean there is a light inside. That object reflects light from a source.',
    'source-reflects':
      'That object makes its own light: it is switched on or burning. Put it in the source tray.',
    blocked:
      'The torch is on, but a card still blocks the ray. Light only gets through when every hole is on the straight line.',
    bends:
      'In this tunnel the beam travels straight through air. Trace one line from the torch through all three holes.',
    'eye-emits':
      'Follow the arrow from the lamp first. Eyes receive light; they do not send it out.',
    'unlit-visible':
      'The book needs light shining on it before light can travel from it to your eye.',
    'shadow-too-small':
      'The shadow is too small. Move the object closer to the lamp to make it bigger.',
    'shadow-too-big':
      'The shadow is too big. Move the object further from the lamp, closer to the screen.',
    transparent:
      'Clear plastic lets the light straight through, so it makes almost no shadow. Choose an opaque material.',
    translucent:
      'Tracing paper lets some light through, so its shadow is faint. Choose an opaque material for a dark shadow.',
    'from-surface':
      'You measured from the shiny surface. Measure from the dashed normal instead.',
    'wrong-angle':
      'Check the angle. The reflected ray leaves at the same angle to the normal as the ray that arrives.',
    'same-side':
      'The reflected ray must leave on the other side of the normal.',
    'arrow-backwards':
      'The line may be straight, but your arrow points back into the mirror. Follow the light from the torch.',
    'rough-clear':
      'A rough surface sends rays in many directions, so it cannot make a clear reflection.',
    'dull-none':
      'The brick still reflects light; that is how we see it. It just scatters the light in different directions.',
    'smooth-scatter':
      'On a smooth mirror, parallel rays stay parallel after they reflect. That keeps the image clear.',
    'dark-clothes':
      'Dark clothes are hard to see in daylight. Bright fluorescent colours stand out more.',
    'fabric-night':
      'At night there is little light for bright fabric to reflect. A reflective strip sends the headlights back.',
    'strip-source':
      'A reflective strip does not make its own light. It sends the car’s headlight back towards the driver.',
    'top-mirror':
      'The top mirror is not turning the light down the tube. Tilt it to 45°.',
    'bottom-mirror':
      'The bottom mirror is not turning the light out to the eye. Tilt it to 45°.',
    'wall-bend':
      'Trace the ray through the periscope. The top mirror reflects it down the tube. The bottom mirror reflects it towards the eye.',
    'ripples-clear':
      'Ripples make the surface rough, so rays scatter and the reflection breaks up. Choose the calm water.',
    'image-way':
      'Look again at a reflection in still water: the treetops appear at the bottom, so it is upside down.',
    'water-glows':
      'The water does not make light. Its smooth surface reflects light from the sky and trees in an orderly way.',
  },
  badges: {
    finish: 'Lightkeeper',
    bounceBack: 'Ray Tracer',
    secure: 'Reflection Expert',
  },
  collectible: 'lens',
  recap: [
    'A light source makes its own light. The Moon, mirrors and shiny objects only reflect it.',
    'Each ray travelled straight through the air between the mirrors. We see an object when light from it enters our eyes.',
    'An opaque object makes a shadow. The closer it is to the light, the bigger its shadow.',
    'A ray leaves a mirror at the same angle to the normal as it arrives. A periscope reflects light twice.',
  ],
  sceneNotes:
    'Rays are drawn as straight lines with arrows that point away from the light source. Shadow sizes use similar triangles from a lamp to a screen 400 cm away. The visibility station is a qualitative model and gives no lux values or safety guarantees.',
  controls: (level) => {
    const { mode, goal } = level;
    if (mode === 'sources')
      return controlsFor(
        level,
        Object.fromEntries(items(goal.items).map((key) => [key, tray(key)])),
      );
    if (mode === 'tunnel') {
      const card = (key: string, n: number) =>
        range(key, `Move card ${n}`, -20, 20, 5, ' mm');
      return controlsFor(level, {
        c1: card('c1', 1),
        c2: card('c2', 2),
        c3: card('c3', 3),
        why: choice('why', 'Why does the light reach the screen?', {
          straight: 'All the holes lie on one straight path',
          bends: 'Light bends around the cards',
        }),
      });
    }
    if (mode === 'seeing')
      return controlsFor(level, {
        start: choice('start', 'Where does the light start?', {
          lamp: 'The lamp',
          eye: 'Your eye',
          book: 'The book',
        }),
        path: choice('path', 'The path of the light', {
          'lamp-book-eye': 'Lamp → book → eye',
          'eye-book': 'Eye → book',
          'book-lamp': 'Book → lamp',
        }),
        dark: choice('dark', 'With the lamp off, the book', {
          cannot: 'Cannot be seen',
          see: 'Can still be seen',
        }),
      });
    if (mode === 'puppet')
      return controlsFor(level, {
        material: choice('material', 'Material', MATERIALS),
        distance: range(
          'distance',
          'Distance from the lamp',
          50,
          350,
          50,
          ' cm',
        ),
      });
    if (mode === 'mirror')
      return controlsFor(level, {
        angle: range('angle', 'Reflected ray, from the normal', 0, 90, 15, '°'),
        side: choice('side', 'It leaves', {
          opposite: 'On the other side of the normal',
          same: 'On the same side as the arriving ray',
        }),
        arrow: choice('arrow', 'Its arrow points', {
          away: 'Away from the mirror',
          towards: 'Towards the mirror',
        }),
      });
    if (mode === 'surfaces')
      return controlsFor(level, {
        surface: choice('surface', 'Clear reflection from', {
          mirror: 'The mirror',
          brick: 'The brick wall',
          wood: 'The wooden board',
        }),
        brick: choice('brick', 'The brick wall', {
          scatters: 'Reflects light in many directions',
          none: 'Reflects no light at all',
        }),
        rays: choice('rays', 'After the mirror, parallel rays', {
          parallel: 'Stay parallel',
          scattered: 'Go in many directions',
        }),
      });
    if (mode === 'visibility')
      return controlsFor(level, {
        day: choice('day', 'Daytime walk', {
          fluorescent: 'Bright fluorescent jacket',
          dark: 'Dark coat',
        }),
        night: choice('night', 'Night-time walk', {
          strip: 'Jacket with a reflective strip',
          fabric: 'Bright fabric, no strip',
          dark: 'Dark coat',
        }),
        why: choice('why', 'The night choice works because', {
          returns: 'It sends headlight beams back to the driver',
          glows: 'It makes its own light',
        }),
      });
    if (mode === 'rescue')
      return controlsFor(level, {
        top: range('top', 'Top mirror tilt', 0, 90, 15, '°'),
        bottom: range('bottom', 'Bottom mirror tilt', 0, 90, 15, '°'),
        why: choice('why', 'How does the light reach the eye?', {
          twice: 'It is reflected twice',
          bends: 'It bends round the wall',
        }),
      });
    return controlsFor(level, {
      water: choice('water', 'Clear reflection on', {
        calm: 'Calm water',
        rippled: 'Rippled water',
      }),
      image: choice('image', 'The reflected trees look', {
        upside: 'Upside down',
        same: 'The same way up',
      }),
      why: choice('why', 'Why?', {
        orderly: 'A smooth surface reflects rays in order',
        glows: 'The water gives out its own light',
      }),
    });
  },
  evaluate: (level, setup) => {
    const { mode, goal } = level;
    if (mode === 'sources') {
      for (const key of items(goal.items)) {
        const emits = EMITS.has(key);
        if (emits && setup[key] !== 'emits') return no('source-reflects');
        if (!emits && setup[key] !== 'reflects')
          return no(key === 'moon' ? 'moon-source' : 'shiny-source');
      }
      return yes;
    }
    if (mode === 'tunnel') {
      if (firstBlock(goal, setup) >= 0) return no('blocked');
      if (setup.why !== 'straight') return no('bends');
      return yes;
    }
    if (mode === 'seeing') {
      if (setup.start !== 'lamp' || setup.path !== 'lamp-book-eye')
        return no('eye-emits');
      if (setup.dark !== 'cannot') return no('unlit-visible');
      return yes;
    }
    if (mode === 'puppet') {
      if (setup.material === 'clear') return no('transparent');
      if (setup.material === 'tracing') return no('translucent');
      const size = shadowSize(Number(goal.puppet), Number(setup.distance));
      const target = Number(goal.target);
      if (Math.abs(size - target) <= 5) return yes;
      return no(size < target ? 'shadow-too-small' : 'shadow-too-big');
    }
    if (mode === 'mirror') {
      if (setup.side !== 'opposite') return no('same-side');
      const incidence = Number(goal.incidence);
      const angle = Number(setup.angle);
      if (angle !== incidence)
        return no(angle === 90 - incidence ? 'from-surface' : 'wrong-angle');
      if (setup.arrow !== 'away') return no('arrow-backwards');
      return yes;
    }
    if (mode === 'surfaces') {
      if (setup.surface !== 'mirror') return no('rough-clear');
      if (setup.brick !== 'scatters') return no('dull-none');
      if (setup.rays !== 'parallel') return no('smooth-scatter');
      return yes;
    }
    if (mode === 'visibility') {
      if (setup.day !== 'fluorescent') return no('dark-clothes');
      if (setup.night !== 'strip') return no('fabric-night');
      if (setup.why !== 'returns') return no('strip-source');
      return yes;
    }
    if (mode === 'rescue') {
      if (Number(setup.top) !== 45) return no('top-mirror');
      if (Number(setup.bottom) !== 45) return no('bottom-mirror');
      if (setup.why !== 'twice') return no('wall-bend');
      return yes;
    }
    if (setup.water !== 'calm') return no('ripples-clear');
    if (setup.image !== 'upside') return no('image-way');
    if (setup.why !== 'orderly') return no('water-glows');
    return yes;
  },
  describe: (level, setup) => {
    const { mode, goal } = level;
    if (mode === 'sources')
      return `Two trays, makes its own light and reflects light. ${items(
        goal.items,
      )
        .map(
          (key) =>
            `${THINGS[key]}: ${setup[key] === 'emits' ? 'makes light' : 'reflects light'}`,
        )
        .join('; ')}.`;
    if (mode === 'tunnel') {
      const block = firstBlock(goal, setup);
      return `A torch, three cards with holes and a screen. ${block < 0 ? 'All three holes are in line.' : `Card ${block + 1} is the first to block the beam.`}`;
    }
    if (mode === 'seeing')
      return `A lamp, a book and an eye. Your light path: ${String(setup.path).replaceAll('-', ' to ')}.`;
    if (mode === 'puppet')
      return `A lamp, a ${goal.puppet} cm ${level.id === 'lk-shadows-review' ? 'ball' : 'puppet'} ${setup.distance} cm from the lamp, and a screen ${SCREEN} cm away. ${
        setup.material === 'clear'
          ? 'It is clear, so it makes almost no shadow'
          : `Its ${setup.material === 'opaque' ? '' : 'faint '}shadow is about ${shadowSize(Number(goal.puppet), Number(setup.distance))} cm tall`
      }.`;
    if (mode === 'mirror')
      return `A flat mirror with a dashed normal. A ray arrives ${goal.incidence}° from the normal. Your reflected ray: ${setup.angle}°, on the ${setup.side} side, arrow pointing ${setup.arrow}.`;
    if (mode === 'surfaces')
      return `Parallel rays shine on a mirror, a brick wall and a wooden board. You chose the ${setup.surface}.`;
    if (mode === 'visibility')
      return 'A road with a walker by day and a walker in car headlights at night. This model is qualitative only.';
    if (mode === 'rescue')
      return `A periscope beside a wall. Top mirror at ${setup.top}°, bottom mirror at ${setup.bottom}°.`;
    return `A lake with trees on the far bank. The water is ${setup.water === 'calm' ? 'calm' : 'rippled'}.`;
  },
};
