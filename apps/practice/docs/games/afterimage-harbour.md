# Afterimage Harbour

Generated from `../../packages/game-engine/afterimage-harbour.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Choreography and photography puzzle
- **Setting:** A virtual waterfront studio at night. In a long exposure, one moving light can leave a whole shape behind, and the harbour’s first ferry survives only as two mooring marks and a torn sketch.
- **Player role:** Light-drone choreographer
- **Guide:** Iru, the photographer commissioned to draw the first ferry with a single light
- **Mission:** Expose eight trails for the centenary photograph, ending with either the ferry’s canopy or its hull.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> The photographer closed the shutter just before the ferry came in. We can draw it with a single light.
>
> Use the equations to frame each trail. Assemble the harbour photograph one exposure at a time.

## Educational mapping

| Skill                      | Learning objective                                                                                                        | Mechanic                                                                      | Evidence                                                                             |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Locate and classify a turn | In y = s(x − h)² + k the squared term vanishes at h. The sign s determines minimum or maximum.                            | Pin a turning point to the viewfinder and bend the path upwards or downwards. | Position and curvature reproduce the given function, including one in expanded form. |
| Find an equal-height pair  | Distinct solutions at one height lie equally far from the axis.                                                           | Plant a left shutter and a right shutter on the horizontal rail.              | Both captured points meet the specified height in the correct spatial order.         |
| Control the zeros          | Each factor fixes a root. Interchanging factors preserves the graph. Changing the leading sign reflects it in the x-axis. | Turn two factor wheels and invert the path if required.                       | Both moorings are reached and the turn satisfies the commission.                     |

## Scene

A square viewfinder from minus five to five on each axis over a faint harbour silhouette, with the horizontal harbour line raised at y equals zero. Pins, shutters and factor wheels show while editing; the measured trail appears only on exposure, and a failed exposure stays as a faint dashed afterimage. Both crossings are labelled independently of the direction of flight.

## Levels

### The customs arch

Tutorial (stage 2). Skill: Locate and classify a turn. ID: `afterimage-harbour-l1`.

**Iru says:** The top of the arch belongs over the customs sign. My camera put it over the next building.

**Player instruction:** Match y = 4 − (x + 2)². Place its turn and choose its opening.

- **Turning x-coordinate:** -3 to 3 in steps of 1
- **Turning height:** -4 to 4 in steps of 1
- **Opening:** Up / Down

**Starting setup:** Turning x-coordinate: 2; Turning height: 4; Opening: Down

**A correct setup:** Turning x-coordinate: -2; Turning height: 4; Opening: Down

**When it works:** Four is the highest point.

**Hints, one at a time:**

1. Make x plus two vanish.
2. The remaining height is four.
3. Pin minus two, four and choose Down.

**Another way to picture it:** A zero bracket sits on the guide, with the heights one unit away compared on either side.

### Twin mastheads

Guided exploration (stage 3). Skill: Find an equal-height pair. ID: `afterimage-harbour-l2`.

**Iru says:** The lamps should line up. Our centre has wandered off the middle of the frame.

**Player instruction:** Catch both mastheads at height 3.

- **Left shutter x-coordinate:** -5 to 5 in steps of 1
- **Right shutter x-coordinate:** -5 to 5 in steps of 1

**Starting setup:** Left shutter x-coordinate: -3; Right shutter x-coordinate: 3

**A correct setup:** Left shutter x-coordinate: -3; Right shutter x-coordinate: 1

**When it works:** Both lamps sit on the same row.

**Hints, one at a time:**

1. Add one to the requested height.
2. Walk two units each way from minus one.
3. Set the left shutter to minus three and the right to one.

**Another way to picture it:** Matching two-unit brackets reach out from the axis to each shutter.

### The hanging cable

Challenge (stage 4). Skill: Locate and classify a turn. ID: `afterimage-harbour-l3`.

**Iru says:** The lowest lamp must clear the harbour line by one unit.

**Player instruction:** Recreate y = (x − 3)² + 1.

- **Turning x-coordinate:** -3 to 3 in steps of 1
- **Turning height:** -4 to 4 in steps of 1
- **Opening:** Up / Down

**Starting setup:** Turning x-coordinate: -3; Turning height: 1; Opening: Down

**A correct setup:** Turning x-coordinate: 3; Turning height: 1; Opening: Up

**When it works:** The square can grow but it cannot go below zero.

**Hints, one at a time:**

1. Find the zero inside the bracket.
2. The square is added to one.
3. Choose three, one, Up.

**Another way to picture it:** The values at x = 2, 3 and 4 stand on three small height columns.

### The landing line

Challenge (stage 4). Skill: Find an equal-height pair. ID: `afterimage-harbour-l4`.

**Iru says:** The lamps in this photograph touch the line on both sides of the arch.

**Player instruction:** Catch both points with y = 0.

- **Left shutter x-coordinate:** -5 to 5 in steps of 1
- **Right shutter x-coordinate:** -5 to 5 in steps of 1

**Starting setup:** Left shutter x-coordinate: -3; Right shutter x-coordinate: 1

**A correct setup:** Left shutter x-coordinate: -1; Right shutter x-coordinate: 3

**When it works:** The crossings are two steps either side of one.

**Hints, one at a time:**

1. Find two x values giving zero.
2. The square of x minus one must equal four.
3. Use minus one and three.

**Another way to picture it:** The completed square, 4 − (x − 1)², sits beside an empty two-sided distance scale.

### The first keel

Problem-solving mission (stage 5). Skill: Control the zeros. ID: `afterimage-harbour-l5`.

**Iru says:** The old camera recorded where the light crossed the harbour line. Can we use those marks as instructions?

**Player instruction:** Cross at one and three. Make the turn one unit below the harbour line.

- **First factor offset:** -4 to 4 in steps of 1
- **Second factor offset:** -4 to 4 in steps of 1
- **Opening:** Up / Down

**Starting setup:** First factor offset: 1; Second factor offset: 3; Opening: Up

**A correct setup:** First factor offset: -1; Second factor offset: -3; Opening: Up

**When it works:** Each bracket goes dark at its own crossing.

**Hints, one at a time:**

1. Make a factor zero at each mark.
2. Between the roots one factor is negative.
3. Set minus one and minus three, then Up.

**Another way to picture it:** Each bracket’s value at 1, 2 and 3 is displayed under the markers.

### The fog signal

Problem-solving mission (stage 5). Skill: Locate and classify a turn. ID: `afterimage-harbour-l6`.

**Iru says:** The constant lies outside our frame. The turning point is still somewhere inside it.

**Player instruction:** Find the turn of the missing trail and rebuild it.

- **Turning x-coordinate:** -3 to 3 in steps of 1
- **Turning height:** -4 to 4 in steps of 1
- **Opening:** Up / Down

**Starting setup:** Turning x-coordinate: -3; Turning height: -4; Opening: Down

**A correct setup:** Turning x-coordinate: -3; Turning height: 2; Opening: Down

**When it works:** The turn sits at height two. Minus seven belongs to the vertical intercept.

**Hints, one at a time:**

1. Group the terms as minus the sum of x squared and six x.
2. Completing the square introduces nine.
3. Set minus three, two, Down.

**Another way to picture it:** Two three-unit strips pair with the missing three-by-three square, and the compensation is recorded.

### The three surviving frames

Advanced mission (stage 6). Skill: Find an equal-height pair. ID: `afterimage-harbour-l7`.

**Iru says:** Three frames survived. The two distant lights did not.

**Player instruction:** Rebuild the path from the three readings. Place the two shutters at height 4.

- **Left shutter x-coordinate:** -5 to 5 in steps of 1
- **Right shutter x-coordinate:** -5 to 5 in steps of 1

**Starting setup:** Left shutter x-coordinate: -3; Right shutter x-coordinate: 3

**A correct setup:** Left shutter x-coordinate: -2; Right shutter x-coordinate: 4

**When it works:** The missing frames agree.

**Hints, one at a time:**

1. Find the point halfway between zero and two.
2. Walk three steps each way from one.
3. Use minus two and four.

**Another way to picture it:** The two outer readings are mirrored and a nine-unit vertical ruler is added.

### The missing ferry

Final challenge (stage 7). Skill: Control the zeros. ID: `afterimage-harbour-l8`.

**Iru says:** The torn sketch never said which side of the line held the light. Choose the picture you want to send.

**Player instruction:** Cross at both moorings. Make the turn exactly four units from the line. Choose the upper canopy or lower hull.

- **First factor offset:** -4 to 4 in steps of 1
- **Second factor offset:** -4 to 4 in steps of 1
- **Opening:** Up / Down

**Starting setup:** First factor offset: 2; Second factor offset: 2; Opening: Up

**A correct setup:** First factor offset: 2; Second factor offset: -2; Opening: Down

**When it works:** Someone could stand under that.

**Hints, one at a time:**

1. One factor must vanish at each post.
2. Changing the outside sign preserves both zeros.
3. Set plus two and minus two. Down gives the canopy, Up gives the hull.

**Another way to picture it:** The two fixed posts and the two possible turns are overlaid without joining them.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Anchor chain

Challenge (stage 4). Skill: Locate and classify a turn. ID: `afterimage-harbour-r1`.

**Iru says:** Find the low link.

**Player instruction:** Match y = x² + 4x + 3.

- **Turning x-coordinate:** -3 to 3 in steps of 1
- **Turning height:** -4 to 4 in steps of 1
- **Opening:** Up / Down

**Starting setup:** Turning x-coordinate: 2; Turning height: 3; Opening: Up

**A correct setup:** Turning x-coordinate: -2; Turning height: -1; Opening: Up

**When it works:** The chain hangs correctly.

**Hints, one at a time:**

1. Halve four.
2. Write the square of x plus two, then subtract one.
3. Pin minus two, minus one, Up.

**Another way to picture it:** The completed square is shown beside the frame.

### Quay glints

Challenge (stage 4). Skill: Find an equal-height pair. ID: `afterimage-harbour-r2`.

**Iru says:** Both reflections sit low.

**Player instruction:** For y = 2 − (x − 2)² catch height −2.

- **Left shutter x-coordinate:** -5 to 5 in steps of 1
- **Right shutter x-coordinate:** -5 to 5 in steps of 1

**Starting setup:** Left shutter x-coordinate: -2; Right shutter x-coordinate: 2

**A correct setup:** Left shutter x-coordinate: 0; Right shutter x-coordinate: 4

**When it works:** The quay is level.

**Hints, one at a time:**

1. The square equals four.
2. Count two either way.
3. Set zero and four.

**Another way to picture it:** The centre of the curve is marked on the rail.

### Skiff

Challenge (stage 4). Skill: Control the zeros. ID: `afterimage-harbour-r3`.

**Iru says:** Try the left edge.

**Player instruction:** Cross at −4 and −2 with a minimum one unit below the line.

- **First factor offset:** -4 to 4 in steps of 1
- **Second factor offset:** -4 to 4 in steps of 1
- **Opening:** Up / Down

**Starting setup:** First factor offset: -4; Second factor offset: -2; Opening: Up

**A correct setup:** First factor offset: 4; Second factor offset: 2; Opening: Up

**When it works:** The little hull is back.

**Hints, one at a time:**

1. Zero each bracket.
2. The turn is at minus three.
3. Choose four, two, Up.

**Another way to picture it:** Each offset is paired with its opposite crossing.

## Bonus mission

Unlocked when every skill is secure.

### The half-step berth

Bonus mission (stage 8). Skill: Control the zeros. ID: `afterimage-harbour-bonus`.

**Iru says:** The last boat sits between marks.

**Player instruction:** Cross at −4 and −1. Keep the turn exactly 2¼ units from the line.

- **First factor offset:** -4 to 4 in steps of 1
- **Second factor offset:** -4 to 4 in steps of 1
- **Opening:** Up / Down

**Starting setup:** First factor offset: 4; Second factor offset: 2; Opening: Down

**A correct setup:** First factor offset: 4; Second factor offset: 1; Opening: Down

**When it works:** A half step was enough.

**Hints, one at a time:**

1. Halve the three-unit gap.
2. One and a half squared is two and a quarter.
3. Use four and one with either bend.

**Another way to picture it:** Half ticks are shown at x = −2.5 on the harbour line.

## Feedback for each misconception

- `pin-axis`: Find where the square vanishes. That x-coordinate is where the turn stands.
- `pin-height`: Read the height there. Substitute the turning x-coordinate into the whole expression.
- `pin-opening`: Check whether the turn is a peak or a trough, then choose the opening to match.
- `pair-same`: The two shutters are on the same spot. The pair needs two distinct positions.
- `pair-order`: The left shutter must stand to the left of the right shutter. Swap their positions.
- `pair-left`: The left shutter’s height does not match the target yet. Compare it with the requested height and move it along the rail.
- `pair-right`: The right shutter’s height does not match the target yet. Equal heights sit at equal distances from the axis.
- `wheels-roots`: Which x makes the marked factor zero? Test each bracket at a crossing.
- `wheels-one-root`: One bracket vanishes at its crossing. The other crossing needs its own factor.
- `wheels-turn`: Read the direction and height of the turn. Keep the roots and check the bend.
- `after-l1-bracket`: At two the bracket gives four. Where does it give zero?
- `after-l1-opening`: Subtracting a square brings every other part below the turn.
- `after-l2-mirror`: Your shutters mirror each other about zero. Find the axis marked on this shot.
- `after-l3-bracket`: At minus three, subtracting three gives minus six. Move until the bracket closes.
- `after-l3-opening`: The turn needs to be a minimum.
- `after-l4-top`: Try x = 1. That is the top of the curve. A crossing has height zero.
- `after-l4-twice`: You found one crossing twice.
- `after-l5-opposite`: Those brackets become zero on the opposite side of the camera.
- `after-l5-invert`: The middle rose above the line. Keep the roots and invert the bend.
- `after-l6-axis`: Your axis fits. Substitute minus three into the whole expression.
- `after-l6-minus`: Take out the leading minus before completing the square.
- `after-l7-centre`: The equal readings at zero and two tell you where the centre lies.
- `after-l7-rise`: The rise from minus five to four is nine. What distance has that square?
- `after-l8-one-post`: Both factors vanish at minus two. The other post needs its own crossing.
- `after-l8-distance`: The distance between the moorings is fixed. Test each bracket at a post.
- `after-r1-intercept`: Three is the intercept, not the height of the turn.
- `after-r3-offset`: A negative crossing needs a positive offset.
- `after-bonus-midpoint`: The midpoint may be between ticks. Test each bracket at a post.

## Rewards and recap

- **Harbour Photographer:** finish the mission.
- **Second Exposure:** solve a level after a test that did not work.
- **Flight Director:** make every skill secure.
- One exposure is collected for each level.

- A completed square gives the turn.
- Equal heights sit at equal distances from the axis.
- The factors fix the crossings.
