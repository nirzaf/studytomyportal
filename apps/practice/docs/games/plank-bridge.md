# Plank Bridge Builders

Generated from `../../packages/game-engine/plank-bridge.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Construction puzzle
- **Setting:** Mosswick Gorge, a mossy valley where small wooden footbridges join the treehouses.
- **Player role:** Apprentice bridge builder
- **Guide:** Pip, a careful otter engineer with a tool belt and a folding ruler
- **Mission:** Rebuild the bridges by cutting, comparing and ordering fractions.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Welcome to Mosswick Gorge! I’m Pip. Last night’s storm washed our footbridges away.
>
> We have plenty of boards, but each gap needs the right length. Too short and it drops in the stream. Too long and it blocks the path.
>
> Cut boards into equal pieces, compare the fractions and help everyone get home.

## Educational mapping

| Skill                                       | Learning objective                                                                 | Mechanic                                                          | Evidence                                                      |
| ------------------------------------------- | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------- |
| Compare fractions with the same denominator | I can compare fractions of equal-sized wholes when the denominators are the same.  | Cut a board into equal pieces and lay a plank between two limits. | Chooses both the cut and the number of pieces without a hint. |
| Order fractions with the same denominator   | I can put fractions with the same denominator in order, from smallest to greatest. | Arrange planks as steps up or down the bank.                      | Places every plank in the direction asked for.                |
| Check the size of the whole                 | I can compare fractions of equal-sized wholes when the denominators are the same.  | Choose between a short and a long board before cutting.           | Chooses a board and a fraction that give the length needed.   |

## Scene

Two grassy banks with a stream between them. The board shows its cut lines, and laid pieces are filled. On a test the plank lowers into place, and Pip crosses when it fits.

## Levels

### Pip’s first plank

Tutorial (stage 2). Skill: Compare fractions with the same denominator. ID: `pb-tutorial`.

**Pip says:** Let’s practise on dry land. This board is one whole. The cut tells us how many equal pieces it makes.

**Player instruction:** Cut the board into 4 equal pieces. Lay 3 of them to make a 3/4 plank.

- **Equal pieces to cut:** 2 to 12 in steps of 1
- **Pieces to lay:** 0 to 12 in steps of 1

**Starting setup:** Equal pieces to cut: 2; Pieces to lay: 1

**A correct setup:** Equal pieces to cut: 4; Pieces to lay: 3

**When it works:** Three of four equal pieces is 3/4. You’ve got the hang of it!

**Hints, one at a time:**

1. The bottom number tells you how many equal pieces to cut.
2. Set the cut to 4. Each piece is now one quarter.
3. Lay 3 of the 4 pieces.

**Another way to picture it:** Think of a chocolate bar with 4 equal chunks. Taking 3 chunks takes 3/4 of the bar.

### The rabbit crossing

Guided exploration (stage 3). Skill: Compare fractions with the same denominator. ID: `pb-guided`.

**Pip says:** The rabbits tried a 3/8 plank and it fell short. A 5/8 plank was too long. What is in between?

**Player instruction:** Cut eighths. Build a plank longer than 3/8 and shorter than 5/8.

- **Equal pieces to cut:** 2 to 12 in steps of 1
- **Pieces to lay:** 0 to 12 in steps of 1

**Starting setup:** Equal pieces to cut: 4; Pieces to lay: 1

**A correct setup:** Equal pieces to cut: 8; Pieces to lay: 4

**When it works:** 4/8 is more than 3/8 and less than 5/8. The pieces match, so more pieces means a longer plank.

**Hints, one at a time:**

1. Keep the pieces the same size as the rabbits’ pieces, so cut eighths.
2. All the pieces are eighths, so you only need to compare how many.
3. Which whole number is more than 3 and less than 5?

**Another way to picture it:** Count along the ruler in eighths: 1/8, 2/8, 3/8, then one more piece, then 5/8.

### Hedgehog Hollow

Challenge (stage 4). Skill: Compare fractions with the same denominator. ID: `pb-compare-1`.

**Pip says:** Hazel the hedgehog’s 4/6 plank is a little short. A whole board is too long to fit.

**Player instruction:** Build a plank in sixths that is longer than 4/6 but less than one whole.

- **Equal pieces to cut:** 2 to 12 in steps of 1
- **Pieces to lay:** 0 to 12 in steps of 1

**Starting setup:** Equal pieces to cut: 3; Pieces to lay: 1

**A correct setup:** Equal pieces to cut: 6; Pieces to lay: 5

**When it works:** 5/6 is greater than 4/6, and it is one piece less than a whole.

**Hints, one at a time:**

1. One whole board is 6/6.
2. You need more than 4 sixths and fewer than 6 sixths.
3. Cut 6 pieces and lay 5.

**Another way to picture it:** Imagine 6 stepping stones. Hazel has 4. Add one, and there is still one stone left over.

### Steps up the bank

Challenge (stage 4). Skill: Order fractions with the same denominator. ID: `pb-order-1`.

**Pip says:** These planks make steps. Little legs need to start on the smallest one.

**Player instruction:** Put the planks in order from smallest to greatest.

- **First step:** 1/8 / 4/8 / 7/8
- **Second step:** 1/8 / 4/8 / 7/8
- **Third step:** 1/8 / 4/8 / 7/8

**Starting setup:** First step: 7/8; Second step: 1/8; Third step: 4/8

**A correct setup:** First step: 1/8; Second step: 4/8; Third step: 7/8

**When it works:** 1/8 < 4/8 < 7/8. Each step has more eighths than the last.

**Hints, one at a time:**

1. Check the denominators first. They are all eighths.
2. The pieces are the same size, so order the top numbers.
3. Count the pieces: 1, then 4, then 7.

**Another way to picture it:** Stand the planks side by side, starting from the same line. The shortest one goes first.

### Two different boards

Problem-solving mission (stage 5). Skill: Check the size of the whole. ID: `pb-wholes-1`.

**Pip says:** Careful! One board is 40 cm and the other is 80 cm. A quarter of each is not the same length.

**Player instruction:** The gap is 50 cm. Choose a board and make the shortest plank that reaches across.

- **Board:** 40 cm board / 80 cm board
- **Quarters to lay:** 0 to 4 in steps of 1

**Starting setup:** Board: 40 cm board; Quarters to lay: 1

**A correct setup:** Board: 80 cm board; Quarters to lay: 3

**When it works:** 3/4 of the 80 cm board is 60 cm. Even the whole 40 cm board would not reach.

**Hints, one at a time:**

1. Work out one quarter of each board. A quarter of 80 cm is 20 cm.
2. All of the 40 cm board is still shorter than 50 cm.
3. Use the 80 cm board. Count in 20s until you pass 50.

**Another way to picture it:** Half of a big pizza is more than half of a small pizza. The fraction matches, but the wholes do not.

### The narrow jetty

Problem-solving mission (stage 5). Skill: Compare fractions with the same denominator. ID: `pb-compare-2`.

**Pip says:** The ducks need a plank in tenths. 6/10 slips off, and 8/10 bumps into the reeds.

**Player instruction:** Build a plank in tenths that is longer than 6/10 and shorter than 8/10.

- **Equal pieces to cut:** 2 to 12 in steps of 1
- **Pieces to lay:** 0 to 12 in steps of 1

**Starting setup:** Equal pieces to cut: 5; Pieces to lay: 2

**A correct setup:** Equal pieces to cut: 10; Pieces to lay: 7

**When it works:** 6/10 < 7/10 < 8/10. The jetty fits perfectly.

**Hints, one at a time:**

1. Match the ducks’ pieces: cut tenths.
2. You need more than 6 pieces and fewer than 8.
3. Cut 10 pieces and lay 7.

**Another way to picture it:** Think of a 10-square strip. Colour 6 squares, then find the only number before 8.

### Steps down to the stream

Advanced mission (stage 6). Skill: Order fractions with the same denominator. ID: `pb-order-2`.

**Pip says:** This time the steps go down. Read the sign before you start building!

**Player instruction:** Put the four planks in order from greatest to smallest.

- **First step:** 2/9 / 5/9 / 6/9 / 8/9
- **Second step:** 2/9 / 5/9 / 6/9 / 8/9
- **Third step:** 2/9 / 5/9 / 6/9 / 8/9
- **Fourth step:** 2/9 / 5/9 / 6/9 / 8/9

**Starting setup:** First step: 2/9; Second step: 8/9; Third step: 5/9; Fourth step: 6/9

**A correct setup:** First step: 8/9; Second step: 6/9; Third step: 5/9; Fourth step: 2/9

**When it works:** 8/9 > 6/9 > 5/9 > 2/9. You went from greatest to smallest.

**Hints, one at a time:**

1. This order starts with the greatest plank.
2. They are all ninths, so look for the greatest top number.
3. Start with 8/9, then 6/9.

**Another way to picture it:** Picture a slide. The tallest plank is at the top and the shortest is by the water.

### Pip’s puzzle

Final challenge (stage 7). Skill: Check the size of the whole. ID: `pb-wholes-2`.

**Pip says:** I have 3/4 of the 40 cm board. Can you beat my plank using only two quarters?

**Player instruction:** Use exactly 2 quarters to make a plank longer than 3/4 of the 40 cm board.

- **Board:** 40 cm board / 80 cm board
- **Quarters to lay:** 0 to 4 in steps of 1

**Starting setup:** Board: 40 cm board; Quarters to lay: 1

**A correct setup:** Board: 80 cm board; Quarters to lay: 2

**When it works:** 2/4 of 80 cm is 40 cm, and 3/4 of 40 cm is 30 cm. Always check that the wholes match!

**Hints, one at a time:**

1. First find the length of Pip’s plank. A quarter of 40 cm is 10 cm.
2. Pip’s plank is 30 cm. How long are 2 quarters of each board?
3. Two quarters of the 80 cm board is 40 cm.

**Another way to picture it:** Two slices of a huge cake can be more than three slices of a tiny one.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Mole’s back door

Problem-solving mission (stage 5). Skill: Compare fractions with the same denominator. ID: `pb-compare-review`.

**Pip says:** Mole has a spare board. Let’s use what you just learned on some smaller pieces.

**Player instruction:** Build a plank in twelfths that is longer than 7/12 and shorter than 9/12.

- **Equal pieces to cut:** 2 to 12 in steps of 1
- **Pieces to lay:** 0 to 12 in steps of 1

**Starting setup:** Equal pieces to cut: 6; Pieces to lay: 3

**A correct setup:** Equal pieces to cut: 12; Pieces to lay: 8

**When it works:** 7/12 < 8/12 < 9/12. Same-sized pieces make comparing easy.

**Hints, one at a time:**

1. The bottom number is 12, so cut 12 equal pieces.
2. You need more than 7 pieces and fewer than 9.
3. Cut 12 pieces and lay 8.

**Another way to picture it:** Use a clock face. Twelve equal parts, and you want the eighth.

### Squirrel’s ladder

Advanced mission (stage 6). Skill: Order fractions with the same denominator. ID: `pb-order-review`.

**Pip says:** Squirrel wants a ladder that gets longer as she climbs.

**Player instruction:** Put the planks in order from smallest to greatest.

- **First step:** 1/5 / 3/5 / 4/5
- **Second step:** 1/5 / 3/5 / 4/5
- **Third step:** 1/5 / 3/5 / 4/5

**Starting setup:** First step: 3/5; Second step: 4/5; Third step: 1/5

**A correct setup:** First step: 1/5; Second step: 3/5; Third step: 4/5

**When it works:** 1/5 < 3/5 < 4/5. Up you go, Squirrel!

**Hints, one at a time:**

1. All the planks are fifths.
2. Compare the top numbers: 3, 1 and 4.
3. Start with 1/5.

**Another way to picture it:** Hold up fingers for each top number. Fewest fingers first, most fingers last.

### The beaver dam

Advanced mission (stage 6). Skill: Check the size of the whole. ID: `pb-wholes-review`.

**Pip says:** These boards are 30 cm and 60 cm. We’re cutting thirds today.

**Player instruction:** The gap is 35 cm. Choose a board and make the shortest plank that reaches across.

- **Board:** 30 cm board / 60 cm board
- **Thirds to lay:** 0 to 3 in steps of 1

**Starting setup:** Board: 30 cm board; Thirds to lay: 1

**A correct setup:** Board: 60 cm board; Thirds to lay: 2

**When it works:** 2/3 of 60 cm is 40 cm, so it reaches across the 35 cm gap.

**Hints, one at a time:**

1. A third of 60 cm is 20 cm. A third of 30 cm is 10 cm.
2. The whole 30 cm board cannot reach 35 cm.
3. Use the 60 cm board and count in 20s.

**Another way to picture it:** Draw both boards starting at the same line. A third of the longer one goes further.

## Bonus mission

Unlocked when every skill is secure.

### The secret waterfall

Bonus mission (stage 8). Skill: Compare fractions with the same denominator. ID: `pb-bonus`.

**Pip says:** You’ve found the hidden path! This bridge needs an even number of pieces.

**Player instruction:** Cut twelfths. Build a plank longer than 5/12 and shorter than 8/12, using an even number of pieces.

- **Equal pieces to cut:** 2 to 12 in steps of 1
- **Pieces to lay:** 0 to 12 in steps of 1

**Starting setup:** Equal pieces to cut: 6; Pieces to lay: 1

**A correct setup:** Equal pieces to cut: 12; Pieces to lay: 6

**When it works:** 6/12 fits, and it is exactly half of the board!

**Hints, one at a time:**

1. Find all the numbers more than 5 and less than 8.
2. That leaves 6 and 7.
3. Only one of them is even.

**Another way to picture it:** Pair up the pieces. An even number leaves nobody without a partner.

## Feedback for each misconception

- `wrong-cut`: Those pieces are a different size from the ones we need. The bottom number tells you how many equal pieces to cut.
- `too-short`: Splash! That plank is too short. With same-sized pieces, more pieces make a longer plank.
- `too-long`: That plank is too long. Look at the plank it has to be shorter than.
- `not-even`: That length fits, but the number of pieces is not even.
- `repeated-plank`: One plank is in two places. Use each plank once so every step is there.
- `reversed-order`: You’ve put them in order, but in the other direction. Read which one goes first.
- `mixed-order`: Some steps are out of order. The pieces are the same size, so compare the top numbers.
- `ignored-whole`: That board is too small for this job. Check the size of the whole before you compare fractions.
- `wasted-pieces`: It reaches, but a shorter plank would reach too.
- `wrong-count`: Pip’s puzzle needs exactly 2 quarters.

## Rewards and recap

- **Bridge Builder:** finish the mission.
- **Measure Again:** solve a level after a test that did not work.
- **Fraction Engineer:** make every skill secure.
- One lantern is collected for each level.

- The denominator tells you how many equal parts make one whole.
- When the denominators match, the greater numerator is the greater fraction.
- To compare real lengths, check that the wholes are the same size.
