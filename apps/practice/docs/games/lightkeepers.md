# Lightkeepers: The Reflection Rescue

Generated from `../../packages/game-engine/lightkeepers.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Light-path puzzles and instrument simulation
- **Setting:** A lakeside science museum after a blackout, where the light exhibits have stopped working.
- **Player role:** Lightkeeper
- **Guide:** Dr Rowan, a museum scientist, helped by Lumi, a small lantern robot
- **Mission:** Repair the museum’s light exhibits by tracing rays, making shadows and aiming mirrors.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Welcome to the museum. I’m Dr Rowan. A blackout has scrambled our light exhibits.
>
> Some things make light. Others reflect it. Watch how each beam travels in a straight line through the air in our museum.
>
> Let’s test each exhibit and put the museum back together.

## Educational mapping

| Skill                  | Learning objective                                                                                                                       | Mechanic                                                                      | Evidence                                                                                        |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Sources and rays       | Tell light sources from reflectors, show how rays travel through air, explain how we see objects, and compare smooth and rough surfaces. | Sort objects, line up cards for a straight beam and route rays to the eye.    | Says where light starts and draws arrows from the source to the eye.                            |
| Shadows and visibility | Explain how opaque objects make shadows, and choose materials that help people be seen.                                                  | Move a puppet to change its shadow and test clothes by day and night.         | Predicts how distance changes a shadow and why reflective strips help at night.                 |
| Mirrors and reflection | Use the rule that a ray leaves a mirror at the same angle to the normal as it arrives, and explain periscopes.                           | Set reflected rays at the right angle and aim the two mirrors of a periscope. | Draws the reflected ray at the right angle and on the right side, with its arrow pointing away. |

## Scene

Rays are drawn as straight lines with arrows that point away from the light source. Shadow sizes use similar triangles from a lamp to a screen 400 cm away. The visibility station is a qualitative model and gives no lux values or safety guarantees.

## Levels

### Light Source Detective

Tutorial (stage 2). Skill: Sources and rays. ID: `lk-sources`.

**Dr Rowan says:** The storeroom is dark. A source makes its own light. Shiny things can look bright without making any light.

**Player instruction:** Put each object in the right tray: makes its own light, or reflects light from a source.

- **Switched-on torch:** Makes its own light / Reflects light from a source
- **The Moon:** Makes its own light / Reflects light from a source
- **Mirror:** Makes its own light / Reflects light from a source
- **Switched-on television:** Makes its own light / Reflects light from a source

**Starting setup:** Switched-on torch: Reflects light from a source; The Moon: Makes its own light; Mirror: Makes its own light; Switched-on television: Reflects light from a source

**A correct setup:** Switched-on torch: Makes its own light; The Moon: Reflects light from a source; Mirror: Reflects light from a source; Switched-on television: Makes its own light

**When it works:** Good evidence: the light starts at the torch and the screen. The Moon and the mirror only send incoming light onwards.

**Hints, one at a time:**

1. Turn the room light off in your mind. What would still glow?
2. The Moon only looks bright because sunlight reaches it first.
3. The torch and the television make light. The Moon and the mirror reflect it.

**Another way to picture it:** Which of these would you still see in a room with no lights and no windows?

### The Three-Hole Tunnel

Guided exploration (stage 3). Skill: Sources and rays. ID: `lk-tunnel`.

**Dr Rowan says:** Three cards stand between the torch and the screen. Each has a hole, but the holes are at different heights.

**Player instruction:** Slide each card so all three holes line up with the torch, then choose why it works.

- **Move card 1:** -20 to 20 mm in steps of 5
- **Move card 2:** -20 to 20 mm in steps of 5
- **Move card 3:** -20 to 20 mm in steps of 5
- **Why does the light reach the screen?:** All the holes lie on one straight path / Light bends around the cards

**Starting setup:** Move card 1: 0 mm; Move card 2: 0 mm; Move card 3: 0 mm; Why does the light reach the screen?: Light bends around the cards

**A correct setup:** Move card 1: -15 mm; Move card 2: 10 mm; Move card 3: -5 mm; Why does the light reach the screen?: All the holes lie on one straight path

**When it works:** Exactly. You lined up a clear straight path for the light, and it reached the screen.

**Hints, one at a time:**

1. Each hole needs to sit exactly on the torch’s line, at 0 mm.
2. A card with its hole 15 mm too high must move 15 mm down.
3. Move the cards −15, +10 and −5 mm. All the holes lie on one straight path.

**Another way to picture it:** Look along a straight ruler laid from the torch to the screen. Where must each hole be?

### The Seeing Station

Challenge (stage 4). Skill: Sources and rays. ID: `lk-seeing`.

**Dr Rowan says:** A lamp shines on a book. You can see the book, but how does the light get to your eye?

**Player instruction:** Choose where the light starts, the path it takes, and whether you could see the book with the lamp off.

- **Where does the light start?:** The lamp / Your eye / The book
- **The path of the light:** Lamp → book → eye / Eye → book / Book → lamp
- **With the lamp off, the book:** Cannot be seen / Can still be seen

**Starting setup:** Where does the light start?: Your eye; The path of the light: Eye → book; With the lamp off, the book: Can still be seen

**A correct setup:** Where does the light start?: The lamp; The path of the light: Lamp → book → eye; With the lamp off, the book: Cannot be seen

**When it works:** The eye receives light. It does not send light out to find things.

**Hints, one at a time:**

1. Eyes do not send out light. They receive it.
2. The book has to be lit before light can bounce from it to your eye.
3. The light starts at the lamp: lamp to book to eye. With the lamp off, you cannot see the book.

**Another way to picture it:** Think of a dark cinema. Can you read a programme until a light shines on it?

### Shadow Puppet Theatre

Challenge (stage 4). Skill: Shadows and visibility. ID: `lk-puppet`.

**Dr Rowan says:** Our 40 cm puppet stands between the lamp and the screen, 400 cm away. The audience wants a giant shadow, about 160 cm tall.

**Player instruction:** Choose a material for the puppet and how far it stands from the lamp.

- **Material:** Card (opaque) / Clear plastic (transparent) / Tracing paper (translucent)
- **Distance from the lamp:** 50 to 350 cm in steps of 50

**Starting setup:** Material: Clear plastic (transparent); Distance from the lamp: 300 cm

**A correct setup:** Material: Card (opaque); Distance from the lamp: 100 cm

**When it works:** A 160 cm shadow! The card blocks the light, and moving it closer to the lamp makes the shadow bigger.

**Hints, one at a time:**

1. Only an opaque material blocks the light completely.
2. The closer the puppet is to the lamp, the bigger its shadow.
3. Use card, 100 cm from the lamp.

**Another way to picture it:** Hold your hand near a torch, then far from it. When does your hand’s shadow look biggest?

### Mirror Ray Workshop

Challenge (stage 4). Skill: Mirrors and reflection. ID: `lk-mirror`.

**Dr Rowan says:** A ray arrives at the mirror 30° from the normal, the dashed line at right angles to the mirror.

**Player instruction:** Set the reflected ray: its angle from the normal, which side it leaves on, and which way its arrow points.

- **Reflected ray, from the normal:** 0 to 90° in steps of 15
- **It leaves:** On the other side of the normal / On the same side as the arriving ray
- **Its arrow points:** Away from the mirror / Towards the mirror

**Starting setup:** Reflected ray, from the normal: 60°; It leaves: On the same side as the arriving ray; Its arrow points: Towards the mirror

**A correct setup:** Reflected ray, from the normal: 30°; It leaves: On the other side of the normal; Its arrow points: Away from the mirror

**When it works:** Thirty degrees in, measured from the normal; thirty degrees out on the opposite side.

**Hints, one at a time:**

1. Measure angles from the dashed normal, not from the mirror’s surface.
2. The ray leaves on the other side of the normal at the same angle.
3. 30° on the opposite side, with the arrow pointing away from the mirror.

**Another way to picture it:** Bounce a ball off a wall at a slant. Which way does it come back?

### The Shiny and Dull Gallery

Problem-solving mission (stage 5). Skill: Sources and rays. ID: `lk-surfaces`.

**Dr Rowan says:** A visitor wants to see their reflection. We have a mirror, a brick wall and a wooden board.

**Player instruction:** Choose the surface that gives a clear reflection, and say what each surface does to parallel rays.

- **Clear reflection from:** The mirror / The brick wall / The wooden board
- **The brick wall:** Reflects light in many directions / Reflects no light at all
- **After the mirror, parallel rays:** Stay parallel / Go in many directions

**Starting setup:** Clear reflection from: The brick wall; The brick wall: Reflects no light at all; After the mirror, parallel rays: Go in many directions

**A correct setup:** Clear reflection from: The mirror; The brick wall: Reflects light in many directions; After the mirror, parallel rays: Stay parallel

**When it works:** Yes. Ray directions stay organised on a smooth surface, so it makes a clear reflection.

**Hints, one at a time:**

1. All three surfaces reflect some light.
2. A smooth surface keeps neighbouring rays in order. A rough one sends them in different directions.
3. Use the mirror. Its rays stay parallel; the brick scatters them.

**Another way to picture it:** Throw a handful of balls at a smooth floor and at a pile of rocks. Where do they go?

### Visibility Research Station

Advanced mission (stage 6). Skill: Shadows and visibility. ID: `lk-visibility`.

**Dr Rowan says:** Museum staff walk to work by day and home at night along a road. Which clothing helps drivers see them?

**Player instruction:** Choose the best clothing for daytime and for night-time, and say why the night choice works.

- **Daytime walk:** Bright fluorescent jacket / Dark coat
- **Night-time walk:** Jacket with a reflective strip / Bright fabric, no strip / Dark coat
- **The night choice works because:** It sends headlight beams back to the driver / It makes its own light

**Starting setup:** Daytime walk: Dark coat; Night-time walk: Bright fabric, no strip; The night choice works because: It makes its own light

**A correct setup:** Daytime walk: Bright fluorescent jacket; Night-time walk: Jacket with a reflective strip; The night choice works because: It sends headlight beams back to the driver

**When it works:** Right. Bright colours help in daylight, and a reflective strip sends headlight beams back to the driver at night. This is a model, not a safety guarantee.

**Hints, one at a time:**

1. In daylight, bright fluorescent colours stand out.
2. At night, a reflective strip sends a car’s headlight straight back towards the driver.
3. Day: fluorescent. Night: reflective strip, because it reflects the headlights back.

**Another way to picture it:** Which needs light shining on it first: the strip, or the headlights?

### The Periscope Rescue

Final challenge (stage 7). Skill: Mirrors and reflection. ID: `lk-final`.

**Dr Rowan says:** The last exhibit, a lit sculpture, is hidden behind a wall. Visitors must see it through a periscope with two mirrors.

**Player instruction:** Tilt the top and bottom mirrors, then explain how the light reaches the eye.

- **Top mirror tilt:** 0 to 90° in steps of 15
- **Bottom mirror tilt:** 0 to 90° in steps of 15
- **How does the light reach the eye?:** It is reflected twice / It bends round the wall

**Starting setup:** Top mirror tilt: 0°; Bottom mirror tilt: 90°; How does the light reach the eye?: It bends round the wall

**A correct setup:** Top mirror tilt: 45°; Bottom mirror tilt: 45°; How does the light reach the eye?: It is reflected twice

**When it works:** The light from the sculpture was reflected twice and reached the visitor’s eye. It never bent round the wall.

**Hints, one at a time:**

1. Each mirror must turn the light through a right angle.
2. A mirror at 45° turns a ray through 90°.
3. Set both mirrors to 45°. The light is reflected twice.

**Another way to picture it:** Trace the light: across into the top of the tube, down the tube, then across to the eye.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### The Night Shelf

Challenge (stage 4). Skill: Sources and rays. ID: `lk-light-review`.

**Dr Rowan says:** Another shelf: a candle flame, a diamond, a lit bulb and a polished kettle.

**Player instruction:** Put each object in the right tray.

- **Candle flame:** Makes its own light / Reflects light from a source
- **Diamond:** Makes its own light / Reflects light from a source
- **Lit bulb:** Makes its own light / Reflects light from a source
- **Polished kettle:** Makes its own light / Reflects light from a source

**Starting setup:** Candle flame: Reflects light from a source; Diamond: Makes its own light; Lit bulb: Makes its own light; Polished kettle: Makes its own light

**A correct setup:** Candle flame: Makes its own light; Diamond: Reflects light from a source; Lit bulb: Makes its own light; Polished kettle: Reflects light from a source

**When it works:** The flame and the bulb are sources. The diamond and the kettle sparkle only because light hits them.

**Hints, one at a time:**

1. Shininess does not mean there is a lamp inside.
2. Something burning or switched on makes light.
3. The flame and the bulb make light. The diamond and the kettle reflect it.

**Another way to picture it:** Which would you still see if every other light went out?

### The Little Ball

Challenge (stage 4). Skill: Shadows and visibility. ID: `lk-shadows-review`.

**Dr Rowan says:** Now we want a small shadow of a 40 cm ball, only about 64 cm tall.

**Player instruction:** Choose the material and how far the ball stands from the lamp.

- **Material:** Card (opaque) / Clear plastic (transparent) / Tracing paper (translucent)
- **Distance from the lamp:** 50 to 350 cm in steps of 50

**Starting setup:** Material: Tracing paper (translucent); Distance from the lamp: 100 cm

**A correct setup:** Material: Card (opaque); Distance from the lamp: 250 cm

**When it works:** A 64 cm shadow. Further from the lamp, the shadow is smaller.

**Hints, one at a time:**

1. A smaller shadow needs the object further from the lamp.
2. Keep it opaque so it makes a dark shadow.
3. Use card, 250 cm from the lamp.

**Another way to picture it:** Move your hand towards the wall. What happens to its shadow?

### The Steeper Ray

Challenge (stage 4). Skill: Mirrors and reflection. ID: `lk-mirrors-review`.

**Dr Rowan says:** This ray arrives 45° from the normal.

**Player instruction:** Set the reflected ray’s angle, side and arrow.

- **Reflected ray, from the normal:** 0 to 90° in steps of 15
- **It leaves:** On the other side of the normal / On the same side as the arriving ray
- **Its arrow points:** Away from the mirror / Towards the mirror

**Starting setup:** Reflected ray, from the normal: 15°; It leaves: On the same side as the arriving ray; Its arrow points: Away from the mirror

**A correct setup:** Reflected ray, from the normal: 45°; It leaves: On the other side of the normal; Its arrow points: Away from the mirror

**When it works:** 45° in and 45° out. The angles match on each side of the normal.

**Hints, one at a time:**

1. The angle out equals the angle in.
2. It leaves on the other side of the normal.
3. 45° on the opposite side, arrow pointing away.

**Another way to picture it:** Draw the normal first, then copy the arriving angle onto the other side.

## Bonus mission

Unlocked when every skill is secure.

### A Reflection Has Gone Missing

Bonus mission (stage 8). Skill: Mirrors and reflection. ID: `lk-bonus`.

**Dr Rowan says:** Yesterday the lake showed a perfect reflection of the trees. Today the wind is blowing and the reflection has gone.

**Player instruction:** Choose which water gives a clear reflection, how the reflected trees look, and why.

- **Clear reflection on:** Calm water / Rippled water
- **The reflected trees look:** Upside down / The same way up
- **Why?:** A smooth surface reflects rays in order / The water gives out its own light

**Starting setup:** Clear reflection on: Rippled water; The reflected trees look: The same way up; Why?: The water gives out its own light

**A correct setup:** Clear reflection on: Calm water; The reflected trees look: Upside down; Why?: A smooth surface reflects rays in order

**When it works:** Calm water is smooth, so it reflects rays in an orderly way and shows the trees upside down. Ripples scatter the light.

**Hints, one at a time:**

1. A clear reflection needs a smooth surface.
2. In still water, the treetops appear at the bottom of the reflection.
3. Calm water, upside down, because the smooth surface reflects rays in order.

**Another way to picture it:** Picture the lake as a mirror lying flat. What happens when it is crumpled?

## Feedback for each misconception

- `moon-source`: The Moon looks bright, but watch the sunlight reach it first. It reflects light; it does not make it.
- `shiny-source`: Shininess does not mean there is a light inside. That object reflects light from a source.
- `source-reflects`: That object makes its own light: it is switched on or burning. Put it in the source tray.
- `blocked`: The torch is on, but a card still blocks the ray. Light only gets through when every hole is on the straight line.
- `bends`: In this tunnel the beam travels straight through air. Trace one line from the torch through all three holes.
- `eye-emits`: Follow the arrow from the lamp first. Eyes receive light; they do not send it out.
- `unlit-visible`: The book needs light shining on it before light can travel from it to your eye.
- `shadow-too-small`: The shadow is too small. Move the object closer to the lamp to make it bigger.
- `shadow-too-big`: The shadow is too big. Move the object further from the lamp, closer to the screen.
- `transparent`: Clear plastic lets the light straight through, so it makes almost no shadow. Choose an opaque material.
- `translucent`: Tracing paper lets some light through, so its shadow is faint. Choose an opaque material for a dark shadow.
- `from-surface`: You measured from the shiny surface. Measure from the dashed normal instead.
- `wrong-angle`: Check the angle. The reflected ray leaves at the same angle to the normal as the ray that arrives.
- `same-side`: The reflected ray must leave on the other side of the normal.
- `arrow-backwards`: The line may be straight, but your arrow points back into the mirror. Follow the light from the torch.
- `rough-clear`: A rough surface sends rays in many directions, so it cannot make a clear reflection.
- `dull-none`: The brick still reflects light; that is how we see it. It just scatters the light in different directions.
- `smooth-scatter`: On a smooth mirror, parallel rays stay parallel after they reflect. That keeps the image clear.
- `dark-clothes`: Dark clothes are hard to see in daylight. Bright fluorescent colours stand out more.
- `fabric-night`: At night there is little light for bright fabric to reflect. A reflective strip sends the headlights back.
- `strip-source`: A reflective strip does not make its own light. It sends the car’s headlight back towards the driver.
- `top-mirror`: The top mirror is not turning the light down the tube. Tilt it to 45°.
- `bottom-mirror`: The bottom mirror is not turning the light out to the eye. Tilt it to 45°.
- `wall-bend`: Trace the ray through the periscope. The top mirror reflects it down the tube. The bottom mirror reflects it towards the eye.
- `ripples-clear`: Ripples make the surface rough, so rays scatter and the reflection breaks up. Choose the calm water.
- `image-way`: Look again at a reflection in still water: the treetops appear at the bottom, so it is upside down.
- `water-glows`: The water does not make light. Its smooth surface reflects light from the sky and trees in an orderly way.

## Rewards and recap

- **Lightkeeper:** finish the mission.
- **Ray Tracer:** solve a level after a test that did not work.
- **Reflection Expert:** make every skill secure.
- One lens is collected for each level.

- A light source makes its own light. The Moon, mirrors and shiny objects only reflect it.
- Each ray travelled straight through the air between the mirrors. We see an object when light from it enters our eyes.
- An opaque object makes a shadow. The closer it is to the light, the bigger its shadow.
- A ray leaves a mirror at the same angle to the normal as it arrives. A periscope reflects light twice.
