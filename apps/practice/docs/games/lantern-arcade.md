# The Lantern Arcade

Generated from `../../packages/game-engine/lantern-arcade.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Construction puzzle
- **Setting:** A covered walkway booked for an evening puppet parade, where beads of light should open into a different growing shape beneath each of eight arches.
- **Player role:** Pattern engineer
- **Guide:** Imani, the puppet company’s lantern maker, who can still turn the hand crank but needs the right design drum on each arch
- **Mission:** Fit the right drum to each arch, load its beads, and light the whole arcade for the parade.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> A puppet company has booked this covered walkway for an evening parade. Beneath each arch, beads of light should open into a different growing shape.
>
> The numbered design drums have come loose. I can still turn the hand crank, but I need a pattern engineer to put the right drum on each arch.
>
> One turn moves us to the next picture. How much light should each picture use? Set the workshop controls and try the crank. You can always wind the beads back.

## Educational mapping

| Skill                     | Learning objective                                                                                                                  | Mechanic                                                                         | Evidence                                                                                     |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Infer a general term      | Fit a drum to a growth diagram and load a distant frame, knowing an expression must describe how the shape grows at every position. | Choose one of four design drums for a fixed position, then wind the supply reel. | The selected mechanism matches the construction and the bead count fits the requested frame. |
| Evaluate a specified term | Advance a ratchet to the requested position and wind the supply reel, keeping position and term value apart.                        | Set the position and the bead load for a drum that is already fixed.             | Both the ratchet and the amount released are correct.                                        |
| Find a missing position   | Fit a surviving stock to a complete shape and transfer its position to a second shape.                                              | Set one common position and allocate beads to the named destination panel.       | Both panels fit their constraints with no unused beads.                                      |

## Scene

An evening arcade of arches in deep indigo and warm amber. The left window shows the reference or surviving panel and the right window the pupil’s mechanism, with the supply reel in a tray below. Sockets are labelled rings, filled beads glow, an empty socket keeps a hollow ring and surplus beads stay striped in the tray, so no meaning rests on colour alone.

## Levels

### Three high

Tutorial (stage 2). Skill: Evaluate a specified term. ID: `lantern-arcade-l1`.

**Imani says:** Four is written on the order. Shall I load four beads?

**Player instruction:** Build the fourth picture. Set the position and load enough beads for every column.

- **Position:** 1 to 12 in steps of 1
- **Beads on the reel:** 1 to 144 beads in steps of 1

**Starting setup:** Position: 1; Beads on the reel: 4 beads

**A correct setup:** Position: 4; Beads on the reel: 12 beads

**When it works:** Four tells us where. Twelve tells us how many.

**Hints, one at a time:**

1. Follow the numbers under the columns.
2. Count three beads in every column.
3. Set position four and load twelve.

**Another way to picture it:** The columns separate into four identical trays of three beads each.

### Nine lights, two designs

Guided exploration (stage 3). Skill: Infer a general term. ID: `lantern-arcade-l2`.

**Imani says:** Both drums gave me nine. Let’s see what the fifth picture looks like.

**Player instruction:** Choose the drum that keeps the sides equal and load its fifth picture.

- **Design drum:** Columns · 3n / Elbow · 2n − 1 / Square · n² / Steps · n(n + 1) ÷ 2
- **Beads on the reel:** 1 to 144 beads in steps of 1

**Starting setup:** Design drum: Columns · 3n; Beads on the reel: 15 beads

**A correct setup:** Design drum: Square · n²; Beads on the reel: 25 beads

**When it works:** Both made nine at three. Only this drum keeps a square.

**Hints, one at a time:**

1. Check how both sides grow.
2. The fifth picture is five high and five wide.
3. Choose n squared and load twenty-five.

**Another way to picture it:** A three-by-five rectangle overlays a five-by-five square, with the two extra rows outlined.

### One corner to share

Challenge (stage 4). Skill: Infer a general term. ID: `lantern-arcade-l3`.

**Imani says:** My two measuring sticks touch the same bead.

**Player instruction:** Fit a drum that extends both arms by one at each turn. Supply the eighth frame.

- **Design drum:** Columns · 3n / Elbow · 2n − 1 / Square · n² / Steps · n(n + 1) ÷ 2
- **Beads on the reel:** 1 to 144 beads in steps of 1

**Starting setup:** Design drum: Columns · 3n; Beads on the reel: 16 beads

**A correct setup:** Design drum: Elbow · 2n − 1; Beads on the reel: 15 beads

**When it works:** One corner serves both arms.

**Hints, one at a time:**

1. Trace both arms from the bend.
2. Count the bend only once.
3. Use two n take away one. Double eight and take away one.

**Another way to picture it:** Two eight-bead strips lie over one common socket, and the duplicate lifts away.

### The garden staircase

Challenge (stage 4). Skill: Evaluate a specified term. ID: `lantern-arcade-l4`.

**Imani says:** The bottom row is six wide. There are five rows above it.

**Player instruction:** Set the six-row frame. Load one complete staircase.

- **Position:** 1 to 12 in steps of 1
- **Beads on the reel:** 1 to 144 beads in steps of 1

**Starting setup:** Position: 3; Beads on the reel: 6 beads

**A correct setup:** Position: 6; Beads on the reel: 21 beads

**When it works:** Two matching staircases would fill a rectangle of forty-two.

**Hints, one at a time:**

1. Add the row lengths from one to six.
2. Or pair the staircase with a reversed copy.
3. Set six. Halve six times seven to get twenty-one.

**Another way to picture it:** Two patterned halves fit into a six-by-seven frame.

### A crate without a label

Problem-solving mission (stage 5). Skill: Find a missing position. ID: `lantern-arcade-l5`.

**Imani says:** The crate gives us a total. I need the number that went on the crank.

**Player instruction:** Find the Steps position that uses 45 beads. Keep that position and load the Elbow panel.

- **Position:** 1 to 12 in steps of 1
- **Beads for the Elbow:** 1 to 144 beads in steps of 1

**Starting setup:** Position: 5; Beads for the Elbow: 9 beads

**A correct setup:** Position: 9; Beads for the Elbow: 17 beads

**When it works:** Same position, different amounts.

**Hints, one at a time:**

1. Double the crate total.
2. Which consecutive whole numbers multiply to ninety?
3. Use position nine and load seventeen for the elbow.

**Another way to picture it:** A rectangle of ninety spaces shows an adjustable divider between the two copies.

### The growing fan

Problem-solving mission (stage 5). Skill: Infer a general term. ID: `lantern-arcade-l6`.

**Imani says:** The rim grows like a square’s edge, but look at the rows inside.

**Player instruction:** Choose a drum that keeps every earlier row and adds the next longer row. Supply picture eleven.

- **Design drum:** Columns · 3n / Elbow · 2n − 1 / Square · n² / Steps · n(n + 1) ÷ 2
- **Beads on the reel:** 1 to 144 beads in steps of 1

**Starting setup:** Design drum: Square · n²; Beads on the reel: 121 beads

**A correct setup:** Design drum: Steps · n(n + 1) ÷ 2; Beads on the reel: 66 beads

**When it works:** The new row has eleven. The whole fan has sixty-six.

**Hints, one at a time:**

1. Read the first three row lengths.
2. Pair the fan with an upside-down copy.
3. Choose Steps. Halve one hundred and thirty-two.

**Another way to picture it:** The new row is coloured with diagonal hatching and all earlier rows stay unchanged.

### The missing rim

Advanced mission (stage 6). Skill: Evaluate a specified term. ID: `lantern-arcade-l7`.

**Imani says:** All thirty-six old lights still work. We only need the extension.

**Player instruction:** Set the next square position. Load only the new lights.

- **Position:** 1 to 12 in steps of 1
- **New beads only:** 1 to 144 beads in steps of 1

**Starting setup:** Position: 7; New beads only: 49 beads

**A correct setup:** Position: 7; New beads only: 13 beads

**When it works:** Seven across the base and six up the side.

**Hints, one at a time:**

1. Keep the lit square.
2. Count just the new elbow.
3. Choose seven and release thirteen.

**Another way to picture it:** The old square slides away, leaving the new L-shaped edge on its own.

### The hundred-bead gate

Final challenge (stage 7). Skill: Find a missing position. ID: `lantern-arcade-l8`.

**Imani says:** Two shapes, one crank, one last box.

**Player instruction:** Find the common position that uses exactly one hundred. Allocate the square’s share. Leave the rest for Steps.

- **Position:** 1 to 12 in steps of 1
- **Beads for the Square:** 1 to 144 beads in steps of 1

**Starting setup:** Position: 7; Beads for the Square: 49 beads

**A correct setup:** Position: 8; Beads for the Square: 64 beads

**When it works:** Sixty-four and thirty-six. Both panels are picture eight.

**Hints, one at a time:**

1. Test one position for both shapes.
2. Compare seven rows with eight.
3. Use eight and send sixty-four to Square.

**Another way to picture it:** The two demand strips stack against a ruler ending at one hundred.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Tall reeds

Challenge (stage 4). Skill: Infer a general term. ID: `lantern-arcade-r1`.

**Imani says:** The reeds never grow taller.

**Player instruction:** Each turn adds one column of three. Supply picture twelve.

- **Design drum:** Columns · 3n / Elbow · 2n − 1 / Square · n² / Steps · n(n + 1) ÷ 2
- **Beads on the reel:** 1 to 144 beads in steps of 1

**Starting setup:** Design drum: Square · n²; Beads on the reel: 144 beads

**A correct setup:** Design drum: Columns · 3n; Beads on the reel: 36 beads

**When it works:** The reeds kept their height.

**Hints, one at a time:**

1. Check one column.
2. Twelve groups of three.
3. Use three n and thirty-six.

**Another way to picture it:** Three fixed rows stand beside a growing square.

### Side door

Challenge (stage 4). Skill: Evaluate a specified term. ID: `lantern-arcade-r2`.

**Imani says:** The hinge counts once.

**Player instruction:** Build the twelfth elbow.

- **Position:** 1 to 12 in steps of 1
- **Beads on the reel:** 1 to 144 beads in steps of 1

**Starting setup:** Position: 6; Beads on the reel: 12 beads

**A correct setup:** Position: 12; Beads on the reel: 23 beads

**When it works:** The door turns on one corner.

**Hints, one at a time:**

1. Count each arm.
2. Find the shared bead.
3. Set twelve and twenty-three.

**Another way to picture it:** One duplicate hinge lifts away from the corner.

### Roundabout

Challenge (stage 4). Skill: Find a missing position. ID: `lantern-arcade-r3`.

**Imani says:** The three-high rail holds thirty-three.

**Player instruction:** Recover the Columns position and load a Square at that position.

- **Position:** 1 to 12 in steps of 1
- **Beads for the Square:** 1 to 144 beads in steps of 1

**Starting setup:** Position: 3; Beads for the Square: 9 beads

**A correct setup:** Position: 11; Beads for the Square: 121 beads

**When it works:** Eleven marks each side.

**Hints, one at a time:**

1. Group by threes.
2. Eleven groups fit.
3. Load eleven squared.

**Another way to picture it:** Eleven column tags rotate onto both square axes.

## Bonus mission

Unlocked when every skill is secure.

### Twin squares

Bonus mission (stage 8). Skill: Find a missing position. ID: `lantern-arcade-bonus`.

**Imani says:** Which pair would you choose?

**Player instruction:** Spend 65 beads on two complete squares with the smaller on the left.

- **Left square position:** 1 to 12 in steps of 1
- **Right square position:** 1 to 12 in steps of 1

**Starting setup:** Left square position: 4; Right square position: 6

**A correct setup:** Left square position: 1; Right square position: 8

**When it works:** Two ways to spend the same box!

**Hints, one at a time:**

1. Start with a large square.
2. Try seven on the right.
3. Sixteen left over makes a four-by-four square.

**Another way to picture it:** Both counts stack against sixty-five.

## Feedback for each misconception

- `drum-growth`: Compare the way the next row grows.
- `position-order`: Check which picture the order names.
- `combined-stock`: Add the two panels at this position.
- `supply-count`: Compare empty sockets with beads left over.
- `recover-position`: Put that position into the surviving panel’s rule and compare it with the stock.
- `twin-total`: Compare your two square totals with sixty-five.
- `lantern-l1-one-each`: You have one for each column. Each column has two more sockets.
- `lantern-l2-columns`: At five, that drum gives five columns only three high. Read the maker’s stamp again.
- `lantern-l3-corner`: I can seat the last bead only by putting it on top of another. Where did we count twice?
- `lantern-l4-two`: You have enough for two staircases.
- `lantern-l4-square`: The top row needs only one socket. The rows have different lengths.
- `lantern-l5-eight`: Eight rows hold thirty-six. How long is the next row?
- `lantern-l5-travels`: Only the position travels between drums.
- `lantern-l6-square`: This drum lengthens the old rows as well. Our first row must stay one bead long.
- `lantern-l7-small`: That frame is too small for the panel that already works. The new square must be larger.
- `lantern-l7-replace`: That would replace the old panel too.
- `lantern-l7-corner`: The bottom-right bead is in both edge counts.
- `lantern-l8-seven`: The total is seventy-seven. A larger pair can fit.
- `lantern-l8-swapped`: You gave the square the staircase’s share.
- `lantern-l8-over`: That asks for more beads than the tray holds. The square’s share cannot pass one hundred.
- `lantern-r1-square`: Only the width grows.
- `lantern-r2-hinge`: One hinge has two owners.
- `lantern-r3-rail`: A square has as many rows as columns.
- `lantern-bonus-swap`: Swap the two frames.

## Rewards and recap

- **Parade Maker:** finish the mission.
- **Workshop Detective:** solve a level after a test that did not work.
- **Pattern Engineer:** make every skill secure.
- One lantern miniature is collected for each level.

- Read how the picture grows.
- Put the position into its rule to find how many beads that term needs.
- Check that a recovered position works in every panel.
