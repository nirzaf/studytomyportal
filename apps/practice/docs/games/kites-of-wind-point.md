# Kites of Wind Point

Generated from `../../packages/game-engine/kites-of-wind-point.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Geometry workshop and design mystery
- **Setting:** An exhibition of miniature kites hangs from a cable over the dunes at Wind Point, where a gust has mixed up the folding guides and half-finished patterns.
- **Player role:** Design bench manager
- **Guide:** Kavi, the kite club’s young pattern maker, with a transparent two-layer folding frame
- **Mission:** Fold, pin and stitch eight kite samples, then hang them on the exhibition cable.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> A gust has blown through the Wind Point kite exhibition. The folding guides, loose ribbons and half-finished patterns are all mixed up.
>
> If I fold a kite and one corner sticks out, what would you move?
>
> Try your idea on the folding frame. The cloth can always be opened again.

## Educational mapping

| Skill                       | Learning objective                                                 | Mechanic                                                                          | Evidence                                                                 |
| --------------------------- | ------------------------------------------------------------------ | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Find every axis of symmetry | Find all the axes of symmetry of a given outline.                  | Lay down or lift individual folding guides, then test the whole selection.        | Chooses every working fold and no other, including an outline with none. |
| Place matching points       | Place the point that corresponds to a given vertex across an axis. | Move each labelled ring to the grid point where its pin lands after the fold.     | Every pair sits on a perpendicular to the crease at equal distances.     |
| Construct a symmetric sail  | Complete a figure so that one axis works for the whole boundary.   | Set three corners of a seam, finding the crease from the caps when it is missing. | The caps and all three pairs of corners match across one fold.           |

## Scene

Original cloth kites on a dune cable. Fixed pins are filled discs and loose rings are open circles, so shape, not colour, tells them apart. Tested folds leave a translucent trace, a dashed trace where a fold misses and an open marker at the first mismatch. The cable carries the kites, so flight never stands in for symmetry.

## Levels

### A ribbon for two

Tutorial (stage 2). Skill: Place matching points. ID: `kites-of-wind-point-l1`.

**Kavi says:** There’s a pin under the cloth. Where will it touch when I fold along the dotted line?

**Player instruction:** Move the ring to meet the pin after the fold. Count the spaces on each side.

- **Ring column:** 0 to 8 in steps of 1
- **Ring row:** 0 to 8 in steps of 1

**Starting setup:** Ring column: 5; Ring row: 5

**A correct setup:** Ring column: 6; Ring row: 3

**When it works:** Two spaces on either side, both along row three.

**Hints, one at a time:**

1. Keep the ring on the lit row.
2. Count from column two to four.
3. Go two more spaces to column six.

**Another way to picture it:** Two rulers, each two spaces long, meet at the crease. Lay the second ruler on the far side of the fold.

### The long window

Guided exploration (stage 3). Skill: Find every axis of symmetry. ID: `kites-of-wind-point-l2`.

**Kavi says:** A diagonal can pass through the centre. Does the entire edge land where it belongs?

**Player instruction:** Lay every working fold. Lift any guide that leaves cloth sticking out.

- **Upright fold (V):** Lay / Lift
- **Sideways fold (H):** Lay / Lift
- **Falling diagonal (D):** Lay / Lift
- **Rising diagonal (U):** Lay / Lift

**Starting setup:** Upright fold (V): Lift; Sideways fold (H): Lift; Falling diagonal (D): Lay; Rising diagonal (U): Lift

**A correct setup:** Upright fold (V): Lay; Sideways fold (H): Lay; Falling diagonal (D): Lift; Rising diagonal (U): Lift

**When it works:** Two folds cover the window exactly.

**Hints, one at a time:**

1. Track one corner.
2. Try bringing the short edges together.
3. Keep the upright and sideways midlines.

**Another way to picture it:** The window has a six-space edge and a four-space edge. A diagonal would have to lay one on the other.

### The cheeky fin

Challenge (stage 4). Skill: Find every axis of symmetry. ID: `kites-of-wind-point-l3`.

**Kavi says:** Someone put a fold along the longest edge. I can’t find any cloth on its far side.

**Player instruction:** Choose all folds that make this fin cover itself.

- **Upright fold (V):** Lay / Lift
- **Sideways fold (H):** Lay / Lift
- **Falling diagonal (D):** Lay / Lift
- **Rising diagonal (U):** Lay / Lift

**Starting setup:** Upright fold (V): Lift; Sideways fold (H): Lift; Falling diagonal (D): Lift; Rising diagonal (U): Lay

**A correct setup:** Upright fold (V): Lift; Sideways fold (H): Lift; Falling diagonal (D): Lay; Rising diagonal (U): Lift

**When it works:** One corner stayed where it was. The other two traded places.

**Hints, one at a time:**

1. Find the corner where the two short edges meet.
2. The fold runs through that corner.
3. Use only the diagonal from the top left.

**Another way to picture it:** Matching stitches mark the two equal edges. Follow them to their tips: a good fold swaps those tips.

### A wandering spine

Challenge (stage 4). Skill: Place matching points. ID: `kites-of-wind-point-l4`.

**Kavi says:** The grid stayed put. The fold moved. What does that change?

**Player instruction:** Move both rings to their partners’ landing places. Keep the letter pairs together.

- **Ring A column:** 0 to 8 in steps of 1
- **Ring A row:** 0 to 8 in steps of 1
- **Ring B column:** 0 to 8 in steps of 1
- **Ring B row:** 0 to 8 in steps of 1

**Starting setup:** Ring A column: 7; Ring A row: 2; Ring B column: 6; Ring B row: 7

**A correct setup:** Ring A column: 5; Ring A row: 2; Ring B column: 4; Ring B row: 7

**When it works:** Two across for A and one across for B, measured from column three.

**Hints, one at a time:**

1. Start at the dotted line.
2. Keep rows two and seven.
3. Use columns five for A and four for B.

**Another way to picture it:** Each row is cut out as a strip, hinged at column three. Fold each strip and see where its pin lands.

### The scalloped edge

Problem-solving mission (stage 5). Skill: Construct a symmetric sail. ID: `kites-of-wind-point-l5`.

**Kavi says:** A gust pulled our cloth into peaks and hollows. Let’s keep that lovely shape.

**Player instruction:** Set the right edge so each bend meets its partner. Work from the top down.

- **Right corner on row two: column:** 0 to 8 in steps of 1
- **Right corner on row four: column:** 0 to 8 in steps of 1
- **Right corner on row six: column:** 0 to 8 in steps of 1

**Starting setup:** Right corner on row two: column: 5; Right corner on row four: column: 7; Right corner on row six: column: 6

**A correct setup:** Right corner on row two: column: 7; Right corner on row four: column: 5; Right corner on row six: column: 6

**When it works:** Every bend now reaches the same distance on both sides.

**Hints, one at a time:**

1. Take one row at a time.
2. Count three, one and two from the spine.
3. Finish at columns seven, five and six.

**Another way to picture it:** Three measuring tapes unroll across the sail, one on each row, with the left-hand distances marked.

### Twins in the wind

Problem-solving mission (stage 5). Skill: Find every axis of symmetry. ID: `kites-of-wind-point-l6`.

**Kavi says:** Both shapes turn halfway round and look the same. I wonder whether folding tells another story.

**Player instruction:** Set every working fold on each frame. You may lift all four guides from either frame.

- **Sun: upright fold (V):** Lay / Lift
- **Sun: sideways fold (H):** Lay / Lift
- **Sun: falling diagonal (D):** Lay / Lift
- **Sun: rising diagonal (U):** Lay / Lift
- **Drift: upright fold (V):** Lay / Lift
- **Drift: sideways fold (H):** Lay / Lift
- **Drift: falling diagonal (D):** Lay / Lift
- **Drift: rising diagonal (U):** Lay / Lift

**Starting setup:** Sun: upright fold (V): Lay; Sun: sideways fold (H): Lay; Sun: falling diagonal (D): Lift; Sun: rising diagonal (U): Lift; Drift: upright fold (V): Lay; Drift: sideways fold (H): Lay; Drift: falling diagonal (D): Lift; Drift: rising diagonal (U): Lift

**A correct setup:** Sun: upright fold (V): Lay; Sun: sideways fold (H): Lay; Sun: falling diagonal (D): Lay; Sun: rising diagonal (U): Lay; Drift: upright fold (V): Lift; Drift: sideways fold (H): Lift; Drift: falling diagonal (D): Lift; Drift: rising diagonal (U): Lift

**When it works:** Four folds on Sun, none on Drift.

**Hints, one at a time:**

1. Look at each frame separately.
2. Test the diagonal corners of Sun and the sloping sides of Drift.
3. Lay all four on Sun. Clear Drift.

**Another way to picture it:** Drift is shown turned halfway round beside a folded copy. The turn matches, but one corner of the fold is out of place.

### The pin that stayed

Advanced mission (stage 6). Skill: Place matching points. ID: `kites-of-wind-point-l7`.

**Kavi says:** One ribbon is sewn right into the fold. How far should it travel?

**Player instruction:** Set both landing rings. A ring may sit on its own pin.

- **Ring A column:** 0 to 8 in steps of 1
- **Ring A row:** 0 to 8 in steps of 1
- **Ring B column:** 0 to 8 in steps of 1
- **Ring B row:** 0 to 8 in steps of 1

**Starting setup:** Ring A column: 2; Ring A row: 7; Ring B column: 7; Ring B row: 5

**A correct setup:** Ring A column: 2; Ring A row: 5; Ring B column: 7; Ring B row: 3

**When it works:** Zero distance keeps B fixed.

**Hints, one at a time:**

1. This time measure up and down.
2. A travels two spaces either side of row three.
3. Use row five for A and row three for B.

**Another way to picture it:** A paper hinge holds B still while A’s marked strip swings round it.

### The missing fold

Final challenge (stage 7). Skill: Construct a symmetric sail. ID: `kites-of-wind-point-l8`.

**Kavi says:** The ends of both crosspieces survived. Can they show us where to put the spine?

**Player instruction:** Place the fold through the middle of both caps. Rebuild the right edge so the whole sail matches.

- **Fold (column):** 3 / 4 / 5
- **Right corner on row two: column:** 0 to 8 in steps of 1
- **Right corner on row four: column:** 0 to 8 in steps of 1
- **Right corner on row six: column:** 0 to 8 in steps of 1

**Starting setup:** Fold (column): 4; Right corner on row two: column: 6; Right corner on row four: column: 4; Right corner on row six: column: 5

**A correct setup:** Fold (column): 5; Right corner on row two: column: 8; Right corner on row four: column: 6; Right corner on row six: column: 7

**When it works:** Both caps and every corner share one fold!

**Hints, one at a time:**

1. Count the spaces between each pair of cap ends.
2. Both centres are in column five.
3. Use five for the crease and eight, six, seven for the edge.

**Another way to picture it:** Two cap rulers are layered above the cloth with a movable guide. Slide the guide until it halves both rulers.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Spear tip

Challenge (stage 4). Skill: Find every axis of symmetry. ID: `kites-of-wind-point-r1`.

**Kavi says:** The tips point different ways.

**Player instruction:** Lay all the folds that match the tips.

- **Upright fold (V):** Lay / Lift
- **Sideways fold (H):** Lay / Lift
- **Falling diagonal (D):** Lay / Lift
- **Rising diagonal (U):** Lay / Lift

**Starting setup:** Upright fold (V): Lift; Sideways fold (H): Lift; Falling diagonal (D): Lay; Rising diagonal (U): Lay

**A correct setup:** Upright fold (V): Lay; Sideways fold (H): Lay; Falling diagonal (D): Lift; Rising diagonal (U): Lift

**When it works:** Two midlines work.

**Hints, one at a time:**

1. Compare opposite tips.
2. Pair top with bottom, then left with right.
3. Keep V and H.

**Another way to picture it:** A four-space arm and a three-space arm are laid side by side. A diagonal would need them to be equal.

### Low cloud

Challenge (stage 4). Skill: Place matching points. ID: `kites-of-wind-point-r2`.

**Kavi says:** The cloth has slipped lower.

**Player instruction:** Place both rings below the crease.

- **Ring A column:** 0 to 8 in steps of 1
- **Ring A row:** 0 to 8 in steps of 1
- **Ring B column:** 0 to 8 in steps of 1
- **Ring B row:** 0 to 8 in steps of 1

**Starting setup:** Ring A column: 1; Ring A row: 6; Ring B column: 6; Ring B row: 5

**A correct setup:** Ring A column: 1; Ring A row: 8; Ring B column: 6; Ring B row: 6

**When it works:** Both rings landed the right distance below the fold.

**Hints, one at a time:**

1. Keep each column.
2. Count three spaces and one.
3. Choose rows eight and six.

**Another way to picture it:** Two upright rulers stand on the pins and reach down past the crease.

### Side sail

Challenge (stage 4). Skill: Construct a symmetric sail. ID: `kites-of-wind-point-r3`.

**Kavi says:** The frame turned sideways.

**Player instruction:** Repair the lower edge from left to right.

- **Lower corner in column two: row:** 0 to 8 in steps of 1
- **Lower corner in column four: row:** 0 to 8 in steps of 1
- **Lower corner in column six: row:** 0 to 8 in steps of 1

**Starting setup:** Lower corner in column two: row: 6; Lower corner in column four: row: 5; Lower corner in column six: row: 7

**A correct setup:** Lower corner in column two: row: 6; Lower corner in column four: row: 7; Lower corner in column six: row: 5

**When it works:** Every bend has a partner.

**Hints, one at a time:**

1. Count upwards first.
2. The gaps are two, three, one.
3. Choose six, seven, five.

**Another way to picture it:** The measuring tapes turn upright, one on each column, with the upper distances marked.

## Bonus mission

Unlocked when every skill is secure.

### Wind tunnel

Bonus mission (stage 8). Skill: Construct a symmetric sail. ID: `kites-of-wind-point-bonus`.

**Kavi says:** One last pattern for the ceiling?

**Player instruction:** Find the horizontal fold and stitch the lower edge.

- **Fold (row):** 3 / 4 / 5
- **Lower corner in column two: row:** 0 to 8 in steps of 1
- **Lower corner in column four: row:** 0 to 8 in steps of 1
- **Lower corner in column six: row:** 0 to 8 in steps of 1

**Starting setup:** Fold (row): 4; Lower corner in column two: row: 8; Lower corner in column four: row: 6; Lower corner in column six: row: 7

**A correct setup:** Fold (row): 3; Lower corner in column two: row: 6; Lower corner in column four: row: 4; Lower corner in column six: row: 5

**When it works:** You found the hidden fold sideways!

**Hints, one at a time:**

1. Halve both caps.
2. They meet row three at their centres.
3. Use three, then six, four and five.

**Another way to picture it:** The two cap centres are lined up on one row. That row is the hidden fold.

## Feedback for each misconception

- `guide-extra`: One corner misses its partner on this fold. Lift any guide that leaves cloth sticking out.
- `guide-missing`: Which remaining guide would bring every edge together?
- `pin-swapped`: The pin marked A needs the ring marked A.
- `pin-line`: Follow the straight path across the fold. A ring stays on the line through its pin, at right angles to the crease.
- `pin-side`: Cross the crease. The ring lands on the far side of the fold from its pin.
- `pin-distance`: Count equal gaps from the crease. The ring sits as far beyond the fold as its pin sits before it.
- `seam-cap`: Check the caps first. The fold must pass through the middle of both caps.
- `seam-row-2`: Compare the two distances here, on row two.
- `seam-row-4`: Compare the two distances here, on row four.
- `seam-row-6`: Compare the two distances here, on row six.
- `seam-col-2`: Compare the two distances here, in column two.
- `seam-col-4`: Compare the two distances here, in column four.
- `seam-col-6`: Compare the two distances here, in column six.
- `kites-l1-one-gap`: That’s one gap beyond the fold. Count the gaps from the pin to the fold again.
- `kites-l2-corner`: The centre meets, but this corner misses the frame.
- `kites-l3-edge`: That guide follows the outside edge. Find a fold that swaps the two tips.
- `kites-l4-column-four`: These pairs balance around column four. Find the actual crease.
- `kites-l5-swap`: The widest part sits near the top. Follow each row straight across.
- `kites-l6-diagonal`: Can you bring two opposite corners of the square together?
- `kites-l6-drift`: A half-turn matched. This fold missed the top edge.
- `kites-l7-fixed`: B starts zero spaces away. Count the same distance on the other side.
- `kites-l8-crease`: At the top you have one space on the left and three on the right. Slide until they match.
- `kites-r1-slant`: A long tip meets a shorter arm.
- `kites-r2-on-fold`: Neither pin starts on the fold.
- `kites-r3-swap`: Look above each corner.
- `kites-bonus-crease`: The left cap has three above and one below.

## Rewards and recap

- **Cable Curator:** finish the mission.
- **Pattern Restorer:** solve a level after a test that did not work.
- **Master of Folds:** make every skill secure.
- One kite is collected for each level.

- Every edge must meet: a fold only works when the whole outline lands on itself.
- Matching points sit equally far from the crease, along a line at right angles to it.
- A point on the crease stays put.
