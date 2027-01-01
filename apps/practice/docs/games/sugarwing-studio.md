# Sugarwing Studio

Generated from `../../packages/game-engine/sugarwing-studio.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Miniature pastry workshop puzzle
- **Setting:** A pastry artist’s cutting board with curved sugar strips and chocolate batons
- **Player role:** Pastry wing designer
- **Guide:** Dinu, A lively pastry artist wearing a dusted apron and piping bag.
- **Mission:** Design sugar arcs, close sector borders and account for hidden seams when joining wings.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> A tiny sugar antenna taps the inside of a display case.
>
> The customers wanted something lively. I think the icing took them seriously.
>
> Cut the sugar wings, fit their borders and wake the last creature. For our workshop calculations use π ≈ 22/7.

## Educational mapping

| Skill                       | Learning objective                                                      | Mechanic                                                      | Evidence                                |
| --------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------- | --------------------------------------- |
| Construct an arc            | Find the radius and sweep angle that produce a target arc length.       | Set cutter radius and clockwise sweep angle.                  | Two independent cuts (L3 and L6).       |
| Close a sector              | Include the curved arc and both straight radii when bordering a sector. | Load curved strips (11 cm) and straight batons (7 cm).        | Two independent borders (L4 and L7).    |
| Measure a composite outline | Subtract both hidden copies of a shared seam from the perimeter.        | Dock two pieces, inspect the seam and load only exposed trim. | Two independent assemblies (L5 and L8). |

## Scene

Overhead pastry cutting board in warm cream and butterscotch with sugar arcs, chocolate batons, Lift apart seam reveal, and rising beetle or moth reveal.

## Levels

### Half a smile

Tutorial (stage 2). Skill: Construct an arc. ID: `sugarwing-studio-l1`.

**Dinu says:** That strip is the right length, but the smile only goes a quarter of the way round.

**Player instruction:** Use the whole 22 cm strip on a half-turn.

- **Cutter radius (cm):** 7 cm / 14 cm / 21 cm / 28 cm
- **Sweep angle (°):** 45° / 90° / 135° / 180° / 225° / 270° / 315°

**Starting setup:** Cutter radius (cm): 14 cm; Sweep angle (°): 90°

**A correct setup:** Cutter radius (cm): 7 cm; Sweep angle (°): 180°

**When it works:** Half the turn used half the circle.

**Hints, one at a time:**

1. Set the sweep first.
2. The full circle must measure 44 cm.
3. Set 7 cm and 180°.

**Another way to picture it:** Straighten two equal half-circles beside the 22 cm ribbon.

### The corner curl

Guided exploration (stage 3). Skill: Close a sector. ID: `sugarwing-studio-l2`.

**Dinu says:** The mint edge looks lovely until I turn the plate.

**Player instruction:** Close the entire 90° wing. Load the curve and both straight edges.

- **Curved strips (11 cm each):** 0 to 10 in steps of 1
- **Straight batons (7 cm each):** 0 to 8 in steps of 1

**Starting setup:** Curved strips (11 cm each): 1; Straight batons (7 cm each): 1

**A correct setup:** Curved strips (11 cm each): 1; Straight batons (7 cm each): 2

**When it works:** The return trip to the centre counted too.

**Hints, one at a time:**

1. Split a 44 cm circle into quarters.
2. Each straight side takes one baton.
3. Load one curved strip and two batons.

**Another way to picture it:** Lift the curved side into one tray and both radii into another.

### Around the cherry

Challenge (stage 4). Skill: Construct an arc. ID: `sugarwing-studio-l3`.

**Dinu says:** The cherry needs a wing that turns past the halfway mark.

**Player instruction:** Use all 33 cm with a sweep greater than 180°.

- **Cutter radius (cm):** 7 cm / 14 cm / 21 cm / 28 cm
- **Sweep angle (°):** 45° / 90° / 135° / 180° / 225° / 270° / 315°

**Starting setup:** Cutter radius (cm): 14 cm; Sweep angle (°): 135°

**A correct setup:** Cutter radius (cm): 7 cm; Sweep angle (°): 270°

**When it works:** You kept the length and changed the shape.

**Hints, one at a time:**

1. A tighter turn needs a smaller radius for this strip.
2. Try a circle measuring 44 cm around.
3. Use 7 cm and three quarters of a turn, 270°.

**Another way to picture it:** Place the selected arc beside a half-circle and mark the halfway line.

### The missing bite

Challenge (stage 4). Skill: Close a sector. ID: `sugarwing-studio-l4`.

**Dinu says:** The chalk line marks the piece we put back in the tin.

**Player instruction:** Pipe the larger part left on the board.

- **Curved strips (11 cm each):** 0 to 10 in steps of 1
- **Straight batons (7 cm each):** 0 to 8 in steps of 1

**Starting setup:** Curved strips (11 cm each): 3; Straight batons (7 cm each): 4

**A correct setup:** Curved strips (11 cm each): 5; Straight batons (7 cm each): 4

**When it works:** You followed the long way round.

**Hints, one at a time:**

1. Take 135° from a full turn.
2. The rest covers five of eight equal arcs.
3. Use five strips for 55 cm and four batons for 28 cm.

**Another way to picture it:** Shade the eight 45° slices, lifting away the three empty ones.

### A hidden pair

Problem-solving mission (stage 5). Skill: Measure a composite outline. ID: `sugarwing-studio-l5`.

**Dinu says:** When the wings meet, I lose sight of two chocolate edges.

**Player instruction:** Lift the wings apart, examine the join and pipe only the outside.

- **Curved strips (11 cm each):** 0 to 10 in steps of 1
- **Straight batons (7 cm each):** 0 to 8 in steps of 1

**Starting setup:** Curved strips (11 cm each): 2; Straight batons (7 cm each): 4

**A correct setup:** Curved strips (11 cm each): 2; Straight batons (7 cm each): 2

**When it works:** One join hid two edges.

**Hints, one at a time:**

1. Look at both sides of the join.
2. Two quarter arcs make half a circle.
3. Use two strips and two batons.

**Another way to picture it:** Show the two matching 7 cm intervals fading out of separate edge lists.

### Twin commissions

Problem-solving mission (stage 5). Skill: Construct an arc. ID: `sugarwing-studio-l6`.

**Dinu says:** Two cafés sent the same length. I wonder whether their displays have to match.

**Player instruction:** Make one 66 cm arc with a radius greater than 14 cm.

- **Cutter radius (cm):** 7 cm / 14 cm / 21 cm / 28 cm
- **Sweep angle (°):** 45° / 90° / 135° / 180° / 225° / 270° / 315°

**Starting setup:** Cutter radius (cm): 14 cm; Sweep angle (°): 270°

**A correct setup:** Cutter radius (cm): 21 cm; Sweep angle (°): 180°

**When it works:** A round eyebrow lifts with a soft squeak. The longer arm needs less turn.

**Hints, one at a time:**

1. Choose either of the two larger radii.
2. Compare 66 with a whole circumference of 132 or 176.
3. Try 21 cm with 180° or 28 cm with 135°.

**Another way to picture it:** Place two unrolled circumferences against the same strip.

### The straight horizon

Advanced mission (stage 6). Skill: Close a sector. ID: `sugarwing-studio-l7`.

**Dinu says:** Someone has rubbed off the centre mark. The whole flat side still has its label.

**Player instruction:** Cover the curved roof and the entire base of this semicircle.

- **Curved strips (11 cm each):** 0 to 10 in steps of 1
- **Straight batons (7 cm each):** 0 to 8 in steps of 1

**Starting setup:** Curved strips (11 cm each): 6; Straight batons (7 cm each): 3

**A correct setup:** Curved strips (11 cm each): 6; Straight batons (7 cm each): 6

**When it works:** Two radii make that flat side.

**Hints, one at a time:**

1. Mark the midpoint.
2. Half of a 132 cm circle gives the roof.
3. Load six strips and six batons.

**Another way to picture it:** Lay a pair of 21 cm rulers end to end along the base.

### Wings at the window

Final challenge (stage 7). Skill: Measure a composite outline. ID: `sugarwing-studio-l8`.

**Dinu says:** Slide the lower wing. Can the same pair make two different creatures?

**Player instruction:** Choose one stop. Cover every exposed edge once and leave the seam bare.

- **Lower wing stop:** Flush (28 cm seam) / Offset (14 cm seam)
- **Curved strips (11 cm each):** 0 to 10 in steps of 1
- **Straight batons (7 cm each):** 0 to 8 in steps of 1

**Starting setup:** Lower wing stop: Flush (28 cm seam); Curved strips (11 cm each): 8; Straight batons (7 cm each): 4

**A correct setup:** Lower wing stop: Flush (28 cm seam); Curved strips (11 cm each): 8; Straight batons (7 cm each): 0

**When it works:** The round sun beetle flicks up its shell and waves to the café. Both diameters are tucked away.

**Hints, one at a time:**

1. Sliding changes the seam.
2. Take the length of the seam away twice from 56 cm.
3. Both stops use eight strips. Flush takes no batons. Offset takes four.

**Another way to picture it:** Pull the two diameters into separate rows, marking their covered portions with paired hatching.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Crisp tip

Challenge (stage 4). Skill: Construct an arc. ID: `sugarwing-studio-r1`.

**Dinu says:** Make the tip narrow.

**Player instruction:** Use 44 cm of trim with a sweep below 135°.

- **Cutter radius (cm):** 7 cm / 14 cm / 21 cm / 28 cm
- **Sweep angle (°):** 45° / 90° / 135° / 180° / 225° / 270° / 315°

**Starting setup:** Cutter radius (cm): 14 cm; Sweep angle (°): 180°

**A correct setup:** Cutter radius (cm): 28 cm; Sweep angle (°): 90°

**When it works:** The tip fits the box.

**Hints, one at a time:**

1. Only two angles are small enough.
2. Try a quarter of a 176 cm circumference.
3. Set 28 cm and 90°.

**Another way to picture it:** Lay a right angle over the cut.

### Plum swirl

Challenge (stage 4). Skill: Close a sector. ID: `sugarwing-studio-r2`.

**Dinu says:** The diameter is 28 cm. A quarter is missing.

**Player instruction:** Trim the remaining three quarters.

- **Curved strips (11 cm each):** 0 to 10 in steps of 1
- **Straight batons (7 cm each):** 0 to 8 in steps of 1

**Starting setup:** Curved strips (11 cm each): 2; Straight batons (7 cm each): 4

**A correct setup:** Curved strips (11 cm each): 6; Straight batons (7 cm each): 4

**When it works:** The plum swirl closes.

**Hints, one at a time:**

1. Halve the diameter.
2. Use three quarters of 88.
3. Load six strips and four batons.

**Another way to picture it:** Mark the three present arcs.

### Little and large

Challenge (stage 4). Skill: Measure a composite outline. ID: `sugarwing-studio-r3`.

**Dinu says:** A small quarter sits under a big one.

**Player instruction:** Border the 14 cm and 7 cm radius quarters joined for 7 cm.

- **Curved strips (11 cm each):** 0 to 10 in steps of 1
- **Straight batons (7 cm each):** 0 to 8 in steps of 1

**Starting setup:** Curved strips (11 cm each): 3; Straight batons (7 cm each): 5

**A correct setup:** Curved strips (11 cm each): 3; Straight batons (7 cm each): 4

**When it works:** The short wing fits.

**Hints, one at a time:**

1. Trace each arc.
2. Subtract two sevens from all four straight edges.
3. Load three strips and four batons.

**Another way to picture it:** Separate the unequal sides.

## Bonus mission

Unlocked when every skill is secure.

### Café crest

Bonus mission (stage 8). Skill: Measure a composite outline. ID: `sugarwing-studio-bonus`.

**Dinu says:** Leave your mark on the menu.

**Player instruction:** Border a crest with a full 14 cm join or a short 7 cm join.

- **Lower wing stop:** Full (14 cm seam) / Short (7 cm seam)
- **Curved strips (11 cm each):** 0 to 10 in steps of 1
- **Straight batons (7 cm each):** 0 to 8 in steps of 1

**Starting setup:** Lower wing stop: Full (14 cm seam); Curved strips (11 cm each): 4; Straight batons (7 cm each): 8

**A correct setup:** Lower wing stop: Full (14 cm seam); Curved strips (11 cm each): 4; Straight batons (7 cm each): 4

**When it works:** Your café has a rounded crest.

**Hints, one at a time:**

1. Each curve takes two strips.
2. Subtract both copies of the seam from 56.
3. Use four strips. Full needs four batons, Short needs six.

**Another way to picture it:** Compare the exposed ledges.

## Feedback for each misconception

- `l1-sweep`: The length fits. The design also needs half a turn.
- `l1-double`: Doubling the sweep doubled the length. Can you shrink the circle?
- `l2-one-spoke`: One spoke reaches the centre. Trace the other one back to the curve.
- `l3-short-sweep`: The strip fits the curve. A sweep of 135° stops before halfway.
- `l4-missing-bite`: Those 33 cm fit the missing bite. Trace the curve under the biscuit.
- `l5-one-seam`: You removed the seam from one wing. Its neighbour hides a matching edge.
- `l6-short-radius`: This arc is 66 cm long, but the arm must extend past 14 cm.
- `l7-half-base`: A radius only takes you halfway along the base.
- `l7-quarter-arc`: Halve the circumference once to get the curved roof. Three strips cover just a quarter of this circle.
- `l8-offset-half`: There is a ledge on the other side as well.
- `l8-flush-straight`: Slide a finger round the outside. Where would a straight piece go?
- `r1-wide`: A half-turn is wider than the brief.
- `r2-removed`: Two strips would cover the part we removed.
- `r3-seam`: Two surfaces touch over the same 7 cm.
- `bonus-partial`: Only part of each touching side may be hidden.
- `cut-limit-sweep`: Check the sweep angle asked for in the design brief.
- `cut-limit-radius`: Check the radius limit asked for in the design brief.
- `arc-short`: The strip stops before the tip.
- `arc-long`: The strip runs past the tip.
- `curved-short`: Follow the gap in the curved trim.
- `curved-long`: Curved trim is left over.
- `straight-short`: A straight edge still shows.
- `straight-long`: Straight trim is left over.

## Rewards and recap

- **Window Artist:** finish the mission.
- **Neat Repair:** solve a level after a test that did not work.
- **Border Designer:** make every skill secure.
- One biscuit wing is collected for each level.

- A fraction of a turn gives the same fraction of the circumference.
- Add both radii to the curved arc for a complete sector perimeter.
- Joining two pieces hides the shared seam length twice.
