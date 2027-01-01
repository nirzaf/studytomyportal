# The Beam Keeper

Generated from `../../packages/game-engine/beam-keeper.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Navigation and precision puzzle
- **Setting:** Starling Point lighthouse at dusk, with small boats waiting for light beyond the harbour wall.
- **Player role:** Trainee lighthouse keeper
- **Guide:** Captain Wren, a cheerful wren who has kept the lamp for thirty years
- **Mission:** Guide the boats home by measuring and drawing angles.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Ahoy! I’m Captain Wren. Fog is rolling in, and the little boats need our light.
>
> The lamp turns on a giant protractor. Turn the beam too far and the light misses the boat.
>
> Learn to line up, read and draw angles, and you’ll guide the whole fleet home.

## Educational mapping

| Skill                  | Learning objective                                                                 | Mechanic                                                  | Evidence                                                 |
| ---------------------- | ---------------------------------------------------------------------------------- | --------------------------------------------------------- | -------------------------------------------------------- |
| Line up a protractor   | I can line up a protractor and read the scale that starts at my ray.               | Fix the lighthouse protractor to the right point and ray. | Sets the centre, baseline and zero correctly together.   |
| Read the correct scale | I can line up a protractor and read the scale that starts at my ray.               | Report a boat’s angle using one of two scales.            | Chooses the zero that meets the ray and reads the angle. |
| Draw an acute angle    | I can use a protractor to draw an acute angle and check that its size makes sense. | Turn the lamp to make the angle that a boat asks for.     | Turns the beam to the angle on the first test.           |

## Scene

A dusk sky over the sea with a large semicircular protractor and two labelled scales. The harbour wall is the starting ray. The lamp beam can be dragged. When the angle is right the beam lights a boat.

## Levels

### Light the lamp

Tutorial (stage 2). Skill: Draw an acute angle. ID: `bk-tutorial`.

**Captain Wren says:** The harbour wall points right, so we start at the zero on the right. Turn the lamp up from there.

**Player instruction:** Turn the beam to make a 40° angle with the harbour wall.

- **Turn the beam:** 0 to 180° in steps of 5

**Starting setup:** Turn the beam: 10°

**A correct setup:** Turn the beam: 40°

**When it works:** A 40° beam! It is less than a right angle, so it is acute.

**Hints, one at a time:**

1. Start at the zero on the right and count up in tens.
2. You can drag the beam, use the slider or press the plus and minus buttons.
3. Stop when the scale that starts on the right says 40°.

**Another way to picture it:** Picture a door that is slightly open. A 40° opening is a little less than half of a right angle.

### The first boat

Guided exploration (stage 3). Skill: Read the correct scale. ID: `bk-guided`.

**Captain Wren says:** The Marigold is out there. Follow the beam past her mast to the two scales. Which one starts at the wall?

**Player instruction:** Choose the zero that meets the harbour wall, then set the angle to the boat.

- **Read from the:** Zero on the right / Zero on the left
- **Angle to the boat:** 0 to 180° in steps of 5

**Starting setup:** Read from the: Zero on the left; Angle to the boat: 90°

**A correct setup:** Read from the: Zero on the right; Angle to the boat: 35°

**When it works:** 35° it is! You started from the zero that meets the wall.

**Hints, one at a time:**

1. The wall points right. Which zero does it meet?
2. Follow that scale up from zero until you reach the boat.
3. The opening is less than a right angle, so the answer is below 90°.

**Another way to picture it:** Ask “Is it more or less than a square corner?” This opening is less, so 145° cannot be right.

### Fix the protractor

Challenge (stage 4). Skill: Line up a protractor. ID: `bk-lineup-1`.

**Captain Wren says:** The storm knocked the protractor loose! The harbour wall is our starting ray, and it points right.

**Player instruction:** Choose where the centre mark goes, what the baseline follows and which zero to use.

- **Put the centre mark on:** The vertex / The middle of the wall / The far end of the wall
- **Lay the baseline along:** The starting ray (the wall) / The other ray (the beam)
- **Read from the:** Zero on the right / Zero on the left

**Starting setup:** Put the centre mark on: The far end of the wall; Lay the baseline along: The other ray (the beam); Read from the: Zero on the left

**A correct setup:** Put the centre mark on: The vertex; Lay the baseline along: The starting ray (the wall); Read from the: Zero on the right

**When it works:** Perfect. Centre on the vertex, baseline along the ray, then read from the zero it meets.

**Hints, one at a time:**

1. The vertex is the point where the two rays meet.
2. The baseline lies along the starting ray.
3. The starting ray points right, so it meets the zero on the right.

**Another way to picture it:** Think of a clock. Its hands turn around the centre, and we count from where one hand starts.

### A signal for the Bluebell

Challenge (stage 4). Skill: Draw an acute angle. ID: `bk-draw-1`.

**Captain Wren says:** The Bluebell is asking for a beam at 65° from the harbour wall.

**Player instruction:** Turn the beam to make a 65° angle. The wall points right.

- **Turn the beam:** 0 to 180° in steps of 5

**Starting setup:** Turn the beam: 20°

**A correct setup:** Turn the beam: 65°

**When it works:** She can see us! 65° is halfway between 60° and 70°.

**Hints, one at a time:**

1. Begin at the zero on the right.
2. Find 60°, then go halfway to 70°.
3. 65° is smaller than a right angle, so the beam still leans to the right.

**Another way to picture it:** A right angle points straight up. Turn back a little, about a quarter of the way.

### The other side of the bay

Problem-solving mission (stage 5). Skill: Read the correct scale. ID: `bk-read-1`.

**Captain Wren says:** This wall points left. The Heron has moored on that side.

**Player instruction:** Choose the zero that meets the wall, then set the angle to the boat.

- **Read from the:** Zero on the right / Zero on the left
- **Angle to the boat:** 0 to 180° in steps of 5

**Starting setup:** Read from the: Zero on the right; Angle to the boat: 90°

**A correct setup:** Read from the: Zero on the left; Angle to the boat: 50°

**When it works:** 50°! The wall points left, so you read from the zero on the left.

**Hints, one at a time:**

1. The starting ray points left this time.
2. Count up from the zero on the left.
3. The opening is smaller than a right angle, so choose the reading below 90°.

**Another way to picture it:** Cover the scale you do not need with your hand. Follow only the one that starts at the wall.

### The spare protractor

Problem-solving mission (stage 5). Skill: Line up a protractor. ID: `bk-lineup-2`.

**Captain Wren says:** We need a second protractor for the west wall. This starting ray points left.

**Player instruction:** Choose where the centre mark goes, what the baseline follows and which zero to use.

- **Put the centre mark on:** The vertex / The middle of the wall / The far end of the wall
- **Lay the baseline along:** The starting ray (the wall) / The other ray (the beam)
- **Read from the:** Zero on the right / Zero on the left

**Starting setup:** Put the centre mark on: The middle of the wall; Lay the baseline along: The other ray (the beam); Read from the: Zero on the right

**A correct setup:** Put the centre mark on: The vertex; Lay the baseline along: The starting ray (the wall); Read from the: Zero on the left

**When it works:** The west wall is ready. Only the zero changed, because the ray points the other way.

**Hints, one at a time:**

1. The centre and baseline work just as they did before.
2. Put the centre on the vertex and the baseline along the starting ray.
3. A ray pointing left meets the zero on the left.

**Another way to picture it:** Imagine looking at the first wall in a mirror. Everything matches, but left and right swap.

### West wall signal

Advanced mission (stage 6). Skill: Draw an acute angle. ID: `bk-draw-2`.

**Captain Wren says:** The Kingfisher needs 75° from the west wall. Remember, it points left!

**Player instruction:** Turn the beam to make a 75° angle with the wall that points left.

- **Turn the beam:** 0 to 180° in steps of 5

**Starting setup:** Turn the beam: 150°

**A correct setup:** Turn the beam: 75°

**When it works:** Beautiful! You counted from the left, so the opening is 75°, not 105°.

**Hints, one at a time:**

1. Start at the zero on the left.
2. Count up to 70°, then add 5°.
3. The beam should lean slightly to the left of straight up.

**Another way to picture it:** Start with the beam lying on the wall. Open it like a fan until it is nearly straight up.

### The long beam

Final challenge (stage 7). Skill: Read the correct scale. ID: `bk-read-2`.

**Captain Wren says:** The Albatross is far away, so this beam is twice as long. Does that change the angle?

**Player instruction:** Choose the zero that meets the wall, then set the angle to the boat.

- **Read from the:** Zero on the right / Zero on the left
- **Angle to the boat:** 0 to 180° in steps of 5

**Starting setup:** Read from the: Zero on the left; Angle to the boat: 90°

**A correct setup:** Read from the: Zero on the right; Angle to the boat: 70°

**When it works:** 70°! A longer beam reaches further, but the turn is exactly the same.

**Hints, one at a time:**

1. An angle measures turn, not length.
2. The wall points right, so start from the zero on the right.
3. Read where the beam crosses the scale. It is between 60° and 80°.

**Another way to picture it:** Open a book, then imagine its pages growing longer. The opening does not change.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Practice wall

Problem-solving mission (stage 5). Skill: Line up a protractor. ID: `bk-lineup-review`.

**Captain Wren says:** Let’s check the harbour protractor once more. The wall points right.

**Player instruction:** Choose where the centre mark goes, what the baseline follows and which zero to use.

- **Put the centre mark on:** The vertex / The middle of the wall / The far end of the wall
- **Lay the baseline along:** The starting ray (the wall) / The other ray (the beam)
- **Read from the:** Zero on the right / Zero on the left

**Starting setup:** Put the centre mark on: The middle of the wall; Lay the baseline along: The other ray (the beam); Read from the: Zero on the left

**A correct setup:** Put the centre mark on: The vertex; Lay the baseline along: The starting ray (the wall); Read from the: Zero on the right

**When it works:** All three moves are right: vertex, baseline, zero.

**Hints, one at a time:**

1. Find where the wall and the beam meet.
2. The baseline follows the ray you start from.
3. Vertex, starting ray, zero on the right.

**Another way to picture it:** Say it as a rhyme: “Point on point, line on line, start at zero every time.”

### The rowing boat

Advanced mission (stage 6). Skill: Read the correct scale. ID: `bk-read-review`.

**Captain Wren says:** A tiny rowing boat is close to the west wall, which points left.

**Player instruction:** Choose the zero that meets the wall, then set the angle to the boat.

- **Read from the:** Zero on the right / Zero on the left
- **Angle to the boat:** 0 to 180° in steps of 5

**Starting setup:** Read from the: Zero on the right; Angle to the boat: 90°

**A correct setup:** Read from the: Zero on the left; Angle to the boat: 25°

**When it works:** 25°! It is a small opening, so a small number makes sense.

**Hints, one at a time:**

1. The wall points left, so use the zero on the left.
2. The opening is quite small.
3. It is between 20° and 30°.

**Another way to picture it:** Compare it with half of a right angle, 45°. This one is smaller.

### One more signal

Advanced mission (stage 6). Skill: Draw an acute angle. ID: `bk-draw-review`.

**Captain Wren says:** The Puffin needs a beam at 55° from the wall that points right.

**Player instruction:** Turn the beam to make a 55° angle.

- **Turn the beam:** 0 to 180° in steps of 5

**Starting setup:** Turn the beam: 0°

**A correct setup:** Turn the beam: 55°

**When it works:** 55° exactly. The Puffin is on her way.

**Hints, one at a time:**

1. Start at the zero on the right.
2. 55° is halfway between 50° and 60°.
3. It is 10° more than half of a right angle.

**Another way to picture it:** Half of a right angle is 45°. Turn a little further than that.

## Bonus mission

Unlocked when every skill is secure.

### The narrow channel

Bonus mission (stage 8). Skill: Draw an acute angle. ID: `bk-bonus`.

**Captain Wren says:** One last boat is in a narrow channel. She needs an acute angle, but a very wide one.

**Player instruction:** The wall points left. Make an angle that is more than 80° but still acute.

- **Turn the beam:** 0 to 180° in steps of 5

**Starting setup:** Turn the beam: 160°

**A correct setup:** Turn the beam: 85°

**When it works:** 85° is acute, because it is less than 90°. Only just!

**Hints, one at a time:**

1. An acute angle is less than 90°.
2. You need an angle between 80° and 90°.
3. The slider moves in steps of 5°. Which step fits?

**Another way to picture it:** Point the beam straight up for 90°, then turn back one step towards the wall.

## Feedback for each misconception

- `wrong-centre`: The centre mark is in the wrong place. It goes on the vertex, where the two rays meet.
- `wrong-baseline`: The baseline is following the wrong line. It should lie along the starting ray.
- `wrong-zero`: That scale starts on the other side. Use the zero that meets the starting ray.
- `other-scale`: You read the other scale. Is the opening bigger or smaller than a right angle?
- `near-miss`: So close! Check the small marks between the tens.
- `too-narrow`: The angle is too small. Turn the beam further from the wall.
- `too-wide`: The angle is too big. Turn the beam back towards the wall.
- `wrong-reading`: You chose the right zero. Now follow that scale until it meets the beam.

## Rewards and recap

- **Harbour Light:** finish the mission.
- **Steady Hand:** solve a level after a test that did not work.
- **Master Beam Keeper:** make every skill secure.
- One signal flag is collected for each level.

- An angle measures turn, not the length of its rays.
- Put the centre on the vertex and the baseline along the starting ray.
- Read from the zero that meets the starting ray. An acute angle is less than 90°.
