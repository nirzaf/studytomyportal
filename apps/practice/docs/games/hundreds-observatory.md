# The Hundreds Observatory

Generated from `../../packages/game-engine/hundreds-observatory.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Observatory number puzzle
- **Setting:** A hilltop observatory with star charts, hundred-flats and a telescope.
- **Player role:** Star-chart keeper
- **Guide:** Aster, a small owl astronomer with a star-chart scarf
- **Mission:** Finish every star chart before the great dome opens.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Hello! I am Aster the owl. I keep the star charts at the Hundreds Observatory.
>
> Our charts count stars in hundreds, tens and ones, all the way to 1000.
>
> Help me build numbers, compare clusters and plant flags on the star line.

## Educational mapping

| Skill                                      | Learning objective                                                                                         | Mechanic                                                                            | Evidence                                                              |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Split numbers into hundreds, tens and ones | Partition three-digit numbers into hundreds, tens and ones, including other ways to split the same number. | Set hundred-flats, ten-rods and one-cubes to build a target.                        | Builds the target with the asked-for split, or a valid swapped split. |
| Compare and order three-digit numbers      | Compare and order three-digit numbers by looking at the hundreds first, then the tens, then the ones.      | Choose the bigger cluster, or order three clusters, then build a number.            | Picks or orders correctly and builds the digits of the chosen number. |
| Jump in tens and hundreds and round        | Find 10 or 100 more or less than a three-digit number and round to the nearest ten or hundred.             | Slide a star along the number line and plant a nearest-ten or nearest-hundred flag. | Places the star after the jump and flags its nearest ten or hundred.  |

## Scene

An observatory dome with hundred-flats, ten-rods and one-cubes for building numbers, star clusters for comparing and ordering, and a number line with a star and a rounding flag.

## Levels

### First star chart

Tutorial (stage 2). Skill: Split numbers into hundreds, tens and ones. ID: `hundreds-observatory-l1`.

**Aster says:** I am Aster. This chart shows 342 stars. Flats hold 100, rods hold 10 and cubes hold 1.

**Player instruction:** Build 342. Use 3 hundred-flats, 4 ten-rods and 2 one-cubes.

- **Hundred-flats (100 each):** 0 to 9 in steps of 1
- **Ten-rods (10 each):** 0 to 19 in steps of 1
- **One-cubes:** 0 to 19 in steps of 1

**Starting setup:** Hundred-flats (100 each): 0; Ten-rods (10 each): 0; One-cubes: 0

**A correct setup:** Hundred-flats (100 each): 3; Ten-rods (10 each): 4; One-cubes: 2

**When it works:** Lovely! 342 is 3 hundreds, 4 tens and 2 ones.

**Hints, one at a time:**

1. The first digit of 342 tells you the hundreds.
2. 342 is 300 and 40 and 2.
3. Set 3 flats, 4 rods and 2 cubes.

**Another way to picture it:** Say it in parts: three hundred, forty, two. Each part matches one digit.

### Two bright clusters

Guided exploration (stage 3). Skill: Compare and order three-digit numbers. ID: `hundreds-observatory-l2`.

**Aster says:** One cluster has 458 stars. The other has 485. The hundreds are the same!

**Player instruction:** Choose the cluster with more stars. Then build that number.

- **Bigger cluster:** 458 stars / 485 stars
- **Hundred-flats (100 each):** 0 to 9 in steps of 1
- **Ten-rods (10 each):** 0 to 9 in steps of 1
- **One-cubes:** 0 to 9 in steps of 1

**Starting setup:** Bigger cluster: 458 stars; Hundred-flats (100 each): 0; Ten-rods (10 each): 0; One-cubes: 0

**A correct setup:** Bigger cluster: 485 stars; Hundred-flats (100 each): 4; Ten-rods (10 each): 8; One-cubes: 5

**When it works:** Yes! The hundreds tied, so the tens decided. 485 is bigger.

**Hints, one at a time:**

1. Both numbers have 4 hundreds, so look at the tens next.
2. 458 has 5 tens. 485 has 8 tens.
3. 485 is bigger. Build 4 hundreds, 8 tens and 5 ones.

**Another way to picture it:** Cover the ones digit. Compare 45 tens with 48 tens.

### Ten steps east

Challenge (stage 4). Skill: Jump in tens and hundreds and round. ID: `hundreds-observatory-l3`.

**Aster says:** A star sits at 638. Tonight it drifts exactly 10 steps east.

**Player instruction:** Slide the star to 10 more than 638. Then plant its nearest-ten flag.

- **Star position:** 610 to 680 in steps of 1
- **Nearest-ten flag:** 600 to 700 in steps of 10

**Starting setup:** Star position: 638; Nearest-ten flag: 640

**A correct setup:** Star position: 648; Nearest-ten flag: 650

**When it works:** 648, and its nearest ten is 650. Only the tens digit changed.

**Hints, one at a time:**

1. 10 more means one more ten. The hundreds and ones stay the same.
2. 638 plus 10 is 648. Is 648 closer to 640 or 650?
3. Star at 648, flag at 650.

**Another way to picture it:** Jump one whole ten-step on the line, not ten tiny one-steps.

### A swapped ten

Challenge (stage 4). Skill: Split numbers into hundreds, tens and ones. ID: `hundreds-observatory-l4`.

**Aster says:** Oh dear, only 6 ten-rods are left in the tray! We still need 472 stars in all.

**Player instruction:** Build 472 using 4 hundred-flats and only 6 ten-rods. Use one-cubes for the rest.

- **Hundred-flats (100 each):** 0 to 9 in steps of 1
- **Ten-rods (10 each):** 0 to 19 in steps of 1
- **One-cubes:** 0 to 19 in steps of 1

**Starting setup:** Hundred-flats (100 each): 4; Ten-rods (10 each): 7; One-cubes: 2

**A correct setup:** Hundred-flats (100 each): 4; Ten-rods (10 each): 6; One-cubes: 12

**When it works:** Clever! 472 can be 4 hundreds, 6 tens and 12 ones. Same total, new split.

**Hints, one at a time:**

1. 4 hundreds and 6 tens make 460. How many more make 472?
2. Count on from 460 to 472. That is 12 ones.
3. Set 4 flats, 6 rods and 12 cubes.

**Another way to picture it:** One ten-rod can be swapped for 10 one-cubes. The total does not change.

### Three clusters in a row

Challenge (stage 4). Skill: Compare and order three-digit numbers. ID: `hundreds-observatory-l5`.

**Aster says:** Three clusters have 529, 592 and 295 stars. They must line up smallest first.

**Player instruction:** Choose the order from smallest to biggest. Then build the middle number.

- **Smallest to biggest:** 529, 592, 295 / 529, 295, 592 / 592, 529, 295 / 592, 295, 529 / 295, 529, 592 / 295, 592, 529
- **Hundred-flats (100 each):** 0 to 9 in steps of 1
- **Ten-rods (10 each):** 0 to 9 in steps of 1
- **One-cubes:** 0 to 9 in steps of 1

**Starting setup:** Smallest to biggest: 529, 592, 295; Hundred-flats (100 each): 0; Ten-rods (10 each): 0; One-cubes: 0

**A correct setup:** Smallest to biggest: 295, 529, 592; Hundred-flats (100 each): 5; Ten-rods (10 each): 2; One-cubes: 9

**When it works:** 295, then 529, then 592. Hundreds first, then tens.

**Hints, one at a time:**

1. Look at the hundreds first. One number has only 2 hundreds.
2. 295 is smallest. Then compare 529 and 592 by their tens.
3. Order 295, 529, 592. Build the middle number, 529.

**Another way to picture it:** Sort by hundreds. If hundreds tie, the tens digit breaks the tie.

### A hundred steps back

Problem-solving mission (stage 5). Skill: Jump in tens and hundreds and round. ID: `hundreds-observatory-l6`.

**Aster says:** A comet sits at 815. It slides back by exactly 100.

**Player instruction:** Slide the comet to 100 less than 815. Then plant its nearest-hundred flag.

- **Star position:** 660 to 860 in steps of 1
- **Nearest-hundred flag:** 600 to 900 in steps of 100

**Starting setup:** Star position: 815; Nearest-hundred flag: 800

**A correct setup:** Star position: 715; Nearest-hundred flag: 700

**When it works:** 715, nearest hundred 700. Only the hundreds digit changed.

**Hints, one at a time:**

1. 100 less means one fewer hundred. The tens and ones stay the same.
2. 815 take away 100 is 715. Is 715 closer to 700 or 800?
3. Comet at 715, flag at 700.

**Another way to picture it:** Jump back one whole hundred-step. Do not take away 10 ten times in your head.

### The tricky bright pair

Advanced mission (stage 6). Skill: Compare and order three-digit numbers. ID: `hundreds-observatory-l7`.

**Aster says:** One cluster has 908 stars and one has 899. The 99 looks big, but be careful!

**Player instruction:** Choose the cluster with more stars. Then build that number.

- **Bigger cluster:** 908 stars / 899 stars
- **Hundred-flats (100 each):** 0 to 9 in steps of 1
- **Ten-rods (10 each):** 0 to 9 in steps of 1
- **One-cubes:** 0 to 9 in steps of 1

**Starting setup:** Bigger cluster: 899 stars; Hundred-flats (100 each): 0; Ten-rods (10 each): 0; One-cubes: 0

**A correct setup:** Bigger cluster: 908 stars; Hundred-flats (100 each): 9; Ten-rods (10 each): 0; One-cubes: 8

**When it works:** You were not tricked! 908 beats 899 because 9 hundreds beat 8 hundreds.

**Hints, one at a time:**

1. Hundreds first! 908 has 9 hundreds and 899 has 8 hundreds.
2. 9 hundreds already beats 8 hundreds, whatever the rest says.
3. 908 is bigger. Build 9 hundreds, 0 tens and 8 ones.

**Another way to picture it:** A big tens and ones part cannot beat a bigger hundreds digit.

### Light the great dome

Final challenge (stage 7). Skill: Split numbers into hundreds, tens and ones. ID: `hundreds-observatory-l8`.

**Aster says:** The great dome needs 635 stars. Predict first: will you use the usual split, or swap a piece for smaller pieces?

**Player instruction:** Build 635 in any way you like. The usual split works, and so does swapping a hundred or a ten for smaller pieces.

- **Hundred-flats (100 each):** 0 to 9 in steps of 1
- **Ten-rods (10 each):** 0 to 19 in steps of 1
- **One-cubes:** 0 to 19 in steps of 1

**Starting setup:** Hundred-flats (100 each): 6; Ten-rods (10 each): 3; One-cubes: 4

**A correct setup:** Hundred-flats (100 each): 6; Ten-rods (10 each): 3; One-cubes: 5

**When it works:** The dome is lit! 635 is 6 hundreds, 3 tens and 5 ones.

**Hints, one at a time:**

1. The usual split is 6 hundreds, 3 tens and 5 ones.
2. Or swap one ten for 10 ones: 6 hundreds, 2 tens and 15 ones.
3. Any split that totals 635 lights the dome. Try 5 hundreds, 13 tens and 5 ones.

**Another way to picture it:** Swapping 1 hundred for 10 tens, or 1 ten for 10 ones, keeps the total at 635.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Chart for the small dome

Challenge (stage 4). Skill: Split numbers into hundreds, tens and ones. ID: `hundreds-observatory-r1`.

**Aster says:** Let us build one more number together. This chart shows 384 stars.

**Player instruction:** Build 384 with hundred-flats, ten-rods and one-cubes, any way you like.

- **Hundred-flats (100 each):** 0 to 9 in steps of 1
- **Ten-rods (10 each):** 0 to 19 in steps of 1
- **One-cubes:** 0 to 19 in steps of 1

**Starting setup:** Hundred-flats (100 each): 4; Ten-rods (10 each): 8; One-cubes: 3

**A correct setup:** Hundred-flats (100 each): 3; Ten-rods (10 each): 8; One-cubes: 4

**When it works:** 384 is 3 hundreds, 8 tens and 4 ones. Nicely charted!

**Hints, one at a time:**

1. The first digit tells you the hundreds.
2. 384 is 300 and 80 and 4.
3. Set 3 flats, 8 rods and 4 cubes.

**Another way to picture it:** Three hundred, eighty, four. One digit for each part.

### Which cluster shines more

Challenge (stage 4). Skill: Compare and order three-digit numbers. ID: `hundreds-observatory-r2`.

**Aster says:** One cluster has 364 stars. The other has 436.

**Player instruction:** Choose the cluster with more stars. Then build that number.

- **Bigger cluster:** 364 stars / 436 stars
- **Hundred-flats (100 each):** 0 to 9 in steps of 1
- **Ten-rods (10 each):** 0 to 9 in steps of 1
- **One-cubes:** 0 to 9 in steps of 1

**Starting setup:** Bigger cluster: 364 stars; Hundred-flats (100 each): 0; Ten-rods (10 each): 0; One-cubes: 0

**A correct setup:** Bigger cluster: 436 stars; Hundred-flats (100 each): 4; Ten-rods (10 each): 3; One-cubes: 6

**When it works:** 436 wins! Its 4 hundreds beat the 3 hundreds in 364.

**Hints, one at a time:**

1. Compare the hundreds first: 3 hundreds or 4 hundreds?
2. 4 hundreds is more than 3 hundreds.
3. 436 is bigger. Build 4 hundreds, 3 tens and 6 ones.

**Another way to picture it:** The digits look similar. The hundreds digit is worth the most.

### Flag on the star line

Challenge (stage 4). Skill: Jump in tens and hundreds and round. ID: `hundreds-observatory-r3`.

**Aster says:** A small star must sit at 467 on the line. Then we round it for the chart.

**Player instruction:** Slide the star to 467. Then plant its nearest-ten flag.

- **Star position:** 430 to 500 in steps of 1
- **Nearest-ten flag:** 400 to 500 in steps of 10

**Starting setup:** Star position: 440; Nearest-ten flag: 440

**A correct setup:** Star position: 467; Nearest-ten flag: 470

**When it works:** 467 is placed, and its nearest ten is 470.

**Hints, one at a time:**

1. Find 460 first, then count on 7 ones.
2. 467 is only 3 steps from 470.
3. Star at 467, flag at 470.

**Another way to picture it:** Is 467 closer to 460 or to 470? Count the steps each way.

## Bonus mission

Unlocked when every skill is secure.

### One thousand stars

Bonus mission (stage 8). Skill: Split numbers into hundreds, tens and ones. ID: `hundreds-observatory-bonus`.

**Aster says:** The captain of the comet wants 1000 stars, but only 9 hundred-flats fit in the dome.

**Player instruction:** Build 1000 using 9 hundred-flats and 9 ten-rods. Use one-cubes for the rest.

- **Hundred-flats (100 each):** 0 to 9 in steps of 1
- **Ten-rods (10 each):** 0 to 19 in steps of 1
- **One-cubes:** 0 to 19 in steps of 1

**Starting setup:** Hundred-flats (100 each): 9; Ten-rods (10 each): 9; One-cubes: 9

**A correct setup:** Hundred-flats (100 each): 9; Ten-rods (10 each): 9; One-cubes: 10

**When it works:** One thousand! 9 hundreds, 9 tens and 10 ones make 1000.

**Hints, one at a time:**

1. 9 hundreds and 9 tens make 990.
2. From 990 to 1000 is 10 more.
3. Set 9 flats, 9 rods and 10 cubes.

**Another way to picture it:** The last hundred can be built from tens and ones: 90 and 10 make 100.

## Compare endings

**Build 635 another way** · Predict first: if you swap a hundred or a ten for smaller pieces, will the total stay at 635? Now build 635 the other way — the usual split if you swapped, or a swapped split if you used the usual one.

Why does swapping 1 hundred for 10 tens, or 1 ten for 10 ones, keep the total at 635?

## Design your own

This experiment and the ending comparison keep the original result and award no XP.

### Design a star total

Unscored design challenge. Skill: Split numbers into hundreds, tens and ones. ID: `hundreds-observatory-design`.

**Aster says:** Can you design your own chart? Use exactly 3 hundred-flats, and swap a ten so you need more than 9 one-cubes.

**Player instruction:** Build any total from 430 to 460 using exactly 3 hundred-flats and more than 9 one-cubes.

- **Hundred-flats (100 each):** 0 to 9 in steps of 1
- **Ten-rods (10 each):** 0 to 19 in steps of 1
- **One-cubes:** 0 to 19 in steps of 1

**Starting setup:** Hundred-flats (100 each): 4; Ten-rods (10 each): 3; One-cubes: 5

**A correct setup:** Hundred-flats (100 each): 3; Ten-rods (10 each): 12; One-cubes: 15

**When it works:** A chart of your own design, with a swapped ten. Splendid!

**Hints, one at a time:**

1. 3 hundreds make 300, so the rods and cubes must make 130 to 160.
2. Try 12 tens. That is 120, so you need 10 to 40 ones — but at most 19 fit.
3. Try 3 flats, 12 rods and 15 cubes. That totals 435.

**Another way to picture it:** Pick the tens first, then choose ones over 9 to land between 430 and 460.

## Feedback for each misconception

- `digit-swap`: The digits swapped places! The first digit is the hundreds and the last is the ones.
- `wrong-split`: The total is right, but the split is not the one I asked for. Check each tray.
- `too-few`: That is not enough stars yet. Count the hundreds first, then tens, then ones.
- `too-many`: That is too many stars. Take some pieces away until the total matches.
- `tens-ignored`: The hundreds are the same, so the tens decide. You looked at the ones too soon.
- `hundreds-ignored`: You skipped the hundreds! Compare the hundreds first — they are worth 100 each.
- `order-mix`: That order is not smallest to biggest. Compare hundreds first, then tens.
- `build-mismatch`: You chose well, but the flats, rods and cubes do not build that number yet.
- `jump-size`: That jump was the wrong size. Check whether you need 10 more or less, or 100.
- `line-miscount`: The star is not in the right place. Find the hundred or ten below, then count on.
- `round-ten`: The star is right, but the flag is not on its nearest ten. Look at the ones digit.
- `round-hundred`: The star is right, but the flag is not on its nearest hundred. Look at the tens digit.
- `design-hundreds`: Your design must use exactly 3 hundred-flats. Count the flats again.
- `design-swap`: Swap a ten-rod for one-cubes. Your design needs more than 9 one-cubes.
- `design-total`: Your total must land from 430 to 460. Adjust the rods or cubes.

## Rewards and recap

- **Dome Lighter:** finish the mission.
- **Brave Astronomer:** solve a level after a test that did not work.
- **Hundreds Keeper:** make every skill secure.
- One golden star is collected for each level.

- A three-digit number splits into hundreds, tens and ones, like 472 = 400 + 70 + 2.
- To compare numbers, look at the hundreds first, then the tens, then the ones.
- 10 or 100 more or less changes one digit. Rounding looks at the digit after the place.
