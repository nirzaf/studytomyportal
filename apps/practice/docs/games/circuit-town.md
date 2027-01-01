# Lights On in Circuit Town

Generated from `../../packages/game-engine/circuit-town.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Circuit-building simulation
- **Setting:** A tiny model town on a tabletop, powered by safe 1.5-volt cells.
- **Player role:** Town electrician
- **Guide:** Lumi, a firefly who loves things that glow
- **Mission:** Build complete circuits and light up the town for the festival.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Bzz! I’m Lumi. Welcome to Circuit Town, a model town on a table.
>
> The Festival of Lights starts at sunset, and nothing is glowing except me!
>
> We’ll use small, safe cells. Never do experiments with the sockets on your wall.

## Educational mapping

| Skill                          | Learning objective                                                                                  | Mechanic                                                                 | Evidence                                                                 |
| ------------------------------ | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------ |
| Build and mend circuits        | Build complete series circuits and diagnose breaks or open switches.                                | Set the cells, lamps, switch and connecting piece, then switch on.       | The loop is complete and the lamp has the brightness that was asked for. |
| Test conductors and insulators | Test electrical conductors (metals) and insulators (plastic, wood, rubber, glass).                  | Predict what each object does in a test circuit, and design a safe wire. | Every prediction matches the test lamp.                                  |
| Use electricity safely         | Identify appliances that change electricity to light, heat, sound or movement, and practise safety. | Pick an appliance for a job and a safe way to use it.                    | The appliance does the job and the action is safe.                       |

## Scene

The circuit is drawn with its cells, lamps, switch and connecting piece. A glow meter shows a simple model: cells shared between lamps. There is no glow if there is a gap or an insulator.

## Levels

### The first street lamp

Tutorial (stage 2). Skill: Build and mend circuits. ID: `ct-tutorial`.

**Lumi says:** One lamp, one loop. Electricity can only flow if the loop has no gaps.

**Player instruction:** Fill the gap and set the switch so the glow meter reads 1.

- **Switch:** Open / Closed
- **Fill the gap with:** Plastic straw / Copper wire / Dry wooden stick / Rubber band / Glass rod

**Starting setup:** Switch: Open; Fill the gap with: Plastic straw

**A correct setup:** Switch: Closed; Fill the gap with: Copper wire

**When it works:** It’s glowing! The loop is complete, so electricity can flow all the way round.

**Hints, one at a time:**

1. Follow the loop with your finger. Where does it stop?
2. An open switch leaves a gap, just like a missing wire.
3. Close the switch and fill the gap with something made of metal.

**Another way to picture it:** Think of a toy train track. If one piece is missing, the train cannot get round.

### The testing table

Guided exploration (stage 3). Skill: Test conductors and insulators. ID: `ct-guided`.

**Lumi says:** I found these three things. Which of them will let electricity through?

**Player instruction:** Predict what each object does. The test lamp will check.

- **Steel key:** Conducts / Insulates
- **Plastic ruler:** Conducts / Insulates
- **Copper wire:** Conducts / Insulates

**Starting setup:** Steel key: Insulates; Plastic ruler: Conducts; Copper wire: Insulates

**A correct setup:** Steel key: Conducts; Plastic ruler: Insulates; Copper wire: Conducts

**When it works:** All three are right. The metal ones conduct, and the plastic one insulates.

**Hints, one at a time:**

1. What is each object made of?
2. Metals conduct electricity well.
3. Steel and copper are metals. Plastic is not.

**Another way to picture it:** Ask one question about each object: “Is it metal?”

### The dark cupboard

Challenge (stage 4). Skill: Use electricity safely. ID: `ct-home-1`.

**Lumi says:** I’ve dropped my map in the cupboard under the stairs. My glow isn’t bright enough!

**Player instruction:** Choose something that gives light, and the safe way to use it.

- **Appliance:** Torch / Toaster / Radio / Fan
- **What to do:** Use wet hands / Pull the plug out by its cable / Dry your hands first

**Starting setup:** Appliance: Toaster; What to do: Use wet hands

**A correct setup:** Appliance: Torch; What to do: Dry your hands first

**When it works:** Found it! A torch gives light, and dry hands are safe hands.

**Hints, one at a time:**

1. What do we need more of in a dark cupboard?
2. A torch changes electricity into light.
3. Water and electricity are dangerous together, so think about your hands.

**Another way to picture it:** Ask two questions: “What do I need?” and “Could this hurt anyone?”

### A brighter bandstand

Challenge (stage 4). Skill: Build and mend circuits. ID: `ct-circuit-2`.

**Lumi says:** The band needs an extra-bright lamp. With one cell and one lamp, my glow meter reads 1.

**Player instruction:** Make the glow meter read 2.

- **Cells:** 0 to 3 in steps of 1
- **Switch:** Open / Closed
- **Fill the gap with:** Rubber band / Steel spoon / Glass rod

**Starting setup:** Cells: 1; Switch: Open; Fill the gap with: Rubber band

**A correct setup:** Cells: 2; Switch: Closed; Fill the gap with: Steel spoon

**When it works:** Dazzling! Two cells and one lamp make a brighter light.

**Hints, one at a time:**

1. Something in the loop pushes the electricity round. What if there were more of it?
2. Two cells give a bigger push than one.
3. Use two cells, close the switch and fill the gap with metal.

**Another way to picture it:** Imagine one friend pushing a swing, and then two friends pushing together.

### A safe new wire

Challenge (stage 4). Skill: Test conductors and insulators. ID: `ct-wire-1`.

**Lumi says:** We’ve run out of wire, so let’s make some. The inside and the outside have different jobs.

**Player instruction:** Choose a material for the inside of the wire and one for the outside, so it works and is safe to touch.

- **Inside of the wire:** Rubber band / Glass rod / Copper wire / Dry wooden stick
- **Outside of the wire:** Aluminium foil / Steel spoon / Plastic straw / Steel key

**Starting setup:** Inside of the wire: Rubber band; Outside of the wire: Aluminium foil

**A correct setup:** Inside of the wire: Copper wire; Outside of the wire: Plastic straw

**When it works:** A perfect wire. Copper carries the electricity, and plastic keeps hands safe.

**Hints, one at a time:**

1. The inside has to carry electricity.
2. The outside has to stop electricity from reaching your hands.
3. You need metal inside and plastic outside.

**Another way to picture it:** Think of a hot drink in a cup with a sleeve. One part does the job, and the other protects you.

### Two lamps on the bridge

Problem-solving mission (stage 5). Skill: Build and mend circuits. ID: `ct-circuit-3`.

**Lumi says:** I added a second lamp to this loop, and now they’re both dim!

**Player instruction:** This loop has two lamps. Make the glow meter read 1 again.

- **Cells:** 0 to 3 in steps of 1
- **Switch:** Open / Closed
- **Fill the gap with:** Dry wooden stick / Aluminium foil / Plastic straw

**Starting setup:** Cells: 1; Switch: Open; Fill the gap with: Dry wooden stick

**A correct setup:** Cells: 2; Switch: Closed; Fill the gap with: Aluminium foil

**When it works:** Just right! Two cells for two lamps gives a normal glow.

**Hints, one at a time:**

1. Two lamps in one loop share the push from the cells.
2. If one cell suits one lamp, how many cells suit two?
3. Use two cells. Then check the switch and the gap.

**Another way to picture it:** Share two biscuits between two friends, and they get one each.

### The stuck toast

Advanced mission (stage 6). Skill: Use electricity safely. ID: `ct-home-2`.

**Lumi says:** The baker wants warm toast, but a slice is stuck. Please be careful!

**Player instruction:** Choose the appliance that gives heat, and the safe thing to do about the stuck toast.

- **Appliance:** Torch / Toaster / Radio / Fan
- **What to do:** Poke a fork in to get toast out / Switch off, unplug and ask an adult / Stand a drink on top of it

**Starting setup:** Appliance: Fan; What to do: Poke a fork in to get toast out

**A correct setup:** Appliance: Toaster; What to do: Switch off, unplug and ask an adult

**When it works:** Safe and sound. A metal fork could have carried electricity to your hand.

**Hints, one at a time:**

1. Which appliance turns electricity into heat?
2. A fork is metal. What do metals do?
3. Always switch off and unplug first, and let an adult help.

**Another way to picture it:** Remember the testing table. Would a fork light the lamp?

### The festival switch-on

Final challenge (stage 7). Skill: Test conductors and insulators. ID: `ct-final`.

**Lumi says:** The last box of parts! Sort it, and we can light the whole town.

**Player instruction:** Predict what all four objects do in the test circuit.

- **Aluminium foil:** Conducts / Insulates
- **Glass rod:** Conducts / Insulates
- **Steel spoon:** Conducts / Insulates
- **Dry wooden stick:** Conducts / Insulates

**Starting setup:** Aluminium foil: Insulates; Glass rod: Conducts; Steel spoon: Insulates; Dry wooden stick: Conducts

**A correct setup:** Aluminium foil: Conducts; Glass rod: Insulates; Steel spoon: Conducts; Dry wooden stick: Insulates

**When it works:** Every street is glowing. Happy Festival of Lights!

**Hints, one at a time:**

1. Think about the material, not the shape or the size.
2. Foil looks thin, but what is it made of?
3. Two of these are metal and two are not.

**Another way to picture it:** Make two piles: “metal” and “not metal”. Then label each pile.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### The clock-tower lamp

Challenge (stage 4). Skill: Build and mend circuits. ID: `ct-circuits-review`.

**Lumi says:** The clock tower is dark. Something in this loop is wrong, maybe more than one thing.

**Player instruction:** Make the glow meter read 1.

- **Cells:** 0 to 3 in steps of 1
- **Switch:** Open / Closed
- **Fill the gap with:** Plastic ruler / Glass rod / Steel key

**Starting setup:** Cells: 0; Switch: Open; Fill the gap with: Plastic ruler

**A correct setup:** Cells: 1; Switch: Closed; Fill the gap with: Steel key

**When it works:** Fixed! You checked each part of the loop.

**Hints, one at a time:**

1. Check the cells, the switch and the gap, one at a time.
2. With no cell, there is nothing to push the electricity.
3. One cell, a closed switch and a metal piece will do it.

**Another way to picture it:** Be a detective. Start at the cell and go all the way round.

### Three more objects

Challenge (stage 4). Skill: Test conductors and insulators. ID: `ct-materials-review`.

**Lumi says:** Let’s test three more things from my pocket.

**Player instruction:** Predict what each object does in the test circuit.

- **Rubber band:** Conducts / Insulates
- **Steel key:** Conducts / Insulates
- **Dry wooden stick:** Conducts / Insulates

**Starting setup:** Rubber band: Conducts; Steel key: Insulates; Dry wooden stick: Conducts

**A correct setup:** Rubber band: Insulates; Steel key: Conducts; Dry wooden stick: Insulates

**When it works:** Right again. Only the metal key let electricity through.

**Hints, one at a time:**

1. Ask what each one is made of.
2. Rubber and wood are not metals.
3. Only one of these three conducts.

**Another way to picture it:** Metals say “come through”. Plastic, wood, rubber and glass say “stop”.

### Music in the square

Challenge (stage 4). Skill: Use electricity safely. ID: `ct-home-review`.

**Lumi says:** It’s too quiet in the square. Let’s have some music!

**Player instruction:** Choose the appliance that gives sound, and the safe way to use it.

- **Appliance:** Torch / Toaster / Radio / Fan
- **What to do:** Stand a drink on top of it / Use wet hands / Keep water well away from it

**Starting setup:** Appliance: Torch; What to do: Stand a drink on top of it

**A correct setup:** Appliance: Radio; What to do: Keep water well away from it

**When it works:** Lovely music, and everyone is safe.

**Hints, one at a time:**

1. Which appliance would you listen to?
2. Think about what a spilt drink could do.
3. Water and mains electricity must stay apart.

**Another way to picture it:** Close your eyes and listen. Which of the four could you hear a song from?

## Bonus mission

Unlocked when every skill is secure.

### The grand arch

Bonus mission (stage 8). Skill: Build and mend circuits. ID: `ct-bonus`.

**Lumi says:** The arch has room for up to three lamps and three cells. Can you design it?

**Player instruction:** Choose the cells and lamps, and make the glow meter read 3.

- **Cells:** 0 to 3 in steps of 1
- **Lamps:** 1 to 3 in steps of 1
- **Switch:** Open / Closed
- **Fill the gap with:** Plastic straw / Copper wire

**Starting setup:** Cells: 1; Lamps: 3; Switch: Open; Fill the gap with: Plastic straw

**A correct setup:** Cells: 3; Lamps: 1; Switch: Closed; Fill the gap with: Copper wire

**When it works:** What an arch! Three cells and one lamp give the brightest light of all.

**Hints, one at a time:**

1. More lamps in the loop make each one dimmer.
2. If three cells share between three lamps, each lamp only has a normal glow.
3. Give all three cells to a single lamp.

**Another way to picture it:** Three biscuits for three friends is one each. Who gets three biscuits?

## Feedback for each misconception

- `no-cell`: There is no cell in the loop, so nothing pushes the electricity round.
- `open-switch`: The switch is open, and that leaves a gap. Electricity needs a loop with no gaps.
- `insulator`: The loop looks complete, but that piece is an insulator, so electricity cannot get through it.
- `dim`: It works, but the glow is too dim. Think about how many cells there are for the lamps in this loop.
- `bright`: It works, but the glow is brighter than we need. Try fewer cells for these lamps.
- `metal-conducts`: The test lamp lit up for an object you marked as an insulator. What is that object made of?
- `blocks-electricity`: The test lamp stayed off for an object you marked as a conductor. Which kinds of material block electricity?
- `core`: Electricity cannot travel through the inside of this wire. Choose a conductor for the middle.
- `sleeve`: This wire works, but it is not safe to touch. The outside must be an insulator.
- `wrong-output`: That appliance changes electricity into something else. What does this job need: light, heat, sound or movement?
- `cable`: Stop! Pulling the cable can break it and leave bare wires that could give someone an electric shock. Hold the plug, never the cable.
- `unsafe`: Stop! That could give someone an electric shock. Water, wet hands and metal tools must stay away from mains electricity.

## Rewards and recap

- **Festival Electrician:** finish the mission.
- **Spark of Persistence:** solve a level after a test that did not work.
- **Circuit Expert:** make every skill secure.
- One tiny lantern is collected for each level.

- Electricity flows only when a circuit is a complete loop with a cell.
- More cells make a lamp brighter. More lamps in the same loop make each one dimmer.
- Metals conduct electricity. Plastic, rubber, glass and dry wood are insulators.
