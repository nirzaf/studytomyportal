# The Sprout Station

Generated from `../../packages/game-engine/sprout-station.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Greenhouse simulation
- **Setting:** A greenhouse bench with seed trays, a watering can and a big ruler.
- **Player role:** Seed keeper
- **Guide:** Sage, a slow, wise snail who watches every sprout
- **Mission:** Grow strong, healthy sprouts ready for the village show.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Hello, I’m Sage. I move slowly, so I notice every tiny change as seeds wake up and grow.
>
> Our sprout station grows cress, beans and sunflowers for the village show.
>
> Wake seeds up with the right conditions, help seedlings grow strong, and measure them carefully in centimetres.

## Educational mapping

| Skill                   | Learning objective                                                                                                        | Mechanic                                                                                            | Evidence                                                                 |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Wake seeds up           | Describe germination: seeds need water, warmth and air to germinate, and the root grows before the shoot.                 | Set the water, warmth and air or place for a seed tray, or put the stages of germination in order.  | Chooses damp, warm conditions with air, and orders root before shoot.    |
| Grow healthy seedlings  | Explain that seedlings need light and the right amount of water to grow healthily, and that leaves make the plant’s food. | Set light and water for a seedling, then watch whether it grows green and strong or pale and leggy. | Sets bright light and a suitable amount of water for a healthy seedling. |
| Measure and test fairly | Measure sprout height in centimetres and plan a fair test by changing only one thing.                                     | Set up tray B to change only one thing, or read a ruler and compare sprout heights.                 | Changes one variable in a test and reads heights in centimetres.         |

## Scene

A greenhouse bench holds seed trays with a watering can and a centimetre ruler. Sprouts appear after testing, pale and leggy in the dark or green in bright light, with heights matching the setup.

## Levels

### Wake up, bean seed

Tutorial (stage 2). Skill: Wake seeds up. ID: `ss-tutorial`.

**Sage says:** I’m Sage. This bean seed is asleep in its tray. Seeds need water, warmth and air to germinate — to start growing.

**Player instruction:** Set the water, warmth and air so the bean seed germinates.

- **Water:** Dry — no water at all / Damp — moist, not soaking / Flooded — under water / Barely wet — too dry
- **Warmth:** Cold — 5 °C / Warm — 20 °C / Very hot — 40 °C
- **Air:** Lid open — air can get in / Sealed tight — no air can get in / Wrapped in plastic — no air can get in

**Starting setup:** Water: Dry — no water at all; Warmth: Cold — 5 °C; Air: Sealed tight — no air can get in

**A correct setup:** Water: Damp — moist, not soaking; Warmth: Warm — 20 °C; Air: Lid open — air can get in

**When it works:** Look — a tiny root! The damp, warm seed with air has germinated.

**Hints, one at a time:**

1. A dry seed stays asleep. A flooded seed cannot breathe.
2. Seeds wake up best when they are damp and warm.
3. Choose damp, warm, and a lid open so air can get in.

**Another way to picture it:** Think of spring soil after rain: damp, warming up, with air between the crumbs.

### Cress in the light

Guided exploration (stage 3). Skill: Grow healthy seedlings. ID: `ss-guided`.

**Sage says:** The cress seeds have germinated. Now the seedlings need to grow. Their label says 20 to 30 millilitres of water a day.

**Player instruction:** Set the light, water and warmth so the cress seedlings grow green and strong.

- **Light:** Bright window / Dark cupboard / Shady corner
- **Water each day:** 0 to 50 ml in steps of 10
- **Warmth:** Cold — 5 °C / Warm — 20 °C / Very hot — 40 °C

**Starting setup:** Light: Dark cupboard; Water each day: 0 ml; Warmth: Cold — 5 °C

**A correct setup:** Light: Bright window; Water each day: 20 ml; Warmth: Warm — 20 °C

**When it works:** Green and strong! Light, the right amount of water, and warmth did the trick.

**Hints, one at a time:**

1. Seedling leaves need light to make food.
2. Read the label: 20 to 30 millilitres of water.
3. A bright window, 20 millilitres, and warm air will do it.

**Another way to picture it:** Think of a warm spring day. That is what seedlings would choose.

### A fair test for water

Challenge (stage 4). Skill: Measure and test fairly. ID: `ss-fair-water`.

**Sage says:** Tray A gets 10 millilitres of water in a bright window, in warm air. Does more water help cress grow taller? Test 30 millilitres in tray B.

**Player instruction:** Set tray B so the test is only about the amount of water.

- **Water each day:** 0 to 50 ml in steps of 10
- **Light:** Bright window / Dark cupboard / Shady corner
- **Warmth:** Cold — 5 °C / Warm — 20 °C / Very hot — 40 °C

**Starting setup:** Water each day: 10 ml; Light: Dark cupboard; Warmth: Cold — 5 °C

**A correct setup:** Water each day: 30 ml; Light: Bright window; Warmth: Warm — 20 °C

**When it works:** A fair test! Only the water changed, so any difference in height must be caused by the water.

**Hints, one at a time:**

1. Keep everything the same except the thing you are testing.
2. Tray A is bright and warm with 10 millilitres.
3. Tray B needs 30 millilitres, bright light and warm air.

**Another way to picture it:** If two snails race, they start at the same line. Otherwise the race tells you nothing.

### Seeds in the dark

Challenge (stage 4). Skill: Wake seeds up. ID: `ss-dark-seeds`.

**Sage says:** Some people think seeds need light to germinate. Let’s test it: put this cress tray in the dark and see.

**Player instruction:** Set the water and warmth for germination, and put the tray in the dark cupboard to test the idea.

- **Water:** Dry — no water at all / Damp — moist, not soaking / Flooded — under water / Barely wet — too dry
- **Warmth:** Cold — 5 °C / Warm — 20 °C / Very hot — 40 °C
- **Place:** Dark cupboard / Bright window / Hot, sunny windowsill

**Starting setup:** Water: Flooded — under water; Warmth: Very hot — 40 °C; Place: Bright window

**A correct setup:** Water: Damp — moist, not soaking; Warmth: Warm — 20 °C; Place: Dark cupboard

**When it works:** They germinated in the dark! Seeds do not need light to germinate — but seedlings will need it soon.

**Hints, one at a time:**

1. Seeds still need water, warmth and air.
2. To test the idea, the tray must have no light at all.
3. Damp, warm, and the dark cupboard. Watch what happens!

**Another way to picture it:** Seeds germinate underground in soil, where it is dark.

### Pale and leggy beans

Challenge (stage 4). Skill: Grow healthy seedlings. ID: `ss-leggy-beans`.

**Sage says:** These bean seedlings grew in a dark cupboard. They are pale and leggy — tall, thin and weak. Their label says 30 to 40 millilitres of water a day. The greenhouse is warm.

**Player instruction:** Set the light and water to help them grow green and strong, and choose where their food comes from.

- **Light:** Bright window / Dark cupboard / Shady corner
- **Water each day:** 0 to 50 ml in steps of 10
- **Where food comes from:** Leaves make food using light / Ready-made food from the soil / Food poured from the watering can / No food at all

**Starting setup:** Light: Dark cupboard; Water each day: 50 ml; Where food comes from: Ready-made food from the soil

**A correct setup:** Light: Bright window; Water each day: 30 ml; Where food comes from: Leaves make food using light

**When it works:** Green at last! With light, their leaves can make food and the seedlings grow strong.

**Hints, one at a time:**

1. Pale, leggy seedlings are reaching for light they cannot find.
2. Soil gives water and minerals, but not ready-made food.
3. Bright light, 30 millilitres, and leaves make the food.

**Another way to picture it:** Leaves are like tiny kitchens. They need light to cook the plant’s food.

### Food stored in a seed

Problem-solving mission (stage 5). Skill: Wake seeds up. ID: `ss-seed-food`.

**Sage says:** This sunflower seed has no leaves yet. Where does it get food to start growing? Set up its tray and choose the answer.

**Player instruction:** Set the water and warmth for germination, and choose where the seed’s first food comes from.

- **Water:** Dry — no water at all / Damp — moist, not soaking / Flooded — under water / Barely wet — too dry
- **Warmth:** Cold — 5 °C / Warm — 20 °C / Very hot — 40 °C
- **First food:** Food stored inside the seed / Ready-made food from the soil / Food made by leaves already / No food at all

**Starting setup:** Water: Dry — no water at all; Warmth: Cold — 5 °C; First food: Ready-made food from the soil

**A correct setup:** Water: Damp — moist, not soaking; Warmth: Warm — 20 °C; First food: Food stored inside the seed

**When it works:** Exactly! The seed uses its own stored food until its leaves can make more.

**Hints, one at a time:**

1. The seed is packed with food for its first days.
2. Soil is not plant food, and there are no leaves yet.
3. Damp, warm, and food stored inside the seed.

**Another way to picture it:** Think of a packed lunch. The seed carries its first meals with it.

### Measure the sprouts

Advanced mission (stage 6). Skill: Measure and test fairly. ID: `ss-measure`.

**Sage says:** Time to measure! The sprout in tray A reaches 8 on the ruler. Read the ruler for tray B, then compare the two sprouts.

**Player instruction:** Read tray B’s height from the ruler, choose the unit for height, and say which tray is taller.

- **Tray B height:** 0 to 12 cm in steps of 1
- **Unit for height:** Centimetres (cm) / Millilitres (ml) / Degrees Celsius (°C) / Grams (g)
- **Which is taller?:** Tray A is taller / Tray B is taller / Both are the same height / Neither sprout grew

**Starting setup:** Tray B height: 8 cm; Unit for height: Millilitres (ml); Which is taller?: Tray B is taller

**A correct setup:** Tray B height: 5 cm; Unit for height: Centimetres (cm); Which is taller?: Tray A is taller

**When it works:** Tray B is 5 centimetres and tray A is 8 centimetres. Careful measuring, scientist!

**Hints, one at a time:**

1. Follow the top of tray B’s sprout across to the ruler.
2. Height is measured in centimetres, not millilitres.
3. Tray B reaches 5 centimetres, so tray A at 8 centimetres is taller.

**Another way to picture it:** Start at zero at the soil, then count up to the top of the sprout.

### Sunflower show day

Final challenge (stage 7). Skill: Grow healthy seedlings. ID: `ss-final`.

**Sage says:** For the show, grow a healthy sunflower seedling. Its label says 30 to 40 millilitres of water a day. A healthy seedling grows 2 centimetres a week for 6 weeks.

**Player instruction:** Set the light and water for healthy growth, then work out its height after 6 weeks.

- **Light:** Bright window / Dark cupboard / Shady corner
- **Water each day:** 0 to 50 ml in steps of 10
- **Height after 6 weeks:** 0 to 20 cm in steps of 2

**Starting setup:** Light: Dark cupboard; Water each day: 0 ml; Height after 6 weeks: 20 cm

**A correct setup:** Light: Bright window; Water each day: 30 ml; Height after 6 weeks: 12 cm

**When it works:** A green, strong sunflower seedling, 12 centimetres tall. Ready for the show!

**Hints, one at a time:**

1. Seedlings need bright light and the right amount of water.
2. Count in twos for 6 weeks: 2, 4, 6, 8, 10, 12.
3. Bright window, 30 millilitres, and 12 centimetres tall.

**Another way to picture it:** You know germination, healthy growth and measuring. Put it all together.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Pea seeds wake up

Challenge (stage 4). Skill: Wake seeds up. ID: `ss-germinate-review`.

**Sage says:** These pea seeds are ready to germinate. Remember what seeds need to wake up.

**Player instruction:** Set the water, warmth and air so the pea seeds germinate.

- **Water:** Dry — no water at all / Damp — moist, not soaking / Flooded — under water / Barely wet — too dry
- **Warmth:** Cold — 5 °C / Warm — 20 °C / Very hot — 40 °C
- **Air:** Lid open — air can get in / Sealed tight — no air can get in / Wrapped in plastic — no air can get in

**Starting setup:** Water: Barely wet — too dry; Warmth: Very hot — 40 °C; Air: Wrapped in plastic — no air can get in

**A correct setup:** Water: Damp — moist, not soaking; Warmth: Warm — 20 °C; Air: Lid open — air can get in

**When it works:** Tiny roots appear! The pea seeds have germinated.

**Hints, one at a time:**

1. Dry seeds stay asleep and flooded seeds cannot breathe.
2. Damp and warm wakes seeds up.
3. Damp, warm, and air getting in.

**Another way to picture it:** Damp, warm and airy — like spring soil after rain.

### Tomato seedlings

Challenge (stage 4). Skill: Grow healthy seedlings. ID: `ss-grow-review`.

**Sage says:** These tomato seedlings need to grow strong. Their label says 20 to 30 millilitres of water a day.

**Player instruction:** Set the light, water and warmth for healthy tomato seedlings.

- **Light:** Bright window / Dark cupboard / Shady corner
- **Water each day:** 0 to 50 ml in steps of 10
- **Warmth:** Cold — 5 °C / Warm — 20 °C / Very hot — 40 °C

**Starting setup:** Light: Shady corner; Water each day: 50 ml; Warmth: Very hot — 40 °C

**A correct setup:** Light: Bright window; Water each day: 20 ml; Warmth: Warm — 20 °C

**When it works:** Green and sturdy tomato seedlings. Lovely work!

**Hints, one at a time:**

1. Leaves need light to make food.
2. Too much water can harm roots, just like too little.
3. Bright window, 20 millilitres, and warm air.

**Another way to picture it:** Bright, warm, and just enough water.

### A fair test for light

Challenge (stage 4). Skill: Measure and test fairly. ID: `ss-measure-review`.

**Sage says:** Tray A gets 20 millilitres of water in a bright window, in warm air. Do seedlings need light? Test a dark cupboard in tray B.

**Player instruction:** Set tray B so the test is only about light.

- **Water each day:** 0 to 50 ml in steps of 10
- **Light:** Bright window / Dark cupboard / Shady corner
- **Warmth:** Cold — 5 °C / Warm — 20 °C / Very hot — 40 °C

**Starting setup:** Water each day: 0 ml; Light: Bright window; Warmth: Cold — 5 °C

**A correct setup:** Water each day: 20 ml; Light: Dark cupboard; Warmth: Warm — 20 °C

**When it works:** Only the light changed, so we can trust the result. The dark seedlings grew pale and leggy.

**Hints, one at a time:**

1. Change only the light this time.
2. Tray A has 20 millilitres and warm air.
3. Tray B needs the dark cupboard, 20 millilitres and warm air.

**Another way to picture it:** Copy tray A exactly. Then change one thing.

## Bonus mission

Unlocked when every skill is secure.

### Root or shoot first?

Bonus mission (stage 8). Skill: Wake seeds up. ID: `ss-bonus`.

**Sage says:** A bean seed is germinating under the soil. Show me the order things grow in, starting just after the seed wakes up.

**Player instruction:** Put the first, second and third stages of germination in order.

- **First:** Root grows down / Shoot grows up / Leaves open / Flower opens
- **Second:** Root grows down / Shoot grows up / Leaves open / Flower opens
- **Third:** Root grows down / Shoot grows up / Leaves open / Flower opens

**Starting setup:** First: Shoot grows up; Second: Leaves open; Third: Flower opens

**A correct setup:** First: Root grows down; Second: Shoot grows up; Third: Leaves open

**When it works:** Root first, then shoot, then leaves. The root anchors the seedling and takes in water.

**Hints, one at a time:**

1. The seed needs water first. What grows down to find it?
2. The root grows before the shoot.
3. Root down, shoot up, then leaves open in the light.

**Another way to picture it:** Think of building a house: foundations first, then walls, then the roof.

## Feedback for each misconception

- `too-dry-seed`: The seed stayed asleep. Seeds need water to germinate, so make the tray damp.
- `flooded-no-air`: Under water, the seed cannot get air and may rot. Seeds need damp conditions, not flooding.
- `too-cold`: It is too cold, so growth is very slow. Seeds and seedlings germinate and grow best when warm.
- `too-hot`: That is far too hot and can harm the seed or seedling. Warm is good; very hot is not.
- `no-air`: No air can get in, and seeds need air to germinate. Open the lid.
- `seeds-need-light`: Seeds can germinate in light too, but they do not need it. To test the idea, this tray must go in the dark cupboard.
- `wrong-place`: That place is too hot for the seeds. The dark cupboard is the place for this test.
- `soil-is-food`: Soil gives a plant water and minerals, but not ready-made food. Leaves make the food using light, and a seed starts with food stored inside it.
- `wrong-food`: That is not where the food comes from. Think about the seed’s stored food, or leaves making food in the light.
- `pale-leggy`: In the dark or deep shade, seedlings grow pale and leggy — tall, thin and weak. Leaves need bright light to make food.
- `too-dry`: The soil was too dry, so the seedling went limp. Give it at least as much water as the label says.
- `too-wet`: More water is not always better. Soaking soil harms roots, which need air as well as water.
- `changed-none`: Both trays are the same, so there is nothing to compare. Change the one thing you are testing.
- `unfair-test`: More than one thing is different, so we could not tell what caused any change. Match tray A, then change only what you are testing.
- `wrong-amount`: You changed the right thing, but not to the setting in our test plan. Read the plan for tray B again.
- `wrong-measure`: Read the ruler again from zero at the soil to the top of the sprout in tray B.
- `wrong-unit`: Height is measured in centimetres. Millilitres measure water, and grams measure mass.
- `wrong-compare`: Compare the two heights in centimetres. The bigger number is the taller sprout.
- `wrong-height`: Count the growth again: 2 centimetres each week for 6 weeks. Count in twos.
- `shoot-before-root`: The shoot does not grow first. The root grows down first, to anchor the seedling and take in water.
- `wrong-order`: That order cannot happen. The root grows first, then the shoot, and the leaves open last.

## Rewards and recap

- **Sprout Star:** finish the mission.
- **Second-sowing Star:** solve a level after a test that did not work.
- **Seed Expert:** make every skill secure.
- One sunflower seed packet is collected for each level.

- Seeds need water, warmth and air to germinate. Most seeds, like our beans, do not need light to germinate, and the root grows before the shoot.
- Seedlings need bright light and the right amount of water. In the dark they grow pale and leggy, and too much water harms roots.
- Measure height in centimetres. In a fair test, change only one thing.
