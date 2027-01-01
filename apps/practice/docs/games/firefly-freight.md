# Firefly Freight Yard

Generated from `../../packages/game-engine/firefly-freight.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Magnetic yard simulation puzzle
- **Setting:** A twilight miniature railway freight yard delivering punched-metal flower screens for a botanical lantern arch.
- **Player role:** Yard engineer
- **Guide:** Lumi, a glowing firefly carrying a striped tool satchel
- **Mission:** Sort magnetic freight, predict facing-pole pushes and pulls, and identify hidden magnets to light the lantern arch.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Each screen makes a different flower. Can we deliver them all with just a magnet?
>
> Predict what will happen. Run the rig. You can always change it.

## Educational mapping

| Skill               | Learning objective                                                                          | Mechanic                                                                              | Evidence                                                                                    |
| ------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Choose a pickup     | Sort loads and position a crane magnet using material properties and lifting-station data.  | Pick suitable materials (iron vs copper, aluminium and wood) and unguarded pole ends. | Lifts iron at an open end, routes other metals separately and calculates remaining studs.   |
| Predict motion      | Turn rigid bar magnets, predict facing-pole actions and plan multi-step push/pull journeys. | Predict pushes and pulls across single buffers, dual shuttles and three-gap relays.   | Every predicted movement agrees with both pole pairs and the requested travel direction.    |
| Infer a hidden pole | Read paired N/S probe observations to distinguish permanent magnets from plain iron.        | Label covered cartridges from two probe tests and dispatch them at the right gates.   | Uses repulsion from a known pole to prove polarity and assigns each part to the right gate. |

## Scene

A blue-dusk botanical railway yard lit by firefly bokeh, featuring a riveted steel gantry crane, hazard-striped safety guard, bar magnets marked with N triangles and S double lines, cart motion arrows, probe inspection bench, blooming flower arch, and a matching 3D diorama.

## Levels

### A flower in the crane

Tutorial (stage 2). Skill: Choose a pickup. ID: `firefly-freight-l1`.

**Lumi says:** The crane is stronger near its ends. One end is having a rest.

**Player instruction:** Choose a blank the magnet can lift. Line it up with the strongest open part of the bar.

- **Blank material:** Iron / Copper / Wood
- **Crane station:** N end / Middle / S end

**Starting setup:** Blank material: Copper; Crane station: Middle

**A correct setup:** Blank material: Iron; Crane station: N end

**When it works:** Iron rose at the open pole!

**Hints, one at a time:**

1. Read the material tags.
2. Look for iron and an end.
3. Move the iron daisy to N.

**Another way to picture it:** Side view highlights the guarded S end in hazard stripes and circles the open N pole.

### Leave the siding

Guided exploration (stage 3). Skill: Predict motion. ID: `firefly-freight-l2`.

**Lumi says:** Slide the cart away from my lamp. I’m standing on the left.

**Player instruction:** Set the face next to my N. Predict the far face and the way the cart will go. Send it right.

- **Cart left face:** N / S
- **Predicted right face:** N / S
- **Predicted cart movement:** Left (towards lamp) / Right (away from lamp)

**Starting setup:** Cart left face: S; Predicted right face: S; Predicted cart movement: Left (towards lamp)

**A correct setup:** Cart left face: N; Predicted right face: S; Predicted cart movement: Right (away from lamp)

**When it works:** The two north poles push apart.

**Hints, one at a time:**

1. Start at the small gap.
2. To move away, face like poles together.
3. Put N on the left and predict S on the right. Point right.

**Another way to picture it:** Matching N triangles show diverging push arrows across the gap.

### Two routes for three screens

Challenge (stage 4). Skill: Choose a pickup. ID: `firefly-freight-l3`.

**Lumi says:** One metal screen has to travel by hand. Save the wood for tomorrow.

**Player instruction:** Lift one screen. Send the other metal screen by hand. Leave the wood here.

- **Crane load:** A (copper) / B (iron) / C (wood)
- **Hand trolley load:** A (copper) / B (iron) / C (wood)
- **Crane station:** N end / Middle / S end

**Starting setup:** Crane load: A (copper); Hand trolley load: C (wood); Crane station: Middle

**A correct setup:** Crane load: B (iron); Hand trolley load: A (copper); Crane station: S end

**When it works:** Both are metals. Only our iron screen lifted.

**Hints, one at a time:**

1. Find the two metals.
2. Send the metal that stays down by hand.
3. Lift B at S and wheel A away.

**Another way to picture it:** Compare all three labels beside two columns: magnet lift vs hand trolley.

### A push and a pull

Challenge (stage 4). Skill: Predict motion. ID: `firefly-freight-l4`.

**Lumi says:** Can the rear buffer push us the same way the front one pulls?

**Player instruction:** Send the cart right on both runs. Keep the cart the same way round. Predict a push or a pull for each run.

- **Cart left face:** N / S
- **Run 1 (left buffer):** Push / Pull
- **Run 2 (right buffer):** Push / Pull

**Starting setup:** Cart left face: S; Run 1 (left buffer): Pull; Run 2 (right buffer): Pull

**A correct setup:** Cart left face: N; Run 1 (left buffer): Push; Run 2 (right buffer): Pull

**When it works:** Same direction, different causes.

**Hints, one at a time:**

1. Cover one end of the track.
2. Make the left buffer push.
3. Put cart N on the left. The first buffer pushes and the second pulls.

**Another way to picture it:** Two stacked run diagrams isolate one active buffer per run.

### The lost labels

Problem-solving mission (stage 5). Skill: Infer a hidden pole. ID: `firefly-freight-l5`.

**Lumi says:** Both parts pulled my N probe. Watch what happens when I turn my probe.

**Player instruction:** Label both parts. Use both tests on each part.

- **Reed label:** N face / S face / Plain iron
- **Kite label:** N face / S face / Plain iron

**Starting setup:** Reed label: N face; Kite label: Plain iron

**A correct setup:** Reed label: Plain iron; Kite label: S face

**When it works:** Kite pushed the S probe. That gives its face away.

**Hints, one at a time:**

1. Look for a push.
2. Trace upwards from Kite’s push.
3. Mark Reed iron and Kite S.

**Another way to picture it:** Two stop-motion probe diagrams highlight each final push or pull arrow.

### The heavy pattern

Problem-solving mission (stage 5). Skill: Choose a pickup. ID: `firefly-freight-l6`.

**Lumi says:** We get one lift through the hatch. Leave the spares for the next shift.

**Player instruction:** Move six studs in one lift. Set the spare counter.

- **Stud material:** Iron / Aluminium / Wood
- **Hatch station:** N end / Middle / S end
- **Studs remaining:** 0 to 8 in steps of 1

**Starting setup:** Stud material: Aluminium; Hatch station: N end; Studs remaining: 6

**A correct setup:** Stud material: Iron; Hatch station: S end; Studs remaining: 2

**When it works:** Six crossed. Eight less six leaves two.

**Hints, one at a time:**

1. Read the chart heading.
2. The hatch lines up with S.
3. Use iron at S. Leave two.

**Another way to picture it:** Bracket the eight studs into a group of six lifted and two remaining.

### Three switches, one train

Advanced mission (stage 6). Skill: Predict motion. ID: `firefly-freight-l7`.

**Lumi says:** Start A with a push, join the two carts, then pull B into the station.

**Player instruction:** Set all three faces before the first shutter opens. Make push, pull, pull in that order.

- **Cart A left face:** N / S
- **Cart B left face:** N / S
- **Platform face:** N / S

**Starting setup:** Cart A left face: N; Cart B left face: N; Platform face: S

**A correct setup:** Cart A left face: S; Cart B left face: S; Platform face: S

**When it works:** You planned three meetings by checking six ends.

**Hints, one at a time:**

1. Begin at the starter and work to the right.
2. A needs S on the left, so N faces B.
3. Set S on both left ends and on the platform.

**Another way to picture it:** Separate the three gaps into labelled strips showing both opposite ends of each cart.

### The dark arch

Final challenge (stage 7). Skill: Infer a hidden pole. ID: `firefly-freight-l8`.

**Lumi says:** The cart turns around before the second gate so the same pole faces each gate. Only a magnet may operate either gate.

**Player instruction:** Find the S face to push the cart away at launch. Find the N face to pull it into the station. Set plain iron aside. Choose the cart pole that meets both gates.

- **Launch gate part:** Mango / Rain / Star
- **Stop gate part:** Mango / Rain / Star
- **Spare part:** Mango / Rain / Star
- **Cart facing pole:** N / S

**Starting setup:** Launch gate part: Rain; Stop gate part: Mango; Spare part: Star; Cart facing pole: N

**A correct setup:** Launch gate part: Mango; Stop gate part: Star; Spare part: Rain; Cart facing pole: S

**When it works:** You proved which parts were magnets. You even knew which end would push.

**Hints, one at a time:**

1. Circle each push on the log.
2. The S probe was pushed by Mango. The N probe was pushed by Star.
3. Launch with Mango, stop with Star, keep Rain spare and use S.

**Another way to picture it:** Pin the N and S probe column headings directly above each part’s stop-motion test.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Silver leaves

Challenge (stage 4). Skill: Choose a pickup. ID: `firefly-freight-r1`.

**Lumi says:** The guard has moved again.

**Player instruction:** Lift the magnetic leaf, roll the other metal and leave the wood.

- **Crane load:** A (wood) / B (aluminium) / C (iron)
- **Hand trolley load:** A (wood) / B (aluminium) / C (iron)
- **Crane station:** N end / Middle / S end

**Starting setup:** Crane load: B (aluminium); Hand trolley load: A (wood); Crane station: Middle

**A correct setup:** Crane load: C (iron); Hand trolley load: B (aluminium); Crane station: N end

**When it works:** One leaf by hand, one by magnet.

**Hints, one at a time:**

1. Read the three tags.
2. Use the open end.
3. Choose C, B, N.

**Another way to picture it:** Place wood, aluminium and iron beside the lift and hand tracks.

### Return rail

Challenge (stage 4). Skill: Predict motion. ID: `firefly-freight-r2`.

**Lumi says:** Bring it back to the left.

**Player instruction:** Aim both runs left.

- **Cart left face:** N / S
- **Run 1 (left buffer):** Push / Pull
- **Run 2 (right buffer):** Push / Pull

**Starting setup:** Cart left face: S; Run 1 (left buffer): Push; Run 2 (right buffer): Pull

**A correct setup:** Cart left face: N; Run 1 (left buffer): Pull; Run 2 (right buffer): Push

**When it works:** One pull and one push brought it home.

**Hints, one at a time:**

1. Check the left gap.
2. Attract the cart towards the left.
3. Left face N. The first pulls and the second pushes.

**Another way to picture it:** Isolate each S buffer in its own stacked run diagram.

### A matched pair

Challenge (stage 4). Skill: Infer a hidden pole. ID: `firefly-freight-r3`.

**Lumi says:** These parts arrived in a double box.

**Player instruction:** Label both faces even if they look alike.

- **Pearl label:** N face / S face / Plain iron
- **Finch label:** N face / S face / Plain iron

**Starting setup:** Pearl label: Plain iron; Finch label: N face

**A correct setup:** Pearl label: N face; Finch label: S face

**When it works:** Two magnets, opposite faces.

**Hints, one at a time:**

1. Find both pushes.
2. Pearl pushed N.
3. Label Pearl N and Finch S.

**Another way to picture it:** Highlight the push arrow in each part’s probe column.

## Bonus mission

Unlocked when every skill is secure.

### Festival loop

Bonus mission (stage 8). Skill: Predict motion. ID: `firefly-freight-bonus`.

**Lumi says:** Let’s uncouple at the flower market.

**Player instruction:** With an N starter, make pull, push, pull.

- **Cart A left face:** N / S
- **Cart B left face:** N / S
- **Platform face:** N / S

**Starting setup:** Cart A left face: N; Cart B left face: S; Platform face: N

**A correct setup:** Cart A left face: S; Cart B left face: N; Platform face: N

**When it works:** You can plan a new route from the same three rules.

**Hints, one at a time:**

1. Begin with unlike poles.
2. A’s right N must push B.
3. Set S, N, N.

**Another way to picture it:** Unfold the three gaps into strips so each cart’s opposite pole stays visible.

## Feedback for each misconception

- `no-lift`: This blank stayed put. Try a different material.
- `wood-crane`: Wood stayed on the bench. Which metal lifted earlier?
- `copper-crane`: Copper is a metal, but this crane can’t pick it up.
- `alum-crane`: This aluminium leaf stayed down.
- `guard-s`: The guard blocks S. The other pole can lift iron too.
- `guard-n`: The guard blocks N. Use the open pole end.
- `middle-weak`: The middle couldn’t lift this load across the gap.
- `dup-route`: One screen can’t go down two tracks.
- `hand-wood`: The wooden pattern stays in the rack.
- `same-poles`: This bar has one of each pole.
- `wrong-face`: Read the letters on the two ends that face each other.
- `buffer-pull`: You predicted the pull. Now turn the bar to leave the lamp.
- `shuttle-same-pred`: An object can move towards one buffer and away from the other. Which one pushes?
- `shuttle-wrong-way`: Both traces agree. Turn the cart to reach the target platform.
- `shuttle-pred`: Read the letters on the two facing ends to decide push or pull.
- `inspect-pull-only`: A pull alone doesn’t prove it’s a magnet. Where is the push?
- `inspect-push-heading`: Read the heading over the push. Which pole was being tested?
- `inspect-iron`: This part pushed a probe. Could plain iron do that here?
- `cal-material`: The count chart was measured with iron.
- `cal-hatch`: Both ends managed six. Check which fits through this hatch.
- `cal-spare`: Count the solid studs still left in the tray.
- `relay-g1-pull`: The starter pulled A back. Give it a matching face.
- `relay-g1-push`: The starter pushed. Show N its opposite.
- `relay-g2-pull`: The carts moved apart. Look at A’s far end before turning B.
- `relay-g2-push`: The carts joined. Match their facing ends to separate them.
- `relay-g3`: The platform pushed B away. Which end of B is nearest it?
- `dispatch-dup`: One part has two jobs. Check the empty hook.
- `dispatch-launch`: Find the part that pushed the S probe.
- `dispatch-stop`: An iron part could also pull. Which part proved it had a north pole?
- `dispatch-cart`: The first gate has S facing you. Start with a push.

## Rewards and recap

- **Lantern Keeper:** finish the mission.
- **Careful Engineer:** solve a level after a test that did not work.
- **Magnetic Detective:** make every skill secure.
- One lantern screen is collected for each level.

- Check the material and use an unguarded pole end of a bar magnet.
- Like poles push apart (repel) and unlike poles pull together (attract).
- A push (repulsion) from a known pole proves a hidden pole.
