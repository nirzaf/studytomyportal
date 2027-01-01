# Orbit Station

Generated from `../../packages/game-engine/orbit-station.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Space simulation
- **Setting:** A friendly space station with a big window and a model of the Solar System.
- **Player role:** Station navigator
- **Guide:** Nova, a small floating robot who loves to look out of the window
- **Mission:** Restart the station’s model of the Earth, Sun, Moon and planets.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Welcome aboard! I’m Nova, and this is Orbit Station.
>
> Our Solar System model has stopped, and all its labels have floated away.
>
> Turn the Earth, move the Moon and put the planets back, so that explorers can find their way.

## Educational mapping

| Skill                          | Learning objective                                                                      | Mechanic                                                        | Evidence                                                              |
| ------------------------------ | --------------------------------------------------------------------------------------- | --------------------------------------------------------------- | --------------------------------------------------------------------- |
| Explain day, night and shadows | Explain how Earth’s 24-hour rotation causes day, night and changing shadows.            | Turn the Earth, or move through the day, and watch the light.   | Links the Earth’s turn to the time of day and the length of a shadow. |
| Explain the Moon’s phases      | Explain how the Moon’s movement changes how much of its sunlit side we see.             | Move the Moon around the Earth and look at it from the ground.  | Puts the Moon in the right place for the phase that is needed.        |
| Model the Solar System         | Describe the shapes, relative scales and movements of the Sun, Earth, Moon and planets. | Choose model sizes, match movements to times and place planets. | Sizes, times and planet order are right.                              |

## Scene

The Sun shines from the right. The Earth is seen from above the North Pole and turns anticlockwise, with the town as a red dot. The Moon panel shows the view from the northern half of the Earth. Distances and most sizes are not to scale.

## Levels

### Good morning, town

Tutorial (stage 2). Skill: Explain day, night and shadows. ID: `os-tutorial`.

**Nova says:** It’s midnight in the little red town. The Earth spins once every 24 hours. Let’s turn it.

**Player instruction:** Turn the Earth until it is 12 noon in the town, when the town faces the Sun.

- **Turn the Earth by:** 0 to 21 hours in steps of 3

**Starting setup:** Turn the Earth by: 0 hours

**A correct setup:** Turn the Earth by: 12 hours

**When it works:** It’s noon! The Sun didn’t move. The Earth turned the town to face it.

**Hints, one at a time:**

1. At midnight the town faces away from the Sun.
2. How many hours are there from midnight to noon?
3. A half turn takes 12 hours.

**Another way to picture it:** Stand with your back to a lamp, then turn slowly on the spot. When does your face light up?

### Three balls in a box

Guided exploration (stage 3). Skill: Model the Solar System. ID: `os-guided`.

**Nova says:** All three are shaped like balls, but their sizes are very different. Let’s build a scale model.

**Player instruction:** Choose balls that show the relative widths of the Sun, Earth and Moon.

- **The Sun:** Seed, 2.7 mm wide / Bead, 1 cm wide / Giant ball, 1.09 m wide
- **The Earth:** Seed, 2.7 mm wide / Bead, 1 cm wide / Giant ball, 1.09 m wide
- **The Moon:** Seed, 2.7 mm wide / Bead, 1 cm wide / Giant ball, 1.09 m wide

**Starting setup:** The Sun: Bead, 1 cm wide; The Earth: Giant ball, 1.09 m wide; The Moon: Giant ball, 1.09 m wide

**A correct setup:** The Sun: Giant ball, 1.09 m wide; The Earth: Bead, 1 cm wide; The Moon: Seed, 2.7 mm wide

**When it works:** A good model! A giant Sun, a bead for the Earth and a seed for the Moon.

**Hints, one at a time:**

1. The Sun is enormous. About 109 Earths would fit across it.
2. The Moon is smaller than the Earth, about a quarter as wide.
3. If the Earth is a 1 cm bead, the Sun must be more than 1 m wide!

**Another way to picture it:** The Sun looks small only because it is so far away, like a bus at the end of a long road.

### The big bright Moon

Challenge (stage 4). Skill: Explain the Moon’s phases. ID: `os-moon-1`.

**Nova says:** The explorers want a full Moon tonight. We use a 28-day model to make the phases easy to count. Real full Moons are about 29.5 days apart.

**Player instruction:** Move the Moon to the day when people on Earth see a full Moon.

- **Day of the 28-day phase model:** 1 to 28 in steps of 1

**Starting setup:** Day of the 28-day phase model: 2

**A correct setup:** Day of the 28-day phase model: 14

**When it works:** Beautiful! We can see the whole lit half from Earth.

**Hints, one at a time:**

1. The Sun always lights half of the Moon.
2. For a full Moon, the lit half must face the Earth.
3. Put the Moon on the opposite side of the Earth from the Sun, about halfway round.

**Another way to picture it:** Hold a ball at arm’s length with a lamp behind you. The side you see is lit up.

### The shortest shadow

Challenge (stage 4). Skill: Explain day, night and shadows. ID: `os-shadow-1`.

**Nova says:** There’s a flagpole in the town. Its shadow changes all day long as the Earth turns.

**Player instruction:** Set the time of day when the flagpole’s shadow is shortest.

- **Hour of the day:** 6 to 18 in steps of 1

**Starting setup:** Hour of the day: 7

**A correct setup:** Hour of the day: 12

**When it works:** The shortest shadow is at noon, when the Sun looks highest.

**Hints, one at a time:**

1. Shadows are long when the Sun looks low in the sky.
2. When does the Sun look highest?
3. The Sun looks highest in the middle of the day.

**Another way to picture it:** Shine a torch on a pencil from low down, then from high up. Watch the shadow.

### Three great gears

Challenge (stage 4). Skill: Model the Solar System. ID: `os-gears`.

**Nova says:** The three gears have lost their labels. The Moon orbits Earth in about 27.3 days. Earth moves around the Sun too, so it takes a little longer for the same Moon phase to return.

**Player instruction:** Match each movement to the time it takes.

- **The Earth spins once:** 24 hours / About 27.3 days / About 365 days
- **The Moon goes round the Earth:** 24 hours / About 27.3 days / About 365 days
- **The Earth goes round the Sun:** 24 hours / About 27.3 days / About 365 days

**Starting setup:** The Earth spins once: About 365 days; The Moon goes round the Earth: 24 hours; The Earth goes round the Sun: About 27.3 days

**A correct setup:** The Earth spins once: 24 hours; The Moon goes round the Earth: About 27.3 days; The Earth goes round the Sun: About 365 days

**When it works:** Click, click, click! A day, about a month and a year.

**Hints, one at a time:**

1. One day and night is one spin of the Earth.
2. The Moon’s phases repeat about once a month.
3. We have a birthday once every orbit of the Sun.

**Another way to picture it:** Think of what each one gives us: bedtime, a full Moon or a birthday.

### Sunset in town

Problem-solving mission (stage 5). Skill: Explain day, night and shadows. ID: `os-spin-2`.

**Nova says:** It’s midnight in the town again. The explorers would love to watch the sun set.

**Player instruction:** Turn the Earth until it is 6 pm in the town, when it moves from light into dark.

- **Turn the Earth by:** 0 to 21 hours in steps of 3

**Starting setup:** Turn the Earth by: 3 hours

**A correct setup:** Turn the Earth by: 18 hours

**When it works:** What a view! The Earth turned the town out of the sunlight.

**Hints, one at a time:**

1. At sunset, the town is on the line between day and night.
2. There are two places on that line. One is sunrise and one is sunset.
3. Count the hours from midnight to 6 pm.

**Another way to picture it:** Turn on the spot by a lamp. The light first reaches one cheek, and it leaves from the other.

### Put the planets back

Advanced mission (stage 6). Skill: Model the Solar System. ID: `os-planets`.

**Nova says:** Four planets have come loose! The inner ones are small and rocky. Then come the giants.

**Player instruction:** Put these four planets back in order from the Sun: Earth, Jupiter, Mars and Venus.

- **Second from the Sun:** Earth / Jupiter / Mars / Venus
- **Third from the Sun:** Earth / Jupiter / Mars / Venus
- **Fourth from the Sun:** Earth / Jupiter / Mars / Venus
- **Fifth from the Sun:** Earth / Jupiter / Mars / Venus

**Starting setup:** Second from the Sun: Jupiter; Third from the Sun: Venus; Fourth from the Sun: Earth; Fifth from the Sun: Mars

**A correct setup:** Second from the Sun: Venus; Third from the Sun: Earth; Fourth from the Sun: Mars; Fifth from the Sun: Jupiter

**When it works:** Perfect order: Venus, Earth, Mars, Jupiter.

**Hints, one at a time:**

1. Mercury is still in first place. Who is next to it?
2. We live on the third planet.
3. Mars is rocky and comes before giant Jupiter.

**Another way to picture it:** Start from home. Which planet is just closer to the Sun than ours? Which is just further away?

### The midnight picnic

Final challenge (stage 7). Skill: Explain the Moon’s phases. ID: `os-final`.

**Nova says:** Our last job is a moonlit picnic. It’s noon in the town now. Use our 28-day Moon model to plan the picnic.

**Player instruction:** Turn the Earth until it is midnight in the town, and move the Moon so it is full.

- **Turn the Earth by:** 0 to 21 hours in steps of 3
- **Day of the 28-day phase model:** 1 to 28 in steps of 1

**Starting setup:** Turn the Earth by: 3 hours; Day of the 28-day phase model: 1

**A correct setup:** Turn the Earth by: 12 hours; Day of the 28-day phase model: 14

**When it works:** A full Moon at midnight! The model works, and the explorers can see the way.

**Hints, one at a time:**

1. Work on one thing at a time.
2. From noon to midnight is half a turn.
3. A full Moon is on the opposite side of the Earth from the Sun.

**Another way to picture it:** At midnight the town faces away from the Sun. Where must the Moon be so the town can see it?

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### The longest shadow

Challenge (stage 4). Skill: Explain day, night and shadows. ID: `os-spin-review`.

**Nova says:** Let’s look at the flagpole again. On this summer day, the Sun rises at 5 am.

**Player instruction:** Set the time, between 6 am and 6 pm, when it is evening and the shadow is longest.

- **Hour of the day:** 6 to 18 in steps of 1

**Starting setup:** Hour of the day: 12

**A correct setup:** Hour of the day: 18

**When it works:** A very long shadow! The Sun looks low in the evening.

**Hints, one at a time:**

1. A low Sun makes a long shadow.
2. The Sun looks low near sunrise and near sunset.
3. Evening is at the end of the day, so go as late as you can.

**Another way to picture it:** Think of your shadow on the way home on a summer evening. It has very long legs.

### Half a Moon

Challenge (stage 4). Skill: Explain the Moon’s phases. ID: `os-moon-review`.

**Nova says:** Let’s use our 28-day model to find a half-lit Moon that’s still growing towards full.

**Player instruction:** Move the Moon to the day when half of the side we see is lit, on its way to a full Moon.

- **Day of the 28-day phase model:** 1 to 28 in steps of 1

**Starting setup:** Day of the 28-day phase model: 20

**A correct setup:** Day of the 28-day phase model: 7

**When it works:** Half lit and growing. That’s one quarter of the way round.

**Hints, one at a time:**

1. It is between a new Moon and a full Moon.
2. The Moon will be to one side of the Earth, not in line with the Sun.
3. A quarter of 28 days is 7 days.

**Another way to picture it:** Cut the circle into four equal parts. Go one part along from the new Moon.

### Check the gears

Challenge (stage 4). Skill: Model the Solar System. ID: `os-system-review`.

**Nova says:** I’ve oiled the gears. Can you label them once more?

**Player instruction:** Match each movement to the time it takes.

- **The Earth spins once:** 24 hours / About 27.3 days / About 365 days
- **The Moon goes round the Earth:** 24 hours / About 27.3 days / About 365 days
- **The Earth goes round the Sun:** 24 hours / About 27.3 days / About 365 days

**Starting setup:** The Earth spins once: About 27.3 days; The Moon goes round the Earth: About 365 days; The Earth goes round the Sun: 24 hours

**A correct setup:** The Earth spins once: 24 hours; The Moon goes round the Earth: About 27.3 days; The Earth goes round the Sun: About 365 days

**When it works:** All labelled! A day is 24 hours. The Moon orbits Earth in about 27.3 days and Earth orbits the Sun in about 365 days.

**Hints, one at a time:**

1. Spinning gives us day and night.
2. The Moon travels round the Earth.
3. The longest journey takes the longest time.

**Another way to picture it:** Put the three times in order, from shortest to longest. Then do the same with the journeys.

## Bonus mission

Unlocked when every skill is secure.

### The long line-up

Bonus mission (stage 8). Skill: Model the Solar System. ID: `os-bonus`.

**Nova says:** A bonus trip across the Solar System! Five planets are waiting for their places.

**Player instruction:** Place Mercury, Venus, Mars, Jupiter and Saturn. The Earth is already in place.

- **First from the Sun:** Jupiter / Mercury / Saturn / Venus / Mars
- **Second from the Sun:** Jupiter / Mercury / Saturn / Venus / Mars
- **Fourth from the Sun:** Jupiter / Mercury / Saturn / Venus / Mars
- **Fifth from the Sun:** Jupiter / Mercury / Saturn / Venus / Mars
- **Sixth from the Sun:** Jupiter / Mercury / Saturn / Venus / Mars

**Starting setup:** First from the Sun: Venus; Second from the Sun: Jupiter; Fourth from the Sun: Saturn; Fifth from the Sun: Mars; Sixth from the Sun: Mercury

**A correct setup:** First from the Sun: Mercury; Second from the Sun: Venus; Fourth from the Sun: Mars; Fifth from the Sun: Jupiter; Sixth from the Sun: Saturn

**When it works:** Amazing! You could guide a spaceship from Mercury to Saturn.

**Hints, one at a time:**

1. Two planets are closer to the Sun than we are.
2. Mercury is the closest of all.
3. After Mars come the two gas giants. The one with the famous rings is second.

**Another way to picture it:** Split them into two teams, rocky planets and giants. The rocky ones are nearer the Sun.

## Feedback for each misconception

- `still-dark`: The town is on the dark side, so it is night there. Keep turning it towards the Sun.
- `wrong-hour`: Check the time in town. Count the hours from the start to the time you need.
- `too-light`: The town is still in sunlight, so it is daytime there. Which way should it face at that time?
- `other-side`: You found the line between day and night, but this side is sunrise. The town is turning into the light here.
- `shadow`: The shadow is not right for this task. A high Sun makes a short shadow, and a low Sun makes a long one.
- `too-little-lit`: We can see too little of the lit half from there. The Moon has not lost any pieces. We just see it from a different angle.
- `too-much-lit`: We can see too much of the lit half from there. Move the Moon a little and look again.
- `shrinking`: The right amount is lit, but this Moon is shrinking, not growing. Try the other half of its journey.
- `sun-size`: The Sun needs the largest ball. It only looks small because it is so far away.
- `moon-size`: Compare the Earth and the Moon again. The Moon is about a quarter as wide as the Earth.
- `spin-time`: One spin of the Earth gives us one day and one night. How long is that?
- `orbit-time`: Two journeys are mixed up. The Earth’s trip round the Sun is much longer than the Moon’s trip round the Earth.
- `planet-order`: One planet is out of place. The rocky planets are closest to the Sun, then come the giants.
- `same-planet`: The same planet is in two places. Each planet needs its own orbit.

## Rewards and recap

- **Station Navigator:** finish the mission.
- **Re-entry Ribbon:** solve a level after a test that did not work.
- **Solar System Expert:** make every skill secure.
- One star sticker is collected for each level.

- The Earth spins once every 24 hours. That gives us day and night, and shadows that change.
- The Sun lights half of the Moon. We see different amounts of that half as the Moon goes round the Earth.
- The Sun is far larger than the Earth, and the Earth is larger than the Moon. All three are shaped like balls.
