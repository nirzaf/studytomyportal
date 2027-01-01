# The Foldaway Sky

Generated from `../../packages/game-engine/foldaway-sky.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Mechanical construction puzzle
- **Setting:** A mountain plateau at last light. Two lorries carry what looks like a single flat sheet; lift its corners and a portable observatory begins to emerge, its two arms reaching for the latches on an observing platform.
- **Player role:** Deployment engineer
- **Guide:** Nalin, the expedition’s instrument designer, who packed the instructions underneath the observatory
- **Mission:** Find the parts, repair the deliveries and place both catches so the observatory opens on the night sky.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> I made an observatory that packs flat. I may have packed the instructions underneath it.
>
> Read the part trays and decide where each arm should stop before you unfold it.

## Educational mapping

| Skill                           | Learning objective                                                                         | Mechanic                                                                      | Evidence                                                                            |
| ------------------------------- | ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Read an entry                   | The row comes first, even if the headings move. An entry of zero has a valid address.      | Cross a row rail with a column rail and prepare the right number of clips.    | Both rails identify the named drawer and the clip count equals its value.           |
| Apply a scaled adjustment       | Addition and subtraction operate on corresponding positions. A scalar affects every entry. | Stack or lift whole supply trays and set two counters for the unlabelled row. | The visible constraint, the complete non-negative stock and both predictions agree. |
| Compute and interpret a product | Each output uses a row of counts and the same column of lengths.                           | Select segment lengths and place catches along the two arms.                  | Both catches match the calculated lengths and the requested arrangement works.      |

## Scene

A drawer table on the left and a folded observatory model on the right, under a dusk sky. Ribs have square ends and links have round ends, one texture for each. Both arms extend from the same zero mark along one ruler, North above South, so the longer arm can change sides while the total reach stays fixed.

## Levels

### A rattle in the tray

Tutorial (stage 2). Skill: Read an entry. ID: `foldaway-sky-l1`.

**Nalin says:** I heard something in the lower row. Follow the links down.

**Player instruction:** Find South’s links and give each one a retaining clip.

- **Row:** 1 to 2 in steps of 1
- **Column:** 1 to 3 in steps of 1
- **Retaining clips:** 0 to 9 in steps of 1

**Starting setup:** Row: 1; Column: 2; Retaining clips: 2

**A correct setup:** Row: 2; Column: 2; Retaining clips: 5

**When it works:** Second row, second column. Five links accounted for.

**Hints, one at a time:**

1. Read down the left edge first.
2. Keep the second column.
3. Set row two, column two and five clips.

**Another way to picture it:** The two handles are traced in order: row first, then column.

### A late delivery

Guided exploration (stage 3). Skill: Apply a scaled adjustment. ID: `foldaway-sky-l2`.

**Nalin says:** The van brought two ribs for North. I still need the total downstairs.

**Player instruction:** Give North three ribs. Set the counters for everything South will have.

- **Trays:** Add / Remove
- **Identical trays:** 1 to 3 in steps of 1
- **South ribs afterwards:** 0 to 9 in steps of 1
- **South links afterwards:** 0 to 9 in steps of 1

**Starting setup:** Trays: Add; Identical trays: 1; South ribs afterwards: 1; South links afterwards: 3

**A correct setup:** Trays: Add; Identical trays: 1; South ribs afterwards: 3; South links afterwards: 4

**When it works:** The old parts stayed in their drawers.

**Hints, one at a time:**

1. North begins with one rib.
2. Add the two lower rows entry by entry.
3. Add one tray. Set South to three ribs and four links.

**Another way to picture it:** The two layers are offset so both rows of stock and delivery remain visible.

### The sideways manifest

Challenge (stage 4). Skill: Read an entry. ID: `foldaway-sky-l3`.

**Nalin says:** Someone turned the labels round. An empty drawer is still a drawer.

**Player instruction:** Inspect North’s links and take one retaining clip for every link there.

- **Row:** 1 to 3 in steps of 1
- **Column:** 1 to 2 in steps of 1
- **Retaining clips:** 0 to 9 in steps of 1

**Starting setup:** Row: 1; Column: 2; Retaining clips: 4

**A correct setup:** Row: 2; Column: 1; Retaining clips: 0

**When it works:** Zero links. The drawer was in exactly the right place.

**Hints, one at a time:**

1. Links is now a row.
2. North is the first column.
3. Set two, one, zero.

**Another way to picture it:** Each heading is linked to its former position and the empty cell stays outlined.

### The duplicate crate

Challenge (stage 4). Skill: Apply a scaled adjustment. ID: `foldaway-sky-l4`.

**Nalin says:** We counted a crate twice. Take back the entire crate.

**Player instruction:** Restore the North link count to three and predict South’s remaining pair.

- **Trays:** Add / Remove
- **Identical trays:** 1 to 3 in steps of 1
- **South ribs afterwards:** 0 to 9 in steps of 1
- **South links afterwards:** 0 to 9 in steps of 1

**Starting setup:** Trays: Add; Identical trays: 1; South ribs afterwards: 7; South links afterwards: 7

**A correct setup:** Trays: Remove; Identical trays: 1; South ribs afterwards: 5; South links afterwards: 3

**When it works:** One crate left all four drawers.

**Hints, one at a time:**

1. Six links must fall to three.
2. One tray contains three North links.
3. Remove one. Leave five ribs and three links in South.

**Another way to picture it:** One matching group is outlined in every cell of the board.

### First extension

Problem-solving mission (stage 5). Skill: Compute and interpret a product. ID: `foldaway-sky-l5`.

**Nalin says:** There are three parts in the first arm. That doesn’t make it three metres long.

**Player instruction:** Place both catches where the two arms will end.

- **North catch:** 0 to 15m in steps of 1
- **South catch:** 0 to 15m in steps of 1

**Starting setup:** North catch: 3m; South catch: 4m

**A correct setup:** North catch: 7m; South catch: 11m

**When it works:** One length column served both arms.

**Hints, one at a time:**

1. Give each type its own length.
2. North has two lots of two and one lot of three.
3. Pin North at seven and South at eleven.

**Another way to picture it:** Full-size ruler segments lie directly below both rows of parts.

### An incomplete address

Problem-solving mission (stage 5). Skill: Read an entry. ID: `foldaway-sky-l6`.

**Nalin says:** The label only says ‘North, two more than the links’. There are two fives on this rack.

**Player instruction:** Find North’s drawer holding two more pieces than North’s links. Set its address and clip count.

- **Row:** 1 to 2 in steps of 1
- **Column:** 1 to 3 in steps of 1
- **Retaining clips:** 0 to 9 in steps of 1

**Starting setup:** Row: 2; Column: 1; Retaining clips: 5

**A correct setup:** Row: 1; Column: 3; Retaining clips: 5

**When it works:** The number alone could have sent us to the other arm.

**Hints, one at a time:**

1. Work along North only.
2. Three links plus two gives five.
3. Use row one, column three and five clips.

**Another way to picture it:** South is masked temporarily and the two neighbouring North cells are linked.

### Two empty sockets

Advanced mission (stage 6). Skill: Apply a scaled adjustment. ID: `foldaway-sky-l7`.

**Nalin says:** The travelling cases must go back. North can keep one rib.

**Player instruction:** Leave exactly one North rib. Predict both South entries after returning complete trays.

- **Trays:** Add / Remove
- **Identical trays:** 1 to 3 in steps of 1
- **South ribs afterwards:** 0 to 9 in steps of 1
- **South links afterwards:** 0 to 9 in steps of 1

**Starting setup:** Trays: Remove; Identical trays: 1; South ribs afterwards: 2; South links afterwards: 6

**A correct setup:** Trays: Remove; Identical trays: 2; South ribs afterwards: 0; South links afterwards: 5

**When it works:** A zero kept both rows in alignment.

**Hints, one at a time:**

1. Seven must fall by six.
2. Subtract two copies of every tray entry.
3. Remove two. Set South to zero ribs and five links.

**Another way to picture it:** Two trays together are displayed as 6 4 / 4 2 beside the stock board.

### Two windows in the dark

Final challenge (stage 7). Skill: Compute and interpret a product. ID: `foldaway-sky-l8`.

**Nalin says:** There are two windows in the clouds. We have enough parts for either.

**Player instruction:** Choose one kit for both arms. Make their reaches differ by four metres and place both catches.

- **Length kit:** Quartz (rib 3 m, link 1 m) / Opal (rib 1 m, link 3 m) / Slate (rib 2 m, link 2 m)
- **North catch:** 0 to 15m in steps of 1
- **South catch:** 0 to 15m in steps of 1

**Starting setup:** Length kit: Slate (rib 2 m, link 2 m); North catch: 8m; South catch: 8m

**A correct setup:** Length kit: Quartz (rib 3 m, link 1 m); North catch: 10m; South catch: 6m

**When it works:** North has the long reach. Look at that pair of galaxies.

**Hints, one at a time:**

1. Compare the counts of ribs on the two arms.
2. Use a kit in which one part is two metres longer.
3. Quartz needs ten then six. Opal needs six then ten.

**Another way to picture it:** The two possible rulers are superimposed at the same zero mark.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### South latch

Challenge (stage 4). Skill: Read an entry. ID: `foldaway-sky-r1`.

**Nalin says:** South has moved.

**Player instruction:** Clip South’s links.

- **Row:** 1 to 3 in steps of 1
- **Column:** 1 to 2 in steps of 1
- **Retaining clips:** 0 to 9 in steps of 1

**Starting setup:** Row: 3; Column: 2; Retaining clips: 1

**A correct setup:** Row: 3; Column: 1; Retaining clips: 4

**When it works:** Ready for transport.

**Hints, one at a time:**

1. Read the header above each column.
2. Use the bottom row.
3. Choose three, one, four.

**Another way to picture it:** The two labels are spotlighted in sequence.

### Double delivery

Challenge (stage 4). Skill: Apply a scaled adjustment. ID: `foldaway-sky-r2`.

**Nalin says:** Two vans look identical.

**Player instruction:** Give North four links. Predict South.

- **Trays:** Add / Remove
- **Identical trays:** 1 to 3 in steps of 1
- **South ribs afterwards:** 0 to 9 in steps of 1
- **South links afterwards:** 0 to 9 in steps of 1

**Starting setup:** Trays: Add; Identical trays: 1; South ribs afterwards: 4; South links afterwards: 2

**A correct setup:** Trays: Add; Identical trays: 2; South ribs afterwards: 6; South links afterwards: 3

**When it works:** Both vans accounted for.

**Hints, one at a time:**

1. North begins at zero links.
2. Double both entries in the bottom tray row.
3. Add two and set six, three.

**Another way to picture it:** Both South deliveries are outlined against the old stock.

### The soft joint

Challenge (stage 4). Skill: Compute and interpret a product. ID: `foldaway-sky-r3`.

**Nalin says:** No North ribs today.

**Player instruction:** Set both catches.

- **North catch:** 0 to 15m in steps of 1
- **South catch:** 0 to 15m in steps of 1

**Starting setup:** North catch: 12m; South catch: 5m

**A correct setup:** North catch: 8m; South catch: 11m

**When it works:** Four links did the whole first job.

**Hints, one at a time:**

1. Read the links in the second column.
2. North reaches four times two.
3. Place eight then eleven.

**Another way to picture it:** The zero-width rib contribution stays named in the visual sum.

## Bonus mission

Unlocked when every skill is secure.

### The ten-metre mark

Bonus mission (stage 8). Skill: Compute and interpret a product. ID: `foldaway-sky-bonus`.

**Nalin says:** One lamp must land exactly at ten.

**Player instruction:** Put exactly one end at ten metres. Predict both reaches.

- **Length kit:** Quartz (rib 3 m, link 1 m) / Opal (rib 1 m, link 3 m) / Slate (rib 2 m, link 2 m)
- **North catch:** 0 to 15m in steps of 1
- **South catch:** 0 to 15m in steps of 1

**Starting setup:** Length kit: Opal (rib 1 m, link 3 m); North catch: 11m; South catch: 6m

**A correct setup:** Length kit: Quartz (rib 3 m, link 1 m); North catch: 9m; South catch: 10m

**When it works:** That is our aim point.

**Hints, one at a time:**

1. Either arm can light it.
2. Try equal lengths or longer ribs.
3. Use Quartz at nine and ten, or Slate at ten and eight.

**Another way to picture it:** The lamp is placed across both rulers at ten metres.

## Feedback for each misconception

- `drawer-row`: Read the drawer label on the left first. The row comes before the column.
- `drawer-column`: Trace the heading down from the top to find the right column.
- `drawer-clips`: Pair every item with one clip.
- `tray-shortage`: This tray would remove more pieces than this drawer holds.
- `tray-north`: Which way should North’s count move? Use the same sign and multiplier on this entry.
- `tray-south-ribs`: Use the same sign and multiplier on this entry. South’s ribs change with the whole tray.
- `tray-south-links`: Use the same sign and multiplier on this entry. South’s links change with the whole tray.
- `rail-offset`: The reaches must differ by four metres. Compare the two arms before placing the catches.
- `rail-lamp`: Exactly one end must land at ten metres. Compare both reaches with the lamp.
- `rail-north`: Count each part at its own length on this arm. The North catch is not where the arm ends.
- `rail-south`: Count each part at its own length on this arm. The South catch is not where the arm ends.
- `fold-l1-north`: The clips match this drawer, but you visited North.
- `fold-l3-headings`: Read the new headings. That is South’s rib drawer.
- `fold-l6-amount`: Five fits the amount. Which row does the tag name?
- `fold-l2-delivery`: That is the delivery alone. Look underneath it.
- `fold-l4-upper`: You corrected the upper drawer only. Each crate has a lower row too.
- `fold-l7-downstairs`: You returned the second batch upstairs. Account for it downstairs too.
- `fold-r2-one-van`: One delivery provides only two links.
- `fold-l5-links-alone`: That measures the links alone. Include the rib.
- `fold-l8-slate`: Both pins fit. Equal lengths missed the four-metre offset.
- `fold-bonus-opal`: Eleven is beyond the lamp.

## Rewards and recap

- **First Light:** finish the mission.
- **Field Repair:** solve a level after a test that did not work.
- **Deployment Engineer:** make every skill secure.
- One field-log drawing is collected for each level.

- A drawer has a row and a column.
- A tray changes every matching position.
- Each row meets the same length column.
