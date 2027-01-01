import { mid } from './words';
import { levelsFor } from './level';
import {
  choice,
  no,
  range,
  yes,
  type Control,
  type GameDefinition,
} from './types';

const NAMES: Readonly<Record<string, string>> = {
  triangle: 'Triangle',
  square: 'Square',
  rectangle: 'Rectangle',
  pentagon: 'Pentagon',
  hexagon: 'Hexagon',
};
const SOLIDS: Readonly<Record<string, string>> = {
  cube: 'Cube',
  cuboid: 'Cuboid',
  sphere: 'Sphere',
  cylinder: 'Cylinder',
  cone: 'Cone',
};
const RULES: Readonly<Record<string, string>> = {
  curved: 'By straight and curved sides',
  sides: 'By number of sides',
  colour: 'By colour',
  size: 'By size',
};
const FOLDS: Readonly<Record<string, string>> = {
  vertical: 'Down the middle (top to bottom)',
  horizontal: 'Across the middle (side to side)',
  diagonal: 'Corner to corner',
  none: 'It has no fold line',
};
const DIRECTIONS: Readonly<Record<string, string>> = {
  clockwise: 'Clockwise (the way clock hands go)',
  anticlockwise: 'Anticlockwise (the other way)',
};
const AMOUNTS: Readonly<Record<string, string>> = {
  quarter: 'Quarter turn',
  half: 'Half turn',
  full: 'Full turn',
};
const FACING: Readonly<Record<string, string>> = {
  north: 'North (up)',
  east: 'East (right)',
  south: 'South (down)',
  west: 'West (left)',
};
const PLACES: Readonly<Record<string, string>> = {
  left: "On Tilly's left",
  right: "On Tilly's right",
  above: 'Above Tilly',
  below: 'Below Tilly',
  between: 'Between the two flowers',
};

const shapes = levelsFor('shapes', 'build');
const solid = levelsFor('shapes', 'solid');
const sort = levelsFor('sort', 'sort');
const fold = levelsFor('sort', 'fold');
const turn = levelsFor('turns', 'turn');
const place = levelsFor('turns', 'place');

