import {
  choice,
  no,
  range,
  yes,
  type GameDefinition,
  type Level,
  type Setup,
} from './types';

/** Degrees turned anticlockwise from a ray that points right. */
export function beamFromRight(level: Level, setup: Setup): number {
  const angle = Number(level.mode === 'draw' ? setup.beam : level.goal.angle);
  return level.goal.ray === 'left' ? 180 - angle : angle;
}

type LevelText = Pick<
  Level,
  'id' | 'stage' | 'name' | 'story' | 'task' | 'hints' | 'success' | 'support'
>;
type Side = 'left' | 'right';

const setUp = (text: LevelText, ray: Side, start: Setup): Level => ({
  ...text,
  skill: 'line-up',
  mode: 'line-up',
  goal: { ray, angle: 50 },
  start,
  solution: { centre: 'vertex', baseline: 'ray', zero: ray },
});
const read = (
  text: LevelText,
  ray: Side,
  angle: number,
  start: Setup,
  length = 1,
): Level => ({
  ...text,
  skill: 'read',
  mode: 'read',
  goal: { ray, angle, length },
  start,
  solution: { zero: ray, reading: angle },
});
const draw = (
  text: LevelText,
  ray: Side,
  min: number,
  max: number,
  start: number,
): Level => ({
  ...text,
  skill: 'draw',
  mode: 'draw',
  goal: { ray, min, max, angle: min },
  start: { beam: ray === 'left' ? 180 - start : start },
  solution: { beam: min },
});

const zeroSides = { right: 'Zero on the right', left: 'Zero on the left' };

