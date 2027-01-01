# Meridian Relay

Generated from `../../packages/game-engine/meridian-relay.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Cartographic engineering and mathematical investigation
- **Setting:** A luminous coastal city, surveyed from a rooftop map table.
- **Player role:** Relay route designer
- **Guide:** Mira, A mapmaker who uses the grid to test every claim about the city.
- **Mission:** Restore eight relay routes using Cartesian straight-line equations.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> The festival starts after sunset, but the relay map needs your help.
>
> Each route is a mathematical line. Set its direction and height, locate junctions and compare the two corridors.

## Educational mapping

| Skill                      | Learning objective                                                                     | Mechanic                                               | Evidence                                                                        |
| -------------------------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------- |
| Straight-line equation     | Derive y = mx + b for a non-vertical line through two points.                          | Adjust gradient and y-intercept to join marked points. | Two independent equations pass both coordinate checks.                          |
| Intersection               | Construct a line through the intersection of non-parallel lines and a new point.       | Calculate the crossing and align a new route.          | Two different junctions are solved without support.                             |
| Parallel and perpendicular | Use gradient relationships to construct non-vertical parallel and perpendicular lines. | Choose a direction and shift it through a marker.      | Independently complete a perpendicular route and one of two parallel corridors. |

## Scene

Top-down sunset survey board with precisely scaled numbered axes, amber and violet fixed routes, an animated turquoise relay line and distinct marked coordinates. Optional 3D map follows the same clipped line geometry; accessible sliders always work without WebGL or sound.

## Levels

### Beacon calibration

Tutorial (stage 2). Skill: Straight-line equation. ID: `meridian-relay-l1`.

**Mira says:** The tide has lifted the first two relay markers. The map still knows their coordinates.

**Player instruction:** Set the line through A (−2, −3) and B (2, 5).

- **Gradient m:** -4 to 4 in steps of 1
- **Intercept b:** -6 to 6 in steps of 1

**Starting setup:** Gradient m: 0; Intercept b: 0

**A correct setup:** Gradient m: 2; Intercept b: 1

**When it works:** The two markers share y = 2x + 1. The first relay is calibrated.

**Hints, one at a time:**

1. Compare the change in y with the change in x.
2. The rise is 8 over a run of 4.
3. Set m = 2 and substitute either point to obtain b = 1.

**Another way to picture it:** Count eight grid intervals upward and four rightward, then follow the line back to the vertical axis.

### The canal crossing

Guided exploration (stage 3). Skill: Intersection. ID: `meridian-relay-l2`.

**Mira says:** Two old paths cross beneath a footbridge. A new signal must reach the hillside marker from that junction.

**Player instruction:** Find the crossing of y = x + 1 and y = −x + 5. Set a line through it and A (−1, −3).

- **Gradient m:** -4 to 4 in steps of 1
- **Intercept b:** -6 to 6 in steps of 1

**Starting setup:** Gradient m: 0; Intercept b: 0

**A correct setup:** Gradient m: 2; Intercept b: -1

**When it works:** Your line passes through (2, 3) and links the hillside relay.

**Hints, one at a time:**

1. Equalise the two expressions for y.
2. They meet at (2, 3). Find the slope from A to this point.
3. m = 2 and b = −1.

**Another way to picture it:** Use the two known lines to locate their common point before constructing your own.

### The descending street

Challenge (stage 4). Skill: Straight-line equation. ID: `meridian-relay-l3`.

**Mira says:** This street descends towards the harbour; a negative gradient is not a negative length.

**Player instruction:** Link A (−3, 4) and B (1, −4).

- **Gradient m:** -4 to 4 in steps of 1
- **Intercept b:** -6 to 6 in steps of 1

**Starting setup:** Gradient m: 2; Intercept b: 0

**A correct setup:** Gradient m: -2; Intercept b: -2

**When it works:** A negative gradient describes the correct descent.

**Hints, one at a time:**

1. Moving right, does y go up or down?
2. Rise/run is −8/4.
3. Use m = −2 and b = −2.

**Another way to picture it:** Keep the order of subtraction consistent in both coordinates.

### The level quay

Challenge (stage 4). Skill: Straight-line equation. ID: `meridian-relay-l4`.

**Mira says:** The quay edge is level from east to west. Keep its height while adjusting the gradient.

**Player instruction:** Join A (−2, 2) and B (2, 2).

- **Gradient m:** -4 to 4 in steps of 1
- **Intercept b:** -6 to 6 in steps of 1

**Starting setup:** Gradient m: 1; Intercept b: 0

**A correct setup:** Gradient m: 0; Intercept b: 2

**When it works:** The whole quay lies on y = 2.

**Hints, one at a time:**

1. The two y-coordinates match.
2. A horizontal line has gradient zero.
3. Set m = 0, b = 2.

**Another way to picture it:** Find the line whose height does not change as x changes.

### The rooftop echo

Problem-solving mission (stage 5). Skill: Intersection. ID: `meridian-relay-l5`.

**Mira says:** A pair of survey records fixes the old rooftop junction. The replacement relay is lower down.

**Player instruction:** Through the intersection of y = 2x − 3 and y = −x + 3, reach A (0, −5).

- **Gradient m:** -4 to 4 in steps of 1
- **Intercept b:** -6 to 6 in steps of 1

**Starting setup:** Gradient m: 1; Intercept b: -1

**A correct setup:** Gradient m: 3; Intercept b: -5

**When it works:** The new route passes the old crossing without following either old line.

**Hints, one at a time:**

1. Find the old junction by equating y.
2. It is (2, 1); A is the y-intercept.
3. Set m = 3 and b = −5.

**Another way to picture it:** The required y-intercept is the new marker at x = 0. The gradient is the remaining change.

### The archive causeway

Problem-solving mission (stage 5). Skill: Intersection. ID: `meridian-relay-l6`.

**Mira says:** A lost junction must be recovered from the old map. The archive sits four grid intervals west of it.

**Player instruction:** Build a line through the intersection of y = x − 4 and y = −2x + 5, and A (−1, 3).

- **Gradient m:** -4 to 4 in steps of 1
- **Intercept b:** -6 to 6 in steps of 1

**Starting setup:** Gradient m: 2; Intercept b: 0

**A correct setup:** Gradient m: -1; Intercept b: 2

**When it works:** The archive can hear the relay from the calculated junction.

**Hints, one at a time:**

1. Solve x − 4 = −2x + 5.
2. The crossing is (3, −1); moving right four units lowers y by four.
3. Set m = −1, b = 2.

**Another way to picture it:** Substitute your candidate equation into both required points to check your result.

### The perpendicular pier

Advanced mission (stage 6). Skill: Parallel and perpendicular. ID: `meridian-relay-l7`.

**Mira says:** This pier must meet the old channel at a right angle. A shallow channel needs a steep cross-route.

**Player instruction:** Pass through A (2, 1) and be perpendicular to y = x/2 + 1.

- **Gradient m:** -4 to 4 in steps of 1
- **Intercept b:** -6 to 6 in steps of 1

**Starting setup:** Gradient m: 2; Intercept b: 1

**A correct setup:** Gradient m: -2; Intercept b: 5

**When it works:** The product of the gradients is −1, and the marker is on the route.

**Hints, one at a time:**

1. For non-vertical, non-horizontal perpendicular lines, the gradients multiply to −1.
2. The channel gradient is 1/2, so the new gradient is −2.
3. Use b = 1 − (−2 × 2) = 5.

**Another way to picture it:** Compare a rise of 1 over 2 with a fall of 2 over 1: the directions form a right angle.

### Two safe corridors

Final challenge (stage 7). Skill: Parallel and perpendicular. ID: `meridian-relay-l8`.

**Mira says:** The council offers two corridor directions. Either works if the festival relay passes the tower.

**Player instruction:** Pass through A (1, 1), parallel to either the amber corridor y = 2x + 3 or the violet corridor y = −x − 2.

- **Gradient m:** -4 to 4 in steps of 1
- **Intercept b:** -6 to 6 in steps of 1

**Starting setup:** Gradient m: 0; Intercept b: 0

**A correct setup:** Gradient m: 2; Intercept b: -1

**When it works:** A safe corridor connects the festival tower.

**Hints, one at a time:**

1. Parallel lines keep the same gradient.
2. Choose m = 2 or m = −1, then substitute the tower coordinates.
3. Try (m, b) = (2, −1) or (−1, 2).

**Another way to picture it:** Each direction has one intercept that passes through the tower. Explore both after the mission.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### A fresh pair of markers

Challenge (stage 4). Skill: Straight-line equation. ID: `meridian-relay-r-equation`.

**Mira says:** The survey team has placed two new markers.

**Player instruction:** Link A (−2, 1) and B (2, −3).

- **Gradient m:** -4 to 4 in steps of 1
- **Intercept b:** -6 to 6 in steps of 1

**Starting setup:** Gradient m: 1; Intercept b: 0

**A correct setup:** Gradient m: -1; Intercept b: -1

**When it works:** This pair also fits your line.

**Hints, one at a time:**

1. Use signed changes.
2. −4 divided by 4 is −1.
3. Use m = −1, b = −1.

**Another way to picture it:** Check both points by substitution.

### The second crossing

Challenge (stage 4). Skill: Intersection. ID: `meridian-relay-r-junction`.

**Mira says:** The survey map gives two lines, not the crossing itself.

**Player instruction:** Join A (0, 2) to the crossing of y = 2x and y = 4.

- **Gradient m:** -4 to 4 in steps of 1
- **Intercept b:** -6 to 6 in steps of 1

**Starting setup:** Gradient m: 0; Intercept b: 0

**A correct setup:** Gradient m: 1; Intercept b: 2

**When it works:** The marker and crossing both fit.

**Hints, one at a time:**

1. Solve 2x = 4.
2. The crossing is (2, 4).
3. Use m = 1, b = 2.

**Another way to picture it:** Read b directly from A, since x = 0 there.

### A companion route

Challenge (stage 4). Skill: Parallel and perpendicular. ID: `meridian-relay-r-orientation`.

**Mira says:** A second route must run in the same direction but through a new marker.

**Player instruction:** Pass through A (1, 1), parallel to y = 3x − 4.

- **Gradient m:** -4 to 4 in steps of 1
- **Intercept b:** -6 to 6 in steps of 1

**Starting setup:** Gradient m: 0; Intercept b: 1

**A correct setup:** Gradient m: 3; Intercept b: -2

**When it works:** The routes share a direction without coinciding.

**Hints, one at a time:**

1. Parallel gradients are equal.
2. Use m = 3 and substitute A.
3. Set b = −2.

**Another way to picture it:** Slide the reference line rather than rotating it.

## Bonus mission

Unlocked when every skill is secure.

### The star compass

Bonus mission (stage 8). Skill: Parallel and perpendicular. ID: `meridian-relay-bonus`.

**Mira says:** A telescope restoration needs one last right-angle route.

**Player instruction:** Pass through A (−1, −1), perpendicular to y = −x/3 + 2.

- **Gradient m:** -4 to 4 in steps of 1
- **Intercept b:** -6 to 6 in steps of 1

**Starting setup:** Gradient m: -1; Intercept b: 0

**A correct setup:** Gradient m: 3; Intercept b: 2

**When it works:** The star compass is aligned.

**Hints, one at a time:**

1. Find the negative reciprocal.
2. m = 3. Substitute A.
3. Set b = 2.

**Another way to picture it:** Multiply the two gradients to check the right angle.

## Compare endings

**Compare corridors** · Plan the other corridor through the same tower without changing your recorded mission score.

Both lines pass through the same point, but their different gradients give different directions.

## Design your own

This experiment and the ending comparison keep the original result and award no XP.

### Design the night route

Unscored design challenge. Skill: Parallel and perpendicular. ID: `meridian-relay-design`.

**Mira says:** Plan a new direction around the harbour and compare your ideas.

**Player instruction:** Create either direction through A (−1, 1), parallel to y = 2x − 2 or y = −x + 3. Explain why both routes are valid.

- **Gradient m:** -4 to 4 in steps of 1
- **Intercept b:** -6 to 6 in steps of 1

**Starting setup:** Gradient m: 0; Intercept b: 0

**A correct setup:** Gradient m: 2; Intercept b: 3

**When it works:** Your design keeps the chosen direction and reaches the marker.

**Hints, one at a time:**

1. Pick either corridor.
2. Keep its gradient; shift the line through A.
3. Try (2, 3) or (−1, 0).

**Another way to picture it:** Use the equation to explain your design rather than just matching the picture.

## Feedback for each misconception

- `gradient`: Your line does not have the required direction. Compare signed rise and run, or check the gradient relationship.
- `intercept`: The direction is right, but the line misses a required point. Substitute its coordinates into y = mx + b to find b.

## Rewards and recap

- **Relay restored:** finish the mission.
- **Map detective:** solve a level after a test that did not work.
- **Master surveyor:** make every skill secure.
- One Brass coordinate compass is collected for each level.

- Gradient measures signed change in y divided by change in x.
- Find a crossing by making the two line equations equal, then use that point to construct a new line.
- Parallel lines have equal gradients; non-vertical perpendicular lines with nonzero gradients have product −1.
