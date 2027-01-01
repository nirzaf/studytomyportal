# Mixture Mission: The Coastal Science Lab

Generated from `../../packages/game-engine/mixture-mission.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Laboratory adventure and property puzzles
- **Setting:** A seaside science lab where the supply shelves have tipped over and mixed everything up.
- **Player role:** Junior laboratory investigator
- **Guide:** Ari, a friendly lab technician, helped by Pip, a robot that records evidence
- **Mission:** Separate the spilled mixtures by their properties, test the evidence and restore the lab.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Hello, I’m Ari. The supply shelves tipped over and the jars spilled into each other.
>
> Beads, flour, seeds, sand, iron filings and salt are all mixed up.
>
> We can separate every mixture, but only by using what is different about each material. Ready?

## Educational mapping

| Skill                  | Learning objective                                                                       | Mechanic                                                                     | Evidence                                                                       |
| ---------------------- | ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Separate by properties | Use magnetism and particle size to separate solids, and choose a method for a mixture.   | Choose a tool and an object or sieve, run it, and plan a full rescue.        | Picks the tool that matches a property, and explains why it works.             |
| Filter and evaporate   | Filter an undissolved solid from a liquid, and recover a dissolved solid by evaporation. | Choose the apparatus, then say what is left behind and where the water goes. | Keeps sand and salt apart from water, and knows dissolved salt is still there. |
| Fair tests and graphs  | Plan a fair test of dissolving, display results and draw a careful conclusion.           | Choose what to change and measure, read the results and choose a graph.      | Changes one factor, measures time, and uses only the measured values.          |

## Scene

Each station shows the apparatus and the materials, drawn as original art. After a test, the scene shows what moved, what stayed and where the water went. Results use only the workbook and textbook values, and every water-filter scene says DO NOT DRINK.

## Levels

### Magnet Rescue

Tutorial (stage 2). Skill: Separate by properties. ID: `mm-magnet`.

**Ari says:** This dish has 15 g of sand and 3 g of iron filings mixed together. We need the iron, but not the sand.

**Player instruction:** Choose a tool that pulls out the iron, then choose the object on the rack that a magnet will also attract.

- **Tool for the tray:** Pass a magnet over it / Shake it through a sieve / Pour it through filter paper
- **A magnet will also attract the:** Steel paperclip / Copper wire / Wooden dowel / Plastic block

**Starting setup:** Tool for the tray: Shake it through a sieve; A magnet will also attract the: Copper wire

**A correct setup:** Tool for the tray: Pass a magnet over it; A magnet will also attract the: Steel paperclip

**When it works:** The iron moved to the magnet and the sand stayed still. The steel paperclip is attracted too, but the copper wire is not.

**Hints, one at a time:**

1. Look at which pieces could move towards something without touching it.
2. Iron is magnetic. Not every metal is.
3. Use the magnet, then pick the steel paperclip.

**Another way to picture it:** Picture a fridge magnet. Which things in your kitchen would it stick to?

### The Sieve Gate

Guided exploration (stage 3). Skill: Separate by properties. ID: `mm-sieve`.

**Ari says:** Flour and seeds have mixed in a bowl. The holes in a sieve matter more than how hard you shake.

**Player instruction:** Choose a hole size, say what stays in the sieve, and say why.

- **Sieve holes:** 2 mm / 6 mm / 0.5 mm
- **What stays in the sieve?:** The seeds / The flour / Both / Nothing
- **Why does it work?:** Their sizes are different / Their colours are different / One is heavier

**Starting setup:** Sieve holes: 6 mm; What stays in the sieve?: Both; Why does it work?: Their colours are different

**A correct setup:** Sieve holes: 2 mm; What stays in the sieve?: The seeds; Why does it work?: Their sizes are different

**When it works:** Right. The flour fits through the holes, and the larger seeds stay in the sieve.

**Hints, one at a time:**

1. Compare one seed with one hole.
2. Grains smaller than the holes fall through; larger ones stay.
3. Use the 2 mm holes. The 4 mm seeds stay and the flour falls through, because of size.

**Another way to picture it:** Think of a colander. Spaghetti stays in it, but the water runs out.

### The Cloudy Beaker

Challenge (stage 4). Skill: Filter and evaporate. ID: `mm-filter`.

**Ari says:** Beaker A has 12 g of sand stirred into 100 ml of water. The sand has not dissolved: you can still see it.

**Player instruction:** Choose the apparatus, say what is left behind, and say where the water goes.

- **Apparatus:** Funnel with filter paper / Funnel with no paper / Kitchen sieve / Warm evaporating dish
- **Left behind in the paper or dish:** The sand / Nothing
- **Where does the water go?:** Into the flask below / Into the air as vapour / It stays in the dish

**Starting setup:** Apparatus: Funnel with no paper; Left behind in the paper or dish: Nothing; Where does the water go?: Into the air as vapour

**A correct setup:** Apparatus: Funnel with filter paper; Left behind in the paper or dish: The sand; Where does the water go?: Into the flask below

**When it works:** The sand could not pass through the paper’s tiny holes. It is the residue, and the water in the flask is the filtrate.

**Hints, one at a time:**

1. The sand grains are solid pieces you can see.
2. Filter paper has holes far too small for sand, but water gets through.
3. Use the funnel with filter paper. The sand stays on the paper and the water drips into the flask.

**Another way to picture it:** Think of a coffee filter. The grounds stay in the paper and the drink runs through.

### Pasta in the Flour

Challenge (stage 4). Skill: Separate by properties. ID: `mm-sieve-2`.

**Ari says:** Now dried pasta has fallen into the flour. This shelf has different sieves.

**Player instruction:** Choose a hole size that separates the pasta from the flour, say what stays, and say why.

- **Sieve holes:** 2 mm / 6 mm / 12 mm
- **What stays in the sieve?:** The dried pasta / The flour / Both / Nothing
- **Why does it work?:** Their sizes are different / Their colours are different / One is heavier

**Starting setup:** Sieve holes: 12 mm; What stays in the sieve?: The flour; Why does it work?: One is heavier

**A correct setup:** Sieve holes: 6 mm; What stays in the sieve?: The dried pasta; Why does it work?: Their sizes are different

**When it works:** Separated! Any holes between the flour size and the pasta size will do the job.

**Hints, one at a time:**

1. The pasta pieces are about 9 mm across.
2. The holes must be smaller than the pasta but bigger than the flour.
3. The 2 mm or 6 mm holes both work. The pasta stays, because of its size.

**Another way to picture it:** Line up a pasta piece, a hole and a flour grain from smallest to biggest.

### The Vanishing Salt

Challenge (stage 4). Skill: Filter and evaporate. ID: `mm-salt`.

**Ari says:** Beaker B has 8 g of salt stirred into 100 ml of water. The salt has dissolved, so the water looks clear.

**Player instruction:** Choose the apparatus that gets the salt back, say what is left behind, and say where the water goes.

- **Apparatus:** Funnel with filter paper / Funnel with no paper / Kitchen sieve / Warm evaporating dish
- **Left behind in the paper or dish:** The salt / Nothing
- **Where does the water go?:** Into the flask below / Into the air as vapour / It stays in the dish

**Starting setup:** Apparatus: Funnel with filter paper; Left behind in the paper or dish: Nothing; Where does the water go?: Into the flask below

**A correct setup:** Apparatus: Warm evaporating dish; Left behind in the paper or dish: The salt; Where does the water go?: Into the air as vapour

**When it works:** The water evaporated into the air, and 8 g of salt crystals were left in the dish. The salt never disappeared.

**Hints, one at a time:**

1. A clear solution can still have something dissolved in it.
2. Dissolved salt passes through filter paper with the water.
3. Warm it in the evaporating dish. The water goes into the air and the salt is left.

**Another way to picture it:** Think of a puddle of sea water drying in the sun. What is left on the ground?

### Plan the Fair Test

Problem-solving mission (stage 5). Skill: Fair tests and graphs. ID: `mm-fair`.

**Ari says:** The team asks: does sugar dissolve faster in warmer water? A scientist changes one factor at a time.

**Player instruction:** Choose what to change, what to measure and what to keep the same.

- **Change:** Only the water temperature / The temperature and the amount of water / Only the stirring
- **Measure:** Time until no sugar can be seen / Mass of the beaker / Colour of the water
- **Everything else:** Same sugar, amount of water and beaker / Whatever is to hand

**Starting setup:** Change: Only the stirring; Measure: Mass of the beaker; Everything else: Whatever is to hand

**A correct setup:** Change: Only the water temperature; Measure: Time until no sugar can be seen; Everything else: Same sugar, amount of water and beaker

**When it works:** Yes. Temperature is what you change, and the dissolving time is what you measure. Everything else stays the same.

**Hints, one at a time:**

1. The question is about temperature.
2. If you change two things, you cannot tell which one made the difference.
3. Change only the water temperature, measure the time to dissolve, and keep everything else the same.

**Another way to picture it:** A race is only fair when the runners start in the same place. What should match for each beaker?

### Time the Dissolving

Advanced mission (stage 6). Skill: Fair tests and graphs. ID: `mm-graph`.

**Ari says:** Here are the workbook results: 20 °C took 130 s, 30 °C took 110 s, and 50 °C took 50 s. One point is missing from the graph: at 40 °C it took 94 s.

**Player instruction:** Plot the 40 °C point, choose the conclusion, and choose how to make the results more reliable.

- **Time at 40 °C:** 40 to 140 s in steps of 2
- **Conclusion:** Warmer water: shorter dissolving time / Warmer water: longer dissolving time / At 45 °C it would take exactly 72 s
- **More reliable results:** Repeat each trial / One run is enough

**Starting setup:** Time at 40 °C: 60 s; Conclusion: Warmer water: longer dissolving time; More reliable results: One run is enough

**A correct setup:** Time at 40 °C: 94 s; Conclusion: Warmer water: shorter dissolving time; More reliable results: Repeat each trial

**When it works:** Accurate graph! In these measurements, warmer water was linked to shorter dissolving times. Repeats would make us more confident.

**Hints, one at a time:**

1. Find 40 °C along the bottom, then read the time from the table.
2. Look at what happens to the time as the water gets warmer.
3. Plot 94 s. Hotter water dissolved the sugar faster, and repeating the trials makes the result more reliable.

**Another way to picture it:** Put your finger on 40 °C, then move it up until you reach 94 seconds.

### The Three-Substance Rescue

Final challenge (stage 7). Skill: Separate by properties. ID: `mm-final`.

**Ari says:** The final jar holds 3 g of iron filings, 15 g of sand and 8 g of salt, all mixed and dry.

**Player instruction:** Plan four steps that get the iron, the sand and the dry salt back into separate boxes.

- **Step 1:** Use a magnet / Shake through a sieve / Add water and stir / Filter through paper / Warm in an evaporating dish
- **Step 2:** Use a magnet / Shake through a sieve / Add water and stir / Filter through paper / Warm in an evaporating dish
- **Step 3:** Use a magnet / Shake through a sieve / Add water and stir / Filter through paper / Warm in an evaporating dish
- **Step 4:** Use a magnet / Shake through a sieve / Add water and stir / Filter through paper / Warm in an evaporating dish

**Starting setup:** Step 1: Shake through a sieve; Step 2: Warm in an evaporating dish; Step 3: Add water and stir; Step 4: Filter through paper

**A correct setup:** Step 1: Use a magnet; Step 2: Add water and stir; Step 3: Filter through paper; Step 4: Warm in an evaporating dish

**When it works:** All three samples are back: 3 g of iron, 15 g of sand and 8 g of salt. You separated them because you understood their properties.

**Hints, one at a time:**

1. Which material behaves differently near a magnet?
2. Which one dissolves in water, and which one does not?
3. Magnet first. Then add water, filter, and evaporate.

**Another way to picture it:** Take out one material at a time. After each step, ask what is still in the jar.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Another Magnetic Rack

Challenge (stage 4). Skill: Separate by properties. ID: `mm-properties-review`.

**Ari says:** A different rack has arrived with another tray of iron filings and sand.

**Player instruction:** Choose the tool for the iron, then the object that a magnet attracts.

- **Tool for the tray:** Pass a magnet over it / Shake it through a sieve / Pour it through filter paper
- **A magnet will also attract the:** Aluminium foil / Iron nail / Wooden dowel / Copper wire

**Starting setup:** Tool for the tray: Pour it through filter paper; A magnet will also attract the: Aluminium foil

**A correct setup:** Tool for the tray: Pass a magnet over it; A magnet will also attract the: Iron nail

**When it works:** The magnet lifted the iron filings and would attract the iron nail, but not the aluminium foil.

**Hints, one at a time:**

1. Only some metals are magnetic.
2. Iron and steel are attracted to magnets. Aluminium is not.
3. Use the magnet, then pick the iron nail.

**Another way to picture it:** Sort the objects into metals and not metals first. Then test only the metals.

### Chalky Water

Challenge (stage 4). Skill: Filter and evaporate. ID: `mm-liquids-review`.

**Ari says:** Someone crushed chalk into a beaker of water. The water is milky, and bits of chalk float around.

**Player instruction:** Choose the apparatus, say what is left behind, and say where the water goes.

- **Apparatus:** Funnel with filter paper / Funnel with no paper / Kitchen sieve / Warm evaporating dish
- **Left behind in the paper or dish:** The chalk / Nothing
- **Where does the water go?:** Into the flask below / Into the air as vapour / It stays in the dish

**Starting setup:** Apparatus: Warm evaporating dish; Left behind in the paper or dish: Nothing; Where does the water go?: Into the air as vapour

**A correct setup:** Apparatus: Funnel with filter paper; Left behind in the paper or dish: The chalk; Where does the water go?: Into the flask below

**When it works:** The chalk is the residue on the paper, and the clear water is the filtrate.

**Hints, one at a time:**

1. Chalk does not dissolve in water.
2. You want to keep the water as well as the chalk.
3. Use the funnel with filter paper: chalk stays on the paper and water drips into the flask.

**Another way to picture it:** Does chalk act more like sand or more like salt in water?

### Which Sugar Wins?

Challenge (stage 4). Skill: Fair tests and graphs. ID: `mm-investigate-review`.

**Ari says:** A different investigation timed three kinds of sugar: powder 18 s, crystals 50 s and grains 32 s.

**Player instruction:** Choose a graph for these results, the sugar that dissolved fastest, and how to make the results more reliable.

- **Graph:** Bar chart / Line graph
- **Dissolved fastest:** Powder / Crystals / Grains
- **More reliable results:** Repeat each trial / One run is enough

**Starting setup:** Graph: Line graph; Dissolved fastest: Crystals; More reliable results: One run is enough

**A correct setup:** Graph: Bar chart; Dissolved fastest: Powder; More reliable results: Repeat each trial

**When it works:** A bar chart suits separate categories. Powder dissolved fastest in these measurements.

**Hints, one at a time:**

1. The types of sugar are names, not numbers on a scale.
2. The fastest sugar took the fewest seconds.
3. Use a bar chart. Powder was fastest. Repeat the trials.

**Another way to picture it:** A line joins numbers that can go in between. Is there a sugar halfway between powder and grains?

## Bonus mission

Unlocked when every skill is secure.

### Clear Is Not Safe

Bonus mission (stage 8). Skill: Filter and evaporate. ID: `mm-bonus`.

**Ari says:** The science club wants a model bottle filter to take visible dirt out of muddy water. DO NOT DRINK the water from any model filter.

**Player instruction:** Choose the four layers from the outlet upwards, then decide whether the clearer water is safe to drink.

- **Layer 1, at the outlet:** Cotton wool / Fine sand / Coarse sand / Gravel
- **Layer 2:** Cotton wool / Fine sand / Coarse sand / Gravel
- **Layer 3:** Cotton wool / Fine sand / Coarse sand / Gravel
- **Layer 4, at the top:** Cotton wool / Fine sand / Coarse sand / Gravel
- **Is the clearer water safe to drink?:** No, do not drink it / Yes, it looks clean

**Starting setup:** Layer 1, at the outlet: Gravel; Layer 2: Coarse sand; Layer 3: Fine sand; Layer 4, at the top: Cotton wool; Is the clearer water safe to drink?: Yes, it looks clean

**A correct setup:** Layer 1, at the outlet: Cotton wool; Layer 2: Fine sand; Layer 3: Coarse sand; Layer 4, at the top: Gravel; Is the clearer water safe to drink?: No, do not drink it

**When it works:** The layers caught particles of different sizes. The water looks clearer, but we have not proved it is safe to drink.

**Hints, one at a time:**

1. The outlet at the bottom needs something to catch the very smallest bits.
2. Big stones go at the top to catch the leaves and lumps first.
3. Cotton wool, fine sand, coarse sand, gravel. And no: never drink it.

**Another way to picture it:** Imagine the dirty water arriving at the top. What should it meet first, and what should it meet last?

## Feedback for each misconception

- `all-metals`: That metal was not pulled towards the magnet. Not all metals are magnetic: compare it with the steel or iron object.
- `not-metal`: That object is not made of a magnetic metal, so a magnet will not pull it. Which object is made of iron or steel?
- `similar-sizes`: These grains are too similar in size for the sieve to separate them. What different property could help?
- `needs-liquid`: A filter or an evaporating dish needs a liquid mixture. Look at what is in the dish first.
- `holes-too-big`: Everything fell through. The holes are too large to hold back the bigger pieces.
- `sieve-predict`: Check your prediction. Pieces bigger than the holes stay in the sieve; smaller ones fall through.
- `not-size`: A sieve does not notice colour or weight. It works because of the size of the pieces compared with its holes.
- `no-paper`: There is nothing in the funnel to trap the solid bits. Fit filter paper first.
- `sieve-fine`: The solid bits are smaller than the sieve’s holes, so they slipped through with the water.
- `water-lost`: The solid is left, but all the water went into the air. Filtering would keep the water as well.
- `residue`: Look at the filter paper. The undissolved grains were too big for its tiny holes, so they stayed there.
- `filtrate`: The water passed through the paper into the flask below. Nothing was heated, so it did not evaporate.
- `filter-dissolved`: No salt was caught. The salt is dissolved, so it went through the filter with the water.
- `sieve-dissolved`: A sieve separates undissolved grains of different sizes. Here the salt is dissolved.
- `vanished`: The salt has not vanished. It is spread through the water in pieces too small to see, and it is left behind when the water evaporates.
- `evaporation-collects`: In an evaporating dish the water turns into vapour and goes into the air. Only the salt stays in the dish.
- `wrong-factor`: That does not answer our question. The question is about water temperature, so that is what should change.
- `two-changed`: Two things changed, so we cannot tell which one made the difference. Keep everything except the temperature the same.
- `wrong-measure`: To find out how fast the sugar dissolves, measure the time until no sugar can be seen.
- `misplot`: That point does not match the table. Find 40 °C, then read the time that was measured.
- `reversed-trend`: Look again at the results. As the water got warmer, the time got shorter, not longer.
- `invented-value`: There is no measured result at 45 °C. An estimate is not a measured fact, so the conclusion must use the results we have.
- `one-run`: One run can be unlucky. Repeating the trials makes us more confident in the result.
- `line-for-categories`: Types of sugar are separate categories, so a bar chart suits them. A line graph is for numbers like temperature.
- `slowest-fastest`: The fastest sugar took the fewest seconds. Which bar is the shortest?
- `together`: Two materials ended up in the same box. What property could you use to separate them?
- `still-wet`: The salt is still dissolved in the water. How could you take the water away and leave the salt?
- `no-effect`: One of your steps did nothing to this mixture. Swap it for a step that matches what is in the jar.
- `no-cotton`: With nothing at the outlet, the finest bits run straight out. Put cotton wool at the bottom.
- `big-at-bottom`: The large stones should be at the top, where they catch leaves and lumps before the sand.
- `sand-order`: Put the fine sand below the coarse sand, so the smallest bits are caught last.
- `safe-to-drink`: Looking clear does not prove water is safe. Tiny germs and dissolved substances may still be in it. DO NOT DRINK it.

## Rewards and recap

- **Lab Restorer:** finish the mission.
- **Careful Scientist:** solve a level after a test that did not work.
- **Mixture Expert:** make every skill secure.
- One evidence note is collected for each level.

- A magnet separates a magnetic material, such as iron, from things that are not magnetic.
- A sieve separates grains of different sizes: pieces bigger than the holes stay behind.
- Filter paper traps undissolved solids, like sand. Dissolved salt goes through with the water.
- Evaporation leaves a dissolved solid behind, while the water goes into the air.
- A fair test changes one factor and measures one outcome. Repeats make results more reliable.
