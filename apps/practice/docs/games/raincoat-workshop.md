# The Raincoat Workshop

Generated from `../../packages/game-engine/raincoat-workshop.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Materials workshop simulation
- **Setting:** A cosy workshop with a rain-shower tester and shelves of swatches.
- **Player role:** Materials maker
- **Guide:** Waddles, a duck who loves puddles but hates soggy feathers
- **Mission:** Make Waddles a coat that really keeps the rain out.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Quack! I’m Waddles. I love splashing in puddles, but soggy feathers make me shiver.
>
> My workshop makes coats, umbrellas and shelters. Every job needs the right material.
>
> Choose materials by their properties, test them fairly, and fix your designs when the tests teach you something.

## Educational mapping

| Skill                              | Learning objective                                                                                              | Mechanic                                                                        | Evidence                                                                 |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Choose a material for a job        | Match a material to a purpose using its properties, such as waterproof, absorbent, transparent, strong or warm. | Pick a material and the property the job needs, then measure the piece to size. | Chooses a material whose property fits the job and a size that works.    |
| Test materials fairly              | Plan a fair test of materials, changing only the material and keeping the water, size or load the same.         | Set up tray B to match tray A in everything except the material.                | Only the material changes between the two trays.                         |
| Improve a design from test results | Use test evidence to redesign an object, balancing trade-offs such as waterproof but not warm.                  | Combine two materials so each does the job it is good at, then size the design. | The redesign fixes the problem the test showed without making a new one. |

## Scene

The workshop has a rain-shower tester over Waddles, shelves of labelled swatches, and two test trays. The chosen material colours the coat, roof or cover, and drips show through absorbent materials only after testing.

## Levels

### A coat for Waddles

Tutorial (stage 2). Skill: Choose a material for a job. ID: `rw-tutorial`.

**Waddles says:** Rain is coming! My body is 30 centimetres long. Make me a coat that keeps the rain out.

**Player instruction:** Choose the coat material and the property it needs. Make the coat just long enough to cover 30 centimetres.

- **Material:** Thin plastic / Thick cotton / Paper / Wool
- **Property it needs:** Waterproof — water cannot soak through / Absorbent — soaks water up / Warm — traps air to keep heat in / Transparent — light can pass through
- **Coat length:** 20 to 50 cm in steps of 10

**Starting setup:** Material: Thick cotton; Property it needs: Absorbent — soaks water up; Coat length: 20 cm

**A correct setup:** Material: Thin plastic; Property it needs: Waterproof — water cannot soak through; Coat length: 30 cm

**When it works:** Splendid! The rain runs off my plastic coat and my feathers stay dry.

**Hints, one at a time:**

1. Rain must not soak through the coat.
2. Thick cloth can still soak water up like a towel.
3. Thin plastic is waterproof. A 30 centimetre coat just covers me.

**Another way to picture it:** Think of a duck’s own feathers. Water rolls off them instead of soaking in.

### Drip test day

Guided exploration (stage 3). Skill: Test materials fairly. ID: `rw-guided`.

**Waddles says:** Tray A holds thin plastic. I dripped 10 millilitres of water on a square 10 centimetres across. Now test cotton cloth fairly.

**Player instruction:** Set up tray B with cotton cloth, so only the material is different from tray A.

- **Tray B material:** Cotton cloth / Thin plastic / Wool / Paper
- **Water dripped on:** 0 to 30 ml in steps of 5
- **Square size across:** 5 to 20 cm in steps of 5

**Starting setup:** Tray B material: Thin plastic; Water dripped on: 30 ml; Square size across: 20 cm

**A correct setup:** Tray B material: Cotton cloth; Water dripped on: 10 ml; Square size across: 10 cm

**When it works:** A fair test! Same water, same size — only the material changed, so we can trust the result.

**Hints, one at a time:**

1. A fair test changes only one thing.
2. Tray A had 10 millilitres of water on a 10 centimetre square.
3. Copy tray A exactly, then swap plastic for cotton cloth.

**Another way to picture it:** If two ducks race, they start at the same line. Otherwise the race tells you nothing.

### Fix the soggy coat

Challenge (stage 4). Skill: Improve a design from test results. ID: `rw-fix-coat`.

**Waddles says:** The test showed cotton soaks rain up, and my plastic coat is dry but chilly. Redesign my coat so it is waterproof outside and warm inside. I am still 30 centimetres long!

**Player instruction:** Choose an outer material, a warm lining, and just enough length to cover 30 centimetres.

- **Outer material:** Thin plastic / Cotton cloth / Paper / Glass
- **Lining:** Wool / Paper / Thin plastic / No lining
- **Coat length:** 20 to 50 cm in steps of 10

**Starting setup:** Outer material: Cotton cloth; Lining: No lining; Coat length: 50 cm

**A correct setup:** Outer material: Thin plastic; Lining: Wool; Coat length: 30 cm

**When it works:** Dry AND warm! Each material does the job it is good at. That is clever designing.

**Hints, one at a time:**

1. The outside meets the rain first. What must it stop?
2. The lining touches my feathers. Which material traps warm air?
3. Plastic outside, wool inside, 30 centimetres long.

**Another way to picture it:** Think of a house: the roof keeps rain out, and the blankets inside keep you warm.

### Plank strength test

Challenge (stage 4). Skill: Test materials fairly. ID: `rw-plank-test`.

**Waddles says:** Tray A holds a wood plank 40 centimetres long with 2 kilograms of weights on it. Now test a paper plank fairly to see which is stronger.

**Player instruction:** Set up tray B with paper, so only the material is different from tray A.

- **Tray B material:** Paper / Wood / Cotton cloth / Sponge
- **Weights on plank:** 0 to 5 kg in steps of 1
- **Plank length:** 20 to 60 cm in steps of 10

**Starting setup:** Tray B material: Wood; Weights on plank: 5 kg; Plank length: 60 cm

**A correct setup:** Tray B material: Paper; Weights on plank: 2 kg; Plank length: 40 cm

**When it works:** Fair test! Under the same load, this paper strip bent more than the wooden strip.

**Hints, one at a time:**

1. What is the one thing we are testing?
2. Tray A had 2 kilograms on a 40 centimetre plank.
3. Same weights, same length — just swap wood for paper.

**Another way to picture it:** To compare two bridges, the same duck must waddle over both.

### A window for the workshop

Challenge (stage 4). Skill: Choose a material for a job. ID: `rw-window`.

**Waddles says:** My workshop is gloomy. The window frame is 40 centimetres across. Choose a material that lets the light in and keeps the rain out.

**Player instruction:** Choose the window material and the property it needs. Make the pane exactly fit the 40 centimetre frame.

- **Material:** Glass / Wood / Wool / Metal
- **Property it needs:** Transparent — light can pass through / Absorbent — soaks water up / Strong — holds a heavy load / Warm — traps air to keep heat in
- **Pane width:** 20 to 60 cm in steps of 10

**Starting setup:** Material: Wood; Property it needs: Strong — holds a heavy load; Pane width: 20 cm

**A correct setup:** Material: Glass; Property it needs: Transparent — light can pass through; Pane width: 40 cm

**When it works:** Light floods in and the rain stays out. What a bright workshop!

**Hints, one at a time:**

1. We need to see through a window.
2. Wood and wool block the light.
3. Glass is transparent. The pane must be 40 centimetres across.

**Another way to picture it:** Hold a material up to the light in your mind. Can you see through it?

### Bridge over the stream

Problem-solving mission (stage 5). Skill: Choose a material for a job. ID: `rw-bridge`.

**Waddles says:** The stream is 80 centimetres wide. A plank must be 90 centimetres long to rest safely on both banks, and I must be able to lift it into place.

**Player instruction:** Choose the plank material and the property it needs. Use the shortest plank that reaches safely.

- **Material:** Wood / Metal / Paper / Wool
- **Property it needs:** Strong — holds a heavy load / Waterproof — water cannot soak through / Warm — traps air to keep heat in / Bendy — folds without breaking
- **Plank length:** 60 to 110 cm in steps of 10

**Starting setup:** Material: Paper; Property it needs: Waterproof — water cannot soak through; Plank length: 60 cm

**A correct setup:** Material: Wood; Property it needs: Strong — holds a heavy load; Plank length: 90 cm

**When it works:** Waddle, waddle, across! The wooden plank is strong, light enough to lift, and long enough.

**Hints, one at a time:**

1. A bridge must hold Waddles without bending or snapping.
2. Metal is strong, but far too heavy for a duck to lift.
3. Wood is strong and lighter. The plank must be 90 centimetres long.

**Another way to picture it:** Think of the plank test. Which material bent, and which held the weights?

### Build the duckling shelter

Advanced mission (stage 6). Skill: Improve a design from test results. ID: `rw-shelter-build`.

**Waddles says:** Our plastic roof kept rain out but flopped down. It needs strong supports. Each roof panel is 20 centimetres wide and the shelter is 60 centimetres wide.

**Player instruction:** Choose the roof material, strong supports, and the number of 20 centimetre panels that cover 60 centimetres.

- **Roof material:** Thin plastic / Cotton cloth / Paper / Wool
- **Supports:** Wood / Wool / Paper / Cotton cloth
- **Roof panels:** 1 to 5 in steps of 1

**Starting setup:** Roof material: Cotton cloth; Supports: Wool; Roof panels: 5

**A correct setup:** Roof material: Thin plastic; Supports: Wood; Roof panels: 3

**When it works:** A dry roof on strong wooden supports, and exactly enough panels. The ducklings love it!

**Hints, one at a time:**

1. The roof still has to stop the rain.
2. Supports must hold the roof up without bending.
3. Count in twenties: 20, 40, 60. That is 3 panels.

**Another way to picture it:** Think of a tent: the cover stops rain, the poles hold it up.

### Umbrella showdown

Final challenge (stage 7). Skill: Test materials fairly. ID: `rw-final`.

**Waddles says:** For the show, test thick cotton against the thin plastic in tray A. Tray A had 20 millilitres of water on a 10 centimetre square. Then choose the winner for an umbrella.

**Player instruction:** Set up tray B fairly with thick cotton, then choose which material should cover the umbrella.

- **Tray B material:** Thick cotton / Thin plastic / Wool / Paper
- **Water dripped on:** 0 to 40 ml in steps of 5
- **Umbrella winner:** Thick cotton / Thin plastic / Wool / Paper

**Starting setup:** Tray B material: Thin plastic; Water dripped on: 40 ml; Umbrella winner: Thick cotton

**A correct setup:** Tray B material: Thick cotton; Water dripped on: 20 ml; Umbrella winner: Thin plastic

**When it works:** A fair test and a wise winner! Thin plastic keeps the rain off, however thick the cotton is.

**Hints, one at a time:**

1. Tray B must match tray A except for the material.
2. Use 20 millilitres of water, just like tray A.
3. Thick cotton soaks water up. Thin plastic lets it run off.

**Another way to picture it:** Remember the drip test. What happened when water met cotton?

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Towel for bath time

Challenge (stage 4). Skill: Choose a material for a job. ID: `rw-purpose-review`.

**Waddles says:** After my bath I need a towel 50 centimetres long to dry my feathers. This time, soaking water up is exactly what we want!

**Player instruction:** Choose the towel material and the property it needs. Make it just long enough at 50 centimetres.

- **Material:** Cotton cloth / Thin plastic / Glass / Wood
- **Property it needs:** Absorbent — soaks water up / Waterproof — water cannot soak through / Transparent — light can pass through / Strong — holds a heavy load
- **Towel length:** 30 to 70 cm in steps of 10

**Starting setup:** Material: Thin plastic; Property it needs: Waterproof — water cannot soak through; Towel length: 70 cm

**A correct setup:** Material: Cotton cloth; Property it needs: Absorbent — soaks water up; Towel length: 50 cm

**When it works:** Warm, dry feathers! Absorbent is perfect — for a towel.

**Hints, one at a time:**

1. A towel has the opposite job to a raincoat.
2. Waterproof plastic would just push the water around.
3. Cotton cloth is absorbent, and 50 centimetres is just right.

**Another way to picture it:** Think about what happens to a spill when you mop it up.

### Fair test for wool

Challenge (stage 4). Skill: Test materials fairly. ID: `rw-test-review`.

**Waddles says:** Tray A holds thin plastic with 10 millilitres of water on a 10 centimetre square. Test wool fairly this time.

**Player instruction:** Set up tray B with wool, so only the material is different from tray A.

- **Tray B material:** Wool / Thin plastic / Paper / Cotton cloth
- **Water dripped on:** 0 to 30 ml in steps of 5
- **Square size across:** 5 to 20 cm in steps of 5

**Starting setup:** Tray B material: Paper; Water dripped on: 0 ml; Square size across: 5 cm

**A correct setup:** Tray B material: Wool; Water dripped on: 10 ml; Square size across: 10 cm

**When it works:** Only the material changed, so the test is fair. Well done!

**Hints, one at a time:**

1. Change only the material.
2. Tray A had 10 millilitres on a 10 centimetre square.
3. Copy tray A, then swap plastic for wool.

**Another way to picture it:** Same water, same size, different material. That is the rule.

### Umbrella repair

Challenge (stage 4). Skill: Improve a design from test results. ID: `rw-improve-review`.

**Waddles says:** My umbrella cover soaked through and its handle snapped. The new cover must stop rain, the handle must be strong, and the umbrella is 50 centimetres across.

**Player instruction:** Choose a cover material, a strong handle material, and the size that matches 50 centimetres.

- **Cover material:** Thin plastic / Cotton cloth / Paper / Sponge
- **Handle:** Wood / Paper / Wool / Cotton cloth
- **Umbrella width:** 30 to 70 cm in steps of 10

**Starting setup:** Cover material: Sponge; Handle: Paper; Umbrella width: 30 cm

**A correct setup:** Cover material: Thin plastic; Handle: Wood; Umbrella width: 50 cm

**When it works:** My umbrella is fixed! Waterproof on top, strong in the middle.

**Hints, one at a time:**

1. The cover meets the rain, like a roof.
2. The handle must not snap in your wing.
3. Plastic cover, wooden handle, 50 centimetres across.

**Another way to picture it:** Each part of an umbrella has a different job to do.

## Bonus mission

Unlocked when every skill is secure.

### Jumper for chilly days

Bonus mission (stage 8). Skill: Choose a material for a job. ID: `rw-bonus`.

**Waddles says:** For frosty mornings I need a jumper 30 centimetres long. No rain today — I just need to trap warm air next to my feathers.

**Player instruction:** Choose the jumper material and the property it needs. Make it just long enough at 30 centimetres.

- **Material:** Wool / Thin plastic / Glass / Paper
- **Property it needs:** Warm — traps air to keep heat in / Waterproof — water cannot soak through / Transparent — light can pass through / Absorbent — soaks water up
- **Jumper length:** 20 to 50 cm in steps of 10

**Starting setup:** Material: Thin plastic; Property it needs: Waterproof — water cannot soak through; Jumper length: 50 cm

**A correct setup:** Material: Wool; Property it needs: Warm — traps air to keep heat in; Jumper length: 30 cm

**When it works:** Cosy! Wool traps warm air, so I stay toasty on frosty mornings.

**Hints, one at a time:**

1. Today the job is warmth, not stopping rain.
2. Plastic is waterproof but does not trap much warm air.
3. Wool is warm, and 30 centimetres just covers me.

**Another way to picture it:** Think of the lining you chose for my rainy-day coat.

## Feedback for each misconception

- `thick-soaks`: Thick cotton still soaks water up, just like a thick towel. Thick does not mean waterproof.
- `soaks-in`: That material is absorbent, so rain would soak through it. This job needs a waterproof material.
- `too-stiff`: Glass keeps rain out, but it is hard and cannot bend. A coat must bend around Waddles, so choose a waterproof material that bends.
- `blocks-light`: That material blocks the light, so the workshop would stay gloomy. A window needs a transparent material.
- `will-not-soak`: That material cannot soak water up, so it cannot dry anything. A towel needs to be absorbent.
- `not-warm`: That will not trap warm air, so Waddles will shiver. Wool is the warm material here.
- `not-strong`: That is too weak and would bend or snap. This part needs a strong material like wood.
- `too-heavy`: That is strong, but far too heavy for Waddles to lift and fit. A lighter strong material would be better.
- `wrong-property`: The material is right, but that is not the property that makes it good for this job. Think about what the job needs.
- `too-small`: That is too small — it leaves a gap. Measure again and choose enough to cover or fit.
- `too-big`: That is more than needed. Extra material makes it heavy, floppy or hard to fit. Choose just enough.
- `same-material`: Both trays hold the same material, so there is nothing to compare. Tray B must hold the material we are testing.
- `wrong-material`: That is not the material we planned to test. Put the planned material in tray B.
- `unfair-amount`: The amount is different from tray A, so the test is not fair. Keep it the same and change only the material.
- `unfair-size`: The size is different from tray A, so the test is not fair. Keep it the same and change only the material.
- `wrong-winner`: Look at the test again. The winner for an umbrella is the material water cannot soak through.

## Rewards and recap

- **Workshop Wonder:** finish the mission.
- **Dry-feather Star:** solve a level after a test that did not work.
- **Materials Expert:** make every skill secure.
- One golden swatch is collected for each level.

- Choose a material by its properties: waterproof for rain, absorbent for towels, transparent for windows, strong for supports, warm for jumpers.
- Thick does not mean waterproof. Thick cotton soaks water up like a towel.
- A fair test changes only one thing. Good designs use test results and let each material do its best job.
