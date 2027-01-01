# The Last Green Roof

Generated from `../../packages/game-engine/last-green-roof.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Food-web restoration puzzle
- **Setting:** The only garden still open on a street of scaffolded shops, running across the top of a public library.
- **Player role:** Garden planner
- **Guide:** Yumi, the volunteer surveyor, with nine species recorded in pocket-sized field sketches
- **Mission:** Stitch the sightings into a food web, allocate growing space, and keep a route carrying energy when a terrace closes.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> One roof lights up above a row of grey scaffolds. A thread from a leaf ends beside a blank patch of sky.
>
> The tiny hunter is still here. My notebook says its usual food has gone. What did I miss?
>
> Reconstruct the feeding routes and keep one available through the repairs.

## Educational mapping

| Skill                     | Learning objective                                                                | Mechanic                                                                                     | Evidence                                                                                     |
| ------------------------- | --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Build a food chain        | Construct a directed food chain from the feeding records in the field book.       | Pin three survey sketches and orient the thread from food to feeder.                         | The path matches the brief, the observed relationships and the direction of energy flow.     |
| Model energy flow         | Account for energy transferred through two consumer levels in the annual model.   | Expand a terrace and set the width of the primary consumer band in a folding energy pyramid. | The primary band matches the annual input and the secondary band meets the requested budget. |
| Keep an alternative route | Restore a second food path that meets a stated energy target during a disruption. | Install a new patch and herbivore route, then run a season with one resource unavailable.    | Across all named outages a complete path remains with the exact specified allocation.        |

## Scene

A lush three-storey rooftop cutaway above a library, with grey scaffolded neighbours. Each of the nine species has a distinct silhouette, texture and printed label: bean pods, grass blades and vine leaves; spotted, curled and pointed leaf bugs; amber, jet and mist hunting insects. Thread arrows run from food to feeder, the energy pyramid folds in labelled bands, and refuge outages dim a whole species at once. Cards, beds and bands can all be set by tapping the scene.

## Levels

### Grass at the drain

Tutorial (stage 2). Skill: Build a food chain. ID: `last-green-roof-l1`.

**Yumi says:** I drew the leaf and the hunter. The middle sketch blew away.

**Player instruction:** Connect Grass to Jet through one observed feeder. Point the arrows along the energy flow.

- **Plant:** Bean / Grass / Vine
- **Leaf bug:** Spot · spotted leaf bug / Coil · curled leaf bug / Pip · pointed leaf bug
- **Hunter:** Amber / Jet / Mist
- **Arrow direction:** Up · producer to hunter / Down · hunter to producer

**Starting setup:** Plant: Grass; Leaf bug: Spot · spotted leaf bug; Hunter: Jet; Arrow direction: Up · producer to hunter

**A correct setup:** Plant: Grass; Leaf bug: Coil · curled leaf bug; Hunter: Jet; Arrow direction: Up · producer to hunter

**When it works:** Coil eats Grass. Jet eats Coil.

**Hints, one at a time:**

1. Read the Grass row.
2. Compare Coil and Pip against Jet’s food.
3. Use Grass, Coil, Jet and Up.

**Another way to picture it:** The Grass feeder list sits beside Jet’s prey list.

### The folding garden

Guided exploration (stage 3). Skill: Model energy flow. ID: `last-green-roof-l2`.

**Yumi says:** Each square begins with three thousand. Watch where it goes.

**Player instruction:** Grow enough Grass for exactly 120 kilojoules per year at the top. Set the primary band for the whole bed.

- **New Grass area:** 1 to 6m² in steps of 1
- **Primary band:** 1 to 30blocks of 100 kJ/year in steps of 1

**Starting setup:** New Grass area: 2m²; Primary band: 6blocks of 100 kJ/year

**A correct setup:** New Grass area: 4m²; Primary band: 12blocks of 100 kJ/year

**When it works:** Two transfers. Each took a tenth onwards.

**Hints, one at a time:**

1. Follow one square through two steps.
2. Each square supplies thirty at the top.
3. Use four squares and twelve blocks.

**Another way to picture it:** Identical 3,000 → 300 → 30 strips are stacked.

### The hunter’s viewpoint

Challenge (stage 4). Skill: Build a food chain. ID: `last-green-roof-l3`.

**Yumi says:** My eyes followed a hunter downwards. Did the energy travel the same way?

**Player instruction:** Rebuild the feeding chain connecting Vine and Jet. Trace the direction of energy.

- **Plant:** Bean / Grass / Vine
- **Leaf bug:** Spot · spotted leaf bug / Coil · curled leaf bug / Pip · pointed leaf bug
- **Hunter:** Amber / Jet / Mist
- **Arrow direction:** Up · producer to hunter / Down · hunter to producer

**Starting setup:** Plant: Vine; Leaf bug: Spot · spotted leaf bug; Hunter: Jet; Arrow direction: Down · hunter to producer

**A correct setup:** Plant: Vine; Leaf bug: Spot · spotted leaf bug; Hunter: Jet; Arrow direction: Up · producer to hunter

**When it works:** We investigated backwards and drew the flow forwards.

**Hints, one at a time:**

1. Start where the food is made.
2. Spot eats Vine.
3. Use Vine, Spot, Jet and Up.

**Another way to picture it:** The arrows are temporarily replaced with the words “provides food for”.

### Shade over the steps

Challenge (stage 4). Skill: Model energy flow. ID: `last-green-roof-l4`.

**Yumi says:** The shade makes it hard to read the middle shelf.

**Player instruction:** Allocate Vine squares. Build the primary band needed to deliver exactly 200 kilojoules per year above.

- **New Vine area:** 1 to 6m² in steps of 1
- **Primary band:** 1 to 30blocks of 100 kJ/year in steps of 1

**Starting setup:** New Vine area: 5m²; Primary band: 2blocks of 100 kJ/year

**A correct setup:** New Vine area: 5m²; Primary band: 20blocks of 100 kJ/year

**When it works:** Twenty thousand, two thousand, two hundred.

**Hints, one at a time:**

1. Each Vine square starts with four thousand.
2. One square provides forty at the top.
3. Use five squares and twenty blocks.

**Another way to picture it:** Each band’s scale is labelled and one 100 kilojoule block is expanded.

### The shared weakness

Problem-solving mission (stage 5). Skill: Keep an alternative route. ID: `last-green-roof-l5`.

**Yumi says:** Two bugs, two paths. How did both go quiet at once?

**Player instruction:** Jet has four Bean squares feeding Coil. Give Jet another route supplying exactly 80 kilojoules per year by itself. Keep a route when any one plant or bug species is unavailable.

- **New plant:** Bean / Grass / Vine
- **New leaf bug:** Spot · spotted leaf bug / Coil · curled leaf bug / Pip · pointed leaf bug
- **New area:** 1 to 6m² in steps of 1

**Starting setup:** New plant: Bean; New leaf bug: Spot · spotted leaf bug; New area: 4m²

**A correct setup:** New plant: Vine; New leaf bug: Spot · spotted leaf bug; New area: 2m²

**When it works:** When Bean disappeared, Spot could still feed on Vine.

**Hints, one at a time:**

1. Jet needs a second kind of prey.
2. Spot also feeds on Vine.
3. Use Vine, Spot and two squares.

**Another way to picture it:** All instances of one species are dimmed together.

### A gap in the notebook

Problem-solving mission (stage 5). Skill: Build a food chain. ID: `last-green-roof-l6`.

**Yumi says:** Spot can still use Vine. This one line is closed.

**Player instruction:** Find a working path from Bean to Jet without the covered link.

- **Plant:** Bean / Grass / Vine
- **Leaf bug:** Spot · spotted leaf bug / Coil · curled leaf bug / Pip · pointed leaf bug
- **Hunter:** Amber / Jet / Mist
- **Arrow direction:** Up · producer to hunter / Down · hunter to producer

**Starting setup:** Plant: Bean; Leaf bug: Spot · spotted leaf bug; Hunter: Jet; Arrow direction: Up · producer to hunter

**A correct setup:** Plant: Bean; Leaf bug: Coil · curled leaf bug; Hunter: Jet; Arrow direction: Up · producer to hunter

**When it works:** Coil kept this route connected.

**Hints, one at a time:**

1. Check the other Bean feeder.
2. Which hunter eats Coil?
3. Use Bean, Coil, Jet and Up.

**Another way to picture it:** One line is crossed out while the Spot card stays visible.

### The two tenants

Advanced mission (stage 6). Skill: Model energy flow. ID: `last-green-roof-l7`.

**Yumi says:** One tenant already planted a square.

**Player instruction:** One fixed Bean square shares the roof. Add Grass squares to reach exactly 140 kilojoules per year. Build the combined primary band.

- **New Grass area:** 1 to 6m² in steps of 1
- **Primary band:** 1 to 30blocks of 100 kJ/year in steps of 1

**Starting setup:** New Grass area: 4m²; Primary band: 12blocks of 100 kJ/year

**A correct setup:** New Grass area: 4m²; Primary band: 14blocks of 100 kJ/year

**When it works:** Both beds fed the middle level.

**Hints, one at a time:**

1. The old square gives twenty at the top.
2. Grass must provide the remaining 120.
3. Use four new squares and fourteen blocks.

**Another way to picture it:** The Bean contribution stays hatched within the combined pyramid.

### The last open roof

Final challenge (stage 7). Skill: Keep an alternative route. ID: `last-green-roof-l8`.

**Yumi says:** Could we keep a meadow, or hang a canopy above the reading seats?

**Player instruction:** Amber has six Bean squares feeding Spot, and six additional squares are free. Build another complete route to Amber. Keep exactly 120 kilojoules per year available through every single-species closure in the test.

- **New plant:** Bean / Grass / Vine
- **New leaf bug:** Spot · spotted leaf bug / Coil · curled leaf bug / Pip · pointed leaf bug
- **New area:** 1 to 6m² in steps of 1

**Starting setup:** New plant: Grass; New leaf bug: Spot · spotted leaf bug; New area: 4m²

**A correct setup:** New plant: Grass; New leaf bug: Pip · pointed leaf bug; New area: 4m²

**When it works:** The meadow still has room for two.

**Hints, one at a time:**

1. Remove Spot from the web.
2. Pip can use two different plants.
3. Use Grass, Pip, four or Vine, Pip, three.

**Another way to picture it:** The two available per-square outputs sit beneath the Pip card.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Along the gutter

Challenge (stage 4). Skill: Build a food chain. ID: `last-green-roof-r1`.

**Yumi says:** Start at Grass again.

**Player instruction:** Carry energy from Grass to Amber.

- **Plant:** Bean / Grass / Vine
- **Leaf bug:** Spot · spotted leaf bug / Coil · curled leaf bug / Pip · pointed leaf bug
- **Hunter:** Amber / Jet / Mist
- **Arrow direction:** Up · producer to hunter / Down · hunter to producer

**Starting setup:** Plant: Grass; Leaf bug: Coil · curled leaf bug; Hunter: Amber; Arrow direction: Up · producer to hunter

**A correct setup:** Plant: Grass; Leaf bug: Pip · pointed leaf bug; Hunter: Amber; Arrow direction: Up · producer to hunter

**When it works:** Pip joins them.

**Hints, one at a time:**

1. Find Amber’s prey.
2. Spot cannot use Grass.
3. Choose Grass, Pip, Amber and Up.

**Another way to picture it:** The two lists are highlighted.

### The reading desk

Challenge (stage 4). Skill: Model energy flow. ID: `last-green-roof-r2`.

**Yumi says:** Keep both old squares.

**Player instruction:** Two fixed Grass squares remain. Add Vine to deliver exactly 220 kilojoules per year at the top. Set the primary band.

- **New Vine area:** 1 to 6m² in steps of 1
- **Primary band:** 1 to 30blocks of 100 kJ/year in steps of 1

**Starting setup:** New Vine area: 4m²; Primary band: 16blocks of 100 kJ/year

**A correct setup:** New Vine area: 4m²; Primary band: 22blocks of 100 kJ/year

**When it works:** Twenty-two blocks together.

**Hints, one at a time:**

1. Subtract sixty from 220.
2. Vine needs to supply 160.
3. Use four and twenty-two.

**Another way to picture it:** Both bed totals are separated.

### West tower

Challenge (stage 4). Skill: Keep an alternative route. ID: `last-green-roof-r3`.

**Yumi says:** Jet is back.

**Player instruction:** Two Grass squares feed Coil and then Jet. Keep 60 kilojoules per year available after any one tested closure.

- **New plant:** Bean / Grass / Vine
- **New leaf bug:** Spot · spotted leaf bug / Coil · curled leaf bug / Pip · pointed leaf bug
- **New area:** 1 to 6m² in steps of 1

**Starting setup:** New plant: Vine; New leaf bug: Spot · spotted leaf bug; New area: 2m²

**A correct setup:** New plant: Bean; New leaf bug: Spot · spotted leaf bug; New area: 3m²

**When it works:** Sixty on either path.

**Hints, one at a time:**

1. Use Spot.
2. Bean gives twenty per square at the top.
3. Choose Bean, Spot, three.

**Another way to picture it:** The two available per-square amounts are shown.

## Bonus mission

Unlocked when every skill is secure.

### The east wing

Bonus mission (stage 8). Skill: Keep an alternative route. ID: `last-green-roof-bonus`.

**Yumi says:** Mist needs a route.

**Player instruction:** Three Vine squares feed Pip and then Mist. Keep 120 kilojoules per year available through every listed closure.

- **New plant:** Bean / Grass / Vine
- **New leaf bug:** Spot · spotted leaf bug / Coil · curled leaf bug / Pip · pointed leaf bug
- **New area:** 1 to 6m² in steps of 1

**Starting setup:** New plant: Grass; New leaf bug: Pip · pointed leaf bug; New area: 4m²

**A correct setup:** New plant: Bean; New leaf bug: Coil · curled leaf bug; New area: 6m²

**When it works:** The east wing is connected.

**Hints, one at a time:**

1. Find Mist’s other prey.
2. Coil uses Bean or Grass.
3. Choose Bean, Coil, six or Grass, Coil, four.

**Another way to picture it:** Pip is removed temporarily.

## Feedback for each misconception

- `thread-endpoint`: Follow the named plant and hunter.
- `thread-plant-link`: Check the food list for this feeder.
- `thread-hunter-link`: Check the food list for this hunter.
- `thread-direction`: Start at the food.
- `terrace-little`: The bed supplies too little.
- `terrace-much`: The bed exceeds the allocation.
- `terrace-band`: Count hundreds at the primary level.
- `refuge-shared-plant`: Both routes begin at the same plant. One closure removes both.
- `refuge-shared-bug`: Both routes need the same bug. One closure removes both.
- `refuge-energy`: The surviving route must transfer exactly the target on its own. Check its area against the plant’s rate.
- `roof-l1-spot`: Jet eats Spot. Is there a Spot observation on Grass?
- `roof-l2-sixty`: Your middle band fits this area. The top receives only sixty.
- `roof-l3-down`: Jet seeks food below. Energy reaches Jet from that food.
- `roof-l4-blocks`: That matches the top. The primary consumers receive ten times as much in this model.
- `roof-l5-shared`: Both routes begin at Bean. One closure removes both.
- `roof-l6-covered`: Spot is present, but this feeding link is unavailable.
- `roof-l7-bean`: Twelve blocks cover Grass alone. Include the fixed Bean square.
- `roof-l8-spot`: Spot has no recorded Grass link. Which other bug feeds Amber?
- `roof-l8-vine`: That route transfers 160. The roof plan reserves the extra space for reading.
- `roof-r1-coil`: Amber has no Coil link.
- `roof-r3-eighty`: Two Vine squares provide eighty.
- `roof-bonus-pip`: Both routes still need Pip.

## Rewards and recap

- **Roof Keeper:** finish the mission.
- **Rethink a Route:** solve a level after a test that did not work.
- **Web Planner:** make every skill secure.
- One field sketch is collected for each level.

- Follow energy from food to feeder: arrows point towards the consumer.
- Apply the fraction at every transfer: a tenth, then a tenth again, in this model.
- Check what both routes share: a shared plant or bug is a shared weakness.
