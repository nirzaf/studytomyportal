# The Moon Dial

Generated from `../../packages/game-engine/moon-dial.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Planetarium puzzle
- **Setting:** A travelling planetarium tent where a brass Moon dial projects pictures onto the ceiling, and visitors think Earth’s shadow takes a bite out of the Moon each night.
- **Player role:** Dial maker
- **Guide:** Leela, the projectionist, who runs the brass Moon dial and wants an interactive demonstration for the visitors
- **Mission:** Restore eight scenes on the brass dial and present two full Moons with different shadow paths.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> A narrow bright crescent glows on the tent ceiling. On the floor lies a loose shadow mask.
>
> The shadow mask fell off yesterday. Why can the projector still make a crescent?
>
> Try the dial from above, then borrow the view from Earth.

## Educational mapping

| Skill                     | Learning objective                                                                    | Mechanic                                                                                             | Evidence                                                                                                        |
| ------------------------- | ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Predict a view from Earth | Predict the illuminated portion of the Moon seen from Earth at a chosen orbital stop. | Set the Moon’s position on the dial and choose a matching bright area on a separate prediction disc. | The orbital stop and the predicted appearance jointly fit the observation.                                      |
| Order the phases          | Reconstruct how the bright area grows and shrinks around the cycle.                   | Pin a pair of observations, Earlier and Later, to the forward-moving ring.                           | Both pins match their clues and the exact number of forward intervals, including across the start of the cycle. |
| Explain an eclipse        | Distinguish an ordinary phase from an eclipse by following the shadow in side view.   | Set the orbital position, choose a side-view pass and route the shadow to its receiver.              | The correct body intercepts the shadow, while an ordinary comparison pass clears it where required.             |

## Scene

A planetarium tent at night: a brass dial with eight numbered orbital stops around a central Earth, the Sun on the right with parallel rays pointing left, and anticlockwise forward marks. The plan-view Moon ball always shows its sunward half lit; a separate audience disc shows the prediction, and the true Earth view is revealed by a shutter when the dial is turned. Sequence scenes pin Earlier and Later beside two clue pictures. Align scenes add a side-view lens with shadow cones and a receiving screen; paired scenes stack an ordinary pass above an eclipse pass. Diagrams are schematic and steps are angles, not days.

## Levels

### A ceiling full of light

Tutorial (stage 2). Skill: Predict a view from Earth. ID: `moon-dial-l1`.

**Leela says:** My lamp lights half the ball. Can the audience see a whole bright circle?

**Player instruction:** Move the Moon to the far side of Earth from the Sun. Choose how much of the circle the audience will see on a clear pass.

- **Moon stop:** 0 / 1 / 2 / 3 / 4 / 5 / 6 / 7
- **Prediction disc:** Dark / Narrow / Half / Broad / Full

**Starting setup:** Moon stop: 0; Prediction disc: Half

**A correct setup:** Moon stop: 4; Prediction disc: Full

**When it works:** The sunlit half faces our audience. We see a full disc.

**Hints, one at a time:**

1. Find the lamp.
2. Put Earth between the lamp and the Moon in the overhead picture.
3. Choose stop four and Full.

**Another way to picture it:** The lit hemisphere and the hemisphere facing Earth are outlined with two matching arcs.

### The first silver thread

Guided exploration (stage 3). Skill: Order the phases. ID: `moon-dial-l2`.

**Leela says:** I need the first sliver after the dark frame.

**Player instruction:** Pin the new Moon and the very next sample, in that order.

- **Earlier pin:** 0 / 1 / 2 / 3 / 4 / 5 / 6 / 7
- **Later pin:** 0 / 1 / 2 / 3 / 4 / 5 / 6 / 7

**Starting setup:** Earlier pin: 7; Later pin: 0

**A correct setup:** Earlier pin: 0; Later pin: 1

**When it works:** After new Moon the bright part begins to grow. We call this waxing.

**Hints, one at a time:**

1. Start with the dark circle.
2. Move one gap in the arrow’s direction.
3. Pin zero, then one.

**Another way to picture it:** Stops seven, zero, one and two are unwrapped into a strip with four small views.

### A quarter of the way

Challenge (stage 4). Skill: Predict a view from Earth. ID: `moon-dial-l3`.

**Leela says:** Our ticket says first quarter. Someone cut a tiny quarter-circle for the ceiling.

**Player instruction:** Move one quarter of a complete cycle forward from new Moon. Fit a prediction disc for the Earth view.

- **Moon stop:** 0 / 1 / 2 / 3 / 4 / 5 / 6 / 7
- **Prediction disc:** Dark / Narrow / Half / Broad / Full

**Starting setup:** Moon stop: 6; Prediction disc: Narrow

**A correct setup:** Moon stop: 2; Prediction disc: Half

**When it works:** Quarter describes the journey. Half the visible disc is bright.

**Hints, one at a time:**

1. Count the eight gaps.
2. A quarter of eight is two.
3. Stop at two. Pick Half.

**Another way to picture it:** A quarter-ring lies beside two equal semicircles.

### The shrinking pair

Challenge (stage 4). Skill: Order the phases. ID: `moon-dial-l4`.

**Leela says:** Both pictures look right on the pins. The projector seems to be running backwards.

**Player instruction:** Place Half followed by Narrow, exactly one forward step apart.

- **Earlier pin:** 0 / 1 / 2 / 3 / 4 / 5 / 6 / 7
- **Later pin:** 0 / 1 / 2 / 3 / 4 / 5 / 6 / 7

**Starting setup:** Earlier pin: 2; Later pin: 1

**A correct setup:** Earlier pin: 6; Later pin: 7

**When it works:** The lit area is shrinking. This is the waning part of the cycle.

**Hints, one at a time:**

1. Find both half-lit positions.
2. Start after full Moon.
3. Pin six, then seven.

**Another way to picture it:** The two quarter positions are shown with each following view on the same forward arrow.

### A dot on the globe

Problem-solving mission (stage 5). Skill: Explain an eclipse. ID: `moon-dial-l5`.

**Leela says:** The visitors want a shadow to cross a small part of Earth. Which object should block the lamp?

**Player instruction:** Place the Moon on the correct side, select a pass and put the receiving screen where the Moon’s shadow falls.

- **Moon stop:** 0 / 1 / 2 / 3 / 4 / 5 / 6 / 7
- **Side-view pass:** Above / Centre / Below
- **Shadow receiver:** Earth / Moon / Neither

**Starting setup:** Moon stop: 4; Side-view pass: Above; Shadow receiver: Moon

**A correct setup:** Moon stop: 0; Side-view pass: Centre; Shadow receiver: Earth

**When it works:** At new Moon, a close enough alignment can give a solar eclipse.

**Hints, one at a time:**

1. Trace light from the Sun.
2. The Moon must intercept it before Earth.
3. Choose zero, Centre and Earth.

**Another way to picture it:** The clear and central passes are stacked with the receiving surface outlined.

### The mask on the floor

Problem-solving mission (stage 5). Skill: Predict a view from Earth. ID: `moon-dial-l6`.

**Leela says:** Here’s our opening mystery again. Nobody has put the shadow mask back.

**Player instruction:** Set the last sample before new Moon. Predict the lit area without using an eclipse.

- **Moon stop:** 0 / 1 / 2 / 3 / 4 / 5 / 6 / 7
- **Prediction disc:** Dark / Narrow / Half / Broad / Full

**Starting setup:** Moon stop: 1; Prediction disc: Dark

**A correct setup:** Moon stop: 7; Prediction disc: Narrow

**When it works:** Only a small part of the sunlit half faces us. Earth’s shadow missed the Moon.

**Hints, one at a time:**

1. Find zero on the ring.
2. Look one interval before it.
3. Choose seven and Narrow.

**Another way to picture it:** The line of sight from Earth is drawn and the sunlit strip visible along that line is outlined.

### The lost middle frame

Advanced mission (stage 6). Skill: Order the phases. ID: `moon-dial-l7`.

**Leela says:** The middle frame fell into the machine. Can you make the dial reveal it?

**Player instruction:** Place the two broad views two forward steps apart, growing first.

- **Earlier pin:** 0 / 1 / 2 / 3 / 4 / 5 / 6 / 7
- **Later pin:** 0 / 1 / 2 / 3 / 4 / 5 / 6 / 7

**Starting setup:** Earlier pin: 5; Later pin: 3

**A correct setup:** Earlier pin: 3; Later pin: 5

**When it works:** The same amount of light appeared on both sides of full Moon.

**Hints, one at a time:**

1. Find the brightest frame.
2. Stand one step either side of it.
3. Pin three and five.

**Another way to picture it:** Three frames are joined by two forward arrows with Full in the middle.

### Two full Moons

Final challenge (stage 7). Skill: Explain an eclipse. ID: `moon-dial-l8`.

**Leela says:** Our guests think every full Moon must pass through Earth’s shadow. Let’s show them two different months.

**Player instruction:** Keep both views at full Moon. Make the first pass clear, the second a lunar eclipse. Place the receiver for the second shadow.

- **Moon stop:** 0 / 1 / 2 / 3 / 4 / 5 / 6 / 7
- **Ordinary pass:** Above / Centre / Below
- **Eclipse pass:** Above / Centre / Below
- **Shadow receiver:** Earth / Moon / Neither

**Starting setup:** Moon stop: 0; Ordinary pass: Centre; Eclipse pass: Above; Shadow receiver: Earth

**A correct setup:** Moon stop: 4; Ordinary pass: Above; Eclipse pass: Centre; Shadow receiver: Moon

**When it works:** Same phase, different alignment. Only the second Moon entered Earth’s shadow.

**Hints, one at a time:**

1. Use the position opposite the Sun.
2. Let the first Moon pass above or below the shadow.
3. Try four, Above, Centre, Moon.

**Another way to picture it:** Both passes are overlaid with a common reference line and two labelled endpoints.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Swelling lantern

Challenge (stage 4). Skill: Predict a view from Earth. ID: `moon-dial-r1`.

**Leela says:** The lantern is almost full.

**Player instruction:** Set the sample immediately before full Moon and predict its face.

- **Moon stop:** 0 / 1 / 2 / 3 / 4 / 5 / 6 / 7
- **Prediction disc:** Dark / Narrow / Half / Broad / Full

**Starting setup:** Moon stop: 5; Prediction disc: Half

**A correct setup:** Moon stop: 3; Prediction disc: Broad

**When it works:** More than half and still growing.

**Hints, one at a time:**

1. Find full.
2. Move one step back.
3. Choose three and Broad.

**Another way to picture it:** The views at stops two, three and four are compared.

### The narrow bridge

Challenge (stage 4). Skill: Order the phases. ID: `moon-dial-r2`.

**Leela says:** A dark frame belongs between two crescents.

**Player instruction:** Place Narrow twice, two forward intervals apart across new Moon.

- **Earlier pin:** 0 / 1 / 2 / 3 / 4 / 5 / 6 / 7
- **Later pin:** 0 / 1 / 2 / 3 / 4 / 5 / 6 / 7

**Starting setup:** Earlier pin: 1; Later pin: 7

**A correct setup:** Earlier pin: 7; Later pin: 1

**When it works:** The cycle continues through zero.

**Hints, one at a time:**

1. Find the join.
2. One stop on either side.
3. Pin seven then one.

**Another way to picture it:** The crossing from seven through zero to one is unwrapped.

### A shadow on the Moon

Challenge (stage 4). Skill: Explain an eclipse. ID: `moon-dial-r3`.

**Leela says:** Earth must cast the shadow this time.

**Player instruction:** Set a lunar eclipse and catch the shadow.

- **Moon stop:** 0 / 1 / 2 / 3 / 4 / 5 / 6 / 7
- **Side-view pass:** Above / Centre / Below
- **Shadow receiver:** Earth / Moon / Neither

**Starting setup:** Moon stop: 0; Side-view pass: Below; Shadow receiver: Earth

**A correct setup:** Moon stop: 4; Side-view pass: Centre; Shadow receiver: Moon

**When it works:** The Moon crossed Earth’s shadow.

**Hints, one at a time:**

1. Trace the rays.
2. Choose the full phase.
3. Four, Centre, Moon.

**Another way to picture it:** The shadow cone behind Earth is outlined.

## Bonus mission

Unlocked when every skill is secure.

### The daytime pair

Bonus mission (stage 8). Skill: Explain an eclipse. ID: `moon-dial-bonus`.

**Leela says:** Can you tell the same story at new Moon?

**Player instruction:** Set an ordinary new Moon followed by a solar eclipse. Catch the second shadow.

- **Moon stop:** 0 / 1 / 2 / 3 / 4 / 5 / 6 / 7
- **Ordinary pass:** Above / Centre / Below
- **Eclipse pass:** Above / Centre / Below
- **Shadow receiver:** Earth / Moon / Neither

**Starting setup:** Moon stop: 4; Ordinary pass: Centre; Eclipse pass: Below; Shadow receiver: Moon

**A correct setup:** Moon stop: 0; Ordinary pass: Above; Eclipse pass: Centre; Shadow receiver: Earth

**When it works:** Only the aligned shadow reached Earth.

**Hints, one at a time:**

1. Begin at new Moon.
2. Clear first, centred second.
3. Try zero, Below, Centre, Earth.

**Another way to picture it:** The two Moon-shadow paths are outlined.

## Feedback for each misconception

- `moon-stop`: Follow the forward marks around the ring to the stop the task describes.
- `moon-lit-portion`: Compare the lit portion: how much of the face towards Earth lies in the sunlit half?
- `moon-earlier`: Compare the lit portion on the Earlier pin with the first picture.
- `moon-forward-marks`: Follow the forward marks and count the intervals from Earlier to Later.
- `moon-later`: Compare the lit portion on the Later pin with the second picture.
- `moon-align-stop`: Trace light from the Sun and check which side of Earth the Moon must be on.
- `moon-side-view`: Check the side view: the pass decides whether the shadow reaches its target or clears it.
- `moon-trace-shadow`: Trace the shadow to its destination, away from the Sun.
- `moon-l1-behind`: The lamp is behind the Moon from Earth’s viewpoint.
- `moon-l1-half`: Half of the whole ball is lit. How much of the face towards Earth lies in that half?
- `moon-l2-disappears`: You found a sliver that disappears. We want one that appears.
- `moon-l2-skipped`: Your arm skipped a sample.
- `moon-l3-after-full`: That half-lit view comes after full Moon. Here the bright part is growing.
- `moon-l3-boundary`: Trace the boundary through the centre of the circle.
- `moon-l4-backwards`: You travelled one interval backwards. Which other position gives a half-lit disc?
- `moon-l4-grows`: Your route goes forward, but the next disc grows.
- `moon-l5-earth-blocks`: In that order Earth can block sunlight reaching the Moon.
- `moon-l5-clear`: Look sideways. The Moon’s shadow passes clear of Earth this time.
- `moon-l6-grows`: That crescent grows after new Moon. Travel back one stop from zero.
- `moon-l6-thin-strip`: A thin strip of the bright hemisphere still faces Earth.
- `moon-l7-reversed`: That journey takes six forward steps. Which broad view comes just before full Moon?
- `moon-l7-adjacent`: Leave one sample between the two pictures.
- `moon-both-centre`: Both demonstrations would cross the shadow if both were centred.
- `moon-l8-earth-casts`: Earth casts this shadow. Follow it to the body beyond.
- `moon-r1-shrinking`: That view is shrinking.
- `moon-r2-through-zero`: Pass through zero on the way.
- `moon-r3-earth-middle`: Put Earth in the middle.
- `moon-bonus-intercept`: The Moon must intercept the light first.

## Rewards and recap

- **Dial Maker:** finish the mission.
- **Careful Observer:** solve a level after a test that did not work.
- **Planetarium Guide:** make every skill secure.
- One brass token is collected for each level.

- The Sun lights the Moon. Our viewpoint changes the bright area we see.
- Phases come from the changing view of the sunlit half, not from Earth’s shadow biting the Moon.
- An eclipse needs a shadow to reach another body, so the tilted orbit lets most full and new Moons pass clear.
