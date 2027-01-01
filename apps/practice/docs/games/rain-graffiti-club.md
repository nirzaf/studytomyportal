# The Rain Graffiti Club

Generated from `../../packages/game-engine/rain-graffiti-club.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Coordinate mural & shutter puzzle
- **Setting:** An authorised school art wall under a controllable rain curtain
- **Player role:** Rain shutter director
- **Guide:** Ariya, The cheerful founder of the Rain Graffiti Club in a yellow raincoat.
- **Mission:** Solve linear inequalities, place axis-parallel shutters and intersect half-planes with y = x.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> My submarine keeps trying to fly. I think the rain is getting through both shutters.
>
> Practise on the club sign. Then decide which part of the wall the rain can reach.

## Educational mapping

| Skill                         | Learning objective                                                            | Mechanic                                                     | Evidence                                   |
| ----------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------ | ------------------------------------------ |
| Solve a linear inequality     | Find the boundary value, direction and open/closed endpoint on a number line. | Set nozzle stop, spray direction and In/Out edge clip.       | Two independent rays (L3 and L6).          |
| Paint an axis-parallel region | Distinguish vertical (x) and horizontal (y) boundaries and combine two.       | Orient shutters, slide stops and pick the wet side and clip. | Two independent panels (L4 and L7).        |
| Compare two coordinates       | Intersect an outer shutter with the region above or below y = x.              | Layer a fixed axis shutter with a diagonal y = x shutter.    | Two independent intersections (L5 and L8). |

## Scene

Authorised dry concrete wall with subtle rain hatching, solid/dashed shutter boundaries, the white diagonal y = x, and balloon or submarine reveal.

## Levels

### A drip on the dot

Tutorial (stage 2). Skill: Solve a linear inequality. ID: `rain-graffiti-club-l1`.

**Ariya says:** We’re a drop too generous. Try the dot itself in the rule.

**Player instruction:** Spray every position where 2x + 1 > 5.

- **Nozzle stop:** -4 to 4 in steps of 1
- **Spray side:** Left / Right
- **Endpoint clip:** In (solid) / Out (dashed)

**Starting setup:** Nozzle stop: 2; Spray side: Right; Endpoint clip: In (solid)

**A correct setup:** Nozzle stop: 2; Spray side: Right; Endpoint clip: Out (dashed)

**When it works:** The bead on two stayed dry.

**Hints, one at a time:**

1. Find the point where both sides are equal.
2. Try three, then try two.
3. Set two, spray right and leave the point out.

**Another way to picture it:** Compare the values at 1, 2 and 3 above their ticks.

### Under the awning

Guided exploration (stage 3). Skill: Paint an axis-parallel region. ID: `rain-graffiti-club-l2`.

**Ariya says:** Every bead on this awning has the same first coordinate.

**Player instruction:** Soak the whole side where x is at most −1, including the awning.

- **Shutter axis:** x (vertical) / y (horizontal)
- **Edge stop:** -4 to 4 in steps of 1
- **Wet side:** Below / Above
- **Edge clip:** In (solid) / Out (dashed)

**Starting setup:** Shutter axis: y (horizontal); Edge stop: -1; Wet side: Below; Edge clip: In (solid)

**A correct setup:** Shutter axis: x (vertical); Edge stop: -1; Wet side: Left; Edge clip: In (solid)

**When it works:** All along that edge x stays at minus one.

**Hints, one at a time:**

1. Follow the first coordinate.
2. Minus two belongs to the wet side.
3. Use x, minus one, Left, In.

**Another way to picture it:** Arrows project both ends of the awning onto x = −1.

### The backwards gutter

Challenge (stage 4). Skill: Solve a linear inequality. ID: `rain-graffiti-club-l3`.

**Ariya says:** The further right I go, the smaller the reading gets.

**Player instruction:** Wet every point where 6 − 2x ≥ 0.

- **Nozzle stop:** -4 to 4 in steps of 1
- **Spray side:** Left / Right
- **Endpoint clip:** In (solid) / Out (dashed)

**Starting setup:** Nozzle stop: 3; Spray side: Right; Endpoint clip: In (solid)

**A correct setup:** Nozzle stop: 3; Spray side: Left; Endpoint clip: In (solid)

**When it works:** The negative divisor turned the comparison round.

**Hints, one at a time:**

1. Subtract six from both sides.
2. Dividing by minus two reverses the comparison.
3. Set three, Left, In.

**Another way to picture it:** Gutter readings read 2, 0 and −2 above x = 2, 3 and 4.

### The tide mark

Challenge (stage 4). Skill: Paint an axis-parallel region. ID: `rain-graffiti-club-l4`.

**Ariya says:** The tide line is under the origin. Our last mark is up in the clouds.

**Player instruction:** Raise the harbour from every point where y + 2 > 0.

- **Shutter axis:** x (vertical) / y (horizontal)
- **Edge stop:** -4 to 4 in steps of 1
- **Wet side:** Below / Above
- **Edge clip:** In (solid) / Out (dashed)

**Starting setup:** Shutter axis: y (horizontal); Edge stop: 2; Wet side: Above; Edge clip: Out (dashed)

**A correct setup:** Shutter axis: y (horizontal); Edge stop: -2; Wet side: Above; Edge clip: Out (dashed)

**When it works:** Even a height of minus one works.

**Hints, one at a time:**

1. Find the height that gives zero.
2. Subtract two, then look above the line.
3. Choose y, minus two, Above, Out.

**Another way to picture it:** Points (−3, −2) and (4, −2) both sit at height −2.

### A staircase in the rain

Problem-solving mission (stage 5). Skill: Compare two coordinates. ID: `rain-graffiti-club-l5`.

**Ariya says:** The stone steps can get wet. The column at three must stay dry.

**Player instruction:** Paint only where x < 3 and y ≥ x.

- **x shutter stop:** -4 to 4 in steps of 1
- **x wet side:** Left / Right
- **x edge clip:** In (solid) / Out (dashed)
- **Diagonal bank (y = x):** Above / Below
- **Diagonal clip:** In (solid) / Out (dashed)

**Starting setup:** x shutter stop: 3; x wet side: Left; x edge clip: Out (dashed); Diagonal bank (y = x): Below; Diagonal clip: In (solid)

**A correct setup:** x shutter stop: 3; x wet side: Left; x edge clip: Out (dashed); Diagonal bank (y = x): Above; Diagonal clip: In (solid)

**When it works:** The steps belong right up to the other shutter.

**Hints, one at a time:**

1. Cover the columns from three onwards.
2. In the rest, keep heights at least as large as x.
3. Use three, Left, Out. Then Above, In.

**Another way to picture it:** Compare the two separate wet sheets and their overlap.

### The two shopfronts

Problem-solving mission (stage 5). Skill: Solve a linear inequality. ID: `rain-graffiti-club-l6`.

**Ariya says:** The first shop only wants the stretch where its reading is smaller.

**Player instruction:** Spray the sign where 4x − 1 < 2x − 5.

- **Nozzle stop:** -4 to 4 in steps of 1
- **Spray side:** Left / Right
- **Endpoint clip:** In (solid) / Out (dashed)

**Starting setup:** Nozzle stop: -2; Spray side: Left; Endpoint clip: In (solid)

**A correct setup:** Nozzle stop: -2; Spray side: Left; Endpoint clip: Out (dashed)

**When it works:** At minus two both meters read minus nine.

**Hints, one at a time:**

1. Take two lots of x from both sides.
2. Add one to both sides and halve.
3. Use minus two, Left, Out.

**Another way to picture it:** Compare meter readings at −3, −2 and −1.

### Corner of the courtyard

Advanced mission (stage 6). Skill: Paint an axis-parallel region. ID: `rain-graffiti-club-l7`.

**Ariya says:** One shutter lets a border in. The other keeps a border out.

**Player instruction:** Reveal exactly the courtyard where 2x + 4 > 0 and 3y ≤ 6.

- **x shutter stop:** -4 to 4 in steps of 1
- **x wet side:** Left / Right
- **x edge clip:** In (solid) / Out (dashed)
- **y shutter stop:** -4 to 4 in steps of 1
- **y wet side:** Below / Above
- **y edge clip:** In (solid) / Out (dashed)

**Starting setup:** x shutter stop: -2; x wet side: Right; x edge clip: In (solid); y shutter stop: 2; y wet side: Below; y edge clip: Out (dashed)

**A correct setup:** x shutter stop: -2; x wet side: Right; x edge clip: Out (dashed); y shutter stop: 2; y wet side: Below; y edge clip: In (solid)

**When it works:** The roof is wet wherever the left edge lets it through.

**Hints, one at a time:**

1. Solve each chalk rule on its own.
2. Keep right of minus two and at or below two.
3. Set minus two, Right, Out. Then two, Below, In.

**Another way to picture it:** The crossing point (−2, 2) stays dry because the x shutter is Out.

### One river, two secrets

Final challenge (stage 7). Skill: Compare two coordinates. ID: `rain-graffiti-club-l8`.

**Ariya says:** I hid a different vehicle on each bank. Choose which one gets to move.

**Player instruction:** Keep x at least −1. On that part of the wall wet one whole bank of y = x. Keep the white line dry.

- **x shutter stop:** -4 to 4 in steps of 1
- **x wet side:** Left / Right
- **x edge clip:** In (solid) / Out (dashed)
- **Diagonal bank (y = x):** Above / Below
- **Diagonal clip:** In (solid) / Out (dashed)

**Starting setup:** x shutter stop: -1; x wet side: Right; x edge clip: In (solid); Diagonal bank (y = x): Above; Diagonal clip: In (solid)

**A correct setup:** x shutter stop: -1; x wet side: Right; x edge clip: In (solid); Diagonal bank (y = x): Above; Diagonal clip: Out (dashed)

**When it works:** A hot-air balloon lifts its basket with a short hiss. There’s a whole harbour under that basket!

**Hints, one at a time:**

1. Set the outer edge first.
2. The outer edge admits equality. The river excludes it.
3. Use minus one, Right, In. Pick Above or Below and set Out.

**Another way to picture it:** Test (0, 3) above, (2, 2) on the line, and (3, 0) below.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Puddle trail

Challenge (stage 4). Skill: Solve a linear inequality. ID: `rain-graffiti-club-r1`.

**Ariya says:** The numbers drop as we move right.

**Player instruction:** Spray 9 − 3x < 12.

- **Nozzle stop:** -4 to 4 in steps of 1
- **Spray side:** Left / Right
- **Endpoint clip:** In (solid) / Out (dashed)

**Starting setup:** Nozzle stop: -1; Spray side: Left; Endpoint clip: Out (dashed)

**A correct setup:** Nozzle stop: -1; Spray side: Right; Endpoint clip: Out (dashed)

**When it works:** The trail leads right.

**Hints, one at a time:**

1. Subtract nine.
2. Divide by minus three and reverse.
3. Use minus one, Right, Out.

**Another way to picture it:** Readings at −2, −1 and 0 are 15, 12 and 9.

### Drain cover

Challenge (stage 4). Skill: Paint an axis-parallel region. ID: `rain-graffiti-club-r2`.

**Ariya says:** Leave the cover in the wet area.

**Player instruction:** Wet y ≤ −3.

- **Shutter axis:** x (vertical) / y (horizontal)
- **Edge stop:** -4 to 4 in steps of 1
- **Wet side:** Left / Right
- **Edge clip:** In (solid) / Out (dashed)

**Starting setup:** Shutter axis: x (vertical); Edge stop: -3; Wet side: Left; Edge clip: In (solid)

**A correct setup:** Shutter axis: y (horizontal); Edge stop: -3; Wet side: Below; Edge clip: In (solid)

**When it works:** The drain shows through.

**Hints, one at a time:**

1. Follow y.
2. Include the whole row at minus three.
3. Set y, minus three, Below, In.

**Another way to picture it:** Mark the entire horizontal line y = −3 from edge to edge.

### Footbridge

Challenge (stage 4). Skill: Compare two coordinates. ID: `rain-graffiti-club-r3`.

**Ariya says:** The bridge sits on the diagonal.

**Player instruction:** With the x shutter, wet x > 0 and y ≤ x.

- **x shutter stop:** -4 to 4 in steps of 1
- **x wet side:** Left / Right
- **x edge clip:** In (solid) / Out (dashed)
- **Diagonal bank (y = x):** Above / Below
- **Diagonal clip:** In (solid) / Out (dashed)

**Starting setup:** x shutter stop: 0; x wet side: Right; x edge clip: Out (dashed); Diagonal bank (y = x): Below; Diagonal clip: Out (dashed)

**A correct setup:** x shutter stop: 0; x wet side: Right; x edge clip: Out (dashed); Diagonal bank (y = x): Below; Diagonal clip: In (solid)

**When it works:** The bridge reaches the bank.

**Hints, one at a time:**

1. Avoid the vertical axis.
2. Include the bridge on the lower bank.
3. Use zero, Right, Out. Then Below, In.

**Another way to picture it:** Tag (0, 0) dry and (2, 2) wet separately.

## Bonus mission

Unlocked when every skill is secure.

### Rooftop twins

Bonus mission (stage 8). Skill: Compare two coordinates. ID: `rain-graffiti-club-bonus`.

**Ariya says:** Let the stripe turn silver.

**Player instruction:** Below y = 2, wet either whole bank and include its diagonal edge.

- **y shutter stop:** -4 to 4 in steps of 1
- **y wet side:** Below / Above
- **y edge clip:** In (solid) / Out (dashed)
- **Diagonal bank (y = x):** Above / Below
- **Diagonal clip:** In (solid) / Out (dashed)

**Starting setup:** y shutter stop: 2; y wet side: Below; y edge clip: In (solid); Diagonal bank (y = x): Above; Diagonal clip: Out (dashed)

**A correct setup:** y shutter stop: 2; y wet side: Below; y edge clip: Out (dashed); Diagonal bank (y = x): Above; Diagonal clip: In (solid)

**When it works:** The roof has a silver signature: a silver sandbag gleams above the diagonal.

**Hints, one at a time:**

1. Keep heights below two.
2. Wet equal coordinates if the first shutter allows them.
3. Set two, Below, Out. Choose either bank with In.

**Another way to picture it:** (1, 1) is wet on either bank while (2, 2) stays dry.

## Feedback for each misconception

- `l1-eq`: At two, the left side equals five. This sign asks for more than five.
- `l2-horiz`: You can walk up the awning without changing x. Which shutter keeps x fixed?
- `l2-out`: At most includes the limit.
- `l3-right`: At four you get minus two. That side would paint a negative reading.
- `l3-out`: A reading of zero is allowed.
- `l4-stop`: At height zero the expression is two. The origin should get wet.
- `l4-in`: On the line the expression becomes zero.
- `l5-below`: At (1, 2) the height is greater than the first coordinate. Which bank contains it?
- `l5-dry-diag`: Try (1, 1). Both rules let that step through.
- `l6-in`: The readings tie here. The first has to be smaller.
- `l6-right`: At zero, minus one is greater than minus five.
- `l7-x-in`: At (−2, 0) the first reading is zero.
- `l7-y-out`: At (0, 2) the second reading is exactly six. That is allowed.
- `l8-wet-diag`: At (2, 2) the coordinates match. That drop would stain the white stripe.
- `l8-miss-edge`: At minus one the bank still belongs to the picture.
- `r1-left`: At zero, nine is already less than twelve.
- `r2-axis`: This rule follows the height of the drain.
- `r3-out`: At (2, 2) both rules hold.
- `bonus-in`: The roof must stay dry even at the crossing.
- `wrong-axis`: Which coordinate stays fixed along this edge?
- `wrong-stop`: Find where the two sides balance.
- `wrong-side`: Try a drop on the other side.
- `wrong-clip`: Does equality belong here?
- `wrong-diag-side`: Compare the height with x at the marked drop.

## Rewards and recap

- **Wall Artist:** finish the mission.
- **Dry and Retry:** solve a level after a test that did not work.
- **Rain Director:** make every skill secure.
- One mural tile is collected for each level.

- Dividing both sides by a negative number reverses the inequality sign.
- A solid edge (In) includes equality; a dashed edge (Out) excludes it.
- A drop gets through only when it satisfies every shutter at once.
