# Sky and Sea Rescue

Generated from `../../packages/game-engine/sky-sea-rescue.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Physics simulation
- **Setting:** A small rescue station on a cliff, with a drop tower, a harbour and a store room.
- **Player role:** Rescue engineer
- **Guide:** Pelly, a pelican in a bright rescue vest
- **Mission:** Use forces to deliver supplies safely by sky and sea.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Pelly here, from Sky and Sea Rescue! We drop supplies from the air and tow boats from the sea.
>
> Forces are at work in every mission: gravity, drag and upthrust.
>
> Learn to use them, and every parcel will arrive safe and sound.

## Educational mapping

| Skill                 | Learning objective                                                                             | Mechanic                                             | Evidence                                                      |
| --------------------- | ---------------------------------------------------------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------- |
| Tell mass from weight | Distinguish mass (kg or g) from weight (N) caused by gravity and measured with a newton-meter. | Load a newton-meter and label the readings.          | Uses kilograms for mass and newtons for weight.               |
| Control drag          | Explain air resistance, water resistance and streamlining.                                     | Design parachutes and boats, then time them.         | Makes drag larger or smaller to suit the mission.             |
| Balance forces        | Represent balanced and unbalanced forces with labelled arrows, including upthrust.             | Set the size of force arrows and predict the motion. | Equal arrows for objects at rest, unequal arrows for sinking. |

## Scene

Force arrows are drawn to scale, so their lengths can be compared. Parachutes, boats and crates move as the model says when a test is run.

## Levels

### The egg drop

Tutorial (stage 2). Skill: Control drag. ID: `sr-tutorial`.

**Pelly says:** We’re dropping a box of eggs! It must fall slowly, so it needs at least 4.5 seconds in the air.

**Player instruction:** Design a parachute that takes 4.5 seconds or longer to fall.

- **Parachute area:** 10 to 50 cm² in steps of 10
- **Parachute:** Folded / Open

**Starting setup:** Parachute area: 10 cm²; Parachute: Folded

**A correct setup:** Parachute area: 50 cm²; Parachute: Open

**When it works:** A soft landing! The wide, open parachute had lots of air resistance.

**Hints, one at a time:**

1. A folded parachute cannot catch much air.
2. A wider parachute pushes against more air.
3. Open it, and make it as large as you can.

**Another way to picture it:** Hold an open umbrella on a windy day. Now imagine it closed. Which one catches more air?

### The book on the desk

Guided exploration (stage 3). Skill: Balance forces. ID: `sr-guided`.

**Pelly says:** This logbook isn’t moving. Does that mean there are no forces? Let’s draw them.

**Player instruction:** The book’s weight is 6 N. Set the upward support force so the book stays still.

- **Support force:** 0 to 10 N in steps of 1

**Starting setup:** Support force: 0 N

**A correct setup:** Support force: 6 N

**When it works:** Balanced! 6 N down and 6 N up, so the book stays still.

**Hints, one at a time:**

1. Gravity pulls the book down all the time.
2. The desk pushes up. If it did not, the book would fall.
3. For balanced forces, both arrows are the same length.

**Another way to picture it:** Think of a tug of war with equal teams. Both sides pull hard, but the rope stays still.

### Loading the hook

Challenge (stage 4). Skill: Tell mass from weight. ID: `sr-scale-1`.

**Pelly says:** On Earth, each kilogram weighs about 10 newtons. This hook must carry a crate that weighs 50 newtons.

**Player instruction:** Choose the crate’s mass, and the unit the newton-meter shows for weight.

- **Mass of the crate:** 1 to 8 kg in steps of 1
- **Unit for weight:** kilograms (kg) / newtons (N)

**Starting setup:** Mass of the crate: 1 kg; Unit for weight: kilograms (kg)

**A correct setup:** Mass of the crate: 5 kg; Unit for weight: newtons (N)

**When it works:** Just right. The crate’s mass is 5 kg, and its weight is about 50 N.

**Hints, one at a time:**

1. Gravity pulls on every kilogram with about 10 newtons.
2. How many tens make 50?
3. Weight is a force, so its unit is the newton.

**Another way to picture it:** Mass is how much stuff there is. Weight is how hard gravity pulls on it.

### The speedy lifeboat

Challenge (stage 4). Skill: Control drag. ID: `sr-hull`.

**Pelly says:** Someone needs help, fast! Our motor has four power settings.

**Player instruction:** Design the boat so it reaches speed 4 on the dial.

- **Front of the boat:** Flat front / Rounded front / Pointed front
- **Power:** 1 to 4 in steps of 1

**Starting setup:** Front of the boat: Flat front; Power: 2

**A correct setup:** Front of the boat: Pointed front; Power: 4

**When it works:** Whoosh! The streamlined shape cut the water resistance.

**Hints, one at a time:**

1. Water pushes back against the front of the boat.
2. Which shape slips through water most easily?
3. Use a pointed front and full power.

**Another way to picture it:** Push a flat hand through bath water, then a pointed one. Which is harder to push?

### The floating raft

Challenge (stage 4). Skill: Balance forces. ID: `sr-float`.

**Pelly says:** This supply raft weighs 9 newtons. It’s floating nicely, so what is the water doing?

**Player instruction:** Set the upthrust so the raft floats without rising or sinking.

- **Upthrust:** 0 to 10 N in steps of 1

**Starting setup:** Upthrust: 3 N

**A correct setup:** Upthrust: 9 N

**When it works:** Steady as she goes! Upthrust balances the weight, so the raft floats.

**Hints, one at a time:**

1. Upthrust is the upward push of the water.
2. The raft is not moving up or down, so the forces must be balanced.
3. Match the upward arrow to the 9 N downward arrow.

**Another way to picture it:** Push a ball under the water in a bath. Can you feel the water pushing back?

### A crate on the Moon

Problem-solving mission (stage 5). Skill: Tell mass from weight. ID: `sr-moon`.

**Pelly says:** We’ve had a call from the Moon! Gravity is weaker there. What happens to our 6 kg crate?

**Player instruction:** Choose what happens to the crate’s mass and weight on the Moon, and the unit for its mass.

- **Mass on the Moon:** Less than on Earth / The same as on Earth
- **Weight on the Moon:** Less than on Earth / The same as on Earth
- **Unit for mass:** kilograms (kg) / newtons (N)

**Starting setup:** Mass on the Moon: Less than on Earth; Weight on the Moon: The same as on Earth; Unit for mass: newtons (N)

**A correct setup:** Mass on the Moon: The same as on Earth; Weight on the Moon: Less than on Earth; Unit for mass: kilograms (kg)

**When it works:** Moon mission ready! The mass is still 6 kg, but the weight is smaller.

**Hints, one at a time:**

1. Did anyone take anything out of the crate?
2. Weight is the pull of gravity, and the pull is weaker there.
3. Mass is measured in kilograms.

**Another way to picture it:** Astronauts can jump high on the Moon, but their bodies have not shrunk.

### The odd result

Advanced mission (stage 6). Skill: Control drag. ID: `sr-trials`.

**Pelly says:** I timed a parachute three times and got 2.1 seconds, 2.0 seconds and 0.6 seconds. Hmm.

**Player instruction:** Choose the reading that does not fit, and the best thing to do about it.

- **Reading that does not fit:** 2.1 seconds / 2.0 seconds / 0.6 seconds
- **What to do:** Mix it in with the others / Use only the biggest reading / Leave it out and test again

**Starting setup:** Reading that does not fit: 2.1 seconds; What to do: Mix it in with the others

**A correct setup:** Reading that does not fit: 0.6 seconds; What to do: Leave it out and test again

**When it works:** Good science! 0.6 seconds doesn’t fit, so we repeat the test.

**Hints, one at a time:**

1. Two of the readings are close together.
2. Could the parachute really fall that much faster just once?
3. Something went wrong with one drop, so check it and test again.

**Another way to picture it:** If two friends say “about two” and one says “half”, whose answer would you check?

### The sinking anchor

Final challenge (stage 7). Skill: Balance forces. ID: `sr-final`.

**Pelly says:** Last job! This anchor weighs 8 newtons, but the water can only push up with 5 newtons.

**Player instruction:** Set both force arrows, and predict what the anchor will do when we let it go.

- **Weight:** 0 to 10 N in steps of 1
- **Upthrust:** 0 to 10 N in steps of 1
- **When we let go, the anchor:** Floats / Sinks / Rises out of the water

**Starting setup:** Weight: 2 N; Upthrust: 2 N; When we let go, the anchor: Floats

**A correct setup:** Weight: 8 N; Upthrust: 5 N; When we let go, the anchor: Sinks

**When it works:** Anchored! The weight is greater than the upthrust, so it sinks. Mission complete!

**Hints, one at a time:**

1. The downward arrow shows the anchor’s weight.
2. The upward arrow shows the upthrust.
3. Which arrow is longer? The anchor moves that way.

**Another way to picture it:** It’s a tug of war with 8 on one side and 5 on the other. Which team wins?

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### One more crate

Challenge (stage 4). Skill: Tell mass from weight. ID: `sr-gravity-review`.

**Pelly says:** The next crate must weigh 30 newtons. Each kilogram weighs about 10 newtons on Earth.

**Player instruction:** Choose the crate’s mass, and the unit the newton-meter shows for weight.

- **Mass of the crate:** 1 to 8 kg in steps of 1
- **Unit for weight:** kilograms (kg) / newtons (N)

**Starting setup:** Mass of the crate: 7 kg; Unit for weight: kilograms (kg)

**A correct setup:** Mass of the crate: 3 kg; Unit for weight: newtons (N)

**When it works:** Correct. A mass of 3 kg has a weight of about 30 N on Earth.

**Hints, one at a time:**

1. How many tens make 30?
2. Is weight a force?
3. Choose 3 kg, and newtons for the weight.

**Another way to picture it:** Count up in tens, adding one kilogram each time.

### The quick delivery

Challenge (stage 4). Skill: Control drag. ID: `sr-drag-review`.

**Pelly says:** It’s windy, so this parcel mustn’t drift for long. It has to land in 2 to 2.5 seconds.

**Player instruction:** Design a parachute that falls in 2.0 to 2.5 seconds.

- **Parachute area:** 10 to 50 cm² in steps of 10
- **Parachute:** Folded / Open

**Starting setup:** Parachute area: 50 cm²; Parachute: Folded

**A correct setup:** Parachute area: 20 cm²; Parachute: Open

**When it works:** Bullseye! You used just enough air resistance.

**Hints, one at a time:**

1. A smaller parachute catches less air, so it falls faster.
2. A folded one falls much too fast.
3. Keep it open, and try 20 cm².

**Another way to picture it:** Think of a tap. You can have a little, a lot or something in between.

### The steady lamp

Challenge (stage 4). Skill: Balance forces. ID: `sr-balance-review`.

**Pelly says:** This rescue lamp weighs 4 newtons and stands on a shelf.

**Player instruction:** Set the upward support force so the lamp stays still.

- **Support force:** 0 to 10 N in steps of 1

**Starting setup:** Support force: 10 N

**A correct setup:** Support force: 4 N

**When it works:** Still and steady: 4 N down and 4 N up.

**Hints, one at a time:**

1. The shelf pushes up on the lamp.
2. Balanced forces are equal.
3. Match the 4 N weight.

**Another way to picture it:** Hold a book on your open hand. Feel your hand pushing up?

## Bonus mission

Unlocked when every skill is secure.

### The quiet approach

Bonus mission (stage 8). Skill: Control drag. ID: `sr-bonus`.

**Pelly says:** There are seals about, so we must go slowly and quietly. Use as little power as we can.

**Player instruction:** Reach speed 1 on the dial, using only power setting 1.

- **Front of the boat:** Flat front / Rounded front / Pointed front
- **Power:** 1 to 4 in steps of 1

**Starting setup:** Front of the boat: Flat front; Power: 4

**A correct setup:** Front of the boat: Pointed front; Power: 1

**When it works:** Not a splash! A streamlined boat needs less power for the same speed.

**Hints, one at a time:**

1. With low power, you need very little water resistance.
2. A flat front wastes a lot of the push.
3. Try the pointed front at power 1.

**Another way to picture it:** Fish swim all day with small flicks. Look at the shape of a fish.

## Feedback for each misconception

- `folded`: It dropped like a stone. A folded parachute pushes against very little air, so there is little air resistance.
- `too-fast`: It landed too soon. Air resistance slows a fall. How could the parachute push against more air?
- `too-slow`: It drifted for too long. Would a smaller parachute have more air resistance, or less?
- `blunt`: Water resistance held the boat back. Which front shape lets water slip past more easily?
- `low-power`: That is the best shape. Now check the power setting for this speed.
- `too-much-power`: The boat uses more power than this mission allows. Which shape needs less push?
- `no-support`: With no upward force, gravity would pull it down. Something must be pushing up to keep it still.
- `up-small`: The downward arrow is longer, so it would move down. How can you balance the arrows?
- `up-large`: The upward arrow is longer, so it would move up. How can you balance the arrows?
- `weight-unit`: Weight is a force, so it is measured in newtons (N). Kilograms measure mass.
- `mass-value`: The newton-meter shows a different weight. Each kilogram on Earth weighs about 10 N.
- `mass-changed`: The crate still holds just as much. Mass does not change when you travel.
- `weight-same`: Weight depends on gravity, and the Moon’s gravity is weaker.
- `mass-unit`: Newtons measure force. What unit do we use for mass?
- `fits-pattern`: That reading is close to another one, so it fits the pattern. Which reading is far away from the others?
- `keep-odd`: If we use a reading that went wrong, our answer will be wrong too. What could we do instead?
- `arrow-down`: Check the downward arrow. It should show the anchor’s weight.
- `arrow-up`: Check the upward arrow. It should show the most the water can push.
- `motion`: Your arrows are right. Now compare their lengths. Which way will the anchor move?

## Rewards and recap

- **Rescue Engineer:** finish the mission.
- **Second-launch Star:** solve a level after a test that did not work.
- **Forces Expert:** make every skill secure.
- One rescue ring is collected for each level.

- Mass is measured in kilograms. Weight is the pull of gravity, and it is measured in newtons.
- Wide parachutes have more air resistance. Streamlined boats have less water resistance.
- Balanced forces are equal and opposite. If the weight is greater than the upthrust, an object sinks.
