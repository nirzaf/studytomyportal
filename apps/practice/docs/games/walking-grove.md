# The Walking Grove

Generated from `../../packages/game-engine/walking-grove.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Creature strategy and moving habitat simulation
- **Setting:** A grove of small trees that walks to a new clearing every spring. Its roots lift like feet, and a crew of eight tiny gliders called flits keeps the whole grove upright.
- **Player role:** Grove pilot
- **Guide:** Kes, the keeper of the seed bank, who rides in the crook of the tallest branch and steers with two flexible boughs
- **Mission:** Pilot the walking grove to the flowering clearing by calling exactly the right flits for every task, so that the crew can wake a day garden or a night garden.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Every spring the grove walks to a new clearing. A root lifts slowly and waits, while Fig, flit eight, tries to answer three rustling leaves at once and wraps its tail around them all.
>
> Three invitations, one very busy flit. We need a pilot who can count passengers.
>
> Meet the crew on the branch. Test a call, watch who moves and reshape the grove.

## Educational mapping

| Skill                              | Learning objective                                           | Mechanic                                                                                                             | Evidence                                                                                                                       |
| ---------------------------------- | ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Gather with intersection and union | Form intersections and unions of two sets.                   | Combine two leaf calls with Both or Either, then grow exactly enough perches for the flits who answer.               | The called group and the number of perches both match: an intersection needs both traits, and a union counts each member once. |
| Shelter with complements           | Construct complements relative to the current universal set. | Lower leaf awnings over regions of a living Venn diagram and set out one seed cup for each sheltered flit.           | Every intended flit, and only those flits, is sheltered with one cup each, using today’s crew as the universal set.            |
| Steer with two sets                | Predict how two sets interact and partition the crew.        | Send a separate set call down each bough and watch who rides left, right, in the middle sling or stays on the trunk. | Every flit arrives at a permitted destination, so the overlap, the two parts on their own and the rest are all correct.        |

## Scene

Eight original flits, each with a permanent number badge. A cheek frill is a scalloped ruff, spots are ringed dots and a crown is a row of curls, so every trait reads without colour. The crew roll lists today’s universal set; absent flits rest at the nursery. Awnings are hatched leaves, empty perches and cups are outlined, and every group is also listed in words.

## Levels

### Two rustles

Tutorial (stage 2). Skill: Gather with intersection and union. ID: `walking-grove-l1`.

**Kes says:** Only a flit wearing both marks can lift this branch.

**Player instruction:** Call everyone with a frill and spots together. Grow one perch for each.

- **First leaf:** Frill (F) / Spots (S) / Crown of curls (C)
- **Second leaf:** Frill (F) / Spots (S) / Crown of curls (C)
- **Join the leaves:** Both · intersection ∩ / Either · union ∪
- **Perches:** 0 to 8 in steps of 1

**Starting setup:** First leaf: Frill (F); Second leaf: Spots (S); Join the leaves: Either · union ∪; Perches: 4

**A correct setup:** First leaf: Frill (F); Second leaf: Spots (S); Join the leaves: Both · intersection ∩; Perches: 2

**When it works:** Two buds open with a pop. Fig has a crown too. That doesn’t stop Fig belonging to both groups.

**Hints, one at a time:**

1. Inspect the two marks separately.
2. Keep only flits on both lists.
3. Use F and S, Both, two perches.

**Another way to picture it:** The frill roll and the spots roll lie side by side, with one connecting thread for each flit number on both.

### The rain that falls upwards

Guided exploration (stage 3). Skill: Shelter with complements. ID: `walking-grove-l2`.

**Kes says:** The frilled flits love the mist. The rest want dry tails.

**Player instruction:** Shelter the complement of F. Give each sheltered flit one cup.

- **Frill only awning:** Raised / Lowered
- **Both awning:** Raised / Lowered
- **Spots only awning:** Raised / Lowered
- **Neither awning:** Raised / Lowered
- **Seed cups:** 0 to 8 in steps of 1

**Starting setup:** Frill only awning: Raised; Both awning: Raised; Spots only awning: Raised; Neither awning: Lowered; Seed cups: 2

**A correct setup:** Frill only awning: Raised; Both awning: Raised; Spots only awning: Lowered; Neither awning: Lowered; Seed cups: 4

**When it works:** The leaves curl down with a rustle. All four lack a frill, including the spotted pair.

**Hints, one at a time:**

1. Trace the frilled crown.
2. Cover every region outside it.
3. Lower Spots only and Neither. Set four cups.

**Another way to picture it:** The whole crew is outlined, then the frill crown is hatched so the uncovered complement stands out.

### The crowded fruit branch

Challenge (stage 4). Skill: Gather with intersection and union. ID: `walking-grove-l3`.

**Kes says:** I counted four frills and three crowns. Why are there empty seats?

**Player instruction:** Gather everyone carrying a frill or a crown or both. Match the perches to the passengers.

- **First leaf:** Frill (F) / Spots (S) / Crown of curls (C)
- **Second leaf:** Frill (F) / Spots (S) / Crown of curls (C)
- **Join the leaves:** Both · intersection ∩ / Either · union ∪
- **Perches:** 0 to 8 in steps of 1

**Starting setup:** First leaf: Frill (F); Second leaf: Crown of curls (C); Join the leaves: Either · union ∪; Perches: 7

**A correct setup:** First leaf: Frill (F); Second leaf: Crown of curls (C); Join the leaves: Either · union ∪; Perches: 5

**When it works:** Fruit drops with five hollow taps. The two shared passengers came once each.

**Hints, one at a time:**

1. Read this crew’s roll.
2. Combine the lists and strike repeated names.
3. F and C, Either, five.

**Another way to picture it:** Flits who appear on both rolls are joined by matching ribbons, so each one is counted once.

### Nursery day

Challenge (stage 4). Skill: Shelter with complements. ID: `walking-grove-l4`.

**Kes says:** The spotted coats collect pollen. Everyone else is on break.

**Player instruction:** Lower the shelters for S′ in the travelling crew. Set out one cup each.

- **Frill only awning:** Raised / Lowered
- **Both awning:** Raised / Lowered
- **Spots only awning:** Raised / Lowered
- **Neither awning:** Raised / Lowered
- **Seed cups:** 0 to 8 in steps of 1

**Starting setup:** Frill only awning: Lowered; Both awning: Raised; Spots only awning: Raised; Neither awning: Lowered; Seed cups: 4

**A correct setup:** Frill only awning: Lowered; Both awning: Raised; Spots only awning: Raised; Neither awning: Lowered; Seed cups: 3

**When it works:** A seed tray retracts an unused cup with a click. Curl has no spots, but Curl stayed behind.

**Hints, one at a time:**

1. Remove the nursery names.
2. Leave spotted coats uncovered.
3. Cover Frill only and Neither with three cups.

**Another way to picture it:** The two absent flits are faded outside the platform’s border, at the nursery.

### Hold the middle

Problem-solving mission (stage 5). Skill: Steer with two sets. ID: `walking-grove-l5`.

**Kes says:** If a flit hears both branches, it holds our middle sling.

**Player instruction:** Put 2 and 6 on the left, 3 and 7 on the right, 5 and 8 in the sling. Keep 1 and 4 on the trunk.

- **Left bough call:** F · frill / S · spots / F′ · no frill / S′ · no spots / Both · F ∩ S / Either · F ∪ S / Neither · (F ∪ S)′ / Outside Both-marked · (F ∩ S)′
- **Right bough call:** F · frill / S · spots / F′ · no frill / S′ · no spots / Both · F ∩ S / Either · F ∪ S / Neither · (F ∪ S)′ / Outside Both-marked · (F ∩ S)′

**Starting setup:** Left bough call: Both · F ∩ S; Right bough call: Either · F ∪ S

**A correct setup:** Left bough call: F · frill; Right bough call: S · spots

**When it works:** Both boughs bend and the sling rises with a rope creak. The centre crew heard both calls.

**Hints, one at a time:**

1. Add the sling names to each side.
2. The left call needs 2, 5, 6 and 8.
3. Use F left and S right.

**Another way to picture it:** A copy of the sling roll hangs above each bough, while each flit still appears only once.

### The solitary footprint

Problem-solving mission (stage 5). Skill: Gather with intersection and union. ID: `walking-grove-l6`.

**Kes says:** Only Plum made this mark. Can you restore the lost call?

**Player instruction:** Choose two leaves that bring only flit seven. Rebuild the exact perch supply.

- **First leaf:** Frill (F) / Spots (S) / Crown of curls (C)
- **Second leaf:** Frill (F) / Spots (S) / Crown of curls (C)
- **Join the leaves:** Both · intersection ∩ / Either · union ∪
- **Perches:** 0 to 8 in steps of 1

**Starting setup:** First leaf: Spots (S); Second leaf: Crown of curls (C); Join the leaves: Either · union ∪; Perches: 1

**A correct setup:** First leaf: Spots (S); Second leaf: Crown of curls (C); Join the leaves: Both · intersection ∩; Perches: 1

**When it works:** Plum rolls into its own footprint with a soft thud. Only Plum has this pair in today’s crew.

**Hints, one at a time:**

1. Inspect Plum.
2. Require the two marks together.
3. Spots and crown, Both, one.

**Another way to picture it:** Plum’s two features are pinned beside the roll, and the absent flits are dimmed.

### A shelter with a hole

Advanced mission (stage 6). Skill: Shelter with complements. ID: `walking-grove-l7`.

**Kes says:** The flits with both marks are spinning silk in the open. The others are getting chilly.

**Player instruction:** Shelter everyone except the group with both a frill and spots. Supply one cup each.

- **Frill only awning:** Raised / Lowered
- **Both awning:** Raised / Lowered
- **Spots only awning:** Raised / Lowered
- **Neither awning:** Raised / Lowered
- **Seed cups:** 0 to 8 in steps of 1

**Starting setup:** Frill only awning: Raised; Both awning: Raised; Spots only awning: Raised; Neither awning: Lowered; Seed cups: 2

**A correct setup:** Frill only awning: Lowered; Both awning: Raised; Spots only awning: Lowered; Neither awning: Lowered; Seed cups: 5

**When it works:** A leaf roof closes around a central skylight with a fabric flick. Only the overlap stayed open.

**Hints, one at a time:**

1. Find the silkwinders first.
2. Leave just their overlap open.
3. Lower every awning except Both. Set five cups.

**Another way to picture it:** The uncovered overlap glows against the three sheltered regions around it.

### The day and night tree

Final challenge (stage 7). Skill: Steer with two sets. ID: `walking-grove-l8`.

**Kes says:** The heavier branch will touch the soil. Will your crew wake the day flowers or the night lanterns?

**Player instruction:** Every flit must ride exactly one side. Keep the flits with only a frill and the flits with only spots together on one side. Ignore crowns. Send the double-marked pair left.

- **Left bough call:** F · frill / S · spots / F′ · no frill / S′ · no spots / Both · F ∩ S / Either · F ∪ S / Neither · (F ∪ S)′ / Outside Both-marked · (F ∩ S)′
- **Right bough call:** F · frill / S · spots / F′ · no frill / S′ · no spots / Both · F ∩ S / Either · F ∪ S / Neither · (F ∪ S)′ / Outside Both-marked · (F ∩ S)′

**Starting setup:** Left bough call: F · frill; Right bough call: S · spots

**A correct setup:** Left bough call: Both · F ∩ S; Right bough call: Outside Both-marked · (F ∩ S)′

**When it works:** Two separate groups. Together they carry everybody.

**Hints, one at a time:**

1. Pair a group with exactly its complement.
2. Try the overlap or the whole union on the left.
3. Use Either left and Neither right.

**Another way to picture it:** Each working split is outlined on its own Venn diagram, without moving the boughs.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Blossom rescue

Challenge (stage 4). Skill: Gather with intersection and union. ID: `walking-grove-r1`.

**Kes says:** Our crown crew needs company.

**Player instruction:** Call every spotted or crowned flit and grow enough places.

- **First leaf:** Frill (F) / Spots (S) / Crown of curls (C)
- **Second leaf:** Frill (F) / Spots (S) / Crown of curls (C)
- **Join the leaves:** Both · intersection ∩ / Either · union ∪
- **Perches:** 0 to 8 in steps of 1

**Starting setup:** First leaf: Spots (S); Second leaf: Crown of curls (C); Join the leaves: Both · intersection ∩; Perches: 1

**A correct setup:** First leaf: Spots (S); Second leaf: Crown of curls (C); Join the leaves: Either · union ∪; Perches: 3

**When it works:** The blossom opens. Nobody here has both traits.

**Hints, one at a time:**

1. Look for separate groups.
2. Join both lists.
3. Choose S and C, Either, three.

**Another way to picture it:** The spots roll and the crown roll open as two loops that do not touch.

### Seed shell rescue

Challenge (stage 4). Skill: Shelter with complements. ID: `walking-grove-r2`.

**Kes says:** Just the unmarked pair.

**Player instruction:** Shelter the complement of F ∪ S. Give one cup each.

- **Frill only awning:** Raised / Lowered
- **Both awning:** Raised / Lowered
- **Spots only awning:** Raised / Lowered
- **Neither awning:** Raised / Lowered
- **Seed cups:** 0 to 8 in steps of 1

**Starting setup:** Frill only awning: Raised; Both awning: Lowered; Spots only awning: Raised; Neither awning: Raised; Seed cups: 2

**A correct setup:** Frill only awning: Raised; Both awning: Raised; Spots only awning: Raised; Neither awning: Lowered; Seed cups: 2

**When it works:** The seed shell closes. Both marks are inside the union.

**Hints, one at a time:**

1. Trace both crowns.
2. Cover the outside.
3. Choose Neither and two.

**Another way to picture it:** One outline wraps around the whole union of the two crowns.

### Swing rescue

Challenge (stage 4). Skill: Steer with two sets. ID: `walking-grove-r3`.

**Kes says:** Pebble wants the swing.

**Player instruction:** Place 3 and 7 left, 2 and 6 right, 1 in the sling and 5 and 8 on the trunk.

- **Left bough call:** F · frill / S · spots / F′ · no frill / S′ · no spots / Both · F ∩ S / Either · F ∪ S / Neither · (F ∪ S)′ / Outside Both-marked · (F ∩ S)′
- **Right bough call:** F · frill / S · spots / F′ · no frill / S′ · no spots / Both · F ∩ S / Either · F ∪ S / Neither · (F ∪ S)′ / Outside Both-marked · (F ∩ S)′

**Starting setup:** Left bough call: S · spots; Right bough call: F · frill

**A correct setup:** Left bough call: F′ · no frill; Right bough call: S′ · no spots

**When it works:** The swing is steady. Pebble answers neither ordinary trait call.

**Hints, one at a time:**

1. Include Pebble twice in the calls.
2. Left passengers lack frills.
3. Use F′ left and S′ right.

**Another way to picture it:** Each bough shows the trait its passengers are missing, crossed out.

## Bonus mission

Unlocked when every skill is secure.

### Canopy bridge

Bonus mission (stage 8). Skill: Steer with two sets. ID: `walking-grove-bonus`.

**Kes says:** One last bridge has a rotating deck.

**Player instruction:** Keep 1 and 4 on the trunk. Put 5 and 8 in the sling. All four remaining passengers ride together on either side.

- **Left bough call:** F · frill / S · spots / F′ · no frill / S′ · no spots / Both · F ∩ S / Either · F ∪ S / Neither · (F ∪ S)′ / Outside Both-marked · (F ∩ S)′
- **Right bough call:** F · frill / S · spots / F′ · no frill / S′ · no spots / Both · F ∩ S / Either · F ∪ S / Neither · (F ∪ S)′ / Outside Both-marked · (F ∩ S)′

**Starting setup:** Left bough call: F · frill; Right bough call: S · spots

**A correct setup:** Left bough call: Both · F ∩ S; Right bough call: Either · F ∪ S

**When it works:** The deck swings into place. One call must collect every marked passenger.

**Hints, one at a time:**

1. The overlap hears both calls.
2. Use a union and its intersection.
3. Try Both left and Either right.

**Another way to picture it:** The smaller group is drawn inside the larger one.

## Feedback for each misconception

- `grove-extra-2`: Fern (flit 2) is in your group but doesn’t belong there. Fern has a cheek frill. Compare the two invitations.
- `grove-extra-3`: Dot (flit 3) is in your group but doesn’t belong there. Dot has a spotted coat. Compare the two invitations.
- `grove-extra-4`: Curl (flit 4) is in your group but doesn’t belong there. Curl has a crown of curls. Compare the two invitations.
- `grove-extra-5`: Pepper (flit 5) is in your group but doesn’t belong there. Pepper has a cheek frill and spots. Compare the two invitations.
- `grove-extra-6`: Moss (flit 6) is in your group but doesn’t belong there. Moss has a cheek frill and a crown of curls. Compare the two invitations.
- `grove-extra-7`: Plum (flit 7) is in your group but doesn’t belong there. Plum has spots and a crown of curls. Compare the two invitations.
- `grove-missing-1`: Pebble (flit 1) belongs in this group but was left out. Pebble has no marks at all. Check the whole crew again.
- `grove-missing-2`: Fern (flit 2) belongs in this group but was left out. Fern has a cheek frill. Check the whole crew again.
- `grove-missing-3`: Dot (flit 3) belongs in this group but was left out. Dot has a spotted coat. Check the whole crew again.
- `grove-missing-4`: Curl (flit 4) belongs in this group but was left out. Curl has a crown of curls. Check the whole crew again.
- `grove-missing-7`: Plum (flit 7) belongs in this group but was left out. Plum has spots and a crown of curls. Check the whole crew again.
- `grove-perches-over`: Everyone in the group has a perch, but some perches are empty. Grow exactly one perch per passenger.
- `grove-perches-short`: Some passengers are hovering without a perch. Grow one perch for each member of the group.
- `grove-cups-over`: Every sheltered flit has a cup, and some cups are left over. Set out one cup each.
- `grove-cups-short`: A sheltered flit is still waiting for a seed cup. Set out one cup each.
- `grove-sling`: Compare the two invitations. The middle sling holds exactly the flits who hear both calls.
- `grove-trunk`: Someone heard neither branch, or the wrong flits stayed behind. Only flits who answer neither call stay on the trunk.
- `grove-side`: Follow the passenger to the requested side. A flit is riding the wrong bough.
- `grove-l1-either`: Fern has a frill but no spots. Should Fern be lifting this branch?
- `grove-l2-neither`: Dot has spots. Does Dot have a frill?
- `grove-l3-seven`: Moss and Fig each appeared on two rolls. Find their second seats.
- `grove-l4-four`: Read the border of today’s platform. Is Curl travelling?
- `grove-l5-both-left`: The left call must reach the centre crew and the two left passengers. Find their shared mark.
- `grove-l6-either`: Dot has spots without curls. That call lets Dot through too.
- `grove-l7-neither`: Fern carries one mark. Only passengers carrying both marks need the opening.
- `grove-l8-sling`: The middle sling still holds two. Try a call and its complement.
- `grove-l8-split`: Everyone has a side. Fern and Dot still need to travel together.
- `grove-l8-pair`: Follow the passenger to the requested side. Pepper and Fig, the double-marked pair, must ride the left bough.

## Rewards and recap

- **Grove Pilot:** finish the mission.
- **Branch Mender:** solve a level after a test that did not work.
- **Keeper of the Crew:** make every skill secure.
- One seed pod is collected for each level.

- Count each passenger once in a union: a flit on both lists still needs only one perch.
- Check the whole crew before taking a complement: it holds everyone in today’s crew outside the group, and nobody at the nursery.
- Shared members answer both calls: the intersection rides in the middle, and a group with its complement carries everybody once.
