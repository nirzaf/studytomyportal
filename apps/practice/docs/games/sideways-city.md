# The Sideways City

Generated from `../../packages/game-engine/sideways-city.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Spatial strategy
- **Setting:** A hillside city with a parade on sliding streets.
- **Player role:** Route designer
- **Guide:** Suren, City surveyor with a rolled map and a brass sight.
- **Mission:** Use the fixed grid to plan each move. Bring the bell to the crossing and discover the picture on its far side.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Look at the paving. Now look at the bell. Which one would you call still?

## Educational mapping

| Skill                            | Learning objective                                                                           | Mechanic                                                                          | Evidence                                                                                         |
| -------------------------------- | -------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Find a vector between two points | The displacement is destination minus start. Its modulus is independent of direction.        | Extend a two-axis arm from a moving map pin. Choose the unstretched cable length. | The arrow ends at the specified point and the cable length equals the straight-line distance.    |
| Combine signed multiples         | A negative scalar reverses its vector. Horizontal and vertical contributions sum separately. | Drive two sets of rollers while the supporting street moves.                      | The bell reaches the required fixed-grid position under the combined motion.                     |
| Separate path from displacement  | Addition gives the same resultant in either order. Intermediate positions may differ.        | Order two street movements, scale them and nominate the intervening stop.         | Both the final position and the recorded first stop agree with the route, including any closure. |

## Scene

A fixed ivory survey grid over moving ochre tiles. Trace the bell’s route and inspect the intermediate stop.

## Levels

### First span

Tutorial (stage 2). Skill: Find a vector between two points. ID: `sideways-city-l1`.

**Suren says:** The survey arm begins on the red cross. The city origin is two steps east and one step down.

**Player instruction:** Reach the bell from the cross. Fit the shortest straight cable that reaches exactly.

- **East component x:** -6 to 6 in steps of 1
- **North component y:** -6 to 6 in steps of 1
- **Cable length in tiles:** 0 / √2 / √5 / √10 / √13 / 5 / √41

**Starting setup:** East component x: 1; North component y: 5; Cable length in tiles: 5

**A correct setup:** East component x: 3; North component y: 4; Cable length in tiles: 5

**When it works:** Three east, four north, five straight across.

**Hints, one at a time:**

1. Subtract the start coordinates.
2. The two changes are three and four.
3. Use 3, 4 and the five-tile cable.

**Another way to picture it:** Join the two guides into a right triangle. The cable crosses it diagonally.

### The quiet centre

Guided exploration (stage 3). Skill: Combine signed multiples. ID: `sideways-city-l2`.

**Suren says:** The council wants the bell still while the streets pass beneath it.

**Player instruction:** Counter one period of street motion. Keep the bell at the origin.

- **Roller U (1, 0):** -3 to 3 in steps of 1
- **Roller V (0, 1):** -3 to 3 in steps of 1

**Starting setup:** Roller U (1, 0): 2; Roller V (0, 1): -1

**A correct setup:** Roller U (1, 0): -2; Roller V (0, 1): 1

**When it works:** Movement below, no movement against the skyline.

**Hints, one at a time:**

1. Look for the opposite of D.
2. Move two west and one north relative to the street.
3. Set U to −2 and V to 1.

**Another way to picture it:** Pair each drift arrow with its opposite, tip to tail.

### The west stair

Challenge (stage 4). Skill: Find a vector between two points. ID: `sideways-city-l3`.

**Suren says:** The old cable still fits if I walk the route backwards. The arm doesn’t.

**Player instruction:** Send the arm to the stair and fit the exact cable.

- **East component x:** -6 to 6 in steps of 1
- **North component y:** -6 to 6 in steps of 1
- **Cable length in tiles:** 0 / √2 / √5 / √10 / √13 / 5 / √41

**Starting setup:** East component x: 3; North component y: -2; Cable length in tiles: √13

**A correct setup:** East component x: -3; North component y: 2; Cable length in tiles: √13

**When it works:** The square root kept the length. The signs chose the destination.

**Hints, one at a time:**

1. The x-coordinate must decrease.
2. Go three west, two north. Add nine and four.
3. Choose −3, 2 and √13.

**Another way to picture it:** Walk the arrow backwards. The distance stays fixed but both signs reverse.

### Cross-grain

Challenge (stage 4). Skill: Combine signed multiples. ID: `sideways-city-l4`.

**Suren says:** Each wheel changes both coordinates. One goes uphill and the other downhill.

**Player instruction:** Keep the bell at (2, 2) after one period.

- **Roller U (1, 1):** -3 to 3 in steps of 1
- **Roller V (1, −1):** -3 to 3 in steps of 1

**Starting setup:** Roller U (1, 1): 3; Roller V (1, −1): -1

**A correct setup:** Roller U (1, 1): 1; Roller V (1, −1): 2

**When it works:** Three east. One south. The square moved out from under us again.

**Hints, one at a time:**

1. Write the correction as aU + bV.
2. Use a + b = 3 and a − b = −1.
3. Turn U once and V twice.

**Another way to picture it:** Read the diagonal wheels as two sums. East uses a + b. North uses a − b.

### The locked arcade

Problem-solving mission (stage 5). Skill: Separate path from displacement. ID: `sideways-city-l5`.

**Suren says:** The final position looks right. The intermediate stop has its shutters down.

**Player instruction:** Reach the goal in two legs. Choose a permitted first stop and mark it.

- **Roller U (2, 1):** -3 to 3 in steps of 1
- **Roller V (1, −1):** -3 to 3 in steps of 1
- **Street order:** U first / V first
- **First stop:** A (2, 1) / B (2, −2) · closed / C (1, −1) / D (4, 2)

**Starting setup:** Roller U (2, 1): 1; Roller V (1, −1): 2; Street order: V first; First stop: B (2, −2) · closed

**A correct setup:** Roller U (2, 1): 1; Roller V (1, −1): 2; Street order: U first; First stop: A (2, 1)

**When it works:** One swap kept the destination and changed the visit.

**Hints, one at a time:**

1. Find the two scaled arrows.
2. One U plus two V reaches the goal.
3. Set 1, 2, U first and A.

**Another way to picture it:** Two routes have the same end. Check which first leg avoids the shutter.

### Half a route

Problem-solving mission (stage 5). Skill: Find a vector between two points. ID: `sideways-city-l6`.

**Suren says:** The surveyor folded the map in half. This little cross marks the halfway point.

**Player instruction:** Reconstruct the complete displacement and cable from the midpoint.

- **East component x:** -6 to 6 in steps of 1
- **North component y:** -6 to 6 in steps of 1
- **Cable length in tiles:** 0 / √2 / √5 / √10 / √13 / 5 / √41

**Starting setup:** East component x: 3; North component y: -2; Cable length in tiles: √13

**A correct setup:** East component x: 5; North component y: -4; Cable length in tiles: √41

**When it works:** Two identical half moves end at the hidden pin.

**Hints, one at a time:**

1. Subtract the start from the midpoint.
2. Double 2.5 east and 2 south.
3. Use 5, −4 and √41.

**Another way to picture it:** Copy the exact half arrow, starting at the fold. The two halves must match.

### The double slide

Advanced mission (stage 6). Skill: Combine signed multiples. ID: `sideways-city-l7`.

**Suren says:** I can see the brass landing. We must let both floor panels pass first.

**Player instruction:** Reach (4, 2) after two drifts and one combined correction.

- **Roller U (2, 1):** -3 to 3 in steps of 1
- **Roller V (−1, 2):** -3 to 3 in steps of 1

**Starting setup:** Roller U (2, 1): 2; Roller V (−1, 2): 1

**A correct setup:** Roller U (2, 1): 2; Roller V (−1, 2): -1

**When it works:** Our rollers travelled due east together.

**Hints, one at a time:**

1. First subtract twice D.
2. Solve 2a − b = 5 and a + 2b = 0.
3. Use U twice and V once in reverse.

**Another way to picture it:** After both drifts you are at (−1, 2). Solve 2a − b = 5 and a + 2b = 0.

### The face of the bell

Final challenge (stage 7). Skill: Separate path from displacement. ID: `sideways-city-l8`.

**Suren says:** The last street turns the bell towards the crowd. Which face shall we show them?

**Player instruction:** Reach the square. Choose the street order and mark the place where the first leg ends.

- **Roller U (2, 1):** -3 to 3 in steps of 1
- **Roller V (−1, 2):** -3 to 3 in steps of 1
- **Street order:** U first / V first
- **First stop:** A (4, 2) / B (−2, 4) / C (2, 1) / D (−1, 2)

**Starting setup:** Roller U (2, 1): 2; Roller V (−1, 2): 2; Street order: U first; First stop: B (−2, 4)

**A correct setup:** Roller U (2, 1): 2; Roller V (−1, 2): 2; Street order: U first; First stop: A (4, 2)

**When it works:** The market has its emblem.

**Hints, one at a time:**

1. Solve both endpoint equations together.
2. Double both arrows. Choose which goes first.
3. Use 2 and 2 with U then A, or with V then B.

**Another way to picture it:** Compare the first two arrows leaving the origin. Which stop is at the end of yours?

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Below the arch

Challenge (stage 4). Skill: Find a vector between two points. ID: `sideways-city-r1`.

**Suren says:** Take the short diagonal down.

**Player instruction:** Go from (2, 2) to (1, −1) and fit a cable.

- **East component x:** -6 to 6 in steps of 1
- **North component y:** -6 to 6 in steps of 1
- **Cable length in tiles:** 0 / √2 / √5 / √10 / √13 / 5 / √41

**Starting setup:** East component x: 1; North component y: 3; Cable length in tiles: √10

**A correct setup:** East component x: -1; North component y: -3; Cable length in tiles: √10

**When it works:** There’s the arch.

**Hints, one at a time:**

1. End minus start.
2. Subtract two from each final coordinate.
3. Use −1, −3 and √10.

**Another way to picture it:** Look for a right triangle one tile wide and three tiles high.

### A moving seat

Challenge (stage 4). Skill: Combine signed multiples. ID: `sideways-city-r2`.

**Suren says:** Aim west of the origin.

**Player instruction:** Start at O. D = (2, 3), U = (1, 2), V = (−2, 1). Reach (−2, 0) after one drift.

- **Roller U (1, 2):** -3 to 3 in steps of 1
- **Roller V (−2, 1):** -3 to 3 in steps of 1

**Starting setup:** Roller U (1, 2): -1; Roller V (−2, 1): 1

**A correct setup:** Roller U (1, 2): -2; Roller V (−2, 1): 1

**When it works:** Exactly west.

**Hints, one at a time:**

1. Seek correction (−4, −3).
2. Try adding V to a negative multiple of U.
3. Use −2, 1.

**Another way to picture it:** Add the contributions (−2, −4) and (−2, 1).

### The closed lane

Challenge (stage 4). Skill: Separate path from displacement. ID: `sideways-city-r3`.

**Suren says:** Use the open corner.

**Player instruction:** Start (−1, −2), finish (−1, 2). U = (1, 2), V = (2, 0). A (1, 2) is closed. B (−3, −2), C (−2, −2) and D (0, 0) are open.

- **Roller U (1, 2):** -3 to 3 in steps of 1
- **Roller V (2, 0):** -3 to 3 in steps of 1
- **Street order:** U first / V first
- **First stop:** A (1, 2) · closed / B (−3, −2) / C (−2, −2) / D (0, 0)

**Starting setup:** Roller U (1, 2): 2; Roller V (2, 0): -1; Street order: U first; First stop: A (1, 2) · closed

**A correct setup:** Roller U (1, 2): 2; Roller V (2, 0): -1; Street order: V first; First stop: B (−3, −2)

**When it works:** The open corner worked.

**Hints, one at a time:**

1. Double U to rise four.
2. Cancel its eastward move using reversed V.
3. Set 2, −1, V first and B.

**Another way to picture it:** Lay the reversed arrow at the actual start, not at the origin.

## Bonus mission

Unlocked when every skill is secure.

### Last street home

Bonus mission (stage 8). Skill: Separate path from displacement. ID: `sideways-city-bonus`.

**Suren says:** Two districts want to wave us home.

**Player instruction:** Start at O and reach (0, 3). U = (1, −1), V = (2, 1). Choose A (−2, 2), B (2, 1), C (1, −1) or D (−2, −1).

- **Roller U (1, −1):** -3 to 3 in steps of 1
- **Roller V (2, 1):** -3 to 3 in steps of 1
- **Street order:** U first / V first
- **First stop:** A (−2, 2) / B (2, 1) / C (1, −1) / D (−2, −1)

**Starting setup:** Roller U (1, −1): 2; Roller V (2, 1): 1; Street order: U first; First stop: C (1, −1)

**A correct setup:** Roller U (1, −1): -2; Roller V (2, 1): 1; Street order: U first; First stop: A (−2, 2)

**When it works:** We’re home.

**Hints, one at a time:**

1. Aim for zero horizontal motion.
2. One V supplies two east and one north.
3. Use −2, 1 with U then A or V then B.

**Another way to picture it:** Two west and two east cancel. Compare the remaining northward parts.

## Compare endings

**Turn the bell round** · Keep both wheels at two. Change the street order and mark the other first stop.

Why does the bell reach the same crossing after visiting a different corner?

## Design your own

This experiment and the ending comparison keep the original result and award no XP.

### Invent a moving plaza

Unscored design challenge. Skill: Separate path from displacement. ID: `sideways-city-design`.

**Suren says:** Make two distinct paths from the fountain to one destination.

**Player instruction:** Choose a non-zero setting for each wheel. Place a pin at each first stop, once with U first and once with V first.

- **Roller U (2, 1):** -2 to 2 in steps of 1
- **Roller V (−1, 2):** -2 to 2 in steps of 1
- **U first · x:** -6 to 6 in steps of 1
- **U first · y:** -6 to 6 in steps of 1
- **V first · x:** -6 to 6 in steps of 1
- **V first · y:** -6 to 6 in steps of 1

**Starting setup:** Roller U (2, 1): 0; Roller V (−1, 2): 0; U first · x: 0; U first · y: 0; V first · x: 0; V first · y: 0

**A correct setup:** Roller U (2, 1): 1; Roller V (−1, 2): -1; U first · x: 2; U first · y: 1; V first · x: 1; V first · y: -2

**When it works:** Two routes frame one plaza. The diagonal shows the shared displacement.

**Hints, one at a time:**

1. Use two non-zero legs.
2. Multiply each arrow separately.
3. Put its pin at its tip.

**Another way to picture it:** Track each first move separately.

## Feedback for each misconception

- `x`: Which coordinate did the arm start at? Subtract its east coordinate from the target’s.
- `y`: Which coordinate did the arm start at? Subtract its north coordinate from the target’s.
- `length`: Square the components, add and take the square root.
- `drift`: Take the street’s movement out of the required journey before setting the rollers.
- `end`: Check the total of the two full arrows.
- `closed`: This stop is closed. Try the other street first.
- `card`: Follow the first scaled arrow from the real start.
- `zero`: The two paths have collapsed into one. Give both wheels a non-zero setting.
- `pinU`: Follow the scaled U arrow from the fountain and reset its pin.
- `pinV`: Follow the scaled V arrow from the fountain and reset its pin.

## Rewards and recap

- **Parade Planner:** finish the mission.
- **New Bearings:** solve a level after a test that did not work.
- **City Surveyor:** make every skill secure.
- One route stamp is collected for each level.

- Subtract the start from the destination.
- A negative multiplier reverses an arrow.
- Swapping the legs changes the stop but keeps the sum.
