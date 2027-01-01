# The Mosaic Ferry

Generated from `../../packages/game-engine/mosaic-ferry.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Adaptive construction puzzle
- **Setting:** A sunlit river ferry workshop carrying ceramic tiles, printing blocks and reels of copper edging between enamel-plaque landings.
- **Player role:** Sign maker
- **Guide:** Pipiri, a green day gecko with a rolled paper measure tucked under one arm
- **Mission:** Cover each enamel plaque without waste, trace its exposed copper rim, and remake the final sign using less copper.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> A square covers a patch. A strip follows an edge.
>
> Can you make a sign for every stop along our river?

## Educational mapping

| Skill                               | Learning objective                                                                                  | Mechanic                                                                                  | Evidence                                                                               |
| ----------------------------------- | --------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Measure a surface in blocks and cm² | Stamp a grid, set the number of impressions and label the area in square centimetres.               | Stamp plaques with single and double printing blocks, turning blocks to fit whole groups. | Covers every cell once, orders the right number of presses and labels the area in cm². |
| Build a specified area              | Arrange unit squares into rectangles or multi-row shapes with fixed totals and constraints.         | Stretch a rectangle or adjust three left-aligned rows using an exact tile stock.          | Uses every tile once and satisfies every shape and mounting constraint.                |
| Measure the exposed boundary        | Count horizontal and vertical exposed edges and redesign a frame to save copper while keeping area. | Lay horizontal and vertical copper strips around rectangles and recessed plaques.         | Counts recessed edges accurately and remakes a plaque within the copper limit.         |

## Scene

A top-down sunlit teak workshop floating on a calm teal river. Plaques show crisp 1 cm × 1 cm ceramic tiles, distinct diagonal-hatched copper edging with arrowheads, landmark art outside the grid, and a matching 3D tabletop diorama.

## Levels

### Reed Pier

Tutorial (stage 2). Skill: Measure a surface in blocks and cm². ID: `mosaic-ferry-l1`.

**Pipiri says:** One press paints one little square. Try a row and see where the next press lands.

**Player instruction:** Cover the raft sign with square stamps. Set the number of presses, then label the painted area.

- **Number of presses:** 0 to 36 in steps of 1
- **Painted area:** 0 to 36 in steps of 1
- **Area label:** Choose a unit / cm / cm²

**Starting setup:** Number of presses: 0; Painted area: 0; Area label: Choose a unit

**A correct setup:** Number of presses: 8; Painted area: 8; Area label: cm²

**When it works:** Eight presses covered eight square centimetres.

**Hints, one at a time:**

1. Count the spaces between the lines.
2. There are four spaces in each row.
3. Make two groups of four and use square centimetres.

**Another way to picture it:** Separate the rows into two strips of four and slide them back together.

### Twin Posts

Guided exploration (stage 3). Skill: Measure the exposed boundary. ID: `mosaic-ferry-l2`.

**Pipiri says:** Copper goes round the sign. Run a finger along the outside with me.

**Player instruction:** Lay the sideways strips, then the upright strips. Cut one length equal to both sets together.

- **Horizontal copper:** 0 to 24 cm in steps of 1
- **Vertical copper:** 0 to 16 cm in steps of 1
- **Total copper cut:** 0 to 40 cm in steps of 1

**Starting setup:** Horizontal copper: 0 cm; Vertical copper: 0 cm; Total copper cut: 0 cm

**A correct setup:** Horizontal copper: 10 cm; Vertical copper: 4 cm; Total copper cut: 14 cm

**When it works:** Four sides, one loop, fourteen centimetres.

**Hints, one at a time:**

1. Follow the outside only.
2. Top and bottom match. Left and right match.
3. Lay two fives and two twos, then add.

**Another way to picture it:** Unfold the boundary into four end-to-end pieces with matching end symbols.

### Shell Bank

Challenge (stage 4). Skill: Measure a surface in blocks and cm². ID: `mosaic-ferry-l3`.

**Pipiri says:** I joined two little shells into one stamp. Has the board changed size?

**Player instruction:** Cover the board with double stamps. Put the area in square centimetres on the delivery label.

- **Number of presses:** 0 to 36 in steps of 1
- **Painted area:** 0 to 36 in steps of 1
- **Area label:** Choose a unit / cm / cm²

**Starting setup:** Number of presses: 2; Painted area: 2; Area label: Choose a unit

**A correct setup:** Number of presses: 8; Painted area: 16; Area label: cm²

**When it works:** Eight pairs covered sixteen squares.

**Hints, one at a time:**

1. Find a pair in the top row.
2. Two pairs fit across. Count all four rows.
3. Eight pairs give eight groups of two square centimetres.

**Another way to picture it:** Lift one transparent stamp and reveal its two single-square footprints.

### Kite Jetty

Challenge (stage 4). Skill: Build a specified area. ID: `mosaic-ferry-l4`.

**Pipiri says:** Our plaque has to lie sideways beneath that kite. We can use every tile.

**Player instruction:** Build a rectangle wider than it is tall. Use all 18 tiles exactly once.

- **Plaque width:** 2 to 6 cm in steps of 1
- **Plaque height:** 2 to 5 cm in steps of 1

**Starting setup:** Plaque width: 4 cm; Plaque height: 4 cm

**A correct setup:** Plaque width: 6 cm; Plaque height: 3 cm

**When it works:** Three rows of six, and the tray is empty.

**Hints, one at a time:**

1. Share the tiles into equal rows.
2. Try three rows.
3. Share eighteen among three rows. Give each row six.

**Another way to picture it:** Deal tiles into three trays one round at a time until all 18 are placed.

### Crab Cove

Problem-solving mission (stage 5). Skill: Measure the exposed boundary. ID: `mosaic-ferry-l5`.

**Pipiri says:** The crab likes its little doorway. Our copper has to follow it all the way in and out.

**Player instruction:** Repair the order. Follow every exposed edge, including both shelves inside the notch.

- **Horizontal copper:** 0 to 24 cm in steps of 1
- **Vertical copper:** 0 to 16 cm in steps of 1
- **Total copper cut:** 0 to 40 cm in steps of 1

**Starting setup:** Horizontal copper: 10 cm; Vertical copper: 6 cm; Total copper cut: 16 cm

**A correct setup:** Horizontal copper: 16 cm; Vertical copper: 6 cm; Total copper cut: 22 cm

**When it works:** The two shelves needed six extra centimetres.

**Hints, one at a time:**

1. Start at the top right and follow each turn.
2. Each shelf is five minus two centimetres.
3. Add two threes to the two fives. Keep six upright centimetres.

**Another way to picture it:** Unfold the two shelves separately onto a ruler, with a triangle at each matching corner.

### Palm Bend

Problem-solving mission (stage 5). Skill: Measure a surface in blocks and cm². ID: `mosaic-ferry-l6`.

**Pipiri says:** The printer says ten presses. Why do I still see bare wood when I try them sideways?

**Player instruction:** Turn the block if needed. Cover the plaque with whole prints and label the painted area.

- **Number of presses:** 0 to 36 in steps of 1
- **Painted area:** 0 to 36 in steps of 1
- **Area label:** Choose a unit / cm / cm²
- **Block direction:** Across / Down

**Starting setup:** Number of presses: 0; Painted area: 0; Area label: Choose a unit; Block direction: Across

**A correct setup:** Number of presses: 10; Painted area: 30; Area label: cm²; Block direction: Down

**When it works:** Ten presses, three squares each. Turning the block made them fit.

**Hints, one at a time:**

1. Find the strip left bare.
2. Which side divides evenly into threes?
3. Stamp downwards twice in each of five columns. Count three squares per stamp.

**Another way to picture it:** Compare one column split into two threes beside one row split into three and two.

### Step Falls

Advanced mission (stage 6). Skill: Build a specified area. ID: `mosaic-ferry-l7`.

**Pipiri says:** Give the water a new ledge on every row. How many different waterfalls could we make?

**Player instruction:** Make the base six tiles wide. Each row must be wider than the one above. Use all 13 tiles. One design is enough.

- **Top row tiles:** 1 to 6 in steps of 1
- **Middle row tiles:** 1 to 6 in steps of 1
- **Base row tiles:** 1 to 6 in steps of 1

**Starting setup:** Top row tiles: 3; Middle row tiles: 3; Base row tiles: 6

**A correct setup:** Top row tiles: 2; Middle row tiles: 5; Base row tiles: 6

**When it works:** Each ledge sticks out. Both designs use thirteen squares.

**Hints, one at a time:**

1. Reserve six for the base.
2. Split seven between two unequal rows, both shorter than six.
3. Try two at the top and five in the middle.

**Another way to picture it:** Lock six tiles in a base tray and slide a divider across seven more tiles to explore pairs.

### Lantern Quay

Final challenge (stage 7). Skill: Measure the exposed boundary. ID: `mosaic-ferry-l8`.

**Pipiri says:** The lantern needs a small loop of copper too. Can we spare some without losing a single tile?

**Player instruction:** Remake all 12 tiles into a rectangle wider than it is tall. Use at most 14 cm of edging. Set the new cut and show how much of the original 16 cm is left.

- **Plaque width:** 2 to 6 cm in steps of 1
- **Plaque height:** 2 to 5 cm in steps of 1
- **New edging cut:** 0 to 24 cm in steps of 1
- **Copper saved:** 0 to 16 cm in steps of 1

**Starting setup:** Plaque width: 6 cm; Plaque height: 2 cm; New edging cut: 16 cm; Copper saved: 0 cm

**A correct setup:** Plaque width: 4 cm; Plaque height: 3 cm; New edging cut: 14 cm; Copper saved: 2 cm

**When it works:** Same twelve squares. Two centimetres saved!

**Hints, one at a time:**

1. Keep the tray total fixed.
2. Try three rows of four.
3. Add four, three, four and three. Take that length from sixteen.

**Another way to picture it:** Pair old and new tiles one to one. Straighten both boundaries onto the same ruler.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Sandbar

Challenge (stage 4). Skill: Measure a surface in blocks and cm². ID: `mosaic-ferry-r1`.

**Pipiri says:** A shorter block has arrived.

**Player instruction:** Cover the 6 × 3 plaque with a 2 × 1 stamp and label the area.

- **Number of presses:** 0 to 36 in steps of 1
- **Painted area:** 0 to 36 in steps of 1
- **Area label:** Choose a unit / cm / cm²
- **Block direction:** Across / Down

**Starting setup:** Number of presses: 0; Painted area: 0; Area label: Choose a unit; Block direction: Down

**A correct setup:** Number of presses: 9; Painted area: 18; Area label: cm²; Block direction: Across

**When it works:** Three pairs in each of three rows.

**Hints, one at a time:**

1. Look at the leftover strip.
2. Turn across the six.
3. Use three pairs per row for three rows.

**Another way to picture it:** Split a horizontal pair into two single squares.

### Fish Tail

Challenge (stage 4). Skill: Build a specified area. ID: `mosaic-ferry-r2`.

**Pipiri says:** Make three fins.

**Player instruction:** Use ten tiles in strictly widening rows with a five-tile base.

- **Top row tiles:** 1 to 6 in steps of 1
- **Middle row tiles:** 1 to 6 in steps of 1
- **Base row tiles:** 1 to 6 in steps of 1

**Starting setup:** Top row tiles: 4; Middle row tiles: 3; Base row tiles: 5

**A correct setup:** Top row tiles: 1; Middle row tiles: 4; Base row tiles: 5

**When it works:** Five below and five shared above.

**Hints, one at a time:**

1. Set the base first.
2. Five tiles remain.
3. Split five into two and three.

**Another way to picture it:** Lock five tiles in the base tray and slide a divider across the remaining five.

### Heron Dock

Challenge (stage 4). Skill: Measure the exposed boundary. ID: `mosaic-ferry-r3`.

**Pipiri says:** Follow the zigzag.

**Player instruction:** Edge rows of 2, 5, 3 and 4 tiles from top to bottom.

- **Horizontal copper:** 0 to 24 cm in steps of 1
- **Vertical copper:** 0 to 16 cm in steps of 1
- **Total copper cut:** 0 to 40 cm in steps of 1

**Starting setup:** Horizontal copper: 8 cm; Vertical copper: 8 cm; Total copper cut: 16 cm

**A correct setup:** Horizontal copper: 12 cm; Vertical copper: 8 cm; Total copper cut: 20 cm

**When it works:** The turns added six sideways units to the top and bottom.

**Hints, one at a time:**

1. Trace the right side.
2. Widths change by three, two and one.
3. Add these to two and four, then add eight upright centimetres.

**Another way to picture it:** Unfold all three ledges onto the ruler beside top and bottom.

## Bonus mission

Unlocked when every skill is secure.

### Butterfly Mooring

Bonus mission (stage 8). Skill: Build a specified area. ID: `mosaic-ferry-bonus`.

**Pipiri says:** Give both wings the same reach.

**Player instruction:** Use fourteen tiles. Make the top and base equal, with a shorter middle row.

- **Top row tiles:** 1 to 6 in steps of 1
- **Middle row tiles:** 1 to 6 in steps of 1
- **Base row tiles:** 1 to 6 in steps of 1

**Starting setup:** Top row tiles: 4; Middle row tiles: 4; Base row tiles: 4

**A correct setup:** Top row tiles: 5; Middle row tiles: 4; Base row tiles: 5

**When it works:** Equal wings, narrow waist, fourteen squares.

**Hints, one at a time:**

1. Build the outer rows as a pair.
2. Try five tiles in each wing.
3. Ten in the wings leaves four in the middle.

**Another way to picture it:** Pair counters on opposite sides of an empty middle tray to balance both wings.

## Feedback for each misconception

- `stamp-turn`: Turn the block so that whole prints fit. This way round leaves bare wood along one side.
- `stamp-one-row`: You covered one row. There’s another below it waiting for stamps.
- `stamp-count`: Look for bare patches or unused blocks on the board.
- `stamp-counted-presses`: Your press count is right. How many little squares did each press cover?
- `stamp-area`: Count all the small squares under every print.
- `stamp-unit-cm`: That measures a line along one side. Which label measures a patch?
- `stamp-unit-missing`: Use square centimetres for a surface.
- `frame-half`: You stopped at the opposite corner. Trace your way home.
- `frame-area`: The ten tiles fill the sign. Trace the edges that face the river.
- `frame-spanned-notch`: You spanned the opening. Which edges would still be bare?
- `frame-one-shelf`: The strip goes in along one shelf and out along another.
- `frame-missing-turns`: Mark each change in width along the zigzag side and add those sideways runs.
- `frame-horiz`: Trace every sideways run, top, bottom and every step.
- `frame-vert`: Mark the left and right ends of every row.
- `frame-total`: Join both sets of copper strips end to end.
- `rect-short-tiles`: Your fourth row needs more tiles than we have. Could fewer, longer rows work?
- `rect-tile-total`: Compare the tray with the spaces to fill.
- `rows-total`: Compare the tile stock with the spaces filled across all three rows.
- `rows-base`: Match the bottom row to the rail width.
- `rows-end-tie`: The tile count fits, but two rows end together. Every ledge needs to stick out.
- `rows-reversed`: Place the shorter row above the wider row below it.
- `rows-equal-wings`: Line up the two wing tips first so top and base match.
- `rows-waist`: The waist must tuck inside both wing tips.
- `reframe-total`: Keep all 12 tiles from the old sign.
- `reframe-portrait`: Turn the longer side across the rail.
- `reframe-limit`: Bring the side lengths closer so the edging fits within 14 cm.
- `reframe-cut-area`: Twelve measures the surface in squares. Walk the four sides for your copper cut.
- `reframe-cut`: Add all four sides to find the new edging cut.
- `reframe-saving`: Take the new cut from the original 16 cm length.

## Rewards and recap

- **River Sign Maker:** finish the mission.
- **Careful Refitter:** solve a level after a test that did not work.
- **Master of the Three Tools:** make every skill secure.
- One landing marker is collected for each level.

- A printing block may cover several square centimetres.
- Count occupied squares for area (cm²).
- Count every exposed outside edge, including notches, for perimeter (cm).
