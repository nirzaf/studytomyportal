# The Brass Menagerie

Generated from `../../packages/game-engine/brass-menagerie.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Kinetic sculpture equilibrium puzzle
- **Setting:** A sunlit museum rooftop loft filled with hanging brass animal mobiles
- **Player role:** Kinetic sculptor
- **Guide:** Tharu, An apprentice brass worker surrounded by curved animal plates.
- **Mission:** Measure perpendicular moment arms, balance unequal weights on fixed frames and suspend two-tier mobiles.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> I found the wings in a box marked ‘claws’. Could the label be right?
>
> Balance the moving sculptures and find the second animal.

## Educational mapping

| Skill                 | Learning objective                                                             | Mechanic                                                                  | Evidence                                   |
| --------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------- | ------------------------------------------ |
| Find a moment         | Use perpendicular horizontal distance in metres and an opposing turning sense. | Extend the square gauge to the vertical line of pull and wind the spring. | Two independent calibrations (L3 and L6).  |
| Place unequal weights | Match left and right moments while fitting the required total span.            | Slide left and right hooks along notched intervals (0.25 m each).         | Two independent frames (L4 and L7).        |
| Combine two balances  | Balance the lower bar and hang its combined weight to balance the upper bar.   | Set lower left, lower right and upper right suspension distances.         | Two independent installations (L5 and L8). |

## Scene

Warm brass kinetic sculpture loft with face-on square grid (0.25 m intervals), springs, perpendicular gauges, hanging animals, and crab or bat reveal.

## Levels

### A tail with a curl

Tutorial (stage 2). Skill: Find a moment. ID: `brass-menagerie-l1`.

**Tharu says:** My spring is helping the tail fall. Can you make it hold?

**Player instruction:** An 8 N civet tail hangs 3 spaces right. Reach its string and wind the spring against it.

- **Gauge width (spaces of 0.25 m):** 1 to 6 in steps of 1
- **Spring direction:** Clockwise (CW) / Anticlockwise (ACW)
- **Spring strength (N m):** 1 to 36 N m in steps of 1

**Starting setup:** Gauge width (spaces of 0.25 m): 3; Spring direction: Clockwise (CW); Spring strength (N m): 6 N m

**A correct setup:** Gauge width (spaces of 0.25 m): 3; Spring direction: Anticlockwise (ACW); Spring strength (N m): 6 N m

**When it works:** Two equal turns in opposite directions held the tail.

**Hints, one at a time:**

1. Look where the tail pulls.
2. Three spaces are three quarters of a metre (0.75 m).
3. Choose 3, anticlockwise and 6 N m.

**Another way to picture it:** Opposing CW and ACW arrows balance above the stationary pivot.

### The wide beak

Guided exploration (stage 3). Skill: Place unequal weights. ID: `brass-menagerie-l2`.

**Tharu says:** Can a small beak lift a heavy head?

**Player instruction:** Left hornbill head 8 N, right beak 4 N. Keep 6 spaces between them and hold level.

- **Left hook distance (spaces):** 1 to 6 in steps of 1
- **Right hook distance (spaces):** 1 to 6 in steps of 1

**Starting setup:** Left hook distance (spaces): 3; Right hook distance (spaces): 3

**A correct setup:** Left hook distance (spaces): 2; Right hook distance (spaces): 4

**When it works:** The lighter beak reached twice as far.

**Hints, one at a time:**

1. Compare the weights.
2. Split six spaces into three equal groups.
3. Give the head 2 and the beak 4.

**Another way to picture it:** Six spaces bracketed into three pairs of 2.

### A dangling ear

Challenge (stage 4). Skill: Find a moment. ID: `brass-menagerie-l3`.

**Tharu says:** I measured along the seam. My elephant keeps nodding.

**Player instruction:** A 12 N elephant ear hangs 4 spaces left and 3 down (5-space diagonal). Find the perpendicular distance and opposing spring.

- **Gauge width (spaces of 0.25 m):** 1 to 6 in steps of 1
- **Spring direction:** Clockwise (CW) / Anticlockwise (ACW)
- **Spring strength (N m):** 1 to 36 N m in steps of 1

**Starting setup:** Gauge width (spaces of 0.25 m): 5; Spring direction: Clockwise (CW); Spring strength (N m): 15 N m

**A correct setup:** Gauge width (spaces of 0.25 m): 4; Spring direction: Clockwise (CW); Spring strength (N m): 12 N m

**When it works:** The string runs down. Its perpendicular runs across.

**Hints, one at a time:**

1. Extend the string upwards.
2. Four spaces span one metre.
3. Set 4, clockwise and 12 N m.

**Another way to picture it:** Slide the ear vertically along its line of pull; the 4-space gauge stays fixed.

### The diving duck

Challenge (stage 4). Skill: Place unequal weights. ID: `brass-menagerie-l4`.

**Tharu says:** The bill is three times as heavy. We want a duck that stays level.

**Player instruction:** Fit a 4 N tail left and a 12 N bill right across 8 spaces.

- **Left hook distance (spaces):** 1 to 6 in steps of 1
- **Right hook distance (spaces):** 1 to 6 in steps of 1

**Starting setup:** Left hook distance (spaces): 2; Right hook distance (spaces): 6

**A correct setup:** Left hook distance (spaces): 6; Right hook distance (spaces): 2

**When it works:** The longer arm belongs to the lighter tail.

**Hints, one at a time:**

1. Keep eight spaces.
2. Give the tail three times the bill’s distance.
3. Use 6 left and 2 right.

**Another way to picture it:** Four equal 2-space sections across the 8-space span.

### Two beetles on a leaf

Problem-solving mission (stage 5). Skill: Combine two balances. ID: `brass-menagerie-l5`.

**Tharu says:** The beetles balance. Why does their branch still pull down?

**Player instruction:** Lower beetles: 8 N left, 4 N right. Upper leaf: 16 N at 3 spaces left. Balance both bars.

- **Lower left distance (spaces):** 1 to 6 in steps of 1
- **Lower right distance (spaces):** 1 to 6 in steps of 1
- **Upper hook distance (spaces):** 1 to 6 in steps of 1

**Starting setup:** Lower left distance (spaces): 2; Lower right distance (spaces): 4; Upper hook distance (spaces): 3

**A correct setup:** Lower left distance (spaces): 1; Lower right distance (spaces): 2; Upper hook distance (spaces): 4

**When it works:** Level beetles still weigh twelve newtons together.

**Hints, one at a time:**

1. Keep the right beetle twice as far out.
2. The leaf makes 12 N m.
3. Try 2, 4 and 4.

**Another way to picture it:** Both beetle arrows fold into one 12 N arrow at the upper hook.

### The crooked neck

Problem-solving mission (stage 5). Skill: Find a moment. ID: `brass-menagerie-l6`.

**Tharu says:** The neck has a bend. The pivot hasn’t moved.

**Player instruction:** The neck steps 2 right, 2 up and 3 right to a 20 N head. Reach its line of force and stop its turn.

- **Gauge width (spaces of 0.25 m):** 1 to 6 in steps of 1
- **Spring direction:** Clockwise (CW) / Anticlockwise (ACW)
- **Spring strength (N m):** 1 to 36 N m in steps of 1

**Starting setup:** Gauge width (spaces of 0.25 m): 3; Spring direction: Anticlockwise (ACW); Spring strength (N m): 15 N m

**A correct setup:** Gauge width (spaces of 0.25 m): 5; Spring direction: Anticlockwise (ACW); Spring strength (N m): 25 N m

**When it works:** Both sideways stretches count. The rise adds no horizontal reach.

**Hints, one at a time:**

1. Drop a vertical line from the tip.
2. Add 2 and 3 spaces.
3. Set 5, anticlockwise and 25 N m.

**Another way to picture it:** Project both horizontal stretches (2 + 3 = 5) onto one ruler.

### Nine spaces for two horns

Advanced mission (stage 6). Skill: Place unequal weights. ID: `brass-menagerie-l7`.

**Tharu says:** One horn carries a repair patch. Can you see which one?

**Player instruction:** Fit 16 N left and 20 N right across 9 spaces without tipping.

- **Left hook distance (spaces):** 1 to 6 in steps of 1
- **Right hook distance (spaces):** 1 to 6 in steps of 1

**Starting setup:** Left hook distance (spaces): 4; Right hook distance (spaces): 5

**A correct setup:** Left hook distance (spaces): 5; Right hook distance (spaces): 4

**When it works:** Sixteen times five quarters matches twenty times one.

**Hints, one at a time:**

1. Move the heavier horn inward.
2. Divide nine into 5 and 4.
3. Put 5 left and 4 right.

**Another way to picture it:** Force-by-distance rectangles match at 20 N m each.

### The box marked claws

Final challenge (stage 7). Skill: Combine two balances. ID: `brass-menagerie-l8`.

**Tharu says:** The engravings meet at two different widths. Let’s see which animal you find.

**Player instruction:** Lower plates: 12 N left, 8 N right. Upper counterweight: 16 N at 5 spaces left. Make both bars level.

- **Lower left distance (spaces):** 1 to 6 in steps of 1
- **Lower right distance (spaces):** 1 to 6 in steps of 1
- **Upper hook distance (spaces):** 1 to 6 in steps of 1

**Starting setup:** Lower left distance (spaces): 3; Lower right distance (spaces): 3; Upper hook distance (spaces): 5

**A correct setup:** Lower left distance (spaces): 2; Lower right distance (spaces): 3; Upper hook distance (spaces): 4

**When it works:** At five lower spaces the curved ends meet as claws. A crab sidesteps with a double tap! The whole branch still weighed 20 N.

**Hints, one at a time:**

1. Make equal lower moments first.
2. The branch weighs 20 N.
3. Try 2, 3 and 4 (or 4, 6 and 4).

**Another way to picture it:** Lower moments match at 6 or 12 N m; the upper hook always balances 20 N m at 4 spaces.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Hanging mouse

Challenge (stage 4). Skill: Find a moment. ID: `brass-menagerie-r1`.

**Tharu says:** Look beyond the tassel.

**Player instruction:** A 16 N mouse hangs 2 spaces left and 4 down. Set the gauge and spring.

- **Gauge width (spaces of 0.25 m):** 1 to 6 in steps of 1
- **Spring direction:** Clockwise (CW) / Anticlockwise (ACW)
- **Spring strength (N m):** 1 to 36 N m in steps of 1

**Starting setup:** Gauge width (spaces of 0.25 m): 4; Spring direction: Clockwise (CW); Spring strength (N m): 16 N m

**A correct setup:** Gauge width (spaces of 0.25 m): 2; Spring direction: Clockwise (CW); Spring strength (N m): 8 N m

**When it works:** The mouse hangs still.

**Hints, one at a time:**

1. Find the string.
2. Use half a metre (0.5 m).
3. Set 2, clockwise and 8 N m.

**Another way to picture it:** Ignore the vertical drop; the perpendicular width is 2 spaces.

### Twin turtles

Challenge (stage 4). Skill: Place unequal weights. ID: `brass-menagerie-r2`.

**Tharu says:** Fit both shells.

**Player instruction:** Hang 12 N left and 16 N right across 7 spaces.

- **Left hook distance (spaces):** 1 to 6 in steps of 1
- **Right hook distance (spaces):** 1 to 6 in steps of 1

**Starting setup:** Left hook distance (spaces): 3; Right hook distance (spaces): 4

**A correct setup:** Left hook distance (spaces): 4; Right hook distance (spaces): 3

**When it works:** The shells line up.

**Hints, one at a time:**

1. Compare the forces.
2. Aim for 12 N m each.
3. Use 4 and 3.

**Another way to picture it:** Equal moment rectangles at 12 N m each.

### Two orchids

Challenge (stage 4). Skill: Combine two balances. ID: `brass-menagerie-r3`.

**Tharu says:** An orchid for each beetle.

**Player instruction:** Hang 8 N left and 12 N right below a bar carrying 12 N five spaces left. Balance both tiers.

- **Lower left distance (spaces):** 1 to 6 in steps of 1
- **Lower right distance (spaces):** 1 to 6 in steps of 1
- **Upper hook distance (spaces):** 1 to 6 in steps of 1

**Starting setup:** Lower left distance (spaces): 2; Lower right distance (spaces): 3; Upper hook distance (spaces): 5

**A correct setup:** Lower left distance (spaces): 3; Lower right distance (spaces): 2; Upper hook distance (spaces): 3

**When it works:** Both flowers face up.

**Hints, one at a time:**

1. Put the lighter flower farther out.
2. Balance 15 N m above.
3. Try 3, 2 and 3.

**Another way to picture it:** The combined weight of the orchids is 20 N.

## Bonus mission

Unlocked when every skill is secure.

### The swimming ceiling

Bonus mission (stage 8). Skill: Combine two balances. ID: `brass-menagerie-bonus`.

**Tharu says:** Let’s hang a shoal overhead.

**Player instruction:** Use 4 N left and 12 N right below. Above, balance 20 N four spaces left.

- **Lower left distance (spaces):** 1 to 6 in steps of 1
- **Lower right distance (spaces):** 1 to 6 in steps of 1
- **Upper hook distance (spaces):** 1 to 6 in steps of 1

**Starting setup:** Lower left distance (spaces): 1; Lower right distance (spaces): 3; Upper hook distance (spaces): 4

**A correct setup:** Lower left distance (spaces): 3; Lower right distance (spaces): 1; Upper hook distance (spaces): 5

**When it works:** Fish bunch neatly overhead. Two level bars carry the shoal.

**Hints, one at a time:**

1. Start below.
2. Hang 16 N above.
3. Try 6, 2 and 5 (or 3, 1 and 5).

**Another way to picture it:** Three equal arm sections separate the lighter and heavier fish.

## Feedback for each misconception

- `l1-cw`: Both turns pull the right side down. Reverse the spring.
- `l2-equal`: The heavier head wins at equal distances. Move it in and let the beak reach out.
- `l3-diag`: The diagonal reaches the ornament. Your gauge only needs to reach its line of pull.
- `l4-heavy-out`: That gives the larger force a longer arm as well. Which part needs the extra reach?
- `l5-equal-upper`: Equal arms would need equal weights. Twelve newtons needs more reach than sixteen.
- `l6-last-stretch`: You counted the last stretch. Trace back to the original pivot.
- `l7-patched`: Your width fits. The patched horn is heavier and farther out.
- `l8-equal-lower`: Give the lighter plate more reach. Try two spaces on the left for every three on the right.
- `r1-drop`: Vertical drop adds no reach.
- `r2-right`: The right shell needs the shorter arm.
- `r3-both`: The upper hook carries both orchids.
- `bonus-ratio`: The lighter fish needs three times the reach.
- `gauge-wrong`: Stop at the hanging line.
- `spring-dir`: Oppose the turn.
- `spring-weak`: Your spring is too weak.
- `spring-strong`: Your spring is too strong.
- `span-short`: The hooks are too close.
- `span-long`: The hooks are too far apart.
- `tilt-left`: The left side descends. Shorten that arm or increase the opposite turn.
- `tilt-right`: The right side descends. Shorten that arm or increase the opposite turn.
- `lower-left`: On the lower bar, the left side descends. Shorten that arm or move the other weight further out.
- `lower-right`: On the lower bar, the right side descends. Shorten that arm or move the other weight further out.
- `upper-left`: The upper left side descends. Move the lower branch further right.
- `upper-right`: The upper right side descends. Move the lower branch closer in.

## Rewards and recap

- **Gallery Keeper:** finish the mission.
- **Steady Hands:** solve a level after a test that did not work.
- **Mobile Maker:** make every skill secure.
- One brass mobile is collected for each level.

- Measure a moment arm perpendicularly from the pivot to the vertical line of pull.
- Balance unequal forces by matching their clockwise and anticlockwise moments.
- A balanced lower branch still loads the upper bar with its combined weight.
