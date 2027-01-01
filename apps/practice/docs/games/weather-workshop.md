# The Weather Workshop

Generated from `../../packages/game-engine/weather-workshop.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Science lab simulation
- **Setting:** A workshop in the clouds, where weather is made by hand.
- **Player role:** Weather maker
- **Guide:** Gale, a cheerful weather balloon with a basket full of tools
- **Mission:** Test materials and restart the water cycle.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Up here! I’m Gale, and this is the Weather Workshop.
>
> We make puddles, breezes and clouds. For that, we need to know our solids, liquids and gases.
>
> The rain machine has stopped. Learn how each material behaves, then get the water moving again.

## Educational mapping

| Skill                             | Learning objective                                                         | Mechanic                                                                     | Evidence                                                                    |
| --------------------------------- | -------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Compare solids, liquids and gases | Compare the shape, flow and compressibility of solids, liquids and gases.  | Set a scanner to match a material, and push a plunger into a sealed syringe. | All three properties match the material.                                    |
| Move water around the water cycle | Relate evaporation and condensation to drying puddles and the water cycle. | Set the weather for drying, make droplets and put the cycle in order.        | Chooses conditions that make water evaporate or condense when it is needed. |

## Scene

Each machine shows its result: particles in a jar, a plunger that stops when it cannot squash the contents, a towel with a drying clock, droplets on glass, and a landscape for the water cycle.

## Levels

### Scan the juice

Tutorial (stage 2). Skill: Compare solids, liquids and gases. ID: `ww-tutorial`.

**Gale says:** My scanner tells the workshop how a material behaves. Let’s set it for juice.

**Player instruction:** Set the scanner to describe juice in a sealed container.

- **Its shape:** Keeps its own shape / Takes the shape of the bottom of its container / Spreads out to fill its whole container
- **Can it flow?:** It flows / It does not flow
- **Can it be squashed?:** It can be squashed smaller / It cannot be squashed smaller

**Starting setup:** Its shape: Keeps its own shape; Can it flow?: It does not flow; Can it be squashed?: It can be squashed smaller

**A correct setup:** Its shape: Takes the shape of the bottom of its container; Can it flow?: It flows; Can it be squashed?: It cannot be squashed smaller

**When it works:** Scanned! Liquids flow and take the shape of their container, but they can’t be squashed.

**Hints, one at a time:**

1. Pour juice from a tall glass into a bowl. What happens to its shape?
2. It flows, so you can pour it.
3. The particles in a liquid are close together, so it cannot be squashed.

**Another way to picture it:** Think of a full, sealed bottle of water. Can you squeeze the water into half the space?

### The soggy towel

Guided exploration (stage 3). Skill: Move water around the water cycle. ID: `ww-guided`.

**Gale says:** This towel is dripping, and I need it in one hour. How can we make the water evaporate quickly?

**Player instruction:** Set the weather and hang the towel so it dries in one hour.

- **Warmth:** Cold / Mild / Hot
- **Wind:** Still air / Light breeze / Strong wind
- **Towel:** Folded up / Opened out

**Starting setup:** Warmth: Cold; Wind: Still air; Towel: Folded up

**A correct setup:** Warmth: Hot; Wind: Strong wind; Towel: Opened out

**When it works:** Dry in an hour! Warmth, wind and lots of open surface all helped.

**Hints, one at a time:**

1. Water evaporates faster when it is warm.
2. Moving air carries water vapour away.
3. A folded towel hides the wet parts. Open it out.

**Another way to picture it:** Think of the best day for drying washing. Is it cold and still, or warm and windy?

### Scan the air

Challenge (stage 4). Skill: Compare solids, liquids and gases. ID: `ww-scan-2`.

**Gale says:** You can’t see this one, but it’s in the jar. It’s air!

**Player instruction:** Set the scanner to describe air in a sealed container.

- **Its shape:** Keeps its own shape / Takes the shape of the bottom of its container / Spreads out to fill its whole container
- **Can it flow?:** It flows / It does not flow
- **Can it be squashed?:** It can be squashed smaller / It cannot be squashed smaller

**Starting setup:** Its shape: Takes the shape of the bottom of its container; Can it flow?: It does not flow; Can it be squashed?: It cannot be squashed smaller

**A correct setup:** Its shape: Spreads out to fill its whole container; Can it flow?: It flows; Can it be squashed?: It can be squashed smaller

**When it works:** Perfect. A gas fills its container, flows and can be squashed.

**Hints, one at a time:**

1. Air does not stay at the bottom of the jar.
2. A gas spreads out until it fills all the space.
3. There are big spaces between the particles, so they can be pushed closer.

**Another way to picture it:** Blow up a balloon in your mind. The air reaches every part, and you can squeeze it.

### Droplets on demand

Challenge (stage 4). Skill: Move water around the water cycle. ID: `ww-mirror`.

**Gale says:** I need tiny drops of water on this glass, but I’m not allowed to pour any on.

**Player instruction:** Choose the air and set the temperature of the glass so droplets form on it. The glass needs to be 10 °C or colder.

- **Air:** Dry air / Air full of water vapour
- **Glass temperature:** 5 to 50 °C in steps of 5

**Starting setup:** Air: Dry air; Glass temperature: 50 °C

**A correct setup:** Air: Air full of water vapour; Glass temperature: 5 °C

**When it works:** Look at those drops! Water vapour cooled on the glass and condensed.

**Hints, one at a time:**

1. The water has to come from somewhere. Which air has water in it?
2. Water vapour turns back into liquid when it cools.
3. Use air full of water vapour and a cold glass.

**Another way to picture it:** Think of a cold drink on a warm day. The outside gets wet, even though nothing has spilt.

### The springy seat

Challenge (stage 4). Skill: Compare solids, liquids and gases. ID: `ww-syringe`.

**Gale says:** My workshop chair needs a springy cushion. I’ll use a sealed syringe with 20 millilitres inside.

**Player instruction:** Choose what to seal inside, then push the plunger so it takes up exactly 10 ml.

- **Seal inside:** Water / Wooden block / Air
- **Push the plunger to:** 5 to 20 ml in steps of 5

**Starting setup:** Seal inside: Water; Push the plunger to: 20 ml

**A correct setup:** Seal inside: Air; Push the plunger to: 10 ml

**When it works:** Boing! Air can be squashed from 20 ml to 10 ml, so it makes a springy seat.

**Hints, one at a time:**

1. Only one of these can be squashed into a smaller space.
2. Solids and liquids have particles that are already close together.
3. Seal in air, then push the plunger to 10 ml.

**Another way to picture it:** Imagine a crowded lift and an empty hall. Where could people squeeze closer together?

### Restart the rain machine

Problem-solving mission (stage 5). Skill: Move water around the water cycle. ID: `ww-loop`.

**Gale says:** The rain machine has three stages, and they’re all in a muddle.

**Player instruction:** The Sun is warming the sea. Put the next three stages in order.

- **Stage 1:** Water evaporates / Water vapour condenses / Rain falls / Rivers carry water to the sea
- **Stage 2:** Water evaporates / Water vapour condenses / Rain falls / Rivers carry water to the sea
- **Stage 3:** Water evaporates / Water vapour condenses / Rain falls / Rivers carry water to the sea

**Starting setup:** Stage 1: Rain falls; Stage 2: Water evaporates; Stage 3: Water vapour condenses

**A correct setup:** Stage 1: Water evaporates; Stage 2: Water vapour condenses; Stage 3: Rain falls

**When it works:** The machine is running! Evaporate, condense, then rain.

**Hints, one at a time:**

1. Warm water at the surface of the sea changes state first.
2. High up, the air is cooler. What happens to the water vapour there?
3. Clouds must form before rain can fall.

**Another way to picture it:** Follow one drop. Up it goes, it cools down, then down it comes.

### The sand puzzle

Advanced mission (stage 6). Skill: Compare solids, liquids and gases. ID: `ww-scan-3`.

**Gale says:** Sand pours like water. Does that make it a liquid? Let’s scan just one grain.

**Player instruction:** Set the scanner to describe one grain of sand.

- **Its shape:** Keeps its own shape / Takes the shape of the bottom of its container / Spreads out to fill its whole container
- **Can it flow?:** It flows / It does not flow
- **Can it be squashed?:** It can be squashed smaller / It cannot be squashed smaller

**Starting setup:** Its shape: Takes the shape of the bottom of its container; Can it flow?: It flows; Can it be squashed?: It can be squashed smaller

**A correct setup:** Its shape: Keeps its own shape; Can it flow?: It does not flow; Can it be squashed?: It cannot be squashed smaller

**When it works:** Sand is a solid. It pours because it is lots of tiny solid grains.

**Hints, one at a time:**

1. Imagine one grain under a magnifying glass. It looks like a tiny rock.
2. Does one grain change shape when you move it to another pot?
3. A single grain keeps its shape and does not flow.

**Another way to picture it:** A box of marbles pours too, but each marble is still a hard, solid ball.

### The mystery of the mist

Final challenge (stage 7). Skill: Move water around the water cycle. ID: `ww-final`.

**Gale says:** A grown-up is boiling the kettle. What’s in the clear gap by the spout, in the white mist and on the cold window?

**Player instruction:** Label the water in all three places.

- **Clear gap by the spout:** Invisible water vapour (gas) / Tiny drops of liquid water / Solid ice
- **White mist:** Invisible water vapour (gas) / Tiny drops of liquid water / Solid ice
- **Cold window:** Invisible water vapour (gas) / Tiny drops of liquid water / Solid ice

**Starting setup:** Clear gap by the spout: Tiny drops of liquid water; White mist: Invisible water vapour (gas); Cold window: Solid ice

**A correct setup:** Clear gap by the spout: Invisible water vapour (gas); White mist: Tiny drops of liquid water; Cold window: Tiny drops of liquid water

**When it works:** Mystery solved! The mist is tiny liquid drops, just like a cloud.

**Hints, one at a time:**

1. Can you see a gas such as water vapour?
2. If you can see the white mist, it cannot be invisible water vapour.
3. The clear gap is water vapour. When it cools, it turns into tiny drops.

**Another way to picture it:** You can see your breath on a cold day because tiny drops form in the air.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Scan the oil

Challenge (stage 4). Skill: Compare solids, liquids and gases. ID: `ww-properties-review`.

**Gale says:** One more scan. This is cooking oil. It’s thick, but how does it behave?

**Player instruction:** Set the scanner to describe cooking oil in a sealed container.

- **Its shape:** Keeps its own shape / Takes the shape of the bottom of its container / Spreads out to fill its whole container
- **Can it flow?:** It flows / It does not flow
- **Can it be squashed?:** It can be squashed smaller / It cannot be squashed smaller

**Starting setup:** Its shape: Spreads out to fill its whole container; Can it flow?: It does not flow; Can it be squashed?: It can be squashed smaller

**A correct setup:** Its shape: Takes the shape of the bottom of its container; Can it flow?: It flows; Can it be squashed?: It cannot be squashed smaller

**When it works:** Oil is a liquid. Thick liquids flow slowly, but they still flow.

**Hints, one at a time:**

1. Tip the bottle. Does the oil keep its shape?
2. It flows slowly, but it still flows.
3. It behaves like juice.

**Another way to picture it:** Think of honey on toast. It’s slow, but it spreads.

### Round we go again

Challenge (stage 4). Skill: Move water around the water cycle. ID: `ww-cycle-review`.

**Gale says:** Rain is falling on the hills this time. What happens after that?

**Player instruction:** Start with the rain on the hills. Put the next three stages in order.

- **Stage 1:** Water evaporates / Water vapour condenses / Rain falls / Rivers carry water to the sea
- **Stage 2:** Water evaporates / Water vapour condenses / Rain falls / Rivers carry water to the sea
- **Stage 3:** Water evaporates / Water vapour condenses / Rain falls / Rivers carry water to the sea

**Starting setup:** Stage 1: Water vapour condenses; Stage 2: Rain falls; Stage 3: Rivers carry water to the sea

**A correct setup:** Stage 1: Rivers carry water to the sea; Stage 2: Water evaporates; Stage 3: Water vapour condenses

**When it works:** It’s a cycle, so you can start anywhere and still go round.

**Hints, one at a time:**

1. Water runs downhill.
2. At the sea, the Sun warms the water.
3. Water vapour rises and cools at the end.

**Another way to picture it:** Draw a circle in the air: hills, sea, sky, and back again.

## Bonus mission

Unlocked when every skill is secure.

### The winter wash

Bonus mission (stage 8). Skill: Move water around the water cycle. ID: `ww-bonus`.

**Gale says:** It’s a cold day, and the heater is off. Can we still dry the towel in three hours?

**Player instruction:** The weather stays cold. Set the wind and hang the towel so it dries in three hours.

- **Warmth:** Cold / Mild / Hot
- **Wind:** Still air / Light breeze / Strong wind
- **Towel:** Folded up / Opened out

**Starting setup:** Warmth: Hot; Wind: Still air; Towel: Folded up

**A correct setup:** Warmth: Cold; Wind: Strong wind; Towel: Opened out

**When it works:** Dry! Water can evaporate on a cold day too, especially when it is windy.

**Hints, one at a time:**

1. We cannot use warmth, so use the other two helpers.
2. Strong wind carries water vapour away.
3. Open the towel out as well.

**Another way to picture it:** Puddles dry up in winter as well. It just takes longer without wind.

## Feedback for each misconception

- `shape`: The shape setting does not match. Does this material keep its own shape, take the shape of the container, or spread out to fill it all?
- `flow`: Check whether it flows. Could you pour just this material from one pot to another?
- `squash`: Check the squash setting. Only gases have big spaces between their particles, so only gases squash easily.
- `cannot-squash`: The plunger would not move. The particles in solids and liquids are already close together.
- `plunger`: You chose the right material. Now push the plunger to the mark in the instructions.
- `dry-cold`: It is still damp. Water evaporates more slowly when it is cooler.
- `dry-still`: It is still damp. The air around the towel is full of water vapour, and nothing is moving it away quickly.
- `dry-folded`: The outside is dry, but the folds are wet. Water evaporates from surfaces that touch the air.
- `not-cold`: Today’s weather has to stay cold. Which other two things can help?
- `no-vapour`: No drops formed, because dry air has very little water vapour in it to condense.
- `glass-warm`: The glass was too warm, so the water stayed as vapour. Vapour has to cool to condense.
- `cycle-order`: The machine got stuck. Follow one drop of water from where it is now. What must happen before the next stage can start?
- `mist-gas`: Water vapour is invisible. If you can see white mist, you are seeing something else.
- `form`: Look at that label again. Water vapour leaves the kettle, then cools and turns into liquid drops.

## Rewards and recap

- **Weather Maker:** finish the mission.
- **Try-again Breeze:** solve a level after a test that did not work.
- **Water Cycle Expert:** make every skill secure.
- One raindrop is collected for each level.

- Solids keep their shape. Liquids take the shape of their container. Gases spread out to fill it.
- Gases can be squashed, because there are big spaces between their particles.
- Water evaporates, condenses into clouds and falls as rain, again and again.
