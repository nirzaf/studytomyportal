# Aurora Switchworks: Signal the City

Generated from `../../packages/game-engine/aurora-switchworks.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Circuit blueprint and controlled experiments
- **Setting:** A miniature alpine observatory with twin brass-and-glass electrical workbenches under the aurora.
- **Player role:** Signal engineer
- **Guide:** TOMY, your friendly orange workshop robot
- **Mission:** Complete the signal workshop by interpreting symbols and comparing series circuits.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Welcome to the signal workshop. Match physical parts to their blueprint shapes.
>
> Use the two series benches to predict how the cell supply, number of outputs or switch affects the signal.
>
> These are virtual, idealised comparisons. Real electrical components have different ratings and responses. Do not build or modify real circuits from this game.

## Educational mapping

| Skill                   | Learning objective                                                                                                        | Mechanic                                                                                                    | Evidence                                                                                      |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Build the blueprint     | Match conventional schematic symbols to physical cells, lamps, motors, buzzers, switches and wires.                       | Fit two blueprint tiles to labelled workshop parts.                                                         | Correct pairings in original multi-part tasks.                                                |
| Compare signal strength | Investigate how changing cell number, cell voltage, identical series load count or switch position affects model outputs. | Manipulate a proposed series circuit beside a fixed reference and predict the observed direction of change. | Chooses controlled changes and correct predictions; compares equivalent model configurations. |

## Scene

Physical component and schematic tile shapes, then paired single-loop circuit diagrams. Closed connections and open switch gaps are explicit, not merely coloured. Equal idealised loads share supply; qualitative comparison only. Decorative aurora/glow is not a charge model. No real construction advice or exact real-world electrical output claims.

## Levels

### Workshop blueprint

Tutorial (stage 2). Skill: Build the blueprint. ID: `as-cell-wire`.

**TOMY says:** The workshop has two labelled physical parts. Prepare the matching blueprint tiles to repair the signal board.

**Player instruction:** Match both component symbols to their physical parts.

- **First blueprint tile:** Long and short parallel lines / Circle with a cross / Circle with M / Bell outline with two terminals / Two contacts with a movable arm / Straight unbroken line
- **Second blueprint tile:** Long and short parallel lines / Circle with a cross / Circle with M / Bell outline with two terminals / Two contacts with a movable arm / Straight unbroken line

**Starting setup:** First blueprint tile: Two contacts with a movable arm; Second blueprint tile: Circle with M

**A correct setup:** First blueprint tile: Long and short parallel lines; Second blueprint tile: Straight unbroken line

**When it works:** Both blueprint tiles match the real parts. The diagram can be read without colour or decoration.

**Hints, one at a time:**

1. The picture and the blueprint represent the same component.
2. Match the shape of the symbol, not the colour of the part.
3. Cell: long and short parallel lines. Wire: straight unbroken line.

**Another way to picture it:** A symbol is a shared drawing convention, not a photograph. Inspect each component name and the shape of its tile.

### Break the loop

Guided exploration (stage 3). Skill: Compare signal strength. ID: `as-switch`.

**TOMY says:** Leave the reference circuit untouched. Test one change on the second series circuit so the comparison is fair.

**Player instruction:** Open the test switch, keep the other parts unchanged, and predict what happens to every output.

- **Cell count:** One cell / Two cells / Three cells
- **Voltage per cell:** 1.5 V each / 3 V each
- **Number of identical outputs:** One output / Two identical outputs / Three identical outputs
- **Switch position:** Closed · complete / Open · break
- **Predict test result:** Stronger output / Weaker output / Same output / All outputs stop

**Starting setup:** Cell count: One cell; Voltage per cell: 1.5 V each; Number of identical outputs: One output; Switch position: Closed · complete; Predict test result: Same output

**A correct setup:** Cell count: One cell; Voltage per cell: 1.5 V each; Number of identical outputs: One output; Switch position: Open · break; Predict test result: All outputs stop

**When it works:** Evidence recorded. One changed variable lets us compare the outputs fairly.

**Hints, one at a time:**

1. Read the reference settings. Both paths use identical virtual output units.
2. Change only the named variable; an open switch breaks the whole loop.
3. Open the test switch, keep the other parts unchanged, and predict what happens to every output. Choose all outputs stop.

**Another way to picture it:** A fair comparison is a pair of circuits with exactly one deliberate difference. Trace the loop and check the reference settings before testing.

### Glass and contacts

Challenge (stage 4). Skill: Build the blueprint. ID: `as-lamp-switch`.

**TOMY says:** The workshop has two labelled physical parts. Prepare the matching blueprint tiles to repair the signal board.

**Player instruction:** Match both component symbols to their physical parts.

- **First blueprint tile:** Long and short parallel lines / Circle with a cross / Circle with M / Bell outline with two terminals / Two contacts with a movable arm / Straight unbroken line
- **Second blueprint tile:** Long and short parallel lines / Circle with a cross / Circle with M / Bell outline with two terminals / Two contacts with a movable arm / Straight unbroken line

**Starting setup:** First blueprint tile: Long and short parallel lines; Second blueprint tile: Straight unbroken line

**A correct setup:** First blueprint tile: Circle with a cross; Second blueprint tile: Two contacts with a movable arm

**When it works:** Both blueprint tiles match the real parts. The diagram can be read without colour or decoration.

**Hints, one at a time:**

1. The picture and the blueprint represent the same component.
2. Match the shape of the symbol, not the colour of the part.
3. Lamp: circle with a cross. Switch: two contacts with a movable arm.

**Another way to picture it:** A symbol is a shared drawing convention, not a photograph. Inspect each component name and the shape of its tile.

### Lift the beacon

Challenge (stage 4). Skill: Compare signal strength. ID: `as-cells`.

**TOMY says:** Leave the reference circuit untouched. Test one change on the second series circuit so the comparison is fair.

**Player instruction:** Change only the cell count to Two cells, and predict the test output.

- **Cell count:** One cell / Two cells / Three cells
- **Voltage per cell:** 1.5 V each / 3 V each
- **Number of identical outputs:** One output / Two identical outputs / Three identical outputs
- **Switch position:** Closed · complete / Open · break
- **Predict test result:** Stronger output / Weaker output / Same output / All outputs stop

**Starting setup:** Cell count: One cell; Voltage per cell: 1.5 V each; Number of identical outputs: One output; Switch position: Closed · complete; Predict test result: Same output

**A correct setup:** Cell count: Two cells; Voltage per cell: 1.5 V each; Number of identical outputs: One output; Switch position: Closed · complete; Predict test result: Stronger output

**When it works:** Evidence recorded. One changed variable lets us compare the outputs fairly.

**Hints, one at a time:**

1. Read the reference settings. Both paths use identical virtual output units.
2. Change only the named variable; an open switch breaks the whole loop.
3. Change only the cell count to Two cells, and predict the test output. Choose stronger output.

**Another way to picture it:** A fair comparison is a pair of circuits with exactly one deliberate difference. Trace the loop and check the reference settings before testing.

### Alarm comparison

Problem-solving mission (stage 5). Skill: Compare signal strength. ID: `as-voltage`.

**TOMY says:** Leave the reference circuit untouched. Test one change on the second series circuit so the comparison is fair.

**Player instruction:** Change only the voltage per cell to 1.5 V each, and predict the test output.

- **Cell count:** One cell / Two cells / Three cells
- **Voltage per cell:** 1.5 V each / 3 V each
- **Number of identical outputs:** One output / Two identical outputs / Three identical outputs
- **Switch position:** Closed · complete / Open · break
- **Predict test result:** Stronger output / Weaker output / Same output / All outputs stop

**Starting setup:** Cell count: One cell; Voltage per cell: 3 V each; Number of identical outputs: One output; Switch position: Closed · complete; Predict test result: Same output

**A correct setup:** Cell count: One cell; Voltage per cell: 1.5 V each; Number of identical outputs: One output; Switch position: Closed · complete; Predict test result: Weaker output

**When it works:** Evidence recorded. One changed variable lets us compare the outputs fairly.

**Hints, one at a time:**

1. Read the reference settings. Both paths use identical virtual output units.
2. Change only the named variable; an open switch breaks the whole loop.
3. Change only the voltage per cell to 1.5 V each, and predict the test output. Choose weaker output.

**Another way to picture it:** A fair comparison is a pair of circuits with exactly one deliberate difference. Trace the loop and check the reference settings before testing.

### Motion and sound tiles

Problem-solving mission (stage 5). Skill: Build the blueprint. ID: `as-motor-buzzer`.

**TOMY says:** The workshop has two labelled physical parts. Prepare the matching blueprint tiles to repair the signal board.

**Player instruction:** Match both component symbols to their physical parts.

- **First blueprint tile:** Long and short parallel lines / Circle with a cross / Circle with M / Bell outline with two terminals / Two contacts with a movable arm / Straight unbroken line
- **Second blueprint tile:** Long and short parallel lines / Circle with a cross / Circle with M / Bell outline with two terminals / Two contacts with a movable arm / Straight unbroken line

**Starting setup:** First blueprint tile: Long and short parallel lines; Second blueprint tile: Straight unbroken line

**A correct setup:** First blueprint tile: Circle with M; Second blueprint tile: Bell outline with two terminals

**When it works:** Both blueprint tiles match the real parts. The diagram can be read without colour or decoration.

**Hints, one at a time:**

1. The picture and the blueprint represent the same component.
2. Match the shape of the symbol, not the colour of the part.
3. Motor: circle with m. Buzzer: bell outline with two terminals.

**Another way to picture it:** A symbol is a shared drawing convention, not a photograph. Inspect each component name and the shape of its tile.

### Twin rotor trial

Advanced mission (stage 6). Skill: Compare signal strength. ID: `as-loads`.

**TOMY says:** Leave the reference circuit untouched. Test one change on the second series circuit so the comparison is fair.

**Player instruction:** Change only the number of identical outputs to Two identical outputs, and predict the test output.

- **Cell count:** One cell / Two cells / Three cells
- **Voltage per cell:** 1.5 V each / 3 V each
- **Number of identical outputs:** One output / Two identical outputs / Three identical outputs
- **Switch position:** Closed · complete / Open · break
- **Predict test result:** Stronger output / Weaker output / Same output / All outputs stop

**Starting setup:** Cell count: Two cells; Voltage per cell: 1.5 V each; Number of identical outputs: One output; Switch position: Closed · complete; Predict test result: Same output

**A correct setup:** Cell count: Two cells; Voltage per cell: 1.5 V each; Number of identical outputs: Two identical outputs; Switch position: Closed · complete; Predict test result: Weaker output

**When it works:** Evidence recorded. One changed variable lets us compare the outputs fairly.

**Hints, one at a time:**

1. Read the reference settings. Both paths use identical virtual output units.
2. Change only the named variable; an open switch breaks the whole loop.
3. Change only the number of identical outputs to Two identical outputs, and predict the test output. Choose weaker output.

**Another way to picture it:** A fair comparison is a pair of circuits with exactly one deliberate difference. Trace the loop and check the reference settings before testing.

### Equal signals

Final challenge (stage 7). Skill: Compare signal strength. ID: `as-match`.

**TOMY says:** Two signal boards must give the same model output per component. The new board is allowed to use a different supply and load count.

**Player instruction:** Build a different closed series circuit with equal model output per identical component. Predict the relation before testing.

- **Cell count:** One cell / Two cells / Three cells
- **Voltage per cell:** 1.5 V each / 3 V each
- **Number of identical outputs:** One output / Two identical outputs / Three identical outputs
- **Switch position:** Closed · complete / Open · break
- **Predict test result:** Stronger output / Weaker output / Same output / All outputs stop

**Starting setup:** Cell count: One cell; Voltage per cell: 1.5 V each; Number of identical outputs: Three identical outputs; Switch position: Open · break; Predict test result: Stronger output

**A correct setup:** Cell count: Two cells; Voltage per cell: 1.5 V each; Number of identical outputs: Two identical outputs; Switch position: Closed · complete; Predict test result: Same output

**When it works:** The new configuration has equal model output per identical component. More than one design can work.

**Hints, one at a time:**

1. Keep the circuit complete. The output depends on the supply and identical load count.
2. A stronger supply can be shared by more identical outputs. Try two cells and two outputs.
3. Two 1.5 V cells with two identical outputs match one 1.5 V cell with one output in this ideal model. Predict the same output.

**Another way to picture it:** Match the share of the model supply per identical load, not simply the total number of cells. Compare the result without claiming exact real-world brightness or speed.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Blueprint exchange

Challenge (stage 4). Skill: Build the blueprint. ID: `as-symbol-review`.

**TOMY says:** The workshop has two labelled physical parts. Prepare the matching blueprint tiles to repair the signal board.

**Player instruction:** Match both component symbols to their physical parts.

- **First blueprint tile:** Long and short parallel lines / Circle with a cross / Circle with M / Bell outline with two terminals / Two contacts with a movable arm / Straight unbroken line
- **Second blueprint tile:** Long and short parallel lines / Circle with a cross / Circle with M / Bell outline with two terminals / Two contacts with a movable arm / Straight unbroken line

**Starting setup:** First blueprint tile: Long and short parallel lines; Second blueprint tile: Straight unbroken line

**A correct setup:** First blueprint tile: Bell outline with two terminals; Second blueprint tile: Long and short parallel lines

**When it works:** Both blueprint tiles match the real parts. The diagram can be read without colour or decoration.

**Hints, one at a time:**

1. The picture and the blueprint represent the same component.
2. Match the shape of the symbol, not the colour of the part.
3. Buzzer: bell outline with two terminals. Cell: long and short parallel lines.

**Another way to picture it:** A symbol is a shared drawing convention, not a photograph. Inspect each component name and the shape of its tile.

### Keep the comparison fair

Challenge (stage 4). Skill: Compare signal strength. ID: `as-review`.

**TOMY says:** Leave the reference circuit untouched. Test one change on the second series circuit so the comparison is fair.

**Player instruction:** Change only the number of identical outputs to One output, and predict the test output.

- **Cell count:** One cell / Two cells / Three cells
- **Voltage per cell:** 1.5 V each / 3 V each
- **Number of identical outputs:** One output / Two identical outputs / Three identical outputs
- **Switch position:** Closed · complete / Open · break
- **Predict test result:** Stronger output / Weaker output / Same output / All outputs stop

**Starting setup:** Cell count: One cell; Voltage per cell: 3 V each; Number of identical outputs: Two identical outputs; Switch position: Closed · complete; Predict test result: Same output

**A correct setup:** Cell count: Two cells; Voltage per cell: 1.5 V each; Number of identical outputs: One output; Switch position: Closed · complete; Predict test result: Stronger output

**When it works:** Evidence recorded. One changed variable lets us compare the outputs fairly.

**Hints, one at a time:**

1. Read the reference settings. Both paths use identical virtual output units.
2. Change only the named variable; an open switch breaks the whole loop.
3. Change only the number of identical outputs to One output, and predict the test output. Choose stronger output.

**Another way to picture it:** A fair comparison is a pair of circuits with exactly one deliberate difference. Trace the loop and check the reference settings before testing.

## Bonus mission

Unlocked when every skill is secure.

### Wind machine trial

Bonus mission (stage 8). Skill: Compare signal strength. ID: `as-bonus`.

**TOMY says:** Leave the reference circuit untouched. Test one change on the second series circuit so the comparison is fair.

**Player instruction:** Change only the voltage per cell to 3 V each, and predict the test output.

- **Cell count:** One cell / Two cells / Three cells
- **Voltage per cell:** 1.5 V each / 3 V each
- **Number of identical outputs:** One output / Two identical outputs / Three identical outputs
- **Switch position:** Closed · complete / Open · break
- **Predict test result:** Stronger output / Weaker output / Same output / All outputs stop

**Starting setup:** Cell count: One cell; Voltage per cell: 1.5 V each; Number of identical outputs: Two identical outputs; Switch position: Closed · complete; Predict test result: Same output

**A correct setup:** Cell count: One cell; Voltage per cell: 3 V each; Number of identical outputs: Two identical outputs; Switch position: Closed · complete; Predict test result: Stronger output

**When it works:** Evidence recorded. One changed variable lets us compare the outputs fairly.

**Hints, one at a time:**

1. Read the reference settings. Both paths use identical virtual output units.
2. Change only the named variable; an open switch breaks the whole loop.
3. Change only the voltage per cell to 3 V each, and predict the test output. Choose stronger output.

**Another way to picture it:** A fair comparison is a pair of circuits with exactly one deliberate difference. Trace the loop and check the reference settings before testing.

## Compare endings

**Try another equal signal** · Build another different working arrangement with equal output per identical load.

How can a greater supply and more identical series components produce the same model output per component?

## Design your own

This experiment and the ending comparison keep the original result and award no XP.

### Independent signal workshop

Unscored design challenge. Skill: Compare signal strength. ID: `as-design`.

**TOMY says:** Two signal boards must give the same model output per component. The new board is allowed to use a different supply and load count.

**Player instruction:** Build a different closed series circuit with equal model output per identical component. Predict the relation before testing.

- **Cell count:** One cell / Two cells / Three cells
- **Voltage per cell:** 1.5 V each / 3 V each
- **Number of identical outputs:** One output / Two identical outputs / Three identical outputs
- **Switch position:** Closed · complete / Open · break
- **Predict test result:** Stronger output / Weaker output / Same output / All outputs stop

**Starting setup:** Cell count: One cell; Voltage per cell: 1.5 V each; Number of identical outputs: Three identical outputs; Switch position: Open · break; Predict test result: Stronger output

**A correct setup:** Cell count: Two cells; Voltage per cell: 1.5 V each; Number of identical outputs: Two identical outputs; Switch position: Closed · complete; Predict test result: Same output

**When it works:** The new configuration has equal model output per identical component. More than one design can work.

**Hints, one at a time:**

1. Keep the circuit complete. The output depends on the supply and identical load count.
2. A stronger supply can be shared by more identical outputs. Try two cells and two outputs.
3. Two 1.5 V cells with two identical outputs match one 1.5 V cell with one output in this ideal model. Predict the same output.

**Another way to picture it:** Match the share of the model supply per identical load, not simply the total number of cells. Compare the result without claiming exact real-world brightness or speed.

## Feedback for each misconception

- `tileA`: The first tile does not match its physical component. Compare its symbol shape and the part name.
- `tileB`: The second tile does not match its physical component. Recheck its symbol shape and the part name.
- `changed`: The test settings do not isolate the requested variable. Match the reference on all other controls and make the requested change.
- `open`: An open switch breaks this single series loop. Close the switch for a working equal-output comparison.
- `identical`: This is the reference configuration itself. Make a different working board with the same model output per component.
- `unequal`: The output per identical load is not the same. Compare supply and number of identical loads together.
- `prediction`: The circuit settings fit the task, but the predicted change does not match this model. Read the comparison observation and try a different prediction.

## Rewards and recap

- **Signal Keeper:** finish the mission.
- **Switchback Engineer:** solve a level after a test that did not work.
- **Circuit Investigator:** make every skill secure.
- One signal stamp is collected for each level.

- Circuit symbols are standard drawings of components and connecting wires.
- A series circuit has one complete path. Opening a switch stops every output.
- In our ideal model, increasing the supply with other parts unchanged strengthens the output; adding identical series loads at fixed supply weakens each output. Real components have ratings and different responses.
