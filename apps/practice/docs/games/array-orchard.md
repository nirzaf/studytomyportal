# The Array Orchard

Generated from `../../packages/game-engine/array-orchard.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Orchard planting puzzle
- **Setting:** A green orchard with rows of apple trees and a mirror pond.
- **Player role:** Orchard planter
- **Guide:** Wren, an orchard robin who counts in rows
- **Mission:** Plant the orchard so every row can be counted quickly.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Tweet! I am Wren the robin. I count apple trees from my branch.
>
> Trees in neat rows are easy to count. Doubles and arrays help us.
>
> Plant rows of trees, mirror doubles in the pond and turn arrays around.

## Educational mapping

| Skill                             | Learning objective                                                     | Mechanic                                               | Evidence                                                |
| --------------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------- |
| Doubles and halves                | Know doubles and halves within 20 and use near doubles.                | Mirror a group of trees in the pond and set the total. | Makes two equal groups and states the double or half.   |
| Arrays and the 2, 5 and 10 tables | Use arrays and repeated addition for the 2, 5 and 10 tables.           | Plant trees in rows and columns, then set the total.   | Builds the array and counts it in equal groups.         |
| Turn arrays around                | Show that multiplication can be done in any order, like 3 × 5 = 5 × 3. | Rotate an array and build the turned multiplication.   | Turns rows into columns while the total stays the same. |

## Scene

An orchard grid of apple trees reflecting rows and trees per row, a mirror pond for doubles and halves, and a turn arrow for rotated arrays.

## Levels

### Mirror seven trees

Tutorial (stage 2). Skill: Doubles and halves. ID: `ao-mirror-seven`.

**Wren says:** I am Wren. Seven trees stand by the pond. Their mirror picture makes a double!

**Player instruction:** Set the mirror trees to match 7. Then set the total of double 7.

- **Mirror trees:** 0 to 20 in steps of 1
- **Total:** 0 to 40 in steps of 1

**Starting setup:** Mirror trees: 0; Total: 0

**A correct setup:** Mirror trees: 7; Total: 14

**When it works:** Tweet! Double 7 is 14.

**Hints, one at a time:**

1. A double means two lots of the same number.
2. 7 + 7 is the same as double 7.
3. Mirror 7 trees. The total is 14.

**Another way to picture it:** Hold up 7 fingers, then 7 more. Count them all.

### Three rows of five

Guided exploration (stage 3). Skill: Arrays and the 2, 5 and 10 tables. ID: `ao-three-rows-five`.

**Wren says:** Let us plant 3 rows with 5 trees in each row.

**Player instruction:** Set the rows and the trees in each row. Then set the total.

- **Rows:** 0 to 10 in steps of 1
- **Trees in each row:** 0 to 10 in steps of 1
- **Total:** 0 to 40 in steps of 1

**Starting setup:** Rows: 0; Trees in each row: 0; Total: 0

**A correct setup:** Rows: 3; Trees in each row: 5; Total: 15

**When it works:** 3 × 5 = 15. Counting in fives is fast!

**Hints, one at a time:**

1. Count in fives: 5, 10, 15.
2. 3 lots of 5 is 5 + 5 + 5.
3. 3 rows of 5 makes 15 trees.

**Another way to picture it:** Add one row at a time: 5, then 10, then 15.

### Turn the orchard around

Challenge (stage 4). Skill: Turn arrays around. ID: `ao-turn-three-five`.

**Wren says:** Our 3 rows of 5 look lovely. What happens if we turn the whole orchard?

**Player instruction:** Build the turned array: 5 rows of 3. Then set the total.

- **Rows:** 0 to 10 in steps of 1
- **Trees in each row:** 0 to 10 in steps of 1
- **Total:** 0 to 40 in steps of 1

**Starting setup:** Rows: 3; Trees in each row: 5; Total: 0

**A correct setup:** Rows: 5; Trees in each row: 3; Total: 15

**When it works:** 3 × 5 = 5 × 3 = 15. Turning changes nothing!

**Hints, one at a time:**

1. Turning swaps rows and columns.
2. 3 rows of 5 becomes 5 rows of 3.
3. The total stays 15. No trees were added or taken away.

**Another way to picture it:** Imagine turning a tray of cakes. The cakes are still all there.

### Nearly a double

Challenge (stage 4). Skill: Doubles and halves. ID: `ao-near-double`.

**Wren says:** One side of the pond has 8 trees. The other side has 9. They are nearly a double!

**Player instruction:** Set the mirror to double 8. Then set the total of 8 + 9.

- **Mirror trees:** 0 to 20 in steps of 1
- **Total:** 0 to 40 in steps of 1

**Starting setup:** Mirror trees: 0; Total: 0

**A correct setup:** Mirror trees: 8; Total: 17

**When it works:** Near doubles help! 8 + 9 = 17.

**Hints, one at a time:**

1. Double 8 is 16.
2. 8 + 9 is one more than double 8.
3. Mirror 8, and the total is 17.

**Another way to picture it:** Find the double you know, then add the extra one.

### Counting in fives

Challenge (stage 4). Skill: Arrays and the 2, 5 and 10 tables. ID: `ao-four-rows-five`.

**Wren says:** A new patch needs 4 rows with 5 trees in each row.

**Player instruction:** Set the rows and the trees in each row. Then set the total.

- **Rows:** 0 to 10 in steps of 1
- **Trees in each row:** 0 to 10 in steps of 1
- **Total:** 0 to 40 in steps of 1

**Starting setup:** Rows: 0; Trees in each row: 0; Total: 0

**A correct setup:** Rows: 4; Trees in each row: 5; Total: 20

**When it works:** 4 × 5 = 20. The five times table grows!

**Hints, one at a time:**

1. Count in fives four times: 5, 10, 15, 20.
2. 4 lots of 5 is 5 + 5 + 5 + 5.
3. 4 rows of 5 makes 20 trees.

**Another way to picture it:** Use your fingers to count the rows as you say 5, 10, 15, 20.

### The missing rows mystery

Problem-solving mission (stage 5). Skill: Turn arrays around. ID: `ao-missing-rows`.

**Wren says:** Some rows of 5 make 30 trees. Turning may help you find how many rows.

**Player instruction:** Build the turned array for 30 trees, with 5 rows. Then set the total.

- **Rows:** 0 to 10 in steps of 1
- **Trees in each row:** 0 to 10 in steps of 1
- **Total:** 0 to 40 in steps of 1

**Starting setup:** Rows: 6; Trees in each row: 5; Total: 0

**A correct setup:** Rows: 5; Trees in each row: 6; Total: 30

**When it works:** 6 × 5 = 5 × 6 = 30. Mystery solved!

**Hints, one at a time:**

1. Count in fives to 30: 5, 10, 15, 20, 25, 30. That is 6 rows of 5.
2. Turn it: 6 rows of 5 becomes 5 rows of 6.
3. Set 5 rows, 6 in each row, total 30.

**Another way to picture it:** First find the rows you know, then swap rows and columns.

### Pairs along the path

Advanced mission (stage 6). Skill: Arrays and the 2, 5 and 10 tables. ID: `ao-ten-rows-two`.

**Wren says:** Along the path we need 10 rows with 2 trees in each row.

**Player instruction:** Set the rows and the trees in each row. Then set the total.

- **Rows:** 0 to 10 in steps of 1
- **Trees in each row:** 0 to 10 in steps of 1
- **Total:** 0 to 40 in steps of 1

**Starting setup:** Rows: 0; Trees in each row: 0; Total: 0

**A correct setup:** Rows: 10; Trees in each row: 2; Total: 20

**When it works:** 10 × 2 = 20. Pairs are easy to count!

**Hints, one at a time:**

1. Count in twos, or think of 10 lots of 2.
2. 2, 4, 6, 8, 10, 12, 14, 16, 18, 20.
3. 10 rows of 2 makes 20 trees.

**Another way to picture it:** Each row is a pair. Count the pairs in twos.

### Half the harvest

Final challenge (stage 7). Skill: Doubles and halves. ID: `ao-half-eighteen`.

**Wren says:** We picked 18 apples. Half go in my basket and half go in yours.

**Player instruction:** Set the mirror basket to half of 18. Then set the total in both baskets.

- **Apples in each basket:** 0 to 18 in steps of 1
- **Total:** 0 to 40 in steps of 1

**Starting setup:** Apples in each basket: 0; Total: 0

**A correct setup:** Apples in each basket: 9; Total: 18

**When it works:** Half of 18 is 9. A fair share for the final harvest!

**Hints, one at a time:**

1. Half means two equal parts.
2. Double 9 is 18, so half of 18 is 9.
3. Mirror basket 9, total 18.

**Another way to picture it:** Ask: what number doubled makes 18? That number is the half.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Mirror nine trees

Challenge (stage 4). Skill: Doubles and halves. ID: `ao-doubles-review`.

**Wren says:** Nine trees stand by the pond today.

**Player instruction:** Set the mirror trees to match 9. Then set the total of double 9.

- **Mirror trees:** 0 to 20 in steps of 1
- **Total:** 0 to 40 in steps of 1

**Starting setup:** Mirror trees: 0; Total: 0

**A correct setup:** Mirror trees: 9; Total: 18

**When it works:** Double 9 is 18. Tweet!

**Hints, one at a time:**

1. A double is two lots of the same number.
2. 9 + 9 is double 9.
3. Mirror 9 trees. The total is 18.

**Another way to picture it:** Double 10 is 20. Double 9 is 2 less than that.

### Eight rows of two

Challenge (stage 4). Skill: Arrays and the 2, 5 and 10 tables. ID: `ao-arrays-review`.

**Wren says:** A small patch needs 8 rows with 2 trees in each row.

**Player instruction:** Set the rows and the trees in each row. Then set the total.

- **Rows:** 0 to 10 in steps of 1
- **Trees in each row:** 0 to 10 in steps of 1
- **Total:** 0 to 40 in steps of 1

**Starting setup:** Rows: 0; Trees in each row: 0; Total: 0

**A correct setup:** Rows: 8; Trees in each row: 2; Total: 16

**When it works:** 8 × 2 = 16.

**Hints, one at a time:**

1. Count in twos eight times.
2. 2, 4, 6, 8, 10, 12, 14, 16.
3. 8 rows of 2 makes 16 trees.

**Another way to picture it:** Count the pairs: each row adds 2 more.

### Turn two rows of seven

Challenge (stage 4). Skill: Turn arrays around. ID: `ao-turn-review`.

**Wren says:** We planted 2 rows of 7. Let us turn the patch around.

**Player instruction:** Build the turned array: 7 rows of 2. Then set the total.

- **Rows:** 0 to 10 in steps of 1
- **Trees in each row:** 0 to 10 in steps of 1
- **Total:** 0 to 40 in steps of 1

**Starting setup:** Rows: 2; Trees in each row: 7; Total: 0

**A correct setup:** Rows: 7; Trees in each row: 2; Total: 14

**When it works:** 2 × 7 = 7 × 2 = 14.

**Hints, one at a time:**

1. Turning swaps rows and columns.
2. 2 rows of 7 becomes 7 rows of 2.
3. The total stays 14.

**Another way to picture it:** No trees move away when you turn an array. Only the view changes.

## Bonus mission

Unlocked when every skill is secure.

### Nine and eight apples

Bonus mission (stage 8). Skill: Doubles and halves. ID: `ao-bonus-near`.

**Wren says:** One basket has 9 apples and one has 8. Use a near double!

**Player instruction:** Set the mirror to double 9. Then set the total of 9 + 8.

- **Mirror trees:** 0 to 20 in steps of 1
- **Total:** 0 to 40 in steps of 1

**Starting setup:** Mirror trees: 0; Total: 0

**A correct setup:** Mirror trees: 9; Total: 17

**When it works:** 9 + 8 = 17. Near doubles for the win!

**Hints, one at a time:**

1. Double 9 is 18.
2. 9 + 8 is one less than double 9.
3. Mirror 9, and the total is 17.

**Another way to picture it:** Start from the double you know, then adjust by one.

## Feedback for each misconception

- `mirror-unequal`: The two sides are not equal yet. Doubles and halves both need two equal lots.
- `half-take-two`: Half does not mean take away 2. Half means split into two equal parts.
- `added-instead`: You added the rows and columns. Multiplication means lots of: count each row.
- `not-turned`: That is the array before turning. Swap the rows and the trees in each row.
- `rows-columns`: The rows and columns are swapped. Check how many rows, and how many in each row.
- `array-size`: That array is not the one in the story. Check how many rows, and how many trees in each row.
- `count-miscount`: The total is not right yet. Count in equal groups, one row at a time.
- `total-mismatch`: Your groups are right, but the total does not match them yet.

## Rewards and recap

- **Orchard Helper:** finish the mission.
- **Brave Robin:** solve a level after a test that did not work.
- **Array Expert:** make every skill secure.
- One red apple is collected for each level.

- A double is two equal lots, and a half is one of two equal parts.
- Arrays show multiplication: 3 rows of 5 is 3 × 5 = 15.
- Turning an array swaps rows and columns, but the total stays the same.
