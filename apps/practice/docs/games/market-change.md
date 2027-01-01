# Sami’s Market Stall

Generated from `../../packages/game-engine/market-change.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Market money puzzle
- **Setting:** A colourful market stall with QAR notes, coins and a balance.
- **Player role:** Stall helper
- **Guide:** Sami, a market cat who loves exact change
- **Mission:** Keep every customer smiling with the right totals and change.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Miaow! I am Sami. Welcome to my market stall.
>
> We use Qatari riyals here. Big notes are worth 10 QAR and coins are worth 1 QAR.
>
> Help me add prices, give the right change and solve missing-number puzzles.

## Educational mapping

| Skill                    | Learning objective                                                    | Mechanic                                                           | Evidence                                                |
| ------------------------ | --------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------- |
| Add within 100           | Add two-digit numbers by partitioning and bridging through ten.       | Bridge to the next ten, then build the total with notes and coins. | Chooses the bridge step and builds the correct total.   |
| Subtract and give change | Subtract within 100 and find change from QAR 20 and QAR 50.           | Choose how to find change, then build it with notes and coins.     | Counts up from the price and builds the correct change. |
| Find missing numbers     | Use the inverse of addition and subtraction to find a missing number. | Balance the equation by building the missing number.               | Builds the missing number that makes the equation true. |

## Scene

A market stall with an awning, price tags in QAR, trays of 10 QAR notes and 1 QAR coins, and a balance for missing-number equations.

## Levels

### Dates and honey

Tutorial (stage 2). Skill: Add within 100. ID: `mc-dates-and-honey`.

**Sami says:** I am Sami. Dates cost 23 QAR and honey costs 14 QAR.

**Player instruction:** Build the total cost with 10 QAR notes and 1 QAR coins.

- **10 QAR notes:** 0 to 9 in steps of 1
- **1 QAR coins:** 0 to 19 in steps of 1

**Starting setup:** 10 QAR notes: 0; 1 QAR coins: 0

**A correct setup:** 10 QAR notes: 3; 1 QAR coins: 7

**When it works:** Purrfect! 23 + 14 = 37 QAR.

**Hints, one at a time:**

1. Add the tens first: 20 + 10 = 30.
2. Then add the ones: 3 + 4 = 7.
3. The total is 37 QAR: 3 notes and 7 coins.

**Another way to picture it:** Split each price into tens and ones, then add each part.

### Change from twenty

Guided exploration (stage 3). Skill: Subtract and give change. ID: `mc-change-from-20`.

**Sami says:** A scarf costs 13 QAR. The customer pays with 20 QAR.

**Player instruction:** Choose how to find the change. Then build the change.

- **How to find it:** Count up from the smaller number / Add the two numbers together / Swap digits and subtract
- **10 QAR notes:** 0 to 9 in steps of 1
- **1 QAR coins:** 0 to 19 in steps of 1

**Starting setup:** How to find it: Add the two numbers together; 10 QAR notes: 0; 1 QAR coins: 0

**A correct setup:** How to find it: Count up from the smaller number; 10 QAR notes: 0; 1 QAR coins: 7

**When it works:** Yes! Change from 20 QAR for 13 QAR is 7 QAR.

**Hints, one at a time:**

1. Count up from 13 to 20.
2. 13 to 20 is 7 more.
3. The change is 7 QAR: 0 notes and 7 coins.

**Another way to picture it:** Put 13 on a number line and hop up to 20. Count the hops.

### The missing price tag

Challenge (stage 4). Skill: Find missing numbers. ID: `mc-missing-box`.

**Sami says:** A price tag fell off! Something plus 26 QAR makes 58 QAR in all.

**Player instruction:** Find the missing number. Build it with notes and coins.

- **Missing number:** 0 to 62 in steps of 1
- **10 QAR notes:** 0 to 9 in steps of 1
- **1 QAR coins:** 0 to 19 in steps of 1

**Starting setup:** Missing number: 0; 10 QAR notes: 0; 1 QAR coins: 0

**A correct setup:** Missing number: 32; 10 QAR notes: 3; 1 QAR coins: 2

**When it works:** Found it! 32 + 26 = 58.

**Hints, one at a time:**

1. Use the inverse: 58 take away 26.
2. 58 − 26 = 32.
3. Build 32: 3 notes and 2 coins.

**Another way to picture it:** If a box plus 26 makes 58, take 26 away from 58 to find the box.

### Bridge over the ten

Challenge (stage 4). Skill: Add within 100. ID: `mc-bridge-the-ten`.

**Sami says:** A toy boat costs 28 QAR and a kite costs 15 QAR. Let us bridge!

**Player instruction:** Choose how many to add to 28 to reach 30. Then build the total.

- **Bridge to the next ten:** Add 2 first / Add 5 first / Add 7 first / Add 8 first
- **10 QAR notes:** 0 to 9 in steps of 1
- **1 QAR coins:** 0 to 19 in steps of 1

**Starting setup:** Bridge to the next ten: Add 5 first; 10 QAR notes: 0; 1 QAR coins: 0

**A correct setup:** Bridge to the next ten: Add 2 first; 10 QAR notes: 4; 1 QAR coins: 3

**When it works:** Lovely bridging! 28 + 15 = 43 QAR.

**Hints, one at a time:**

1. 28 needs 2 more to reach the next ten, 30.
2. Take 2 from 15, leaving 13. Then 30 + 13 = 43.
3. Bridge with 2. Build 43: 4 notes and 3 coins.

**Another way to picture it:** Hop to the next ten first. It makes the rest of the jump easy.

### A fifty-riyal note

Challenge (stage 4). Skill: Subtract and give change. ID: `mc-change-from-50`.

**Sami says:** A rug costs 34 QAR. The customer pays with 50 QAR.

**Player instruction:** Choose how to find the change. Then build the change.

- **How to find it:** Count up from the smaller number / Add the two numbers together / Swap digits and subtract
- **10 QAR notes:** 0 to 9 in steps of 1
- **1 QAR coins:** 0 to 19 in steps of 1

**Starting setup:** How to find it: Add the two numbers together; 10 QAR notes: 0; 1 QAR coins: 0

**A correct setup:** How to find it: Count up from the smaller number; 10 QAR notes: 1; 1 QAR coins: 6

**When it works:** Exactly right! The change is 16 QAR.

**Hints, one at a time:**

1. Count up from 34 to 50.
2. 34 to 40 is 6, then 40 to 50 is 10 more. That is 16.
3. Build 16 QAR: 1 note and 6 coins.

**Another way to picture it:** Count up to the next ten first, then count up in tens.

### How much was spent

Problem-solving mission (stage 5). Skill: Find missing numbers. ID: `mc-spent-unknown`.

**Sami says:** I had 84 QAR. After buying spices, 37 QAR is left.

**Player instruction:** Find how much was spent. Build that missing number.

- **Missing number:** 0 to 77 in steps of 1
- **10 QAR notes:** 0 to 9 in steps of 1
- **1 QAR coins:** 0 to 19 in steps of 1

**Starting setup:** Missing number: 0; 10 QAR notes: 0; 1 QAR coins: 0

**A correct setup:** Missing number: 47; 10 QAR notes: 4; 1 QAR coins: 7

**When it works:** Clever cat work! 84 − 47 = 37, so 47 QAR was spent.

**Hints, one at a time:**

1. 84 take away the missing amount leaves 37.
2. Use the inverse: 84 − 37.
3. 84 − 37 = 47. Build 4 notes and 7 coins.

**Another way to picture it:** The spent part and the left part join to make the start: 84.

### Which stall is cheaper

Advanced mission (stage 6). Skill: Subtract and give change. ID: `mc-price-difference`.

**Sami says:** My neighbour sells a lamp for 72 QAR. I sell it for 38 QAR.

**Player instruction:** Choose how to find the difference. Then build the difference.

- **How to find it:** Count up from the smaller number / Add the two numbers together / Swap digits and subtract
- **10 QAR notes:** 0 to 9 in steps of 1
- **1 QAR coins:** 0 to 19 in steps of 1

**Starting setup:** How to find it: Add the two numbers together; 10 QAR notes: 0; 1 QAR coins: 0

**A correct setup:** How to find it: Count up from the smaller number; 10 QAR notes: 3; 1 QAR coins: 4

**When it works:** My lamp is 34 QAR cheaper. Well worked out!

**Hints, one at a time:**

1. Count up from 38 to 72.
2. 38 to 40 is 2, 40 to 70 is 30, 70 to 72 is 2. Total 34.
3. Build 34: 3 notes and 4 coins.

**Another way to picture it:** Difference means the gap between two numbers. Count up across the gap.

### The big market day

Final challenge (stage 7). Skill: Add within 100. ID: `mc-big-market-day`.

**Sami says:** A basket of gifts costs 46 QAR and flowers cost 37 QAR.

**Player instruction:** Choose how many to add to 46 to reach 50. Then build the total.

- **Bridge to the next ten:** Add 4 first / Add 6 first / Add 7 first / Add 9 first
- **10 QAR notes:** 0 to 9 in steps of 1
- **1 QAR coins:** 0 to 19 in steps of 1

**Starting setup:** Bridge to the next ten: Add 7 first; 10 QAR notes: 0; 1 QAR coins: 0

**A correct setup:** Bridge to the next ten: Add 4 first; 10 QAR notes: 8; 1 QAR coins: 3

**When it works:** What a day! 46 + 37 = 83 QAR. The stall is sold out!

**Hints, one at a time:**

1. 46 needs 4 more to reach 50.
2. Take 4 from 37, leaving 33. Then 50 + 33 = 83.
3. Bridge with 4. Build 83: 8 notes and 3 coins.

**Another way to picture it:** Bridge to the next ten, then add what is left of the second number.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### More bridging practice

Challenge (stage 4). Skill: Add within 100. ID: `mc-add-review`.

**Sami says:** Bread costs 35 QAR and cheese costs 26 QAR.

**Player instruction:** Choose how many to add to 35 to reach 40. Then build the total.

- **Bridge to the next ten:** Add 5 first / Add 8 first
- **10 QAR notes:** 0 to 9 in steps of 1
- **1 QAR coins:** 0 to 19 in steps of 1

**Starting setup:** Bridge to the next ten: Add 8 first; 10 QAR notes: 0; 1 QAR coins: 0

**A correct setup:** Bridge to the next ten: Add 5 first; 10 QAR notes: 6; 1 QAR coins: 1

**When it works:** 35 + 26 = 61 QAR. Tasty work!

**Hints, one at a time:**

1. 35 needs 5 more to reach 40.
2. Take 5 from 26, leaving 21. Then 40 + 21 = 61.
3. Bridge with 5. Build 61: 6 notes and 1 coin.

**Another way to picture it:** Hop to the next ten first, then add the rest.

### Change for a book

Challenge (stage 4). Skill: Subtract and give change. ID: `mc-subtract-review`.

**Sami says:** A book costs 9 QAR. The customer pays with 20 QAR.

**Player instruction:** Choose how to find the change. Then build the change.

- **How to find it:** Count up from the smaller number / Add the two numbers together / Swap digits and subtract
- **10 QAR notes:** 0 to 9 in steps of 1
- **1 QAR coins:** 0 to 19 in steps of 1

**Starting setup:** How to find it: Add the two numbers together; 10 QAR notes: 0; 1 QAR coins: 0

**A correct setup:** How to find it: Count up from the smaller number; 10 QAR notes: 1; 1 QAR coins: 1

**When it works:** The change is 11 QAR. Happy reading!

**Hints, one at a time:**

1. Count up from 9 to 20.
2. 9 to 10 is 1, then 10 to 20 is 10 more. That is 11.
3. Build 11 QAR: 1 note and 1 coin.

**Another way to picture it:** Count up from the price to the money paid.

### Before the sale

Challenge (stage 4). Skill: Find missing numbers. ID: `mc-inverse-review`.

**Sami says:** After selling 19 QAR of nuts, 44 QAR is in the tin.

**Player instruction:** Find how much was in the tin at first. Build that number.

- **Missing number:** 0 to 93 in steps of 1
- **10 QAR notes:** 0 to 9 in steps of 1
- **1 QAR coins:** 0 to 19 in steps of 1

**Starting setup:** Missing number: 0; 10 QAR notes: 0; 1 QAR coins: 0

**A correct setup:** Missing number: 63; 10 QAR notes: 6; 1 QAR coins: 3

**When it works:** There was 63 QAR at first. 63 − 19 = 44.

**Hints, one at a time:**

1. Something take away 19 leaves 44.
2. Use the inverse: add 44 and 19.
3. 44 + 19 = 63. Build 6 notes and 3 coins.

**Another way to picture it:** To undo taking away, add the parts back together.

## Bonus mission

Unlocked when every skill is secure.

### The banquet order

Bonus mission (stage 8). Skill: Add within 100. ID: `mc-bonus-banquet`.

**Sami says:** A banquet order is 57 QAR of rice and 28 QAR of fruit.

**Player instruction:** Choose how many to add to 57 to reach 60. Then build the total.

- **Bridge to the next ten:** Add 3 first / Add 6 first / Add 7 first / Add 8 first
- **10 QAR notes:** 0 to 9 in steps of 1
- **1 QAR coins:** 0 to 19 in steps of 1

**Starting setup:** Bridge to the next ten: Add 8 first; 10 QAR notes: 0; 1 QAR coins: 0

**A correct setup:** Bridge to the next ten: Add 3 first; 10 QAR notes: 8; 1 QAR coins: 5

**When it works:** A feast! 57 + 28 = 85 QAR.

**Hints, one at a time:**

1. 57 needs 3 more to reach 60.
2. Take 3 from 28, leaving 25. Then 60 + 25 = 85.
3. Bridge with 3. Build 85: 8 notes and 5 coins.

**Another way to picture it:** Bridge to the next ten, then finish the jump.

## Feedback for each misconception

- `bridge-wrong`: That hop does not land on the next ten. How many more does the first number need?
- `forgot-bridged-ten`: You bridged to the next ten but forgot to count that ten in the total.
- `tens-as-ones`: Careful: each note is worth 10 QAR, not 1. Count the notes in tens.
- `too-small`: That total is too small. Add the tens, then the ones, and check again.
- `too-big`: That total is too big. Check each part of the sum again.
- `missing-small`: Your missing number is too small. Try it in the number sentence: do both sides match?
- `missing-big`: Your missing number is too big. Try it in the number sentence: do both sides match?
- `change-added`: Change is not price plus paid. Count up from the price to the money paid.
- `digitwise-subtract`: You swapped the digits to subtract. Instead, count up from the smaller number to the bigger one.
- `inverse-wrong-way`: That uses the wrong inverse. Think about which operation undoes the one in the equation.
- `build-mismatch`: Your missing number is right, but the notes and coins do not build it yet.

## Rewards and recap

- **Stall Star:** finish the mission.
- **Change Champion:** solve a level after a test that did not work.
- **Market Master:** make every skill secure.
- One golden coin is collected for each level.

- Bridge to the next ten to add, like 28 + 2 = 30, then add the rest.
- Find change by counting up from the price to the money paid.
- Missing numbers can be found with the inverse operation.
