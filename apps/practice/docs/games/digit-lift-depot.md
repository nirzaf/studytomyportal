# Digit Lift Depot

Generated from `../../packages/game-engine/digit-lift-depot.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Place-value switchyard
- **Setting:** A night train depot with fixed, numbered cargo bays.
- **Player role:** Dispatch controller
- **Guide:** Rivet, a brass signal lamp with a ticket clip
- **Mission:** Route whole numbers through the place-value depot.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> The signs above the cargo bays never move. The digits on the train can move to different bays.
>
> Watch the brass corners. Can you tell where that digit will land before dispatch?

## Educational mapping

| Skill                | Learning objective                                                         | Mechanic                                         | Evidence                                                                |
| -------------------- | -------------------------------------------------------------------------- | ------------------------------------------------ | ----------------------------------------------------------------------- |
| Scale a whole number | Multiply or divide a whole number by ten or one hundred using place value. | Choose the direction and number of column moves. | Reaches the target as a whole number.                                   |
| Track one digit      | Explain how the value of a marked digit changes when all digits shift.     | Predict the landing column of a marked digit.    | Names the correct new column even with middle zeros or repeated digits. |

## Scene

A fixed six-column board shows the starting label and the actual dispatched label. Brass corners track a specific digit by position; words describe the same path. Empty places and written zeros are distinguished.

## Levels

### A brass ticket

Tutorial (stage 2). Skill: Scale a whole number. ID: `dd-ticket`.

**Rivet says:** The depot has a label reading 53. Brass corners mark the 3 in the ones column.

**Player instruction:** Multiply 53 by 10. Choose the route for every digit. Predict the marked digit’s new column.

- **Travel direction:** Towards larger places / Towards smaller places
- **Switch track:** One stop / Two-stop express / Two single stops
- **Predicted landing column:** ones / tens / hundreds / thousands / ten-thousands / hundred-thousands

**Starting setup:** Travel direction: Towards smaller places; Switch track: One stop; Predicted landing column: ones

**A correct setup:** Travel direction: Towards larger places; Switch track: One stop; Predicted landing column: tens

**When it works:** The new label reads 530. The marked 3 is now in the tens column.

**Hints, one at a time:**

1. Read the fixed column names. Which direction makes a digit worth more?
2. A move by one column scales every digit by ten. Two such moves scale by one hundred.
3. Follow the digit 3 from the ones column 1 place to the left.

**Another way to picture it:** Follow just the marked digit first. The other digits move the same distance in the same direction.

### Empty bay

Guided exploration (stage 3). Skill: Track one digit. ID: `dd-spare`.

**Rivet says:** The depot has a label reading 204. Brass corners mark the 2 in the hundreds column.

**Player instruction:** Multiply 204 by 10. Choose the route for every digit. Predict the marked digit’s new column.

- **Travel direction:** Towards larger places / Towards smaller places
- **Switch track:** One stop / Two-stop express / Two single stops
- **Predicted landing column:** ones / tens / hundreds / thousands / ten-thousands / hundred-thousands

**Starting setup:** Travel direction: Towards smaller places; Switch track: One stop; Predicted landing column: hundreds

**A correct setup:** Travel direction: Towards larger places; Switch track: One stop; Predicted landing column: thousands

**When it works:** The new label reads 2,040. The marked 2 is now in the thousands column.

**Hints, one at a time:**

1. Read the fixed column names. Which direction makes a digit worth more?
2. A move by one column scales every digit by ten. Two such moves scale by one hundred.
3. Follow the digit 2 from the hundreds column 1 place to the left.

**Another way to picture it:** Follow just the marked digit first. The other digits move the same distance in the same direction.

### Returning platform

Challenge (stage 4). Skill: Scale a whole number. ID: `dd-return`.

**Rivet says:** The depot has a label reading 680. Brass corners mark the 6 in the hundreds column.

**Player instruction:** Divide 680 by 10. Choose the route for every digit. Predict the marked digit’s new column.

- **Travel direction:** Towards larger places / Towards smaller places
- **Switch track:** One stop / Two-stop express / Two single stops
- **Predicted landing column:** ones / tens / hundreds / thousands / ten-thousands / hundred-thousands

**Starting setup:** Travel direction: Towards larger places; Switch track: One stop; Predicted landing column: hundreds

**A correct setup:** Travel direction: Towards smaller places; Switch track: One stop; Predicted landing column: tens

**When it works:** The new label reads 68. The marked 6 is now in the tens column.

**Hints, one at a time:**

1. Read the fixed column names. Which direction makes a digit worth more?
2. A move by one column scales every digit by ten. Two such moves scale by one hundred.
3. Follow the digit 6 from the hundreds column 1 place to the right.

**Another way to picture it:** Follow just the marked digit first. The other digits move the same distance in the same direction.

### Violet carriage

Challenge (stage 4). Skill: Track one digit. ID: `dd-violet`.

**Rivet says:** The depot has a label reading 47. Brass corners mark the 4 in the tens column.

**Player instruction:** Multiply 47 by 100. Choose the route for every digit. Predict the marked digit’s new column.

- **Travel direction:** Towards larger places / Towards smaller places
- **Switch track:** One stop / Two-stop express / Two single stops
- **Predicted landing column:** ones / tens / hundreds / thousands / ten-thousands / hundred-thousands

**Starting setup:** Travel direction: Towards smaller places; Switch track: One stop; Predicted landing column: tens

**A correct setup:** Travel direction: Towards larger places; Switch track: Two-stop express; Predicted landing column: thousands

**When it works:** The new label reads 4,700. The marked 4 is now in the thousands column.

**Hints, one at a time:**

1. Read the fixed column names. Which direction makes a digit worth more?
2. A move by one column scales every digit by ten. Two such moves scale by one hundred.
3. Follow the digit 4 from the tens column 2 places to the left.

**Another way to picture it:** Follow just the marked digit first. The other digits move the same distance in the same direction.

### Middle zero

Problem-solving mission (stage 5). Skill: Scale a whole number. ID: `dd-inside`.

**Rivet says:** The depot has a label reading 302. Brass corners mark the 2 in the ones column.

**Player instruction:** Change 302 into 30,200. Choose the route for every digit. Predict the marked digit’s new column.

- **Travel direction:** Towards larger places / Towards smaller places
- **Switch track:** One stop / Two-stop express / Two single stops
- **Predicted landing column:** ones / tens / hundreds / thousands / ten-thousands / hundred-thousands

**Starting setup:** Travel direction: Towards smaller places; Switch track: One stop; Predicted landing column: ones

**A correct setup:** Travel direction: Towards larger places; Switch track: Two-stop express; Predicted landing column: hundreds

**When it works:** The new label reads 30,200. The marked 2 is now in the hundreds column.

**Hints, one at a time:**

1. Read the fixed column names. Which direction makes a digit worth more?
2. A move by one column scales every digit by ten. Two such moves scale by one hundred.
3. Follow the digit 2 from the ones column 2 places to the left.

**Another way to picture it:** Follow just the marked digit first. The other digits move the same distance in the same direction.

### Two matching digits

Problem-solving mission (stage 5). Skill: Track one digit. ID: `dd-separate`.

**Rivet says:** The depot has a label reading 6,600. Brass corners mark the 6 in the hundreds column.

**Player instruction:** Change 6,600 into 66. Choose the route for every digit. Predict the marked digit’s new column.

- **Travel direction:** Towards larger places / Towards smaller places
- **Switch track:** One stop / Two-stop express / Two single stops
- **Predicted landing column:** ones / tens / hundreds / thousands / ten-thousands / hundred-thousands

**Starting setup:** Travel direction: Towards larger places; Switch track: One stop; Predicted landing column: hundreds

**A correct setup:** Travel direction: Towards smaller places; Switch track: Two-stop express; Predicted landing column: ones

**When it works:** The new label reads 66. The marked 6 is now in the ones column.

**Hints, one at a time:**

1. Read the fixed column names. Which direction makes a digit worth more?
2. A move by one column scales every digit by ten. Two such moves scale by one hundred.
3. Follow the digit 6 from the hundreds column 2 places to the right.

**Another way to picture it:** Follow just the marked digit first. The other digits move the same distance in the same direction.

### Reverse delivery

Advanced mission (stage 6). Skill: Track one digit. ID: `dd-reverse`.

**Rivet says:** The depot has a label reading 7,030. Brass corners mark the 3 in the tens column.

**Player instruction:** Change 7,030 into 703. Choose the route for every digit. Predict the marked digit’s new column.

- **Travel direction:** Towards larger places / Towards smaller places
- **Switch track:** One stop / Two-stop express / Two single stops
- **Predicted landing column:** ones / tens / hundreds / thousands / ten-thousands / hundred-thousands

**Starting setup:** Travel direction: Towards larger places; Switch track: One stop; Predicted landing column: tens

**A correct setup:** Travel direction: Towards smaller places; Switch track: One stop; Predicted landing column: ones

**When it works:** The new label reads 703. The marked 3 is now in the ones column.

**Hints, one at a time:**

1. Read the fixed column names. Which direction makes a digit worth more?
2. A move by one column scales every digit by ten. Two such moves scale by one hundred.
3. Follow the digit 3 from the tens column 1 place to the right.

**Another way to picture it:** Follow just the marked digit first. The other digits move the same distance in the same direction.

### The two-stop delivery

Final challenge (stage 7). Skill: Scale a whole number. ID: `dd-finale`.

**Rivet says:** The depot has a label reading 406. Brass corners mark the 4 in the hundreds column.

**Player instruction:** Change 406 into 40,600. Choose the route for every digit. Predict the marked digit’s new column.

- **Travel direction:** Towards larger places / Towards smaller places
- **Switch track:** One stop / Two-stop express / Two single stops
- **Predicted landing column:** ones / tens / hundreds / thousands / ten-thousands / hundred-thousands

**Starting setup:** Travel direction: Towards smaller places; Switch track: One stop; Predicted landing column: hundreds

**A correct setup:** Travel direction: Towards larger places; Switch track: Two-stop express; Predicted landing column: ten-thousands

**When it works:** The new label reads 40,600. The marked 4 is now in the ten-thousands column.

**Hints, one at a time:**

1. Read the fixed column names. Which direction makes a digit worth more?
2. A move by one column scales every digit by ten. Two such moves scale by one hundred.
3. Follow the digit 4 from the hundreds column 2 places to the left.

**Another way to picture it:** Follow just the marked digit first. The other digits move the same distance in the same direction.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Fog signal

Challenge (stage 4). Skill: Scale a whole number. ID: `dd-review-scale`.

**Rivet says:** The depot has a label reading 5,200. Brass corners mark the 5 in the thousands column.

**Player instruction:** Divide 5,200 by 100. Choose the route for every digit. Predict the marked digit’s new column.

- **Travel direction:** Towards larger places / Towards smaller places
- **Switch track:** One stop / Two-stop express / Two single stops
- **Predicted landing column:** ones / tens / hundreds / thousands / ten-thousands / hundred-thousands

**Starting setup:** Travel direction: Towards larger places; Switch track: One stop; Predicted landing column: thousands

**A correct setup:** Travel direction: Towards smaller places; Switch track: Two-stop express; Predicted landing column: tens

**When it works:** The new label reads 52. The marked 5 is now in the tens column.

**Hints, one at a time:**

1. Read the fixed column names. Which direction makes a digit worth more?
2. A move by one column scales every digit by ten. Two such moves scale by one hundred.
3. Follow the digit 5 from the thousands column 2 places to the right.

**Another way to picture it:** Follow just the marked digit first. The other digits move the same distance in the same direction.

### Spare lantern

Challenge (stage 4). Skill: Track one digit. ID: `dd-review-trace`.

**Rivet says:** The depot has a label reading 809. Brass corners mark the 9 in the ones column.

**Player instruction:** Multiply 809 by 10. Choose the route for every digit. Predict the marked digit’s new column.

- **Travel direction:** Towards larger places / Towards smaller places
- **Switch track:** One stop / Two-stop express / Two single stops
- **Predicted landing column:** ones / tens / hundreds / thousands / ten-thousands / hundred-thousands

**Starting setup:** Travel direction: Towards smaller places; Switch track: One stop; Predicted landing column: ones

**A correct setup:** Travel direction: Towards larger places; Switch track: One stop; Predicted landing column: tens

**When it works:** The new label reads 8,090. The marked 9 is now in the tens column.

**Hints, one at a time:**

1. Read the fixed column names. Which direction makes a digit worth more?
2. A move by one column scales every digit by ten. Two such moves scale by one hundred.
3. Follow the digit 9 from the ones column 1 place to the left.

**Another way to picture it:** Follow just the marked digit first. The other digits move the same distance in the same direction.

## Bonus mission

Unlocked when every skill is secure.

### Last train home

Bonus mission (stage 8). Skill: Track one digit. ID: `dd-bonus`.

**Rivet says:** The depot has a label reading 4,800. Brass corners mark the 8 in the hundreds column.

**Player instruction:** Change 4,800 into 48. Choose the route for every digit. Predict the marked digit’s new column.

- **Travel direction:** Towards larger places / Towards smaller places
- **Switch track:** One stop / Two-stop express / Two single stops
- **Predicted landing column:** ones / tens / hundreds / thousands / ten-thousands / hundred-thousands

**Starting setup:** Travel direction: Towards larger places; Switch track: One stop; Predicted landing column: hundreds

**A correct setup:** Travel direction: Towards smaller places; Switch track: Two-stop express; Predicted landing column: ones

**When it works:** The new label reads 48. The marked 8 is now in the ones column.

**Hints, one at a time:**

1. Read the fixed column names. Which direction makes a digit worth more?
2. A move by one column scales every digit by ten. Two such moves scale by one hundred.
3. Follow the digit 8 from the hundreds column 2 places to the right.

**Another way to picture it:** Follow just the marked digit first. The other digits move the same distance in the same direction.

## Compare endings

**Compare depot routes** · Reach the same target using the other two-stop track.

Why did the express and the two single stops give the same result?

## Design your own

This experiment and the ending comparison keep the original result and award no XP.

### Two routes, same depot

Unscored design challenge. Skill: Scale a whole number. ID: `dd-design`.

**Rivet says:** The depot has a label reading 37. Brass corners mark the 7 in the ones column.

**Player instruction:** Change 37 into 3,700. Choose the route for every digit. Predict the marked digit’s new column.

- **Travel direction:** Towards larger places / Towards smaller places
- **Switch track:** One stop / Two-stop express / Two single stops
- **Predicted landing column:** ones / tens / hundreds / thousands / ten-thousands / hundred-thousands

**Starting setup:** Travel direction: Towards smaller places; Switch track: One stop; Predicted landing column: ones

**A correct setup:** Travel direction: Towards larger places; Switch track: Two-stop express; Predicted landing column: hundreds

**When it works:** The new label reads 3,700. The marked 7 is now in the hundreds column.

**Hints, one at a time:**

1. Read the fixed column names. Which direction makes a digit worth more?
2. A move by one column scales every digit by ten. Two such moves scale by one hundred.
3. Follow the digit 7 from the ones column 2 places to the left.

**Another way to picture it:** Follow just the marked digit first. The other digits move the same distance in the same direction.

## Feedback for each misconception

- `direction`: That route moves every digit towards the wrong place values.
- `distance`: The direction fits, but the number of stops does not. Compare a factor of ten with a factor of one hundred.
- `marker`: The train reaches the target, but the marker is on a different column. Follow the same marked digit, not a matching digit.

## Rewards and recap

- **Signal Keeper:** finish the mission.
- **Switch Finder:** solve a level after a test that did not work.
- **Depot Controller:** make every skill secure.
- One brass ticket is collected for each level.

- Column names stay fixed; the digits move.
- One place left multiplies by ten; one place right divides by ten.
- Two single moves give the same scale factor as one two-place move.
