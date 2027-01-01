# The Clayback Parade

Generated from `../../packages/game-engine/clayback-parade.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Printmaking puzzle
- **Setting:** A walking print studio that unfolds from the back of Polo, a huge mechanical pangolin, above strips of pressure-sensitive clay on a riverside parade route.
- **Player role:** Puppeteer of Polo’s feet
- **Guide:** Ami, a young mural artist who has hidden a river scene inside eight strips of pressure-sensitive clay
- **Mission:** Programme Polo’s feet, walk each fresh strip and peel it up to reveal all eight panels of Ami’s river float.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Under the transparent floor, a broad foot settles and lifts. On the paper above, a reed appears, but the river vanishes.
>
> Can you make a picture with the spaces Polo leaves untouched?
>
> Look underneath the soles. Plan where to press hard and where to tread lightly.

## Educational mapping

| Skill                | Learning objective                                                                        | Mechanic                                                                     | Evidence                                                                                                      |
| -------------------- | ----------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Read a contact patch | Find the mean pressure of a sole from its real contact area and the total downward force. | Take a rubbing, frame the scales that touch and calibrate the pressure dial. | The frame matches the real contact and the dial matches force ÷ area, even with raised scales or two pistons. |
| Control one variable | Change pressure by changing only the contact area or only the force.                      | Programme two footprints with one control locked.                            | Both prints land inside their bands, including when the load changes between steps.                           |
| Share a fixed supply | Share twelve plates across three feet so every print meets its own pressure condition.    | Partition the plate rack across three hinged feet.                           | All twelve plates are used once and every zone responds as specified.                                         |

## Scene

A cutaway of Polo, an original mechanical pangolin, with brass pistons over a strip of ochre clay and each sole drawn from below. Lowered scales are textured and numbered; raised scales are hatched with a visible gap and labelled. Each print shows its band before the walk; after the walk the peeled sheet keeps the exact reading, with a dotted outline below the band, a filled motif inside it, spread ink above it and a white space for a protected bank.

## Levels

### The printer’s paw

Tutorial (stage 2). Skill: Read a contact patch. ID: `clayback-parade-l1`.

**Ami says:** I can see two scales across the front. Tip the puppet and look behind them.

**Player instruction:** Measure the whole contact patch. Set the pressure in pascals.

- **Frame: contact area:** 1 to 8 m² in steps of 1
- **Pressure dial:** 10 to 240 Pa in steps of 10

**Starting setup:** Frame: contact area: 2 m²; Pressure dial: 80 Pa

**A correct setup:** Frame: contact area: 4 m²; Pressure dial: 40 Pa

**When it works:** Forty newtons on each square metre gives forty pascals.

**Hints, one at a time:**

1. Follow the marks on the clay.
2. There are four equal marks.
3. Set four square metres and forty pascals.

**Another way to picture it:** Sixteen 10 N counters are shared out among the four prints.

### Reeds and ripples

Guided exploration (stage 3). Skill: Control one variable. ID: `clayback-parade-l2`.

**Ami says:** Can the second step be gentler with the same push?

**Player instruction:** Unfold a fan for each print. Make the reed first and the ripple second.

- **Reed scales:** 1 to 6 m² in steps of 1
- **Ripple scales:** 1 to 6 m² in steps of 1

**Starting setup:** Reed scales: 6 m²; Ripple scales: 3 m²

**A correct setup:** Reed scales: 3 m²; Ripple scales: 6 m²

**When it works:** Twice the area halved the pressure.

**Hints, one at a time:**

1. Both feet push equally.
2. Try sharing 120 among three.
3. Use three, then six.

**Another way to picture it:** One 120 N strip is laid separately across both widths.

### The false footprint

Challenge (stage 4). Skill: Read a contact patch. ID: `clayback-parade-l3`.

**Ami says:** Two scales came back perfectly clean.

**Player instruction:** Measure only the contact. Calibrate the dragonfly stamp.

- **Frame: contact area:** 1 to 8 m² in steps of 1
- **Pressure dial:** 10 to 240 Pa in steps of 10

**Starting setup:** Frame: contact area: 8 m²; Pressure dial: 30 Pa

**A correct setup:** Frame: contact area: 6 m²; Pressure dial: 40 Pa

**When it works:** The load went through six touching scales.

**Hints, one at a time:**

1. Look through the side window.
2. Remove two from eight.
3. Divide 240 by six. Choose six and forty.

**Another way to picture it:** A rubbing shows the pad with two unmarked squares.

### The double drum

Challenge (stage 4). Skill: Control one variable. ID: `clayback-parade-l4`.

**Ami says:** The fans are pinned shut. Make the second print stronger.

**Player instruction:** Programme two pushes. Reveal both drum patterns.

- **Small drum push:** 60 to 360 N in steps of 60
- **Big drum push:** 60 to 360 N in steps of 60

**Starting setup:** Small drum push: 300 N; Big drum push: 180 N

**A correct setup:** Small drum push: 180 N; Big drum push: 300 N

**When it works:** With equal contact, the stronger push gave greater pressure.

**Hints, one at a time:**

1. The area stays at three.
2. Multiply each band’s middle value by three.
3. Use 180 N, then 300 N.

**Another way to picture it:** Three equal force arrows sit under each piston.

### A tail made of water

Problem-solving mission (stage 5). Skill: Share a fixed supply. ID: `clayback-parade-l5`.

**Ami says:** Every scale you lend the tail is one the spray cannot use.

**Player instruction:** Share all twelve scales. Print every part of the tail.

- **Tail tip scales:** 1 to 6 m² in steps of 1
- **Curl scales:** 1 to 6 m² in steps of 1
- **Spray scales:** 1 to 6 m² in steps of 1

**Starting setup:** Tail tip scales: 4 m²; Curl scales: 4 m²; Spray scales: 4 m²

**A correct setup:** Tail tip scales: 2 m²; Curl scales: 4 m²; Spray scales: 6 m²

**When it works:** Two designs can satisfy the same three bands.

**Hints, one at a time:**

1. Fix the exact target first.
2. Two scales at the tip leave ten.
3. Try two, four and six.

**Another way to picture it:** Ten movable plate outlines wait between the last two feet.

### The hidden piston

Problem-solving mission (stage 5). Skill: Read a contact patch. ID: `clayback-parade-l6`.

**Ami says:** The small piston joined in. There is only one footprint.

**Player instruction:** Calibrate the shared sole. Include both pushes.

- **Frame: contact area:** 1 to 8 m² in steps of 1
- **Pressure dial:** 10 to 240 Pa in steps of 10

**Starting setup:** Frame: contact area: 6 m²; Pressure dial: 50 Pa

**A correct setup:** Frame: contact area: 5 m²; Pressure dial: 60 Pa

**When it works:** Add both downward forces before sharing.

**Hints, one at a time:**

1. Check both arrows.
2. The total is 300 N.
3. Choose five and sixty.

**Another way to picture it:** The two arrows merge into thirty 10 N counters above five patches.

### Two banks, one river

Advanced mission (stage 6). Skill: Control one variable. ID: `clayback-parade-l7`.

**Ami says:** The second bank must match the first even though the push doubles.

**Player instruction:** Choose both contact areas. Keep the river at sixty pascals.

- **Near bank scales:** 1 to 6 m² in steps of 1
- **Far bank scales:** 1 to 6 m² in steps of 1

**Starting setup:** Near bank scales: 2 m²; Far bank scales: 2 m²

**A correct setup:** Near bank scales: 2 m²; Far bank scales: 4 m²

**When it works:** Doubling force and area together kept the pressure unchanged.

**Hints, one at a time:**

1. Set the lighter step first.
2. Each square takes 60 N.
3. Use two, then four.

**Another way to picture it:** A copy of the first force-and-area diagram sits beside itself.

### The bird inside the river

Final challenge (stage 7). Skill: Share a fixed supply. ID: `clayback-parade-l8`.

**Ami says:** The wings can face three ways. Which bird will your feet draw?

**Player instruction:** Share twelve scales across the three presses. Reveal a bird with every feather intact.

- **Left wing scales:** 1 to 6 m² in steps of 1
- **Body scales:** 1 to 6 m² in steps of 1
- **Right wing scales:** 1 to 6 m² in steps of 1

**Starting setup:** Left wing scales: 2 m²; Body scales: 5 m²; Right wing scales: 5 m²

**A correct setup:** Left wing scales: 3 m²; Body scales: 5 m²; Right wing scales: 4 m²

**When it works:** You chose a flight path with the size of your footprints.

**Hints, one at a time:**

1. Find the working widths for each part.
2. The left wing takes three or four scales.
3. Try three, five and four.

**Another way to picture it:** Valid widths are shaded on three six-place rails beside the rack of twelve.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### The otter’s toes

Challenge (stage 4). Skill: Read a contact patch. ID: `clayback-parade-r1`.

**Ami says:** This pad has two tucked toes.

**Player instruction:** Six scales, two raised. Combine downward pushes of 200 and 80 N. Measure area and pressure.

- **Frame: contact area:** 1 to 8 m² in steps of 1
- **Pressure dial:** 10 to 240 Pa in steps of 10

**Starting setup:** Frame: contact area: 4 m²; Pressure dial: 50 Pa

**A correct setup:** Frame: contact area: 4 m²; Pressure dial: 70 Pa

**When it works:** The otter has four clear toes.

**Hints, one at a time:**

1. Count contact.
2. Add to 280 N.
3. Set four and seventy.

**Another way to picture it:** A 280 N bar splits into four equal parts.

### Twin shells

Challenge (stage 4). Skill: Control one variable. ID: `clayback-parade-r2`.

**Ami says:** Now the push falls.

**Player instruction:** Keep 60 Pa as forces fall from 180 to 120 N.

- **First shell scales:** 1 to 6 m² in steps of 1
- **Second shell scales:** 1 to 6 m² in steps of 1

**Starting setup:** First shell scales: 2 m²; Second shell scales: 3 m²

**A correct setup:** First shell scales: 3 m²; Second shell scales: 2 m²

**When it works:** The twin shells match.

**Hints, one at a time:**

1. Divide by sixty.
2. Start at three.
3. Use three then two.

**Another way to picture it:** One 60 N arrow and its matching plate are taken away.

### The delta mouth

Challenge (stage 4). Skill: Share a fixed supply. ID: `clayback-parade-r3`.

**Ami says:** Three streams share one mouth.

**Player instruction:** Use twelve scales. Pushes are 120, 240 and 180 N. Meet 24–30, 80–120 and 30–36 Pa.

- **Left stream scales:** 1 to 6 m² in steps of 1
- **Centre stream scales:** 1 to 6 m² in steps of 1
- **Right stream scales:** 1 to 6 m² in steps of 1

**Starting setup:** Left stream scales: 4 m²; Centre stream scales: 4 m²; Right stream scales: 4 m²

**A correct setup:** Left stream scales: 4 m²; Centre stream scales: 2 m²; Right stream scales: 6 m²

**When it works:** Three channels meet.

**Hints, one at a time:**

1. Start in the middle.
2. Use two or three there.
3. Try four, two, six.

**Another way to picture it:** Each stream’s limits are laid over its print.

## Bonus mission

Unlocked when every skill is secure.

### The unprinted river

Bonus mission (stage 8). Skill: Share a fixed supply. ID: `clayback-parade-bonus`.

**Ami says:** Leave the banks untouched.

**Player instruction:** Use twelve scales under 180, 120 and 240 N. Keep the banks at or below 36 and 60 Pa respectively. Print the middle at 60 Pa or above.

- **Left bank scales:** 1 to 6 m² in steps of 1
- **Middle scales:** 1 to 6 m² in steps of 1
- **Right bank scales:** 1 to 6 m² in steps of 1

**Starting setup:** Left bank scales: 4 m²; Middle scales: 4 m²; Right bank scales: 4 m²

**A correct setup:** Left bank scales: 5 m²; Middle scales: 1 m²; Right bank scales: 6 m²

**When it works:** The white spaces drew the banks.

**Hints, one at a time:**

1. Keep the centre narrow.
2. Reserve at least five plates on the left.
3. Try six, two, four.

**Another way to picture it:** The protected banks are hatched: they must stay blank, and the middle fills once it reaches 60 Pa.

## Feedback for each misconception

- `rack-left`: Some scales are still on the rack.
- `rack-over`: The last foot is borrowing plates already in use.
- `count-contact`: Count only touching scales.
- `share-force`: Share the whole downward force.
- `faint-1`: The first print is too faint: its pressure is below the band.
- `faint-2`: The second print is too faint: its pressure is below the band.
- `spread-1`: The first print has spread: its pressure is above the band.
- `spread-2`: The second print has spread: its pressure is above the band.
- `spread-3`: The third print has spread: its pressure is above the band.
- `bank-1`: The left bank took an unwanted print.
- `clay-l1-two`: The back row touches too. Count both rows.
- `clay-l2-faint`: The push is spreading too widely. Fold some scales in.
- `clay-l3-eight`: The outline includes two air gaps. What actually left a mark?
- `clay-l4-weak`: Three squares share that force. Each needs close to one hundred newtons.
- `clay-l5-tip`: Thirty pascals leaves the tip faint. Concentrate the push.
- `clay-l6-fifty`: One folded scale is still carrying no load.
- `clay-l7-equal`: Equal areas with a doubled force give twice the pressure on the second bank.
- `clay-l8-five`: That gives 48 Pa. The lowest working pressure here is 60 Pa.
- `clay-r1-small`: Include the smaller push too.
- `clay-r2-fewer`: The lighter step needs fewer scales.
- `clay-r3-centre`: Narrow the centre to increase its pressure.
- `clay-bonus-outer`: The outer feet must spread their load.

## Rewards and recap

- **Parade Pilot:** finish the mission.
- **Fresh Sheet:** solve a level after a test that did not work.
- **Master Printmaker:** make every skill secure.
- One float relief is collected for each level.

- Count contact: only scales that touch the clay carry the push, and each adds one square metre.
- Share the force: pressure in pascals is the whole downward force in newtons divided by the contact area in square metres.
- Multiply force and area by the same number to keep the pressure steady; more area spreads a push and more force concentrates it.
