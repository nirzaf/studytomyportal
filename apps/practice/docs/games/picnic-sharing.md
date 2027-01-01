# The Picnic Sharing Blanket

Generated from `../../packages/game-engine/picnic-sharing.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Picnic sharing puzzle
- **Setting:** A checked picnic blanket with plates, berries and bread rolls.
- **Player role:** Picnic helper
- **Guide:** Mabel, a field mouse who shares fairly
- **Mission:** Make every share fair before the picnic begins.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Hello! I am Mabel the field mouse. It is picnic time!
>
> Sharing must be fair. Every plate gets the same number.
>
> Help me share berries, pack rolls into bags and write division stories.

## Educational mapping

| Skill               | Learning objective                                                      | Mechanic                                                      | Evidence                                                  |
| ------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------- | --------------------------------------------------------- |
| Share equally       | Share amounts equally between 2, 5 and 10, linking halves and quarters. | Deal berries onto plates and set how many each plate gets.    | Sets equal shares that use up the whole amount.           |
| Make equal groups   | Group amounts in 2s, 5s and 10s and say how many groups there are.      | Pack rolls into bags of a set size and count the bags.        | Sets the group size and number of groups correctly.       |
| Division statements | Write division statements and use multiplication to check them.         | Choose the statement, then build its matching multiplication. | Picks the division and builds groups × per-group = total. |

## Scene

A checked picnic blanket with plates of berries for sharing, bags of rolls for grouping, and a statement card with the matching multiplication groups.

## Levels

### Berries for two friends

Tutorial (stage 2). Skill: Share equally. ID: `ps-share-twelve`.

**Mabel says:** I am Mabel. We have 12 berries to share between 2 plates.

**Player instruction:** Set the plates and the berries on each plate. Then set the total shared.

- **Plates:** 0 to 10 in steps of 1
- **Berries on each plate:** 0 to 15 in steps of 1
- **Total shared:** 0 to 50 in steps of 1

**Starting setup:** Plates: 0; Berries on each plate: 0; Total shared: 0

**A correct setup:** Plates: 2; Berries on each plate: 6; Total shared: 12

**When it works:** Fair shares! 12 shared between 2 is 6 each.

**Hints, one at a time:**

1. Sharing between 2 is halving.
2. Half of 12 is 6.
3. 2 plates, 6 berries each, total 12.

**Another way to picture it:** Deal one berry to each plate, again and again, until none are left.

### Rolls in bags of five

Guided exploration (stage 3). Skill: Make equal groups. ID: `ps-bags-of-five`.

**Mabel says:** We have 20 bread rolls. Each bag holds 5 rolls.

**Player instruction:** Set the rolls in each bag and the number of bags. Then set the total packed.

- **Rolls in each bag:** 0 to 10 in steps of 1
- **Number of bags:** 0 to 15 in steps of 1
- **Total packed:** 0 to 50 in steps of 1

**Starting setup:** Rolls in each bag: 0; Number of bags: 0; Total packed: 0

**A correct setup:** Rolls in each bag: 5; Number of bags: 4; Total packed: 20

**When it works:** 20 rolls make 4 bags of 5. Neat packing!

**Hints, one at a time:**

1. Count in fives: 5, 10, 15, 20.
2. That is 4 groups of 5.
3. 5 in each bag, 4 bags, total 20.

**Another way to picture it:** Make one bag of 5, then another, until the rolls run out.

### Write the sharing story

Challenge (stage 4). Skill: Division statements. ID: `ps-statement-fifteen`.

**Mabel says:** 15 berries shared between 5 plates gives 3 berries each.

**Player instruction:** Choose the division statement. Then build its matching multiplication.

- **Statement:** 15 ÷ 5 = 3 / 5 ÷ 15 = 3 / 15 ÷ 3 = 5 / 15 + 5 = 20
- **Groups:** 0 to 10 in steps of 1
- **In each group:** 0 to 15 in steps of 1

**Starting setup:** Statement: 15 + 5 = 20; Groups: 0; In each group: 0

**A correct setup:** Statement: 15 ÷ 5 = 3; Groups: 5; In each group: 3

**When it works:** 15 ÷ 5 = 3, and 5 × 3 = 15 checks it!

**Hints, one at a time:**

1. Division starts with the whole amount: 15.
2. 15 shared between 5 is 3 each, so 15 ÷ 5 = 3.
3. Check it: 5 groups of 3 makes 15.

**Another way to picture it:** Multiplication undoes division. Groups times each-group makes the total.

### Five hungry friends

Challenge (stage 4). Skill: Share equally. ID: `ps-share-twenty-five`.

**Mabel says:** Now 20 berries must be shared between 5 plates.

**Player instruction:** Set the plates and the berries on each plate. Then set the total shared.

- **Plates:** 0 to 10 in steps of 1
- **Berries on each plate:** 0 to 15 in steps of 1
- **Total shared:** 0 to 50 in steps of 1

**Starting setup:** Plates: 0; Berries on each plate: 0; Total shared: 0

**A correct setup:** Plates: 5; Berries on each plate: 4; Total shared: 20

**When it works:** 20 shared between 5 is 4 each. Everyone is happy!

**Hints, one at a time:**

1. Count in fives to 20: 5, 10, 15, 20.
2. Four rounds of dealing use all 20 berries.
3. 5 plates, 4 berries each, total 20.

**Another way to picture it:** Deal one to each plate. Each full round uses 5 berries.

### Big bags of ten

Challenge (stage 4). Skill: Make equal groups. ID: `ps-bags-of-ten`.

**Mabel says:** We baked 30 rolls. The big bags hold 10 rolls each.

**Player instruction:** Set the rolls in each bag and the number of bags. Then set the total packed.

- **Rolls in each bag:** 0 to 10 in steps of 1
- **Number of bags:** 0 to 15 in steps of 1
- **Total packed:** 0 to 50 in steps of 1

**Starting setup:** Rolls in each bag: 0; Number of bags: 0; Total packed: 0

**A correct setup:** Rolls in each bag: 10; Number of bags: 3; Total packed: 30

**When it works:** 30 rolls make 3 bags of 10!

**Hints, one at a time:**

1. Count in tens: 10, 20, 30.
2. That is 3 groups of 10.
3. 10 in each bag, 3 bags, total 30.

**Another way to picture it:** Each bag takes a whole ten. How many tens are in 30?

### Multiply or divide

Problem-solving mission (stage 5). Skill: Division statements. ID: `ps-choose-divide`.

**Mabel says:** 24 grapes are shared equally between 4 friends. How many grapes each?

**Player instruction:** Choose the statement that solves it. Then build its matching multiplication.

- **Statement:** 24 ÷ 4 = 6 / 24 × 4 = 96 / 4 ÷ 24 = 6 / 24 − 4 = 20
- **Groups:** 0 to 10 in steps of 1
- **In each group:** 0 to 15 in steps of 1

**Starting setup:** Statement: 24 × 4 = 96; Groups: 0; In each group: 0

**A correct setup:** Statement: 24 ÷ 4 = 6; Groups: 4; In each group: 6

**When it works:** 24 ÷ 4 = 6 grapes each. Sharing means dividing!

**Hints, one at a time:**

1. Sharing equally means divide.
2. 24 ÷ 4 asks: how many in each of 4 groups?
3. 24 ÷ 4 = 6. Check: 4 groups of 6 makes 24.

**Another way to picture it:** If you know the total and share it out, divide. If you build groups up, multiply.

### Pairs of rolls

Advanced mission (stage 6). Skill: Make equal groups. ID: `ps-bags-of-two`.

**Mabel says:** For the little mice, 18 rolls go into bags of 2.

**Player instruction:** Set the rolls in each bag and the number of bags. Then set the total packed.

- **Rolls in each bag:** 0 to 10 in steps of 1
- **Number of bags:** 0 to 15 in steps of 1
- **Total packed:** 0 to 50 in steps of 1

**Starting setup:** Rolls in each bag: 0; Number of bags: 0; Total packed: 0

**A correct setup:** Rolls in each bag: 2; Number of bags: 9; Total packed: 18

**When it works:** 18 rolls make 9 bags of 2!

**Hints, one at a time:**

1. Count in twos to 18.
2. 2, 4, 6, 8, 10, 12, 14, 16, 18 — that is 9 groups.
3. 2 in each bag, 9 bags, total 18.

**Another way to picture it:** Each bag is a pair. Count the pairs in twos.

### A quarter for each corner

Final challenge (stage 7). Skill: Share equally. ID: `ps-quarter-blanket`.

**Mabel says:** The blanket has 4 corners. 20 berries are shared equally between them.

**Player instruction:** Set the plates and the berries on each plate. Then set the total shared.

- **Plates:** 0 to 10 in steps of 1
- **Berries on each plate:** 0 to 15 in steps of 1
- **Total shared:** 0 to 50 in steps of 1

**Starting setup:** Plates: 0; Berries on each plate: 0; Total shared: 0

**A correct setup:** Plates: 4; Berries on each plate: 5; Total shared: 20

**When it works:** A quarter of 20 is 5. The picnic can begin!

**Hints, one at a time:**

1. Sharing between 4 gives quarters.
2. A quarter of 20 is 5, because 4 lots of 5 make 20.
3. 4 plates, 5 berries each, total 20.

**Another way to picture it:** Half of 20 is 10. Half again is 5. That is a quarter.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Fifteen berries, five plates

Challenge (stage 4). Skill: Share equally. ID: `ps-share-review`.

**Mabel says:** Let us share 15 berries between 5 plates.

**Player instruction:** Set the plates and the berries on each plate. Then set the total shared.

- **Plates:** 0 to 10 in steps of 1
- **Berries on each plate:** 0 to 15 in steps of 1
- **Total shared:** 0 to 50 in steps of 1

**Starting setup:** Plates: 0; Berries on each plate: 0; Total shared: 0

**A correct setup:** Plates: 5; Berries on each plate: 3; Total shared: 15

**When it works:** 15 shared between 5 is 3 each.

**Hints, one at a time:**

1. Each round of dealing uses 5 berries.
2. Three rounds use 15 berries.
3. 5 plates, 3 berries each, total 15.

**Another way to picture it:** Deal one to each plate until the berries run out.

### More bags of five

Challenge (stage 4). Skill: Make equal groups. ID: `ps-group-review`.

**Mabel says:** We have 35 rolls and bags that hold 5 each.

**Player instruction:** Set the rolls in each bag and the number of bags. Then set the total packed.

- **Rolls in each bag:** 0 to 10 in steps of 1
- **Number of bags:** 0 to 15 in steps of 1
- **Total packed:** 0 to 50 in steps of 1

**Starting setup:** Rolls in each bag: 0; Number of bags: 0; Total packed: 0

**A correct setup:** Rolls in each bag: 5; Number of bags: 7; Total packed: 35

**When it works:** 35 rolls make 7 bags of 5!

**Hints, one at a time:**

1. Count in fives to 35.
2. 5, 10, 15, 20, 25, 30, 35 — that is 7 groups.
3. 5 in each bag, 7 bags, total 35.

**Another way to picture it:** Keep counting in fives and count your fingers for the bags.

### Thirty shared by ten

Challenge (stage 4). Skill: Division statements. ID: `ps-statement-review`.

**Mabel says:** 30 berries shared between 10 plates gives 3 berries each.

**Player instruction:** Choose the division statement. Then build its matching multiplication.

- **Statement:** 30 ÷ 10 = 3 / 10 ÷ 30 = 3 / 30 ÷ 3 = 10 / 30 + 10 = 40
- **Groups:** 0 to 10 in steps of 1
- **In each group:** 0 to 15 in steps of 1

**Starting setup:** Statement: 30 + 10 = 40; Groups: 0; In each group: 0

**A correct setup:** Statement: 30 ÷ 10 = 3; Groups: 10; In each group: 3

**When it works:** 30 ÷ 10 = 3, checked by 10 × 3 = 30!

**Hints, one at a time:**

1. Start with the whole amount: 30.
2. 30 ÷ 10 = 3.
3. Check it: 10 groups of 3 makes 30.

**Another way to picture it:** The total comes first in a division statement.

## Bonus mission

Unlocked when every skill is secure.

### Ten plates at the party

Bonus mission (stage 8). Skill: Share equally. ID: `ps-bonus-ten-plates`.

**Mabel says:** The whole meadow is invited! 40 berries are shared between 10 plates.

**Player instruction:** Set the plates and the berries on each plate. Then set the total shared.

- **Plates:** 0 to 10 in steps of 1
- **Berries on each plate:** 0 to 15 in steps of 1
- **Total shared:** 0 to 50 in steps of 1

**Starting setup:** Plates: 0; Berries on each plate: 0; Total shared: 0

**A correct setup:** Plates: 10; Berries on each plate: 4; Total shared: 40

**When it works:** 40 shared between 10 is 4 each. What a party!

**Hints, one at a time:**

1. Count in tens: each round uses 10 berries.
2. Four rounds use 40 berries.
3. 10 plates, 4 berries each, total 40.

**Another way to picture it:** More plates means fewer berries each. Sharing between 10 makes small shares.

## Feedback for each misconception

- `unequal-shares`: Those shares are not equal, or some berries are left over. Fair sharing uses them all equally.
- `share-group-swap`: Sharing and grouping are swapped. Check: do you know the plates, or the size of each group?
- `bigger-divisor`: More plates means fewer berries each, not more. A bigger share-out makes smaller shares.
- `added-instead`: You added instead of dividing. Sharing out means splitting into equal groups.
- `wrong-operation`: That operation does not match the story. Sharing equally means divide.
- `statement-order`: The numbers are in the wrong order. Division starts with the whole amount being shared.
- `different-question`: That fact is true, but it answers a different question. Divide by the number in the story.
- `total-mismatch`: Your groups are right, but the total does not match them yet.

## Rewards and recap

- **Picnic Helper:** finish the mission.
- **Fair Sharer:** solve a level after a test that did not work.
- **Sharing Expert:** make every skill secure.
- One strawberry is collected for each level.

- Sharing equally means every plate gets the same number.
- Grouping asks how many groups of a set size you can make.
- Division and multiplication check each other: 15 ÷ 5 = 3 and 5 × 3 = 15.
