# The Glass Detective

Generated from `../../packages/game-engine/glass-detective.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Optical reconstruction mystery
- **Setting:** A brass optical bench under the archive skylight.
- **Player role:** Cabinet detective
- **Guide:** Uma, The illustrator with a crescent pin and round spectacles.
- **Mission:** Restore the earlier projections. Watch where rays from the same point meet.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> The seals are intact. What could the illustrator have moved?
>
> One drawing shows a whole fossil insect beside a crescent. Another shows a fork in its wing. Both come from the same cabinet.

## Educational mapping

| Skill                        | Learning objective                                                                     | Mechanic                                                       | Evidence                                                  |
| ---------------------------- | -------------------------------------------------------------------------------------- | -------------------------------------------------------------- | --------------------------------------------------------- |
| Register a real image        | Object distance and focal length determine image distance. The real image is inverted. | Slide a screen and turn a notched carrier through half a turn. | A sharp image meets the correct edge of the carrier.      |
| Predict linear magnification | The ratio of image height to object height in magnitude is v/u.                        | Move the screen and open a measuring frame.                    | The sharp image just touches both frame edges.            |
| Find conjugate positions     | Exchanging object and image distances preserves focus and inverts the magnitude ratio. | Move the lens alone and size an outline on a sealed screen.    | A sharp image matches the measured outline and the brief. |

## Scene

A thin converging lens in air. Follow a paraxial ray through the centre and one parallel to the axis. Measure the whole print before looking through the window.

## Levels

### The crooked label

Tutorial (stage 2). Skill: Register a real image. ID: `glass-detective-l1`.

**Uma says:** I cut a notch so we could tell which end turned over.

**Player instruction:** Move the screen into focus and turn its notch to meet the projected notch.

- **Screen from lens:** 1 to 36cm in steps of 1
- **Carrier notch:** Top / Bottom

**Starting setup:** Screen from lens: 6cm; Carrier notch: Top

**A correct setup:** Screen from lens: 12cm; Carrier notch: Bottom

**When it works:** Equal distances, opposite ends.

**Hints, one at a time:**

1. Find twice the focal length.
2. An object there gives an image equally far away.
3. Set 12 cm and bottom.

**Another way to picture it:** Follow the upper tip through the lens centre. It arrives below the axis.

### A serrated edge

Guided exploration (stage 3). Skill: Predict linear magnification. ID: `glass-detective-l2`.

**Uma says:** If we cut off one tooth, the drawing changes.

**Player instruction:** Focus the leaf and open the frame to its full projected height.

- **Screen from lens:** 1 to 36cm in steps of 1
- **Full frame height:** 1 to 12mm in steps of 1

**Starting setup:** Screen from lens: 9cm; Full frame height: 3mm

**A correct setup:** Screen from lens: 18cm; Full frame height: 6mm

**When it works:** Twice as far and twice as high.

**Hints, one at a time:**

1. Use v = fu/(u − f).
2. The image plane is 18 cm from the lens.
3. Set 18 cm and 6 mm.

**Another way to picture it:** Two 3 mm brackets fit against the projected leaf.

### The turned plate

Challenge (stage 4). Skill: Register a real image. ID: `glass-detective-l3`.

**Uma says:** Somebody rotated this one before filing it.

**Player instruction:** Register the stamp exactly as projected.

- **Screen from lens:** 1 to 36cm in steps of 1
- **Carrier notch:** Top / Bottom

**Starting setup:** Screen from lens: 16cm; Carrier notch: Bottom

**A correct setup:** Screen from lens: 24cm; Carrier notch: Top

**When it works:** The lower tip projects above the axis.

**Hints, one at a time:**

1. Subtract eight from twelve.
2. Divide 96 by four.
3. Set 24 cm and top.

**Another way to picture it:** Trace the lower notch through the centre first. Then add the parallel ray.

### A seed in the margin

Challenge (stage 4). Skill: Predict linear magnification. ID: `glass-detective-l4`.

**Uma says:** Give the seed just enough room in the margin.

**Player instruction:** Focus the seed and fit both frame edges.

- **Screen from lens:** 1 to 36cm in steps of 1
- **Full frame height:** 1 to 12mm in steps of 1

**Starting setup:** Screen from lens: 12cm; Full frame height: 8mm

**A correct setup:** Screen from lens: 12cm; Full frame height: 4mm

**When it works:** Half the distance ratio gives half the height.

**Hints, one at a time:**

1. This object is beyond twice f.
2. The image distance is 12 cm.
3. Use 12 cm and 4 mm.

**Another way to picture it:** The two triangles have the same shape. The shorter base halves the height.

### Sealed at both ends

Problem-solving mission (stage 5). Skill: Find conjugate positions. ID: `glass-detective-l5`.

**Uma says:** The archivist asked for a larger crest.

**Player instruction:** Keep both seals intact. Move the lens and frame a sharp enlargement.

- **Lens from object:** 1 to 35cm in steps of 1
- **Full frame height:** 1 to 12mm in steps of 1

**Starting setup:** Lens from object: 6cm; Full frame height: 6mm

**A correct setup:** Lens from object: 9cm; Full frame height: 12mm

**When it works:** Nine on this side and eighteen on that.

**Hints, one at a time:**

1. Both distances add to 27.
2. Their product is 162. Put the lens closer to the object.
3. Use 9 cm and 12 mm.

**Another way to picture it:** Split 27 cm in two. Multiply those lengths and compare the product with 162.

### The far tag

Problem-solving mission (stage 5). Skill: Register a real image. ID: `glass-detective-l6`.

**Uma says:** The old note says the tag was far away. Does that put the screen far away too?

**Player instruction:** Register the tag on the white screen.

- **Screen from lens:** 1 to 36cm in steps of 1
- **Carrier notch:** Top / Bottom

**Starting setup:** Screen from lens: 30cm; Carrier notch: Bottom

**A correct setup:** Screen from lens: 15cm; Carrier notch: Bottom

**When it works:** The image lies between f and twice f.

**Hints, one at a time:**

1. Find 30 minus 10.
2. Divide 300 by that difference.
3. Set 15 cm and bottom.

**Another way to picture it:** Mark the interval from 10 cm to 20 cm on the image side.

### A fork in the wing

Advanced mission (stage 6). Skill: Predict linear magnification. ID: `glass-detective-l7`.

**Uma says:** The two veins should meet just inside the frame.

**Player instruction:** Project the fragment sharply and fit the full height.

- **Screen from lens:** 1 to 36cm in steps of 1
- **Full frame height:** 1 to 12mm in steps of 1

**Starting setup:** Screen from lens: 18cm; Full frame height: 10mm

**A correct setup:** Screen from lens: 36cm; Full frame height: 10mm

**When it works:** The image is twice the height of the fragment.

**Hints, one at a time:**

1. Find the difference between 18 and 12.
2. Divide 216 by six.
3. Set 36 cm and 10 mm.

**Another way to picture it:** Compare the linked rulers. Each centimetre on the object side corresponds to two on the image side.

### One fossil, two drawings

Final challenge (stage 7). Skill: Find conjugate positions. ID: `glass-detective-l8`.

**Uma says:** The crescent and the fork both belong to this plate.

**Player instruction:** Make a sharp drawing of either size. Fit the frame to the full image before viewing the print.

- **Lens from object:** 1 to 35cm in steps of 1
- **Full frame height:** 1 to 12mm in steps of 1

**Starting setup:** Lens from object: 18cm; Full frame height: 4mm

**A correct setup:** Lens from object: 12cm; Full frame height: 8mm

**When it works:** The central fork fills the opening.

**Hints, one at a time:**

1. The two distances sum to 36.
2. Find factors of 288 that add to 36.
3. Try 12 cm with 8 mm or 24 cm with 2 mm.

**Another way to picture it:** Keep the total at 36 cm. Divide the screen-side bar by the object-side bar to find the height ratio.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Tail mark

Challenge (stage 4). Skill: Register a real image. ID: `glass-detective-r1`.

**Uma says:** The tail starts below the axis.

**Player instruction:** Register the bottom notch with f = 9 and u = 12.

- **Screen from lens:** 1 to 36cm in steps of 1
- **Carrier notch:** Top / Bottom

**Starting setup:** Screen from lens: 18cm; Carrier notch: Bottom

**A correct setup:** Screen from lens: 36cm; Carrier notch: Top

**When it works:** The tail points up.

**Hints, one at a time:**

1. The denominator is three.
2. Divide 108 by three.
3. Use 36 cm and top.

**Another way to picture it:** Trace the lower tip through the optical centre to see where the notch lands.

### Folded leg

Challenge (stage 4). Skill: Predict linear magnification. ID: `glass-detective-r2`.

**Uma says:** Measure the folded outline.

**Player instruction:** Focus and frame H = 4 with f = 10 and u = 15.

- **Screen from lens:** 1 to 36cm in steps of 1
- **Full frame height:** 1 to 12mm in steps of 1

**Starting setup:** Screen from lens: 15cm; Full frame height: 4mm

**A correct setup:** Screen from lens: 30cm; Full frame height: 8mm

**When it works:** Both tips fit.

**Hints, one at a time:**

1. Divide 150 by five.
2. The ratio is two.
3. Use 30 cm and 8 mm.

**Another way to picture it:** Double the height bracket to match the longer image distance.

### Tiny seal

Challenge (stage 4). Skill: Find conjugate positions. ID: `glass-detective-r3`.

**Uma says:** This print must shrink.

**Player instruction:** Reduce H = 6 with f = 4 and D = 18.

- **Lens from object:** 1 to 35cm in steps of 1
- **Full frame height:** 1 to 12mm in steps of 1

**Starting setup:** Lens from object: 6cm; Full frame height: 12mm

**A correct setup:** Lens from object: 12cm; Full frame height: 3mm

**When it works:** Half-size seal.

**Hints, one at a time:**

1. Find factors of 72.
2. Use six and twelve.
3. Set 12 cm and 3 mm.

**Another way to picture it:** Exchange the ruler segments. The object must be farther from the lens.

## Bonus mission

Unlocked when every skill is secure.

### Second specimen

Bonus mission (stage 8). Skill: Find conjugate positions. ID: `glass-detective-bonus`.

**Uma says:** A second cabinet has different seals.

**Player instruction:** Frame either sharp projection with H = 3, f = 6 and D = 32.

- **Lens from object:** 1 to 35cm in steps of 1
- **Full frame height:** 1 to 12mm in steps of 1

**Starting setup:** Lens from object: 16cm; Full frame height: 3mm

**A correct setup:** Lens from object: 8cm; Full frame height: 9mm

**When it works:** A vein or a beetle.

**Hints, one at a time:**

1. The sum is 32.
2. One distance is three times the other.
3. Use 8 cm with 9 mm or 24 cm with 1 mm.

**Another way to picture it:** Divide the bench into four equal parts. Place one part on one side and three on the other.

## Compare endings

**Reconstruct the other drawing** · Keep the seals fixed. Predict how the size will change, then find and frame the other sharp print.

How can the same lens give two sharp images of different sizes at a fixed object–screen distance?

## Design your own

This experiment and the ending comparison keep the original result and award no XP.

### Invent a folding viewer

Unscored design challenge. Skill: Find conjugate positions. ID: `glass-detective-design`.

**Uma says:** One set of seals, two different views.

**Player instruction:** Find a new bench that can show a detail and a portrait. Fit two sharp images, one larger and one smaller than the object. The focal length stays at 6 cm.

- **Bench length:** 21 to 35cm in steps of 1
- **Object height:** 3 mm / 4 mm / 6 mm
- **A · Lens from object:** 1 to 35cm in steps of 1
- **A · Full frame height:** 1 to 12mm in steps of 1
- **B · Lens from object:** 1 to 35cm in steps of 1
- **B · Full frame height:** 1 to 12mm in steps of 1

**Starting setup:** Bench length: 25cm; Object height: 4 mm; A · Lens from object: 10cm; A · Full frame height: 4mm; B · Lens from object: 15cm; B · Full frame height: 4mm

**A correct setup:** Bench length: 27cm; Object height: 4 mm; A · Lens from object: 9cm; A · Full frame height: 8mm; B · Lens from object: 18cm; B · Full frame height: 2mm

**When it works:** Your viewer folds from a detail to a complete portrait.

**Hints, one at a time:**

1. Swap the two distances.
2. Use factors of six times the bench length.
3. Try a 27 cm bench and a 4 mm object. Fit 8 mm and 2 mm frames.

**Another way to picture it:** Both prints must be in focus before you fit the frames.

## Feedback for each misconception

- `park`: Place the lens before the screen.
- `virtual`: The rays diverge. Increase object distance.
- `parallel`: Parallel rays never meet on this screen. Increase the object distance.
- `near`: Rays still converging. Increase the distance product relative to the required product.
- `far`: Rays crossed before the screen. Reduce the distance product relative to the required product.
- `focusPoint`: The focal point collects parallel rays. This label is quite close.
- `twice`: Equal distances work at twice f. This tag sits at three times f.
- `middle`: The midpoint would work if the bench were four focal lengths long. Compare 36 with 32.
- `product`: Check the product against 192.
- `inside`: This object is inside twice f.
- `measure`: Measure from the lens on both sides.
- `enlarge`: That is a sharp reduction. Exchange the two distances.
- `reduce`: The longer distance must face the object.
- `turned`: The original was already upside down. Follow its lower tip.
- `invert`: The upper tip now sits below the axis. Turn the carrier.
- `original`: You measured the original. Compare the two distances.
- `square`: Squaring the ratio would compare areas. We are measuring one length.
- `fork`: The screen is twice as far from the lens as the fragment.
- `overhang`: The print overhangs the frame. Increase the full height.
- `empty`: An empty strip remains. Reduce the full height.
- `swap`: Swap the two distances.
- `length`: Change the bench length. Look for two factors of six times that length.
- `viewerHeight`: Match both frames to the full height. Try another object if the frame cannot fit.

## Rewards and recap

- **Cabinet Detective:** finish the mission.
- **Refocused:** solve a level after a test that did not work.
- **Optical Illustrator:** make every skill secure.
- One ink rubbing is collected for each level.

- A sharp real image inverts the plate.
- Its height follows the distance ratio.
- Exchanging the distances keeps the focus and reverses the ratio.
