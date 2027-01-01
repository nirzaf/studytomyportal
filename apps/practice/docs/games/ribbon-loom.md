# The Ribbon Loom

Generated from `../../packages/game-engine/ribbon-loom.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Construction puzzle
- **Setting:** A school workshop mounting a gallery of woven landscapes, after a shower has washed the numbers from the maker’s cards.
- **Player role:** Workshop manager
- **Guide:** Savi, a textile designer with a folding ruler and photographs of most of the pieces
- **Mission:** Rebuild eight woven landscapes from their ratios and open the river gallery.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Our gallery of woven landscapes opens soon, but a shower washed the numbers off every maker’s card.
>
> The colours survived the rain. The numbers didn’t. Can you work out the pattern from what we still have?
>
> Pull a thread to change its length. Test the whole design when you’re ready.

## Educational mapping

| Skill                        | Learning objective                                              | Mechanic                                                                      | Evidence                                                                          |
| ---------------------------- | --------------------------------------------------------------- | ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Find the simplest pattern    | Reduce an ordered design to its smallest whole-number ratio.    | Set the parts on a small design card and one enlargement dial.                | The card grows to every reference length and its terms share no factor above one. |
| Share a whole in a ratio     | Cut a fixed length into parts in a given ratio.                 | Set the size of one part, then wind each band from one roll.                  | One gauge and the ordered lengths match the ratio and use all the stock.          |
| Work backwards from one band | Rebuild the missing amounts and the whole from one known share. | Keep a surviving strip fixed, rebuild the missing bands, then size the frame. | Every missing length and the frame agree with the surviving strip.                |

## Scene

Woven bands are original patterned strips: amber with dots, blue with waves and cream with cross-hatching, so the pattern still names each band in monochrome. Fixed references and adjustable bands use one horizontal scale on separate rows, and every length is also printed as text.

## Levels

### A tiny sunrise

Tutorial (stage 2). Skill: Find the simplest pattern. ID: `ribbon-loom-l1`.

**Savi says:** My pocket card has to show the smallest whole-number pattern.

**Player instruction:** Set the amber and blue parts. Enlarge both with one dial to fit the sunrise.

- **Card: amber parts (A):** 1 to 10 in steps of 1
- **Card: blue parts (B):** 1 to 10 in steps of 1
- **Enlargement dial:** 1 to 10× in steps of 1

**Starting setup:** Card: amber parts (A): 1; Card: blue parts (B): 1; Enlargement dial: 1×

**A correct setup:** Card: amber parts (A): 2; Card: blue parts (B): 3; Enlargement dial: 3×

**When it works:** Two to three makes the same sunrise when both grow threefold.

**Hints, one at a time:**

1. Look for equal-sized groups in both bands.
2. Mark a line every three centimetres.
3. Use two amber parts, three blue parts and scale three.

**Another way to picture it:** The reference strip folds into groups of three centimetres, with a bracket above each group.

### The footpath

Guided exploration (stage 3). Skill: Share a whole in a ratio. ID: `ribbon-loom-l2`.

**Savi says:** One bobbin needs three shares. The other needs just one.

**Player instruction:** Set the size of one share, then wind the two lengths. Use all 20 centimetres.

- **Size of one part:** 1 to 8 cm in steps of 1
- **A · amber band:** 1 to 20 cm in steps of 1
- **B · blue band:** 1 to 20 cm in steps of 1

**Starting setup:** Size of one part: 1 cm; A · amber band: 10 cm; B · blue band: 10 cm

**A correct setup:** Size of one part: 5 cm; A · amber band: 15 cm; B · blue band: 5 cm

**When it works:** Five in each part gave fifteen and five.

**Hints, one at a time:**

1. Count all the boxes.
2. Split twenty into four equal lengths.
3. Set five, then wind fifteen and five.

**Another way to picture it:** The roll separates into four equal strips, then the first three stack together.

### The mixed measuring tape

Challenge (stage 4). Skill: Find the simplest pattern. ID: `ribbon-loom-l3`.

**Savi says:** My two rulers disagree about the numbers. Check the units before you cut.

**Player instruction:** Use centimetres on the loom. Make the smallest card and enlarge it to match both labels.

- **Card: amber parts (A):** 1 to 10 in steps of 1
- **Card: blue parts (B):** 1 to 10 in steps of 1
- **Enlargement dial:** 1 to 10× in steps of 1

**Starting setup:** Card: amber parts (A): 8; Card: blue parts (B): 1; Enlargement dial: 1×

**A correct setup:** Card: amber parts (A): 4; Card: blue parts (B): 5; Enlargement dial: 2×

**When it works:** Eight and ten fit four and five at scale two.

**Hints, one at a time:**

1. Cover the numbers and compare the units.
2. Eighty millimetres gives eight centimetres.
3. Halve eight and ten. Set the scale to two.

**Another way to picture it:** Ten millimetre ticks line up beneath each centimetre on the second ruler.

### A heron’s landing

Challenge (stage 4). Skill: Share a whole in a ratio. ID: `ribbon-loom-l4`.

**Savi says:** The heron has landed on dry sand. It should be standing in the water.

**Player instruction:** Keep the amber bank on the left. Make the river five parts wide. Set the gauge and both lengths.

- **Size of one part:** 1 to 8 cm in steps of 1
- **A · amber band:** 1 to 20 cm in steps of 1
- **B · blue band:** 1 to 20 cm in steps of 1

**Starting setup:** Size of one part: 4 cm; A · amber band: 20 cm; B · blue band: 8 cm

**A correct setup:** Size of one part: 4 cm; A · amber band: 8 cm; B · blue band: 20 cm

**When it works:** The amount was right. The order mattered.

**Hints, one at a time:**

1. Add both terms.
2. Share 28 among seven.
3. Use four per part. Wind eight amber and twenty blue.

**Another way to picture it:** A rail with seven slots appears, with the two dotted slots on the left.

### A surviving wave

Problem-solving mission (stage 5). Skill: Work backwards from one band. ID: `ribbon-loom-l5`.

**Savi says:** All we have is this blue piece. The frame is missing too.

**Player instruction:** Leave the blue piece fixed. Wind the missing amber band and stretch the frame around both.

- **A · amber band:** 1 to 20 cm in steps of 1
- **Frame:** 1 to 48 cm in steps of 1

**Starting setup:** A · amber band: 12 cm; Frame: 15 cm

**A correct setup:** A · amber band: 20 cm; Frame: 35 cm

**When it works:** One piece told us the length of the whole.

**Hints, one at a time:**

1. Find the term for blue.
2. Share fifteen among its three parts.
3. Four fives make twenty. Add the original fifteen.

**Another way to picture it:** The blue piece splits into three identical see-through blocks. Copies of a block fit over the amber space.

### Three lines of hills

Problem-solving mission (stage 5). Skill: Find the simplest pattern. ID: `ribbon-loom-l6`.

**Savi says:** That card fits my wide loom. Can you make it small enough for the pocket loom?

**Player instruction:** Keep all three seams in place with the smallest whole-number terms.

- **Card: amber parts (A):** 1 to 10 in steps of 1
- **Card: blue parts (B):** 1 to 10 in steps of 1
- **Card: cream parts (C):** 1 to 10 in steps of 1
- **Enlargement dial:** 1 to 10× in steps of 1

**Starting setup:** Card: amber parts (A): 4; Card: blue parts (B): 6; Card: cream parts (C): 10; Enlargement dial: 3×

**A correct setup:** Card: amber parts (A): 2; Card: blue parts (B): 3; Card: cream parts (C): 5; Enlargement dial: 6×

**When it works:** Every band shared the same scale of six.

**Hints, one at a time:**

1. Find a factor of all three lengths.
2. The starting card can be halved.
3. Use two, three and five. Double the original dial to six.

**Another way to picture it:** The reference lengths are grouped into six-centimetre strips, one row for each colour.

### The boat that missed the river

Advanced mission (stage 6). Skill: Share a whole in a ratio. ID: `ribbon-loom-l7`.

**Savi says:** Every centimetre was used. Why is my boat on the shore?

**Player instruction:** Repair the three bands to match the order and place the boat inside blue.

- **Size of one part:** 1 to 8 cm in steps of 1
- **A · amber band:** 1 to 20 cm in steps of 1
- **B · blue band:** 1 to 20 cm in steps of 1
- **C · cream band:** 1 to 20 cm in steps of 1

**Starting setup:** Size of one part: 4 cm; A · amber band: 8 cm; B · blue band: 12 cm; C · cream band: 16 cm

**A correct setup:** Size of one part: 4 cm; A · amber band: 8 cm; B · blue band: 16 cm; C · cream band: 12 cm

**When it works:** The seam moved past the boat and all nine shares fit.

**Hints, one at a time:**

1. Add two, four and three.
2. Each of nine parts is four centimetres.
3. Make eight, sixteen and twelve, in order.

**Another way to picture it:** A see-through strip of nine boxes lies over the weaving, with the boat marked at 22 centimetres.

### Open the river gallery

Final challenge (stage 7). Skill: Work backwards from one band. ID: `ribbon-loom-l8`.

**Savi says:** This little piece of sky has to tell us how wide the whole view is.

**Player instruction:** Use the cream section to restore the bank and river. Size the complete frame.

- **A · amber band:** 1 to 20 cm in steps of 1
- **B · blue band:** 1 to 20 cm in steps of 1
- **Frame:** 1 to 48 cm in steps of 1

**Starting setup:** A · amber band: 8 cm; B · blue band: 16 cm; Frame: 24 cm

**A correct setup:** A · amber band: 12 cm; B · blue band: 20 cm; Frame: 40 cm

**When it works:** A small piece of sky helped you rebuild forty centimetres of landscape.

**Hints, one at a time:**

1. Start with the two cream parts.
2. Eight divided by two gives four per part.
3. Wind three fours and five fours. Fit the frame to ten fours.

**Another way to picture it:** A see-through four-centimetre tile repeats across each of the three runs.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Pebbles

Challenge (stage 4). Skill: Find the simplest pattern. ID: `ribbon-loom-r1`.

**Savi says:** The river made a new pattern.

**Player instruction:** Make the smallest card for 18 cm of A and 24 cm of B.

- **Card: amber parts (A):** 1 to 10 in steps of 1
- **Card: blue parts (B):** 1 to 10 in steps of 1
- **Enlargement dial:** 1 to 10× in steps of 1

**Starting setup:** Card: amber parts (A): 7; Card: blue parts (B): 7; Enlargement dial: 2×

**A correct setup:** Card: amber parts (A): 3; Card: blue parts (B): 4; Enlargement dial: 6×

**When it works:** Six centimetres per part.

**Hints, one at a time:**

1. Find a factor of both.
2. Count groups of six.
3. Set three, four and six.

**Another way to picture it:** Both reference bands are marked in six-centimetre groups.

### Tall grass

Challenge (stage 4). Skill: Share a whole in a ratio. ID: `ribbon-loom-r2`.

**Savi says:** The bank needs more room today.

**Player instruction:** Share 24 cm in A to B order, five to one.

- **Size of one part:** 1 to 8 cm in steps of 1
- **A · amber band:** 1 to 20 cm in steps of 1
- **B · blue band:** 1 to 20 cm in steps of 1

**Starting setup:** Size of one part: 4 cm; A · amber band: 8 cm; B · blue band: 16 cm

**A correct setup:** Size of one part: 4 cm; A · amber band: 20 cm; B · blue band: 4 cm

**When it works:** A wide bank for the grass.

**Hints, one at a time:**

1. Count the parts.
2. Six parts fit.
3. Four per part gives twenty and four.

**Another way to picture it:** A rail with six slots appears, with five dotted slots on the left.

### Island

Challenge (stage 4). Skill: Work backwards from one band. ID: `ribbon-loom-r3`.

**Savi says:** One bank is still intact.

**Player instruction:** A to B is three to four. A measures 12 cm. Recreate B and the whole.

- **B · blue band:** 1 to 20 cm in steps of 1
- **Frame:** 1 to 48 cm in steps of 1

**Starting setup:** B · blue band: 8 cm; Frame: 20 cm

**A correct setup:** B · blue band: 16 cm; Frame: 28 cm

**When it works:** Four equal shares form the river.

**Hints, one at a time:**

1. Use the A term.
2. Four in each part.
3. Set sixteen and twenty-eight.

**Another way to picture it:** The amber bank splits into three see-through blocks. Copies of a block fit over the blue space.

## Bonus mission

Unlocked when every skill is secure.

### Moon border

Bonus mission (stage 8). Skill: Work backwards from one band. ID: `ribbon-loom-bonus`.

**Savi says:** Turn a spare strip into a border.

**Player instruction:** A to B to C is two to three to four. B is 12 cm. Set A, C and the frame.

- **A · amber band:** 1 to 20 cm in steps of 1
- **C · cream band:** 1 to 20 cm in steps of 1
- **Frame:** 1 to 48 cm in steps of 1

**Starting setup:** A · amber band: 4 cm; C · cream band: 12 cm; Frame: 28 cm

**A correct setup:** A · amber band: 8 cm; C · cream band: 16 cm; Frame: 36 cm

**When it works:** The border fits!

**Hints, one at a time:**

1. B belongs to three parts.
2. Four centimetres per part.
3. Set eight, sixteen and thirty-six.

**Another way to picture it:** A see-through four-centimetre tile repeats across all nine parts of the border.

## Feedback for each misconception

- `card-enlarge`: Multiply each term by the dial. Does it reach the seam?
- `card-reduce`: Find a number that still divides every term.
- `cut-gauge`: Divide the entire stock by the number of parts.
- `cut-share`: Use the same gauge for each coloured part.
- `restore-band`: Match the surviving band to its term, then give every part that same length.
- `restore-frame`: Include every band once in the frame.
- `loom-l1-shrink`: It fits. You can still shrink both numbers by the same factor.
- `loom-l1-swap`: The shorter band is first.
- `loom-l2-equal`: Your two bands are equal. Look at how many boxes belong to each one.
- `loom-l3-halve`: The seams match. Both card numbers can still be halved.
- `loom-l3-amber`: Eighty millimetres fits inside ten centimetres.
- `loom-l4-order`: Which colour owns the two parts? Follow the dots from the left.
- `loom-l5-frame`: The label belongs to the blue piece alone.
- `loom-l5-amber`: There are four amber parts. What length did the three blue parts tell you to use for each?
- `loom-l6-factor`: All three entries share a factor. What could you divide them by?
- `loom-l6-cream`: Try the same enlargement on the cream band.
- `loom-l7-short`: The blue band needs four shares. Trace the second seam.
- `loom-l7-afloat`: The boat is afloat. Check the bank and sky against their own shares.
- `loom-l8-frame`: Your new bands fit. The frame also needs the surviving sky.
- `loom-l8-equal`: Three parts and five parts cannot have the same length here.
- `loom-r1-same`: Both runs need the same enlargement.
- `loom-r2-larger`: Check the larger share.
- `loom-r3-twelve`: Twelve covers three parts.
- `loom-bonus-nine`: Include all nine parts.

## Rewards and recap

- **Gallery Maker:** finish the mission.
- **Seam Repairer:** solve a level after a test that did not work.
- **Pattern Designer:** make every skill secure.
- One swatch is collected for each level.

- Keep the colours in order: a ratio is read from left to right.
- Divide a whole by all its parts to find the size of one part.
- Divide a single band by its own parts, then rebuild the rest and the whole.