export const turningTileYard: GameDefinition = {
  id: 'turning-tile-yard',
  title: 'The Turning Tile Yard',
  genre: 'Shape and turning yard',
  setting: 'A sunny tiled yard with shape tiles, hoops and a turning disc.',
  role: 'Tile yard helper',
  guide: {
    name: 'Tilly',
    description: 'a slow, wise tortoise who loves shapes and turning games',
  },
  intro: [
    'Hello. I am Tilly the tortoise. I move slowly, so I notice every shape.',
    'My yard is full of tiles. Some have straight sides and some are curvy.',
    'Help me build tiles, sort them into hoops and turn to face my lettuce.',
  ],
  mission: 'Tidy the tile yard and turn Tilly towards her lettuce.',
  testLabel: 'Check the tiles',
  skills: [
    {
      id: 'shapes',
      label: 'Know shapes and solids',
      objective:
        'Count sides and corners of flat shapes and name solids like a cube, sphere and cone.',
      mechanic: 'Build a tile with the right number of sides and corners.',
      evidence:
        'Builds and names shapes and solids using sides, corners and faces.',
    },
    {
      id: 'sort',
      label: 'Sort and fold shapes',
      objective:
        'Sort shapes by straight or curved sides and by number of sides, and find a fold line.',
      mechanic: 'Put tiles into hoops and fold a butterfly pattern in half.',
      evidence: 'Sorts by the right rule and finds the matching fold line.',
    },
    {
      id: 'turns',
      label: 'Turn and use position words',
      objective:
        'Make quarter, half and full turns clockwise and anticlockwise, and use left, right, above, below and between.',
      mechanic: 'Turn Tilly on her disc and place a tile on the grid.',
      evidence:
        'Turns the right way by the right amount and places tiles correctly.',
    },
  ],
  levels: [
    shapes(
      {
        id: 'y2sh-square-tile',
        stage: 2,
        name: 'A square stepping tile',
        story:
          'Tilly says, “I need a square tile to step on. All its sides are the same length.”',
        task: 'Build a square tile. Choose its sides, its corners and its name.',
        hints: [
          'Count the sides of a square: top, bottom, left and right.',
          'A corner is where two sides meet. A square has four corners.',
          'Four equal sides and four corners make a square.',
        ],
        success: '“A perfect square,” says Tilly, stepping on it slowly.',
        support: 'Trace a square with your finger. Count each side as you go.',
      },
      { ask: 'square' },
      { sides: 3, vertices: 3, name: 'triangle' },
      { sides: 4, vertices: 4, name: 'square' },
    ),
    sort(
      {
        id: 'y2sh-straight-curved',
        stage: 3,
        name: 'Straight sides or curvy?',
        story:
          'Tilly has 8 tiles. Five have only straight sides. Three have a curved side.',
        task: 'Sort the tiles into the hoops. How many go in each hoop, and what is the sorting rule?',
        hints: [
          'A circle is all curved. A square is all straight.',
          'Five tiles have only straight sides.',
          'Five straight-sided tiles and three curved tiles make 8 tiles.',
        ],
        success:
          '“Five straight and three curvy,” says Tilly. “Lovely and tidy.”',
        support:
          'Run your finger round each tile. Does it bend, or is it straight?',
      },
      {
        straight: 5,
        curved: 3,
        labelA: 'Straight sides',
        labelB: 'Curved side',
      },
      { groupA: 3, groupB: 5, rule: 'colour' },
      { groupA: 5, groupB: 3, rule: 'curved' },
    ),
    turn(
      {
        id: 'y2sh-quarter-turn',
        stage: 4,
        name: 'Lettuce to the east',
        story:
          'Tilly faces north, up the yard. Her lettuce is to the east, on the right.',
        task: 'Turn Tilly to face the lettuce. Choose the way to turn, how far, and where she faces at the end.',
        hints: [
          'Clock hands go from north to east. That way is clockwise.',
          'North to east is one quarter of a whole turn.',
          'Turn clockwise by a quarter turn and Tilly faces east.',
        ],
        success:
          '“Crunch!” says Tilly. “A quarter turn clockwise found my lettuce.”',
        support:
          'Stand up and face forwards. Turn to your right side. That is a quarter turn.',
      },
      { startFacing: 'north', target: 'east' },
      { direction: 'anticlockwise', amount: 'half', facing: 'west' },
      { direction: 'clockwise', amount: 'quarter', facing: 'east' },
    ),
    solid(
      {
        id: 'y2sh-cube',
        stage: 4,
        name: 'The dice-shaped block',
        story:
          'Tilly finds a block like a dice. “Every face is a square, and all the faces are the same.”',
        task: 'Choose the solid and say how many flat faces it has.',
        hints: [
          'A ball shape rolls. This block sits flat and does not roll.',
          'Count the faces: top, bottom, front, back, left and right.',
          'It is a cube, and a cube has 6 square faces.',
        ],
        success: '“A cube with six faces,” says Tilly. “Just like a dice.”',
        support: 'Hold a dice. Touch and count each flat face one by one.',
      },
      { ask: 'cube' },
      { solid: 'sphere', faces: 0 },
      { solid: 'cube', faces: 6 },
    ),
    sort(
      {
        id: 'y2sh-sort-sides',
        stage: 4,
        name: 'Triangles in this hoop',
        story: 'Tilly has 7 tiles. Three are triangles. Four have four sides.',
        task: 'Sort the tiles into the hoops. How many go in each hoop, and what is the sorting rule?',
        hints: [
          'Triangles have three sides.',
          'Squares and rectangles have four sides.',
          'Three triangles and four four-sided tiles make 7 tiles.',
        ],
        success:
          '“Three triangles, four four-sided tiles,” says Tilly. “Sorted by sides.”',
        support: 'Count the sides of each tile before you choose its hoop.',
      },
      { straight: 3, curved: 4, labelA: '3 sides', labelB: '4 sides' },
      { groupA: 4, groupB: 3, rule: 'size' },
      { groupA: 3, groupB: 4, rule: 'sides' },
    ),
    shapes(
      {
        id: 'y2sh-hexagon',
        stage: 5,
        name: 'A six-sided garden tile',
        story:
          '“The bees like this tile,” says Tilly. “It has the same shape as their honeycomb cells.”',
        task: 'Build a hexagon tile. Choose its sides, its corners and its name.',
        hints: [
          'A hexagon has more sides than a pentagon.',
          'Count round the honeycomb cell: one, two, three, four, five, six.',
          'Six sides and six corners make a hexagon.',
        ],
        success:
          '“Six sides, six corners,” hums Tilly. “A hexagon for the bees.”',
        support: 'Sides and corners come in pairs on these tiles. Count both.',
      },
      { ask: 'hexagon' },
      { sides: 5, vertices: 5, name: 'pentagon' },
      { sides: 6, vertices: 6, name: 'hexagon' },
    ),
    fold(
      {
        id: 'y2sh-butterfly-fold',
        stage: 6,
        name: 'The butterfly pattern',
        story:
          'A butterfly tile has matching wings. Its spots come in pairs: each spot on one wing has a partner on the other wing.',
        task: 'Choose the fold line that makes the wings match, and say how many pairs of spots there are.',
        hints: [
          'Fold the butterfly so one wing lands on the other wing.',
          'The fold goes from the head down to the tail.',
          'Fold down the middle. There are 3 pairs of matching spots.',
        ],
        success:
          '“The wings match exactly,” says Tilly. “That fold line is just right.”',
        support:
          'Fold a paper heart in half. The two sides match along the fold.',
      },
      { ask: 'butterfly' },
      { fold: 'horizontal', pairs: 6 },
      { fold: 'vertical', pairs: 3 },
    ),
    turn(
      {
        id: 'y2sh-half-turn',
        stage: 7,
        name: 'Turn right round for home',
        story:
          'Tilly faces north, but home is behind her to the south. “Turn me round, but go the anticlockwise way.”',
        task: 'Turn Tilly to face home. Choose the way to turn, how far, and where she faces at the end.',
        hints: [
          'Home is behind Tilly, so she must turn halfway round.',
          'Anticlockwise is the way clock hands do not go.',
          'An anticlockwise half turn from north faces south.',
        ],
        success: '“Home at last,” yawns Tilly. “A half turn did it.”',
        support:
          'Face a door, then turn to face the opposite wall. That is a half turn.',
      },
      { startFacing: 'north', target: 'south' },
      { direction: 'clockwise', amount: 'quarter', facing: 'east' },
      { direction: 'anticlockwise', amount: 'half', facing: 'south' },
    ),
  ],
  reviews: [
    solid(
      {
        id: 'y2sh-shapes-review',
        stage: 4,
        name: 'The rolling ball',
        story:
          'Tilly nudges a ball and it rolls away. “It has no flat faces and no edges at all.”',
        task: 'Choose the solid, and say how many faces and edges it has.',
        hints: [
          'This solid is round all over, like a ball.',
          'A round ball shape has no flat faces to count.',
          'It is a sphere, with 0 faces and 0 edges.',
        ],
        success: '“A sphere,” says Tilly. “Round and round it rolls.”',
        support: 'A cube sits still. A sphere rolls in every direction.',
      },
      { ask: 'sphere' },
      { solid: 'cube', faces: 6, edges: 12 },
      { solid: 'sphere', faces: 0, edges: 0 },
    ),
    sort(
      {
        id: 'y2sh-sort-review',
        stage: 4,
        name: 'Hoops by the gate',
        story:
          'By the gate are 6 tiles. Two have a curved side and four have only straight sides.',
        task: 'Sort the tiles into the hoops. How many go in each hoop, and what is the sorting rule?',
        hints: [
          'Look for tiles with a bendy, curved side.',
          'Only two tiles are curvy.',
          'Four straight-sided tiles and two curved tiles make 6 tiles.',
        ],
        success: '“Four straight, two curvy,” says Tilly. “The gate is tidy.”',
        support: 'Circles and half-circles have curved sides.',
      },
      {
        straight: 4,
        curved: 2,
        labelA: 'Straight sides',
        labelB: 'Curved side',
      },
      { groupA: 2, groupB: 4, rule: 'colour' },
      { groupA: 4, groupB: 2, rule: 'curved' },
    ),
    place(
      {
        id: 'y2sh-turns-review',
        stage: 4,
        name: 'A star on Tilly’s left',
        story:
          'Tilly faces you, so her left is on your right. “Put the star tile on my left, in the middle row.”',
        task: 'Choose the position words, then put the star in the right column and row of the grid.',
        hints: [
          'Tilly faces you, so her left hand is on your right side.',
          'The middle row is row 2.',
          'Tilly’s left is column 3 from your side, in row 2.',
        ],
        success: '“On my left,” says Tilly. “You remembered I am facing you.”',
        support:
          'Face a friend and wave your left hand. It is on their right side.',
      },
      { ask: 'left' },
      { place: 'right', column: 1, row: 2 },
      { place: 'left', column: 3, row: 2 },
    ),
  ],
  bonus: solid(
    {
      id: 'y2sh-bonus',
      stage: 8,
      name: 'The long parcel block',
      story:
        'Tilly finds a block like a long parcel. “Its faces are rectangles, and it is longer than a cube.”',
      task: 'Choose the solid, and say how many faces and edges it has.',
      hints: [
        'A cube has square faces. This block is stretched out long.',
        'Count the faces: top, bottom, front, back and two ends.',
        'It is a cuboid, with 6 faces and 12 edges.',
      ],
      success:
        '“A cuboid!” says Tilly. “Six faces and twelve edges. Splendid.”',
      support: 'A cereal box is a cuboid. Count its faces and edges at home.',
    },
    { ask: 'cuboid' },
    { solid: 'cylinder', faces: 3, edges: 2 },
    { solid: 'cuboid', faces: 6, edges: 12 },
  ),
  misconceptions: {
    'count-sides':
      '“Count the sides slowly,” says Tilly. “Touch each straight side as you count.”',
    'count-corners':
      '“Corners are where sides meet,” says Tilly. “They are not the same as sides, so count them too.”',
    'shape-name':
      '“That name belongs to a different shape,” says Tilly. “Count the sides, then look at how long they are.”',
    'wrong-solid':
      '“Feel the solid in your mind,” says Tilly. “Does it roll, slide, or sit flat?”',
    'count-faces':
      '“Count the flat faces one by one,” says Tilly. “A sphere has none at all.”',
    'count-edges':
      '“Edges are where two faces meet,” says Tilly. “Trace them with a finger.”',
    'sort-count':
      '“Count the tiles in each hoop again,” says Tilly. “Every tile must go in a hoop.”',
    'sort-rule':
      '“What did we sort by?” asks Tilly. “Look at the sides of the tiles, not their colours.”',
    'fold-line':
      '“That fold does not make the wings match,” says Tilly. “Fold head to tail, down the middle.”',
    'spot-pairs':
      '“Count pairs, not single spots,” says Tilly. “One spot on each wing makes a pair.”',
    'turn-direction':
      '“That is the other way round,” says Tilly. “Clockwise follows the clock hands.”',
    'quarter-not-half':
      '“That was a half turn,” says Tilly. “A quarter turn only goes to the next side.”',
    'turn-amount':
      '“How far did I turn?” asks Tilly. “A quarter, a half and a full turn all land differently.”',
    'facing-way':
      '“Check where my nose points now,” says Tilly. “North is up, east is right, south is down and west is left.”',
    'position-word':
      '“Remember, I am facing you,” says Tilly. “My left is on your right.”',
    'grid-place':
      '“The star is in the wrong square,” says Tilly. “Check the column and the row.”',
  },
  badges: {
    finish: 'Tile Yard Finisher',
    bounceBack: 'Slow-and-Steady Star',
    secure: 'Shape and Turning Expert',
  },
  collectible: 'painted tile',
  recap: [
    'Count sides and corners. A triangle has 3, a square has 4, a pentagon has 5 and a hexagon has 6.',
    'Sort shapes by their sides, and fold a pattern so the two halves match.',
    'A quarter turn faces the next side. A half turn faces the opposite way. Clockwise follows the clock hands.',
  ],
  sceneNotes:
    'Tiles are built with the chosen sides and corners, hoops fill with the chosen counts, a butterfly shows its fold line, and Tilly turns on a compass disc.',
  controls: (level) => {
    const all: Record<string, Control> = {
      sides: range('sides', 'Sides on the tile', 3, 8),
      vertices: range('vertices', 'Corners on the tile', 3, 8),
      name: choice('name', 'Name of the tile', NAMES),
      solid: choice('solid', 'Which solid is it?', SOLIDS),
      faces: range('faces', 'Flat faces', 0, 8),
      edges: range('edges', 'Edges', 0, 12),
      groupA: range(
        'groupA',
        `Tiles in the ${level.goal.labelA ?? 'first'} hoop`,
        0,
        8,
      ),
      groupB: range(
        'groupB',
        `Tiles in the ${level.goal.labelB ?? 'second'} hoop`,
        0,
        8,
      ),
      rule: choice('rule', 'Sorting rule', RULES),
      fold: choice('fold', 'Fold line', FOLDS),
      pairs: range('pairs', 'Pairs of spots', 0, 6),
      direction: choice('direction', 'Which way to turn?', DIRECTIONS),
      amount: choice('amount', 'How far to turn?', AMOUNTS),
      facing: choice('facing', 'Tilly faces…', FACING),
      place: choice('place', 'Where does the star go?', PLACES),
      column: range('column', 'Column (1 is on your left)', 1, 3),
      row: range('row', 'Row (1 is at the top)', 1, 3),
    };
    return Object.keys(level.start).map((key) => all[key]);
  },
  evaluate: (level, setup) => {
    const want = level.solution;
    if (level.mode === 'build') {
      if (setup.sides !== want.sides) return no('count-sides');
      if (setup.vertices !== want.vertices) return no('count-corners');
      if (setup.name !== want.name) return no('shape-name');
      return yes;
    }
    if (level.mode === 'solid') {
      if (setup.solid !== want.solid) return no('wrong-solid');
      if (setup.faces !== want.faces) return no('count-faces');
      if ('edges' in want && setup.edges !== want.edges)
        return no('count-edges');
      return yes;
    }
    if (level.mode === 'sort') {
      if (setup.groupA !== want.groupA || setup.groupB !== want.groupB)
        return no('sort-count');
      if (setup.rule !== want.rule) return no('sort-rule');
      return yes;
    }
    if (level.mode === 'fold') {
      if (setup.fold !== want.fold) return no('fold-line');
      if (setup.pairs !== want.pairs) return no('spot-pairs');
      return yes;
    }
    if (level.mode === 'place') {
      if (setup.place !== want.place) return no('position-word');
      if (setup.column !== want.column || setup.row !== want.row)
        return no('grid-place');
      return yes;
    }
    if (setup.direction !== want.direction) return no('turn-direction');
    if (setup.amount !== want.amount)
      return no(
        setup.amount === 'half' && want.amount === 'quarter'
          ? 'quarter-not-half'
          : 'turn-amount',
      );
    if (setup.facing !== want.facing) return no('facing-way');
    return yes;
  },
  describe: (level, setup) => {
    if (level.mode === 'build')
      return `The tile you have built has ${setup.sides} sides and ${setup.vertices} corners. You call it a ${mid(NAMES[String(setup.name)] ?? 'shape')}.`;
    if (level.mode === 'solid') {
      const edges = 'edges' in setup ? ` and ${setup.edges} edges` : '';
      return `You have chosen a ${mid(SOLIDS[String(setup.solid)] ?? 'solid')} with ${setup.faces} flat faces${edges}.`;
    }
    if (level.mode === 'sort')
      return `The hoop marked “${level.goal.labelA}” holds ${setup.groupA} tiles and the hoop marked “${level.goal.labelB}” holds ${setup.groupB} tiles. Your sorting rule is: ${mid(RULES[String(setup.rule)] ?? 'not chosen')}.`;
    if (level.mode === 'fold')
      return `${setup.fold === 'none' ? 'You say the butterfly has no fold line' : `The butterfly fold line goes ${mid(FOLDS[String(setup.fold)] ?? 'somewhere')}`}. You count ${setup.pairs} pairs of spots.`;
    if (level.mode === 'place')
      return `The star tile goes ${mid(PLACES[String(setup.place)] ?? 'somewhere')}, in column ${setup.column} and row ${setup.row} of the grid. Tilly faces you.`;
    return `Tilly starts facing ${mid(FACING[String(level.goal.startFacing)] ?? 'north')}. You turn her ${mid(DIRECTIONS[String(setup.direction)] ?? '')} by a ${mid(AMOUNTS[String(setup.amount)] ?? 'turn')}, and you say she faces ${mid(FACING[String(setup.facing)] ?? 'somewhere')}.`;
  },
};
