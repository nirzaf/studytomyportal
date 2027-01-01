# The Invisible Seats

Generated from `../../packages/game-engine/invisible-seats.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Kinetic jewellery puzzle
- **Setting:** An exhibition of reversible brooches
- **Player role:** Jewellery engineer
- **Guide:** Mahi, The exhibition curator wears a velvet scarf and a gold ear cuff with a loose stone.
- **Mission:** Fit eight mounts and restore any loose clasps. Unveil a four-stone crystal or a flat compass.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> They asked me to replace the fourth stone. I think that seat is taken.
>
> Find out what takes up space even when no atom sits there.

## Educational mapping

| Skill                     | Learning objective                                                                                                       | Mechanic                                                          | Evidence                                                                     |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Interpret a Lewis drawing | Each bond to one neighbouring atom counts as one domain, regardless of bond order. Each central lone pair adds one.      | Change the cage size and reserve pads.                            | Both counts match the central atom.                                          |
| Place lone pairs          | Equatorial sites reduce close contacts in a five-domain cage. Two lone pairs prefer opposite sites in a six-domain cage. | Pin pads to labelled sites and predict the number of stones left. | A valid low-repulsion arrangement and accurate remaining count.              |
| Predict shape             | Electron geometry includes lone pairs. Molecular shape follows nuclear positions.                                        | Fit a cage and a mould around a fixed set of atoms.               | The assembled frame, pad count and mould all agree with a permitted species. |

## Scene

The electron frame keeps all domains. Inspect the visible nuclei from two angles. Idealised directions can be distorted in real molecules.

## Levels

### The clear cushion

Tutorial (stage 2). Skill: Interpret a Lewis drawing. ID: `invisible-seats-l1`.

**Mahi says:** Three stones arrived. The cushion still needs a home.

**Player instruction:** Count every direction around nitrogen, then reserve the lone-pair seats.

- **Total seats:** 2 to 6 in steps of 1
- **Pads:** 0 to 3 in steps of 1

**Starting setup:** Total seats: 3; Pads: 0

**A correct setup:** Total seats: 4; Pads: 1

**When it works:** Four directions hold three stones.

**Hints, one at a time:**

1. Read the centre.
2. Add one domain to the three bonds.
3. Set four seats and one pad.

**Another way to picture it:** Group each N–H bond separately and circle both dots together.

### The wide belt

Guided exploration (stage 3). Skill: Place lone pairs. ID: `invisible-seats-l2`.

**Mahi says:** The cushion crowds the top. Where will it touch fewer neighbours at right angles?

**Player instruction:** Seat one pad and predict the exposed stones.

- **Socket U:** Stone / Pad
- **Socket D (down):** Stone / Pad
- **Socket A:** Stone / Pad
- **Socket B:** Stone / Pad
- **Socket C:** Stone / Pad
- **Visible stone forecast:** 0 to 6 in steps of 1

**Starting setup:** Socket U: Pad; Socket D (down): Stone; Socket A: Stone; Socket B: Stone; Socket C: Stone; Visible stone forecast: 4

**A correct setup:** Socket U: Stone; Socket D (down): Stone; Socket A: Pad; Socket B: Stone; Socket C: Stone; Visible stone forecast: 4

**When it works:** Two close contacts instead of three.

**Hints, one at a time:**

1. Compare pole and belt.
2. Count two axial neighbours from the belt.
3. Put one pad on A and set four.

**Another way to picture it:** A pole has three right-angle contacts. A belt seat has just two.

### Twin bars

Challenge (stage 4). Skill: Interpret a Lewis drawing. ID: `invisible-seats-l3`.

**Mahi says:** The engraver drew four lines. How many ways does carbon actually point?

**Player instruction:** Fit the cage and reserve carbon’s pads.

- **Total seats:** 2 to 6 in steps of 1
- **Pads:** 0 to 3 in steps of 1

**Starting setup:** Total seats: 4; Pads: 0

**A correct setup:** Total seats: 2; Pads: 0

**When it works:** Two neighbours give two directions.

**Hints, one at a time:**

1. Follow each bond to its endpoint.
2. There are two oxygen nuclei.
3. Choose two seats and zero pads.

**Another way to picture it:** Slide one sleeve around each pair of parallel lines. How many sleeves cover all four lines?

### Three stones at right angles

Challenge (stage 4). Skill: Place lone pairs. ID: `invisible-seats-l4`.

**Mahi says:** The poles are far apart, but look at what surrounds each pole.

**Player instruction:** Fit two pads to the preferred seats. Predict how many stones remain.

- **Socket U:** Stone / Pad
- **Socket D (down):** Stone / Pad
- **Socket A:** Stone / Pad
- **Socket B:** Stone / Pad
- **Socket C:** Stone / Pad
- **Visible stone forecast:** 0 to 6 in steps of 1

**Starting setup:** Socket U: Pad; Socket D (down): Pad; Socket A: Stone; Socket B: Stone; Socket C: Stone; Visible stone forecast: 3

**A correct setup:** Socket U: Stone; Socket D (down): Stone; Socket A: Pad; Socket B: Pad; Socket C: Stone; Visible stone forecast: 3

**When it works:** Both poles are visible.

**Hints, one at a time:**

1. Use the five-seat rule.
2. Keep both poles free.
3. Pad A and B and predict three.

**Another way to picture it:** A and B each meet only U and D at right angles. C does too.

### A triangle with depth

Problem-solving mission (stage 5). Skill: Predict shape. ID: `invisible-seats-l5`.

**Mahi says:** Look from the edge. Does the centre lie in that triangle?

**Player instruction:** Build the frame. Fit a mould to the nuclei.

- **Total seats:** 2 to 6 in steps of 1
- **Pads:** 0 to 3 in steps of 1
- **Outline mould:** linear / trigonal planar / bent / tetrahedral / trigonal pyramidal / trigonal bipyramidal / see-saw / T-shaped / octahedral / square pyramidal / square planar

**Starting setup:** Total seats: 3; Pads: 0; Outline mould: trigonal planar

**A correct setup:** Total seats: 4; Pads: 1; Outline mould: trigonal pyramidal

**When it works:** The frame is tetrahedral. The four nuclei trace a pyramid.

**Hints, one at a time:**

1. Include the dots in the frame.
2. Hide the cushion for the final mould.
3. Set four, one, trigonal pyramidal.

**Another way to picture it:** Look edge-on. The central phosphorus sits above the triangle of chlorine atoms.

### The silver seal

Problem-solving mission (stage 5). Skill: Interpret a Lewis drawing. ID: `invisible-seats-l6`.

**Mahi says:** Someone copied oxygen’s two cushions from water. Read this particular drawing.

**Player instruction:** Count oxygen’s domains and fit the pads shown.

- **Total seats:** 2 to 6 in steps of 1
- **Pads:** 0 to 3 in steps of 1

**Starting setup:** Total seats: 5; Pads: 2

**A correct setup:** Total seats: 4; Pads: 1

**When it works:** The charge belongs outside the brackets.

**Hints, one at a time:**

1. Read the actual dots.
2. Count three neighbours and one pair.
3. Use four seats and one pad.

**Another way to picture it:** Separate the charge outside the brackets from the bonds and dots inside.

### Opposite ends

Advanced mission (stage 6). Skill: Place lone pairs. ID: `invisible-seats-l7`.

**Mahi says:** Find the pair of sockets joined by a straight line through the stud.

**Player instruction:** Place both pads as far apart as possible. Predict the visible stones.

- **Socket U:** Stone / Pad
- **Socket D (down):** Stone / Pad
- **Socket A:** Stone / Pad
- **Socket B:** Stone / Pad
- **Socket C:** Stone / Pad
- **Socket F:** Stone / Pad
- **Visible stone forecast:** 0 to 6 in steps of 1

**Starting setup:** Socket U: Stone; Socket D (down): Stone; Socket A: Pad; Socket B: Pad; Socket C: Stone; Socket F: Stone; Visible stone forecast: 4

**A correct setup:** Socket U: Pad; Socket D (down): Pad; Socket A: Stone; Socket B: Stone; Socket C: Stone; Socket F: Stone; Visible stone forecast: 4

**When it works:** The four stones share a plane.

**Hints, one at a time:**

1. Follow a line through the centre.
2. The two poles are one possibility.
3. Pad U and D and set four.

**Another way to picture it:** Trace straight through the stud. The diameters connect U with D, A with C and B with F.

### The four-stone commission

Final challenge (stage 7). Skill: Predict shape. ID: `invisible-seats-l8`.

**Mahi says:** Four stones for either client. One wants depth. One wants a flat compass.

**Player instruction:** Build either commission with its own complete frame and nuclear outline.

- **Total seats:** 2 to 6 in steps of 1
- **Pads:** 0 to 3 in steps of 1
- **Outline mould:** linear / trigonal planar / bent / tetrahedral / trigonal pyramidal / trigonal bipyramidal / see-saw / T-shaped / octahedral / square pyramidal / square planar

**Starting setup:** Total seats: 4; Pads: 0; Outline mould: square planar

**A correct setup:** Total seats: 4; Pads: 0; Outline mould: tetrahedral

**When it works:** Four stones can tell two different stories.

**Hints, one at a time:**

1. Choose one drawing.
2. Count its empty-looking seats first.
3. Use four, zero, tetrahedral or six, two, square planar.

**Another way to picture it:** Compare the edge views. Four stones surround carbon in space, but four sit in a plane around xenon.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Bent clasp

Challenge (stage 4). Skill: Interpret a Lewis drawing. ID: `invisible-seats-r1`.

**Mahi says:** Both cushions count.

**Player instruction:** Fit the water frame.

- **Total seats:** 2 to 6 in steps of 1
- **Pads:** 0 to 3 in steps of 1

**Starting setup:** Total seats: 2; Pads: 2

**A correct setup:** Total seats: 4; Pads: 2

**When it works:** Both pads fit.

**Hints, one at a time:**

1. Look at O.
2. Add two to two.
3. Set four and two.

**Another way to picture it:** Separate the two O–H bonds from the two pairs of dots on oxygen.

### One vacancy

Challenge (stage 4). Skill: Place lone pairs. ID: `invisible-seats-r2`.

**Mahi says:** One reserve only.

**Player instruction:** Pad one octahedral seat and predict the stones.

- **Socket U:** Stone / Pad
- **Socket D (down):** Stone / Pad
- **Socket A:** Stone / Pad
- **Socket B:** Stone / Pad
- **Socket C:** Stone / Pad
- **Socket F:** Stone / Pad
- **Visible stone forecast:** 0 to 6 in steps of 1

**Starting setup:** Socket U: Pad; Socket D (down): Pad; Socket A: Stone; Socket B: Stone; Socket C: Stone; Socket F: Stone; Visible stone forecast: 4

**A correct setup:** Socket U: Pad; Socket D (down): Stone; Socket A: Stone; Socket B: Stone; Socket C: Stone; Socket F: Stone; Visible stone forecast: 5

**When it works:** Five remain.

**Hints, one at a time:**

1. Count the dots.
2. Every site is equivalent here.
3. Keep U alone and choose five.

**Another way to picture it:** Rotate the octahedron. Each of the six sites can take the place of any other.

### A straight pin

Challenge (stage 4). Skill: Predict shape. ID: `invisible-seats-r3`.

**Mahi says:** The outline alone could fool us.

**Player instruction:** Show the hidden belt and fit the outline.

- **Total seats:** 2 to 6 in steps of 1
- **Pads:** 0 to 3 in steps of 1
- **Outline mould:** linear / trigonal planar / bent / tetrahedral / trigonal pyramidal / trigonal bipyramidal / see-saw / T-shaped / octahedral / square pyramidal / square planar

**Starting setup:** Total seats: 2; Pads: 0; Outline mould: linear

**A correct setup:** Total seats: 5; Pads: 3; Outline mould: linear

**When it works:** Straight, with five domains.

**Hints, one at a time:**

1. Count all directions.
2. Leave both poles visible.
3. Set five, three, linear.

**Another way to picture it:** Cover all three belt positions. Which two tips are still visible?

## Bonus mission

Unlocked when every skill is secure.

### Three-point signature

Bonus mission (stage 8). Skill: Predict shape. ID: `invisible-seats-bonus`.

**Mahi says:** Pick a signature.

**Player instruction:** Build either displayed frame and its outline.

- **Total seats:** 2 to 6 in steps of 1
- **Pads:** 0 to 3 in steps of 1
- **Outline mould:** linear / trigonal planar / bent / tetrahedral / trigonal pyramidal / trigonal bipyramidal / see-saw / T-shaped / octahedral / square pyramidal / square planar

**Starting setup:** Total seats: 4; Pads: 1; Outline mould: trigonal pyramidal

**A correct setup:** Total seats: 3; Pads: 0; Outline mould: trigonal planar

**When it works:** Signed.

**Hints, one at a time:**

1. Choose a central atom.
2. Boron has no pads.
3. Try three, zero, trigonal planar.

**Another way to picture it:** Highlight just the three fluorines in each drawing. Compare a triangle with a T.

## Compare endings

**Exchange the commission** · Can you fit the other four-stone commission? Compare the stones from above and from the side, then reveal the pads again.

Where do the two extra directions go when four visible neighbours form a flat compass?

## Design your own

This experiment and the ending comparison keep the original result and award no XP.

### Two straight pins

Unscored design challenge. Skill: Predict shape. ID: `invisible-seats-design`.

**Mahi says:** Can an elaborate frame leave the same outline as a simple one?

**Player instruction:** Make two linear pieces with different cages.

- **First pin · Total seats:** 2 to 6 in steps of 1
- **First pin · Pads:** 0 to 3 in steps of 1
- **First pin · Outline mould:** linear / trigonal planar / bent / tetrahedral / trigonal pyramidal / trigonal bipyramidal / see-saw / T-shaped / octahedral / square pyramidal / square planar
- **Second pin · Total seats:** 2 to 6 in steps of 1
- **Second pin · Pads:** 0 to 3 in steps of 1
- **Second pin · Outline mould:** linear / trigonal planar / bent / tetrahedral / trigonal pyramidal / trigonal bipyramidal / see-saw / T-shaped / octahedral / square pyramidal / square planar

**Starting setup:** First pin · Total seats: 2; First pin · Pads: 0; First pin · Outline mould: linear; Second pin · Total seats: 2; Second pin · Pads: 0; Second pin · Outline mould: linear

**A correct setup:** First pin · Total seats: 2; First pin · Pads: 0; First pin · Outline mould: linear; Second pin · Total seats: 5; Second pin · Pads: 3; Second pin · Outline mould: linear

**When it works:** Identical straight pins, with a hidden belt inside one frame.

**Hints, one at a time:**

1. Use the reference plate.
2. Which two frames have straight outlines?
3. Try two seats without pads and five with three pads.

**Another way to picture it:** Compare the two linear entries in the reference plate.

## Feedback for each misconception

- `directions`: Count neighbouring atoms and central pairs.
- `dots`: Read the central dots in twos.
- `cushion`: The dots near N occupy space too.
- `parallel`: The two lines going to one oxygen share a direction.
- `charge`: Only one pair is drawn on this oxygen.
- `reserves`: Match the reserve count.
- `pole`: All three belt seats meet this pole at right angles.
- `poles`: Each axial pad has three contacts at 90°. Compare the belt.
- `contacts`: Compare the contacts.
- `opposite`: These pads meet at 90°. Can you put them opposite?
- `forecast`: Count unpadded sockets.
- `vacancy`: Two pads would hide an extra direction.
- `water`: Two outer atoms leave two extra directions.
- `frame`: Choose one whole drawing.
- `outline`: Hide the pads before tracing the nuclei.
- `fourth`: The fourth outer direction holds a lone pair.
- `methane`: Your methane frame fits. Its four stones cannot all lie in a plane.
- `belt`: The belt holds three pairs.
- `signature`: This drawing needs zero or two pads.
- `repeat`: Can an entire belt disappear?
- `straight`: Use a frame and pads that leave two opposite stones. Fit the linear mould.

## Rewards and recap

- **Curator:** finish the mission.
- **Reset Stone:** solve a level after a test that did not work.
- **Spatial Designer:** make every skill secure.
- One Miniature is collected for each level.

- Count directions.
- Place the lone pairs.
- Read the shape from the nuclei.
