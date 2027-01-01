# Expedition Supplies

Generated from `../../packages/game-engine/expedition-supplies.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Expedition packing puzzle
- **Setting:** A base camp with tents, crates, water bottles and snack bars.
- **Player role:** Supply officer
- **Guide:** Noor, the expedition leader with the orange cap and the big checklist
- **Mission:** Choose the right operation for each job, solve two-step problems and find missing numbers.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Hello! I am Noor. Our expedition leaves at sunrise, and the supplies must be exactly right.
>
> Some jobs need adding, some subtracting, some multiplying and some dividing. Choosing well matters.
>
> Pack the crates, solve two-step problems and find the missing numbers on my checklist.

## Educational mapping

| Skill                   | Learning objective                                                                                    | Mechanic                                                                                        | Evidence                                                            |
| ----------------------- | ----------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Choose the operation    | Decide whether a problem needs addition, subtraction, multiplication or division, and solve it.       | Pick the operation, set the result, then complete an inverse check.                             | Chooses the operation that matches the story and checks the answer. |
| Solve two-step problems | Solve problems that need two operations, in the right order, including a supply plan within a budget. | Choose both operations in order and set the final amount, or plan packs to meet two conditions. | Completes both steps in order and states the final amount.          |
| Find missing numbers    | Find the missing number in equations using all four operations, by using the inverse operation.       | Choose the working-out operation, set the missing number and the equation total.                | Uses the inverse operation to find the missing number.              |

## Scene

A base camp with tents and crates. The board shows the equation or supply plan the learner has set.

## Levels

### Sharing the water bottles

Tutorial (stage 2). Skill: Choose the operation. ID: `es-share-bottles`.

**Noor says:** I am Noor. We have 24 water bottles to share equally between 4 explorers.

**Player instruction:** Choose the operation for 24 shared equally between 4. Set how many bottles each explorer gets, then set the check: 4 × each = □.

- **Operation:** Add (+) / Subtract (−) / Multiply (×) / Divide (÷)
- **Result:** 0 to 30 in steps of 1
- **Check: 4 × each = □:** 12 / 18 / 24 / 30 / 36

**Starting setup:** Operation: Add (+); Result: 28; Check: 4 × each = □: 18

**A correct setup:** Operation: Divide (÷); Result: 6; Check: 4 × each = □: 24

**When it works:** 24 ÷ 4 = 6 bottles each. Fair shares!

**Hints, one at a time:**

1. Sharing equally means division.
2. 24 ÷ 4. Use the 4 table: 4 × 6 = 24.
3. Divide, each explorer gets 6, and the check is 24.

**Another way to picture it:** Deal the bottles out one at a time to the 4 explorers.

### Bottles still to pack

Guided exploration (stage 3). Skill: Find missing numbers. ID: `es-missing-bottles`.

**Noor says:** My checklist says □ + 36 = 84 bottles. Some are packed, 36 more are coming, and we need 84 in all.

**Player instruction:** Choose the working-out operation to find □ in □ + 36 = 84. Set the missing number and the equation total.

- **Working-out operation:** Add (+) / Subtract (−) / Multiply (×) / Divide (÷)
- **Missing number □:** 0 to 78 in steps of 1
- **Equation total:** 72 / 78 / 84 / 90 / 96

**Starting setup:** Working-out operation: Add (+); Missing number □: 40; Equation total: 72

**A correct setup:** Working-out operation: Subtract (−); Missing number □: 48; Equation total: 84

**When it works:** 48 + 36 = 84. The checklist balances!

**Hints, one at a time:**

1. Addition is undone by subtraction.
2. Work out 84 − 36.
3. The missing number is 48, and the total is 84.

**Another way to picture it:** Count up from 36 to 84, or subtract 36 from 84.

### Bars for the climb

Challenge (stage 4). Skill: Solve two-step problems. ID: `es-bars-two-steps`.

**Noor says:** We buy 4 packs with 6 snack bars in each pack. On the climb, the team eats 5 bars.

**Player instruction:** Choose the operation for step 1 (packs of bars) and step 2 (bars eaten). Then set how many bars are left.

- **Step 1 operation:** Add (+) / Subtract (−) / Multiply (×) / Divide (÷)
- **Step 2 operation:** Add (+) / Subtract (−) / Multiply (×) / Divide (÷)
- **Final amount:** 0 to 72 in steps of 1

**Starting setup:** Step 1 operation: Add (+); Step 2 operation: Subtract (−); Final amount: 10

**A correct setup:** Step 1 operation: Multiply (×); Step 2 operation: Subtract (−); Final amount: 19

**When it works:** 4 × 6 = 24, then 24 − 5 = 19 bars left.

**Hints, one at a time:**

1. First find how many bars we buy: 4 packs of 6.
2. 4 × 6 = 24 bars. Then 5 are eaten.
3. Multiply, then subtract. 24 − 5 = 19 bars left.

**Another way to picture it:** Draw the 4 packs first. Cross out 5 bars afterwards.

### Rope for every tent

Challenge (stage 4). Skill: Choose the operation. ID: `es-rope-length`.

**Noor says:** Each of our 8 tents needs 7 metres of rope.

**Player instruction:** Choose the operation for 8 lots of 7 metres. Set the total metres of rope, then set the check: total ÷ 8 = □.

- **Operation:** Add (+) / Subtract (−) / Multiply (×) / Divide (÷)
- **Result:** 0 to 80 in steps of 1
- **Check: total ÷ 8 = □:** 5 / 6 / 7 / 8 / 9

**Starting setup:** Operation: Add (+); Result: 15; Check: total ÷ 8 = □: 5

**A correct setup:** Operation: Multiply (×); Result: 56; Check: total ÷ 8 = □: 7

**When it works:** 8 × 7 = 56 metres of rope.

**Hints, one at a time:**

1. Equal lots of 7 means multiplication.
2. 8 × 7. Double 4 × 7 = 28 to get 56.
3. Multiply, the total is 56 metres, and the check is 7.

**Another way to picture it:** Count in sevens eight times: 7, 14, 21, 28, 35, 42, 49, 56.

### How many were eaten

Challenge (stage 4). Skill: Find missing numbers. ID: `es-missing-eaten`.

**Noor says:** We started with 96 bars. After the trek, 58 bars are left. My checklist says 96 − □ = 58.

**Player instruction:** Choose the working-out operation to find □ in 96 − □ = 58. Set the missing number and the starting total.

- **Working-out operation:** Add (+) / Subtract (−) / Multiply (×) / Divide (÷)
- **Missing number □:** 0 to 70 in steps of 1
- **Equation total:** 84 / 90 / 96 / 102 / 108

**Starting setup:** Working-out operation: Add (+); Missing number □: 40; Equation total: 84

**A correct setup:** Working-out operation: Subtract (−); Missing number □: 38; Equation total: 96

**When it works:** 96 − 38 = 58. Thirty-eight bars were eaten!

**Hints, one at a time:**

1. The missing part is the difference between 96 and 58.
2. Work out 96 − 58. Count up from 58 to 96 if it helps.
3. The missing number is 38, and the starting total is 96.

**Another way to picture it:** A bar model helps: 96 split into 58 left and the part eaten.

### Change for the tent

Problem-solving mission (stage 5). Skill: Choose the operation. ID: `es-tent-change`.

**Noor says:** A new tent costs QAR 64. Noor pays with QAR 100.

**Player instruction:** Choose the operation for the change from QAR 100. Set the change in QAR, then set the check: change + 64 = □.

- **Operation:** Add (+) / Subtract (−) / Multiply (×) / Divide (÷)
- **Result:** 0 to 60 in steps of 1
- **Check: change + 64 = □:** 88 / 94 / 100 / 106 / 112

**Starting setup:** Operation: Add (+); Result: 60; Check: change + 64 = □: 88

**A correct setup:** Operation: Subtract (−); Result: 36; Check: change + 64 = □: 100

**When it works:** QAR 100 − QAR 64 = QAR 36 change.

**Hints, one at a time:**

1. Change is the difference between 100 and 64.
2. Count up from 64 to 100: 64 to 70 is 6, then 30 more.
3. Subtract. The change is QAR 36, and the check is 100.

**Another way to picture it:** Count up from the price to the money paid. The jump is the change.

### Teams for the river crossing

Advanced mission (stage 6). Skill: Find missing numbers. ID: `es-missing-teams`.

**Noor says:** 72 explorers split into equal teams. Each team has 9 explorers. My checklist says 72 ÷ □ = 9.

**Player instruction:** Choose the working-out operation to find □ in 72 ÷ □ = 9. Set the missing number and the starting total.

- **Working-out operation:** Add (+) / Subtract (−) / Multiply (×) / Divide (÷)
- **Missing number □:** 0 to 70 in steps of 1
- **Equation total:** 60 / 66 / 72 / 78 / 84

**Starting setup:** Working-out operation: Subtract (−); Missing number □: 63; Equation total: 60

**A correct setup:** Working-out operation: Divide (÷); Missing number □: 8; Equation total: 72

**When it works:** 72 ÷ 8 = 9 explorers in each of the 8 teams.

**Hints, one at a time:**

1. Think of the 9 table: what times 9 makes 72?
2. 8 × 9 = 72, so 72 ÷ 9 = 8.
3. Divide to work it out. The missing number is 8 teams, and the total is 72.

**Another way to picture it:** Division and multiplication undo each other. Use the fact you know.

### The final supply plan

Final challenge (stage 7). Skill: Solve two-step problems. ID: `es-final-plan`.

**Noor says:** For the last day we need exactly 30 snack bars, with at least one pack of each kind, spending at most QAR 42. Oat packs hold 4 bars and cost QAR 5. Date packs hold 6 bars and cost QAR 9.

**Player instruction:** Plan the packs: exactly 30 bars, at least one oat pack and one date pack, spending at most QAR 42. Set the packs and the exact spend in QAR.

- **Oat packs (4 bars, QAR 5):** 0 to 8 in steps of 1
- **Date packs (6 bars, QAR 9):** 0 to 8 in steps of 1
- **Exact spend (QAR):** QAR 33 / QAR 36 / QAR 39 / QAR 42 / QAR 45 / QAR 48

**Starting setup:** Oat packs (4 bars, QAR 5): 2; Date packs (6 bars, QAR 9): 2; Exact spend (QAR): QAR 33

**A correct setup:** Oat packs (4 bars, QAR 5): 6; Date packs (6 bars, QAR 9): 1; Exact spend (QAR): QAR 39

**When it works:** 6 oat packs and 1 date pack: 30 bars for QAR 39. Plan approved!

**Hints, one at a time:**

1. Try different numbers of date packs and count the bars.
2. 1 date pack leaves 24 bars, which is 6 oat packs. 3 date packs leaves 12 bars, which is 3 oat packs.
3. 6 oat and 1 date spends QAR 39. 3 oat and 3 date spends QAR 42. Both work!

**Another way to picture it:** Make a table. For each number of date packs, work out the bars left for oat packs.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Two crates together

Challenge (stage 4). Skill: Choose the operation. ID: `es-choose-review`.

**Noor says:** One crate holds 47 bottles and another holds 38 bottles.

**Player instruction:** Choose the operation for 47 and 38 together. Set the total bottles, then set the check: total − 38 = □.

- **Operation:** Add (+) / Subtract (−) / Multiply (×) / Divide (÷)
- **Result:** 0 to 100 in steps of 1
- **Check: total − 38 = □:** 35 / 41 / 47 / 53 / 59

**Starting setup:** Operation: Subtract (−); Result: 9; Check: total − 38 = □: 35

**A correct setup:** Operation: Add (+); Result: 85; Check: total − 38 = □: 47

**When it works:** 47 + 38 = 85 bottles.

**Hints, one at a time:**

1. Putting two amounts together means addition.
2. 47 + 38: 47 + 30 = 77, then add 8.
3. Add. The total is 85 bottles, and the check is 47.

**Another way to picture it:** Add the tens first, then the ones: 40 + 30 and 7 + 8.

### Packs on the checklist

Challenge (stage 4). Skill: Find missing numbers. ID: `es-missing-review`.

**Noor says:** My checklist says □ × 8 = 56 bars, with 8 bars in each pack.

**Player instruction:** Choose the working-out operation to find □ in □ × 8 = 56. Set the missing number and the equation total.

- **Working-out operation:** Add (+) / Subtract (−) / Multiply (×) / Divide (÷)
- **Missing number □:** 0 to 70 in steps of 1
- **Equation total:** 44 / 50 / 56 / 62 / 68

**Starting setup:** Working-out operation: Subtract (−); Missing number □: 48; Equation total: 44

**A correct setup:** Working-out operation: Divide (÷); Missing number □: 7; Equation total: 56

**When it works:** 7 × 8 = 56. Seven packs on the checklist.

**Hints, one at a time:**

1. Multiplication is undone by division.
2. Work out 56 ÷ 8 using the 8 table.
3. The missing number is 7 packs, and the total is 56.

**Another way to picture it:** Count in eights to 56 and count how many eights you said.

### Share, then buy more

Challenge (stage 4). Skill: Solve two-step problems. ID: `es-two-step-review`.

**Noor says:** 48 bottles are shared equally between 6 explorers. Then Noor buys 15 more bottles for the camp.

**Player instruction:** Choose the operation for step 1 (sharing) and step 2 (buying more). Then set the final number of bottles Noor is counting.

- **Step 1 operation:** Add (+) / Subtract (−) / Multiply (×) / Divide (÷)
- **Step 2 operation:** Add (+) / Subtract (−) / Multiply (×) / Divide (÷)
- **Final amount:** 0 to 72 in steps of 1

**Starting setup:** Step 1 operation: Add (+); Step 2 operation: Add (+); Final amount: 60

**A correct setup:** Step 1 operation: Divide (÷); Step 2 operation: Add (+); Final amount: 23

**When it works:** 48 ÷ 6 = 8, then 8 + 15 = 23.

**Hints, one at a time:**

1. First share: 48 ÷ 6.
2. 48 ÷ 6 = 8. Then add the 15 new bottles.
3. Divide, then add. 8 + 15 = 23.

**Another way to picture it:** Do the sharing first. Only then add the new bottles.

## Bonus mission

Unlocked when every skill is secure.

### Boats on the river

Bonus mission (stage 8). Skill: Solve two-step problems. ID: `es-bonus-river`.

**Noor says:** 45 explorers wait on one bank and 27 on the other. Boats carry 8 explorers each, and every boat is full.

**Player instruction:** Choose the operation for step 1 (all the explorers) and step 2 (boats of 8). Then set how many boats are needed.

- **Step 1 operation:** Add (+) / Subtract (−) / Multiply (×) / Divide (÷)
- **Step 2 operation:** Add (+) / Subtract (−) / Multiply (×) / Divide (÷)
- **Final amount:** 0 to 72 in steps of 1

**Starting setup:** Step 1 operation: Subtract (−); Step 2 operation: Divide (÷); Final amount: 2

**A correct setup:** Step 1 operation: Add (+); Step 2 operation: Divide (÷); Final amount: 9

**When it works:** 45 + 27 = 72, then 72 ÷ 8 = 9 boats.

**Hints, one at a time:**

1. First add the two banks together: 45 + 27.
2. 45 + 27 = 72 explorers. Then share them into boats of 8.
3. Add, then divide. 72 ÷ 8 = 9 boats.

**Another way to picture it:** Find the total number of explorers before you think about boats.

## Compare endings

**Plan it another way** · Predict first: is there another plan with exactly 30 bars, at least one pack of each kind, spending at most QAR 42? Now find a plan with a different number of oat packs from your first ending.

Why do both plans make 30 bars but cost different amounts? Which pack gives more bars for each riyal?

## Design your own

This experiment and the ending comparison keep the original result and award no XP.

### Design the big trek plan

Unscored design challenge. Skill: Solve two-step problems. ID: `expedition-supplies-design`.

**Noor says:** Can you design a supply plan for the big trek?

**Player instruction:** Design a plan with exactly 42 bars, at least one oat pack (4 bars, QAR 5) and one date pack (6 bars, QAR 9), spending at most QAR 57. Set the packs and the exact spend.

- **Oat packs (4 bars, QAR 5):** 0 to 10 in steps of 1
- **Date packs (6 bars, QAR 9):** 0 to 10 in steps of 1
- **Exact spend (QAR):** QAR 48 / QAR 51 / QAR 54 / QAR 57 / QAR 60 / QAR 63

**Starting setup:** Oat packs (4 bars, QAR 5): 3; Date packs (6 bars, QAR 9): 3; Exact spend (QAR): QAR 54

**A correct setup:** Oat packs (4 bars, QAR 5): 9; Date packs (6 bars, QAR 9): 1; Exact spend (QAR): QAR 54

**When it works:** Exactly 42 bars within budget. A fine design, supply officer!

**Hints, one at a time:**

1. Try different numbers of date packs and count the bars left.
2. 1 date pack leaves 36 bars, which is 9 oat packs.
3. 9 oat and 1 date spends QAR 54. 6 oat and 3 date spends QAR 57. Both work!

**Another way to picture it:** Make a table of date packs, bars left, and oat packs needed.

## Feedback for each misconception

- `wrong-operation`: That operation does not match the story. Ask: am I sharing, making equal lots, finding a difference, or putting amounts together?
- `operation-mismatch`: The operation and the result do not match each other or the story. Choose the operation first, then work it out.
- `inverse-slip`: That operation does not find the missing number. Think about which part is missing: a whole, a part of the whole, or a number of equal groups.
- `method-slip`: That answer comes from a slip in the method. Use the inverse operation carefully, step by step.
- `one-step-only`: That is only the answer to step 1. There is a second step to do.
- `step-order`: The two operations are in the wrong order. Do the first part of the story first.
- `place-value-slip`: You are out by exactly 10. Check the tens digit.
- `count-slip`: You are out by one. Count again carefully.
- `result-mismatch`: The amount is not right yet. Work it out again, perhaps with a drawing or a known fact.
- `check-mismatch`: The main answer fits, but the check does not. Use the inverse operation to check it.
- `no-variety`: The plan needs at least one pack of each kind.
- `too-few-bars`: That plan makes fewer than 30 bars. The team needs exactly 30.
- `too-many-bars`: That plan makes more than 30 bars. The team needs exactly 30.
- `design-no-variety`: Your design needs at least one pack of each kind.
- `design-wrong-bars`: Your design does not make exactly 42 bars yet. Count 4 bars per oat pack and 6 per date pack.
- `design-over-budget`: That design makes 42 bars but spends more than QAR 57. Oat packs are cheaper per bar.
- `design-spend-mismatch`: The packs fit, but the spend is wrong. Oat packs cost QAR 5 and date packs cost QAR 9.

## Rewards and recap

- **Supply Officer:** finish the mission.
- **Checklist Checker:** solve a level after a test that did not work.
- **Expedition Planner:** make every skill secure.
- One packed crate is collected for each level.

- Sharing equally is division, equal lots are multiplication, and change is subtraction.
- Two-step problems need both steps, in the right order.
- Missing numbers can be found by working backwards with a fact you know.
