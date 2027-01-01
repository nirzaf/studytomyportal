# Marlow’s Salvage Lab

Generated from `../../packages/game-engine/salvage-lab.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Laboratory puzzle and simulation
- **Setting:** A beach hut full of jars, sieves and treasure washed up by the tide.
- **Player role:** Salvage scientist
- **Guide:** Marlow, a tidy crab who can’t stand things being mixed up
- **Mission:** Separate every mixture and save the salvage lab.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Snip, snap! I’m Marlow. Last night’s storm mixed up everything in my lab.
>
> There’s iron in the sand, salt in the water and sugar in lumps.
>
> Every mixture can be sorted if you know what each part is like. Shall we?

## Educational mapping

| Skill                    | Learning objective                                                                        | Mechanic                                                    | Evidence                                                        |
| ------------------------ | ----------------------------------------------------------------------------------------- | ----------------------------------------------------------- | --------------------------------------------------------------- |
| Speed up dissolving      | Define soluble, solute, solvent and solution, and test factors affecting dissolving rate. | Set the heat, stirring and grain size, then time the sugar. | The sugar dissolves before the time limit on the first try.     |
| Track what has dissolved | Explain that a dissolved solute is still there, so its mass is still there too.           | Predict the reading on a balance after a solid dissolves.   | Adds the masses and says that the solute is still in the water. |
| Choose ways to separate  | Select sieving, magnetism, filtration and evaporation to separate mixtures.               | Plan the steps, then run them on a real mixture.            | Every material ends up in its own pile, with no wasted steps.   |

## Scene

A jar shows what is in the mixture. When an experiment runs, each step fills its own pile, so the learner can see what was collected and what is left. The dissolving clock comes from a simple model.

## Levels

### Sugar before the tide

Tutorial (stage 2). Skill: Speed up dissolving. ID: `sv-tutorial`.

**Marlow says:** I need sugar water for the bees, and the tide is coming in. We’ve only got 15 seconds!

**Player instruction:** Set the water, stirring and sugar so it all dissolves in 15 seconds or less.

- **Water temperature:** 10 to 50 °C in steps of 10
- **Stirring:** Leave it still / Stir it
- **Sugar:** Large lumps / Fine grains

**Starting setup:** Water temperature: 10 °C; Stirring: Leave it still; Sugar: Large lumps

**A correct setup:** Water temperature: 50 °C; Stirring: Stir it; Sugar: Fine grains

**When it works:** All dissolved! The sugar is the solute, the water is the solvent and together they make a solution.

**Hints, one at a time:**

1. Warm water dissolves sugar faster than cold water.
2. Stirring moves fresh water past the sugar.
3. Try 50 °C, stirring and fine grains.

**Another way to picture it:** Think of making a warm drink. What do you do to help the sugar disappear?

### The sandy bucket

Guided exploration (stage 3). Skill: Choose ways to separate. ID: `sv-guided`.

**Marlow says:** This dry bucket has iron filings, pebbles and sand in it. Let’s take out two and leave the sand.

**Player instruction:** Choose two steps so the iron, pebbles and sand end up in separate piles.

- **Step 1:** Use a magnet / Use a sieve / Add water and stir / Use filter paper / Warm it so the water evaporates
- **Step 2:** Use a magnet / Use a sieve / Add water and stir / Use filter paper / Warm it so the water evaporates

**Starting setup:** Step 1: Use filter paper; Step 2: Warm it so the water evaporates

**A correct setup:** Step 1: Use a magnet; Step 2: Use a sieve

**When it works:** Three neat piles! You used what was different about each material.

**Hints, one at a time:**

1. One of these materials is magnetic.
2. The pebbles are much bigger than the grains of sand.
3. Use a magnet and a sieve, in either order.

**Another way to picture it:** Ask of each thing: “Is it magnetic? Is it bigger than the rest?”

### The vanishing salt

Challenge (stage 4). Skill: Track what has dissolved. ID: `sv-mass-1`.

**Marlow says:** I stirred 10 grams of salt into 100 grams of water, and it vanished! What will the balance say?

**Player instruction:** Predict the balance reading for the solution, and say where the salt is.

- **Balance reading:** 80 to 160 g in steps of 10
- **Where is the salt?:** It has gone / Still there, spread through the water

**Starting setup:** Balance reading: 90 g; Where is the salt?: It has gone

**A correct setup:** Balance reading: 110 g; Where is the salt?: Still there, spread through the water

**When it works:** Exactly 110 grams. The salt is still there, in pieces too tiny to see.

**Hints, one at a time:**

1. You cannot see the salt, but you could taste it in the sea.
2. Nothing was taken away from the jar.
3. Add the two masses: 100 g and 10 g.

**Another way to picture it:** If you hide a coin in your pocket, it still weighs the same.

### The broken heater

Challenge (stage 4). Skill: Speed up dissolving. ID: `sv-dissolve-2`.

**Marlow says:** My heater is broken, so the water can’t go above 20 °C. We’ve got 25 seconds.

**Player instruction:** Dissolve all the sugar in 25 seconds or less.

- **Water temperature:** 10 to 20 °C in steps of 10
- **Stirring:** Leave it still / Stir it
- **Sugar:** Large lumps / Fine grains

**Starting setup:** Water temperature: 10 °C; Stirring: Leave it still; Sugar: Large lumps

**A correct setup:** Water temperature: 20 °C; Stirring: Stir it; Sugar: Fine grains

**When it works:** Clever! Stirring and small grains made up for the cooler water.

**Hints, one at a time:**

1. Heat is not the only thing that helps.
2. More surface touching the water means faster dissolving.
3. Use fine grains, and stir as well.

**Another way to picture it:** Compare one ice lolly with crushed ice. Which has more parts touching the air?

### Sandy sea water

Challenge (stage 4). Skill: Choose ways to separate. ID: `sv-separate-2`.

**Marlow says:** Here’s a jar of sea water. There’s sand floating about and salt dissolved in it.

**Player instruction:** Choose two steps to collect the sand, and then the dry salt.

- **Step 1:** Use a magnet / Use a sieve / Add water and stir / Use filter paper / Warm it so the water evaporates
- **Step 2:** Use a magnet / Use a sieve / Add water and stir / Use filter paper / Warm it so the water evaporates

**Starting setup:** Step 1: Warm it so the water evaporates; Step 2: Use filter paper

**A correct setup:** Step 1: Use filter paper; Step 2: Warm it so the water evaporates

**When it works:** Clean sand and sparkling salt! Filtering caught one, and evaporating left the other behind.

**Hints, one at a time:**

1. Sand does not dissolve, so its grains can be trapped.
2. Dissolved salt goes straight through filter paper.
3. Filter first. Then make the water evaporate.

**Another way to picture it:** Think of peas in soup. A strainer catches peas, but the salty taste goes through.

### How much water?

Problem-solving mission (stage 5). Skill: Track what has dissolved. ID: `sv-mass-2`.

**Marlow says:** This jar of sugar solution should balance a 150-gram weight. I’ve already put in 30 grams of sugar.

**Player instruction:** Set the mass of water so the solution is 150 g, and say where the sugar goes.

- **Mass of water:** 80 to 160 g in steps of 10
- **Where is the sugar?:** It has gone / Still there, spread through the water

**Starting setup:** Mass of water: 150 g; Where is the sugar?: It has gone

**A correct setup:** Mass of water: 120 g; Where is the sugar?: Still there, spread through the water

**When it works:** Balanced! 120 grams of water and 30 grams of sugar make 150 grams.

**Hints, one at a time:**

1. The sugar and the water add up to the total.
2. You know the total and one part. How can you find the other part?
3. Take 30 g away from 150 g.

**Another way to picture it:** Picture a bar 150 long. The sugar covers 30. How long is the rest?

### The quiet lab

Advanced mission (stage 6). Skill: Speed up dissolving. ID: `sv-dissolve-3`.

**Marlow says:** Shh! The baby seals are asleep, so we can’t stir. We’ve got 30 seconds.

**Player instruction:** Without stirring, dissolve all the sugar in 30 seconds or less.

- **Water temperature:** 10 to 50 °C in steps of 10
- **Stirring:** Leave it still / Stir it
- **Sugar:** Large lumps / Fine grains

**Starting setup:** Water temperature: 30 °C; Stirring: Stir it; Sugar: Large lumps

**A correct setup:** Water temperature: 50 °C; Stirring: Leave it still; Sugar: Fine grains

**When it works:** Silent science! Heat and small grains did the job with no stirring.

**Hints, one at a time:**

1. Leave the spoon still. What else can you change?
2. Small grains have more surface touching the water.
3. Use fine grains and the warmest water you can, up to 50 °C.

**Another way to picture it:** You have three helpers. One is having a rest, so give the other two more to do.

### The great muddle

Final challenge (stage 7). Skill: Choose ways to separate. ID: `sv-final`.

**Marlow says:** This is the worst one. Iron filings, sand and salt, all in one dry jar!

**Player instruction:** Plan four steps to collect the iron, the sand and the dry salt in separate piles.

- **Step 1:** Use a magnet / Use a sieve / Add water and stir / Use filter paper / Warm it so the water evaporates
- **Step 2:** Use a magnet / Use a sieve / Add water and stir / Use filter paper / Warm it so the water evaporates
- **Step 3:** Use a magnet / Use a sieve / Add water and stir / Use filter paper / Warm it so the water evaporates
- **Step 4:** Use a magnet / Use a sieve / Add water and stir / Use filter paper / Warm it so the water evaporates

**Starting setup:** Step 1: Use filter paper; Step 2: Warm it so the water evaporates; Step 3: Add water and stir; Step 4: Use a magnet

**A correct setup:** Step 1: Use a magnet; Step 2: Add water and stir; Step 3: Use filter paper; Step 4: Warm it so the water evaporates

**When it works:** Every pile is pure! You took out the iron, trapped the sand and recovered the salt. The lab is saved!

**Hints, one at a time:**

1. Which one can you pull out while everything is dry?
2. Salt dissolves and sand does not. How could you use that?
3. After you add water, filter, and then evaporate.

**Another way to picture it:** Take out one thing at a time. After each step, ask what is left in the jar.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### One more spoonful

Challenge (stage 4). Skill: Speed up dissolving. ID: `sv-dissolving-review`.

**Marlow says:** The bees want some more. This time the water can only reach 30 °C, and we’ve got 20 seconds.

**Player instruction:** Dissolve all the sugar in 20 seconds or less.

- **Water temperature:** 10 to 30 °C in steps of 10
- **Stirring:** Leave it still / Stir it
- **Sugar:** Large lumps / Fine grains

**Starting setup:** Water temperature: 10 °C; Stirring: Stir it; Sugar: Large lumps

**A correct setup:** Water temperature: 30 °C; Stirring: Stir it; Sugar: Fine grains

**When it works:** Buzzing! Warmer, stirred and finer: all three speed things up.

**Hints, one at a time:**

1. You can use all three helpers this time.
2. Set the water as warm as it can go.
3. Use 30 °C, stirring and fine grains.

**Another way to picture it:** Change one thing and look at the time. Then change the next.

### Sweet and steady

Challenge (stage 4). Skill: Track what has dissolved. ID: `sv-mass-review`.

**Marlow says:** I’m dissolving 20 grams of sugar in 100 grams of water.

**Player instruction:** Predict the balance reading for the solution, and say where the sugar is.

- **Balance reading:** 80 to 160 g in steps of 10
- **Where is the sugar?:** It has gone / Still there, spread through the water

**Starting setup:** Balance reading: 100 g; Where is the sugar?: It has gone

**A correct setup:** Balance reading: 120 g; Where is the sugar?: Still there, spread through the water

**When it works:** 120 grams. Dissolving hides a solid, but it doesn’t remove it.

**Hints, one at a time:**

1. The sugar has not left the jar.
2. Put the two masses together.
3. Work out 100 + 20.

**Another way to picture it:** Weigh yourself with a bag on. The bag still counts, even if it is under your coat.

### Pebbles in the brine

Challenge (stage 4). Skill: Choose ways to separate. ID: `sv-separating-review`.

**Marlow says:** Someone dropped pebbles into my salt water. Can we get both back?

**Player instruction:** Collect the pebbles from the salt water first. Then get dry salt in one more step.

- **Step 1:** Use a magnet / Use a sieve / Add water and stir / Use filter paper / Warm it so the water evaporates
- **Step 2:** Use a magnet / Use a sieve / Add water and stir / Use filter paper / Warm it so the water evaporates

**Starting setup:** Step 1: Warm it so the water evaporates; Step 2: Use a magnet

**A correct setup:** Step 1: Use a sieve; Step 2: Warm it so the water evaporates

**When it works:** Pebbles in one pile and salt in the other.

**Hints, one at a time:**

1. Pebbles are big and do not dissolve.
2. The salt will stay in the water until the water has gone.
3. Take the pebbles out first, then evaporate the water.

**Another way to picture it:** Imagine lifting pasta out of salty water. What is left in the pan?

## Bonus mission

Unlocked when every skill is secure.

### Low-tide treasure

Bonus mission (stage 8). Skill: Choose ways to separate. ID: `sv-bonus`.

**Marlow says:** A bonus jar! It’s sea water with iron filings, pebbles and sand, and salt dissolved in it.

**Player instruction:** Plan four steps to collect the iron, pebbles, sand and dry salt in separate piles.

- **Step 1:** Use a magnet / Use a sieve / Add water and stir / Use filter paper / Warm it so the water evaporates
- **Step 2:** Use a magnet / Use a sieve / Add water and stir / Use filter paper / Warm it so the water evaporates
- **Step 3:** Use a magnet / Use a sieve / Add water and stir / Use filter paper / Warm it so the water evaporates
- **Step 4:** Use a magnet / Use a sieve / Add water and stir / Use filter paper / Warm it so the water evaporates

**Starting setup:** Step 1: Use filter paper; Step 2: Use a magnet; Step 3: Add water and stir; Step 4: Use a sieve

**A correct setup:** Step 1: Use a magnet; Step 2: Use a sieve; Step 3: Use filter paper; Step 4: Warm it so the water evaporates

**When it works:** Four piles from one jar. That’s expert salvage!

**Hints, one at a time:**

1. The jar is already wet, so you do not need to add water.
2. Filter paper would trap everything that has not dissolved. What should come out before you use it?
3. Use the magnet and the sieve first.

**Another way to picture it:** Take out the easy ones first: the magnetic one and the big one.

## Feedback for each misconception

- `too-slow-cold`: It is still dissolving. The water could be warmer, and that would speed it up.
- `too-slow-still`: It is still dissolving. The water next to the sugar is already sweet, so get it moving.
- `too-slow-lumps`: The outside of each lump has dissolved, but the middle has not. How could more of the sugar touch the water?
- `noisy`: The spoon clinked and woke the seals! Leave the water still, and use the other two helpers.
- `gone-away`: The solid looks as if it has gone, but it is still in the jar in tiny pieces. You could get it back by evaporating the water.
- `mass-lost`: You have only counted the water. The dissolved solid still has mass.
- `mass-sum`: That is not quite balanced. The solution’s mass is the water and the dissolved solid added together.
- `pebbles-first`: Heating first dries the pebbles and salt together. How could you lift out the pebbles while the salt is still dissolved?
- `needs-water`: One step needs a liquid, but the jar was dry. Filtering and evaporating only work when there is water.
- `filter-dissolved`: The salt went straight through. Filter paper traps solid grains, not salt that has dissolved.
- `together`: Two materials ended up in the same pile. What is different about them that a tool could use?
- `still-wet`: There is still water in the jar, and anything dissolved is still in it. How could you take the water away?
- `no-effect`: One of your steps did nothing to this mixture. Swap it for a step that matches what is in the jar.

## Rewards and recap

- **Salvage Scientist:** finish the mission.
- **Try-again Tide:** solve a level after a test that did not work.
- **Mixture Expert:** make every skill secure.
- One pearl is collected for each level.

- A soluble solid dissolves faster in warmer water, when it is stirred and when its grains are smaller.
- A dissolved solid is still there, so the solution’s mass is the solid and the water together.
- Magnets, sieves, filters and evaporation each use a different property to separate a mixture.