export const beamKeeper: GameDefinition = {
  id: 'beam-keeper',
  title: 'The Beam Keeper',
  genre: 'Navigation and precision puzzle',
  setting:
    'Starling Point lighthouse at dusk, with small boats waiting for light beyond the harbour wall.',
  role: 'Trainee lighthouse keeper',
  guide: {
    name: 'Captain Wren',
    description: 'a cheerful wren who has kept the lamp for thirty years',
  },
  intro: [
    'Ahoy! I’m Captain Wren. Fog is rolling in, and the little boats need our light.',
    'The lamp turns on a giant protractor. Turn the beam too far and the light misses the boat.',
    'Learn to line up, read and draw angles, and you’ll guide the whole fleet home.',
  ],
  mission: 'Guide the boats home by measuring and drawing angles.',
  testLabel: 'Shine the light',
  skills: [
    {
      id: 'line-up',
      label: 'Line up a protractor',
      objective:
        'I can line up a protractor and read the scale that starts at my ray.',
      mechanic: 'Fix the lighthouse protractor to the right point and ray.',
      evidence: 'Sets the centre, baseline and zero correctly together.',
    },
    {
      id: 'read',
      label: 'Read the correct scale',
      objective:
        'I can line up a protractor and read the scale that starts at my ray.',
      mechanic: 'Report a boat’s angle using one of two scales.',
      evidence: 'Chooses the zero that meets the ray and reads the angle.',
    },
    {
      id: 'draw',
      label: 'Draw an acute angle',
      objective:
        'I can use a protractor to draw an acute angle and check that its size makes sense.',
      mechanic: 'Turn the lamp to make the angle that a boat asks for.',
      evidence: 'Turns the beam to the angle on the first test.',
    },
  ],
  levels: [
    draw(
      {
        id: 'bk-tutorial',
        stage: 2,
        name: 'Light the lamp',
        story:
          'The harbour wall points right, so we start at the zero on the right. Turn the lamp up from there.',
        task: 'Turn the beam to make a 40° angle with the harbour wall.',
        hints: [
          'Start at the zero on the right and count up in tens.',
          'You can drag the beam, use the slider or press the plus and minus buttons.',
          'Stop when the scale that starts on the right says 40°.',
        ],
        success: 'A 40° beam! It is less than a right angle, so it is acute.',
        support:
          'Picture a door that is slightly open. A 40° opening is a little less than half of a right angle.',
      },
      'right',
      40,
      40,
      10,
    ),
    read(
      {
        id: 'bk-guided',
        stage: 3,
        name: 'The first boat',
        story:
          'The Marigold is out there. Follow the beam past her mast to the two scales. Which one starts at the wall?',
        task: 'Choose the zero that meets the harbour wall, then set the angle to the boat.',
        hints: [
          'The wall points right. Which zero does it meet?',
          'Follow that scale up from zero until you reach the boat.',
          'The opening is less than a right angle, so the answer is below 90°.',
        ],
        success: '35° it is! You started from the zero that meets the wall.',
        support:
          'Ask “Is it more or less than a square corner?” This opening is less, so 145° cannot be right.',
      },
      'right',
      35,
      { zero: 'left', reading: 90 },
    ),
    setUp(
      {
        id: 'bk-lineup-1',
        stage: 4,
        name: 'Fix the protractor',
        story:
          'The storm knocked the protractor loose! The harbour wall is our starting ray, and it points right.',
        task: 'Choose where the centre mark goes, what the baseline follows and which zero to use.',
        hints: [
          'The vertex is the point where the two rays meet.',
          'The baseline lies along the starting ray.',
          'The starting ray points right, so it meets the zero on the right.',
        ],
        success:
          'Perfect. Centre on the vertex, baseline along the ray, then read from the zero it meets.',
        support:
          'Think of a clock. Its hands turn around the centre, and we count from where one hand starts.',
      },
      'right',
      { centre: 'end', baseline: 'beam', zero: 'left' },
    ),
    draw(
      {
        id: 'bk-draw-1',
        stage: 4,
        name: 'A signal for the Bluebell',
        story:
          'The Bluebell is asking for a beam at 65° from the harbour wall.',
        task: 'Turn the beam to make a 65° angle. The wall points right.',
        hints: [
          'Begin at the zero on the right.',
          'Find 60°, then go halfway to 70°.',
          '65° is smaller than a right angle, so the beam still leans to the right.',
        ],
        success: 'She can see us! 65° is halfway between 60° and 70°.',
        support:
          'A right angle points straight up. Turn back a little, about a quarter of the way.',
      },
      'right',
      65,
      65,
      20,
    ),
    read(
      {
        id: 'bk-read-1',
        stage: 5,
        name: 'The other side of the bay',
        story: 'This wall points left. The Heron has moored on that side.',
        task: 'Choose the zero that meets the wall, then set the angle to the boat.',
        hints: [
          'The starting ray points left this time.',
          'Count up from the zero on the left.',
          'The opening is smaller than a right angle, so choose the reading below 90°.',
        ],
        success:
          '50°! The wall points left, so you read from the zero on the left.',
        support:
          'Cover the scale you do not need with your hand. Follow only the one that starts at the wall.',
      },
      'left',
      50,
      { zero: 'right', reading: 90 },
    ),
    setUp(
      {
        id: 'bk-lineup-2',
        stage: 5,
        name: 'The spare protractor',
        story:
          'We need a second protractor for the west wall. This starting ray points left.',
        task: 'Choose where the centre mark goes, what the baseline follows and which zero to use.',
        hints: [
          'The centre and baseline work just as they did before.',
          'Put the centre on the vertex and the baseline along the starting ray.',
          'A ray pointing left meets the zero on the left.',
        ],
        success:
          'The west wall is ready. Only the zero changed, because the ray points the other way.',
        support:
          'Imagine looking at the first wall in a mirror. Everything matches, but left and right swap.',
      },
      'left',
      { centre: 'middle', baseline: 'beam', zero: 'right' },
    ),
    draw(
      {
        id: 'bk-draw-2',
        stage: 6,
        name: 'West wall signal',
        story:
          'The Kingfisher needs 75° from the west wall. Remember, it points left!',
        task: 'Turn the beam to make a 75° angle with the wall that points left.',
        hints: [
          'Start at the zero on the left.',
          'Count up to 70°, then add 5°.',
          'The beam should lean slightly to the left of straight up.',
        ],
        success:
          'Beautiful! You counted from the left, so the opening is 75°, not 105°.',
        support:
          'Start with the beam lying on the wall. Open it like a fan until it is nearly straight up.',
      },
      'left',
      75,
      75,
      30,
    ),
    read(
      {
        id: 'bk-read-2',
        stage: 7,
        name: 'The long beam',
        story:
          'The Albatross is far away, so this beam is twice as long. Does that change the angle?',
        task: 'Choose the zero that meets the wall, then set the angle to the boat.',
        hints: [
          'An angle measures turn, not length.',
          'The wall points right, so start from the zero on the right.',
          'Read where the beam crosses the scale. It is between 60° and 80°.',
        ],
        success:
          '70°! A longer beam reaches further, but the turn is exactly the same.',
        support:
          'Open a book, then imagine its pages growing longer. The opening does not change.',
      },
      'right',
      70,
      { zero: 'left', reading: 90 },
      2,
    ),
  ],
  reviews: [
    setUp(
      {
        id: 'bk-lineup-review',
        stage: 5,
        name: 'Practice wall',
        story:
          'Let’s check the harbour protractor once more. The wall points right.',
        task: 'Choose where the centre mark goes, what the baseline follows and which zero to use.',
        hints: [
          'Find where the wall and the beam meet.',
          'The baseline follows the ray you start from.',
          'Vertex, starting ray, zero on the right.',
        ],
        success: 'All three moves are right: vertex, baseline, zero.',
        support:
          'Say it as a rhyme: “Point on point, line on line, start at zero every time.”',
      },
      'right',
      { centre: 'middle', baseline: 'beam', zero: 'left' },
    ),
    read(
      {
        id: 'bk-read-review',
        stage: 6,
        name: 'The rowing boat',
        story:
          'A tiny rowing boat is close to the west wall, which points left.',
        task: 'Choose the zero that meets the wall, then set the angle to the boat.',
        hints: [
          'The wall points left, so use the zero on the left.',
          'The opening is quite small.',
          'It is between 20° and 30°.',
        ],
        success: '25°! It is a small opening, so a small number makes sense.',
        support:
          'Compare it with half of a right angle, 45°. This one is smaller.',
      },
      'left',
      25,
      { zero: 'right', reading: 90 },
    ),
    draw(
      {
        id: 'bk-draw-review',
        stage: 6,
        name: 'One more signal',
        story:
          'The Puffin needs a beam at 55° from the wall that points right.',
        task: 'Turn the beam to make a 55° angle.',
        hints: [
          'Start at the zero on the right.',
          '55° is halfway between 50° and 60°.',
          'It is 10° more than half of a right angle.',
        ],
        success: '55° exactly. The Puffin is on her way.',
        support:
          'Half of a right angle is 45°. Turn a little further than that.',
      },
      'right',
      55,
      55,
      0,
    ),
  ],
  bonus: draw(
    {
      id: 'bk-bonus',
      stage: 8,
      name: 'The narrow channel',
      story:
        'One last boat is in a narrow channel. She needs an acute angle, but a very wide one.',
      task: 'The wall points left. Make an angle that is more than 80° but still acute.',
      hints: [
        'An acute angle is less than 90°.',
        'You need an angle between 80° and 90°.',
        'The slider moves in steps of 5°. Which step fits?',
      ],
      success: '85° is acute, because it is less than 90°. Only just!',
      support:
        'Point the beam straight up for 90°, then turn back one step towards the wall.',
    },
    'left',
    85,
    85,
    20,
  ),
  misconceptions: {
    'wrong-centre':
      'The centre mark is in the wrong place. It goes on the vertex, where the two rays meet.',
    'wrong-baseline':
      'The baseline is following the wrong line. It should lie along the starting ray.',
    'wrong-zero':
      'That scale starts on the other side. Use the zero that meets the starting ray.',
    'other-scale':
      'You read the other scale. Is the opening bigger or smaller than a right angle?',
    'near-miss': 'So close! Check the small marks between the tens.',
    'too-narrow':
      'The angle is too small. Turn the beam further from the wall.',
    'too-wide': 'The angle is too big. Turn the beam back towards the wall.',
    'wrong-reading':
      'You chose the right zero. Now follow that scale until it meets the beam.',
  },
  badges: {
    finish: 'Harbour Light',
    bounceBack: 'Steady Hand',
    secure: 'Master Beam Keeper',
  },
  collectible: 'signal flag',
  recap: [
    'An angle measures turn, not the length of its rays.',
    'Put the centre on the vertex and the baseline along the starting ray.',
    'Read from the zero that meets the starting ray. An acute angle is less than 90°.',
  ],
  sceneNotes:
    'A dusk sky over the sea with a large semicircular protractor and two labelled scales. The harbour wall is the starting ray. The lamp beam can be dragged. When the angle is right the beam lights a boat.',
  controls(level) {
    if (level.mode === 'line-up')
      return [
        choice('centre', 'Put the centre mark on', {
          vertex: 'The vertex',
          middle: 'The middle of the wall',
          end: 'The far end of the wall',
        }),
        choice('baseline', 'Lay the baseline along', {
          ray: 'The starting ray (the wall)',
          beam: 'The other ray (the beam)',
        }),
        choice('zero', 'Read from the', zeroSides),
      ];
    if (level.mode === 'read')
      return [
        choice('zero', 'Read from the', zeroSides),
        range('reading', 'Angle to the boat', 0, 180, 5, '°'),
      ];
    return [range('beam', 'Turn the beam', 0, 180, 5, '°')];
  },
  evaluate(level, setup) {
    const { goal } = level;
    if (level.mode === 'line-up') {
      if (setup.centre !== 'vertex') return no('wrong-centre');
      if (setup.baseline !== 'ray') return no('wrong-baseline');
      return setup.zero === goal.ray ? yes : no('wrong-zero');
    }
    if (level.mode === 'read') {
      const angle = Number(goal.angle);
      const reading = Number(setup.reading);
      if (reading === angle)
        return setup.zero === goal.ray ? yes : no('wrong-zero');
      if (reading === 180 - angle) return no('other-scale');
      if (setup.zero !== goal.ray) return no('wrong-zero');
      return no(Math.abs(reading - angle) <= 5 ? 'near-miss' : 'wrong-reading');
    }
    const made = Number(setup.beam);
    const min = Number(goal.min);
    const max = Number(goal.max);
    if (made >= min && made <= max) return yes;
    if (180 - made >= min && 180 - made <= max) return no('other-scale');
    if (made === min - 5 || made === max + 5) return no('near-miss');
    return no(made < min ? 'too-narrow' : 'too-wide');
  },
  describe(level, setup) {
    const wall = `The starting ray points ${level.goal.ray}.`;
    const at = beamFromRight(level, setup);
    const marks = `The beam crosses ${at}° on the scale that starts on the right and ${180 - at}° on the scale that starts on the left.`;
    if (level.mode === 'line-up')
      return `${wall} The protractor needs to be fixed to the wall and the beam.`;
    return `${wall} ${marks}`;
  },
};
