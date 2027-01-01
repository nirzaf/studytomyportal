# The Parcel Post Office

Generated from `../../packages/game-engine/parcel-post-office.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Post office number puzzle
- **Setting:** A busy post office with parcel shelves, scales and a till.
- **Player role:** Parcel sorter
- **Guide:** Milo, a mole postmaster with round glasses and a blue cap
- **Mission:** Sort every parcel and balance the till before the van leaves.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Hello! I am Milo the mole, postmaster of the Parcel Post Office.
>
> Parcels here weigh hundreds of grams, and stamps cost whole Qatari riyals.
>
> Help me add and take away with three-digit numbers, and check every answer backwards.

## Educational mapping

| Skill                              | Learning objective                                                                                        | Mechanic                                                  | Evidence                                                           |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------ |
| Add three-digit numbers            | Add three-digit numbers, regrouping ones into tens and tens into hundreds when a column overflows.        | Choose the regrouping and build the total digit by digit. | Builds the correct total and names where regrouping was needed.    |
| Subtract three-digit numbers       | Subtract three-digit numbers, exchanging a ten for ones or a hundred for tens when a column is too small. | Choose the exchange and build the answer digit by digit.  | Builds the correct difference and names where exchange was needed. |
| Use inverse checks and give change | Find missing numbers and change from QAR amounts, checking with the inverse operation.                    | Build the missing amount and choose the add-back check.   | Finds the missing amount or change and checks it by adding back.   |

## Scene

A post office counter with weighed parcels, column boards for adding and subtracting, a till for QAR change, and shelves of 120 g, 200 g and 320 g parcels.

## Levels

### First parcels to weigh

Tutorial (stage 2). Skill: Add three-digit numbers. ID: `parcel-post-office-l1`.

**Milo says:** I am Milo. One parcel weighs 342 g and another weighs 215 g. No column overflows this time.

**Player instruction:** Add 342 + 215. Choose the regrouping, then build the total.

- **Regrouping needed:** No regrouping / Ones into a ten / Tens into a hundred / Both columns
- **Hundreds digit:** 0 to 9 in steps of 1
- **Tens digit:** 0 to 9 in steps of 1
- **Ones digit:** 0 to 9 in steps of 1

**Starting setup:** Regrouping needed: Ones into a ten; Hundreds digit: 0; Tens digit: 0; Ones digit: 0

**A correct setup:** Regrouping needed: No regrouping; Hundreds digit: 5; Tens digit: 5; Ones digit: 7

**When it works:** 557 g in all, and no regrouping needed. Onto the van!

**Hints, one at a time:**

1. Add the ones first: 2 + 5 = 7.
2. Tens: 4 + 1 = 5. Hundreds: 3 + 2 = 5.
3. No regrouping. Build 5 hundreds, 5 tens and 7 ones: 557.

**Another way to picture it:** Line the digits up in columns: hundreds under hundreds, tens under tens, ones under ones.

### A parcel leaves the shelf

Guided exploration (stage 3). Skill: Subtract three-digit numbers. ID: `parcel-post-office-l2`.

**Milo says:** The shelf holds 542 g of parcels. A 318 g parcel is collected. The ones column is too small!

**Player instruction:** Work out 542 − 318. Choose the exchange, then build the answer.

- **Exchange needed:** No exchange / A ten for ones / A hundred for tens / Both columns
- **Hundreds digit:** 0 to 9 in steps of 1
- **Tens digit:** 0 to 9 in steps of 1
- **Ones digit:** 0 to 9 in steps of 1

**Starting setup:** Exchange needed: No exchange; Hundreds digit: 0; Tens digit: 0; Ones digit: 0

**A correct setup:** Exchange needed: A ten for ones; Hundreds digit: 2; Tens digit: 2; Ones digit: 4

**When it works:** 224 g left. Exchanging one ten gave you 12 ones to work with.

**Hints, one at a time:**

1. Ones: 2 take away 8 will not work. Exchange 1 ten for 10 ones.
2. Now 12 − 8 = 4 ones. Tens: 3 − 1 = 2. Hundreds: 5 − 3 = 2.
3. Exchange a ten for ones. Build 224.

**Another way to picture it:** Swap 1 ten-ribbon for 10 one-stamps. The amount stays the same, the columns get easier.

### Carrying over the counter

Challenge (stage 4). Skill: Add three-digit numbers. ID: `parcel-post-office-l3`.

**Milo says:** Two heavy parcels: 468 g and 375 g. Both the ones and the tens columns overflow!

**Player instruction:** Add 468 + 375. Choose the regrouping, then build the total.

- **Regrouping needed:** No regrouping / Ones into a ten / Tens into a hundred / Both columns
- **Hundreds digit:** 0 to 9 in steps of 1
- **Tens digit:** 0 to 9 in steps of 1
- **Ones digit:** 0 to 9 in steps of 1

**Starting setup:** Regrouping needed: No regrouping; Hundreds digit: 7; Tens digit: 3; Ones digit: 3

**A correct setup:** Regrouping needed: Both columns; Hundreds digit: 8; Tens digit: 4; Ones digit: 3

**When it works:** 843 g! You regrouped ones into a ten and tens into a hundred.

**Hints, one at a time:**

1. Ones: 8 + 5 = 13, so write 3 and carry 1 ten.
2. Tens: 6 + 7 + 1 carried = 14, so write 4 and carry 1 hundred.
3. Regroup in both columns. Build 843.

**Another way to picture it:** Whenever a column reaches 10 or more, swap 10 of them for 1 of the next column.

### The missing parcel

Challenge (stage 4). Skill: Use inverse checks and give change. ID: `parcel-post-office-l4`.

**Milo says:** Two parcels together weigh 715 g. One weighs 286 g, but the label fell off the other!

**Player instruction:** Find the missing weight: ? + 286 = 715. Build it, and choose how to check.

- **How will you check?:** Add back to remake the whole / Subtract the whole again / Double the amount
- **Hundreds digit:** 0 to 9 in steps of 1
- **Tens digit:** 0 to 9 in steps of 1
- **Ones digit:** 0 to 9 in steps of 1

**Starting setup:** How will you check?: Subtract the whole again; Hundreds digit: 0; Tens digit: 0; Ones digit: 0

**A correct setup:** How will you check?: Add back to remake the whole; Hundreds digit: 4; Tens digit: 2; Ones digit: 9

**When it works:** 429 g, and adding back gives 715. The label is restored!

**Hints, one at a time:**

1. The missing part is the whole take away the known part: 715 − 286.
2. 715 − 286 = 429. Check by adding back: 429 + 286 = 715.
3. Build 429 and choose the add-back check.

**Another way to picture it:** Addition and subtraction undo each other. If ? + 286 = 715, then 715 − 286 = ?.

### Exchanging at the counter

Challenge (stage 4). Skill: Subtract three-digit numbers. ID: `parcel-post-office-l5`.

**Milo says:** A sack holds 814 g. We take out 356 g of letters. Both columns need an exchange!

**Player instruction:** Work out 814 − 356. Choose the exchange, then build the answer.

- **Exchange needed:** No exchange / A ten for ones / A hundred for tens / Both columns
- **Hundreds digit:** 0 to 9 in steps of 1
- **Tens digit:** 0 to 9 in steps of 1
- **Ones digit:** 0 to 9 in steps of 1

**Starting setup:** Exchange needed: A ten for ones; Hundreds digit: 5; Tens digit: 6; Ones digit: 8

**A correct setup:** Exchange needed: Both columns; Hundreds digit: 4; Tens digit: 5; Ones digit: 8

**When it works:** 458 g left, after exchanging in both columns. Tidy work!

**Hints, one at a time:**

1. Ones: 4 take away 6 will not work. Exchange 1 ten for 10 ones: 14 − 6 = 8.
2. Tens: now 0 tens take away 5 will not work. Exchange 1 hundred for 10 tens: 10 − 5 = 5.
3. Exchange in both columns. Build 458.

**Another way to picture it:** Work column by column from the ones. Each exchange swaps 1 big piece for 10 small ones.

### Change from five hundred

Problem-solving mission (stage 5). Skill: Use inverse checks and give change. ID: `parcel-post-office-l6`.

**Milo says:** A customer pays QAR 500 for stamps that cost QAR 237. The till needs the change.

**Player instruction:** Work out the change from QAR 500 for a QAR 237 parcel. Build it, and choose how to check.

- **How will you check?:** Add back to remake the whole / Subtract the whole again / Double the amount
- **Hundreds digit:** 0 to 9 in steps of 1
- **Tens digit:** 0 to 9 in steps of 1
- **Ones digit:** 0 to 9 in steps of 1

**Starting setup:** How will you check?: Double the amount; Hundreds digit: 3; Tens digit: 7; Ones digit: 3

**A correct setup:** How will you check?: Add back to remake the whole; Hundreds digit: 2; Tens digit: 6; Ones digit: 3

**When it works:** QAR 263 change, and 263 + 237 makes 500 again. The till balances!

**Hints, one at a time:**

1. Change is 500 − 237. Count up from 237 to 500 if that helps.
2. 237 + 263 = 500, so the change is QAR 263.
3. Build 263 and choose the add-back check.

**Another way to picture it:** Counting up from the price to the amount paid is subtraction in disguise.

### Across the empty tens

Advanced mission (stage 6). Skill: Subtract three-digit numbers. ID: `parcel-post-office-l7`.

**Milo says:** A crate weighs 902 g. We remove 475 g. The tens column is empty — tricky!

**Player instruction:** Work out 902 − 475. Choose the exchange, then build the answer.

- **Exchange needed:** No exchange / A ten for ones / A hundred for tens / Both columns
- **Hundreds digit:** 0 to 9 in steps of 1
- **Tens digit:** 0 to 9 in steps of 1
- **Ones digit:** 0 to 9 in steps of 1

**Starting setup:** Exchange needed: A hundred for tens; Hundreds digit: 5; Tens digit: 7; Ones digit: 3

**A correct setup:** Exchange needed: Both columns; Hundreds digit: 4; Tens digit: 2; Ones digit: 7

**When it works:** 427 g. You exchanged across the empty tens column. Expert sorting!

**Hints, one at a time:**

1. Ones: 2 take away 5 will not work, and there are 0 tens. Exchange a hundred first.
2. 902 becomes 8 hundreds, 9 tens and 12 ones. Then subtract 475 column by column.
3. Exchange in both columns. Build 427.

**Another way to picture it:** If the tens column is empty, exchange 1 hundred for 10 tens, then 1 ten for 10 ones.

### The heavy delivery van

Final challenge (stage 7). Skill: Add three-digit numbers. ID: `parcel-post-office-l8`.

**Milo says:** The van shelf holds exactly 640 g. Predict first: will two large parcels fit, or a mix of smaller ones?

**Player instruction:** Load parcels totalling exactly 640 g. Small parcels are 120 g, medium 200 g and large 320 g.

- **Small parcels (120 g):** 0 to 4 in steps of 1
- **Medium parcels (200 g):** 0 to 4 in steps of 1
- **Large parcels (320 g):** 0 to 4 in steps of 1

**Starting setup:** Small parcels (120 g): 1; Medium parcels (200 g): 1; Large parcels (320 g): 0

**A correct setup:** Small parcels (120 g): 0; Medium parcels (200 g): 0; Large parcels (320 g): 2

**When it works:** Exactly 640 g, loaded with two large parcels. The van can go!

**Hints, one at a time:**

1. Two large parcels make 320 + 320 = 640 g.
2. Or try one of each: 120 + 200 + 320 = 640 g.
3. Or two small and two medium: 240 + 400 = 640 g. Any exact load works.

**Another way to picture it:** Add the parcel weights in any order. The shelf only cares about the total.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Parcels for the morning van

Challenge (stage 4). Skill: Add three-digit numbers. ID: `parcel-post-office-r1`.

**Milo says:** Let us add once more. Parcels of 587 g and 264 g go in the morning van.

**Player instruction:** Add 587 + 264. Choose the regrouping, then build the total.

- **Regrouping needed:** No regrouping / Ones into a ten / Tens into a hundred / Both columns
- **Hundreds digit:** 0 to 9 in steps of 1
- **Tens digit:** 0 to 9 in steps of 1
- **Ones digit:** 0 to 9 in steps of 1

**Starting setup:** Regrouping needed: No regrouping; Hundreds digit: 7; Tens digit: 4; Ones digit: 1

**A correct setup:** Regrouping needed: Both columns; Hundreds digit: 8; Tens digit: 5; Ones digit: 1

**When it works:** 851 g in the morning van, regrouped twice. Well sorted!

**Hints, one at a time:**

1. Ones: 7 + 4 = 11, so write 1 and carry 1 ten.
2. Tens: 8 + 6 + 1 carried = 15, so write 5 and carry 1 hundred.
3. Regroup in both columns. Build 851.

**Another way to picture it:** Carry each overflow into the next column before you add that column.

### Stamps off the roll

Challenge (stage 4). Skill: Subtract three-digit numbers. ID: `parcel-post-office-r2`.

**Milo says:** A roll of stamps is worth QAR 731. QAR 486 of stamps are sold.

**Player instruction:** Work out 731 − 486. Choose the exchange, then build the answer.

- **Exchange needed:** No exchange / A ten for ones / A hundred for tens / Both columns
- **Hundreds digit:** 0 to 9 in steps of 1
- **Tens digit:** 0 to 9 in steps of 1
- **Ones digit:** 0 to 9 in steps of 1

**Starting setup:** Exchange needed: No exchange; Hundreds digit: 3; Tens digit: 5; Ones digit: 5

**A correct setup:** Exchange needed: Both columns; Hundreds digit: 2; Tens digit: 4; Ones digit: 5

**When it works:** QAR 245 of stamps left on the roll. The till agrees!

**Hints, one at a time:**

1. Ones: 1 take away 6 will not work. Exchange 1 ten for 10 ones: 11 − 6 = 5.
2. Tens: now 2 tens take away 8 will not work. Exchange 1 hundred: 12 − 8 = 4.
3. Exchange in both columns. Build 245.

**Another way to picture it:** Start at the ones column and exchange whenever the top digit is too small.

### Find the hidden weight

Challenge (stage 4). Skill: Use inverse checks and give change. ID: `parcel-post-office-r3`.

**Milo says:** Two sacks together weigh 802 g. One weighs 394 g. The other is hidden behind the counter!

**Player instruction:** Find the hidden weight: ? + 394 = 802. Build it, and choose how to check.

- **How will you check?:** Add back to remake the whole / Subtract the whole again / Double the amount
- **Hundreds digit:** 0 to 9 in steps of 1
- **Tens digit:** 0 to 9 in steps of 1
- **Ones digit:** 0 to 9 in steps of 1

**Starting setup:** How will you check?: Subtract the whole again; Hundreds digit: 8; Tens digit: 0; Ones digit: 2

**A correct setup:** How will you check?: Add back to remake the whole; Hundreds digit: 4; Tens digit: 0; Ones digit: 8

**When it works:** 408 g, checked by adding back to 802. Found it!

**Hints, one at a time:**

1. Hidden weight is 802 − 394.
2. 802 − 394 = 408. Check: 408 + 394 = 802.
3. Build 408 and choose the add-back check.

**Another way to picture it:** The whole minus the known part gives the missing part.

## Bonus mission

Unlocked when every skill is secure.

### The thousand-gram sack

Bonus mission (stage 8). Skill: Subtract three-digit numbers. ID: `parcel-post-office-bonus`.

**Milo says:** A full sack weighs 1000 g. We take out a 468 g parcel of books.

**Player instruction:** Work out 1000 − 468. Choose the exchange, then build the answer.

- **Exchange needed:** No exchange / A ten for ones / A hundred for tens / Both columns
- **Hundreds digit:** 0 to 9 in steps of 1
- **Tens digit:** 0 to 9 in steps of 1
- **Ones digit:** 0 to 9 in steps of 1

**Starting setup:** Exchange needed: No exchange; Hundreds digit: 6; Tens digit: 4; Ones digit: 8

**A correct setup:** Exchange needed: Both columns; Hundreds digit: 5; Tens digit: 3; Ones digit: 2

**When it works:** 532 g left in the sack. A thousand is ten hundreds in disguise!

**Hints, one at a time:**

1. Count up from 468 to 1000, or exchange step by step.
2. 468 + 532 = 1000, so 1000 − 468 = 532.
3. Exchange in both columns. Build 532.

**Another way to picture it:** 1000 can be exchanged into 9 hundreds, 9 tens and 10 ones.

## Compare endings

**Load 640 g another way** · Predict first: can smaller parcels total the same 640 g as two large ones? Now load exactly 640 g the other way — two large parcels if you mixed, or a mix if you used two large.

Why can different parcel combinations total the same 640 g? What stays the same?

## Design your own

This experiment and the ending comparison keep the original result and award no XP.

### Design a delivery pair

Unscored design challenge. Skill: Add three-digit numbers. ID: `parcel-post-office-design`.

**Milo says:** Can you design your own delivery? Two parcels must total exactly 700 g, and they must be very different sizes.

**Player instruction:** Choose two parcel weights totalling exactly 700 g, with one parcel at least 200 g heavier than the other.

- **First parcel:** 100 to 600g in steps of 20
- **Second parcel:** 100 to 600g in steps of 20

**Starting setup:** First parcel: 340g; Second parcel: 360g

**A correct setup:** First parcel: 200g; Second parcel: 500g

**When it works:** A delivery pair of your own design, totalling 700 g. Splendid!

**Hints, one at a time:**

1. Pick the lighter parcel first, then work out what the heavier one must be.
2. If one parcel is 200 g, the other must be 500 g. That is 300 g heavier.
3. Try 200 g and 500 g, or design your own pair.

**Another way to picture it:** The two weights must add to 700, so choosing one decides the other.

## Feedback for each misconception

- `forgot-carry`: You added each column but forgot to carry the overflow into the next column.
- `regroup-choice`: The total is right. Now check the regrouping. Which columns made 10 or more? If none did, choose no regrouping.
- `add-miscount`: That total is not right yet. Add column by column, ones first, carrying overflows.
- `digit-swap`: The digits swapped places! The first digit is the hundreds and the last is the ones.
- `swap-subtract`: You took the smaller digit from the bigger one in each column. Exchange instead, so you can subtract properly.
- `exchange-choice`: The answer is right. Now check the exchange. Which top digits were too small to take away from? If none were, choose no exchange.
- `subtract-miscount`: That answer is not right yet. Subtract column by column, ones first, exchanging when needed.
- `missing-whole`: That is a number from the question, not the missing part. Take the known part away from the whole.
- `inverse-check`: The amount is right, but how do you check it? Add it back to the known part to remake the whole.
- `missing-miscount`: That amount does not add back to the whole. Work out whole take away known part again.
- `parcel-total`: That load does not total 640 g yet. Add the parcel weights and swap a parcel.
- `design-total`: Your two parcels must total exactly 700 g. Add them up and adjust one.
- `design-similar`: That totals 700 g, but the parcels are too similar. Make one at least 200 g heavier.

## Rewards and recap

- **Van Loader:** finish the mission.
- **Brave Sorter:** solve a level after a test that did not work.
- **Postmaster:** make every skill secure.
- One golden stamp is collected for each level.

- Add column by column, regrouping 10 ones as a ten and 10 tens as a hundred.
- Subtract column by column, exchanging a ten or a hundred when a column is too small.
- Check missing numbers and change by adding back to remake the whole.
