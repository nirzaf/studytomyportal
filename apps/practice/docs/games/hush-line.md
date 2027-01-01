# The Hush Line

Generated from `../../packages/game-engine/hush-line.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Silent communication puzzle
- **Setting:** An enormous reading room, where a magnet and coil on sliding carriages emboss tiny paper strips between two ends of a revolving bookcase.
- **Player role:** Evening operator
- **Guide:** Juni, the librarian on the far balcony, holding half of an illustrated book without words
- **Mission:** Complete eight transmissions and send Juni the missing instruction for the wordless book.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Two librarians built a private messaging desk to reach opposite ends of the revolving bookcase. Its pen leaves a raised mark, a dip or a blank, and it has no ink.
>
> The last operator left three marks. I’ve found the pen, but it has no ink.
>
> Put a magnet and coil in motion to send a message through the reading room.

## Educational mapping

| Skill                   | Learning objective                                                                                 | Mechanic                                                                            | Evidence                                                                                             |
| ----------------------- | -------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Predict induction       | Distinguish relative movement of magnet and coil from shared movement.                             | Move two carriages independently and place a forecast marker for the pulse.         | The required physical movement and the predicted meter sign both hold, including a moving silence.   |
| Compare magnitudes      | Change pulse magnitude with drive speed and number of winding groups.                              | Fit a winding cartridge, choose a drive speed and predict a signed peak.            | The design satisfies the speed or winding constraint, the intended magnitude and the signed reading. |
| Reverse and reconstruct | Predict or reproduce the direction of an induced signal by controlling the facing pole and stroke. | Set the facing pole, lay down three motion tiles and place the final carriage stop. | Three correct signs occur in order with a physically consistent final separation.                    |

## Scene

Two aligned carriage tracks in a lamplit reading room, the facing pole labelled N or S at the magnet tip, a centre-zero meter with fixed leads, and a paper strip whose embossed marks sit on a separate ribbon from the motion arrows. A flat mark made during movement is drawn as a pressed blank, distinct from the meter resting at zero after a slot. Every stroke, tile and stop can be set by tapping the scene.

## Levels

### The dry pen

Tutorial (stage 2). Skill: Predict induction. ID: `hush-line-l1`.

**Juni says:** My first mark has to rise. Bring the magnet closer.

**Player instruction:** Keep the coil still. Close the gap by one and predict the pulse. The north pole faces the coil.

- **Magnet motion:** Left / Hold / Right
- **Coil motion:** Left / Hold / Right
- **Forecast mark:** Up / Flat / Down

**Starting setup:** Magnet motion: Left; Coil motion: Hold; Forecast mark: Up

**A correct setup:** Magnet motion: Right; Coil motion: Hold; Forecast mark: Up

**When it works:** It rises during the stroke. See it settle afterwards?

**Hints, one at a time:**

1. Look at the two positions.
2. Move the left carriage towards the right.
3. Set Right, Hold and Up.

**Another way to picture it:** Two stills show gaps of ten and nine.

### Four ridges

Guided exploration (stage 3). Skill: Compare magnitudes. ID: `hush-line-l2`.

**Juni says:** A faint stroke disappears under the thick paper.

**Player instruction:** Make a pulse of magnitude four. Predict its signed peak. The north pole strokes rightwards.

- **Winding groups:** 1 to 3 in steps of 1
- **Drive speed:** 1 to 3 in steps of 1
- **Predicted peak:** -9 to 9 in steps of 1

**Starting setup:** Winding groups: 1; Drive speed: 3; Predicted peak: 3

**A correct setup:** Winding groups: 2; Drive speed: 2; Predicted peak: 4

**When it works:** Two groups, twice the change in each.

**Hints, one at a time:**

1. Each group records the same change.
2. Make two equal groups of two.
3. Use 2, 2 and plus 4.

**Another way to picture it:** A rectangle of winding rows and speed columns is built up.

### A moving silence

Challenge (stage 4). Skill: Predict induction. ID: `hush-line-l3`.

**Juni says:** Keep the desk moving, but leave this part of the paper blank.

**Player instruction:** Move the magnet right. Keep the gap unchanged and mark the meter’s direction.

- **Magnet motion:** Left / Hold / Right
- **Coil motion:** Left / Hold / Right
- **Forecast mark:** Up / Flat / Down

**Starting setup:** Magnet motion: Right; Coil motion: Hold; Forecast mark: Up

**A correct setup:** Magnet motion: Right; Coil motion: Right; Forecast mark: Flat

**When it works:** Both moved and the field through the coil stayed the same.

**Hints, one at a time:**

1. Compare the two displacements.
2. Give the coil the same movement.
3. Choose Right, Right and Flat.

**Another way to picture it:** A measuring bar is pinned to both carriages.

### The quiet wing

Challenge (stage 4). Skill: Compare magnitudes. ID: `hush-line-l4`.

**Juni says:** I need the same size mark without using the fast setting.

**Player instruction:** Stay at speed two or less. Reach magnitude six and predict its sign. The south pole strokes rightwards.

- **Winding groups:** 1 to 3 in steps of 1
- **Drive speed:** 1 to 3 in steps of 1
- **Predicted peak:** -9 to 9 in steps of 1

**Starting setup:** Winding groups: 2; Drive speed: 3; Predicted peak: -6

**A correct setup:** Winding groups: 3; Drive speed: 2; Predicted peak: -6

**When it works:** The opposite pole sent the pen down.

**Hints, one at a time:**

1. Keep the product six.
2. Put the larger factor into turns.
3. Use 3, 2 and minus 6.

**Another way to picture it:** A two-by-three dot card rotates into three rows of two.

### The space in the word

Problem-solving mission (stage 5). Skill: Reverse and reconstruct. ID: `hush-line-l5`.

**Juni says:** A space in the middle changes the word. Keep it exactly where it is.

**Player instruction:** Place an upward mark on either side of a pause: up, flat, up. End with a gap of eight and set the stop.

- **Facing pole:** North pole / South pole
- **First motion:** Left / Hold / Right
- **Second motion:** Left / Hold / Right
- **Third motion:** Left / Hold / Right
- **Final separation stop:** 7 to 13 in steps of 1

**Starting setup:** Facing pole: North pole; First motion: Right; Second motion: Right; Third motion: Hold; Final separation stop: 8

**A correct setup:** Facing pole: North pole; First motion: Right; Second motion: Hold; Third motion: Right; Final separation stop: 8

**When it works:** The gap stayed nine during the middle slot.

**Hints, one at a time:**

1. Move twice towards the coil.
2. Hold in the middle. Approach with the pole that gives Up.
3. Use North, Right, Hold, Right and eight.

**Another way to picture it:** The three gap changes sit directly below their slots.

### The retreating pair

Problem-solving mission (stage 5). Skill: Predict induction. ID: `hush-line-l6`.

**Juni says:** My paper needs a rise while the desk opens. Can you turn the effect round?

**Player instruction:** Increase the gap by two, produce an upward mark and forecast its direction.

- **Facing pole:** North pole / South pole
- **Magnet motion:** Left / Hold / Right
- **Coil motion:** Left / Hold / Right
- **Forecast mark:** Up / Flat / Down

**Starting setup:** Facing pole: North pole; Magnet motion: Left; Coil motion: Right; Forecast mark: Down

**A correct setup:** Facing pole: South pole; Magnet motion: Left; Coil motion: Right; Forecast mark: Up

**When it works:** Both carriages moved apart. The new pole made the mark rise.

**Hints, one at a time:**

1. Move the magnet left and coil right.
2. North gives a dip on retreat. Turn it before recording.
3. Set South, Left, Right and Up.

**Another way to picture it:** The same outward arrows appear on two drawings with opposite polarities.

### The short winding

Advanced mission (stage 6). Skill: Compare magnitudes. ID: `hush-line-l7`.

**Juni says:** The thick winding won’t fit. I still need a mark six divisions deep.

**Player instruction:** Use at most two winding groups. Produce magnitude six and predict the signed peak. The north pole retreats left.

- **Winding groups:** 1 to 3 in steps of 1
- **Drive speed:** 1 to 3 in steps of 1
- **Predicted peak:** -9 to 9 in steps of 1

**Starting setup:** Winding groups: 3; Drive speed: 2; Predicted peak: -6

**A correct setup:** Winding groups: 2; Drive speed: 3; Predicted peak: -6

**When it works:** A faster retreat made up for fewer turns.

**Hints, one at a time:**

1. Find two factors of six that fit the desk.
2. Use the larger factor for speed. The gap grows.
3. Set 2, 3 and minus 6.

**Another way to picture it:** The quiet-wing and short-winding rectangles sit side by side, with each stroke direction labelled.

### The librarian’s reply

Final challenge (stage 7). Skill: Reverse and reconstruct. ID: `hush-line-l8`.

**Juni says:** I know what the three marks mean. I can’t tell which tray the last operator used.

**Player instruction:** Send up, up, down. Choose either pole. Predict the final gap and set the stop.

- **Facing pole:** North pole / South pole
- **First motion:** Left / Hold / Right
- **Second motion:** Left / Hold / Right
- **Third motion:** Left / Hold / Right
- **Final separation stop:** 7 to 13 in steps of 1

**Starting setup:** Facing pole: North pole; First motion: Right; Second motion: Left; Third motion: Right; Final separation stop: 9

**A correct setup:** Facing pole: North pole; First motion: Right; Second motion: Right; Third motion: Left; Final separation stop: 9

**When it works:** I thought the child was reaching for a book.

**Hints, one at a time:**

1. The first two movements must match.
2. With North, approach twice. With South, retreat twice. Reverse once.
3. Try North, Right, Right, Left with nine, or South, Left, Left, Right with eleven.

**Another way to picture it:** Separate rows keep the carriage arrows and pen marks apart.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Moving coil

Challenge (stage 4). Skill: Predict induction. ID: `hush-line-r1`.

**Juni says:** The magnet must stay on its printed dot.

**Player instruction:** Hold the magnet still, move the coil one step closer and predict the pulse. The south pole faces the coil.

- **Magnet motion:** Left / Hold / Right
- **Coil motion:** Left / Hold / Right
- **Forecast mark:** Up / Flat / Down

**Starting setup:** Magnet motion: Hold; Coil motion: Right; Forecast mark: Up

**A correct setup:** Magnet motion: Hold; Coil motion: Left; Forecast mark: Down

**When it works:** Moving the coil worked too.

**Hints, one at a time:**

1. Leave the left carriage alone.
2. Shorten the gap with South facing.
3. Choose Hold, Left and Down.

**Another way to picture it:** The ten and nine gap bars are aligned.

### Spare desk

Challenge (stage 4). Skill: Compare magnitudes. ID: `hush-line-r2`.

**Juni says:** There are two ways to get three.

**Player instruction:** Make magnitude three and forecast the peak. The south pole retreats left.

- **Winding groups:** 1 to 3 in steps of 1
- **Drive speed:** 1 to 3 in steps of 1
- **Predicted peak:** -9 to 9 in steps of 1

**Starting setup:** Winding groups: 2; Drive speed: 1; Predicted peak: 2

**A correct setup:** Winding groups: 1; Drive speed: 3; Predicted peak: 3

**When it works:** Different equipment. Equal peak.

**Hints, one at a time:**

1. Make a product of three.
2. One factor must be one. The pen rises.
3. Use 1 and 3, or 3 and 1, with plus 3.

**Another way to picture it:** A three-dot strip turns through a quarter turn.

### Folded bookmark

Challenge (stage 4). Skill: Reverse and reconstruct. ID: `hush-line-r3`.

**Juni says:** Start towards the coil.

**Player instruction:** Approach first. Send down, up, flat and place the final stop.

- **Facing pole:** North pole / South pole
- **First motion:** Left / Hold / Right
- **Second motion:** Left / Hold / Right
- **Third motion:** Left / Hold / Right
- **Final separation stop:** 7 to 13 in steps of 1

**Starting setup:** Facing pole: North pole; First motion: Right; Second motion: Left; Third motion: Hold; Final separation stop: 10

**A correct setup:** Facing pole: South pole; First motion: Right; Second motion: Left; Third motion: Hold; Final separation stop: 10

**When it works:** Back at the starting point.

**Hints, one at a time:**

1. Approach and return.
2. Use South, then hold after returning.
3. Set South, Right, Left, Hold and ten.

**Another way to picture it:** The first stroke is aligned with the calibration plate.

## Bonus mission

Unlocked when every skill is secure.

### Closing time

Bonus mission (stage 8). Skill: Reverse and reconstruct. ID: `hush-line-bonus`.

**Juni says:** Leave a space between two dips.

**Player instruction:** Send down, flat, down. Set the final stop.

- **Facing pole:** North pole / South pole
- **First motion:** Left / Hold / Right
- **Second motion:** Left / Hold / Right
- **Third motion:** Left / Hold / Right
- **Final separation stop:** 7 to 13 in steps of 1

**Starting setup:** Facing pole: South pole; First motion: Right; Second motion: Hold; Third motion: Right; Final separation stop: 12

**A correct setup:** Facing pole: North pole; First motion: Left; Second motion: Hold; Third motion: Left; Final separation stop: 12

**When it works:** The evening shift is over.

**Hints, one at a time:**

1. Repeat the outside strokes.
2. North retreats twice. South approaches twice.
3. Use North, Left, Hold, Left with twelve or South, Right, Hold, Right with eight.

**Another way to picture it:** The two possible gap sequences are traced.

## Feedback for each misconception

- `clamp`: Check the clamp symbol.
- `magnet-travel`: The magnet has to travel with the bookcase.
- `gap-distance`: Compare the new distance with ten.
- `sign-pole`: North gives a dip on retreat. Turn it before recording.
- `forecast`: Check the facing pole and whether the gap grows, shrinks or stays fixed.
- `speed-limit`: The drive is still above the quiet limit.
- `winding-limit`: The thick winding won’t fit in the shallow drawer.
- `magnitude`: Each winding group sees the same rate of change. Count the groups and the speed together.
- `approach-first`: Start towards the coil.
- `strip-mark`: Which movement made this mark?
- `net-movement`: Count the net movement from ten.
- `hush-l1-away`: The coil is on the right. A left stroke takes the magnet away.
- `hush-l2-adding`: Adding the dial numbers gives four. One winding group at speed three contributes only three.
- `hush-l3-still`: That makes silence, but the magnet must travel with the bookcase.
- `hush-l4-limit`: Six is right. The drive is still above the quiet limit.
- `hush-l5-late`: The end position fits. The silent slot came too late.
- `hush-l6-pole`: You predicted this motion correctly. Which setup change reverses the signal without moving the carriages differently?
- `hush-l7-sign`: The size fits. Check whether North is coming closer or going away.
- `hush-l8-early`: You reached the right tray. The second mark fell before it should.
- `hush-l8-stop`: The pen remembers the signal. The carriage remembers its own travel.
- `hush-r1-approach`: The coil starts on the right. To approach, it moves left.
- `hush-r3-pole`: Your first stroke approaches. Which pole makes that a dip?
- `hush-bonus-dip`: A dip can come from approach or retreat. Your chosen pole decides which.

## Rewards and recap

- **Quiet Operator:** finish the mission.
- **Second Impression:** solve a level after a test that did not work.
- **Induction Designer:** make every skill secure.
- One embossed strip is collected for each level.

- A changing field through the coil makes the signal; shared movement at a fixed gap makes none.
- Speed and turns affect its size: each winding group records the same rate of change.
- Reverse the pole and the stroke together and the same mark returns.
