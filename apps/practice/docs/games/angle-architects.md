# Angle Architects

Generated from `../../packages/game-engine/angle-architects.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Building workshop puzzle
- **Setting:** A sunny building workshop with a turning crane, shape tiles, ladders and roof blocks.
- **Player role:** Apprentice architect
- **Guide:** Mira, a meerkat architect with a triangular set-square hat and a rolled-up plan
- **Mission:** Build Mira’s workshop tower using right angles, turns, shapes and lines.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Hello, apprentice. I am Mira the meerkat. I build towers, roofs and reading dens.
>
> Every corner matters here. A right angle is a quarter turn, and my crane must turn the right way.
>
> Help me turn the crane, choose shape tiles and blocks, and line up beams that are parallel or perpendicular.

## Educational mapping

| Skill                                     | Learning objective                                                                                 | Mechanic                                                                | Evidence                                                                                         |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Use right angles and turns                | Recognise right angles and make quarter, half and three-quarter turns clockwise and anticlockwise. | Turn the crane arm and count how many right angles are in the turn.     | Turns the specified way by the specified amount and names the new facing direction.              |
| Describe 2D and 3D shapes                 | Describe flat shapes by sides, vertices and right angles, and solids by faces, vertices and edges. | Build tiles and blocks and count their properties.                      | Chooses a shape or solid and gives its correct sides or faces, vertices, edges and right angles. |
| Spot parallel, perpendicular and symmetry | Identify parallel and perpendicular lines and lines of symmetry in shapes.                         | Line up ladder rails and rungs, then fold panels along a symmetry line. | Sorts line pairs correctly and finds symmetry lines, including shapes with none.                 |

## Scene

The crane arm turns on a compass disc, tiles and blocks show their counted properties, ladder rails and rungs line up, and panels show their fold line.

## Levels

### Crane swings to sunrise

Tutorial (stage 2). Skill: Use right angles and turns. ID: `angle-architects-l1`.

**Mira says:** Mira’s crane points north, up the yard. The sunrise bricks are to the east, on the right. “Turn clockwise to reach them.”

**Player instruction:** Turn the crane clockwise to face east. Choose the way, how far, how many right angles that is, and where it faces.

- **Which way to turn?:** Clockwise (the way clock hands go) / Anticlockwise (the other way)
- **How far to turn?:** Quarter turn / Half turn / Three-quarter turn / Full turn
- **Right angles in the turn or shape:** 0 to 4 in steps of 1
- **The crane faces…:** North (up) / East (right) / South (down) / West (left)

**Starting setup:** Which way to turn?: Anticlockwise (the other way); How far to turn?: Half turn; Right angles in the turn or shape: 2; The crane faces…: West (left)

**A correct setup:** Which way to turn?: Clockwise (the way clock hands go); How far to turn?: Quarter turn; Right angles in the turn or shape: 1; The crane faces…: East (right)

**When it works:** “One right angle, clockwise,” says Mira. “The crane faces the sunrise bricks.”

**Hints, one at a time:**

1. Clockwise follows the hands of a clock: north, then east.
2. North to east is one quarter of a whole turn.
3. A clockwise quarter turn is 1 right angle, and the crane faces east.

**Another way to picture it:** Hold one arm up for north. Swing it to your right side for east. That swing is a quarter turn.

### A five-sided window tile

Guided exploration (stage 3). Skill: Describe 2D and 3D shapes. ID: `angle-architects-l2`.

**Mira says:** “This window tile is regular, so all its sides and angles match,” says Mira. “It has five sides.”

**Player instruction:** Build the regular pentagon tile. Choose its name, sides, vertices and right angles.

- **Tile shape:** Square / Rectangle / Equilateral triangle / Isosceles triangle / Regular pentagon / Regular hexagon / Parallelogram
- **Sides:** 3 to 6 in steps of 1
- **Vertices:** 3 to 6 in steps of 1
- **Right angles in the turn or shape:** 0 to 4 in steps of 1

**Starting setup:** Tile shape: Square; Sides: 4; Vertices: 4; Right angles in the turn or shape: 4

**A correct setup:** Tile shape: Regular pentagon; Sides: 5; Vertices: 5; Right angles in the turn or shape: 0

**When it works:** “Five sides, five vertices, no right angles,” says Mira, slotting in the tile.

**Hints, one at a time:**

1. Penta- means five, like the five sides of the tile.
2. Vertices are the corners where sides meet. Count them round the tile.
3. A regular pentagon has 5 sides, 5 vertices and 0 right angles.

**Another way to picture it:** A right angle looks like the corner of a book. This tile’s corners are wider than that.

### Ladder rails and rungs

Challenge (stage 4). Skill: Spot parallel, perpendicular and symmetry. ID: `angle-architects-l3`.

**Mira says:** Mira leans a ladder against the tower. “The two rails never meet, and each rung meets a rail at a right angle.”

**Player instruction:** Set the rails, the rungs and the gap. Look just above one rung: how many right angles does it make with the two rails?

- **The two ladder rails are…:** Parallel (always the same distance apart) / Perpendicular (meet at a right angle) / Crossing, but not at a right angle
- **A rung meets a rail…:** Parallel (always the same distance apart) / Perpendicular (meet at a right angle) / Crossing, but not at a right angle
- **Gap between the rails:** The gap stays the same all along / The gap gets narrower / The gap gets wider
- **Right angles in the turn or shape:** 0 to 4 in steps of 1

**Starting setup:** The two ladder rails are…: Crossing, but not at a right angle; A rung meets a rail…: Crossing, but not at a right angle; Gap between the rails: The gap gets narrower; Right angles in the turn or shape: 0

**A correct setup:** The two ladder rails are…: Parallel (always the same distance apart); A rung meets a rail…: Perpendicular (meet at a right angle); Gap between the rails: The gap stays the same all along; Right angles in the turn or shape: 2

**When it works:** “Parallel rails and perpendicular rungs,” says Mira. “Safe to climb.”

**Hints, one at a time:**

1. Lines that never meet and stay the same distance apart are parallel.
2. Lines that meet at a right angle are perpendicular.
3. Parallel rails, perpendicular rungs, the same gap all along, and 2 right angles for one rung.

**Another way to picture it:** Train tracks are parallel. The corner of a book shows perpendicular lines.

### Back against the clock

Challenge (stage 4). Skill: Use right angles and turns. ID: `angle-architects-l4`.

**Mira says:** The crane points east. A nest blocks the clockwise swing, so Mira says, “Turn anticlockwise to face north.”

**Player instruction:** Turn the crane anticlockwise to face north. Choose the way, how far, how many right angles that is, and where it faces.

- **Which way to turn?:** Clockwise (the way clock hands go) / Anticlockwise (the other way)
- **How far to turn?:** Quarter turn / Half turn / Three-quarter turn / Full turn
- **Right angles in the turn or shape:** 0 to 4 in steps of 1
- **The crane faces…:** North (up) / East (right) / South (down) / West (left)

**Starting setup:** Which way to turn?: Clockwise (the way clock hands go); How far to turn?: Quarter turn; Right angles in the turn or shape: 1; The crane faces…: South (down)

**A correct setup:** Which way to turn?: Anticlockwise (the other way); How far to turn?: Quarter turn; Right angles in the turn or shape: 1; The crane faces…: North (up)

**When it works:** “Anticlockwise, one right angle,” says Mira. “The nest is safe and we face north.”

**Hints, one at a time:**

1. Anticlockwise is the opposite way to clock hands.
2. East back to north is one quarter of a whole turn.
3. An anticlockwise quarter turn is 1 right angle, and the crane faces north.

**Another way to picture it:** Point right for east. Swing your arm up for north. Going backwards round the clock is anticlockwise.

### A roof block like a tent

Challenge (stage 4). Skill: Describe 2D and 3D shapes. ID: `angle-architects-l5`.

**Mira says:** “This roof block is long like a tent,” says Mira. “It has triangle ends and rectangle sides.”

**Player instruction:** Choose the solid, then say how many faces, vertices and edges it has.

- **Which solid is it?:** Cube / Cuboid / Triangular prism / Square-based pyramid
- **Faces:** 3 to 8 in steps of 1
- **Vertices:** 4 to 10 in steps of 1
- **Edges:** 6 to 14 in steps of 1

**Starting setup:** Which solid is it?: Cube; Faces: 6; Vertices: 8; Edges: 12

**A correct setup:** Which solid is it?: Triangular prism; Faces: 5; Vertices: 6; Edges: 9

**When it works:** “A triangular prism,” says Mira. “Five faces, six vertices, nine edges.”

**Hints, one at a time:**

1. A prism keeps the same shape all the way along. This one has triangle ends.
2. Count the faces: 2 triangle ends and 3 rectangle sides.
3. It is a triangular prism, with 5 faces, 6 vertices and 9 edges.

**Another way to picture it:** Edges are where two faces meet. Trace each one with a finger, including the long ridge.

### The long way round

Problem-solving mission (stage 5). Skill: Use right angles and turns. ID: `angle-architects-l6`.

**Mira says:** The crane points south. Mira grins: “Take the long way. Turn anticlockwise by three quarters of a turn.”

**Player instruction:** Turn anticlockwise by a three-quarter turn. Choose the way, how far, how many right angles that is, and where the crane faces.

- **Which way to turn?:** Clockwise (the way clock hands go) / Anticlockwise (the other way)
- **How far to turn?:** Quarter turn / Half turn / Three-quarter turn / Full turn
- **Right angles in the turn or shape:** 0 to 4 in steps of 1
- **The crane faces…:** North (up) / East (right) / South (down) / West (left)

**Starting setup:** Which way to turn?: Clockwise (the way clock hands go); How far to turn?: Quarter turn; Right angles in the turn or shape: 1; The crane faces…: West (left)

**A correct setup:** Which way to turn?: Anticlockwise (the other way); How far to turn?: Three-quarter turn; Right angles in the turn or shape: 3; The crane faces…: West (left)

**When it works:** “Three right angles the long way round,” laughs Mira. “West it is.”

**Hints, one at a time:**

1. A three-quarter turn is three quarter turns joined together.
2. Anticlockwise from south goes east, then north, then west.
3. Three right angles anticlockwise from south leaves the crane facing west.

**Another way to picture it:** A quarter turn is 1 right angle. A half turn is 2. A three-quarter turn is 3.

### The slanted panel puzzle

Advanced mission (stage 6). Skill: Spot parallel, perpendicular and symmetry. ID: `angle-architects-l7`.

**Mira says:** “This panel looks balanced, but check carefully,” warns Mira. “Its opposite sides are parallel and it leans over, with no right angles. Two sides are long and two are short.”

**Player instruction:** Choose the panel shape, say how many lines of symmetry it has, and choose its fold line.

- **Panel shape:** Square / Rectangle / Equilateral triangle / Isosceles triangle / Parallelogram
- **Lines of symmetry:** 0 to 6 in steps of 1
- **Fold line:** Down the middle (top to bottom) / Across the middle (side to side) / Corner to corner (diagonal) / It has no fold line

**Starting setup:** Panel shape: Rectangle; Lines of symmetry: 2; Fold line: Down the middle (top to bottom)

**A correct setup:** Panel shape: Parallelogram; Lines of symmetry: 0; Fold line: It has no fold line

**When it works:** “No symmetry at all,” says Mira. “A leaning parallelogram like this one can look balanced and still not fold in half.”

**Hints, one at a time:**

1. A leaning four-sided shape with opposite sides parallel is a parallelogram.
2. Try folding it in your mind. The slanted corners never land exactly on each other.
3. It is a parallelogram, with 0 lines of symmetry and no fold line.

**Another way to picture it:** A shape has a line of symmetry only if folding there makes the two halves match exactly.

### Two roofs for the tower

Final challenge (stage 7). Skill: Describe 2D and 3D shapes. ID: `angle-architects-l8`.

**Mira says:** “The tower needs a roof block with exactly five faces,” says Mira. “There is more than one roof that fits. Predict which ones could work, then build one.”

**Player instruction:** Choose a roof block with exactly 5 faces, and give its faces, vertices and edges correctly.

- **Which solid is it?:** Cube / Cuboid / Triangular prism / Square-based pyramid
- **Faces:** 3 to 8 in steps of 1
- **Vertices:** 4 to 10 in steps of 1
- **Edges:** 6 to 14 in steps of 1

**Starting setup:** Which solid is it?: Cube; Faces: 6; Vertices: 8; Edges: 12

**A correct setup:** Which solid is it?: Triangular prism; Faces: 5; Vertices: 6; Edges: 9

**When it works:** The tent roof sits snugly on the tower.

**Hints, one at a time:**

1. Count faces first. A cube and a cuboid each have six.
2. A tent-shaped prism and a square-based pyramid both have five faces.
3. Try a triangular prism with 5 faces, 6 vertices and 9 edges — or the pyramid.

**Another way to picture it:** List the solids by faces: cube 6, cuboid 6, triangular prism 5, square-based pyramid 5.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Half turn to the gate

Challenge (stage 4). Skill: Use right angles and turns. ID: `angle-architects-r1`.

**Mira says:** The crane points west, but the gate is behind it to the east. “Turn clockwise by a half turn,” says Mira.

**Player instruction:** Turn clockwise by a half turn to face east. Choose the way, how far, how many right angles that is, and where it faces.

- **Which way to turn?:** Clockwise (the way clock hands go) / Anticlockwise (the other way)
- **How far to turn?:** Quarter turn / Half turn / Three-quarter turn / Full turn
- **Right angles in the turn or shape:** 0 to 4 in steps of 1
- **The crane faces…:** North (up) / East (right) / South (down) / West (left)

**Starting setup:** Which way to turn?: Anticlockwise (the other way); How far to turn?: Quarter turn; Right angles in the turn or shape: 1; The crane faces…: South (down)

**A correct setup:** Which way to turn?: Clockwise (the way clock hands go); How far to turn?: Half turn; Right angles in the turn or shape: 2; The crane faces…: East (right)

**When it works:** “Two right angles, half a turn,” says Mira. “East, towards the gate.”

**Hints, one at a time:**

1. Facing the opposite way is a half turn.
2. A half turn is two quarter turns joined together.
3. A clockwise half turn is 2 right angles, and the crane faces east.

**Another way to picture it:** A half turn always faces you the opposite way.

### Pyramid on the plan

Challenge (stage 4). Skill: Describe 2D and 3D shapes. ID: `angle-architects-r2`.

**Mira says:** Mira unrolls a plan. “This block has a square base and triangle sides that meet at a point.”

**Player instruction:** Choose the solid, then say how many faces, vertices and edges it has.

- **Which solid is it?:** Cube / Cuboid / Triangular prism / Square-based pyramid
- **Faces:** 3 to 8 in steps of 1
- **Vertices:** 4 to 10 in steps of 1
- **Edges:** 6 to 14 in steps of 1

**Starting setup:** Which solid is it?: Triangular prism; Faces: 5; Vertices: 6; Edges: 9

**A correct setup:** Which solid is it?: Square-based pyramid; Faces: 5; Vertices: 5; Edges: 8

**When it works:** “A square-based pyramid,” says Mira. “Five faces, five vertices, eight edges.”

**Hints, one at a time:**

1. Triangle sides meeting at a point make a pyramid.
2. Count the faces: 1 square base and 4 triangles.
3. It is a square-based pyramid, with 5 faces, 5 vertices and 8 edges.

**Another way to picture it:** The point at the top is a vertex too. Do not forget to count it.

### Fold the gable

Challenge (stage 4). Skill: Spot parallel, perpendicular and symmetry. ID: `angle-architects-r3`.

**Mira says:** The gable over the door is a triangle with two matching sides. “Fold it so the sides land on each other,” says Mira.

**Player instruction:** Choose the gable shape, say how many lines of symmetry it has, and choose its fold line.

- **Panel shape:** Square / Rectangle / Equilateral triangle / Isosceles triangle / Parallelogram
- **Lines of symmetry:** 0 to 6 in steps of 1
- **Fold line:** Down the middle (top to bottom) / Across the middle (side to side) / Corner to corner (diagonal) / It has no fold line

**Starting setup:** Panel shape: Parallelogram; Lines of symmetry: 0; Fold line: It has no fold line

**A correct setup:** Panel shape: Isosceles triangle; Lines of symmetry: 1; Fold line: Down the middle (top to bottom)

**When it works:** “One fold, straight down the middle,” says Mira. “The gable matches.”

**Hints, one at a time:**

1. A triangle with two matching sides is isosceles.
2. The fold goes from the top point down to the middle of the base.
3. It is an isosceles triangle, with 1 line of symmetry, folded down the middle.

**Another way to picture it:** Matching sides fold onto each other. The fold line splits the shape into mirror halves.

## Bonus mission

Unlocked when every skill is secure.

### Sunset swing

Bonus mission (stage 8). Skill: Use right angles and turns. ID: `angle-architects-bonus`.

**Mira says:** The crane points north. “One last swing,” says Mira. “Clockwise, three quarters of a turn, to watch the sunset in the west.”

**Player instruction:** Turn clockwise by a three-quarter turn to face west. Choose the way, how far, how many right angles that is, and where it faces.

- **Which way to turn?:** Clockwise (the way clock hands go) / Anticlockwise (the other way)
- **How far to turn?:** Quarter turn / Half turn / Three-quarter turn / Full turn
- **Right angles in the turn or shape:** 0 to 4 in steps of 1
- **The crane faces…:** North (up) / East (right) / South (down) / West (left)

**Starting setup:** Which way to turn?: Anticlockwise (the other way); How far to turn?: Quarter turn; Right angles in the turn or shape: 1; The crane faces…: West (left)

**A correct setup:** Which way to turn?: Clockwise (the way clock hands go); How far to turn?: Three-quarter turn; Right angles in the turn or shape: 3; The crane faces…: West (left)

**When it works:** “Three right angles clockwise,” sighs Mira happily. “Sunset in the west.”

**Hints, one at a time:**

1. Clockwise from north goes east, then south, then west.
2. Three quarter turns make a three-quarter turn.
3. Three right angles clockwise from north faces west.

**Another way to picture it:** A three-quarter turn one way lands in the same place as a quarter turn the other way — but the way round is different.

## Compare endings

**Build the other roof** · Predict first: which other block also has exactly five faces? Then build that roof, with its own vertices and edges.

Both roofs have five faces. Why do they have different numbers of vertices and edges?

## Design your own

This experiment and the ending comparison keep the original result and award no XP.

### Design a folding panel

Unscored design challenge. Skill: Spot parallel, perpendicular and symmetry. ID: `angle-architects-design`.

**Mira says:** “Design your own panel for the tower door,” says Mira. “It must fold exactly in half along a line of symmetry.”

**Player instruction:** Choose a panel shape with at least 1 line of symmetry. Give its lines of symmetry and right angles correctly, and choose a fold line that works.

- **Panel shape:** Square / Rectangle / Equilateral triangle / Isosceles triangle / Parallelogram
- **Lines of symmetry:** 0 to 6 in steps of 1
- **Right angles in the turn or shape:** 0 to 4 in steps of 1
- **Fold line:** Down the middle (top to bottom) / Across the middle (side to side) / Corner to corner (diagonal) / It has no fold line

**Starting setup:** Panel shape: Parallelogram; Lines of symmetry: 0; Right angles in the turn or shape: 0; Fold line: It has no fold line

**A correct setup:** Panel shape: Rectangle; Lines of symmetry: 2; Right angles in the turn or shape: 4; Fold line: Down the middle (top to bottom)

**When it works:** “A panel that folds exactly in half,” says Mira. “Your own design, built on symmetry.”

**Hints, one at a time:**

1. Pick a shape that folds so the two halves match exactly.
2. A rectangle has 2 lines of symmetry and 4 right angles.
3. Try a rectangle folded down the middle — or invent a different panel.

**Another way to picture it:** Square, rectangle, equilateral triangle and isosceles triangle panels can all fold in half. This leaning parallelogram cannot.

## Feedback for each misconception

- `turn-direction`: “That is the other way round,” says Mira. “Clockwise follows the clock hands; anticlockwise goes against them. I asked for one special way.”
- `turn-amount`: “How far did the crane swing?” asks Mira. “A quarter, a half and a three-quarter turn all land differently.”
- `right-angle-count`: “Count the right angles,” says Mira. “A quarter turn is 1 right angle, a half turn is 2, and a three-quarter turn is 3.”
- `square-corners`: “Look at each corner,” says Mira. “A right angle is a square corner, like the corner of a book. How many are there?”
- `facing-way`: “Check where the crane points now,” says Mira. “North is up, east is right, south is down and west is left.”
- `shape-name`: “That name belongs to a different shape,” says Mira. “Count the sides and look at the corners.”
- `count-sides`: “Count the sides slowly,” says Mira. “Touch each straight side as you count.”
- `count-vertices`: “Vertices are the corners where edges or sides meet,” says Mira. “Count every corner, including the top point.”
- `solid-name`: “Look at the faces,” says Mira. “Triangle ends, a square base, or square faces all tell you the solid’s name.”
- `count-faces`: “Count every flat face,” says Mira. “Do not forget the base underneath.”
- `count-edges`: “Edges are where two faces meet,” says Mira. “Trace them one by one.”
- `parallel-perpendicular-swap`: “Those two words have swapped places,” says Mira. “Parallel lines never meet. Perpendicular lines meet at a right angle.”
- `parallel-lines`: “The rails must never meet,” says Mira. “Rails that cross would make a very wobbly ladder. They should be parallel.”
- `perpendicular-lines`: “A rung must meet the rail at a right angle,” says Mira. “That is what perpendicular means.”
- `parallel-gap`: “Parallel lines stay the same distance apart all along,” says Mira. “The gap does not get narrower or wider.”
- `symmetry-count`: “Count the fold lines that make the halves match exactly,” says Mira. “Some shapes have none at all.”
- `fold-line`: “That fold does not make the halves match,” says Mira. “Picture folding the panel and see where the corners land.”
- `roof-shape`: “You wrote five faces, but that block does not have five faces,” says Mira. “Choose a block that really has five.”
- `finale-faces`: “The tower roof must have exactly five faces,” says Mira. “Count the faces of each block again.”
- `design-no-symmetry`: “That panel cannot fold exactly in half,” says Mira. “Choose a shape with at least one line of symmetry.”
- `design-has-fold`: “That panel does have a fold line,” says Mira. “Picture folding it so both halves match, then pick that line.”
- `design-counts`: “Check your counts for that shape,” says Mira. “How many lines of symmetry and right angles does it really have?”
- `design-fold`: “That fold does not make the halves match for this shape,” says Mira. “Try a different fold line.”

## Rewards and recap

- **Workshop Finisher:** finish the mission.
- **Measure-Twice Star:** solve a level after a test that did not work.
- **Angle Architect:** make every skill secure.
- One brass corner bracket is collected for each level.

- A quarter turn is 1 right angle, a half turn is 2, and a three-quarter turn is 3. Clockwise follows clock hands.
- Count sides and vertices on flat shapes, and faces, vertices and edges on solids.
- Parallel lines stay the same distance apart. Perpendicular lines meet at a right angle. Some shapes, like a leaning parallelogram with long and short sides, have no lines of symmetry.
