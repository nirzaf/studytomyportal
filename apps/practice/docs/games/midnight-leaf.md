# The Midnight Leaf

Generated from `../../packages/game-engine/midnight-leaf.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Optical design puzzle
- **Setting:** A dark gallery beneath a translucent leaf
- **Player role:** Optical designer
- **Guide:** Ari, A projection artist wearing a glowing leaf lens.
- **Mission:** Set the light levels, predict the movement and design the last cell.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> I want a still picture in which the water keeps moving. Can those two things happen together?
>
> Eight lenses project different living cells onto a giant leaf. Striped light falls with solute potential. Pressure lifts the second mark.

## Educational mapping

| Skill                | Learning objective                                                                                     | Mechanic                                                                           | Evidence                                                                                     |
| -------------------- | ------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Combine components   | Add a non-positive solute potential and a non-negative pressure potential for these cells.             | Place two light pins on a signed scale from two recorded cell states.              | Both pins coincide with the calculated totals, including any zero crossing.                  |
| Predict net movement | Water tends to move from higher to lower water potential. Band length measures a potential difference. | Shape and orient the light band across the membrane.                               | Arrow direction and length encode the correct initial sign and magnitude together.           |
| Build equilibrium    | Equal total potentials permit different solute concentrations and turgor pressures.                    | Slide a solute filter and inflate a pressure ring to meet an external light level. | The selected components sum to the outside value and satisfy the commissioned wall pressure. |

## Scene

Each tick represents 0.1 MPa. Compare snapshots at equal height and temperature. Ignore gravity and matrix effects. The outside solution is open to atmospheric pressure. The membrane passes water and retains solute. The band encodes the initial driving difference, with no prediction of rate or volume.

## Levels

### Light wells

Tutorial (stage 2). Skill: Combine components. ID: `midnight-leaf-l1`.

**Ari says:** The striped light falls first. The wall pressure lifts it.

**Player instruction:** Set both pins at their cells’ total water potentials.

- **Left total pin:** -9 to 7 in steps of 1
- **Right total pin:** -9 to 7 in steps of 1

**Starting setup:** Left total pin: -6; Right total pin: -8

**A correct setup:** Left total pin: -6; Right total pin: -4

**When it works:** Positive pressure brings the second total closer to zero.

**Hints, one at a time:**

1. Begin at each striped mark.
2. Add zero on the left and two ticks on the right.
3. Set −0.6 and −0.4 MPa.

**Another way to picture it:** Start at the striped mark on each number line. Lift the pin one tick per chevron.

### The first pulse

Guided exploration (stage 3). Skill: Predict net movement. ID: `midnight-leaf-l2`.

**Ari says:** Zero looks empty on my dial. Is it the higher reading?

**Player instruction:** Point the net water movement and stretch the band across the potential difference.

- **Net direction:** In / Out / Still
- **Band length:** 0 to 16 in steps of 1

**Starting setup:** Net direction: Out; Band length: 5

**A correct setup:** Net direction: In; Band length: 5

**When it works:** Pure water here has the higher potential.

**Hints, one at a time:**

1. Compare zero with a negative value.
2. The higher reading is outside.
3. Point In and use five ticks.

**Another way to picture it:** Read the vertical line from the higher mark downwards.

### Above zero

Challenge (stage 4). Skill: Combine components. ID: `midnight-leaf-l3`.

**Ari says:** My old lens clipped everything above the zero line.

**Player instruction:** Place the pins, allowing either one to pass zero.

- **Left total pin:** -9 to 7 in steps of 1
- **Right total pin:** -9 to 7 in steps of 1

**Starting setup:** Left total pin: 0; Right total pin: 0

**A correct setup:** Left total pin: 2; Right total pin: 0

**When it works:** The left pressure exceeds the magnitude of its solute potential.

**Hints, one at a time:**

1. Add each pair separately.
2. Three upward steps reach zero on the left. Two remain.
3. Set +0.2 and 0.0 MPa.

**Another way to picture it:** Pair each downward step with an upward step. Any unmatched chevrons take you above zero.

### The turned arrow

Challenge (stage 4). Skill: Predict net movement. ID: `midnight-leaf-l4`.

**Ari says:** I drew my first arrow using just the striped marks.

**Player instruction:** Include pressure, then set direction and difference.

- **Net direction:** In / Out / Still
- **Band length:** 0 to 16 in steps of 1

**Starting setup:** Net direction: In; Band length: 2

**A correct setup:** Net direction: Out; Band length: 3

**When it works:** The cell has the greater total despite its more negative solute reading.

**Hints, one at a time:**

1. Build the inside total.
2. Compare minus three with minus six.
3. Point Out and use three ticks.

**Another way to picture it:** Lay the five pressure steps over the solute band before comparing with the outside.

### Held in light

Problem-solving mission (stage 5). Skill: Build equilibrium. ID: `midnight-leaf-l5`.

**Ari says:** The light should stand still while the cell presses on its wall.

**Player instruction:** Keep pressure at +0.3 MPa. Choose the solute potential for zero net movement.

- **Solute filter:** -9 to -1 in steps of 1
- **Pressure ring:** 0 to 8 in steps of 1

**Starting setup:** Solute filter: -3; Pressure ring: 3

**A correct setup:** Solute filter: -6; Pressure ring: 3

**When it works:** Totals match while solute readings differ.

**Hints, one at a time:**

1. Match totals.
2. The filter must begin three ticks below the exterior.
3. Set −0.6 and +0.3 MPa.

**Another way to picture it:** Trace the bracket back three ticks from the exterior mark.

### Twin negatives

Problem-solving mission (stage 5). Skill: Combine components. ID: `midnight-leaf-l6`.

**Ari says:** Which layer changed more between the two views?

**Player instruction:** Pin both totals even if they share a height.

- **Left total pin:** -9 to 7 in steps of 1
- **Right total pin:** -9 to 7 in steps of 1

**Starting setup:** Left total pin: -9; Right total pin: -5

**A correct setup:** Left total pin: -4; Right total pin: -4

**When it works:** Four extra downward steps are offset by four extra upward steps.

**Hints, one at a time:**

1. Use separate sums.
2. Lift the left by five and the right by one.
3. Set both to −0.4 MPa.

**Another way to picture it:** Compare the two stripes with their zero marks aligned. Cancel one downward tick for each upward one.

### Still rain

Advanced mission (stage 6). Skill: Predict net movement. ID: `midnight-leaf-l7`.

**Ari says:** The particles are moving. Should the band move too?

**Player instruction:** Set the net direction and the potential difference.

- **Net direction:** In / Out / Still
- **Band length:** 0 to 16 in steps of 1

**Starting setup:** Net direction: In; Band length: 6

**A correct setup:** Net direction: Still; Band length: 0

**When it works:** Equal opposite movements can leave no net transfer.

**Hints, one at a time:**

1. Include all six upward steps.
2. Both totals are −0.3 MPa.
3. Choose Still and zero ticks.

**Another way to picture it:** Look at the exchange arrows separately from the net marker. Opposite movements can balance.

### The moving still

Final challenge (stage 7). Skill: Build equilibrium. ID: `midnight-leaf-l8`.

**Ari says:** Give me a quiet picture, either resting or braced.

**Player instruction:** Choose zero or +0.5 MPa pressure. Balance the cell with the outside.

- **Solute filter:** -9 to -1 in steps of 1
- **Pressure ring:** 0 to 8 in steps of 1

**Starting setup:** Solute filter: -4; Pressure ring: 5

**A correct setup:** Solute filter: -4; Pressure ring: 0

**When it works:** The net band is still. Your pressure ring tells us which portrait we have.

**Hints, one at a time:**

1. The target sum is minus four.
2. A higher pressure needs a more negative solute potential.
3. Use −0.4 with zero, or −0.9 with +0.5 MPa.

**Another way to picture it:** Follow either bracket down from the outside mark. Each bracket spans the selected pressure.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Low moon

Challenge (stage 4). Skill: Combine components. ID: `midnight-leaf-r1`.

**Ari says:** Look above the rim.

**Player instruction:** Set both pins.

- **Left total pin:** -9 to 7 in steps of 1
- **Right total pin:** -9 to 7 in steps of 1

**Starting setup:** Left total pin: -5; Right total pin: -1

**A correct setup:** Left total pin: -5; Right total pin: 1

**When it works:** One mark on each side.

**Hints, one at a time:**

1. Lift each stripe.
2. One upward step remains on the right.
3. Use −0.5 and +0.1 MPa.

**Another way to picture it:** The right bracket crosses zero. Follow the remaining step above it.

### Bright margin

Challenge (stage 4). Skill: Predict net movement. ID: `midnight-leaf-r2`.

**Ari says:** Both marks are negative.

**Player instruction:** Set the net arrow and length.

- **Net direction:** In / Out / Still
- **Band length:** 0 to 16 in steps of 1

**Starting setup:** Net direction: Out; Band length: 5

**A correct setup:** Net direction: In; Band length: 5

**When it works:** Five ticks inward.

**Hints, one at a time:**

1. Add one inside.
2. Start outside.
3. Choose In and five ticks.

**Another way to picture it:** Compare both marks together on one signed line.

### Quiet edge

Challenge (stage 4). Skill: Build equilibrium. ID: `midnight-leaf-r3`.

**Ari says:** Hold two chevrons.

**Player instruction:** Balance at +0.2 MPa pressure.

- **Solute filter:** -9 to -1 in steps of 1
- **Pressure ring:** 0 to 8 in steps of 1

**Starting setup:** Solute filter: -5; Pressure ring: 2

**A correct setup:** Solute filter: -7; Pressure ring: 2

**When it works:** The totals meet.

**Hints, one at a time:**

1. Aim at minus five.
2. Begin two below it.
3. Use −0.7 and +0.2 MPa.

**Another way to picture it:** Trace the pressure span backwards from the outside value.

## Bonus mission

Unlocked when every skill is secure.

### Reflected leaf

Bonus mission (stage 8). Skill: Build equilibrium. ID: `midnight-leaf-bonus`.

**Ari says:** Both reflections press outwards.

**Player instruction:** Balance with two or four chevrons.

- **Solute filter:** -9 to -1 in steps of 1
- **Pressure ring:** 0 to 8 in steps of 1

**Starting setup:** Solute filter: -2; Pressure ring: 4

**A correct setup:** Solute filter: -4; Pressure ring: 2

**When it works:** Both possible portraits have turgor.

**Hints, one at a time:**

1. End at minus two.
2. Subtract two or four.
3. Use −0.4 with +0.2 or −0.6 with +0.4 MPa.

**Another way to picture it:** Compare both pressure spans. A longer upward span needs a lower start.

## Compare endings

**Project the other outline** · Use the other pressure and a fresh filter. Which cell presses harder against its wall?

How can a flaccid cell and a turgid cell have equal total water potential?

## Design your own

This experiment and the ending comparison keep the original result and award no XP.

### Three quiet windows

Unscored design challenge. Skill: Build equilibrium. ID: `midnight-leaf-design`.

**Ari says:** Compose three cells in the same outside solution with strictly increasing turgor and no net movement.

**Player instruction:** Set the outside reading. Balance all three windows while increasing pressure from left to right.

- **Outside solution:** -6 to -1 in steps of 1
- **Window 1 · Solute filter:** -9 to -1 in steps of 1
- **Window 1 · Pressure ring:** 0 to 8 in steps of 1
- **Window 2 · Solute filter:** -9 to -1 in steps of 1
- **Window 2 · Pressure ring:** 0 to 8 in steps of 1
- **Window 3 · Solute filter:** -9 to -1 in steps of 1
- **Window 3 · Pressure ring:** 0 to 8 in steps of 1

**Starting setup:** Outside solution: -3; Window 1 · Solute filter: -3; Window 1 · Pressure ring: 0; Window 2 · Solute filter: -3; Window 2 · Pressure ring: 0; Window 3 · Solute filter: -3; Window 3 · Pressure ring: 0

**A correct setup:** Outside solution: -3; Window 1 · Solute filter: -3; Window 1 · Pressure ring: 0; Window 2 · Solute filter: -5; Window 2 · Pressure ring: 2; Window 3 · Solute filter: -8; Window 3 · Pressure ring: 5

**When it works:** Three different pressures, one still band.

**Hints, one at a time:**

1. Match each cell to the same outside reading.
2. Increase pressure and lower solute potential by equal steps.
3. Try −0.3 MPa outside and pressures 0.0, +0.2 and +0.5 MPa.

**Another way to picture it:** Keep all three totals on one level.

## Feedback for each misconception

- `midnight-leaf-l1`: Minus eight goes down two more steps. Follow the upward pressure chevrons.
- `midnight-leaf-l2`: Out would start at minus five ticks. Start where the potential is higher.
- `midnight-leaf-l3`: Pure water at atmospheric pressure defines zero. A pressurised cell can have a positive total.
- `midnight-leaf-l4`: Comparing minus eight with minus six leaves out five pressure ticks.
- `midnight-leaf-l5`: Matching solute readings gives a cell total of zero here. The outside is still negative.
- `midnight-leaf-l6`: The two solute marks alone are four ticks apart. Compare the pressure difference as well.
- `midnight-leaf-l7`: Six ticks separate the solute readings. The pressure contribution cancels that difference.
- `midnight-leaf-l8`: Five pressure ticks lift the current total to +0.1 MPa. Lower the filter or release the pressure.
- `midnight-leaf-r1`: The right pressure passes zero.
- `midnight-leaf-r2`: Minus two is higher than minus seven.
- `midnight-leaf-r3`: This total sits two ticks too high.
- `midnight-leaf-bonus`: The filter must offset the positive pressure.
- `omitted`: The pin marks the solute reading alone. Add the pressure.
- `reversed`: Pressure lifts the total. Add it instead of subtracting it.
- `misplaced`: Place the pin at the sum of both readings.
- `direction`: Begin at the higher total and point towards the lower one. Identical totals give no net transfer.
- `length`: Measure the absolute difference. Only a stationary band has zero length.
- `commission`: Choose a commissioned pressure before adjusting the solute filter.
- `unequal`: Adjust the filter until the two water potentials match.
- `window`: Balance each window with the outside solution.
- `rising`: Increase pressure strictly from one cell to the next.

## Rewards and recap

- **Light Keeper:** finish the mission.
- **Refocus:** solve a level after a test that did not work.
- **Water Artist:** make every skill secure.
- One lit vein is collected for each level.

- Add both components.
- Compare the totals to predict the net movement.
- Equal totals can hide very different pressures.
