# Digby’s Sunny Patch

Generated from `../../packages/game-engine/sunny-patch.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Gardening simulation
- **Setting:** A village garden seen from above and below the ground.
- **Player role:** Trainee gardener
- **Guide:** Digby, a cheerful mole who knows what happens underground
- **Mission:** Bring the garden back to health in time for the village show.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Good morning! I’m Digby. I see plants from underneath, so I know a secret or two.
>
> The village show is next week, and our garden is looking rather droopy.
>
> Help me grow healthy plants, follow the water and find out which part does which job.

## Educational mapping

| Skill                      | Learning objective                                                         | Mechanic                                                    | Evidence                                                           |
| -------------------------- | -------------------------------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------ |
| Give plants what they need | Explain how water, light, warmth and soil minerals support healthy growth. | Set water, light and warmth, then fast-forward a week.      | Sets healthy conditions and changes one thing at a time in a test. |
| Follow the water           | Trace water transport from soil through roots and stem to the leaves.      | Set the path for a drop of blue-dyed water.                 | The drop reaches the leaves by the real route.                     |
| Match plant parts to jobs  | Identify the functions of roots, stem, leaves and flowers.                 | Look at a plant in trouble, then find the part and its job. | Links what went wrong to the right part and the right job.         |

## Scene

The garden is cut away so roots can be seen under the ground. The plant grows, pales or wilts to match the growth model. Blue water shows the path that has been set.

## Levels

### A pot of cress

Tutorial (stage 2). Skill: Give plants what they need. ID: `sp-tutorial`.

**Digby says:** Let’s start small. This cress likes 20 to 40 millilitres of water a day.

**Player instruction:** Set the water, light and warmth so the cress grows tall and green.

- **Water each day:** 0 to 60 ml in steps of 10
- **Light:** Dark cupboard / Bright window
- **Warmth:** 5 °C / 22 °C / 45 °C

**Starting setup:** Water each day: 0 ml; Light: Dark cupboard; Warmth: 5 °C

**A correct setup:** Water each day: 30 ml; Light: Bright window; Warmth: 22 °C

**When it works:** Look at that! Enough water, light and warmth, and it’s tall and green.

**Hints, one at a time:**

1. Leaves need something from the window to make food.
2. Very cold and very hot places both slow plants down.
3. Read the label: 20 to 40 millilitres. Too much can harm roots as well.

**Another way to picture it:** Think of a warm spring day after some rain. That’s what the cress would like.

### The blue water trail

Guided exploration (stage 3). Skill: Follow the water. ID: `sp-guided`.

**Digby says:** I’ve put blue dye in the soil water. Which part will turn blue first?

**Player instruction:** Put the parts in the order the water reaches them.

- **First:** Roots / Stem / Leaves
- **Second:** Roots / Stem / Leaves
- **Third:** Roots / Stem / Leaves

**Starting setup:** First: Leaves; Second: Leaves; Third: Leaves

**A correct setup:** First: Roots; Second: Stem; Third: Leaves

**When it works:** Blue leaves! The water went from soil to roots, stem and leaves.

**Hints, one at a time:**

1. The water starts in the soil. Which part is down there with me?
2. Something has to carry the water up.
3. The leaves are the last stop on this trip.

**Another way to picture it:** Think of a drink with a straw. The stem is like the straw between the drink and your mouth.

### The thirsty tomato

Challenge (stage 4). Skill: Match plant parts to jobs. ID: `sp-job-1`.

**Digby says:** I’m sorry! I nibbled something underground, and now this tomato is droopy in wet soil.

**Player instruction:** Find the damaged part, and choose the job it can no longer do.

- **Part:** Roots / Stem / Leaves / Flower
- **Its job:** Takes in water and minerals / Holds the plant up and carries water / Makes food using light / Helps the plant to make seeds

**Starting setup:** Part: Flower; Its job: Helps the plant to make seeds

**A correct setup:** Part: Roots; Its job: Takes in water and minerals

**When it works:** That’s it. Without healthy roots, the plant can’t take in water and minerals.

**Hints, one at a time:**

1. The soil is wet, but the plant is thirsty.
2. Which part takes water in from the soil?
3. Choose the part under the ground and the job it does there.

**Another way to picture it:** Imagine a bath with the tap blocked. There is water in the pipe, but none gets in.

### Does warmth matter?

Challenge (stage 4). Skill: Give plants what they need. ID: `sp-fair-1`.

**Digby says:** I think warmth helps cress. My cousin isn’t sure. Let’s test it fairly.

**Player instruction:** Pot A is ready. Set pot B so the test is only about warmth.

- **Water each day:** 0 to 60 ml in steps of 20
- **Light:** Dark cupboard / Bright window
- **Warmth:** 5 °C / 22 °C / 45 °C

**Starting setup:** Water each day: 60 ml; Light: Dark cupboard; Warmth: 5 °C

**A correct setup:** Water each day: 20 ml; Light: Bright window; Warmth: 5 °C

**When it works:** A fair test! Only the warmth was different, so it must have caused the change.

**Hints, one at a time:**

1. Keep everything the same except the thing you are testing.
2. Pot A has 20 millilitres of water and a bright window.
3. Change only the warmth in pot B.

**Another way to picture it:** If two runners race, they start in the same place. Otherwise, how would you know who is faster?

### Back to the soil

Challenge (stage 4). Skill: Follow the water. ID: `sp-route-2`.

**Digby says:** There’s a drop of water in this leaf. Can you trace its journey backwards?

**Player instruction:** Start at the leaf where the drop is now, and work back to the part that took it in.

- **First:** Roots / Stem / Leaves
- **Second:** Roots / Stem / Leaves
- **Third:** Roots / Stem / Leaves

**Starting setup:** First: Roots; Second: Roots; Third: Leaves

**A correct setup:** First: Leaves; Second: Stem; Third: Roots

**When it works:** You can follow the path both ways: leaves, stem, roots, and back to the soil.

**Hints, one at a time:**

1. The drop is in a leaf now, so that comes first.
2. Which part brought it up to the leaf?
3. The last answer is the part that touches the soil.

**Another way to picture it:** It’s like walking home from school. You pass the same places in the opposite order.

### The pale bean

Problem-solving mission (stage 5). Skill: Match plant parts to jobs. ID: `sp-job-2`.

**Digby says:** Caterpillars have munched this bean plant. It has water, but it has nearly stopped growing.

**Player instruction:** Find the part it has lost, and the job that part does.

- **Part:** Roots / Stem / Leaves / Flower
- **Its job:** Takes in water and minerals / Holds the plant up and carries water / Makes food using light / Helps the plant to make seeds

**Starting setup:** Part: Roots; Its job: Holds the plant up and carries water

**A correct setup:** Part: Leaves; Its job: Makes food using light

**When it works:** Yes. Leaves make the plant’s food using light. With no leaves, it can’t grow well.

**Hints, one at a time:**

1. Its roots and stem are fine. What do caterpillars like to eat?
2. Plants do not get food from the soil. They make it.
3. Choose the green, flat parts, and the job that uses light.

**Another way to picture it:** Think of leaves as tiny kitchens. No kitchens, no meals.

### The thirsty courgette

Advanced mission (stage 6). Skill: Give plants what they need. ID: `sp-grow-2`.

**Digby says:** This big courgette needs 50 to 60 millilitres a day. It’s sitting in my hot shed.

**Player instruction:** Read the label, then set the best water, light and warmth.

- **Water each day:** 0 to 60 ml in steps of 10
- **Light:** Dark cupboard / Bright window
- **Warmth:** 5 °C / 22 °C / 45 °C

**Starting setup:** Water each day: 20 ml; Light: Dark cupboard; Warmth: 45 °C

**A correct setup:** Water each day: 50 ml; Light: Bright window; Warmth: 22 °C

**When it works:** What a beauty! Different plants need different amounts, and you read the label.

**Hints, one at a time:**

1. This plant needs more water than the cress did.
2. 45 °C is far too hot for it.
3. A shed is dark. Where would the leaves get light?

**Another way to picture it:** A big dog drinks more than a kitten. A big, leafy plant needs more water too.

### The show plant

Final challenge (stage 7). Skill: Follow the water. ID: `sp-final`.

**Digby says:** The judges want to know how our sunflower lives. Show them the whole story!

**Player instruction:** Set the water’s path, then choose what the leaves need as well to make food.

- **First:** Roots / Stem / Leaves
- **Second:** Roots / Stem / Leaves
- **Third:** Roots / Stem / Leaves
- **Leaves also need:** Light / Ready-made food from soil / Darkness

**Starting setup:** First: Stem; Second: Stem; Third: Stem; Leaves also need: Ready-made food from soil

**A correct setup:** First: Roots; Second: Stem; Third: Leaves; Leaves also need: Light

**When it works:** First prize! Water travels up to the leaves, and they use light to make food.

**Hints, one at a time:**

1. Start underground and work up.
2. Leaves use water, air and one more thing.
3. Soil gives water and minerals, but not ready-made food.

**Another way to picture it:** Picture making a cake. Water is one ingredient, but the leaf-kitchen needs light to cook.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Does light matter?

Challenge (stage 4). Skill: Give plants what they need. ID: `sp-grow-review`.

**Digby says:** Let’s set up one more fair test, this time about light.

**Player instruction:** Pot A is ready. Set pot B so the test is only about light.

- **Water each day:** 0 to 60 ml in steps of 20
- **Light:** Dark cupboard / Bright window
- **Warmth:** 5 °C / 22 °C / 45 °C

**Starting setup:** Water each day: 0 ml; Light: Bright window; Warmth: 45 °C

**A correct setup:** Water each day: 20 ml; Light: Dark cupboard; Warmth: 22 °C

**When it works:** Only the light changed, so we can trust the result.

**Hints, one at a time:**

1. Which thing are we testing this time?
2. Match the water and warmth to pot A.
3. Put pot B in the dark and keep the rest the same.

**Another way to picture it:** Copy pot A exactly. Then change one thing.

### A celery trail

Challenge (stage 4). Skill: Follow the water. ID: `sp-route-review`.

**Digby says:** Let’s follow the water through this celery plant.

**Player instruction:** Put the parts in the order the water reaches them.

- **First:** Roots / Stem / Leaves
- **Second:** Roots / Stem / Leaves
- **Third:** Roots / Stem / Leaves

**Starting setup:** First: Stem; Second: Roots; Third: Stem

**A correct setup:** First: Roots; Second: Stem; Third: Leaves

**When it works:** Roots, stem, leaves. You know the way now!

**Hints, one at a time:**

1. Start with the part in the soil.
2. The crunchy part you eat carries water upwards.
3. Finish at the green, leafy top.

**Another way to picture it:** Trace it on the picture with a finger, starting in the soil.

### The snapped sweet pea

Challenge (stage 4). Skill: Match plant parts to jobs. ID: `sp-jobs-review`.

**Digby says:** The wind has bent this sweet pea right over. The leaves are drooping.

**Player instruction:** Find the damaged part and its job.

- **Part:** Roots / Stem / Leaves / Flower
- **Its job:** Takes in water and minerals / Holds the plant up and carries water / Makes food using light / Helps the plant to make seeds

**Starting setup:** Part: Leaves; Its job: Takes in water and minerals

**A correct setup:** Part: Stem; Its job: Holds the plant up and carries water

**When it works:** The stem holds the plant up and carries water to the leaves.

**Hints, one at a time:**

1. The roots are fine, and the leaves are still there.
2. What joins the roots to the leaves?
3. That part holds the plant up and does one more job.

**Another way to picture it:** Think of a tall ladder with a hosepipe inside.

## Bonus mission

Unlocked when every skill is secure.

### Next year’s garden

Bonus mission (stage 8). Skill: Match plant parts to jobs. ID: `sp-bonus`.

**Digby says:** This poppy is healthy, but someone picked something off it. There will be no seeds for next year!

**Player instruction:** Find the missing part and its job.

- **Part:** Roots / Stem / Leaves / Flower
- **Its job:** Takes in water and minerals / Holds the plant up and carries water / Makes food using light / Helps the plant to make seeds

**Starting setup:** Part: Stem; Its job: Takes in water and minerals

**A correct setup:** Part: Flower; Its job: Helps the plant to make seeds

**When it works:** Flowers help a plant to make seeds, so there can be new plants next year.

**Hints, one at a time:**

1. The plant can still drink and make food.
2. Which part is colourful and does its job before seeds appear?
3. Seeds begin in this part.

**Another way to picture it:** Think of an apple tree. First there is blossom, and then there are apples with pips inside.

## Feedback for each misconception

- `too-dry`: The soil was too dry, so the plant went limp. Give it at least as much water as the label says.
- `too-wet`: That was too much water. Roots need air as well, and soaking soil can harm them.
- `too-dark`: It grew pale and weak in the dark. Leaves need light to make the plant’s food.
- `too-cold`: It hardly grew. Cold slows a plant down, so find somewhere warmer.
- `too-hot`: It wilted in the heat. Plants need warmth, but this was too much.
- `changed-none`: Both pots are the same, so there is nothing to compare. Change the one thing you are testing.
- `changed-other`: More than one thing is different, or the wrong thing changed, so we could not tell what made the difference. Match pot A, then change only what you are testing.
- `order`: The drop could not follow that path. Water enters from the soil, then each part passes it to the next one it touches.
- `soil-food`: Soil gives a plant water and minerals, but not ready-made food. Leaves make the food. What do they need for that?
- `wrong-part`: That part is still working. Look for what is damaged or missing in the picture.
- `wrong-job`: You found the right part! Now think about what that part does for the plant.

## Rewards and recap

- **Garden Hero:** finish the mission.
- **Second-sprout Star:** solve a level after a test that did not work.
- **Green Expert:** make every skill secure.
- One sunflower seed is collected for each level.

- Plants need the right amount of water, light, air and warmth, and minerals from the soil.
- Water travels from soil to roots, stem and leaves.
- Leaves make the plant’s food using light. Soil does not contain ready-made food for it.
