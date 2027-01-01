# The Hollow Sea

Generated from `../../packages/game-engine/hollow-sea.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Water-routing strategy puzzle
- **Setting:** A sonar survey has found a sea hidden inside a cliff. Eight cracks leak blue specks at low tide, and a miniature survey model passes a measured pulse of luminous water along the hidden routes.
- **Player role:** Survey model operator
- **Guide:** Nila, the cave mapper who thinks all eight cracks lead to one enormous chamber
- **Mission:** Route each measured pulse through the cliff model and redraw the coast: one enormous sinkhole, or eight separate springs.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> One big cavern or eight small ones? My sensor keeps giving the same reading.
>
> Catch each pulse without leaving water in the return pipe or empty space in the glass.

## Educational mapping

| Skill                           | Learning objective                                                                                  | Mechanic                                                                                 | Evidence                                                                                          |
| ------------------------------- | --------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Size a right pyramid            | The square of the side multiplies one third of the perpendicular depth.                             | Pull the square mouth and lower the apex independently to fit a pyramidal basin.         | The basin receives the full pulse exactly while fitting any stated opening.                       |
| Measure repeated cone transfers | The radius is half the diameter. Equal discharges add, and the radius contributes a squared factor. | Fit a circular mouth, then programme the tipping drum for a precise number of full tips. | The selected cone and number of full tips deliver the requested volume under the operating limit. |
| Distribute a fixed volume       | Each sphere uses a cubic power of its radius. Compare the entire incoming and outgoing volumes.     | Replace a row of receiving spheres and open a chosen number of branches.                 | All selected receivers fill exactly from the specified discharges.                                |

## Scene

A cutaway cliff with a glowing tide: source reservoir at upper left, adjustable glass in the centre and a transparent return pipe along the bottom. The glass outline stays still as the gauge rises; a perpendicular depth line and the diameter across the open mouth are highlighted. Lengths are in decimetres and capacities in cubic decimetres; one cubic decimetre equals one litre.

## Levels

### The lip of the well

Tutorial (stage 2). Skill: Size a right pyramid. ID: `hollow-sea-l1`.

**Nila says:** The old survey used a box. Follow the glass down to its point.

**Player instruction:** Keep the mouth side at 4 dm. Deepen the basin until 48 dm³ fills it exactly.

- **Square mouth side:** 2 to 6dm in steps of 1
- **Perpendicular depth:** 3 to 18dm in steps of 3

**Starting setup:** Square mouth side: 4dm; Perpendicular depth: 3dm

**A correct setup:** Square mouth side: 4dm; Perpendicular depth: 9dm

**When it works:** The box would take three pulses.

**Hints, one at a time:**

1. Find the area of the square mouth.
2. The comparison box needs to hold 144.
3. Use side 4 and depth 9.

**Another way to picture it:** Three equal volume bars sit beneath the prism, with one marked as the basin. The pyramid holds one third of the box.

### The tipping bell

Guided exploration (stage 3). Skill: Measure repeated cone transfers. ID: `hollow-sea-l2`.

**Nila says:** Each time the bell tips it starts again completely full.

**Player instruction:** Fit the collar and send exactly 12π dm³.

- **Cone radius:** 1 to 5dm in steps of 1
- **Full tips:** 1 to 9 in steps of 1

**Starting setup:** Cone radius: 4dm; Full tips: 1

**A correct setup:** Cone radius: 2dm; Full tips: 3

**When it works:** Three equal measures reached the line.

**Hints, one at a time:**

1. Measure from the centre to the rim.
2. One tip gives four lots of π.
3. Set radius 2 and three tips.

**Another way to picture it:** The collar is split into two radii and the tank scale into three equal bands.

### A shelf overhead

Challenge (stage 4). Skill: Size a right pyramid. ID: `hollow-sea-l3`.

**Nila says:** The old basin held the right amount. It could never have passed this shelf.

**Player instruction:** Catch 36 dm³ below the shelf. Use a side of 4 dm or less.

- **Square mouth side:** 2 to 6dm in steps of 1
- **Perpendicular depth:** 3 to 18dm in steps of 3

**Starting setup:** Square mouth side: 6dm; Perpendicular depth: 3dm

**A correct setup:** Square mouth side: 3dm; Perpendicular depth: 12dm

**When it works:** The same capacity fits a deeper cut.

**Hints, one at a time:**

1. Reject a side over four.
2. The square area times depth must be 108.
3. Choose side 3 and depth 12.

**Another way to picture it:** A four-unit square is overlaid on the plan and the perpendicular depth is marked in section.

### The sixth notch

Challenge (stage 4). Skill: Measure repeated cone transfers. ID: `hollow-sea-l4`.

**Nila says:** The drum can turn only as far as the pin. We can still change the cup.

**Player instruction:** Deliver 72π dm³ in six tips or fewer.

- **Cone radius:** 1 to 5dm in steps of 1
- **Full tips:** 1 to 9 in steps of 1

**Starting setup:** Cone radius: 2dm; Full tips: 9

**A correct setup:** Cone radius: 3dm; Full tips: 4

**When it works:** A wider cup saved five tips.

**Hints, one at a time:**

1. One cone holds 2π times the square of its radius.
2. The tip count times radius squared must be 36.
3. Try radius 3 and four tips.

**Another way to picture it:** The 8π and 18π measures are compared under a six-slot strip.

### A glass heart

Problem-solving mission (stage 5). Skill: Distribute a fixed volume. ID: `hollow-sea-l5`.

**Nila says:** I drew four bubbles because I heard four tips. Does that follow?

**Player instruction:** Connect identical spheres. Use every drop from all four cones.

- **Receiver radius:** 2 dm / 3 dm / 4 dm / 6 dm
- **Connected receivers:** 1 to 8 in steps of 1

**Starting setup:** Receiver radius: 3 dm; Connected receivers: 4

**A correct setup:** Receiver radius: 3 dm; Connected receivers: 1

**When it works:** Four tips made one full sphere.

**Hints, one at a time:**

1. Total the four inputs first.
2. Cube the receiving radius.
3. Connect one sphere of radius 3.

**Another way to picture it:** Four cone-volume bars are aligned beneath one complete sphere-volume bar.

### The forked survey

Problem-solving mission (stage 5). Skill: Size a right pyramid. ID: `hollow-sea-l6`.

**Nila says:** I’m missing the side and the depth. Find a shape that fits the reading.

**Player instruction:** Build any basin that holds exactly 16 dm³.

- **Square mouth side:** 2 to 6dm in steps of 1
- **Perpendicular depth:** 3 to 18dm in steps of 3

**Starting setup:** Square mouth side: 2dm; Perpendicular depth: 6dm

**A correct setup:** Square mouth side: 2dm; Perpendicular depth: 12dm

**When it works:** Two surveys can agree on volume.

**Hints, one at a time:**

1. Multiply sixteen by three.
2. Try square areas four and sixteen.
3. Use 2 and 12, or 4 and 3.

**Another way to picture it:** Four small base squares are laid over one large base and their depth rulers are aligned.

### The missing drum

Advanced mission (stage 6). Skill: Measure repeated cone transfers. ID: `hollow-sea-l7`.

**Nila says:** The final reading matches. Watch what happened after two tips.

**Player instruction:** Deliver 24π dm³ after the second tip, then finish the batch at 96π dm³.

- **Cone radius:** 1 to 5dm in steps of 1
- **Full tips:** 1 to 9 in steps of 1

**Starting setup:** Cone radius: 4dm; Full tips: 2

**A correct setup:** Cone radius: 2dm; Full tips: 8

**When it works:** The trace gives away the drum’s rhythm.

**Hints, one at a time:**

1. Halve the first reading to find one measure.
2. Solve 3πr² = 12π. Count how many such measures fill the tank.
3. Use radius 2 and eight tips.

**Another way to picture it:** The first two steps on a 96π scale are split into equal blocks.

### One sea or eight

Final challenge (stage 7). Skill: Distribute a fixed volume. ID: `hollow-sea-l8`.

**Nila says:** The sensor heard 288π cubic decimetres. I’m ready to redraw this whole coast.

**Player instruction:** Connect a bank that holds the complete pulse exactly. Choose which hidden route to explore.

- **Receiver radius:** 2 dm / 3 dm / 4 dm / 6 dm
- **Connected receivers:** 1 to 8 in steps of 1

**Starting setup:** Receiver radius: 3 dm; Connected receivers: 4

**A correct setup:** Receiver radius: 6 dm; Connected receivers: 1

**When it works:** One deep sea could explain it.

**Hints, one at a time:**

1. Compare the total discharge with one sphere.
2. A sphere of twice the radius holds eight times the water.
3. Use one sphere of radius 6 or eight of radius 3.

**Another way to picture it:** Eight equal volume bars are arranged beneath one long one, all marked in multiples of π.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Salt pocket

Challenge (stage 4). Skill: Size a right pyramid. ID: `hollow-sea-r1`.

**Nila says:** The salt line marked 125.

**Player instruction:** Hold 125 dm³ exactly.

- **Square mouth side:** 2 to 6dm in steps of 1
- **Perpendicular depth:** 3 to 18dm in steps of 3

**Starting setup:** Square mouth side: 5dm; Perpendicular depth: 6dm

**A correct setup:** Square mouth side: 5dm; Perpendicular depth: 15dm

**When it works:** The salt line is level.

**Hints, one at a time:**

1. Multiply 125 by three.
2. Divide 375 by 25.
3. Use side 5 and depth 15.

**Another way to picture it:** The comparison box is shown beside the basin, three times its volume.

### Single note

Challenge (stage 4). Skill: Measure repeated cone transfers. ID: `hollow-sea-r2`.

**Nila says:** The new collar is ten across.

**Player instruction:** Fit diameter 10 dm at height 3 dm and deliver 25π dm³.

- **Cone radius:** 1 to 5dm in steps of 1
- **Full tips:** 1 to 9 in steps of 1

**Starting setup:** Cone radius: 5dm; Full tips: 3

**A correct setup:** Cone radius: 5dm; Full tips: 1

**When it works:** One was enough.

**Hints, one at a time:**

1. Halve ten.
2. One tip holds 25π.
3. Set radius 5 and one tip.

**Another way to picture it:** The radius and one discharge are drawn on the section.

### Twin wells

Challenge (stage 4). Skill: Distribute a fixed volume. ID: `hollow-sea-r3`.

**Nila says:** These readings have thirds.

**Player instruction:** Receive four cones of radius 2 dm and height 4 dm.

- **Receiver radius:** 2 dm / 3 dm / 4 dm / 6 dm
- **Connected receivers:** 1 to 8 in steps of 1

**Starting setup:** Receiver radius: 2 dm; Connected receivers: 4

**A correct setup:** Receiver radius: 2 dm; Connected receivers: 2

**When it works:** Both wells are full.

**Hints, one at a time:**

1. Keep π over three.
2. Compare 64 with four times the cube.
3. Use two spheres of radius 2.

**Another way to picture it:** The four 16π/3 bars are paired beneath the two spheres.

## Bonus mission

Unlocked when every skill is secure.

### The return tide

Bonus mission (stage 8). Skill: Distribute a fixed volume. ID: `hollow-sea-bonus`.

**Nila says:** A second pulse came from the open sea.

**Player instruction:** Receive four cones of radius 4 dm and height 4 dm.

- **Receiver radius:** 2 dm / 3 dm / 4 dm / 6 dm
- **Connected receivers:** 1 to 8 in steps of 1

**Starting setup:** Receiver radius: 4 dm; Connected receivers: 2

**A correct setup:** Receiver radius: 4 dm; Connected receivers: 1

**When it works:** The returning tide has two possible maps.

**Hints, one at a time:**

1. Remove the common π over three.
2. The receiver count times radius cubed is 64.
3. Connect one radius-4 or eight radius-2 chambers.

**Another way to picture it:** Eight small capacities are bracketed against the one large chamber.

## Feedback for each misconception

- `basin-rim`: The stone rim fixes the mouth side. Keep that side and change the perpendicular depth.
- `basin-shelf`: The rock blocks that width. Use a mouth side of four decimetres or less.
- `basin-dry`: Dry space remains in the glass. Reduce the basin’s capacity.
- `basin-return`: Water returned through the pipe. Increase the basin’s capacity.
- `siphon-collar-wide`: That mouth is too wide for the collar. Compare twice the radius with the collar.
- `siphon-collar-narrow`: That mouth is too narrow for the collar. Compare twice the radius with the collar.
- `siphon-pin`: The drum stops at six tips. Change the cup so fewer, larger measures reach the target.
- `siphon-checkpoint`: Count only the first two measures. The sensor reading after two tips does not match yet.
- `siphon-short`: Dry space remains in the tank. Increase the delivery.
- `siphon-over`: Water returned through the pipe. Reduce the delivery.
- `bank-dry`: Dry space remains in the chambers. Reduce the bank’s total capacity.
- `bank-return`: Water returned through the pipe. Increase the bank’s total capacity.
- `hollow-l1-box`: That depth gives the whole box 48. Our basin takes only a third.
- `hollow-l2-collar`: That radius would stretch the mouth to eight. The collar is four across.
- `hollow-l3-shelf-exact`: Your water calculation works. The rock still blocks that width.
- `hollow-l4-pin-exact`: Nine measures would deliver enough. This drum stops at six.
- `hollow-l4-limit-full`: Six is a limit. Watch when the target first fills.
- `hollow-l5-quarter`: The water is shared between four spheres. Each receives only a quarter of what it needs.
- `hollow-l6-double-side`: Doubling the side made the mouth area four times as large. How much depth can you keep?
- `hollow-l7-checkpoint-full`: You reached the full amount by the second tip. At that point only a quarter should have arrived.
- `hollow-l7-one-tip`: The sensor recorded at least two tips.
- `hollow-l8-half`: Those hold half the pulse. Look at the return pipe.
- `hollow-l8-each-whole`: Each receiver has room for the whole pulse.

## Rewards and recap

- **Cavern Mapper:** finish the mission.
- **Flow Restorer:** solve a level after a test that did not work.
- **Tide Engineer:** make every skill secure.
- One survey section is collected for each level.

- Pyramids and cones take a third of base area times height.
- Doubling a sphere’s radius multiplies capacity by eight.
- Equal volumes can hide different shapes.
