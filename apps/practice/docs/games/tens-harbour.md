# The Tens Harbour

Generated from `../../packages/game-engine/tens-harbour.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Harbour number puzzle
- **Setting:** A sunny harbour with crate stacks, boats and a number-line jetty.
- **Player role:** Harbour crate stacker
- **Guide:** Noor, a harbour seal who stacks crates in tens
- **Mission:** Load every boat correctly before the tide comes in.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Hello! I am Noor the seal. I stack crates on the harbour wall.
>
> Big crates hold ten. Small crates hold one. Together they make numbers to 100.
>
> Help me load the boats, choose the bigger cargo and park buoys on the jetty line.

## Educational mapping

| Skill                            | Learning objective                                                                             | Mechanic                                                        | Evidence                                                     |
| -------------------------------- | ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------ |
| Split numbers into tens and ones | Partition two-digit numbers into tens and ones, including other ways to split the same number. | Set ten-crates and one-crates to build a target number.         | Builds the target with the asked-for split of tens and ones. |
| Compare two-digit numbers        | Compare and order two-digit numbers by looking at the tens first.                              | Choose the bigger cargo, then build it with crates.             | Picks the greater number and builds its tens and ones.       |
| Use a number line to 100         | Place numbers on a line, find 10 more or less and round to the nearest ten.                    | Slide a buoy along the jetty line and plant a nearest-ten flag. | Places the buoy correctly and names its nearest ten.         |

## Scene

A harbour with stacked ten-crates and single one-crates, two cargo boats for comparing, and a jetty number line with a buoy and nearest-ten flag.

## Levels

### First crates for the ferry

Tutorial (stage 2). Skill: Split numbers into tens and ones. ID: `th-build-34`.

**Noor says:** I am Noor. This ferry needs 34 crates. Big crates hold ten each.

**Player instruction:** Build 34. Use 3 ten-crates and 4 one-crates.

- **Ten-crates (10 each):** 0 to 9 in steps of 1
- **One-crates:** 0 to 29 in steps of 1

**Starting setup:** Ten-crates (10 each): 0; One-crates: 0

**A correct setup:** Ten-crates (10 each): 3; One-crates: 4

**When it works:** Splendid! 34 is 3 tens and 4 ones. The ferry can sail.

**Hints, one at a time:**

1. The first digit of 34 tells you the tens.
2. 3 tens make 30. Then you need 4 more.
3. Set ten-crates to 3 and one-crates to 4.

**Another way to picture it:** Say it slowly: thirty-four. Thirty is 3 tens, and four is 4 ones.

### Two boats, tricky digits

Guided exploration (stage 3). Skill: Compare two-digit numbers. ID: `th-47-or-74`.

**Noor says:** One boat has 47 crates. The other has 74. They look alike, but they are not!

**Player instruction:** Choose the boat with more crates. Then build that number with crates.

- **Bigger cargo:** 47 crates / 74 crates
- **Ten-crates (10 each):** 0 to 9 in steps of 1
- **One-crates:** 0 to 9 in steps of 1

**Starting setup:** Bigger cargo: 47 crates; Ten-crates (10 each): 0; One-crates: 0

**A correct setup:** Bigger cargo: 74 crates; Ten-crates (10 each): 7; One-crates: 4

**When it works:** Yes! 74 has more tens, so 74 is bigger than 47.

**Hints, one at a time:**

1. Look at the tens digit first, not the ones.
2. 47 has 4 tens. 74 has 7 tens.
3. 74 is bigger. Build 7 tens and 4 ones.

**Another way to picture it:** Cover the ones digit with a flipper. Compare only the tens: 4 tens or 7 tens?

### Buoy on the jetty line

Challenge (stage 4). Skill: Use a number line to 100. ID: `th-buoy-67`.

**Noor says:** The jetty line goes from 0 to 100. A buoy must sit at 67.

**Player instruction:** Slide the buoy to 67. Then plant its nearest-ten flag.

- **Buoy position:** 0 to 100 in steps of 1
- **Nearest-ten flag:** 0 to 100 in steps of 10

**Starting setup:** Buoy position: 40; Nearest-ten flag: 40

**A correct setup:** Buoy position: 67; Nearest-ten flag: 70

**When it works:** Perfect parking! 67 sits between 60 and 70, nearest to 70.

**Hints, one at a time:**

1. Find 60 first. Then count on in ones.
2. 67 is 7 steps past 60, so it is closer to 70.
3. Buoy at 67, flag at 70.

**Another way to picture it:** Count in tens along the jetty: 10, 20, 30, 40, 50, 60. Then hop on 7 ones.

### A different split for 58

Challenge (stage 4). Skill: Split numbers into tens and ones. ID: `th-split-58`.

**Noor says:** Oh no, only 4 big ten-crates are left! We still need 58 crates in all.

**Player instruction:** Build 58 using only 4 ten-crates. Use one-crates for the rest.

- **Ten-crates (10 each):** 0 to 9 in steps of 1
- **One-crates:** 0 to 29 in steps of 1

**Starting setup:** Ten-crates (10 each): 5; One-crates: 8

**A correct setup:** Ten-crates (10 each): 4; One-crates: 18

**When it works:** Clever! 58 can be 4 tens and 18 ones. Same total, new split.

**Hints, one at a time:**

1. 4 tens make 40. How many more make 58?
2. Count on from 40 to 58. That is 18 ones.
3. Set 4 ten-crates and 18 one-crates.

**Another way to picture it:** One ten-crate can be swapped for 10 one-crates. The total does not change.

### Same tens on both boats

Challenge (stage 4). Skill: Compare two-digit numbers. ID: `th-69-or-65`.

**Noor says:** These boats have 69 and 65 crates. The tens are the same this time.

**Player instruction:** Choose the boat with more crates. Then build that number.

- **Bigger cargo:** 69 crates / 65 crates
- **Ten-crates (10 each):** 0 to 9 in steps of 1
- **One-crates:** 0 to 9 in steps of 1

**Starting setup:** Bigger cargo: 65 crates; Ten-crates (10 each): 0; One-crates: 0

**A correct setup:** Bigger cargo: 69 crates; Ten-crates (10 each): 6; One-crates: 9

**When it works:** Right! The tens tied, so the ones decided. 69 is bigger.

**Hints, one at a time:**

1. Both numbers have 6 tens, so look at the ones now.
2. 9 ones is more than 5 ones.
3. 69 is bigger. Build 6 tens and 9 ones.

**Another way to picture it:** When the tens match, the ones digit is the tie-breaker.

### Ten less along the jetty

Problem-solving mission (stage 5). Skill: Use a number line to 100. ID: `th-ten-less`.

**Noor says:** A buoy sits at 73. The tide pulls it back by exactly 10.

**Player instruction:** Slide the buoy to 10 less than 73. Then plant its nearest-ten flag.

- **Buoy position:** 0 to 100 in steps of 1
- **Nearest-ten flag:** 0 to 100 in steps of 10

**Starting setup:** Buoy position: 73; Nearest-ten flag: 70

**A correct setup:** Buoy position: 63; Nearest-ten flag: 60

**When it works:** Splash! 10 less than 73 is 63. Only the tens digit changed.

**Hints, one at a time:**

1. 10 less means one whole ten fewer. The ones stay the same.
2. 73 take away 10 is 63.
3. Buoy at 63, and 63 is nearest to 60.

**Another way to picture it:** Jump back one big ten-step on the line. Do not take lots of tiny one-steps.

### The ones try to trick you

Advanced mission (stage 6). Skill: Compare two-digit numbers. ID: `th-82-or-79`.

**Noor says:** One boat has 82 crates and one has 79. The 9 looks big, but be careful!

**Player instruction:** Choose the boat with more crates. Then build that number.

- **Bigger cargo:** 82 crates / 79 crates
- **Ten-crates (10 each):** 0 to 9 in steps of 1
- **One-crates:** 0 to 9 in steps of 1

**Starting setup:** Bigger cargo: 79 crates; Ten-crates (10 each): 0; One-crates: 0

**A correct setup:** Bigger cargo: 82 crates; Ten-crates (10 each): 8; One-crates: 2

**When it works:** You were not tricked! 82 beats 79 because 8 tens beat 7 tens.

**Hints, one at a time:**

1. Tens first! 82 has 8 tens and 79 has 7 tens.
2. 8 tens already beats 7 tens, whatever the ones say.
3. 82 is bigger. Build 8 tens and 2 ones.

**Another way to picture it:** A big ones digit cannot beat a bigger tens digit. Tens are worth ten each.

### The lighthouse delivery

Final challenge (stage 7). Skill: Split numbers into tens and ones. ID: `th-final-76`.

**Noor says:** The lighthouse needs 76 crates, but only 5 ten-crates are dry.

**Player instruction:** Build 76 using only 5 ten-crates. Use one-crates for the rest.

- **Ten-crates (10 each):** 0 to 9 in steps of 1
- **One-crates:** 0 to 29 in steps of 1

**Starting setup:** Ten-crates (10 each): 7; One-crates: 6

**A correct setup:** Ten-crates (10 each): 5; One-crates: 26

**When it works:** The lighthouse is lit! 76 is 5 tens and 26 ones.

**Hints, one at a time:**

1. 5 tens make 50. How many more make 76?
2. From 50 to 76 is 26 more.
3. Set 5 ten-crates and 26 one-crates.

**Another way to picture it:** Swap each missing ten-crate for 10 one-crates, then add the 6 ones.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Crates for the rowing boat

Challenge (stage 4). Skill: Split numbers into tens and ones. ID: `th-partition-review`.

**Noor says:** Let us build one more number together. This boat needs 62.

**Player instruction:** Build 62 with ten-crates and one-crates, any way you like.

- **Ten-crates (10 each):** 0 to 9 in steps of 1
- **One-crates:** 0 to 29 in steps of 1

**Starting setup:** Ten-crates (10 each): 2; One-crates: 6

**A correct setup:** Ten-crates (10 each): 6; One-crates: 2

**When it works:** 62 is 6 tens and 2 ones. Nicely stacked!

**Hints, one at a time:**

1. The first digit tells you the tens.
2. 6 tens make 60, then add the ones.
3. Set 6 ten-crates and 2 one-crates.

**Another way to picture it:** Sixty-two: sixty is 6 tens, two is 2 ones.

### Which boat carries more

Challenge (stage 4). Skill: Compare two-digit numbers. ID: `th-compare-review`.

**Noor says:** One boat carries 38 crates. The other carries 83.

**Player instruction:** Choose the boat with more crates. Then build that number.

- **Bigger cargo:** 38 crates / 83 crates
- **Ten-crates (10 each):** 0 to 9 in steps of 1
- **One-crates:** 0 to 9 in steps of 1

**Starting setup:** Bigger cargo: 38 crates; Ten-crates (10 each): 0; One-crates: 0

**A correct setup:** Bigger cargo: 83 crates; Ten-crates (10 each): 8; One-crates: 3

**When it works:** 83 wins! Its 8 tens beat the 3 tens in 38.

**Hints, one at a time:**

1. Compare the tens first: 3 tens or 8 tens?
2. 8 tens is much more than 3 tens.
3. 83 is bigger. Build 8 tens and 3 ones.

**Another way to picture it:** The digits swapped places. The tens digit is worth more.

### A buoy near the middle

Challenge (stage 4). Skill: Use a number line to 100. ID: `th-line-review`.

**Noor says:** A small buoy must sit at 48 on the jetty line.

**Player instruction:** Slide the buoy to 48. Then plant its nearest-ten flag.

- **Buoy position:** 0 to 100 in steps of 1
- **Nearest-ten flag:** 0 to 100 in steps of 10

**Starting setup:** Buoy position: 20; Nearest-ten flag: 20

**A correct setup:** Buoy position: 48; Nearest-ten flag: 50

**When it works:** 48 is parked, and its nearest ten is 50.

**Hints, one at a time:**

1. Find 40, then count on 8 ones.
2. 48 is only 2 steps from 50.
3. Buoy at 48, flag at 50.

**Another way to picture it:** Is 48 closer to 40 or to 50? Count the steps each way.

## Bonus mission

Unlocked when every skill is secure.

### The captain’s tall order

Bonus mission (stage 8). Skill: Split numbers into tens and ones. ID: `th-bonus-89`.

**Noor says:** The captain wants 89 crates, but only 7 ten-crates fit on deck.

**Player instruction:** Build 89 using only 7 ten-crates. Use one-crates for the rest.

- **Ten-crates (10 each):** 0 to 9 in steps of 1
- **One-crates:** 0 to 29 in steps of 1

**Starting setup:** Ten-crates (10 each): 8; One-crates: 9

**A correct setup:** Ten-crates (10 each): 7; One-crates: 19

**When it works:** Ahoy! 89 is 7 tens and 19 ones. The captain is pleased.

**Hints, one at a time:**

1. 7 tens make 70.
2. From 70 to 89 is 19 more.
3. Set 7 ten-crates and 19 one-crates.

**Another way to picture it:** Two missing tens become 20 ones, then take away the 1 you do not need.

## Feedback for each misconception

- `digit-swap`: The digits swapped places! The first digit is the tens. Check which digit is which.
- `too-few`: That is not enough crates yet. Count the tens first, then the ones.
- `too-many`: That is too many crates. Take some away until the total matches.
- `wrong-split`: The total is right, but the split is not the one I asked for. Check how many ten-crates to use.
- `ones-first`: You looked at the ones first. Compare the tens first — they are worth ten each.
- `ones-ignored`: The tens are the same, so now the ones decide which number is bigger.
- `build-mismatch`: You chose the bigger boat, but the crates do not build that number yet.
- `ten-more-one`: That moved by only 1. Ten less means one whole ten fewer, so the tens digit changes.
- `line-miscount`: The buoy is not in the right place. Find the ten below, then count on in ones.
- `nearest-ten`: The buoy is right, but the flag is not on its nearest ten. Which ten is it closest to?

## Rewards and recap

- **Harbour Helper:** finish the mission.
- **Brave Buoy:** solve a level after a test that did not work.
- **Tens Captain:** make every skill secure.
- One shiny shell is collected for each level.

- A two-digit number splits into tens and ones, like 47 = 4 tens + 7 ones.
- To compare numbers, look at the tens first, then the ones.
- On a number line, 10 more or less changes the tens digit only.
