# The Noon Gate

Generated from `../../packages/game-engine/noon-gate.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Architectural puzzle
- **Setting:** A sunlit model plaza with two hidden mosaics.
- **Player role:** Thermal designer
- **Guide:** Ravi, A model maker in a woven sun hat.
- **Mission:** Choose each metal part, then watch its edge against the ruler.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> There is no handle. What if the day itself moves the gate?
>
> As the two leaves warm, their tips approach. Their first touch will complete a heron or reveal a hidden shoal. The model metals Ash, Reed and Sun expand by 10, 20 and 30 millionths per kelvin respectively.

## Educational mapping

| Skill                 | Learning objective                                                                                   | Mechanic                                                               | Evidence                                                                       |
| --------------------- | ---------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Control length change | Change depends on initial length, linear expansivity and signed temperature difference.              | Select a metal and extend a strip from a fixed end.                    | The free tip reaches its engraved mark within any mounting limit.              |
| Set clearance         | A free hole scales with its surrounding material. Diameter difference is twice the radial clearance. | Select a ring material and size a centred insert.                      | The final bore exceeds the insert diameter by exactly the requested amount.    |
| Time first contact    | Their inward changes add. Each contribution determines the meeting position.                         | Extend two leaves away from their starting tips towards outer anchors. | First contact occurs at the target temperature and satisfies the design brief. |

## Scene

The model uses free, uniform linear expansion. The tips begin at a fixed gap. An enlarged scale shows the true millimetre measurements and stops at first contact.

## Levels

### A line of shade

Tutorial (stage 2). Skill: Control length change. ID: `noon-gate-l1`.

**Ravi says:** The tip should reach the far side of this fine line.

**Player instruction:** Warm by 50 K. Move the tip +1.5 mm using at least 2 m.

- **Metal · millionths per kelvin:** Ash · 10 / Reed · 20 / Sun · 30
- **Initial length:** 1 to 5m in steps of 1

**Starting setup:** Metal · millionths per kelvin: Ash · 10; Initial length: 2m

**A correct setup:** Metal · millionths per kelvin: Ash · 10; Initial length: 3m

**When it works:** Half a millimetre per metre.

**Hints, one at a time:**

1. Compare the growth per metre.
2. Ash grows 0.5 mm per metre here.
3. Fit 3 m of Ash.

**Another way to picture it:** Each half-millimetre on the enlarged ruler represents one metre of Ash at this rise.

### The floating circle

Guided exploration (stage 3). Skill: Set clearance. ID: `noon-gate-l2`.

**Ravi says:** The circular opening changes with the metal.

**Player instruction:** Warm by 40 K. Fit index 4 or higher with 0.1 mm diametral clearance.

- **Metal · millionths per kelvin:** Ash · 10 / Reed · 20 / Sun · 30
- **Insert index:** 1 to 15 in steps of 1

**Starting setup:** Metal · millionths per kelvin: Reed · 20; Insert index: 4

**A correct setup:** Metal · millionths per kelvin: Sun · 30; Insert index: 5

**When it works:** A tenth across the whole diameter.

**Hints, one at a time:**

1. The hole grows too.
2. Sun adds 0.6 mm to the diameter.
3. Use Sun and index 5.

**Another way to picture it:** Imagine a solid disc filling the bore. Its diameter grows with the ring. Remove its centre again.

### Evening retreat

Challenge (stage 4). Skill: Control length change. ID: `noon-gate-l3`.

**Ravi says:** The tip must come back towards its anchor.

**Player instruction:** Cool by 40 K and move the tip −3.2 mm.

- **Metal · millionths per kelvin:** Ash · 10 / Reed · 20 / Sun · 30
- **Initial length:** 1 to 5m in steps of 1

**Starting setup:** Metal · millionths per kelvin: Ash · 10; Initial length: 4m

**A correct setup:** Metal · millionths per kelvin: Reed · 20; Initial length: 4m

**When it works:** Four metres each lost eight tenths of a millimetre.

**Hints, one at a time:**

1. Use a negative change.
2. The metal number times length must be 80.
3. Fit 4 m of Reed.

**Another way to picture it:** All four metres shrink. Add the leftward movements beneath the original strip.

### The hairline border

Challenge (stage 4). Skill: Set clearance. ID: `noon-gate-l4`.

**Ravi says:** I want one tenth of a millimetre on each side.

**Player instruction:** Warm by 30 K. Leave 0.2 mm across the diameter using index 3 or lower.

- **Metal · millionths per kelvin:** Ash · 10 / Reed · 20 / Sun · 30
- **Insert index:** 1 to 15 in steps of 1

**Starting setup:** Metal · millionths per kelvin: Ash · 10; Insert index: 2

**A correct setup:** Metal · millionths per kelvin: Ash · 10; Insert index: 1

**When it works:** Two side gaps make the diameter difference.

**Hints, one at a time:**

1. Double the gap on one side.
2. Ash opens the bore by 0.3 mm.
3. Use Ash and index 1.

**Another way to picture it:** Bracket equal gaps at opposite edges. Both contribute to the diameter difference.

### Unequal leaves

Problem-solving mission (stage 5). Skill: Time first contact. ID: `noon-gate-l5`.

**Ravi says:** The tips must meet just as the model reaches noon.

**Player instruction:** Make first contact after a rise of exactly 50 K.

- **Left length:** 1 to 6m in steps of 1
- **Right length:** 1 to 6m in steps of 1

**Starting setup:** Left length: 1m; Right length: 1m

**A correct setup:** Left length: 2m; Right length: 1m

**When it works:** Twice the length compensated for half the expansivity.

**Hints, one at a time:**

1. Add both inward changes.
2. One metre of Reed contributes 1 mm.
3. Use 2 m left and 1 m right.

**Another way to picture it:** Draw the two inward changes on one ruler. The tips need to cover 2 mm between them.

### The high arch

Problem-solving mission (stage 5). Skill: Control length change. ID: `noon-gate-l6`.

**Ravi says:** The old drawing supplies temperatures instead of a rise.

**Player instruction:** Move the free tip +4.5 mm as the temperature goes from 20 °C to 50 °C.

- **Metal · millionths per kelvin:** Ash · 10 / Reed · 20 / Sun · 30
- **Initial length:** 1 to 5m in steps of 1

**Starting setup:** Metal · millionths per kelvin: Sun · 30; Initial length: 3m

**A correct setup:** Metal · millionths per kelvin: Sun · 30; Initial length: 5m

**When it works:** Thirty kelvin of warming did it.

**Hints, one at a time:**

1. Find the difference.
2. Sun gives 0.9 mm per metre for this rise.
3. Use 5 m of Sun.

**Another way to picture it:** Link the two readings. From 20 °C to 50 °C is a change of 30 K.

### After the shade returns

Advanced mission (stage 6). Skill: Set clearance. ID: `noon-gate-l7`.

**Ravi says:** A larger index now selects a smaller disc.

**Player instruction:** Cool by 40 K. Choose index 6 or higher and leave 0.1 mm across the diameter.

- **Metal · millionths per kelvin:** Ash · 10 / Reed · 20 / Sun · 30
- **Insert index:** 1 to 15 in steps of 1

**Starting setup:** Metal · millionths per kelvin: Sun · 30; Insert index: 6

**A correct setup:** Metal · millionths per kelvin: Sun · 30; Insert index: 7

**When it works:** The hole shrank with the ring.

**Hints, one at a time:**

1. Subtract the shrinkage.
2. Sun loses 0.6 mm.
3. Choose Sun and index 7.

**Another way to picture it:** Align the cold bore and the insert at the same zero. Subtract their diameters.

### Beneath the seam

Final challenge (stage 7). Skill: Time first contact. ID: `noon-gate-l8`.

**Ravi says:** The gate can finish either picture.

**Player instruction:** Make first contact after exactly 50 K of warming, directly over either mark.

- **Left length:** 1 to 6m in steps of 1
- **Right length:** 1 to 6m in steps of 1

**Starting setup:** Left length: 3m; Right length: 4m

**A correct setup:** Left length: 2m; Right length: 5m

**When it works:** The long right leaf reached the bird.

**Hints, one at a time:**

1. At noon each metre gives 1 mm.
2. Keep seven metres altogether.
3. Use 2 and 5 in either order.

**Another way to picture it:** Hold the sum at seven. Exchange one metre to move the seam by one millimetre.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Low roof

Challenge (stage 4). Skill: Control length change. ID: `noon-gate-r1`.

**Ravi says:** Only three metres fit.

**Player instruction:** Warm by 20 K and gain 0.8 mm with at most 3 m.

- **Metal · millionths per kelvin:** Ash · 10 / Reed · 20 / Sun · 30
- **Initial length:** 1 to 5m in steps of 1

**Starting setup:** Metal · millionths per kelvin: Ash · 10; Initial length: 4m

**A correct setup:** Metal · millionths per kelvin: Reed · 20; Initial length: 2m

**When it works:** The roof fits.

**Hints, one at a time:**

1. Find a product of 40.
2. Reed gives 0.4 mm per metre.
3. Use Reed at 2 m.

**Another way to picture it:** Overlay the roof limit at three metres. Use a shorter, more expansive strip.

### Blue rim

Challenge (stage 4). Skill: Set clearance. ID: `noon-gate-r2`.

**Ravi says:** The small lift is back.

**Player instruction:** Warm by 20 K and leave 0.2 mm diametral clearance with index at most 3.

- **Metal · millionths per kelvin:** Ash · 10 / Reed · 20 / Sun · 30
- **Insert index:** 1 to 15 in steps of 1

**Starting setup:** Metal · millionths per kelvin: Ash · 10; Insert index: 2

**A correct setup:** Metal · millionths per kelvin: Reed · 20; Insert index: 2

**When it works:** A clear rim.

**Hints, one at a time:**

1. Add two tenths to the disc.
2. Reed gains four tenths.
3. Use Reed and index 2.

**Another way to picture it:** Add the two equal side gaps to find the required diameter difference.

### Short wing

Challenge (stage 4). Skill: Time first contact. ID: `noon-gate-r3`.

**Ravi says:** The left recess is shorter.

**Player instruction:** Meet after +50 K with the left leaf shorter than the right.

- **Left length:** 1 to 6m in steps of 1
- **Right length:** 1 to 6m in steps of 1

**Starting setup:** Left length: 2m; Right length: 1m

**A correct setup:** Left length: 1m; Right length: 3m

**When it works:** Both tips fit.

**Hints, one at a time:**

1. Compare lengths first.
2. The left contributes 1 mm.
3. Use 1 m left and 3 m right.

**Another way to picture it:** The left recess is shorter. Each metre there contributes twice as much.

## Bonus mission

Unlocked when every skill is secure.

### Small gate

Bonus mission (stage 8). Skill: Time first contact. ID: `noon-gate-bonus`.

**Ravi says:** The smaller carving has two marks too.

**Player instruction:** Meet after +40 K at 0.8 or 1.2 mm from the initial left tip.

- **Left length:** 1 to 6m in steps of 1
- **Right length:** 1 to 6m in steps of 1

**Starting setup:** Left length: 1m; Right length: 4m

**A correct setup:** Left length: 2m; Right length: 3m

**When it works:** The small gate opens.

**Hints, one at a time:**

1. Each metre gives 0.4 mm.
2. Keep five metres total.
3. Use 2 and 3 in either order.

**Another way to picture it:** Divide the 2 mm gap into five equal intervals. Each metre contributes one.

## Compare endings

**Reveal the other mosaic** · Keep the contact temperature. Predict where the seam will fall and bring the other picture to life.

Why does exchanging the two lengths move the seam but preserve the contact temperature?

## Design your own

This experiment and the ending comparison keep the original result and award no XP.

### Centre the seal

Unscored design challenge. Skill: Time first contact. ID: `noon-gate-design`.

**Ravi says:** Both halves of the seal should meet at the centre.

**Player instruction:** Make different metals meet exactly halfway across a gap after a rise of 50 K.

- **Left metal:** Ash · 10 / Reed · 20 / Sun · 30
- **Right metal:** Ash · 10 / Reed · 20 / Sun · 30
- **Left length:** 1 to 6m in steps of 1
- **Right length:** 1 to 6m in steps of 1
- **Initial gap:** 2 mm / 4 mm / 6 mm

**Starting setup:** Left metal: Ash · 10; Right metal: Reed · 20; Left length: 1m; Right length: 1m; Initial gap: 2 mm

**A correct setup:** Left metal: Ash · 10; Right metal: Reed · 20; Left length: 4m; Right length: 2m; Initial gap: 4 mm

**When it works:** Two different metals met at the centre at exactly 50 K.

**Hints, one at a time:**

1. Equal travel means equal growth.
2. Match each length times its metal number.
3. Try Ash at 4 m and Reed at 2 m across 4 mm.

**Another way to picture it:** Compare each length times its metal number.

## Feedback for each misconception

- `socket`: That reaches the line but cannot span the socket.
- `short`: The socket needs at least 2 m. Lengthen the strip.
- `roof`: The displacement fits, but the roof is shorter.
- `long`: Only three metres fit under the roof.
- `retreat`: The direction is right. The retreat is only half the distance.
- `change`: Fifty is the final reading. Subtract the starting reading first.
- `increase`: Increase the travel with a longer strip or a higher metal number.
- `reduce`: Reduce the travel with a shorter strip or a lower metal number.
- `metal`: No allowed disc leaves that gap in a ring of this metal. Try a different metal.
- `lowIndex`: Use an index at or above the stated minimum.
- `highIndex`: The lift only accepts indices 1 to 3.
- `exact`: The diameters match exactly. Leave room for the requested gap.
- `sides`: That leaves 0.1 mm across both sides combined.
- `cold`: The disc just matches the cooled hole. Make it a tenth smaller.
- `blocked`: The disc is too wide. Choose a smaller diameter.
- `large`: The disc leaves too much room. Choose a larger diameter.
- `tight`: Leave more clearance across the full diameter.
- `recess`: Contact is on time. Check which leaf must be shorter.
- `mount`: The left recess is shorter. Make the left leaf shorter than the right.
- `early`: The tips touch too soon. Reduce their total growth.
- `open`: Half a millimetre is still open. Compare what each extra metre would add.
- `later`: Increase the total travel to close the remaining gap.
- `between`: Noon is right. The seam falls between the pictures. Move length from one side to the other.
- `mark`: Keep the total length. Shift the contact point to a marked position.
- `mini`: Check where the tips meet.
- `different`: Choose different metals.
- `unequal`: Match each length times its metal number.

## Rewards and recap

- **Plaza Keeper:** finish the mission.
- **Fine Adjustment:** solve a level after a test that did not work.
- **Thermal Designer:** make every skill secure.
- One tracing is collected for each level.

- Measure the temperature change.
- A free hole scales with the metal.
- Both tips close the gap, but the left tip tells us where they meet.
