# The City in a Drop

Generated from `../../packages/game-engine/city-in-a-drop.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Continuous zoom navigation puzzle
- **Setting:** A miniature street map nested inside a window raindrop
- **Player role:** Scale navigator
- **Guide:** Veya, A quiet surveyor carrying a bent brass ruler and lens case.
- **Mission:** Read bases and signed exponents, compose magnifications by adding logs, and reverse them by subtracting logs.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> I can see my street inside that dot. Can you take me to the corner?
>
> Use each change of scale to find a piece of the street map.

## Educational mapping

| Skill                   | Learning objective                                          | Mechanic                                                     | Evidence                                  |
| ----------------------- | ----------------------------------------------------------- | ------------------------------------------------------------ | ----------------------------------------- |
| Translate between forms | Match a base wheel and signed exponent to a target scale.   | Choose a toothed wheel (base 2, 3 or 5) and slide the pin.   | Two independent calibrations (L3 and L6). |
| Compose factors         | Add exponents when multiplying two scales of the same base. | Select a forward lens and pin the combined exponent.         | Two independent journeys (L4 and L7).     |
| Reverse a factor        | Subtract exponents in order when dividing scales.           | Select a route and return lens, then pin the final exponent. | Two independent returns (L5 and L8).      |

## Scene

A circular window droplet and lens desk above a horizontal signed rail from −4 to 8, with exact fraction labels and a travelling cabin.

## Levels

### A street in a stroke

Tutorial (stage 2). Skill: Translate between forms. ID: `city-in-a-drop-l1`.

**Veya says:** Each click makes this scratch five times wider.

**Player instruction:** Fit the fivefold wheel and land at 125. Mark how many clicks it takes.

- **Toothed wheel (base):** Base 2 / Base 3 / Base 5
- **Predicted pin (exponent):** -4 to 4 in steps of 1

**Starting setup:** Toothed wheel (base): Base 2; Predicted pin (exponent): 1

**A correct setup:** Toothed wheel (base): Base 5; Predicted pin (exponent): 3

**When it works:** Three clicks. That street has a name!

**Hints, one at a time:**

1. Use the first mark.
2. After two clicks the scale is 25.
3. Fit 5 and pin +3.

**Another way to picture it:** Three nested rectangles show scales 5, 25 and 125.

### The spin cycle

Guided exploration (stage 3). Skill: Compose factors. ID: `city-in-a-drop-l2`.

**Veya says:** The first lens has already taken us one step.

**Player instruction:** With base 3 and the first lens at 3, reach 27. Fit the missing lens and pin the whole trip.

- **Second lens (factor):** 1 / 3 / 9 / 27 / 81
- **Predicted pin (exponent):** -4 to 8 in steps of 1

**Starting setup:** Second lens (factor): 3; Predicted pin (exponent): 2

**A correct setup:** Second lens (factor): 9; Predicted pin (exponent): 3

**When it works:** The address is on the ticket.

**Hints, one at a time:**

1. What multiplies 3 to make 27?
2. The missing factor is 3 squared.
3. Slide in 9 and pin +3.

**Another way to picture it:** Colour and number the two segments separately: 1 + 2 = 3.

### The floor is a ticket

Challenge (stage 4). Skill: Translate between forms. ID: `city-in-a-drop-l3`.

**Veya says:** I need the whole ticket in the window.

**Player instruction:** Choose a wheel and land at one twenty-fifth of the starting scale.

- **Toothed wheel (base):** Base 2 / Base 3 / Base 5
- **Predicted pin (exponent):** -4 to 4 in steps of 1

**Starting setup:** Toothed wheel (base): Base 5; Predicted pin (exponent): 2

**A correct setup:** Toothed wheel (base): Base 5; Predicted pin (exponent): -2

**When it works:** We were standing on the date!

**Hints, one at a time:**

1. Start at scale one.
2. Divide by five twice.
3. Use wheel 5 and pin −2.

**Another way to picture it:** Three consecutive stops mark 1, 1/5 and 1/25.

### The courier lift

Challenge (stage 4). Skill: Compose factors. ID: `city-in-a-drop-l4`.

**Veya says:** I can see a parcel on the upper floor.

**Player instruction:** Base 2. Start with the fourfold lens. Reach scale 64 and pin the total.

- **Second lens (factor):** 1 / 2 / 4 / 8 / 16
- **Predicted pin (exponent):** -4 to 8 in steps of 1

**Starting setup:** Second lens (factor): 8; Predicted pin (exponent): 5

**A correct setup:** Second lens (factor): 16; Predicted pin (exponent): 6

**When it works:** That parcel is shaped like a minute hand.

**Hints, one at a time:**

1. Divide the destination by the first scale.
2. Sixteen is four steps of doubling.
3. Choose 16 and pin +6.

**Another way to picture it:** Unfold two links followed by four links along the rail.

### Past the starting line

Problem-solving mission (stage 5). Skill: Reverse a factor. ID: `city-in-a-drop-l5`.

**Veya says:** Turn the new lens round. We need to see beyond the rim.

**Player instruction:** Base 3. The outward view is 9. Choose a return lens that leaves scale 1/3 and mark the landing.

- **Second lens (factor):** 1 / 3 / 9 / 27 / 81
- **Predicted pin (exponent):** -4 to 8 in steps of 1

**Starting setup:** Second lens (factor): 3; Predicted pin (exponent): 1

**A correct setup:** Second lens (factor): 27; Predicted pin (exponent): -1

**When it works:** One stop beyond home.

**Hints, one at a time:**

1. A lens of 9 would return to one.
2. You need one more step left.
3. Reverse 27 and pin −1.

**Another way to picture it:** Cross out two opposed pairs of arrows and leave one left arrow.

### The silent wheel

Problem-solving mission (stage 5). Skill: Translate between forms. ID: `city-in-a-drop-l6`.

**Veya says:** The station looks the same through three different wheels. Find its own wheel.

**Player instruction:** Match the repair mark (+1 gives 3). Park at scale 1.

- **Toothed wheel (base):** Base 2 / Base 3 / Base 5
- **Predicted pin (exponent):** -4 to 4 in steps of 1

**Starting setup:** Toothed wheel (base): Base 2; Predicted pin (exponent): 0

**A correct setup:** Toothed wheel (base): Base 3; Predicted pin (exponent): 0

**When it works:** Standing still told us half the answer.

**Hints, one at a time:**

1. Look at the mark beside zero.
2. The first click shows the base itself.
3. Choose 3 and leave the pin at zero.

**Another way to picture it:** Stack three rails aligned at 1, showing distinct +1 stops (2, 3 and 5).

### An upside-down square

Advanced mission (stage 6). Skill: Compose factors. ID: `city-in-a-drop-l7`.

**Veya says:** The old lens made us tiny. The next one stays facing forwards.

**Player instruction:** Base 5. From the first view at 1/25 reach scale 5. Set the second lens and final pin.

- **Second lens (factor):** 1 / 5 / 25 / 125 / 625
- **Predicted pin (exponent):** -4 to 8 in steps of 1

**Starting setup:** Second lens (factor): 5; Predicted pin (exponent): 1

**A correct setup:** Second lens (factor): 125; Predicted pin (exponent): 1

**When it works:** We passed one on the way here.

**Hints, one at a time:**

1. Find the first stop left of one, then the second.
2. It takes two steps just to reach one.
3. Use 125, then pin +1.

**Another way to picture it:** Bracket the two recovery steps (−2 to 0) and the final forward step (0 to +1).

### The water clock

Final challenge (stage 7). Skill: Reverse a factor. ID: `city-in-a-drop-l8`.

**Veya says:** I want the same view as you, even if we take different paths.

**Player instruction:** Base 2. Choose Pipe at 4 or Gutter at 2. Return to scale 1/4 and pin the landing.

- **Route (first view):** Pipe (4) / Gutter (2)
- **Second lens (factor):** 1 / 2 / 4 / 8 / 16
- **Predicted pin (exponent):** -4 to 8 in steps of 1

**Starting setup:** Route (first view): Pipe (4); Second lens (factor): 4; Predicted pin (exponent): 0

**A correct setup:** Route (first view): Pipe (4); Second lens (factor): 16; Predicted pin (exponent): -2

**When it works:** My half was rolled inside the pipe. 4 ÷ 16 = 1/4, so log₂(1/4) = −2.

**Hints, one at a time:**

1. Find your first exponent.
2. Travel back to zero, then two more clicks.
3. Pin −2 with Pipe and 16, or Gutter and 8.

**Another way to picture it:** Align both routes over the common endpoint 1/4 at −2.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### The rivet

Challenge (stage 4). Skill: Translate between forms. ID: `city-in-a-drop-r1`.

**Veya says:** Look inside the silver dot.

**Player instruction:** Find the wheel and pin for 16.

- **Toothed wheel (base):** Base 2 / Base 3 / Base 5
- **Predicted pin (exponent):** -4 to 4 in steps of 1

**Starting setup:** Toothed wheel (base): Base 3; Predicted pin (exponent): 2

**A correct setup:** Toothed wheel (base): Base 2; Predicted pin (exponent): 4

**When it works:** Our mapmaker was here.

**Hints, one at a time:**

1. Which available wheel divides 16?
2. Eight needs three doublings.
3. Set 2 and +4.

**Another way to picture it:** Build four doubled rings: 2, 4, 8 and 16.

### The nested desk

Challenge (stage 4). Skill: Compose factors. ID: `city-in-a-drop-r2`.

**Veya says:** A smaller desk sits on this desk.

**Player instruction:** Base 5. Begin at 25 and reach 625.

- **Second lens (factor):** 1 / 5 / 25 / 125 / 625
- **Predicted pin (exponent):** -4 to 8 in steps of 1

**Starting setup:** Second lens (factor): 5; Predicted pin (exponent): 3

**A correct setup:** Second lens (factor): 25; Predicted pin (exponent): 4

**When it works:** There’s a spare ruler inside.

**Hints, one at a time:**

1. Divide 625 by 25.
2. Each lens contributes two steps.
3. Choose 25 and +4.

**Another way to picture it:** Open two two-link chains: 2 + 2 = 4.

### The harbour stamp

Challenge (stage 4). Skill: Reverse a factor. ID: `city-in-a-drop-r3`.

**Veya says:** Fit both piers in the frame.

**Player instruction:** Base 5. From 25 return to 1/25.

- **Second lens (factor):** 1 / 5 / 25 / 125 / 625
- **Predicted pin (exponent):** -4 to 8 in steps of 1

**Starting setup:** Second lens (factor): 25; Predicted pin (exponent): 0

**A correct setup:** Second lens (factor): 625; Predicted pin (exponent): -2

**When it works:** Both are visible.

**Hints, one at a time:**

1. Locate +2 and −2.
2. Count the four spaces between them.
3. Choose 625 and −2.

**Another way to picture it:** Draw four left arrows from +2 back to −2.

## Bonus mission

Unlocked when every skill is secure.

### A spare address

Bonus mission (stage 8). Skill: Reverse a factor. ID: `city-in-a-drop-bonus`.

**Veya says:** Which skyline would you post home?

**Player instruction:** Base 3. Choose Spire at 81 or Bridge at 27. Return to scale 3.

- **Route (first view):** Spire (81) / Bridge (27)
- **Second lens (factor):** 1 / 3 / 9 / 27 / 81
- **Predicted pin (exponent):** -4 to 8 in steps of 1

**Starting setup:** Route (first view): Bridge (27); Second lens (factor): 27; Predicted pin (exponent): 0

**A correct setup:** Route (first view): Spire (81); Second lens (factor): 27; Predicted pin (exponent): 1

**When it works:** A vertical postcard stamp lands with a thud: 81 ÷ 27 = 3 (4 − 3 = 1). Ready for the post.

**Hints, one at a time:**

1. The destination has exponent one.
2. Return all but one step.
3. Choose Spire and 27 or Bridge and 9. Pin +1.

**Another way to picture it:** Circle the single retained forward step at +1.

## Feedback for each misconception

- `cal-mismatch`: The landing fits. Does a single right click agree with the repair mark?
- `focus-count-start`: One is the starting scale. Count the spaces you travel.
- `focus-wrong-dir-neg`: That brings the stamp closer. Which side makes the view smaller?
- `focus-wrong-dir-pos`: The view must grow. Start at zero and go right.
- `r1-wheel`: Four counts the doublings. Which wheel doubles?
- `focus-wrong`: Count from one using your chosen wheel.
- `l2-pin-only-second`: Your second lens covers two steps. Include the one already travelled.
- `l4-multiplied-exp`: You multiplied two step counts. The cabin travels one segment after the other.
- `l5-pin-sign`: The outward journey is shorter. Keep the direction when you subtract.
- `l7-partial-recovery`: One forward step still leaves the first reduction partly in place.
- `l8-other-route`: Your first view changed. How many return clicks do you now need?
- `r2-factor`: Include both pairs of fivefold steps.
- `r3-stop-zero`: Stopping at one leaves the far pier outside.
- `bonus-step`: The postcard needs one forward step left over.
- `wrong-factor`: Read the scale after the first lens. Which factor still needs to act?
- `wrong-pin`: Count every signed step from zero.

## Rewards and recap

- **Map Courier:** finish the mission.
- **Lens Mender:** solve a level after a test that did not work.
- **Scale Navigator:** make every skill secure.
- One map window is collected for each level.

- A logarithm tells you the signed number of steps from 1 for a chosen base.
- Multiplying scales of the same base adds their exponents.
- Dividing scales subtracts the return lens’s exponent in order.
