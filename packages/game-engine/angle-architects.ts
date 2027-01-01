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

export const DIRECTIONS: Readonly<Record<string, string>> = {
  clockwise: 'Clockwise (the way clock hands go)',
  anticlockwise: 'Anticlockwise (the other way)',
};
export const AMOUNTS: Readonly<Record<string, string>> = {
  quarter: 'Quarter turn',
  half: 'Half turn',
  'three-quarter': 'Three-quarter turn',
  full: 'Full turn',
};
export const FACING: Readonly<Record<string, string>> = {
  north: 'North (up)',
  east: 'East (right)',
  south: 'South (down)',
  west: 'West (left)',
};
export const RELATIONSHIPS: Readonly<Record<string, string>> = {
  parallel: 'Parallel (always the same distance apart)',
  perpendicular: 'Perpendicular (meet at a right angle)',
  crossing: 'Crossing, but not at a right angle',
};
export const GAPS: Readonly<Record<string, string>> = {
  same: 'The gap stays the same all along',
  narrower: 'The gap gets narrower',
  wider: 'The gap gets wider',
};
export const FOLDS: Readonly<Record<string, string>> = {
  vertical: 'Down the middle (top to bottom)',
  horizontal: 'Across the middle (side to side)',
  diagonal: 'Corner to corner (diagonal)',
  none: 'It has no fold line',
};

export interface ShapeFacts {
  label: string;
  kind: '2d' | '3d';
  sides: number;
  faces: number;
  vertices: number;
  edges: number;
  rightAngles: number;
  symmetry: number;
  folds: readonly string[];
}

/** Regular 2D tiles and the solids used in the workshop. */
export const SHAPES: Readonly<Record<string, ShapeFacts>> = {
  square: {
    label: 'Square',
    kind: '2d',
    sides: 4,
    faces: 1,
    vertices: 4,
    edges: 4,
    rightAngles: 4,
    symmetry: 4,
    folds: ['vertical', 'horizontal', 'diagonal'],
  },
  rectangle: {
    label: 'Rectangle',
    kind: '2d',
    sides: 4,
    faces: 1,
    vertices: 4,
    edges: 4,
    rightAngles: 4,
    symmetry: 2,
    folds: ['vertical', 'horizontal'],
  },
  'equilateral-triangle': {
    label: 'Equilateral triangle',
    kind: '2d',
    sides: 3,
    faces: 1,
    vertices: 3,
    edges: 3,
    rightAngles: 0,
    symmetry: 3,
    folds: ['vertical', 'diagonal'],
  },
  'isosceles-triangle': {
    label: 'Isosceles triangle',
    kind: '2d',
    sides: 3,
    faces: 1,
    vertices: 3,
    edges: 3,
    rightAngles: 0,
    symmetry: 1,
    folds: ['vertical'],
  },
  'regular-pentagon': {
    label: 'Regular pentagon',
    kind: '2d',
    sides: 5,
    faces: 1,
    vertices: 5,
    edges: 5,
    rightAngles: 0,
    symmetry: 5,
    folds: ['vertical', 'diagonal'],
  },
  'regular-hexagon': {
    label: 'Regular hexagon',
    kind: '2d',
    sides: 6,
    faces: 1,
    vertices: 6,
    edges: 6,
    rightAngles: 0,
    symmetry: 6,
    folds: ['vertical', 'horizontal', 'diagonal'],
  },
  parallelogram: {
    label: 'Parallelogram',
    kind: '2d',
    sides: 4,
    faces: 1,
    vertices: 4,
    edges: 4,
    rightAngles: 0,
    symmetry: 0,
    folds: ['none'],
  },
  cube: {
    label: 'Cube',
    kind: '3d',
    sides: 0,
    faces: 6,
    vertices: 8,
    edges: 12,
    rightAngles: 4,
    symmetry: 4,
    folds: ['vertical', 'horizontal', 'diagonal'],
  },
  cuboid: {
    label: 'Cuboid',
    kind: '3d',
    sides: 0,
    faces: 6,
    vertices: 8,
    edges: 12,
    rightAngles: 4,
    symmetry: 2,
    folds: ['vertical', 'horizontal'],
  },
  'triangular-prism': {
    label: 'Triangular prism',
    kind: '3d',
    sides: 0,
    faces: 5,
    vertices: 6,
    edges: 9,
    rightAngles: 0,
    symmetry: 1,
    folds: ['vertical'],
  },
  'square-pyramid': {
    label: 'Square-based pyramid',
    kind: '3d',
    sides: 0,
    faces: 5,
    vertices: 5,
    edges: 8,
    rightAngles: 0,
    symmetry: 1,
    folds: ['vertical'],
  },
};

