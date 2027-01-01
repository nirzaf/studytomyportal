# The Glass Reef

Generated from `../../packages/game-engine/glass-reef.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Light-and-illusion puzzle
- **Setting:** A pocket theatre shaped like a coral reef, where a luminous bead seems to swim behind a silver wall.
- **Player role:** Illusion designer
- **Guide:** Nelu, the illusionist who runs the reef theatre and whose bead trick has gone wrong
- **Mission:** Catch reflected rays, pin down where creatures appear to be and turn mirrors to draw a luminous path across the stage.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Nelu’s signature trick makes one small luminous bead appear to swim behind a silver wall. Tonight the bead has appeared in entirely the wrong place.
>
> I can see a fish back there. Why can’t I catch its picture on the screen?
>
> Trace the travelling light. Then discover where it seems to come from.

## Educational mapping

| Skill              | Learning objective                                                                                           | Mechanic                                                                          | Evidence                                                                                            |
| ------------------ | ------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Apply equal angles | Predict a reflected ray from its angle to the normal: the angle of reflection equals the angle of incidence. | Set an angle gauge at the point of incidence and slide a catcher along the fan.   | The gauge and the catcher agree with the source geometry.                                           |
| Locate an image    | Locate a virtual image, or the object that makes it, using equal perpendicular distances.                    | Move a dotted image pin, then work backwards to place an actual bead.             | Both coordinates agree, and the real light stays in front of the reflecting face.                   |
| Chain reflections  | Plan multiple reflections, where more than one route can be valid.                                           | Set four mirror sockets and predict the number of turns before releasing a pulse. | The pulse reaches the named exit, uses every fitted mirror and takes the predicted number of turns. |

## Scene

A dark reef theatre drawn as original line art with Nelu’s props: a fan of fifteen-degree marks over a floor mirror, an eleven-by-eleven apparition grid with a hatched mirror back, and a two-by-two weave of mirror sockets with eight named edge ports. Travelling light is a solid line with arrowheads; geometric extensions behind a mirror are dotted and labelled, and no beam is ever drawn coming out of an image.

## Levels

### Catch a spark

Tutorial (stage 2). Skill: Apply equal angles. ID: `glass-reef-l1`.

**Nelu says:** I’ve put the catcher beside the pearl. Will the spark come back here?

**Player instruction:** Set the incoming angle. Put the catcher on the outgoing path.

- **Angle of incidence, from the normal:** 0 to 75° in steps of 15
- **Catcher position on the fan:** Left 75° / Left 60° / Left 45° / Left 30° / Left 15° / Centre / Right 15° / Right 30° / Right 45° / Right 60° / Right 75°

**Starting setup:** Angle of incidence, from the normal: 30°; Catcher position on the fan: Left 30°

**A correct setup:** Angle of incidence, from the normal: 30°; Catcher position on the fan: Right 30°

**When it works:** The two angles match across the normal.

**Hints, one at a time:**

1. Find the upright line.
2. Keep the same angle.
3. Set thirty and Right thirty.

**Another way to picture it:** A transparent copy of the pearl’s arc folds across the normal, onto the other side.

### The missing minnow

Guided exploration (stage 3). Skill: Locate an image. ID: `glass-reef-l2`.

**Nelu says:** Pin where the eye seems to be when you look in.

**Player instruction:** Place the dotted eye behind the mirror.

- **Image pin: column x:** 0 to 10 in steps of 1
- **Image pin: row y:** 0 to 10 in steps of 1

**Starting setup:** Image pin: column x: 4; Image pin: row y: 6

**A correct setup:** Image pin: column x: 6; Image pin: row y: 6

**When it works:** Two spaces in front, two spaces behind. The returning light is still in front.

**Hints, one at a time:**

1. Keep row six.
2. Walk two spaces beyond the mirror.
3. Choose six, six.

**Another way to picture it:** Two matching brackets measure the eye’s distance to the mirror and the same distance behind it.

### The painted angle

Challenge (stage 4). Skill: Apply equal angles. ID: `glass-reef-l3`.

**Nelu says:** The painter used the bottom edge of the stage.

**Player instruction:** Read the angle from the normal and catch the reflected light.

- **Angle of incidence, from the normal:** 0 to 75° in steps of 15
- **Catcher position on the fan:** Left 75° / Left 60° / Left 45° / Left 30° / Left 15° / Centre / Right 15° / Right 30° / Right 45° / Right 60° / Right 75°

**Starting setup:** Angle of incidence, from the normal: 30°; Catcher position on the fan: Left 30°

**A correct setup:** Angle of incidence, from the normal: 60°; Catcher position on the fan: Left 60°

**When it works:** Thirty from the surface leaves sixty to the normal.

**Hints, one at a time:**

1. Find the right angle.
2. Take thirty from ninety.
3. Choose sixty and Left sixty.

**Another way to picture it:** A quarter circle is split into two labelled arcs: thirty degrees from the surface and sixty degrees from the normal.

### A ceiling of silver

Challenge (stage 4). Skill: Locate an image. ID: `glass-reef-l4`.

**Nelu says:** Our mirror has moved overhead. Watch which coordinate stays still.

**Player instruction:** Mark the apparent position of the starfish bead.

- **Image pin: column x:** 0 to 10 in steps of 1
- **Image pin: row y:** 0 to 10 in steps of 1

**Starting setup:** Image pin: column x: 3; Image pin: row y: 7

**A correct setup:** Image pin: column x: 7; Image pin: row y: 9

**When it works:** Three rows below became three rows above. Column seven stayed put.

**Hints, one at a time:**

1. Keep the column.
2. Count from row three to six.
3. Go three higher. Choose seven, nine.

**Another way to picture it:** A vertical ruler drops through column seven, marking three equal gaps on each side of the mirror.

### The crossed currents

Problem-solving mission (stage 5). Skill: Chain reflections. ID: `glass-reef-l5`.

**Nelu says:** You can cross the top first or dive straight down. The shell needs the same spark.

**Player instruction:** Reach East D. Pack away unused mirrors and predict the bends.

- **Socket A:** Open / Rise mirror (/) / Fall mirror (\)
- **Socket B:** Open / Rise mirror (/) / Fall mirror (\)
- **Socket C:** Open / Rise mirror (/) / Fall mirror (\)
- **Socket D:** Open / Rise mirror (/) / Fall mirror (\)
- **Predicted turns:** 0 to 4 in steps of 1

**Starting setup:** Socket A: Open; Socket B: Rise mirror (/); Socket C: Open; Socket D: Open; Predicted turns: 1

**A correct setup:** Socket A: Open; Socket B: Fall mirror (\); Socket C: Open; Socket D: Fall mirror (\); Predicted turns: 2

**When it works:** Two turns put the light back on an eastward path.

**Hints, one at a time:**

1. Choose where to turn down.
2. A second turn must restore eastward travel.
3. Fit Fall at B and D. Leave A and C open. Count two.

**Another way to picture it:** At socket B, one arrow shows where the light would go for each choice: Open carries on east, Rise sends it north and Fall sends it south.

### A path with no corner

Problem-solving mission (stage 5). Skill: Apply equal angles. ID: `glass-reef-l6`.

**Nelu says:** The pearl is directly over its own reflection. Where does the outgoing spark fit?

**Player instruction:** Set the incidence and catch the returning ray.

- **Angle of incidence, from the normal:** 0 to 75° in steps of 15
- **Catcher position on the fan:** Left 75° / Left 60° / Left 45° / Left 30° / Left 15° / Centre / Right 15° / Right 30° / Right 45° / Right 60° / Right 75°

**Starting setup:** Angle of incidence, from the normal: 75°; Catcher position on the fan: Right 75°

**A correct setup:** Angle of incidence, from the normal: 0°; Catcher position on the fan: Centre

**When it works:** The ray lies on the normal. Both angles are zero.

**Hints, one at a time:**

1. Look straight down.
2. No gap means zero.
3. Set zero and Centre.

**Another way to picture it:** The two arrows are shown one after the other on the same fixed line: first down to the mirror, then straight back up.

### The empty lantern

Advanced mission (stage 6). Skill: Locate an image. ID: `glass-reef-l7`.

**Nelu says:** Someone has left me the picture and taken the prop.

**Player instruction:** Move the real bead so the image appears at the script mark.

- **Real bead: column x:** 0 to 10 in steps of 1
- **Real bead: row y:** 0 to 10 in steps of 1

**Starting setup:** Real bead: column x: 5; Real bead: row y: 4

**A correct setup:** Real bead: column x: 3; Real bead: row y: 4

**When it works:** The prop is three spaces in front. Its picture appears three behind.

**Hints, one at a time:**

1. Start at the dotted mark.
2. Count back to six and repeat the distance.
3. Place the bead at three, four.

**Another way to picture it:** The two equal distances unfold as one six-space strip, with the mirror in the middle.

### The creature in the current

Final challenge (stage 7). Skill: Chain reflections. ID: `glass-reef-l8`.

**Nelu says:** The exit decides where we look. The path decides what we see.

**Player instruction:** Reach North B. Use every fitted mirror. Predict how many times the pulse turns.

- **Socket A:** Open / Rise mirror (/) / Fall mirror (\)
- **Socket B:** Open / Rise mirror (/) / Fall mirror (\)
- **Socket C:** Open / Rise mirror (/) / Fall mirror (\)
- **Socket D:** Open / Rise mirror (/) / Fall mirror (\)
- **Predicted turns:** 0 to 4 in steps of 1

**Starting setup:** Socket A: Fall mirror (\); Socket B: Open; Socket C: Fall mirror (\); Socket D: Open; Predicted turns: 2

**A correct setup:** Socket A: Open; Socket B: Rise mirror (/); Socket C: Open; Socket D: Open; Predicted turns: 1

**When it works:** Different journeys delivered the same light.

**Hints, one at a time:**

1. Trace backwards from North B.
2. You can enter B from the left or below.
3. Use only Rise at B. Count one.

**Another way to picture it:** Two ghosted arrows show the only ways into the roof opening: along the top row into B, or up the right-hand column into B.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Coral arc

Challenge (stage 4). Skill: Apply equal angles. ID: `glass-reef-r1`.

**Nelu says:** Read the floor mark again.

**Player instruction:** A left source makes 15° with the surface. Set incidence and catcher.

- **Angle of incidence, from the normal:** 0 to 75° in steps of 15
- **Catcher position on the fan:** Left 75° / Left 60° / Left 45° / Left 30° / Left 15° / Centre / Right 15° / Right 30° / Right 45° / Right 60° / Right 75°

**Starting setup:** Angle of incidence, from the normal: 15°; Catcher position on the fan: Right 15°

**A correct setup:** Angle of incidence, from the normal: 75°; Catcher position on the fan: Right 75°

**When it works:** Fifteen measured the other part. The coral shines.

**Hints, one at a time:**

1. Find the normal.
2. Subtract fifteen from ninety.
3. Use seventy-five and Right seventy-five.

**Another way to picture it:** The quarter circle is marked in six equal slices of fifteen degrees, counted from the floor and from the normal.

### Sea fan

Challenge (stage 4). Skill: Locate an image. ID: `glass-reef-r2`.

**Nelu says:** This fan hangs above the silver floor.

**Player instruction:** Find the image of (3, 8) across y = 5.

- **Image pin: column x:** 0 to 10 in steps of 1
- **Image pin: row y:** 0 to 10 in steps of 1

**Starting setup:** Image pin: column x: 3; Image pin: row y: 5

**A correct setup:** Image pin: column x: 3; Image pin: row y: 2

**When it works:** Go as far below as the fan sits above. The fan has a twin.

**Hints, one at a time:**

1. Keep column three.
2. Count three down from five.
3. Choose three, two.

**Another way to picture it:** Three labelled gaps above the mirror are mirrored as three labelled gaps below it.

### Sand dollar

Challenge (stage 4). Skill: Chain reflections. ID: `glass-reef-r3`.

**Nelu says:** The coin lies below D.

**Player instruction:** Send West A to South D and predict the turns. Stow spare mirrors.

- **Socket A:** Open / Rise mirror (/) / Fall mirror (\)
- **Socket B:** Open / Rise mirror (/) / Fall mirror (\)
- **Socket C:** Open / Rise mirror (/) / Fall mirror (\)
- **Socket D:** Open / Rise mirror (/) / Fall mirror (\)
- **Predicted turns:** 0 to 4 in steps of 1

**Starting setup:** Socket A: Open; Socket B: Rise mirror (/); Socket C: Open; Socket D: Open; Predicted turns: 1

**A correct setup:** Socket A: Open; Socket B: Fall mirror (\); Socket C: Open; Socket D: Open; Predicted turns: 1

**When it works:** Arrive at D heading south or turn there. The coin turns over.

**Hints, one at a time:**

1. Trace up from the floor.
2. One mirror can work.
3. Fit only Fall at B. Count one.

**Another way to picture it:** The last part of the path is sketched: a vertical line from D down to South D.

## Bonus mission

Unlocked when every skill is secure.

### The silent crossing

Bonus mission (stage 8). Skill: Chain reflections. ID: `glass-reef-bonus`.

**Nelu says:** Can the straight line hide a much longer journey?

**Player instruction:** Enter from East B. Finish at West A. Stow spare mirrors and count turns.

- **Socket A:** Open / Rise mirror (/) / Fall mirror (\)
- **Socket B:** Open / Rise mirror (/) / Fall mirror (\)
- **Socket C:** Open / Rise mirror (/) / Fall mirror (\)
- **Socket D:** Open / Rise mirror (/) / Fall mirror (\)
- **Predicted turns:** 0 to 4 in steps of 1

**Starting setup:** Socket A: Open; Socket B: Open; Socket C: Rise mirror (/); Socket D: Open; Predicted turns: 0

**A correct setup:** Socket A: Open; Socket B: Open; Socket C: Open; Socket D: Open; Predicted turns: 0

**When it works:** Both paths can lead home.

**Hints, one at a time:**

1. A straight line needs no mirror.
2. Return every spare.
3. Clear all four and choose zero.

**Another way to picture it:** The direct line from East B to West A is drawn over the stage, crossing the top row.

## Feedback for each misconception

- `reef-normal`: Measure from the perpendicular. The angle of incidence starts at the upright normal, not at the mirror.
- `reef-copy`: Copy the angle across the normal. The light leaves on the other side at the same angle.
- `reef-side`: Cross to the opposite side. A plane mirror’s image appears behind the glass.
- `reef-keep`: Keep the coordinate along the mirror. Only the distance across the mirror is mirrored.
- `reef-gaps`: Count the perpendicular gaps again. The image is as far behind the mirror as the object is in front.
- `reef-count`: Count reflections, including any return visit.
- `reef-l1-same`: The arc is the right size. Look across the normal for its partner.
- `reef-l2-surface`: That is the mirror surface. Measure the eye’s distance from it.
- `reef-l3-floor`: Your gauge starts at the upright line. The painted arc starts at the floor.
- `reef-l4-swap`: Turning the mirror does not swap the two coordinates. Follow a perpendicular line.
- `reef-l5-north-b`: You sent the light upwards at B. The shell is on the lower row.
- `reef-l6-gap`: Measure the gap between the incoming ray and the normal. They coincide.
- `reef-l7-front`: The prop must shine on the reflecting face. Move it to the audience’s side.
- `reef-l8-east-d`: The ray reached the lower right. A turn there could send it towards the roof.
- `reef-exit-na`: The light left at North A. Trace back from the requested port.
- `reef-exit-nb`: The light left at North B. Trace back from the requested port.
- `reef-exit-eb`: The light left at East B. Trace back from the requested port.
- `reef-exit-ed`: The light left at East D. Trace back from the requested port.
- `reef-exit-wc`: The light left at West C. Trace back from the requested port.
- `reef-exit-sc`: The light left at South C. Trace back from the requested port.
- `reef-exit-sd`: The light left at South D. Trace back from the requested port.
- `reef-spare-b`: Socket B: this mirror never caught light. Return it to the tray by choosing Open.
- `reef-spare-c`: Socket C: this mirror never caught light. Return it to the tray by choosing Open.
- `reef-spare-d`: Socket D: this mirror never caught light. Return it to the tray by choosing Open.

## Rewards and recap

- **Curtain Raiser:** finish the mission.
- **Second Take:** solve a level after a test that did not work.
- **Light Designer:** make every skill secure.
- One luminous playbill tile is collected for each level.

- Measure from the normal: the angle of reflection equals the angle of incidence on the other side, and a ray along the normal comes straight back.
- Trace the reflected rays backwards. They appear to come from a point as far behind the plane mirror as the object is in front, on the same perpendicular line.
- Follow every reflection to find where light really goes: each mirror obeys the same rule, so different routes can reach the same exit.
