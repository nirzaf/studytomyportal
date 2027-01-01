# Skykeepers: Restore the Solar Observatory

Generated from `../../packages/game-engine/skykeepers.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Space observatory adventure and model-building
- **Setting:** A hilltop observatory whose sky broadcast has gone wrong: the models of the Sun, Earth and Moon are muddled.
- **Player role:** Skykeeper
- **Guide:** Mira, an astronomer, helped by Orbit, a small observatory robot
- **Mission:** Repair the observatory’s models of the Solar System, day and night, and shadows.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Welcome to the observatory! I’m Mira. Our sky broadcast has been telling people the wrong things.
>
> It says the Moon makes its own light, and that the planets are in a jumble.
>
> Let’s repair every model with evidence. Distances and sizes here are not to scale.

## Educational mapping

| Skill                  | Learning objective                                                                                               | Mechanic                                                                    | Evidence                                                                          |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Sun, planets and moons | Describe the Sun as a star, order the eight planets, link moons to their planets and explain why models changed. | Assign roles, restore orbit gates and attach moons to their host planets.   | Names the Sun as the light source and puts planets and moons in the right places. |
| Spin and orbit         | Explain that Earth spins once in about 24 hours, causing day and night, and orbits the Sun in about 365 days.    | Match motions to times and turn Earth under fixed sunlight.                 | Turns a home marker from day to night and names Earth’s spin as the cause.        |
| Shadows and sundials   | Explain that opaque objects make shadows, and that a lower light source makes a longer shadow.                   | Tilt a lamp over a 20 cm post, then mark a sundial’s shadows through a day. | Keeps the post fixed, changes only the angle and predicts shadow direction.       |

## Scene

All space models are schematic and not to scale. The shadow workshop uses a 20 cm post and the rule shadow = height ÷ tan(angle), rounded to one decimal place. The 79 moons of Jupiter are shown as a dated workbook count, not a current total.

## Levels

### The Silent Sun

Tutorial (stage 2). Skill: Sun, planets and moons. ID: `sk-roles`.

**Mira says:** The broadcast says the Moon makes its own light. Something is wrong. Let’s reconnect the Sun, Earth and Moon.

**Player instruction:** Choose which object is the star, where the Moon’s light comes from, and what the Moon travels around.

- **Which object is a star?:** The Sun / Earth / The Moon
- **The Moon’s light:** It reflects sunlight / It makes its own light
- **The Moon orbits:** Earth / The Sun directly / Mars

**Starting setup:** Which object is a star?: The Moon; The Moon’s light: It makes its own light; The Moon orbits: The Sun directly

**A correct setup:** Which object is a star?: The Sun; The Moon’s light: It reflects sunlight; The Moon orbits: Earth

**When it works:** Light path restored! The Sun is a star. The Moon reflects sunlight and orbits Earth.

**Hints, one at a time:**

1. Only one of these objects gives out its own light.
2. Switch the Sun off in your mind. Would the Moon still shine?
3. The Sun is the star. The Moon reflects sunlight and orbits Earth.

**Another way to picture it:** A mirror looks bright in a sunny room, but it does not make light. Which object is like the mirror?

### Eight Orbit Gates

Guided exploration (stage 3). Skill: Sun, planets and moons. ID: `sk-gates`.

**Mira says:** Two orbit gates are empty: the fourth and fifth from the Sun. Planets nearest the Sun come first.

**Player instruction:** Choose the planets for gates 4 and 5, then say which group Jupiter belongs to.

- **Gate 4:** Earth / Mars / Jupiter / Saturn / Uranus
- **Gate 5:** Earth / Mars / Jupiter / Saturn / Uranus
- **Jupiter is:** A small rocky inner planet / An outer giant planet

**Starting setup:** Gate 4: Jupiter; Gate 5: Mars; Jupiter is: A small rocky inner planet

**A correct setup:** Gate 4: Mars; Gate 5: Jupiter; Jupiter is: An outer giant planet

**When it works:** Mercury, Venus, Earth, Mars, then Jupiter, Saturn, Uranus and Neptune. You sorted the rocky inner planets from the outer giants.

**Hints, one at a time:**

1. The four inner planets are small and rocky.
2. Mercury, Venus, Earth, then the red planet.
3. Gate 4 is Mars and gate 5 is Jupiter, an outer giant.

**Another way to picture it:** Say the order out loud from Mercury. Which name comes after Earth?

### The Two Cosmic Clocks

Challenge (stage 4). Skill: Spin and orbit. ID: `sk-clocks`.

**Mira says:** Two clocks have lost their labels. One shows Earth spinning on its axis. The other shows Earth travelling around the Sun.

**Player instruction:** Give each movement the time it takes.

- **One spin of Earth:** About 24 hours / About 27 to 28 days / About 365 days
- **One orbit of Earth around the Sun:** About 24 hours / About 27 to 28 days / About 365 days
- **One orbit of the Moon around Earth:** About 24 hours / About 27 to 28 days / About 365 days

**Starting setup:** One spin of Earth: About 365 days; One orbit of Earth around the Sun: About 24 hours; One orbit of the Moon around Earth: About 24 hours

**A correct setup:** One spin of Earth: About 24 hours; One orbit of Earth around the Sun: About 365 days; One orbit of the Moon around Earth: About 27 to 28 days

**When it works:** One rotation takes about 24 hours. One orbit of the Sun takes about 365 days. The Moon orbits Earth in about 27 to 28 days.

**Hints, one at a time:**

1. One spin makes one day and one night.
2. One trip around the Sun makes a year.
3. Spin: 24 hours. Earth’s orbit: about 365 days. The Moon’s orbit: about 27 to 28 days.

**Another way to picture it:** Turn round on the spot once, then walk a big circle round a chair. Which takes longer?

### Moon Patrol

Challenge (stage 4). Skill: Sun, planets and moons. ID: `sk-moons`.

**Mira says:** Earth is not the only planet with moons. Mars has Phobos and Deimos. Jupiter has Io, Europa, Ganymede and Callisto, and many more.

**Player instruction:** Send Phobos and Ganymede to their host planets, then pick the largest of Jupiter’s four big moons.

- **Phobos orbits:** Earth / Mars / Jupiter
- **Ganymede orbits:** Earth / Mars / Jupiter
- **Largest of Jupiter’s four big moons:** Io / Europa / Ganymede / Callisto

**Starting setup:** Phobos orbits: Earth; Ganymede orbits: Earth; Largest of Jupiter’s four big moons: Io

**A correct setup:** Phobos orbits: Mars; Ganymede orbits: Jupiter; Largest of Jupiter’s four big moons: Ganymede

**When it works:** Ganymede is the largest of these four moons. It orbits Jupiter, just as the Moon orbits Earth.

**Hints, one at a time:**

1. Phobos belongs to the red planet.
2. Ganymede is one of the four big moons of the largest planet.
3. Phobos orbits Mars. Ganymede orbits Jupiter and is the largest of the four.

**Another way to picture it:** Each moon stays beside its own planet. Which planet is each one named with?

### Light Up Half the World

Challenge (stage 4). Skill: Spin and orbit. ID: `sk-daynight`.

**Mira says:** Sunlight shines from the left. The home pin is facing the Sun, so it is daytime there.

**Player instruction:** Turn Earth until the home pin has night, then choose what causes night.

- **Turn Earth:** 0 to 315° in steps of 45
- **What causes night?:** Earth spins on its axis / The Sun switches off / The Moon blocks the Sun

**Starting setup:** Turn Earth: 0°; What causes night?: The Sun switches off

**A correct setup:** Turn Earth: 180°; What causes night?: Earth spins on its axis

**When it works:** The pin is on the night side. Earth spins on its axis, so different places face the Sun at different times.

**Hints, one at a time:**

1. The Sun stays still in this model. Earth turns.
2. Half a turn moves the pin to the side facing away from the Sun.
3. Turn Earth 180°. Night happens because Earth spins.

**Another way to picture it:** Shine a torch at a ball with a sticker on it. Turn the ball slowly. When is the sticker in the dark?

### The Shadow Workshop

Problem-solving mission (stage 5). Skill: Shadows and sundials. ID: `sk-shadow`.

**Mira says:** This 20 cm post makes a shadow when the lamp shines on it. Can we change the shadow without changing the post?

**Player instruction:** Set the lamp angle so the shadow is about 35 cm long. Keep the test fair.

- **Lamp angle above the ground:** 15 to 85° in steps of 5
- **Post height:** 10 cm / 20 cm / 30 cm

**Starting setup:** Lamp angle above the ground: 60°; Post height: 30 cm

**A correct setup:** Lamp angle above the ground: 30°; Post height: 20 cm

**When it works:** At 30° the shadow is 34.6 cm. When the same lamp is lower, the post makes a longer shadow.

**Hints, one at a time:**

1. Keep the post at 20 cm. Change only the lamp.
2. A lower lamp makes a longer shadow.
3. Keep the post at 20 cm and set the lamp to 30° above the ground.

**Another way to picture it:** Think of your own shadow early in the morning and at midday. When is it longest?

### Build a Sundial

Advanced mission (stage 6). Skill: Shadows and sundials. ID: `sk-sundial`.

**Mira says:** Our paper-plate sundial is north of the tropics. On this model day the morning Sun is low in the east. It reaches its highest point in the south at solar noon.

**Player instruction:** Mark where the stick’s shadow points in the morning and at midday, and say whether the sundial works at night.

- **Morning shadow points:** West / East / North
- **Midday shadow:** Short, pointing north / Short, pointing south / Very long, pointing west
- **At midnight the sundial:** Has no sunlight, so it cannot tell the time / Still tells the time

**Starting setup:** Morning shadow points: East; Midday shadow: Short, pointing south; At midnight the sundial: Still tells the time

**A correct setup:** Morning shadow points: West; Midday shadow: Short, pointing north; At midnight the sundial: Has no sunlight, so it cannot tell the time

**When it works:** You used a shadow pattern to track the time. A real sundial must be lined up and checked carefully.

**Hints, one at a time:**

1. A shadow points away from the light.
2. At midday the Sun is high in the south, so the shadow is short.
3. Morning: west. Midday: short, pointing north. Night: no shadow, so it cannot tell the time.

**Another way to picture it:** Stand with a torch in front of you. Which way does your shadow fall?

### Restore the Sky Broadcast

Final challenge (stage 7). Skill: Sun, planets and moons. ID: `sk-final`.

**Mira says:** One final transmission. The display has the Sun going around the Moon, a home pin in sunlight labelled night, and a headline saying Jupiter always has 79 moons.

**Player instruction:** Fix what the Moon orbits, turn the home pin to night, and decide what the number 79 is.

- **The Moon orbits:** Earth / The Sun directly
- **Turn Earth:** 0 to 315° in steps of 45
- **The number 79 is:** An old count printed in a book / Jupiter’s moons for ever

**Starting setup:** The Moon orbits: The Sun directly; Turn Earth: 0°; The number 79 is: Jupiter’s moons for ever

**A correct setup:** The Moon orbits: Earth; Turn Earth: 180°; The number 79 is: An old count printed in a book

**When it works:** Broadcast restored! The Moon orbits Earth, Earth’s spin gives day and night, and moon counts change as scientists discover more.

**Hints, one at a time:**

1. The Moon travels around Earth as Earth travels around the Sun.
2. Night comes when the home pin faces away from the Sun.
3. The Moon orbits Earth. Turn Earth 180°. The 79 is an old count from a book; scientists keep finding more moons.

**Another way to picture it:** Fix one thing at a time, starting with what travels around what.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### The Outer Gates

Challenge (stage 4). Skill: Sun, planets and moons. ID: `sk-solar-system-review`.

**Mira says:** Now two of the outer gates are empty: the sixth and the seventh.

**Player instruction:** Choose the planets for gates 6 and 7, then say which group Saturn belongs to.

- **Gate 6:** Earth / Mars / Jupiter / Saturn / Uranus
- **Gate 7:** Earth / Mars / Jupiter / Saturn / Uranus
- **Saturn is:** A small rocky inner planet / An outer giant planet

**Starting setup:** Gate 6: Uranus; Gate 7: Saturn; Saturn is: A small rocky inner planet

**A correct setup:** Gate 6: Saturn; Gate 7: Uranus; Saturn is: An outer giant planet

**When it works:** Saturn and Uranus are back. The outer planets are much bigger than the inner ones.

**Hints, one at a time:**

1. Jupiter is fifth. The ringed giant comes next.
2. Uranus and Neptune are the last two.
3. Gate 6 is Saturn and gate 7 is Uranus. Saturn is an outer giant.

**Another way to picture it:** Count outwards: Mercury 1, Venus 2, Earth 3, Mars 4, Jupiter 5…

### Sunrise for the Pin

Challenge (stage 4). Skill: Spin and orbit. ID: `sk-motion-review`.

**Mira says:** This time the home pin starts on the night side, facing away from the Sun.

**Player instruction:** Turn Earth until the home pin has daytime again, and choose what causes it.

- **Turn Earth:** 0 to 315° in steps of 45
- **What causes night?:** Earth spins on its axis / The Sun switches off / The Moon blocks the Sun

**Starting setup:** Turn Earth: 0°; What causes night?: The Moon blocks the Sun

**A correct setup:** Turn Earth: 180°; What causes night?: Earth spins on its axis

**When it works:** The pin is back in daylight. In this model one spin brings a day and a night.

**Hints, one at a time:**

1. Keep turning Earth in the same direction.
2. A whole turn brings the pin back to where it started.
3. Turn Earth another 180°, so the pin faces the Sun again. Day comes because Earth spins.

**Another way to picture it:** Count the half turns: night, then day, then night again.

### Midday Shadow

Challenge (stage 4). Skill: Shadows and sundials. ID: `sk-shadows-review`.

**Mira says:** Now we need a short midday shadow: only about 11.5 cm long, from the same 20 cm post.

**Player instruction:** Set the lamp angle so the shadow is about 11.5 cm long, keeping the test fair.

- **Lamp angle above the ground:** 15 to 85° in steps of 5
- **Post height:** 10 cm / 20 cm / 30 cm

**Starting setup:** Lamp angle above the ground: 30°; Post height: 10 cm

**A correct setup:** Lamp angle above the ground: 60°; Post height: 20 cm

**When it works:** At 60° the shadow is 11.5 cm. A higher light source makes a shorter shadow.

**Hints, one at a time:**

1. A shorter shadow needs a higher lamp.
2. Keep the post at 20 cm.
3. Raise the lamp to 60° above the ground.

**Another way to picture it:** Is the midday Sun high or low in the sky?

## Bonus mission

Unlocked when every skill is secure.

### The Astronomers’ Archive

Bonus mission (stage 8). Skill: Sun, planets and moons. ID: `sk-bonus`.

**Mira says:** Long ago, Ptolemy described a model with Earth at the centre. Later, Galileo used an improved telescope and saw four small moons moving around Jupiter.

**Player instruction:** Choose the centre of each model, and the observation that showed not everything orbits Earth.

- **Centre of Ptolemy’s model:** The Sun / Earth / The Moon
- **Centre of the modern model:** The Sun / Earth / The Moon
- **Galileo’s evidence:** Moons moving around Jupiter / Earth is round / The Sun is hot

**Starting setup:** Centre of Ptolemy’s model: The Sun; Centre of the modern model: Earth; Galileo’s evidence: Earth is round

**A correct setup:** Centre of Ptolemy’s model: Earth; Centre of the modern model: The Sun; Galileo’s evidence: Moons moving around Jupiter

**When it works:** Models change when better observations show where objects travel. Not everything orbits Earth.

**Hints, one at a time:**

1. The older model put our own planet in the middle.
2. Galileo’s moons stayed beside Jupiter, night after night.
3. Old model: Earth. Modern model: the Sun. Evidence: moons orbiting Jupiter.

**Another way to picture it:** If four moons circle Jupiter, can it be true that everything circles Earth?

## Feedback for each misconception

- `earth-star`: Earth is lit from outside. It does not make the sunlight. Which object gives out its own light?
- `moon-star`: A star makes its own light. Switch the Sun off in your mind: the Moon would go dark.
- `moon-glows`: The Moon does not make its own light. It looks bright because it reflects sunlight.
- `moon-orbits-sun`: The Moon travels around Earth, while Earth travels around the Sun.
- `order`: Check the gates from the Sun outwards: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune.
- `inner-outer`: The four inner planets are small and rocky. The four outer planets are giants made mostly of gas and ice.
- `spin-orbit`: One spin on Earth’s own axis takes about a day. The long trip around the Sun takes about a year.
- `moon-month`: The Moon takes about 27 to 28 days to orbit Earth: about a month, not a day or a year.
- `all-orbit-earth`: Not every moon orbits Earth. Watch which planet each moon stays beside.
- `wrong-host`: That moon belongs to a different planet. Phobos goes with Mars and Ganymede with Jupiter.
- `largest-moon`: Compare the four big moons of Jupiter. Ganymede is the largest of them.
- `static-moons`: The 79 was printed at one time. Scientists keep discovering more small moons, so counts can change.
- `still-day`: The home pin is not on the night side yet: it still gets sunlight, or is right on the edge at sunset. Keep turning Earth until it faces away from the Sun.
- `still-night`: The home pin is not in full daylight yet. Keep turning Earth until it faces the Sun.
- `sun-off`: The Sun is still shining at night. Your place is just facing away from it.
- `moon-blocks`: No eclipse is needed for night. Earth spins, and the home pin turns away from the Sun.
- `shadow-height`: That shadow is too short. Keep the post the same and make the lamp lower: a lower light makes a longer shadow.
- `shadow-too-long`: That shadow is too long. Raise the lamp: a higher light makes a shorter shadow.
- `unfair-test`: That changes two things. Keep the post at 20 cm for a fair comparison.
- `shadow-towards-sun`: A shadow forms on the side away from the light. In the morning the Sun is in the east.
- `midday-shadow`: At midday the Sun is high in the southern sky here, so the shadow is short and points north.
- `sundial-night`: Without sunlight the stick casts no solar shadow. The sundial cannot tell the time at night.
- `geocentric`: The older model put Earth at the centre. The modern model of the Solar System has the Sun at the centre.
- `weak-evidence`: That is true, but it does not show what orbits what. Which observation showed moons travelling around another planet?

## Rewards and recap

- **Skykeeper:** finish the mission.
- **Steady Stargazer:** solve a level after a test that did not work.
- **Independent Investigator:** make every skill secure.
- One star chart is collected for each level.

- The Sun is a star. Earth is a planet, and the Moon reflects sunlight as it orbits Earth.
- Eight planets orbit the Sun: four small rocky inner planets and four outer giants.
- Earth spins once in about 24 hours, giving day and night, and orbits the Sun in about 365 days.
- A lower light source makes a longer shadow, and a sundial uses the changing shadow to tell the time.
