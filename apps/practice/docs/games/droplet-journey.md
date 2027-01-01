# Dew’s Great Journey

Generated from `../../packages/game-engine/droplet-journey.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Adventure and simulation
- **Setting:** A small world with a snowy peak, a sunny pool and a wide sky, all joined by the changes of state.
- **Player role:** Weather guide
- **Guide:** Dew, a curious water character who can be solid, liquid or gas
- **Mission:** Guide Dew around the world by choosing the right changes of state.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Hello! I’m Dew, and I’m made of water. Sometimes I’m ice, sometimes I flow, and sometimes nobody can see me at all.
>
> I want to visit the snowy peak, the sunny pool and the open sky. To travel, I have to change state.
>
> You control the warming and cooling. Will you be my weather guide?

## Educational mapping

| Skill                       | Learning objective                                                                         | Mechanic                                                         | Evidence                                         |
| --------------------------- | ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------- | ------------------------------------------------ |
| Spot solid, liquid and gas  | Identify water as a solid, a liquid or a gas.                                              | Match three sightings of water to the right place on the map.    | Sorts all three sightings on the first test.     |
| Name each change of state   | Name melting, freezing, evaporation and condensation using the starting and ending states. | Choose warming or cooling, then name the change it causes.       | Matches the energy change and the name together. |
| Link changes into a journey | Name melting, freezing, evaporation and condensation using the starting and ending states. | Plan a route where every change begins where the last one ended. | Plans a complete route that Dew can follow.      |

## Scene

Three places on a map: snowy peak for solid, pool for liquid and open sky for gas, with no cloud because clouds are liquid drops. Dew changes shape and moves along the arrows. Particle dots show the state: packed in rows, close together, or spread apart.

## Levels

### Wake up, Dew

Tutorial (stage 2). Skill: Name each change of state. ID: `dj-tutorial`.

**Dew says:** Brrr! I’m ice, stuck to a snowy rock. I want to flow down to the stream.

**Player instruction:** Turn Dew from a solid into a liquid. Choose warm or cool, then name the change.

- **Weather:** Warm Dew up / Cool Dew down
- **Name of the change:** Melting / Freezing / Evaporation / Condensation

**Starting setup:** Weather: Cool Dew down; Name of the change: Freezing

**A correct setup:** Weather: Warm Dew up; Name of the change: Melting

**When it works:** I’m flowing! Warming changed solid ice into liquid water. That’s melting.

**Hints, one at a time:**

1. What happens to an ice cube in a warm room?
2. Choose warming.
3. Solid to liquid is called melting.

**Another way to picture it:** Picture an ice lolly on a hot day. It drips because it is melting.

### The frozen slide

Guided exploration (stage 3). Skill: Name each change of state. ID: `dj-guided`.

**Dew says:** I’m a puddle by the slide, and it’s getting colder. I’d like to be ice again.

**Player instruction:** Turn Dew from a liquid into a solid.

- **Weather:** Warm Dew up / Cool Dew down
- **Name of the change:** Melting / Freezing / Evaporation / Condensation

**Starting setup:** Weather: Warm Dew up; Name of the change: Evaporation

**A correct setup:** Weather: Cool Dew down; Name of the change: Freezing

**When it works:** Solid again! Cooling changed liquid water into ice. That’s freezing.

**Hints, one at a time:**

1. This change goes the opposite way to melting.
2. Choose cooling.
3. Liquid to solid is called freezing.

**Another way to picture it:** Think of filling an ice-cube tray. The water goes in as a liquid and comes out solid.

### Where is Dew?

Challenge (stage 4). Skill: Spot solid, liquid and gas. ID: `dj-states-1`.

**Dew says:** I’ve left clues around the kitchen. Can you tell what state I’m in?

**Player instruction:** Choose solid, liquid or gas for each clue.

- **Water filling the shape of a jug:** Solid / Liquid / Gas
- **Invisible water mixed with the air:** Solid / Liquid / Gas
- **A hard ice cube on a plate:** Solid / Liquid / Gas

**Starting setup:** Water filling the shape of a jug: Solid; Invisible water mixed with the air: Solid; A hard ice cube on a plate: Solid

**A correct setup:** Water filling the shape of a jug: Liquid; Invisible water mixed with the air: Gas; A hard ice cube on a plate: Solid

**When it works:** You found me three times. Ice is solid, flowing water is liquid and invisible vapour is gas.

**Hints, one at a time:**

1. Ask whether the water keeps its own shape, flows or cannot be seen.
2. A solid keeps its own shape. A liquid takes the shape of its container.
3. Water you cannot see, mixed with the air, is a gas.

**Another way to picture it:** Solid: you can pick it up and it keeps its shape. Liquid: you can pour it. Gas: it spreads out in the air.

### The shrinking puddle

Challenge (stage 4). Skill: Name each change of state. ID: `dj-changes-1`.

**Dew says:** I’m a puddle in the sunshine. I’m not boiling, but there is less of me every hour!

**Player instruction:** Turn Dew from a liquid into a gas.

- **Weather:** Warm Dew up / Cool Dew down
- **Name of the change:** Melting / Freezing / Evaporation / Condensation

**Starting setup:** Weather: Cool Dew down; Name of the change: Melting

**A correct setup:** Weather: Warm Dew up; Name of the change: Evaporation

**When it works:** Up I go! Water evaporated from the surface, and the puddle never had to boil.

**Hints, one at a time:**

1. Dew is leaving the surface of the puddle and mixing with the air.
2. The sunshine is warming the puddle.
3. Liquid to gas at the surface is called evaporation.

**Another way to picture it:** Think of wet hair drying. The water has not vanished. It has gone into the air.

### From the peak to the sky

Problem-solving mission (stage 5). Skill: Link changes into a journey. ID: `dj-routes-1`.

**Dew says:** I’m ice on the snowy peak. Can you plan my trip to the sky?

**Player instruction:** Plan two changes to take Dew from solid to gas.

- **Change 1:** Melting / Freezing / Evaporation / Condensation
- **Change 2:** Melting / Freezing / Evaporation / Condensation

**Starting setup:** Change 1: Evaporation; Change 2: Melting

**A correct setup:** Change 1: Melting; Change 2: Evaporation

**When it works:** Solid, liquid, gas! I melted, then evaporated into the air.

**Hints, one at a time:**

1. Dew has to become a liquid first.
2. The second change must begin with a liquid.
3. Melt first, then evaporate.

**Another way to picture it:** Draw three stepping stones: solid, liquid, gas. Move Dew one stone at a time.

### Tricky sightings

Problem-solving mission (stage 5). Skill: Spot solid, liquid and gas. ID: `dj-states-2`.

**Dew says:** These are harder. Look closely, because I like to hide!

**Player instruction:** Choose solid, liquid or gas for each clue.

- **Drops on the outside of a cold glass:** Solid / Liquid / Gas
- **Hard frost on a window:** Solid / Liquid / Gas
- **Invisible vapour above a drying puddle:** Solid / Liquid / Gas

**Starting setup:** Drops on the outside of a cold glass: Gas; Hard frost on a window: Gas; Invisible vapour above a drying puddle: Gas

**A correct setup:** Drops on the outside of a cold glass: Liquid; Hard frost on a window: Solid; Invisible vapour above a drying puddle: Gas

**When it works:** Frost is solid, the drops are liquid and the vapour is a gas. Great detective work!

**Hints, one at a time:**

1. Frost is made of tiny pieces of ice.
2. Drops can run down the glass, so they flow.
3. If water is above a drying puddle and you cannot see it, it is a gas.

**Another way to picture it:** Touch test: frost feels hard and cold, drops wet your finger, and you cannot see or hold water vapour.

### The mystery drops

Advanced mission (stage 6). Skill: Name each change of state. ID: `dj-changes-2`.

**Dew says:** I’m invisible in the air. There’s a cold glass on the table, and nobody has spilled a drop.

**Player instruction:** Turn Dew from a gas into a liquid on the outside of the glass.

- **Weather:** Warm Dew up / Cool Dew down
- **Name of the change:** Melting / Freezing / Evaporation / Condensation

**Starting setup:** Weather: Warm Dew up; Name of the change: Evaporation

**A correct setup:** Weather: Cool Dew down; Name of the change: Condensation

**When it works:** Plip! The cold glass cooled the air, and I condensed into drops. I didn’t leak through the glass.

**Hints, one at a time:**

1. The water starts in the air next to the glass.
2. The cold glass cools that air.
3. Gas to liquid is called condensation.

**Another way to picture it:** Think of a bathroom mirror after a bath. Vapour in the air meets a cool surface and turns to drops.

### The grand journey

Final challenge (stage 7). Skill: Link changes into a journey. ID: `dj-routes-2`.

**Dew says:** This is the big one! I start as ice, fly through the sky and land as a raindrop.

**Player instruction:** Plan three changes to take Dew from solid to gas, then back to liquid.

- **Change 1:** Melting / Freezing / Evaporation / Condensation
- **Change 2:** Melting / Freezing / Evaporation / Condensation
- **Change 3:** Melting / Freezing / Evaporation / Condensation

**Starting setup:** Change 1: Freezing; Change 2: Condensation; Change 3: Melting

**A correct setup:** Change 1: Melting; Change 2: Evaporation; Change 3: Condensation

**When it works:** What a trip! I melted, evaporated and then condensed. I was water the whole time.

**Hints, one at a time:**

1. Begin with a change that starts from a solid.
2. Dew needs to be a gas after the second change.
3. The last change is gas to liquid.

**Another way to picture it:** Say the states out loud: solid, liquid, gas, liquid. Then name the change between each pair.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### More hiding places

Problem-solving mission (stage 5). Skill: Spot solid, liquid and gas. ID: `dj-states-review`.

**Dew says:** I’ve found three new hiding places. Ready to look again?

**Player instruction:** Choose solid, liquid or gas for each clue.

- **White mist you can see above a kettle:** Solid / Liquid / Gas
- **An icicle hanging from a roof:** Solid / Liquid / Gas
- **Water vapour in the air around you:** Solid / Liquid / Gas

**Starting setup:** White mist you can see above a kettle: Gas; An icicle hanging from a roof: Liquid; Water vapour in the air around you: Solid

**A correct setup:** White mist you can see above a kettle: Liquid; An icicle hanging from a roof: Solid; Water vapour in the air around you: Gas

**When it works:** You got them all. Mist looks like a gas, but it is lots of tiny liquid drops.

**Hints, one at a time:**

1. Water vapour is invisible. If you can see mist, you are seeing tiny drops.
2. An icicle keeps its shape.
3. Mist is liquid, the icicle is solid and the vapour is a gas.

**Another way to picture it:** Ask: can I see it? If water in the air is truly a gas, you cannot see it.

### Washing day

Advanced mission (stage 6). Skill: Name each change of state. ID: `dj-changes-review`.

**Dew says:** I’m soaked into a wet T-shirt on the washing line. It’s a warm day.

**Player instruction:** Turn Dew from a liquid into a gas so the T-shirt can dry.

- **Weather:** Warm Dew up / Cool Dew down
- **Name of the change:** Melting / Freezing / Evaporation / Condensation

**Starting setup:** Weather: Cool Dew down; Name of the change: Condensation

**A correct setup:** Weather: Warm Dew up; Name of the change: Evaporation

**When it works:** The T-shirt is dry! I evaporated into the air.

**Hints, one at a time:**

1. The T-shirt dries as water moves into the air.
2. The warm day is warming the water.
3. Liquid to gas is evaporation.

**Another way to picture it:** Dry does not mean gone. The water is now in the air as a gas.

### From the sky to the ice rink

Advanced mission (stage 6). Skill: Link changes into a journey. ID: `dj-routes-review`.

**Dew says:** I’m vapour in the sky. I’d love to end up on the ice rink.

**Player instruction:** Plan two changes to take Dew from gas to solid, visiting liquid on the way.

- **Change 1:** Melting / Freezing / Evaporation / Condensation
- **Change 2:** Melting / Freezing / Evaporation / Condensation

**Starting setup:** Change 1: Freezing; Change 2: Condensation

**A correct setup:** Change 1: Condensation; Change 2: Freezing

**When it works:** Gas, liquid, solid. I condensed, then froze. Time to skate!

**Hints, one at a time:**

1. Start with a change that begins with a gas.
2. After condensing, Dew is a liquid.
3. Condense first, then freeze.

**Another way to picture it:** Both changes need cooling. First cool the gas to a liquid, then cool the liquid to a solid.

## Bonus mission

Unlocked when every skill is secure.

### All the way round

Bonus mission (stage 8). Skill: Link changes into a journey. ID: `dj-bonus`.

**Dew says:** I’m liquid in the pool. Can I visit the sky and the snowy peak, then come home?

**Player instruction:** Use all four changes so Dew visits gas and solid, then finishes as a liquid.

- **Change 1:** Melting / Freezing / Evaporation / Condensation
- **Change 2:** Melting / Freezing / Evaporation / Condensation
- **Change 3:** Melting / Freezing / Evaporation / Condensation
- **Change 4:** Melting / Freezing / Evaporation / Condensation

**Starting setup:** Change 1: Melting; Change 2: Melting; Change 3: Melting; Change 4: Melting

**A correct setup:** Change 1: Evaporation; Change 2: Condensation; Change 3: Freezing; Change 4: Melting

**When it works:** Home again! I used all four changes, and I’m still water.

**Hints, one at a time:**

1. There is more than one route that works.
2. Each change must begin where the last one ended.
3. Try evaporating, condensing, freezing and then melting.

**Another way to picture it:** Do one round trip at a time: liquid to gas and back, then liquid to solid and back.

## Feedback for each misconception

- `wrong-energy`: You’ve named the right change, but the temperature is going the wrong way. Does this change need warming or cooling?
- `wrong-both`: Neither part fits yet. Start with the weather: would warming or cooling cause this change?
- `wrong-name`: The temperature is going the right way. Now check the name: say the starting state, then the ending state.
- `reversed-change`: That would take Dew the opposite way. Look at the starting state again.
- `gas-confusion`: Check the clue about seeing the water. Water vapour is an invisible gas.
- `shape-confusion`: Check whether the water keeps its own shape or flows to fit its container.
- `route-blocked`: Dew got stuck. Each change has to begin with the state Dew is in at that moment.
- `wrong-destination`: Every step worked, but Dew ended up in the wrong place. Check the last state.
- `missed-stop`: Dew got home but missed part of the journey. Read which states to visit.

## Rewards and recap

- **Weather Guide:** finish the mission.
- **Try Another Route:** solve a level after a test that did not work.
- **Changes of State Expert:** make every skill secure.
- One snowflake is collected for each level.

- Ice is solid water. Liquid water flows. Water vapour is an invisible gas.
- Warming can cause melting and evaporation. Cooling can cause freezing and condensation.
- Water can evaporate from its surface without boiling.
