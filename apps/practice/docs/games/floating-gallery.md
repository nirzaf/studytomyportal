# The Floating Gallery

Generated from `../../packages/game-engine/floating-gallery.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Density exhibition puzzle
- **Setting:** A serene sculpture gallery with glass liquid tanks: visitors on the balcony see pieces floating at the surface, and visitors in a glass tunnel see pieces resting on the tank floor.
- **Player role:** Exhibition engineer
- **Guide:** Tali, the curator, who has the sculpture plans and a set of incomplete delivery labels
- **Mission:** Label every sculpture, compare the materials fairly and place the viewing lights where each piece will actually finish, for all eight installations.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> A light sweeps across the balcony while a sculpture settles quietly on the tank floor.
>
> The catalogue says this one is small. Why didn’t it stay upstairs?
>
> Inspect a cubic metre, compare two materials and predict where to put the lights.

## Educational mapping

| Skill                          | Learning objective                                                                 | Mechanic                                                                                              | Evidence                                                                        |
| ------------------------------ | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Calculate mass per unit volume | Divide a uniform model into cubic metres and distribute its mass across them.      | Set the number of one-cubic-metre pieces and turn the density dial, leaving the carrying frame out.   | The partition count matches the volume and every unit carries its proper share. |
| Make a fair comparison         | Cut the largest possible matching samples from two blocks and predict the balance. | Choose a sample volume from each stock, then predict which pan goes down, or whether they level.      | Equal maximal samples and the correct prediction, including a possible tie.     |
| Apply relative density         | Position lights and adjust a model’s mass for two tank trials.                     | Label densities, aim a light at the surface or the floor, and set one mass that works in two liquids. | Every light meets its model at the required destination.                        |

## Scene

A serene sculpture gallery with arched niches, polished stone and glass liquid tanks lit by brass spotlights. The cutting room slices a model into one-cubic-metre pieces, the balance bridge hangs two pans under one beam, and the viewing tanks hold each sculpture on the crane until it is released to the surface, the floor or a suspended middle. Caustic light ripples across the tank floors and bubbles rise past the glass.

## Levels

### The three glass rooms

Tutorial (stage 2). Skill: Calculate mass per unit volume. ID: `floating-gallery-l1`.

**Tali says:** This label gives the mass of the whole block. Our catalogue needs the mass in one cube.

**Player instruction:** Make one-cubic-metre pieces. Give each its equal share of the mass.

- **Equal pieces:** 1 to 6 in steps of 1
- **Density:** 400 to 1600 kg/m³ in steps of 50

**Starting setup:** Equal pieces: 1; Density: 700 kg/m³

**A correct setup:** Equal pieces: 3; Density: 700 kg/m³

**When it works:** Each cubic metre carries seven hundred kilograms.

**Hints, one at a time:**

1. Follow the dotted seams.
2. Make three equal pieces.
3. Set three and seven hundred.

**Another way to picture it:** Twenty-one 100 kg markers are shared between the three outlines.

### Two samples on a bridge

Guided exploration (stage 3). Skill: Make a fair comparison. ID: `floating-gallery-l2`.

**Tali says:** A arrived in the bigger crate. Let’s compare the same amount of space.

**Player instruction:** Cut the largest equal volumes both stocks can supply. Predict which pan goes down.

- **Sample from A:** 1 to 6 m³ in steps of 1
- **Sample from B:** 1 to 6 m³ in steps of 1
- **Balance prediction:** A heavier / B heavier / Level

**Starting setup:** Sample from A: 4 m³; Sample from B: 2 m³; Balance prediction: A heavier

**A correct setup:** Sample from A: 2 m³; Sample from B: 2 m³; Balance prediction: B heavier

**When it works:** The smaller stock gave the heavier sample.

**Hints, one at a time:**

1. Find the shorter stock.
2. B can give two cubic metres.
3. Take two from each and choose B heavier.

**Another way to picture it:** Each sample sits over the same two-cell template.

### The striped column

Challenge (stage 4). Skill: Calculate mass per unit volume. ID: `floating-gallery-l3`.

**Tali says:** The painter added eight stripes. Do they tell us the volume?

**Player instruction:** Ignore the paint. Set the number of cubic metres and the density.

- **Equal pieces:** 1 to 6 in steps of 1
- **Density:** 400 to 1600 kg/m³ in steps of 50

**Starting setup:** Equal pieces: 2; Density: 650 kg/m³

**A correct setup:** Equal pieces: 4; Density: 1300 kg/m³

**When it works:** Four cubic metres gave us the divisor.

**Hints, one at a time:**

1. Find the m³ symbol.
2. Divide 5,200 by four.
3. Use four and 1,300.

**Another way to picture it:** The stripes are grouped in pairs over four unit cubes.

### The heavier delivery

Challenge (stage 4). Skill: Make a fair comparison. ID: `floating-gallery-l4`.

**Tali says:** A was heavier on the delivery scale. Will it win this comparison?

**Player instruction:** Make the largest equal-volume cut and predict the balance.

- **Sample from A:** 1 to 6 m³ in steps of 1
- **Sample from B:** 1 to 6 m³ in steps of 1
- **Balance prediction:** A heavier / B heavier / Level

**Starting setup:** Sample from A: 3 m³; Sample from B: 3 m³; Balance prediction: A heavier

**A correct setup:** Sample from A: 3 m³; Sample from B: 3 m³; Balance prediction: B heavier

**When it works:** A had more material. B had more mass per cubic metre.

**Hints, one at a time:**

1. Use B as the size limit.
2. Halve A’s mass.
3. Compare 2,400 with 3,600. B goes down.

**Another way to picture it:** The uncut half of A is shaded and its mass markers masked.

### A whale and a pebble

Problem-solving mission (stage 5). Skill: Apply relative density. ID: `floating-gallery-l5`.

**Tali says:** Can the heavier sculpture be the one upstairs?

**Player instruction:** Label both densities. Aim one light at each sculpture’s finishing place.

- **Whale density:** 400 to 1600 kg/m³ in steps of 50
- **Pebble density:** 400 to 1600 kg/m³ in steps of 50
- **Whale light:** Surface / Floor
- **Pebble light:** Surface / Floor

**Starting setup:** Whale density: 1000 kg/m³; Pebble density: 1000 kg/m³; Whale light: Floor; Pebble light: Surface

**A correct setup:** Whale density: 800 kg/m³; Pebble density: 1200 kg/m³; Whale light: Surface; Pebble light: Floor

**When it works:** The whale has less mass per cubic metre than the water.

**Hints, one at a time:**

1. Divide each mass by its own volume.
2. Compare 800 and 1,200 with water.
3. Send the whale light upstairs and the pebble light downstairs.

**Another way to picture it:** Equal cubic metres of each model stand beside a water cube with mass labels.

### The travelling frame

Problem-solving mission (stage 5). Skill: Calculate mass per unit volume. ID: `floating-gallery-l6`.

**Tali says:** The trolley goes back to the workshop. We only exhibit the sculpture.

**Player instruction:** Remove the trolley’s contribution. Label the sculpture per cubic metre.

- **Equal pieces:** 1 to 6 in steps of 1
- **Density:** 400 to 1600 kg/m³ in steps of 50

**Starting setup:** Equal pieces: 5; Density: 1300 kg/m³

**A correct setup:** Equal pieces: 5; Density: 1200 kg/m³

**When it works:** Six thousand kilograms belonged to the sculpture.

**Hints, one at a time:**

1. Read the empty scale.
2. Subtract 500 first.
3. Share 6,000 across five cubes.

**Another way to picture it:** The 500 kg strip is lifted away from a stacked mass bar.

### The still balance

Advanced mission (stage 6). Skill: Make a fair comparison. ID: `floating-gallery-l7`.

**Tali says:** Could different deliveries balance exactly?

**Player instruction:** Cut the greatest matching volumes and set the beam prediction.

- **Sample from A:** 1 to 6 m³ in steps of 1
- **Sample from B:** 1 to 6 m³ in steps of 1
- **Balance prediction:** A heavier / B heavier / Level

**Starting setup:** Sample from A: 4 m³; Sample from B: 4 m³; Balance prediction: B heavier

**A correct setup:** Sample from A: 4 m³; Sample from B: 4 m³; Balance prediction: Level

**When it works:** Equal density gave equal mass at this volume.

**Hints, one at a time:**

1. Compare one cube from each.
2. Both give 900 kg.
3. Use four on each pan and choose Level.

**Another way to picture it:** Four equal mass blocks line up on each side.

### Two windows, one sculpture

Final challenge (stage 7). Skill: Apply relative density. ID: `floating-gallery-l8`.

**Tali says:** Let both audiences see this sculpture. Its setting must stay fixed between visits.

**Player instruction:** Adjust the total mass so the sculpture finishes at different windows. Place both lights.

- **Total mass:** 1600 to 6400 kg in steps of 100
- **Tank A light:** Surface / Floor
- **Tank B light:** Surface / Floor

**Starting setup:** Total mass: 4000 kg; Tank A light: Floor; Tank B light: Surface

**A correct setup:** Total mass: 4100 kg; Tank A light: Floor; Tank B light: Surface

**When it works:** The sculpture stayed the same. The surrounding liquid changed.

**Hints, one at a time:**

1. Compare four cubic metres of each liquid.
2. The two limits are 4,000 and 4,400 kg.
3. Try 4,200. Put A downstairs and B upstairs.

**Another way to picture it:** The interior settings are bracketed on a mass ruler, with open circles at the limits.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### The shell inspection

Challenge (stage 4). Skill: Calculate mass per unit volume. ID: `floating-gallery-r1`.

**Tali says:** This trolley is lighter.

**Player instruction:** Label a 3 m³ model. Loaded mass is 2,900 kg. Empty trolley is 200 kg.

- **Equal pieces:** 1 to 6 in steps of 1
- **Density:** 400 to 1600 kg/m³ in steps of 50

**Starting setup:** Equal pieces: 2; Density: 900 kg/m³

**A correct setup:** Equal pieces: 3; Density: 900 kg/m³

**When it works:** The shell is labelled.

**Hints, one at a time:**

1. Find the net mass.
2. Use 2,700.
3. Three cubes, 900 each.

**Another way to picture it:** A 200 kg trolley strip is lifted away, then the remaining mass is shared among three outlines.

### The arch inspection

Challenge (stage 4). Skill: Make a fair comparison. ID: `floating-gallery-r2`.

**Tali says:** A is shorter this time.

**Player instruction:** Compare A at 2 m³ and 2,800 kg with B at 5 m³ and 3,000 kg using the largest equal cuts.

- **Sample from A:** 1 to 6 m³ in steps of 1
- **Sample from B:** 1 to 6 m³ in steps of 1
- **Balance prediction:** A heavier / B heavier / Level

**Starting setup:** Sample from A: 2 m³; Sample from B: 2 m³; Balance prediction: B heavier

**A correct setup:** Sample from A: 2 m³; Sample from B: 2 m³; Balance prediction: A heavier

**When it works:** The shorter sample stock gave the heavier cut.

**Hints, one at a time:**

1. Match two cubes.
2. B contributes 1,200.
3. A goes down.

**Another way to picture it:** Two of B’s five equal sections slide onto the pan and three stay hatched in the store.

### The comet inspection

Challenge (stage 4). Skill: Apply relative density. ID: `floating-gallery-r3`.

**Tali says:** The tanks have swapped roles.

**Player instruction:** Reach different windows with 3 m³. A is 1,150 and B is 1,000 kg/m³.

- **Total mass:** 1600 to 6400 kg in steps of 100
- **Tank A light:** Surface / Floor
- **Tank B light:** Surface / Floor

**Starting setup:** Total mass: 3000 kg; Tank A light: Floor; Tank B light: Surface

**A correct setup:** Total mass: 3100 kg; Tank A light: Surface; Tank B light: Floor

**When it works:** The comet changed direction.

**Hints, one at a time:**

1. Multiply by three.
2. Stay between 3,000 and 3,450.
3. Try 3,200 with A upstairs.

**Another way to picture it:** The liquid limits sit at 3,000 and 3,450 on a ruler marked every 100 kg.

## Bonus mission

Unlocked when every skill is secure.

### The crown commission

Bonus mission (stage 8). Skill: Apply relative density. ID: `floating-gallery-bonus`.

**Tali says:** Keep both balcony lights busy.

**Player instruction:** Find the greatest available mass that floats in both liquids. Volume is 5 m³. A is 1,000 and B is 1,100 kg/m³.

- **Total mass:** 1600 to 6400 kg in steps of 100
- **Tank A light:** Surface / Floor
- **Tank B light:** Surface / Floor

**Starting setup:** Total mass: 5000 kg; Tank A light: Surface; Tank B light: Surface

**A correct setup:** Total mass: 4900 kg; Tank A light: Surface; Tank B light: Surface

**When it works:** Both balconies see the crown.

**Hints, one at a time:**

1. Check water first.
2. Stay below 5,000.
3. Choose 4,900 and both upper lights.

**Another way to picture it:** A separate strip for each tank carries an open circle at its suspension mass.

## Feedback for each misconception

- `divide-pieces`: Check the labelled volume. Each piece must be one cubic metre, so the number of pieces matches the volume.
- `divide-density`: Divide the net mass by the volume. That gives the mass in each cubic metre.
- `balance-stock`: That cut asks for more than the stock holds. Neither sample can be larger than its block.
- `balance-unequal`: The balance would compare two different volumes. Match the cut marks.
- `balance-small`: Those cuts match, but both stocks can give more. Use the largest equal volume both can supply.
- `balance-prediction`: Compare only the cut pieces. Work out the mass on each pan, then predict again.
- `light-place`: Compare the model with this tank: lighter than the same volume of liquid floats, heavier sinks.
- `twin-too-light`: That mass is below both limits, so the sculpture floats in both tanks. It must sit strictly between the two equal-volume liquid masses.
- `twin-too-heavy`: That mass has crossed a limit: the sculpture sinks where it must float. Compare it with each liquid density times the volume.
- `fg-l1-one`: One piece still contains all three cubic metres. We need to see a single cubic metre.
- `fg-l3-stripes`: That would share the mass across eight stripes. Read the volume plate.
- `fg-l6-trolley`: That includes a share of the trolley in every cube.
- `fg-r1-once`: Subtract the empty trolley only once, then share what is left between the cubes.
- `fg-l2-crate`: A arrived in the bigger crate, but only the cut pieces reach the pans. Compare those.
- `fg-l4-delivery`: Half of A stayed behind. How much mass reached the pan?
- `fg-l7-store`: Two cubic metres of B stayed in the store.
- `fg-r2-fifths`: Only two fifths of B reach the pan.
- `fg-l5-reversed`: Compare each density with 1,000. The crane’s total load cannot decide this.
- `fg-boundary`: The model stays suspended in one tank. Choose a mass strictly between the two equal-volume liquid masses.
- `fg-crown-light`: Try one heavier setting and watch the water tank.

## Rewards and recap

- **Gallery Engineer:** finish the mission.
- **Second Measurement:** solve a level after a test that did not work.
- **Density Designer:** make every skill secure.
- One gallery miniature is collected for each level.

- Find mass per cubic metre: divide the net mass by the volume.
- Compare equal volumes: with the same volume, the greater mass is the denser material.
- Compare the model with its liquid: lighter than the same volume of liquid floats, heavier sinks.
