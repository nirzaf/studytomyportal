# The Garden of Discovery

Generated from `../../packages/game-engine/garden-of-discovery.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Calm garden exploration and building
- **Setting:** A community garden that is getting ready to open for visitors. Its field notebook has empty pages.
- **Player role:** Garden scientist
- **Guide:** Pip, a little seed-shaped robot, who works with Sam the gardener
- **Mission:** Find out how plants live, grow seeds and open the garden.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Hello, garden scientist! I’m Pip.
>
> Some plants are tiny and some are enormous. Let’s look closely and try things out.
>
> Then we can make a garden guide and open the garden!

## Educational mapping

| Skill              | Learning objective                                                    | Mechanic                                                            | Evidence                                                             |
| ------------------ | --------------------------------------------------------------------- | ------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Plant parts        | Name roots, stem, leaves and trunk, and say what each part does.      | Build a plant, test its roots in the wind and measure a tree trunk. | Puts each part in the right place and says its job.                  |
| Leaves and flowers | Follow a leaf key, count and compare petals, and read a flower chart. | Answer the key’s questions, count petals and draw a missing bar.    | Follows the clues to the right leaf and counts carefully.            |
| Growing plants     | Explain what seeds and plants need to grow, and plan a fair test.     | Plant seeds, help a wilting plant and set up two seed dishes.       | Gives a plant water and light, and changes only one thing in a test. |

## Scene

Pictures are original drawings of a garden. Plants, leaves and flowers are drawn with clear features to look at, and every task can be done with buttons.

## Levels

### Plant Clinic

Tutorial (stage 2). Skill: Plant parts. ID: `gd-parts`.

**Pip says:** Sam has a plant in pieces. Every part has a job. Let’s build it.

**Player instruction:** Put the roots in the right place, and choose the jobs of the leaves and the stem.

- **Roots go:** Under the soil / On top of the soil / Among the leaves
- **Leaves:** Catch light to make food / Drink from the soil / Hold the plant up
- **The stem:** Holds the plant up / Is the plant’s food / Grows under the soil

**Starting setup:** Roots go: On top of the soil; Leaves: Drink from the soil; The stem: Is the plant’s food

**A correct setup:** Roots go: Under the soil; Leaves: Catch light to make food; The stem: Holds the plant up

**When it works:** Your plant stands up! The roots are in the soil, the stem holds it up and the leaves catch light to make food.

**Hints, one at a time:**

1. This plant’s roots grow down into the soil.
2. Leaves catch the light. The stem holds the plant up.
3. Roots under the soil. Leaves catch light to make food. The stem holds the plant up.

**Another way to picture it:** Think of a tree. What do you see under the ground, in the middle and at the top?

### Leaf Detectives

Guided exploration (stage 3). Skill: Leaves and flowers. ID: `gd-key`.

**Pip says:** Here is leaf A. It is yellow and green with smooth edges. Let’s follow the clues, not guess the name.

**Player instruction:** Answer the two questions in the key, then choose the leaf’s name.

- **Are the edges prickly?:** Yes / No
- **Second question:** Yes / No
- **The leaf is:** Holly / Nettle / Croton / Olive

**Starting setup:** Are the edges prickly?: Yes; Second question: No; The leaf is: Nettle

**A correct setup:** Are the edges prickly?: No; Second question: Yes; The leaf is: Croton

**When it works:** You followed the clues! Smooth edges, yellow and green: it is a croton.

**Hints, one at a time:**

1. Feel the edges with your eyes: are they smooth or prickly?
2. The edges are smooth, so take the No path. Then look at the colours.
3. No, then Yes. It is a croton.

**Another way to picture it:** Answer one question at a time, and point to the path you take.

### Roots at Work

Challenge (stage 4). Skill: Plant parts. ID: `gd-roots`.

**Pip says:** A windy day! Our plant stays steady, and it is drinking from the wet soil.

**Player instruction:** Choose two different jobs that roots do.

- **First job:** Hold the plant in the ground / Take in water / Catch light / Make flowers
- **Second job:** Hold the plant in the ground / Take in water / Catch light / Make flowers

**Starting setup:** First job: Make flowers; Second job: Make flowers

**A correct setup:** First job: Hold the plant in the ground; Second job: Take in water

**When it works:** Yes! Roots keep the plant steady and take in water.

**Hints, one at a time:**

1. Why does the plant not blow away?
2. Where does the water go into the plant?
3. Roots hold the plant in the ground and take in water.

**Another way to picture it:** Pull gently on a weed. Why is it hard to pull out?

### Petal Meadow

Challenge (stage 4). Skill: Leaves and flowers. ID: `gd-petals`.

**Pip says:** The cherry tree is in flower. Let’s count the petals on one flower.

**Player instruction:** Count the petals, then choose the flower that looks most like it.

- **Petals:** 1 to 10 in steps of 1
- **Most like it:** White daisy, many petals / Daffodil, 6 parts / Yellow flower, 5 petals

**Starting setup:** Petals: 3; Most like it: White daisy, many petals

**A correct setup:** Petals: 5; Most like it: Yellow flower, 5 petals

**When it works:** Five petals! The yellow flower also has five round petals, so it is the most similar.

**Hints, one at a time:**

1. Touch each petal once as you count.
2. Look at the number and shape of the petals, not only the colour.
3. It has 5 petals. The yellow flower with 5 petals is most like it.

**Another way to picture it:** Count on your fingers: one finger for each petal.

### Seed Nursery

Challenge (stage 4). Skill: Growing plants. ID: `gd-seeds`.

**Pip says:** We cut open an apple. Inside are small brown seeds. A seed can grow into a new plant.

**Player instruction:** Choose the seed, what a seed needs to start growing, and which part grows first.

- **The seed is:** The small brown part / The juicy part / The red skin
- **To start growing it needs:** Water and warmth / Nothing at all / Only darkness
- **Grows first:** A root / A flower / A fruit

**Starting setup:** The seed is: The juicy part; To start growing it needs: Nothing at all; Grows first: A flower

**A correct setup:** The seed is: The small brown part; To start growing it needs: Water and warmth; Grows first: A root

**When it works:** Your seed is growing! With water and warmth, the root grows first, then the shoot and leaves.

**Hints, one at a time:**

1. The seeds are the small brown parts in the middle.
2. Seeds in a dry packet do not start growing.
3. The seed needs water and warmth, and the root grows first.

**Another way to picture it:** What happens to dry beans after they soak in water?

### Tree Trail

Problem-solving mission (stage 5). Skill: Plant parts. ID: `gd-tree`.

**Pip says:** A log has fallen on the trail. Let’s find out how wide the trunk was.

**Player instruction:** Choose a tool, then read how many centimetres wide the trunk is.

- **Tool:** Tape measure / Scales / Thermometer
- **Width of the trunk:** 20 to 36 cm in steps of 1

**Starting setup:** Tool: Scales; Width of the trunk: 20 cm

**A correct setup:** Tool: Tape measure; Width of the trunk: 28 cm

**When it works:** The trunk is 28 cm wide. A tree’s trunk grows wider as it gets older.

**Hints, one at a time:**

1. Use a tool that measures length.
2. Start at 0 on one side and read the number at the other side.
3. Use the tape measure. It reads 28 cm.

**Another way to picture it:** Put your finger on 0 and slide it across the log to the end.

### Garden Survey

Advanced mission (stage 6). Skill: Leaves and flowers. ID: `gd-survey`.

**Pip says:** We counted flowers: 2 blue, 9 orange, 5 white and 4 red. We also counted 6 pink flowers, but the pink bar is missing.

**Player instruction:** Draw the pink bar, then find how many flowers there are altogether.

- **Pink bar:** 0 to 10 in steps of 1
- **Flowers altogether:** 20 to 30 in steps of 1

**Starting setup:** Pink bar: 0; Flowers altogether: 20

**A correct setup:** Pink bar: 6; Flowers altogether: 26

**When it works:** The chart is finished. 2 + 9 + 6 + 5 + 4 = 26 flowers.

**Hints, one at a time:**

1. The pink bar should go up to 6.
2. Add all the colours: 2, 9, 6, 5 and 4.
3. Pink is 6. Altogether there are 26 flowers.

**Another way to picture it:** Count the bars in order, adding as you go: 2, 11, 17, 22, 26.

### Seed Detectives

Final challenge (stage 7). Skill: Growing plants. ID: `gd-fair`.

**Pip says:** Do seeds need water to start growing? We have two dishes of seeds. Let’s make it a fair test.

**Player instruction:** Choose what to change, what to keep the same, and what to look for.

- **Change:** Only the water / The water and the seeds / Nothing
- **Keep:** The same seeds and dishes / Different seeds and dishes
- **Look for:** Seeds that sprout / The colour of the dish / A smell

**Starting setup:** Change: The water and the seeds; Keep: Different seeds and dishes; Look for: The colour of the dish

**A correct setup:** Change: Only the water; Keep: The same seeds and dishes; Look for: Seeds that sprout

**When it works:** A fair test! Only the water is different, so we will know if water helps seeds grow.

**Hints, one at a time:**

1. Our question is about water.
2. Everything else must be the same in both dishes.
3. Change only the water. Use the same seeds and dishes. Count the seeds that sprout.

**Another way to picture it:** If two things are different, how can we tell which one helped?

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Rose Clinic

Challenge (stage 4). Skill: Plant parts. ID: `gd-parts-review`.

**Pip says:** Sam has a rose in pieces now. It has prickles on its stem.

**Player instruction:** Put the roots in the right place, and choose the jobs of the leaves and the stem.

- **Roots go:** Under the soil / On top of the soil / Among the leaves
- **Leaves:** Catch light to make food / Drink from the soil / Hold the plant up
- **The stem:** Holds the plant up / Is the plant’s food / Grows under the soil

**Starting setup:** Roots go: Among the leaves; Leaves: Hold the plant up; The stem: Grows under the soil

**A correct setup:** Roots go: Under the soil; Leaves: Catch light to make food; The stem: Holds the plant up

**When it works:** The rose stands tall. Its prickles help to stop animals eating it.

**Hints, one at a time:**

1. This rose has its roots in the soil.
2. Leaves are where the plant catches light.
3. Roots under the soil. Leaves catch light. The stem holds it up.

**Another way to picture it:** Start at the bottom: what goes in the soil?

### The Pink Leaf Key

Challenge (stage 4). Skill: Leaves and flowers. ID: `gd-leaves-review`.

**Pip says:** A new key! This leaf has no pink on it, and it has big holes.

**Player instruction:** Answer the two questions in the key, then choose the leaf’s name.

- **Are some parts pink?:** Yes / No
- **Second question:** Yes / No
- **The leaf is:** Coleus / Caladium / Monstera / Banana

**Starting setup:** Are some parts pink?: Yes; Second question: No; The leaf is: Banana

**A correct setup:** Are some parts pink?: No; Second question: Yes; The leaf is: Monstera

**When it works:** No pink and holes in the leaf: it is a monstera.

**Hints, one at a time:**

1. Is there any pink? No.
2. Now look for holes in the leaf.
3. No, then Yes. It is a monstera.

**Another way to picture it:** Follow the arrows one question at a time.

### Healthy Greenhouse

Challenge (stage 4). Skill: Growing plants. ID: `gd-growing-review`.

**Pip says:** This plant is drooping. Its soil is dry. Another plant is leaning towards the window.

**Player instruction:** Choose what the drooping plant needs and which way the other shoot grows.

- **The drooping plant needs:** Water / More light / More air
- **The shoot grows:** Towards the light / Away from the light / Straight down

**Starting setup:** The drooping plant needs: More light; The shoot grows: Away from the light

**A correct setup:** The drooping plant needs: Water; The shoot grows: Towards the light

**When it works:** Watered! Plants need water, air and light. The shoot grows towards the light.

**Hints, one at a time:**

1. Feel the soil. Is it wet or dry?
2. Look for the light that reaches the shoot.
3. It needs water. The shoot grows towards the window.

**Another way to picture it:** What do you do when a plant’s soil is dry?

## Bonus mission

Unlocked when every skill is secure.

### Farm-to-Table Market

Bonus mission (stage 8). Skill: Growing plants. ID: `gd-bonus`.

**Pip says:** Farmers grow plants for food. Let’s take the crops to market.

**Player instruction:** Choose what is made from wheat and from olives, and which part of a carrot we eat.

- **Wheat makes:** Flour / Oil / Juice
- **Olives make:** Oil / Flour / Juice
- **We eat a carrot’s:** Root / Leaf / Flower

**Starting setup:** Wheat makes: Oil; Olives make: Flour; We eat a carrot’s: Leaf

**A correct setup:** Wheat makes: Flour; Olives make: Oil; We eat a carrot’s: Root

**When it works:** Market open! Wheat gives flour, olives give oil, and a carrot is a root.

**Hints, one at a time:**

1. Bread is made from flour.
2. Olives are squeezed to make oil.
3. Wheat makes flour, olives make oil, and we eat the carrot’s root.

**Another way to picture it:** Think of the food on your table. Where did it grow?

## Feedback for each misconception

- `roots-place`: This plant takes in water through its roots in the soil.
- `leaf-job`: Leaves catch light so the plant can make its food.
- `stem-job`: The stem holds the plant up, like a strong pole.
- `first-clue`: Look at the leaf again for the first question.
- `second-clue`: Good first answer. Now look again for the second question.
- `guess-name`: Follow your answers along the key to find the name. Do not guess.
- `same-job`: Choose two different jobs.
- `not-root-job`: Roots do not do that job. Why does the plant stay steady, and how does it drink?
- `count-again`: Count each petal once. Touch them one by one.
- `colour-only`: Compare the number and shape of the petals, not just the colour.
- `not-seed`: The seed is the small, hard part in the middle of the fruit.
- `seed-needs`: Seeds need water and warmth to start growing. Dry seeds wait.
- `first-part`: A root grows out of the seed first, to find water.
- `wrong-tool`: That tool does not measure length. Use the tape measure.
- `misread`: Read the number at the other edge of the log, starting from 0.
- `bar-height`: The pink bar should be as tall as the number of pink flowers we counted.
- `total`: Add all five colours again, one at a time.
- `two-changed`: Change only one thing: the water. Keep everything else the same.
- `not-fair`: Use the same seeds and the same dishes, so the test is fair.
- `look-for`: Look for the seeds that start to grow, and count them.
- `wrong-need`: Look at the soil. It is dry, so the plant needs water.
- `light-way`: The shoot grows towards the light from the window.
- `food-source`: Think again about which food comes from each crop.
- `carrot-part`: The orange part of a carrot grows under the ground. It is a root.

## Rewards and recap

- **Garden Opener:** finish the mission.
- **Patient Gardener:** solve a level after a test that did not work.
- **Garden Scientist:** make every skill secure.
- One seed is collected for each level.

- Roots hold a plant in the ground and take in water. The stem holds it up. Leaves catch light.
- A key helps us name a leaf by looking at clues like edges and colour.
- These seeds need water, air and a suitable temperature to sprout. Green plants also need light to make food.
