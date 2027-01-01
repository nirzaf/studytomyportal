# Neon Ravine

Generated from `../../packages/game-engine/neon-ravine.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Wave-measuring installation puzzle
- **Setting:** A night market in a mountain ravine, where a glowing cyan cord is stretched over the pass and brass tags hang above their own bolts.
- **Player role:** Motion artist
- **Guide:** Rini, the installation designer, reopening the night market with a cord of travelling light
- **Mission:** Restore eight sections of the mountain path so the night market can reopen under a travelling wave.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> A ripple of glowing cyan appears to race along the cord over the pass, yet every brass tag stays above its own bolt.
>
> If that brass tag raced across the ravine, how did it get back to its bolt?
>
> Measure the cord, replay a tag and design the market’s closing illusion.

## Educational mapping

| Skill                 | Learning objective                                                       | Mechanic                                                                                       | Evidence                                                                                                |
| --------------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Read a frozen profile | Measure amplitude and wavelength from a frozen profile of the cord.      | Raise a vertical gauge from rest and extend a horizontal bridge from a marked crest or trough. | The gauge and bridge fit both axes, including an offset scale and a hidden crest.                       |
| Recover the period    | Isolate one oscillation in a tag’s time trace and recover its frequency. | Cut a loop at the first full return, then set a drive wheel to repeat it.                      | The loop joins smoothly at the first full return and the drive reproduces its rate in hertz.            |
| Design a wave         | Build a travelling wave for a fixed speed and a chosen row of arches.    | Set the drive, lift and predicted crest spacing to match an architectural outline.             | Actual crests and the predicted next crest align with consecutive marked arches at the required height. |

## Scene

A glowing cyan cord crosses a charcoal ravine above stepped market stalls. The metre scale is a brass ruler with square notches; the tick scale is a violet film strip with round sprocket holes, so the two axes differ in texture as well as title. The frozen profile stays still. During a launch each brass tag moves vertically while the crest pattern travels to the right. Gauges, bridges, loop cuts and prediction pegs can all be set by tapping the scene.

## Levels

### The ticket booth

Tutorial (stage 2). Skill: Read a frozen profile. ID: `neon-ravine-l1`.

**Rini says:** Those two long rulers got mixed up.

**Player instruction:** Lift the gauge from rest to the first crest. Bridge one whole wave from that crest.

- **Gauge height:** 1 to 6cm in steps of 1
- **Bridge length:** 1 to 12m in steps of 1

**Starting setup:** Gauge height: 6cm; Bridge length: 3m

**A correct setup:** Gauge height: 3cm; Bridge length: 6m

**When it works:** Three centimetres up. Six metres along.

**Hints, one at a time:**

1. Read the labels on the axes.
2. Find the nearest matching high point.
3. Set three centimetres and six metres.

**Another way to picture it:** The vertical and horizontal rulers are separated into two aligned stills.

### The brass tag

Guided exploration (stage 3). Skill: Recover the period. ID: `neon-ravine-l2`.

**Rini says:** Look how often the same scratch on the tag reaches the top.

**Player instruction:** Cut one complete cycle from tick zero. Match the drive to the recording.

- **Loop duration:** 1 to 12ticks in steps of 1
- **Drive:** 1 to 6Hz in steps of 1

**Starting setup:** Loop duration: 6ticks; Drive: 1Hz

**A correct setup:** Loop duration: 6ticks; Drive: 2Hz

**When it works:** Two cycles fit one second.

**Hints, one at a time:**

1. End at the next peak.
2. Each tick lasts one twelfth of a second.
3. Cut six ticks and choose two hertz.

**Another way to picture it:** Two six-tick strips lie under a one-second brace.

### The lower ledge

Challenge (stage 4). Skill: Read a frozen profile. ID: `neon-ravine-l3`.

**Rini says:** They moved the anchor to the low point.

**Player instruction:** Set the amplitude and bridge one wavelength starting at the first trough.

- **Gauge height:** 1 to 6cm in steps of 1
- **Bridge length:** 1 to 12m in steps of 1

**Starting setup:** Gauge height: 4cm; Bridge length: 4m

**A correct setup:** Gauge height: 4cm; Bridge length: 8m

**When it works:** Both ends reach their lowest point at the same instant.

**Hints, one at a time:**

1. Amplitude is a distance.
2. Subtract the anchor position from the next trough’s position.
3. Use four and eight.

**Another way to picture it:** Two equal half-wave braces meet at the crest.

### Two ways through zero

Challenge (stage 4). Skill: Recover the period. ID: `neon-ravine-l4`.

**Rini says:** The ends touch but the tag jumps backwards.

**Player instruction:** Cut a loop that repeats the motion smoothly. Set its frequency.

- **Loop duration:** 1 to 12ticks in steps of 1
- **Drive:** 1 to 6Hz in steps of 1

**Starting setup:** Loop duration: 2ticks; Drive: 6Hz

**A correct setup:** Loop duration: 4ticks; Drive: 3Hz

**When it works:** One third of a second per cycle.

**Hints, one at a time:**

1. Compare the arrows.
2. Count from tick two to tick six.
3. Use four ticks and three hertz.

**Another way to picture it:** The start and proposed end sit beside one another with motion arrows.

### The cliff arches

Problem-solving mission (stage 5). Skill: Design a wave. ID: `neon-ravine-l5`.

**Rini says:** The crest is arriving between the posts.

**Player instruction:** Match the height. Put consecutive crests at the three posts and peg the next crest after zero. The cord carries waves at 12 metres per second.

- **Lift:** 1 to 6cm in steps of 1
- **Drive:** 1 to 6Hz in steps of 1
- **Prediction peg:** 1 to 12m in steps of 1

**Starting setup:** Lift: 2cm; Drive: 4Hz; Prediction peg: 3m

**A correct setup:** Lift: 2cm; Drive: 3Hz; Prediction peg: 4m

**When it works:** Each cycle carries the pattern four metres.

**Hints, one at a time:**

1. Read the gaps between posts.
2. Divide speed by the required gap.
3. Set two, three and four.

**Another way to picture it:** A twelve-metre strip is divided into equal four-metre spans.

### Behind the cabin

Problem-solving mission (stage 5). Skill: Read a frozen profile. ID: `neon-ravine-l6`.

**Rini says:** The cabin keeper counted one hidden peak.

**Player instruction:** Set the amplitude. Place the bridge end at the hidden crest. Exactly two complete waves lie between the visible peaks.

- **Gauge height:** 1 to 6cm in steps of 1
- **Bridge length:** 1 to 12m in steps of 1

**Starting setup:** Gauge height: 5cm; Bridge length: 10m

**A correct setup:** Gauge height: 5cm; Bridge length: 5m

**When it works:** A five-metre span ends at the six-metre mark.

**Hints, one at a time:**

1. Find the total span first.
2. Split ten metres equally.
3. Use five centimetres and five metres.

**Another way to picture it:** Two empty equal-width rectangles cross the hidden stretch.

### The unfinished recording

Advanced mission (stage 6). Skill: Recover the period. ID: `neon-ravine-l7`.

**Rini says:** Someone left the recorder spinning.

**Player instruction:** Start at the first low point. Isolate one complete cycle and match its rate.

- **Loop duration:** 1 to 12ticks in steps of 1
- **Drive:** 1 to 6Hz in steps of 1

**Starting setup:** Loop duration: 4ticks; Drive: 3Hz

**A correct setup:** Loop duration: 3ticks; Drive: 4Hz

**When it works:** Four cycles in twelve ticks. The extra tail belongs to the next one.

**Hints, one at a time:**

1. Use matching low points.
2. Subtract one from thirteen before dividing.
3. Set three ticks and four hertz.

**Another way to picture it:** The complete section folds into four equal lengths, leaving the tail free.

### Two skylines

Final challenge (stage 7). Skill: Design a wave. ID: `neon-ravine-l8`.

**Rini says:** Which skyline should the valley see first?

**Player instruction:** Match either complete row. Peg its next crest and leave no extra crest between neighbours. The speed stays 12 metres per second.

- **Lift:** 1 to 6cm in steps of 1
- **Drive:** 1 to 6Hz in steps of 1
- **Prediction peg:** 1 to 12m in steps of 1

**Starting setup:** Lift: 4cm; Drive: 4Hz; Prediction peg: 6m

**A correct setup:** Lift: 2cm; Drive: 4Hz; Prediction peg: 3m

**When it works:** The market has opened.

**Hints, one at a time:**

1. Choose a row by its height.
2. Both rows use the same wave speed.
3. Use two, four, three or four, two, six.

**Another way to picture it:** The row matching the lift is isolated, showing the distance between neighbours.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Rope store

Challenge (stage 4). Skill: Read a frozen profile. ID: `neon-ravine-r1`.

**Rini says:** Two low hooks, one length.

**Player instruction:** Troughs at 3 and 9 metres reach −2 centimetres. Start at the first. Measure height and span.

- **Gauge height:** 1 to 6cm in steps of 1
- **Bridge length:** 1 to 12m in steps of 1

**Starting setup:** Gauge height: 4cm; Bridge length: 6m

**A correct setup:** Gauge height: 2cm; Bridge length: 6m

**When it works:** One span fits.

**Hints, one at a time:**

1. Check the unit.
2. Count from three to nine.
3. Set two and six.

**Another way to picture it:** A centre line is overlaid on the profile.

### Slow lift

Challenge (stage 4). Skill: Recover the period. ID: `neon-ravine-r2`.

**Rini says:** It takes a while to come back.

**Player instruction:** The tag passes zero upwards at ticks 0 and 12, and downwards at 6. Loop from zero and set the drive.

- **Loop duration:** 1 to 12ticks in steps of 1
- **Drive:** 1 to 6Hz in steps of 1

**Starting setup:** Loop duration: 6ticks; Drive: 2Hz

**A correct setup:** Loop duration: 12ticks; Drive: 1Hz

**When it works:** One entire second.

**Hints, one at a time:**

1. Follow the arrows.
2. Wait for another upward crossing.
3. Use twelve ticks and one hertz.

**Another way to picture it:** Identical arrows are joined at the loop ends.

### East rail

Challenge (stage 4). Skill: Design a wave. ID: `neon-ravine-r3`.

**Rini says:** This cord carries a slower wave.

**Player instruction:** At 6 metres per second, match posts at 0, 3 and 6 metres with lift 3 centimetres. Peg the first gap.

- **Lift:** 1 to 6cm in steps of 1
- **Drive:** 1 to 6Hz in steps of 1
- **Prediction peg:** 1 to 12m in steps of 1

**Starting setup:** Lift: 3cm; Drive: 4Hz; Prediction peg: 3m

**A correct setup:** Lift: 3cm; Drive: 2Hz; Prediction peg: 3m

**When it works:** Two spans a second.

**Hints, one at a time:**

1. Keep the spacing.
2. Divide six by three.
3. Use three, two, three.

**Another way to picture it:** One second of travel is marked along the cord.

## Bonus mission

Unlocked when every skill is secure.

### Summit shelter

Bonus mission (stage 8). Skill: Design a wave. ID: `neon-ravine-bonus`.

**Rini says:** A new cord, two possible signatures.

**Player instruction:** At 18 metres per second, light the row of 3 centimetre crests every 6 metres or 5 centimetre crests every 9 metres. Both run from 0 to 18 metres. Peg the first gap.

- **Lift:** 1 to 6cm in steps of 1
- **Drive:** 1 to 6Hz in steps of 1
- **Prediction peg:** 1 to 12m in steps of 1

**Starting setup:** Lift: 5cm; Drive: 3Hz; Prediction peg: 9m

**A correct setup:** Lift: 3cm; Drive: 3Hz; Prediction peg: 6m

**When it works:** The summit shelter is open.

**Hints, one at a time:**

1. Choose the lift first.
2. Divide eighteen by the gap.
3. Use three, three, six or five, two, nine.

**Another way to picture it:** One interval per row is bracketed.

## Feedback for each misconception

- `freeze-height`: Measure up or down from rest.
- `freeze-bridge`: Stop at the next matching point.
- `loop-duration`: Find the first full return.
- `loop-drive`: How many such loops fit one second?
- `launch-lift`: Match one row’s height.
- `launch-drive`: More drive cycles mean closer crests at this speed.
- `launch-peg`: Place the peg one spacing from zero.
- `ravine-l1-height`: That spans the trough and crest together. Start at the centre line.
- `ravine-l2-drive`: Your loop fits twice between zero and twelve. Count both copies.
- `ravine-l3-bridge`: You reached the opposite extreme. How far to the next low point?
- `ravine-l4-duration`: The positions agree. Watch which way the tag is going.
- `ravine-l5-drive`: At four cycles per second each wave has only three metres of space.
- `ravine-l6-two-waves`: Your bridge crosses two full waves.
- `ravine-l6-position`: Six is a position. How far did you travel from one?
- `ravine-l7-duration`: Four counts cycles. Share the twelve elapsed ticks among them.
- `ravine-l8-extra`: Your high crests meet the vaults but an extra one appears halfway across every gap.
- `ravine-r1-height`: Measure from zero.
- `ravine-r2-duration`: At six ticks the direction is reversed.
- `ravine-r3-drive`: The speed changed.
- `ravine-bonus-extra`: Check for extra crests.

## Rewards and recap

- **Skyline Artist:** finish the mission.
- **Clean Join:** solve a level after a test that did not work.
- **Wave Designer:** make every skill secure.
- One brass tag is collected for each level.

- Measure one spacing horizontally, from a point to the next point in the same phase.
- Measure one cycle at a single tag, and take frequency as one over the period in seconds.
- Multiply spacing by cycles per second for speed: at a fixed speed, more drive means closer crests.