const optionsFor = (kind: string) =>
  Object.fromEntries(
    Object.entries(SHAPES)
      .filter(([, facts]) => facts.kind === kind)
      .map(([key, facts]) => [key, facts.label]),
  );

const turns = levelsFor('turns', 'turn');
const shapes2d = levelsFor('shapes', 'shape-2d');
const shapes3d = levelsFor('shapes', 'shape-3d');
const lines = levelsFor('lines', 'lines');
const symmetry = levelsFor('lines', 'symmetry');

export const angleArchitects: GameDefinition = {
  id: 'angle-architects',
  title: 'Angle Architects',
  genre: 'Building workshop puzzle',
  setting:
    'A sunny building workshop with a turning crane, shape tiles, ladders and roof blocks.',
  role: 'Apprentice architect',
  guide: {
    name: 'Mira',
    description:
      'a meerkat architect with a triangular set-square hat and a rolled-up plan',
  },
  intro: [
    'Hello, apprentice. I am Mira the meerkat. I build towers, roofs and reading dens.',
    'Every corner matters here. A right angle is a quarter turn, and my crane must turn the right way.',
    'Help me turn the crane, choose shape tiles and blocks, and line up beams that are parallel or perpendicular.',
  ],
  invitation: 'Pick up your set square',
  mission:
    'Build Mira’s workshop tower using right angles, turns, shapes and lines.',
  testLabel: 'Check the building',
  skills: [
    {
      id: 'turns',
      label: 'Use right angles and turns',
      objective:
        'Recognise right angles and make quarter, half and three-quarter turns clockwise and anticlockwise.',
      mechanic:
        'Turn the crane arm and count how many right angles are in the turn.',
      evidence:
        'Turns the specified way by the specified amount and names the new facing direction.',
    },
    {
      id: 'shapes',
      label: 'Describe 2D and 3D shapes',
      objective:
        'Describe flat shapes by sides, vertices and right angles, and solids by faces, vertices and edges.',
      mechanic: 'Build tiles and blocks and count their properties.',
      evidence:
        'Chooses a shape or solid and gives its correct sides or faces, vertices, edges and right angles.',
    },
    {
      id: 'lines',
      label: 'Spot parallel, perpendicular and symmetry',
      objective:
        'Identify parallel and perpendicular lines and lines of symmetry in shapes.',
      mechanic:
        'Line up ladder rails and rungs, then fold panels along a symmetry line.',
      evidence:
        'Sorts line pairs correctly and finds symmetry lines, including shapes with none.',
    },
  ],
  levels: [
    turns(
      {
        id: 'angle-architects-l1',
        stage: 2,
        name: 'Crane swings to sunrise',
        story:
          'Mira’s crane points north, up the yard. The sunrise bricks are to the east, on the right. “Turn clockwise to reach them.”',
        task: 'Turn the crane clockwise to face east. Choose the way, how far, how many right angles that is, and where it faces.',
        hints: [
          'Clockwise follows the hands of a clock: north, then east.',
          'North to east is one quarter of a whole turn.',
          'A clockwise quarter turn is 1 right angle, and the crane faces east.',
        ],
        success:
          '“One right angle, clockwise,” says Mira. “The crane faces the sunrise bricks.”',
        support:
          'Hold one arm up for north. Swing it to your right side for east. That swing is a quarter turn.',
      },
      { startFacing: 'north', targetFacing: 'east' },
      {
        direction: 'anticlockwise',
        amount: 'half',
        rightAngles: 2,
        facing: 'west',
      },
      {
        direction: 'clockwise',
        amount: 'quarter',
        rightAngles: 1,
        facing: 'east',
      },
    ),
    shapes2d(
      {
        id: 'angle-architects-l2',
        stage: 3,
        name: 'A five-sided window tile',
        story:
          '“This window tile is regular, so all its sides and angles match,” says Mira. “It has five sides.”',
        task: 'Build the regular pentagon tile. Choose its name, sides, vertices and right angles.',
        hints: [
          'Penta- means five, like the five sides of the tile.',
          'Vertices are the corners where sides meet. Count them round the tile.',
          'A regular pentagon has 5 sides, 5 vertices and 0 right angles.',
        ],
        success:
          '“Five sides, five vertices, no right angles,” says Mira, slotting in the tile.',
        support:
          'A right angle looks like the corner of a book. This tile’s corners are wider than that.',
      },
      { kind: '2d', ask: 'regular-pentagon' },
      { shape: 'square', sides: 4, vertices: 4, rightAngles: 4 },
      { shape: 'regular-pentagon', sides: 5, vertices: 5, rightAngles: 0 },
    ),
    lines(
      {
        id: 'angle-architects-l3',
        stage: 4,
        name: 'Ladder rails and rungs',
        story:
          'Mira leans a ladder against the tower. “The two rails never meet, and each rung meets a rail at a right angle.”',
        task: 'Set the rails, the rungs and the gap. Look just above one rung: how many right angles does it make with the two rails?',
        hints: [
          'Lines that never meet and stay the same distance apart are parallel.',
          'Lines that meet at a right angle are perpendicular.',
          'Parallel rails, perpendicular rungs, the same gap all along, and 2 right angles for one rung.',
        ],
        success:
          '“Parallel rails and perpendicular rungs,” says Mira. “Safe to climb.”',
        support:
          'Train tracks are parallel. The corner of a book shows perpendicular lines.',
      },
      { ask: 'ladder' },
      {
        railPair: 'crossing',
        rungJoin: 'crossing',
        gap: 'narrower',
        rightAngles: 0,
      },
      {
        railPair: 'parallel',
        rungJoin: 'perpendicular',
        gap: 'same',
        rightAngles: 2,
      },
    ),
    turns(
      {
        id: 'angle-architects-l4',
        stage: 4,
        name: 'Back against the clock',
        story:
          'The crane points east. A nest blocks the clockwise swing, so Mira says, “Turn anticlockwise to face north.”',
        task: 'Turn the crane anticlockwise to face north. Choose the way, how far, how many right angles that is, and where it faces.',
        hints: [
          'Anticlockwise is the opposite way to clock hands.',
          'East back to north is one quarter of a whole turn.',
          'An anticlockwise quarter turn is 1 right angle, and the crane faces north.',
        ],
        success:
          '“Anticlockwise, one right angle,” says Mira. “The nest is safe and we face north.”',
        support:
          'Point right for east. Swing your arm up for north. Going backwards round the clock is anticlockwise.',
      },
      { startFacing: 'east', targetFacing: 'north' },
      {
        direction: 'clockwise',
        amount: 'quarter',
        rightAngles: 1,
        facing: 'south',
      },
      {
        direction: 'anticlockwise',
        amount: 'quarter',
        rightAngles: 1,
        facing: 'north',
      },
    ),
    shapes3d(
      {
        id: 'angle-architects-l5',
        stage: 4,
        name: 'A roof block like a tent',
        story:
          '“This roof block is long like a tent,” says Mira. “It has triangle ends and rectangle sides.”',
        task: 'Choose the solid, then say how many faces, vertices and edges it has.',
        hints: [
          'A prism keeps the same shape all the way along. This one has triangle ends.',
          'Count the faces: 2 triangle ends and 3 rectangle sides.',
          'It is a triangular prism, with 5 faces, 6 vertices and 9 edges.',
        ],
        success:
          '“A triangular prism,” says Mira. “Five faces, six vertices, nine edges.”',
        support:
          'Edges are where two faces meet. Trace each one with a finger, including the long ridge.',
      },
      { kind: '3d', ask: 'triangular-prism' },
      { shape: 'cube', faces: 6, vertices: 8, edges: 12 },
      { shape: 'triangular-prism', faces: 5, vertices: 6, edges: 9 },
    ),
    turns(
      {
        id: 'angle-architects-l6',
        stage: 5,
        name: 'The long way round',
        story:
          'The crane points south. Mira grins: “Take the long way. Turn anticlockwise by three quarters of a turn.”',
        task: 'Turn anticlockwise by a three-quarter turn. Choose the way, how far, how many right angles that is, and where the crane faces.',
        hints: [
          'A three-quarter turn is three quarter turns joined together.',
          'Anticlockwise from south goes east, then north, then west.',
          'Three right angles anticlockwise from south leaves the crane facing west.',
        ],
        success:
          '“Three right angles the long way round,” laughs Mira. “West it is.”',
        support:
          'A quarter turn is 1 right angle. A half turn is 2. A three-quarter turn is 3.',
      },
      { startFacing: 'south', targetFacing: 'west' },
      {
        direction: 'clockwise',
        amount: 'quarter',
        rightAngles: 1,
        facing: 'west',
      },
      {
        direction: 'anticlockwise',
        amount: 'three-quarter',
        rightAngles: 3,
        facing: 'west',
      },
    ),
    symmetry(
      {
        id: 'angle-architects-l7',
        stage: 6,
        name: 'The slanted panel puzzle',
        story:
          '“This panel looks balanced, but check carefully,” warns Mira. “Its opposite sides are parallel and it leans over, with no right angles. Two sides are long and two are short.”',
        task: 'Choose the panel shape, say how many lines of symmetry it has, and choose its fold line.',
        hints: [
          'A leaning four-sided shape with opposite sides parallel is a parallelogram.',
          'Try folding it in your mind. The slanted corners never land exactly on each other.',
          'It is a parallelogram, with 0 lines of symmetry and no fold line.',
        ],
        success:
          '“No symmetry at all,” says Mira. “A leaning parallelogram like this one can look balanced and still not fold in half.”',
        support:
          'A shape has a line of symmetry only if folding there makes the two halves match exactly.',
      },
      { ask: 'parallelogram' },
      { shape: 'rectangle', symmetryLines: 2, fold: 'vertical' },
      { shape: 'parallelogram', symmetryLines: 0, fold: 'none' },
    ),
    {
      id: 'angle-architects-l8',
      stage: 7,
      skill: 'shapes',
      mode: 'structure',
      name: 'Two roofs for the tower',
      story:
        '“The tower needs a roof block with exactly five faces,” says Mira. “There is more than one roof that fits. Predict which ones could work, then build one.”',
      task: 'Choose a roof block with exactly 5 faces, and give its faces, vertices and edges correctly.',
      goal: { kind: '3d', faces: 5 },
      start: { shape: 'cube', faces: 6, vertices: 8, edges: 12 },
      solution: { shape: 'triangular-prism', faces: 5, vertices: 6, edges: 9 },
      hints: [
        'Count faces first. A cube and a cuboid each have six.',
        'A tent-shaped prism and a square-based pyramid both have five faces.',
        'Try a triangular prism with 5 faces, 6 vertices and 9 edges — or the pyramid.',
      ],
      success: 'The tent roof sits snugly on the tower.',
      support:
        'List the solids by faces: cube 6, cuboid 6, triangular prism 5, square-based pyramid 5.',
    },
  ],
  reviews: [
    turns(
      {
        id: 'angle-architects-r1',
        stage: 4,
        name: 'Half turn to the gate',
        story:
          'The crane points west, but the gate is behind it to the east. “Turn clockwise by a half turn,” says Mira.',
        task: 'Turn clockwise by a half turn to face east. Choose the way, how far, how many right angles that is, and where it faces.',
        hints: [
          'Facing the opposite way is a half turn.',
          'A half turn is two quarter turns joined together.',
          'A clockwise half turn is 2 right angles, and the crane faces east.',
        ],
        success:
          '“Two right angles, half a turn,” says Mira. “East, towards the gate.”',
        support: 'A half turn always faces you the opposite way.',
      },
      { startFacing: 'west', targetFacing: 'east' },
      {
        direction: 'anticlockwise',
        amount: 'quarter',
        rightAngles: 1,
        facing: 'south',
      },
      {
        direction: 'clockwise',
        amount: 'half',
        rightAngles: 2,
        facing: 'east',
      },
    ),
    shapes3d(
      {
        id: 'angle-architects-r2',
        stage: 4,
        name: 'Pyramid on the plan',
        story:
          'Mira unrolls a plan. “This block has a square base and triangle sides that meet at a point.”',
        task: 'Choose the solid, then say how many faces, vertices and edges it has.',
        hints: [
          'Triangle sides meeting at a point make a pyramid.',
          'Count the faces: 1 square base and 4 triangles.',
          'It is a square-based pyramid, with 5 faces, 5 vertices and 8 edges.',
        ],
        success:
          '“A square-based pyramid,” says Mira. “Five faces, five vertices, eight edges.”',
        support:
          'The point at the top is a vertex too. Do not forget to count it.',
      },
      { kind: '3d', ask: 'square-pyramid' },
      { shape: 'triangular-prism', faces: 5, vertices: 6, edges: 9 },
      { shape: 'square-pyramid', faces: 5, vertices: 5, edges: 8 },
    ),
    symmetry(
      {
        id: 'angle-architects-r3',
        stage: 4,
        name: 'Fold the gable',
        story:
          'The gable over the door is a triangle with two matching sides. “Fold it so the sides land on each other,” says Mira.',
        task: 'Choose the gable shape, say how many lines of symmetry it has, and choose its fold line.',
        hints: [
          'A triangle with two matching sides is isosceles.',
          'The fold goes from the top point down to the middle of the base.',
          'It is an isosceles triangle, with 1 line of symmetry, folded down the middle.',
        ],
        success:
          '“One fold, straight down the middle,” says Mira. “The gable matches.”',
        support:
          'Matching sides fold onto each other. The fold line splits the shape into mirror halves.',
      },
      { ask: 'isosceles-triangle' },
      { shape: 'parallelogram', symmetryLines: 0, fold: 'none' },
      { shape: 'isosceles-triangle', symmetryLines: 1, fold: 'vertical' },
    ),
  ],
  bonus: turns(
    {
      id: 'angle-architects-bonus',
      stage: 8,
      name: 'Sunset swing',
      story:
        'The crane points north. “One last swing,” says Mira. “Clockwise, three quarters of a turn, to watch the sunset in the west.”',
      task: 'Turn clockwise by a three-quarter turn to face west. Choose the way, how far, how many right angles that is, and where it faces.',
      hints: [
        'Clockwise from north goes east, then south, then west.',
        'Three quarter turns make a three-quarter turn.',
        'Three right angles clockwise from north faces west.',
      ],
      success:
        '“Three right angles clockwise,” sighs Mira happily. “Sunset in the west.”',
      support:
        'A three-quarter turn one way lands in the same place as a quarter turn the other way — but the way round is different.',
    },
    { startFacing: 'north', targetFacing: 'west' },
    {
      direction: 'anticlockwise',
      amount: 'quarter',
      rightAngles: 1,
      facing: 'west',
    },
    {
      direction: 'clockwise',
      amount: 'three-quarter',
      rightAngles: 3,
      facing: 'west',
    },
  ),
  badges: {
    finish: 'Workshop Finisher',
    bounceBack: 'Measure-Twice Star',
    secure: 'Angle Architect',
  },
  collectible: 'brass corner bracket',
  recap: [
    'A quarter turn is 1 right angle, a half turn is 2, and a three-quarter turn is 3. Clockwise follows clock hands.',
    'Count sides and vertices on flat shapes, and faces, vertices and edges on solids.',
    'Parallel lines stay the same distance apart. Perpendicular lines meet at a right angle. Some shapes, like a leaning parallelogram with long and short sides, have no lines of symmetry.',
  ],
  sceneNotes:
    'The crane arm turns on a compass disc, tiles and blocks show their counted properties, ladder rails and rungs line up, and panels show their fold line.',
  controls: (level) => {
    const all: Record<string, Control> = {
      direction: choice('direction', 'Which way to turn?', DIRECTIONS),
      amount: choice('amount', 'How far to turn?', AMOUNTS),
      rightAngles: range(
        'rightAngles',
        'Right angles in the turn or shape',
        0,
        4,
      ),
      facing: choice('facing', 'The crane faces…', FACING),
      shape: choice(
        'shape',
        level.mode === 'symmetry' || level.mode === 'design-frame'
          ? 'Panel shape'
          : level.goal.kind === '3d'
            ? 'Which solid is it?'
            : 'Tile shape',
        level.mode === 'symmetry' || level.mode === 'design-frame'
          ? Object.fromEntries(
              [
                'square',
                'rectangle',
                'equilateral-triangle',
                'isosceles-triangle',
                'parallelogram',
              ].map((key) => [key, SHAPES[key].label]),
            )
          : optionsFor(String(level.goal.kind ?? '2d')),
      ),
      sides: range('sides', 'Sides', 3, 6),
      faces: range('faces', 'Faces', 3, 8),
      vertices:
        level.goal.kind === '3d'
          ? range('vertices', 'Vertices', 4, 10)
          : range('vertices', 'Vertices', 3, 6),
      edges: range('edges', 'Edges', 6, 14),
      railPair: choice('railPair', 'The two ladder rails are…', RELATIONSHIPS),
      rungJoin: choice('rungJoin', 'A rung meets a rail…', RELATIONSHIPS),
      gap: choice('gap', 'Gap between the rails', GAPS),
      symmetryLines: range('symmetryLines', 'Lines of symmetry', 0, 6),
      fold: choice('fold', 'Fold line', FOLDS),
    };
    return Object.keys(level.start).map((key) => all[key]);
  },
  evaluate: (level, setup) => {
    const want = level.solution;
    if (level.mode === 'design-frame') {
      const facts = SHAPES[String(setup.shape)];
      if (!facts || facts.symmetry === 0) return no('design-no-symmetry');
      if (
        Number(setup.symmetryLines) !== facts.symmetry ||
        Number(setup.rightAngles) !== facts.rightAngles
      )
        return no('design-counts');
      if (setup.fold === 'none') return no('design-has-fold');
      if (!facts.folds.includes(String(setup.fold))) return no('design-fold');
      return yes;
    }
    if (level.mode === 'structure') {
      const facts = SHAPES[String(setup.shape)];
      const isRoof =
        setup.shape === 'triangular-prism' || setup.shape === 'square-pyramid';
      if (!isRoof)
        return no(Number(setup.faces) === 5 ? 'roof-shape' : 'finale-faces');
      if (Number(setup.faces) !== 5) return no('finale-faces');
      if (!facts || Number(setup.vertices) !== facts.vertices)
        return no('count-vertices');
      if (Number(setup.edges) !== facts.edges) return no('count-edges');
      return yes;
    }
    if (level.mode === 'turn') {
      if (setup.direction !== want.direction) return no('turn-direction');
      if (setup.amount !== want.amount) return no('turn-amount');
      if (setup.rightAngles !== want.rightAngles)
        return no('right-angle-count');
      if (setup.facing !== want.facing) return no('facing-way');
      return yes;
    }
    if (level.mode === 'shape-2d') {
      if (setup.shape !== want.shape) return no('shape-name');
      if (setup.sides !== want.sides) return no('count-sides');
      if (setup.vertices !== want.vertices) return no('count-vertices');
      if (setup.rightAngles !== want.rightAngles) return no('square-corners');
      return yes;
    }
    if (level.mode === 'shape-3d') {
      if (setup.shape !== want.shape) return no('solid-name');
      if (setup.faces !== want.faces) return no('count-faces');
      if (setup.vertices !== want.vertices) return no('count-vertices');
      if (setup.edges !== want.edges) return no('count-edges');
      return yes;
    }
    if (level.mode === 'lines') {
      if (setup.railPair !== want.railPair)
        return no(
          setup.railPair === 'perpendicular'
            ? 'parallel-perpendicular-swap'
            : 'parallel-lines',
        );
      if (setup.rungJoin !== want.rungJoin)
        return no(
          setup.rungJoin === 'parallel'
            ? 'parallel-perpendicular-swap'
            : 'perpendicular-lines',
        );
      if (setup.gap !== want.gap) return no('parallel-gap');
      if (setup.rightAngles !== want.rightAngles) return no('square-corners');
      return yes;
    }
    if (setup.shape !== want.shape) return no('shape-name');
    if (setup.symmetryLines !== want.symmetryLines) return no('symmetry-count');
    if (setup.fold !== want.fold) return no('fold-line');
    return yes;
  },
  describe: (level, setup) => {
    if (level.mode === 'turn')
      return `The crane starts facing ${mid(FACING[String(level.goal.startFacing)] ?? 'north')}. You turn it ${mid(DIRECTIONS[String(setup.direction)] ?? 'one way')} by a ${mid(AMOUNTS[String(setup.amount)] ?? 'turn')}, which you say is ${setup.rightAngles} right angles, and you say it faces ${mid(FACING[String(setup.facing)] ?? 'somewhere')}.`;
    if (level.mode === 'shape-2d')
      return `Your tile is a ${mid(SHAPES[String(setup.shape)]?.label ?? 'shape')} with ${setup.sides} sides, ${setup.vertices} vertices and ${setup.rightAngles} right angles.`;
    if (level.mode === 'shape-3d' || level.mode === 'structure')
      return `Your block is a ${mid(SHAPES[String(setup.shape)]?.label ?? 'solid')} with ${setup.faces} faces, ${setup.vertices} vertices and ${setup.edges} edges.`;
    if (level.mode === 'lines')
      return `The ladder rails: ${mid(RELATIONSHIPS[String(setup.railPair)] ?? 'lined up')}. Where a rung meets a rail: ${mid(RELATIONSHIPS[String(setup.rungJoin)] ?? 'a join')}. Between the rails: ${mid(GAPS[String(setup.gap)] ?? 'the gap is set')}. One rung makes ${setup.rightAngles} right angles with the rails.`;
    return `Your panel is a ${mid(SHAPES[String(setup.shape)]?.label ?? 'shape')} with ${setup.symmetryLines} lines of symmetry. ${setup.fold === 'none' ? 'You say it has no fold line' : `Its fold line goes ${mid(FOLDS[String(setup.fold)] ?? 'somewhere')}`}${'rightAngles' in setup ? `, and it has ${setup.rightAngles} right angles` : ''}.`;
  },
  misconceptions: {
    'turn-direction':
      '“That is the other way round,” says Mira. “Clockwise follows the clock hands; anticlockwise goes against them. I asked for one special way.”',
    'turn-amount':
      '“How far did the crane swing?” asks Mira. “A quarter, a half and a three-quarter turn all land differently.”',
    'right-angle-count':
      '“Count the right angles,” says Mira. “A quarter turn is 1 right angle, a half turn is 2, and a three-quarter turn is 3.”',
    'square-corners':
      '“Look at each corner,” says Mira. “A right angle is a square corner, like the corner of a book. How many are there?”',
    'facing-way':
      '“Check where the crane points now,” says Mira. “North is up, east is right, south is down and west is left.”',
    'shape-name':
      '“That name belongs to a different shape,” says Mira. “Count the sides and look at the corners.”',
    'count-sides':
      '“Count the sides slowly,” says Mira. “Touch each straight side as you count.”',
    'count-vertices':
      '“Vertices are the corners where edges or sides meet,” says Mira. “Count every corner, including the top point.”',
    'solid-name':
      '“Look at the faces,” says Mira. “Triangle ends, a square base, or square faces all tell you the solid’s name.”',
    'count-faces':
      '“Count every flat face,” says Mira. “Do not forget the base underneath.”',
    'count-edges':
      '“Edges are where two faces meet,” says Mira. “Trace them one by one.”',
    'parallel-perpendicular-swap':
      '“Those two words have swapped places,” says Mira. “Parallel lines never meet. Perpendicular lines meet at a right angle.”',
    'parallel-lines':
      '“The rails must never meet,” says Mira. “Rails that cross would make a very wobbly ladder. They should be parallel.”',
    'perpendicular-lines':
      '“A rung must meet the rail at a right angle,” says Mira. “That is what perpendicular means.”',
    'parallel-gap':
      '“Parallel lines stay the same distance apart all along,” says Mira. “The gap does not get narrower or wider.”',
    'symmetry-count':
      '“Count the fold lines that make the halves match exactly,” says Mira. “Some shapes have none at all.”',
    'fold-line':
      '“That fold does not make the halves match,” says Mira. “Picture folding the panel and see where the corners land.”',
    'roof-shape':
      '“You wrote five faces, but that block does not have five faces,” says Mira. “Choose a block that really has five.”',
    'finale-faces':
      '“The tower roof must have exactly five faces,” says Mira. “Count the faces of each block again.”',
  },
  successLine: (level, setup) =>
    level.mode === 'structure' && setup.shape === 'square-pyramid'
      ? 'The pyramid roof points proudly at the sky.'
      : level.success,
  compareEndings: {
    buttonLabel: 'Build the other roof',
    prompt:
      'Predict first: which other block also has exactly five faces? Then build that roof, with its own vertices and edges.',
    reflection:
      'Both roofs have five faces. Why do they have different numbers of vertices and edges?',
    isDifferent: (first, second) => first.shape !== second.shape,
    initialSetup: (first) => ({ ...first }),
    describeEnding: (_level, setup) =>
      setup.shape === 'square-pyramid'
        ? 'Square-based pyramid roof · 5 faces, 5 vertices, 8 edges'
        : 'Triangular prism roof · 5 faces, 6 vertices, 9 edges',
  },
  design: {
    id: 'angle-architects-design',
    stage: 7,
    skill: 'lines',
    mode: 'design-frame',
    name: 'Design a folding panel',
    story:
      '“Design your own panel for the tower door,” says Mira. “It must fold exactly in half along a line of symmetry.”',
    task: 'Choose a panel shape with at least 1 line of symmetry. Give its lines of symmetry and right angles correctly, and choose a fold line that works.',
    goal: { ask: 'panel' },
    start: {
      shape: 'parallelogram',
      symmetryLines: 0,
      rightAngles: 0,
      fold: 'none',
    },
    solution: {
      shape: 'rectangle',
      symmetryLines: 2,
      rightAngles: 4,
      fold: 'vertical',
    },
    hints: [
      'Pick a shape that folds so the two halves match exactly.',
      'A rectangle has 2 lines of symmetry and 4 right angles.',
      'Try a rectangle folded down the middle — or invent a different panel.',
    ],
    success:
      '“A panel that folds exactly in half,” says Mira. “Your own design, built on symmetry.”',
    support:
      'Square, rectangle, equilateral triangle and isosceles triangle panels can all fold in half. This leaning parallelogram cannot.',
  },
  designMisconceptions: {
    'design-no-symmetry':
      '“That panel cannot fold exactly in half,” says Mira. “Choose a shape with at least one line of symmetry.”',
    'design-has-fold':
      '“That panel does have a fold line,” says Mira. “Picture folding it so both halves match, then pick that line.”',
    'design-counts':
      '“Check your counts for that shape,” says Mira. “How many lines of symmetry and right angles does it really have?”',
    'design-fold':
      '“That fold does not make the halves match for this shape,” says Mira. “Try a different fold line.”',
  },
};
