# Windseed Park

Generated from `../../packages/game-engine/windseed-park.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Probability garden and design commission
- **Setting:** A breeze turns a symbol wheel in the middle of a rooftop garden. A petal opens a flower, a spiral turns a pinwheel and a shell sends a ripple through the pool.
- **Player role:** Exhibition designer
- **Guide:** Ira, the garden’s designer, who has kept the maintenance recordings of every turn
- **Mission:** Forecast how often parts of the garden should move, reconstruct what actually happened, then fit new wheel sectors to meet the gardeners’ brief.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> A spiral spins three times while a flower stays still. Ira asks, “Is the flower broken, or did its symbol simply miss three turns?”
>
> First inspect the wheel. Then read the record. At the end, build one yourself.
>
> A wheel that gives a flower a one-in-four chance need not open that flower exactly twice in eight turns.

## Educational mapping

| Skill                            | Learning objective                                                                       | Mechanic                                                                         | Evidence                                                                   |
| -------------------------------- | ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Calculate chances                | Work out the probability of an event and of everything else from equally likely sectors. | Divide equally wide wheel sectors between a target display and its opposite.     | Both tracks match all positions on the wheel, including extremes.          |
| Find an experimental probability | Report an observed proportion from recorded turns and compare it with the design.        | Sort recorded turns onto a tally strip and compare the fraction with the design. | Exact hit and trial counts and a correct higher, equal or lower judgement. |
| Engineer the probability         | Build a wheel whose sector counts fulfil linked probability conditions.                  | Move two dividers around a ring of tiles.                                        | The constructed wheel satisfies all probability conditions together.       |

## Scene

Original rooftop garden with a sector wheel of petal, spiral and shell tiles, each with its own outline and texture so colour is never the only cue. Forecast levels light two lamp rails, record levels show the fixed strip beside the wheel, and plan levels rebuild the ring with surplus tiles on a side shelf. A straight tile strip sits below the wheel, and the inspection sweep is deterministic: no spin outcome is ever required.

## Levels

### The spiral rail

Tutorial (stage 2). Skill: Calculate chances. ID: `windseed-park-l1`.

**Ira says:** Every stopping place has its own lamp. Three symbols share the wheel.

**Player instruction:** Wire the positions that spin the spiral. Wire every other position on the lower rail.

- **Event: spiral:** 0 to 8 in steps of 1
- **Everything else:** 0 to 8 in steps of 1

**Starting setup:** Event: spiral: 0; Everything else: 0

**A correct setup:** Event: spiral: 3; Everything else: 5

**When it works:** All eight positions have a home.

**Hints, one at a time:**

1. Follow the rim once.
2. Count each spiral tile.
3. Light three above and five below.

**Another way to picture it:** The rim unrolls into an eight-place strip with the matching tiles raised.

### The first recording

Guided exploration (stage 3). Skill: Find an experimental probability. ID: `windseed-park-l2`.

**Ira says:** I recorded each turn. Did the flowers open on exactly half of them?

**Player instruction:** Mark the petal hits and the number of recorded turns. Compare the observed fraction with half.

- **petal hits:** 0 to 20 in steps of 1
- **Recorded turns:** 1 to 20 in steps of 1
- **Compared with the wheel:** Below / Equal / Above

**Starting setup:** petal hits: 4; Recorded turns: 8; Compared with the wheel: Equal

**A correct setup:** petal hits: 6; Recorded turns: 10; Compared with the wheel: Above

**When it works:** The wheel offers half. This record gave us six out of ten.

**Hints, one at a time:**

1. Count the frames before the petals.
2. Mark the middle of ten.
3. Set six out of ten and Above.

**Another way to picture it:** The ten frames sit in two rows of five, with one track for each symbol.

### The shared pool

Challenge (stage 4). Skill: Calculate chances. ID: `windseed-park-l3`.

**Ira says:** The petal switch and shell switch now share a pipe.

**Player instruction:** Wire every sector that starts a ripple. Put the silent sectors on the other rail.

- **Event: petal or shell:** 0 to 12 in steps of 1
- **Everything else:** 0 to 12 in steps of 1

**Starting setup:** Event: petal or shell: 2; Everything else: 10

**A correct setup:** Event: petal or shell: 7; Everything else: 5

**When it works:** Two switches, seven possible starting places.

**Hints, one at a time:**

1. Point to the two connected symbols.
2. Count the petals and shells once each.
3. Put seven on the first rail and five on the other.

**Another way to picture it:** Two pipes feed a single basin, with a separate spiral outlet.

### The quiet flower

Challenge (stage 4). Skill: Find an experimental probability. ID: `windseed-park-l4`.

**Ira says:** Nobody saw the flower open. Should we remove it from the plan?

**Player instruction:** Record what happened on this strip. Compare it with the chance built into the wheel.

- **petal hits:** 0 to 20 in steps of 1
- **Recorded turns:** 1 to 20 in steps of 1
- **Compared with the wheel:** Below / Equal / Above

**Starting setup:** petal hits: 2; Recorded turns: 8; Compared with the wheel: Equal

**A correct setup:** petal hits: 0; Recorded turns: 6; Compared with the wheel: Below

**When it works:** Zero in six turns. Two places on the wheel can still open the flower.

**Hints, one at a time:**

1. Count all six frames.
2. An empty hit rail is allowed.
3. Use zero out of six and Below.

**Another way to picture it:** A labelled recording tray sits apart from a fixed eight-place wheel.

### The gardener’s first brief

Problem-solving mission (stage 5). Skill: Engineer the probability. ID: `windseed-park-l5`.

**Ira says:** You can change the tiles. The ring has to stay the same size.

**Player instruction:** Give petals a one-quarter chance and shells a one-half chance. Let spirals take the remaining places.

- **Petal places:** 0 to 8 in steps of 1
- **Spiral places:** 0 to 8 in steps of 1

**Starting setup:** Petal places: 4; Spiral places: 2

**A correct setup:** Petal places: 2; Spiral places: 2

**When it works:** Two, two and four fill the ring.

**Hints, one at a time:**

1. Divide the rim into four equal arcs.
2. Reserve four places for shells.
3. Fit two petals and two spirals.

**Another way to picture it:** Four removable two-tile brackets sit around the disc.

### The dry channel

Problem-solving mission (stage 5). Skill: Calculate chances. ID: `windseed-park-l6`.

**Ira says:** Last time a symbol simply didn’t appear in the recording. This time look at the wheel itself.

**Player instruction:** Wire all positions that leave the shell channel dry. Put all shell positions on the opposite rail.

- **Event: no shell:** 0 to 8 in steps of 1
- **Everything else:** 0 to 8 in steps of 1

**Starting setup:** Event: no shell: 0; Everything else: 8

**A correct setup:** Event: no shell: 8; Everything else: 0

**When it works:** No shell tile exists here. A dry channel is certain on this wheel.

**Hints, one at a time:**

1. Read the word no.
2. Find a single shell if you can.
3. Light all eight above and none below.

**Another way to picture it:** Each tile flips over to reveal whether it connects to water.

### The two keepers

Advanced mission (stage 6). Skill: Find an experimental probability. ID: `windseed-park-l7`.

**Ira says:** One keeper worked twice as many turns. Give every turn the same weight.

**Player instruction:** Join both strips. Report the spiral hits out of all turns and compare that fraction with the wheel.

- **spiral hits:** 0 to 20 in steps of 1
- **Recorded turns:** 1 to 20 in steps of 1
- **Compared with the wheel:** Below / Equal / Above

**Starting setup:** spiral hits: 3; Recorded turns: 4; Compared with the wheel: Above

**A correct setup:** spiral hits: 6; Recorded turns: 12; Compared with the wheel: Equal

**When it works:** Three plus three hits in four plus eight turns. Six twelfths matches four eighths.

**Hints, one at a time:**

1. Join the strips end to end.
2. Add the turns and the hits separately.
3. Six out of twelve matches a half.

**Another way to picture it:** Three four-frame strips align under the half-mark.

### The opening wheel

Final challenge (stage 7). Skill: Engineer the probability. ID: `windseed-park-l8`.

**Ira says:** One display uses both pipes. The smaller display listens to shells alone.

**Player instruction:** Make both lamps work at once. Decide how many petals and spirals to fit.

- **Petal places:** 0 to 12 in steps of 1
- **Spiral places:** 0 to 12 in steps of 1

**Starting setup:** Petal places: 3; Spiral places: 6

**A correct setup:** Petal places: 5; Spiral places: 3

**When it works:** You counted the shells inside the nine. All twelve places fit.

**Hints, one at a time:**

1. Find three quarters of twelve.
2. One third of twelve is four.
3. Five petals and three spirals leave four shells.

**Another way to picture it:** A four-tile bracket nests within a nine-tile arc.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Birdbath

Challenge (stage 4). Skill: Calculate chances. ID: `windseed-park-r1`.

**Ira says:** Two new pipes feed this bath.

**Player instruction:** Wire spiral or shell, then all other positions.

- **Event: spiral or shell:** 0 to 8 in steps of 1
- **Everything else:** 0 to 8 in steps of 1

**Starting setup:** Event: spiral or shell: 3; Everything else: 5

**A correct setup:** Event: spiral or shell: 5; Everything else: 3

**When it works:** Five wet positions, three dry.

**Hints, one at a time:**

1. Find S and H.
2. Two plus three.
3. Set five and three.

**Another way to picture it:** The two spiral and three shell places sit apart from the three petals.

### Afternoon log

Challenge (stage 4). Skill: Find an experimental probability. ID: `windseed-park-r2`.

**Ira says:** Read the pool recording.

**Player instruction:** Compare the shell fraction with one quarter.

- **shell hits:** 0 to 20 in steps of 1
- **Recorded turns:** 1 to 20 in steps of 1
- **Compared with the wheel:** Below / Equal / Above

**Starting setup:** shell hits: 2; Recorded turns: 8; Compared with the wheel: Equal

**A correct setup:** shell hits: 1; Recorded turns: 8; Compared with the wheel: Below

**When it works:** One shell this time.

**Hints, one at a time:**

1. Count all the frames.
2. Find the single shell.
3. One eighth is below one quarter.

**Another way to picture it:** A quarter of eight frames is overlaid on the strip.

### Spiral gate

Challenge (stage 4). Skill: Engineer the probability. ID: `windseed-park-r3`.

**Ira says:** A new gate needs more wind.

**Player instruction:** Give the spiral half the rim and petals one quarter.

- **Petal places:** 0 to 12 in steps of 1
- **Spiral places:** 0 to 12 in steps of 1

**Starting setup:** Petal places: 4; Spiral places: 4

**A correct setup:** Petal places: 3; Spiral places: 6

**When it works:** Three shells still fit.

**Hints, one at a time:**

1. Find half first.
2. Reserve six spirals.
3. Set three petals and six spirals.

**Another way to picture it:** Twelve places lie in four equal groups, with two groups bracketed for spirals.

## Bonus mission

Unlocked when every skill is secure.

### Two equal pools

Bonus mission (stage 8). Skill: Engineer the probability. ID: `windseed-park-bonus`.

**Ira says:** Share the dry places fairly.

**Player instruction:** Set shells to one third. Give P and S equal chances.

- **Petal places:** 0 to 12 in steps of 1
- **Spiral places:** 0 to 12 in steps of 1

**Starting setup:** Petal places: 6; Spiral places: 2

**A correct setup:** Petal places: 4; Spiral places: 4

**When it works:** Three equal chances.

**Hints, one at a time:**

1. Reserve the shells.
2. Eight places remain.
3. Use four petals and four spirals.

**Another way to picture it:** The eight non-shell tiles sit in pairs.

## Feedback for each misconception

- `forecast-event`: Trace each position in the event.
- `forecast-other`: Put every remaining position on the opposite rail.
- `record-turns`: Count all frames.
- `record-hits`: Find the named symbol in the strip.
- `record-compare`: Compare the two shaded fractions.
- `plan-surplus`: Move the surplus tiles off the shelf by shortening a band.
- `plan-first`: Check the first request.
- `plan-second`: Keep the first request true while you repair the second.
- `wind-l1-one-kind`: There’s one kind of spiral symbol. How many places carry it?
- `wind-l1-shell`: The shell belongs with the other non-spiral positions too.
- `wind-l2-wheel-places`: Eight counts places on the wheel. Count the recording frames.
- `wind-l2-sixth-petal`: Half of ten is five. Where does your sixth petal sit?
- `wind-l3-both-pipes`: Trace both pipes back to their symbols.
- `wind-l3-spiral`: The spiral operates a different display.
- `wind-l4-two-possibilities`: The wheel shows two possibilities. Find a petal in the recording.
- `wind-l4-empty-strip`: Compare the empty strip with two out of eight.
- `wind-l5-shells`: The half-ring is promised to shells. They fill the spaces you leave.
- `wind-l6-no-shell`: The upper label says no shell. Which tile could wet the channel?
- `wind-l6-spirals`: The spirals leave it dry too.
- `wind-l7-both-keepers`: Each keeper saw three spirals. Include both.
- `wind-l7-shorter-strip`: The shorter strip has the higher fraction. Count each turn once across both strips.
- `wind-l8-nine`: Nine covers petals and shells together. Four of those belong to shells.
- `wind-l8-boundary`: Keep the three spirals. Move the boundary inside the other nine.
- `wind-r1-spirals`: Include the two spiral tiles too.
- `wind-r2-design`: The two shell tiles are part of the design.
- `wind-r3-quarter`: A quarter of twelve contains three positions.
- `wind-bonus-share`: Share the eight remaining positions equally.

## Rewards and recap

- **Garden Designer:** finish the mission.
- **Second Look:** solve a level after a test that did not work.
- **Chance Architect:** make every skill secure.
- One garden marker is collected for each level.

- Count equally likely places.
- Count actual trials separately.
- A short record can differ from a wheel’s design.
