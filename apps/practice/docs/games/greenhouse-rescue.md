# Greenhouse Rescue

Generated from `../../packages/game-engine/greenhouse-rescue.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Design and simulation
- **Setting:** A glasshouse with a desert room, a pond room and a woodland room. All the plant labels have blown away.
- **Player role:** Junior plant scientist
- **Guide:** Sprig, a friendly robot gardener with a watering-can arm
- **Mission:** Save the greenhouse by matching plant features to the habitats they suit.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Beep! I’m Sprig, the greenhouse robot. A gust of wind has blown away every plant label.
>
> If a plant goes into the wrong room, it may not survive. We need to look at features, not guess.
>
> Build plants, test them and use evidence to put everything back.

## Educational mapping

| Skill                       | Learning objective                                                                        | Mechanic                                                     | Evidence                                               |
| --------------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------ |
| Match features to a habitat | Explain how a desert cactus and a giant waterlily are suited to their different habitats. | Choose parts for a model plant, then test it in a habitat.   | Every part chosen suits the habitat on the first test. |
| Explain how a feature helps | Explain how a desert cactus and a giant waterlily are suited to their different habitats. | Join a feature, its benefit and a condition into one reason. | Builds a complete reason with no mismatched part.      |
| Use a clue to predict       | Use a plant feature to predict which habitat a plant might grow in.                       | Pick a room, a useful clue and how sure to be.               | Uses a feature as evidence and does not claim proof.   |

## Scene

A cross-section of the chosen habitat with a model plant built from its parts. On a test, desert sun or pond water acts on the plant: it stands tall when suited, and droops or sinks when a part does not fit.

## Levels

### The desert room

Tutorial (stage 2). Skill: Match features to a habitat. ID: `gr-tutorial`.

**Sprig says:** This room goes a long time without rain. We’ll make a model plant to see which features help.

**Player instruction:** Choose a stem and leaves for a plant in the dry desert.

- **Stem:** Thin, dry stem / Thick stem that holds water / Long, bendy stalk
- **Leaves:** Broad, flat leaf / Small, thin spines / Broad leaf with air spaces beneath

**Starting setup:** Stem: Thin, dry stem; Leaves: Broad, flat leaf

**A correct setup:** Stem: Thick stem that holds water; Leaves: Small, thin spines

**When it works:** It’s thriving! The thick stem holds water, and the spines lose very little.

**Hints, one at a time:**

1. In a desert, a plant needs to make the most of its water.
2. Look for a stem that can hold water.
3. Spines lose less water than broad leaves.

**Another way to picture it:** Pack for a long walk in the heat. You’d carry a full water bottle, and so does this stem.

### The pond room

Guided exploration (stage 3). Skill: Match features to a habitat. ID: `gr-guided`.

**Sprig says:** There’s lots of water here, but the light is up at the surface. How can a leaf get there?

**Player instruction:** Choose a stem and leaves for a plant rooted at the bottom of the deep pond.

- **Stem:** Thin, dry stem / Thick stem that holds water / Long, bendy stalk
- **Leaves:** Broad, flat leaf / Small, thin spines / Broad leaf with air spaces beneath

**Starting setup:** Stem: Thick stem that holds water; Leaves: Small, thin spines

**A correct setup:** Stem: Long, bendy stalk; Leaves: Broad leaf with air spaces beneath

**When it works:** It floats! Trapped air holds up the leaf, and the long stalk joins it to the roots.

**Hints, one at a time:**

1. The roots are at the bottom, but the leaf needs light at the top.
2. A long stalk can reach up through the water.
3. Trapped air helps a leaf float.

**Another way to picture it:** Think of armbands in a swimming pool. The air inside them helps you float.

### The cactus label

Challenge (stage 4). Skill: Explain how a feature helps. ID: `gr-explain-1`.

**Sprig says:** I’m writing a new label for the desert cactus. It needs a proper reason.

**Player instruction:** Complete the reason: choose what the thick stem does and when that helps.

- **Feature:** A thick stem / Small, thin spines / Air spaces under the leaf
- **What it does:** stores water / helps the leaf float / loses less water
- **Why it helps:** when rain is rare / so it can reach light at the surface / when there is no light

**Starting setup:** Feature: Air spaces under the leaf; What it does: helps the leaf float; Why it helps: when there is no light

**A correct setup:** Feature: A thick stem; What it does: stores water; Why it helps: when rain is rare

**When it works:** “A thick stem stores water when rain is rare.” That tells us how the feature helps.

**Hints, one at a time:**

1. Start with the feature on the label: a thick stem.
2. The thick stem holds something the plant needs.
3. Stored water is useful in long dry spells.

**Another way to picture it:** Try it as a sentence: “It has…, which…, and that helps when…”. Does every part belong together?

### Mystery plant A

Challenge (stage 4). Skill: Use a clue to predict. ID: `gr-predict-1`.

**Sprig says:** Here’s a plant in a pot. It has a broad leaf with air spaces beneath it. It’s green, too.

**Player instruction:** Predict its habitat. Choose the most useful clue and decide how sure you can be.

- **My prediction:** Dry desert / Deep pond / Shady woodland
- **My best clue:** It is green / Air spaces beneath a broad leaf / It is in a pot today
- **How sure can I be?:** The clue suggests this / The clue proves this

**Starting setup:** My prediction: Dry desert; My best clue: It is in a pot today; How sure can I be?: The clue proves this

**A correct setup:** My prediction: Deep pond; My best clue: Air spaces beneath a broad leaf; How sure can I be?: The clue suggests this

**When it works:** Good thinking. The air spaces suggest a pond, and you didn’t claim to have proof.

**Hints, one at a time:**

1. Which clue tells you about living in a certain place?
2. Lots of plants are green, so that clue does not help much.
3. One feature can support a prediction, but it cannot prove it.

**Another way to picture it:** Detectives use clues. A muddy boot suggests someone walked in mud, but it does not prove where.

### A short shower

Problem-solving mission (stage 5). Skill: Match features to a habitat. ID: `gr-build-1`.

**Sprig says:** It rains in the desert room for just a few minutes. This time you choose the roots as well.

**Player instruction:** Choose a stem, leaves and roots for a desert plant that can catch a short shower.

- **Stem:** Thin, dry stem / Thick stem that holds water / Long, bendy stalk
- **Leaves:** Broad, flat leaf / Small, thin spines / Broad leaf with air spaces beneath
- **Roots:** Wide roots near the surface / Roots anchored in mud

**Starting setup:** Stem: Long, bendy stalk; Leaves: Broad leaf with air spaces beneath; Roots: Roots anchored in mud

**A correct setup:** Stem: Thick stem that holds water; Leaves: Small, thin spines; Roots: Wide roots near the surface

**When it works:** Every drop counts! Wide roots collect the rain, the stem stores it and the spines lose little.

**Hints, one at a time:**

1. A short shower only wets the top of the soil.
2. Roots that spread wide near the surface can take in that water.
3. Then the plant needs somewhere to store it.

**Another way to picture it:** Follow one raindrop: into the soil, into the roots, up to the stem. Is there a part for each job?

### The waterlily label

Problem-solving mission (stage 5). Skill: Explain how a feature helps. ID: `gr-explain-2`.

**Sprig says:** Next is the giant waterlily. Its leaf is broad and sits on top of the water.

**Player instruction:** Build the reason: choose the feature, what it does and why that helps.

- **Feature:** A thick stem / Small, thin spines / Air spaces under the leaf
- **What it does:** stores water / helps the leaf float / loses less water
- **Why it helps:** when rain is rare / so it can reach light at the surface / when there is no light

**Starting setup:** Feature: A thick stem; What it does: loses less water; Why it helps: when rain is rare

**A correct setup:** Feature: Air spaces under the leaf; What it does: helps the leaf float; Why it helps: so it can reach light at the surface

**When it works:** “Air spaces help the leaf float so it can reach light at the surface.” A strong reason!

**Hints, one at a time:**

1. Look underneath the leaf.
2. Trapped air helps something stay on top of the water.
3. At the surface, the leaf can get light.

**Another way to picture it:** Ask “so what?” twice. It has air spaces. So what? It floats. So what? It gets light.

### Mystery plant B

Advanced mission (stage 6). Skill: Use a clue to predict. ID: `gr-predict-2`.

**Sprig says:** This plant has roots, a thick stem that holds water, and it’s in a pot today. Where might it grow wild?

**Player instruction:** Predict its habitat. Choose the most useful clue and decide how sure you can be.

- **My prediction:** Dry desert / Deep pond / Shady woodland
- **My best clue:** It is in a pot today / It has roots / A thick stem that holds water
- **How sure can I be?:** The clue suggests this / The clue proves this

**Starting setup:** My prediction: Shady woodland; My best clue: It has roots; How sure can I be?: The clue proves this

**A correct setup:** My prediction: Dry desert; My best clue: A thick stem that holds water; How sure can I be?: The clue suggests this

**When it works:** That’s real evidence. A stem that holds water suggests a dry habitat.

**Hints, one at a time:**

1. Being in a pot tells you where it is now, not where it grows wild.
2. Most plants have roots. Which clue is more special?
3. Stored water suggests a dry place. It does not prove it.

**Another way to picture it:** Ask of each clue: “Would this feature help more in one room than in the others?”

### The final display

Final challenge (stage 7). Skill: Match features to a habitat. ID: `gr-build-2`.

**Sprig says:** Visitors arrive in five minutes! The pond is deep and muddy. Build the whole plant this time.

**Player instruction:** Choose a stem, leaves and roots for a plant in the deep pond.

- **Stem:** Thin, dry stem / Thick stem that holds water / Long, bendy stalk
- **Leaves:** Broad, flat leaf / Small, thin spines / Broad leaf with air spaces beneath
- **Roots:** Wide roots near the surface / Roots anchored in mud

**Starting setup:** Stem: Thin, dry stem; Leaves: Broad, flat leaf; Roots: Wide roots near the surface

**A correct setup:** Stem: Long, bendy stalk; Leaves: Broad leaf with air spaces beneath; Roots: Roots anchored in mud

**When it works:** What a display! It is anchored in the mud and floating in the light.

**Hints, one at a time:**

1. Think about where the light is and where the mud is.
2. The plant needs a stalk that reaches the surface and a leaf that floats.
3. Roots anchored in mud hold it in place.

**Another way to picture it:** Draw the pond from the side. Start at the mud and work upwards, one part at a time.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Desert repairs

Advanced mission (stage 6). Skill: Match features to a habitat. ID: `gr-build-review`.

**Sprig says:** One desert plant is still wilting. Let’s give its model a fresh start.

**Player instruction:** Choose a stem, leaves and roots for a plant in the dry desert.

- **Stem:** Thin, dry stem / Thick stem that holds water / Long, bendy stalk
- **Leaves:** Broad, flat leaf / Small, thin spines / Broad leaf with air spaces beneath
- **Roots:** Wide roots near the surface / Roots anchored in mud

**Starting setup:** Stem: Thin, dry stem; Leaves: Broad leaf with air spaces beneath; Roots: Roots anchored in mud

**A correct setup:** Stem: Thick stem that holds water; Leaves: Small, thin spines; Roots: Wide roots near the surface

**When it works:** Saved! It can catch water, store it and lose very little.

**Hints, one at a time:**

1. Think: catch water, keep water, lose less water.
2. Wide roots catch it and a thick stem keeps it.
3. Spines lose less water than broad leaves.

**Another way to picture it:** Compare it with a leaky bucket. You need a way to fill it, and fewer leaks.

### The spines label

Advanced mission (stage 6). Skill: Explain how a feature helps. ID: `gr-explain-review`.

**Sprig says:** One more label to write. This one is about the cactus spines.

**Player instruction:** Build a reason that begins with the small, thin spines.

- **Feature:** A thick stem / Small, thin spines / Air spaces under the leaf
- **What it does:** stores water / helps the leaf float / loses less water
- **Why it helps:** when rain is rare / so it can reach light at the surface / when there is no light

**Starting setup:** Feature: Air spaces under the leaf; What it does: stores water; Why it helps: when there is no light

**A correct setup:** Feature: Small, thin spines; What it does: loses less water; Why it helps: when rain is rare

**When it works:** “Small, thin spines lose less water when rain is rare.” Label complete!

**Hints, one at a time:**

1. Spines are much smaller than broad leaves.
2. A smaller surface loses less water.
3. Losing less water helps when rain is rare.

**Another way to picture it:** Spread out a wet towel and scrunch up another. The spread-out one dries faster.

### Mystery plant C

Advanced mission (stage 6). Skill: Use a clue to predict. ID: `gr-predict-review`.

**Sprig says:** This one is green, it has roots and its long stalk reaches the surface.

**Player instruction:** Predict its habitat. Choose the most useful clue and decide how sure you can be.

- **My prediction:** Dry desert / Deep pond / Shady woodland
- **My best clue:** A long stalk that reaches the surface / It has roots / It is green
- **How sure can I be?:** The clue suggests this / The clue proves this

**Starting setup:** My prediction: Shady woodland; My best clue: It is green; How sure can I be?: The clue proves this

**A correct setup:** My prediction: Deep pond; My best clue: A long stalk that reaches the surface; How sure can I be?: The clue suggests this

**When it works:** Yes. A stalk that reaches the surface suggests deep water.

**Hints, one at a time:**

1. Which clue is about a certain kind of place?
2. The surface of what?
3. A long stalk suggests deep water. One clue is not proof.

**Another way to picture it:** Cover each clue in turn. Which one would you miss the most?

## Bonus mission

Unlocked when every skill is secure.

### The rocky ledge

Bonus mission (stage 8). Skill: Use a clue to predict. ID: `gr-bonus`.

**Sprig says:** A new plant has arrived! It’s not a cactus, but it has thick leaves that store water.

**Player instruction:** Predict its habitat. Choose the most useful clue and decide how sure you can be.

- **My prediction:** Dry desert / Deep pond / Shady woodland
- **My best clue:** It is green / It is in a pot today / Thick leaves that store water
- **How sure can I be?:** The clue suggests this / The clue proves this

**Starting setup:** My prediction: Deep pond; My best clue: It is in a pot today; How sure can I be?: The clue proves this

**A correct setup:** My prediction: Dry desert; My best clue: Thick leaves that store water; How sure can I be?: The clue suggests this

**When it works:** Clever! It isn’t a cactus, but storing water still suggests a dry habitat.

**Hints, one at a time:**

1. Different plants can have different ways of storing water.
2. When would stored water be useful?
3. Its leaves suggest a dry habitat.

**Another way to picture it:** Think about the job, not the plant’s name. Which room makes that job useful?

## Feedback for each misconception

- `runs-dry`: The plant ran out of water between showers. Which stem could hold some for later?
- `loses-water`: Broad leaves lose a lot of water in this heat. Which leaf type loses less?
- `misses-rain`: The shower only wet the top of the soil. Which roots would reach it?
- `too-short`: The leaf is stuck under the water. Which stem could reach the surface?
- `leaf-sinks`: The leaf did not stay up. What could be trapped beneath it to help?
- `drifts-away`: The plant drifted off. Which roots would hold it in the mud?
- `wrong-feature`: That reason starts with a different feature. Read the label again.
- `mismatched-benefit`: That feature does a different job. Look at what it is like, then what it could do.
- `mismatched-condition`: The feature and its job match. Now think about when that job matters most.
- `weak-clue`: That clue is true of many plants, or it only tells you where the plant is today. Find one that helps in a certain habitat.
- `wrong-habitat`: You picked a useful clue. Now ask where that feature would help the most.
- `overclaimed`: Your prediction fits the clue. But one feature can only suggest a habitat. It is not proof.

## Rewards and recap

- **Greenhouse Hero:** finish the mission.
- **Second Shoots:** solve a level after a test that did not work.
- **Plant Scientist:** make every skill secure.
- One seed is collected for each level.

- A habitat is where a living thing lives. Conditions such as water and light can differ.
- An adaptation is a feature that helps a living thing survive in its habitat. A plant does not choose it.
- A feature can suggest a habitat, but one clue does not prove it.
