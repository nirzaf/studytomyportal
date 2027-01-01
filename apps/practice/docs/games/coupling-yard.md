# The Coupling Yard

Generated from `../../packages/game-engine/coupling-yard.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Railway dispatch puzzle
- **Setting:** A magnetic railway between the river and the ridge.
- **Player role:** Map dispatcher
- **Guide:** Savi, The dispatcher with the brass latch and blue signal cap.
- **Mission:** Send the maps through the yard. A rightward arrow counts as positive.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> The river is on one edge. The road is on the other. Which will we see first?
>
> Each canister holds half a map. Latch the halves together so the rollers can read the edge that arrives first.

## Educational mapping

| Skill                     | Learning objective                                                   | Mechanic                                              | Evidence                                                                               |
| ------------------------- | -------------------------------------------------------------------- | ----------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Set a signed momentum     | Mass scales momentum. The velocity sign sets direction.              | Load unit blocks and pull a velocity arrow.           | A permitted load passes the scanner with the requested signed product.                 |
| Change velocity           | The signed area equals final momentum minus initial momentum.        | Draw a rectangular pulse above or below a force axis. | The chosen force and duration produce the target velocity within the controller limit. |
| Predict a joint departure | Opposite momenta subtract. Both masses travel at one final velocity. | Set the two inward speeds and let the catches latch.  | The joined pair satisfies the receiving speed and any closing-speed constraint.        |

## Scene

Positive is east. Motion on the level rail has no drag. The force grid tracks momentum change. At contact, two map canisters lock together.

## Levels

### First post

Tutorial (stage 2). Skill: Set a signed momentum. ID: `coupling-yard-l1`.

**Savi says:** The hoist can lift two kilos at most.

**Player instruction:** Send +6 kg m/s through the scanner with at most 2 kg.

- **Total mass:** 1 to 5kg in steps of 1
- **Velocity:** -5 to 5m/s in steps of 1

**Starting setup:** Total mass: 1kg; Velocity: 2m/s

**A correct setup:** Total mass: 2kg; Velocity: 3m/s

**When it works:** Three units of velocity for each kilo.

**Hints, one at a time:**

1. Point east.
2. Share six between two kilos.
3. Load 2 kg and set +3 m/s.

**Another way to picture it:** Stack one equal arrow per kilogram. Together they must cover six cells east.

### The two-second window

Guided exploration (stage 3). Skill: Change velocity. ID: `coupling-yard-l2`.

**Savi says:** Our switch stays on for exactly two seconds.

**Player instruction:** Reach +4 m/s with a two-second pulse.

- **Force:** -6 to 6N in steps of 1
- **Duration:** 1 to 4s in steps of 1

**Starting setup:** Force: 2N; Duration: 1s

**A correct setup:** Force: 3N; Duration: 2s

**When it works:** We added six to the two it already had.

**Hints, one at a time:**

1. Find the velocity change.
2. Two kilos gain three metres per second.
3. Draw +3 N for 2 s.

**Another way to picture it:** Bracket the gap from +2 to +8 kg m/s. The pulse has to fill just that gap.

### Westbound atlas

Challenge (stage 4). Skill: Set a signed momentum. ID: `coupling-yard-l3`.

**Savi says:** Four kilos before we even add a cover.

**Player instruction:** Carry at least 4 kg west with momentum −12 kg m/s.

- **Total mass:** 1 to 5kg in steps of 1
- **Velocity:** -5 to 5m/s in steps of 1

**Starting setup:** Total mass: 4kg; Velocity: 3m/s

**A correct setup:** Total mass: 4kg; Velocity: -3m/s

**When it works:** West, with twelve on the scanner.

**Hints, one at a time:**

1. West is negative.
2. Which allowed mass divides twelve?
3. Use 4 kg at −3 m/s.

**Another way to picture it:** Draw four equal arrows pointing west. How long must each be to make twelve?

### Back through zero

Challenge (stage 4). Skill: Change velocity. ID: `coupling-yard-l4`.

**Savi says:** Stopping here leaves the label under the roller.

**Player instruction:** Turn +2 m/s into −2 m/s within 2 s.

- **Force:** -6 to 6N in steps of 1
- **Duration:** 1 to 4s in steps of 1

**Starting setup:** Force: -3N; Duration: 2s

**A correct setup:** Force: -6N; Duration: 2s

**When it works:** Six to stop and six more to leave.

**Hints, one at a time:**

1. Cross zero.
2. The change is −4 m/s for 3 kg.
3. Use −6 N for 2 s.

**Another way to picture it:** Split the change at zero. First reach rest, then gain the same amount of speed westward.

### The brass catch

Problem-solving mission (stage 5). Skill: Predict a joint departure. ID: `coupling-yard-l5`.

**Savi says:** The latch wants four metres per second between them.

**Player instruction:** Close at 4 m/s and leave together at +1 m/s.

- **West case going east:** 1 to 5m/s in steps of 1
- **East case going west:** 1 to 5m/s in steps of 1

**Starting setup:** West case going east: 1m/s; East case going west: 3m/s

**A correct setup:** West case going east: 2m/s; East case going west: 2m/s

**When it works:** Six east against two west leaves four for four kilos.

**Hints, one at a time:**

1. Keep both speeds adding to four.
2. The combined mass needs +4 kg m/s.
3. Launch each at 2 m/s.

**Another way to picture it:** Lay the opposed bars end to end. Their difference must move all four kilograms.

### A spine down the middle

Problem-solving mission (stage 5). Skill: Set a signed momentum. ID: `coupling-yard-l6`.

**Savi says:** The spine must sit exactly in the middle.

**Player instruction:** Use an odd whole number of kilograms to send −10 kg m/s west.

- **Total mass:** 1 to 5kg in steps of 1
- **Velocity:** -5 to 5m/s in steps of 1

**Starting setup:** Total mass: 2kg; Velocity: -5m/s

**A correct setup:** Total mass: 5kg; Velocity: -2m/s

**When it works:** Five positions, one spine.

**Hints, one at a time:**

1. Consider one, three or five.
2. One would need more speed than the rail allows.
3. Use 5 kg and −2 m/s.

**Another way to picture it:** Pair the sockets either side of the spine. The rail allows no more than 5 m/s.

### The long crossing

Advanced mission (stage 6). Skill: Change velocity. ID: `coupling-yard-l7`.

**Savi says:** The east dock needs the case moving before it arrives.

**Player instruction:** Send this module out at +2 m/s with one pulse.

- **Force:** -6 to 6N in steps of 1
- **Duration:** 1 to 4s in steps of 1

**Starting setup:** Force: 2N; Duration: 4s

**A correct setup:** Force: 5N; Duration: 4s

**When it works:** From minus twelve to plus eight. Twenty newton seconds.

**Hints, one at a time:**

1. Subtract the signed starting velocity.
2. Fit twenty squares under the pulse.
3. Set +5 N for 4 s.

**Another way to picture it:** Place −12, zero and +8 on the same momentum strip. Measure all the way across.

### Two ways home

Final challenge (stage 7). Skill: Predict a joint departure. ID: `coupling-yard-l8`.

**Savi says:** Either edge will do. The rollers need exactly one metre per second.

**Player instruction:** Close at 6 m/s. Make the joined map travel at 1 m/s towards either dock.

- **West case going east:** 1 to 5m/s in steps of 1
- **East case going west:** 1 to 5m/s in steps of 1

**Starting setup:** West case going east: 3m/s; East case going west: 3m/s

**A correct setup:** West case going east: 4m/s; East case going west: 2m/s

**When it works:** The ferry crossed here.

**Hints, one at a time:**

1. The sum controls how the cases meet.
2. For equal masses the departure velocity is half the speed difference.
3. Use speeds 4 and 2 in either order.

**Another way to picture it:** Keep the six-cell strip full. Slide the divider and look at the signed difference.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Narrow bridge

Challenge (stage 4). Skill: Set a signed momentum. ID: `coupling-yard-r1`.

**Savi says:** The bridge allows three metres per second at most.

**Player instruction:** Deliver +8 kg m/s with speed at most 3 m/s.

- **Total mass:** 1 to 5kg in steps of 1
- **Velocity:** -5 to 5m/s in steps of 1

**Starting setup:** Total mass: 2kg; Velocity: 4m/s

**A correct setup:** Total mass: 4kg; Velocity: 2m/s

**When it works:** The bridge plate reads eight.

**Hints, one at a time:**

1. Go east.
2. Share eight over more kilos.
3. Use 4 kg at +2.

**Another way to picture it:** Mark both speed limits, −3 and +3 m/s. Which loads keep the speed inside them?

### Slow switch

Challenge (stage 4). Skill: Change velocity. ID: `coupling-yard-r2`.

**Savi says:** This switch needs at least three seconds.

**Player instruction:** Reach −4 m/s in at least 3 s.

- **Force:** -6 to 6N in steps of 1
- **Duration:** 1 to 4s in steps of 1

**Starting setup:** Force: -3N; Duration: 2s

**A correct setup:** Force: -2N; Duration: 3s

**When it works:** Three seconds on the strip.

**Hints, one at a time:**

1. The change is westwards.
2. Make area −6.
3. Use −2 N for 3 s.

**Another way to picture it:** Stretch a six-square rectangle to at least three seconds. Keep it below zero.

### Still point

Challenge (stage 4). Skill: Predict a joint departure. ID: `coupling-yard-r3`.

**Savi says:** Let the reader catch up.

**Player instruction:** Leave the latched pair stationary.

- **West case going east:** 1 to 5m/s in steps of 1
- **East case going west:** 1 to 5m/s in steps of 1

**Starting setup:** West case going east: 2m/s; East case going west: 2m/s

**A correct setup:** West case going east: 3m/s; East case going west: 2m/s

**When it works:** The latch holds still.

**Hints, one at a time:**

1. Cancel both momenta.
2. Use six each way.
3. Give the west case 3 and the east 2.

**Another way to picture it:** Overlay the opposing momentum bars. They must be the same length.

## Bonus mission

Unlocked when every skill is secure.

### Express copy

Bonus mission (stage 8). Skill: Predict a joint departure. ID: `coupling-yard-bonus`.

**Savi says:** A lighter print can travel faster.

**Player instruction:** Close at 6 m/s and depart at speed 2 m/s.

- **West case going east:** 1 to 5m/s in steps of 1
- **East case going west:** 1 to 5m/s in steps of 1

**Starting setup:** West case going east: 4m/s; East case going west: 2m/s

**A correct setup:** West case going east: 5m/s; East case going west: 1m/s

**When it works:** The duplicate has arrived.

**Hints, one at a time:**

1. Keep the sum.
2. Make a difference of four.
3. Use 5 and 1 in either order.

**Another way to picture it:** Keep the same six cells but double the previous offset from the middle.

## Compare endings

**Read the other edge** · Which dock will read the opposite edge? Keep the closing speed at 6 m/s and reverse the departure.

Why does exchanging the approach speeds of the equal masses reverse the convoy without changing its speed?

## Design your own

This experiment and the ending comparison keep the original result and award no XP.

### Two ways to stop

Unscored design challenge. Skill: Change velocity. ID: `coupling-yard-design`.

**Savi says:** Can two switches with different timings both stop the cargo?

**Player instruction:** Bring two identical 3 kg cases travelling at +4 m/s to rest with different pulses. Use different durations.

- **A · Force:** -6 to 6N in steps of 1
- **A · Duration:** 1 to 4s in steps of 1
- **B · Force:** -6 to 6N in steps of 1
- **B · Duration:** 1 to 4s in steps of 1

**Starting setup:** A · Force: -2N; A · Duration: 2s; B · Force: -3N; B · Duration: 2s

**A correct setup:** A · Force: -6N; A · Duration: 2s; B · Force: -3N; B · Duration: 4s

**When it works:** Both cases stop. Different pulse shapes delivered the same impulse.

**Hints, one at a time:**

1. Both cases need the same impulse.
2. Each must lose 12 kg m/s.
3. Try −6 N for 2 s and −3 N for 4 s.

**Another way to picture it:** The two signed areas must match.

## Feedback for each misconception

- `hoist`: The scanner would agree. The hoist cannot lift that load.
- `tooHeavy`: The hoist holds at most two kilograms. Take off some blocks.
- `atlas`: That would leave part of the atlas here. Fit at least four kilograms.
- `socket`: The product fits. There is no single central socket.
- `odd`: Keep an odd number of sockets for a single spine.
- `bridge`: A lighter case would cross too fast. Use at most 3 m/s.
- `window`: The switch must stay on for exactly two seconds.
- `cut`: The switch cuts out after two seconds. Shorten your pulse.
- `slow`: Keep the same target area over a longer interval of at least three seconds.
- `closing`: Check the two approach speeds together.
- `reverse`: The momentum arrow points the wrong way. Reverse the velocity.
- `longer`: The momentum arrow is too short. Increase the mass or the speed.
- `shorter`: The momentum arrow is too long. Reduce the mass or the speed.
- `movingStart`: That adds the full final momentum again. The module was moving already.
- `stop`: The load has stopped. It still needs westward momentum.
- `final`: That is the desired final momentum. The case still carries momentum to the west.
- `area`: Adjust the signed area by the remaining momentum change.
- `equal`: The catches meet, but equal and opposite momenta leave the paper still.
- `express`: The previous pair gives only half the required speed.
- `cancel`: The incoming momenta cancelled. Shift one speed step towards the heavier case.
- `unequal`: Equal speeds leave the heavier side ahead. Balance the momenta.
- `shared`: Divide the signed total by the combined mass and adjust an approach speed.
- `stretch`: Stretch one pulse.
- `moving`: Compare its signed area with minus twelve.

## Rewards and recap

- **Map Reader:** finish the mission.
- **Revised Order:** solve a level after a test that did not work.
- **Yard Controller:** make every skill secure.
- One dispatch record is collected for each level.

- Mass multiplies signed velocity.
- A force pulse changes momentum by its signed area.
- The latch shares the total across both masses.
