# Pulse Courier: The Living Loop

Generated from `../../packages/game-engine/pulse-courier.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Circulation routing, breath lab and data investigation
- **Setting:** A futuristic dispatch station that models two connected circulation loops, a breath lab with a body map, and a fictional pulse recorder.
- **Player role:** Circulation investigator
- **Guide:** Pipette, a small monitoring robot with a glowing heart badge
- **Mission:** Restore the circulation routes, sort breathing from respiration, and explain a simulated change in pulse.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> I’m Pipette. Our dispatch board models blood travelling through a body. It is a diagram, not an anatomical drawing.
>
> Follow the two loops from the heart to the lungs and to working muscles. Blood does not disappear or stop after making a delivery.
>
> In the breath lab, look inside a sample of air and find where breathing and respiration happen. They are two different things.
>
> Then investigate recordings from an imaginary character. Compare the beat counts in equal time windows; you do not need to exercise or share health information.

## Educational mapping

| Skill                      | Learning objective                                                                                                                                                                     | Mechanic                                                                                                          | Evidence                                                                                                                        |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Route blood and deliveries | Explain how blood pumped by the heart travels in vessels, collects oxygen in the lungs and carries oxygen and nutrients to body tissues.                                               | Send each dispatch to the correct destination and choose its role.                                                | Identifies where blood travels and what is exchanged or delivered.                                                              |
| Breathing and respiration  | Locate the lungs in the chest, describe air as a mixture of gases that includes oxygen, and tell breathing (air moving in and out of the lungs) from respiration (cells using oxygen). | Set the oxygen particles in a 100-particle air sample, and place breathing and respiration markers on a body map. | Sets the oxygen share of air, names nitrogen as its main gas, and places each process where it happens with what happens there. |
| Compare pulse recordings   | Compare pulse rates using beats per minute and explain why active muscles need an increased blood supply.                                                                              | Choose a counting window, convert counts into a rate and select a reason.                                         | Correctly interprets the synthetic counts in either time window and explains the activity-related change.                       |

## Scene

A stylised circulation schematic preserves the actual double route. A separate dashed proposed route can be wrong; it never redraws the real circulation loop. The breath scope shows 100 particles in rounded, approximate proportions for dry air; the real mixture appears only after a test. The body map is a simplified diagram, not an anatomical drawing. Synthetic counts use equivalent 15- and 30-second windows. No personal data, exercise instructions or diagnostic claims.

## Levels

### The first dispatch

Tutorial (stage 2). Skill: Route blood and deliveries. ID: `pc-lungs`.

**Pipette says:** The pump has sent a dispatch carrying blood with less oxygen.

**Player instruction:** Choose its next destination and job.

- **Next destination:** Lungs / Body muscles / Heart
- **Dispatch job:** Pick up oxygen / Deliver oxygen and nutrients / Carry blood back to the pump

**Starting setup:** Next destination: Heart; Dispatch job: Deliver oxygen and nutrients

**A correct setup:** Next destination: Lungs; Dispatch job: Pick up oxygen

**When it works:** Route complete. Blood receives oxygen in the lungs.

**Hints, one at a time:**

1. Find the start marker. Blood follows a circuit through the heart, lungs and the rest of the body.
2. Blood goes to the lungs to collect oxygen.
3. Select Lungs, then pick up oxygen.

**Another way to picture it:** Imagine a delivery route with the heart as the pump. Each trip has a destination and a job.

### The breath scope

Guided exploration (stage 3). Skill: Breathing and respiration. ID: `pc-air`.

**Pipette says:** The breath scope holds a sample of the air we breathe in, drawn as 100 particles.

**Player instruction:** Set how many of the 100 particles are oxygen, and name the most common gas in air.

- **Oxygen particles:** 0 of 100 / 16 of 100 / 21 of 100 / 100 of 100
- **Most common gas:** Nitrogen / Oxygen / Carbon dioxide

**Starting setup:** Oxygen particles: 100 of 100; Most common gas: Oxygen

**A correct setup:** Oxygen particles: 21 of 100; Most common gas: Nitrogen

**When it works:** Air is a mixture: about 78 of every 100 particles are nitrogen and about 21 are oxygen.

**Hints, one at a time:**

1. Air is a mixture of gases. Oxygen is one of them, but not the largest part.
2. About a fifth of the air we breathe in is oxygen. Most of it is nitrogen.
3. Choose 21 of 100 for oxygen, and nitrogen as the most common gas.

**Another way to picture it:** Picture 100 marbles in a jar: most are one colour, nitrogen, and about one in five is another, oxygen.

### The breathing marker

Challenge (stage 4). Skill: Breathing and respiration. ID: `pc-breathing`.

**Pipette says:** The body map needs a marker for breathing.

**Player instruction:** Place the breathing marker and choose what happens there.

- **Place the marker:** Chest / Abdomen / Leg muscle
- **What happens there:** Air moves in and out / Cells use oxygen to release energy / Blood is pumped onwards

**Starting setup:** Place the marker: Abdomen; What happens there: Blood is pumped onwards

**A correct setup:** Place the marker: Chest; What happens there: Air moves in and out

**When it works:** Breathing moves air in and out of the lungs, which are in the chest.

**Hints, one at a time:**

1. Breathing moves air in and out of the lungs. Respiration is what cells do with oxygen.
2. The lungs sit in the chest, inside the rib cage.
3. Place the marker on the chest and choose air moving in and out.

**Another way to picture it:** Breathing is the air moving in and out. Respiration is the cells using the oxygen that blood brings.

### A busy muscle

Challenge (stage 4). Skill: Route blood and deliveries. ID: `pc-muscles`.

**Pipette says:** Oxygen-rich blood leaves the heart on the body loop.

**Player instruction:** Choose the destination and what blood delivers there.

- **Next destination:** Lungs / Body muscles / Heart
- **Dispatch job:** Pick up oxygen / Deliver oxygen and nutrients / Carry blood back to the pump

**Starting setup:** Next destination: Heart; Dispatch job: Pick up oxygen

**A correct setup:** Next destination: Body muscles; Dispatch job: Deliver oxygen and nutrients

**When it works:** Route complete. Blood carries oxygen and nutrients to muscles.

**Hints, one at a time:**

1. Find the start marker. Blood follows a circuit through the heart, lungs and the rest of the body.
2. From the pump, oxygen-rich blood travels to working organs.
3. Select Body muscles, then deliver oxygen and nutrients.

**Another way to picture it:** Imagine a delivery route with the heart as the pump. Each trip has a destination and a job.

### Two recordings

Challenge (stage 4). Skill: Compare pulse recordings. ID: `pc-first-record`.

**Pipette says:** Compare two recordings from the same imaginary character, resting and just after movement. The data are invented for this investigation, not health advice.

**Player instruction:** Choose a counting window. Read the counts, calculate the active rate in beats per minute, and explain the change.

- **Recording window:** 15 seconds / 30 seconds
- **Active pulse rate:** 54 bpm / 72 bpm / 108 bpm / 216 bpm
- **Why does it change?:** Working muscles need more oxygen and nutrients / Lungs pump blood faster / Blood does not carry nutrients

**Starting setup:** Recording window: 15 seconds; Active pulse rate: 72 bpm; Why does it change?: Lungs pump blood faster

**A correct setup:** Recording window: 15 seconds; Active pulse rate: 108 bpm; Why does it change?: Working muscles need more oxygen and nutrients

**When it works:** Both recordings use a fair counting window. The active rate is 108 beats per minute; the heart is supplying working muscles.

**Hints, one at a time:**

1. Both samples use the same length of time. Compare their beat counts.
2. For 15 seconds multiply the count by four; for 30 seconds multiply it by two.
3. The active rate is 108 beats per minute. During movement, muscles need more oxygen and nutrients.

**Another way to picture it:** Four lots of 15 seconds make one minute. Two lots of 30 seconds make one minute.

### The return lane

Problem-solving mission (stage 5). Skill: Route blood and deliveries. ID: `pc-used`.

**Pipette says:** Muscles have used some of the delivered oxygen. Blood remains in vessels.

**Player instruction:** Choose where the returning blood goes next and what it is doing.

- **Next destination:** Lungs / Body muscles / Heart
- **Dispatch job:** Pick up oxygen / Deliver oxygen and nutrients / Carry blood back to the pump

**Starting setup:** Next destination: Lungs; Dispatch job: Pick up oxygen

**A correct setup:** Next destination: Heart; Dispatch job: Carry blood back to the pump

**When it works:** Route complete. Blood returns to the heart, ready for the next part of its journey.

**Hints, one at a time:**

1. Find the start marker. Blood follows a circuit through the heart, lungs and the rest of the body.
2. After visiting the lungs or body, blood returns to the heart.
3. Select Heart, then carry blood back to the pump.

**Another way to picture it:** Imagine a delivery route with the heart as the pump. Each trip has a destination and a job.

### The respiration marker

Advanced mission (stage 6). Skill: Breathing and respiration. ID: `pc-respire`.

**Pipette says:** The courier is running, and the leg muscles need extra energy. Respiration is not another word for breathing.

**Player instruction:** Place the respiration marker where the extra oxygen for running is used, and choose what happens there.

- **Place the marker:** Chest / Abdomen / Leg muscle
- **What happens there:** Air moves in and out / Cells use oxygen to release energy / Blood is pumped onwards

**Starting setup:** Place the marker: Chest; What happens there: Air moves in and out

**A correct setup:** Place the marker: Leg muscle; What happens there: Cells use oxygen to release energy

**When it works:** Respiration happens in cells, here in a muscle: they use oxygen to release energy from food.

**Hints, one at a time:**

1. Breathing moves air in and out of the lungs. Respiration is what cells do with oxygen.
2. Cells in every organ respire. A working leg muscle is a busy example.
3. Place the marker on the leg muscle and choose cells using oxygen to release energy.

**Another way to picture it:** Breathing is the air moving in and out. Respiration is the cells using the oxygen that blood brings.

### The dispatch report

Final challenge (stage 7). Skill: Compare pulse recordings. ID: `pc-final`.

**Pipette says:** Compare two recordings from the same imaginary character, resting and just after movement. The data are invented for this investigation, not health advice.

**Player instruction:** Choose a counting window. Read the counts, calculate the active rate in beats per minute, and explain the change.

- **Recording window:** 15 seconds / 30 seconds
- **Active pulse rate:** 62 bpm / 76 bpm / 124 bpm / 248 bpm
- **Why does it change?:** Working muscles need more oxygen and nutrients / Lungs pump blood faster / Blood does not carry nutrients

**Starting setup:** Recording window: 15 seconds; Active pulse rate: 76 bpm; Why does it change?: Lungs pump blood faster

**A correct setup:** Recording window: 15 seconds; Active pulse rate: 124 bpm; Why does it change?: Working muscles need more oxygen and nutrients

**When it works:** Both recordings use a fair counting window. The active rate is 124 beats per minute; the heart is supplying working muscles.

**Hints, one at a time:**

1. Both samples use the same length of time. Compare their beat counts.
2. For 15 seconds multiply the count by four; for 30 seconds multiply it by two.
3. The active rate is 124 beats per minute. During movement, muscles need more oxygen and nutrients.

**Another way to picture it:** Four lots of 15 seconds make one minute. Two lots of 30 seconds make one minute.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Find the exchange station

Challenge (stage 4). Skill: Route blood and deliveries. ID: `pc-route-review`.

**Pipette says:** Follow the blood that needs more oxygen.

**Player instruction:** Choose the next destination and job.

- **Next destination:** Lungs / Body muscles / Heart
- **Dispatch job:** Pick up oxygen / Deliver oxygen and nutrients / Carry blood back to the pump

**Starting setup:** Next destination: Heart; Dispatch job: Deliver oxygen and nutrients

**A correct setup:** Next destination: Lungs; Dispatch job: Pick up oxygen

**When it works:** Route complete. Blood receives oxygen in the lungs.

**Hints, one at a time:**

1. Find the start marker. Blood follows a circuit through the heart, lungs and the rest of the body.
2. Blood goes to the lungs to collect oxygen.
3. Select Lungs, then pick up oxygen.

**Another way to picture it:** Imagine a delivery route with the heart as the pump. Each trip has a destination and a job.

### One whole minute

Challenge (stage 4). Skill: Compare pulse recordings. ID: `pc-rate-review`.

**Pipette says:** Compare two recordings from the same imaginary character, resting and just after movement. The data are invented for this investigation, not health advice.

**Player instruction:** Choose a counting window. Read the counts, calculate the active rate in beats per minute, and explain the change.

- **Recording window:** 15 seconds / 30 seconds
- **Active pulse rate:** 48 bpm / 64 bpm / 96 bpm / 192 bpm
- **Why does it change?:** Working muscles need more oxygen and nutrients / Lungs pump blood faster / Blood does not carry nutrients

**Starting setup:** Recording window: 15 seconds; Active pulse rate: 64 bpm; Why does it change?: Lungs pump blood faster

**A correct setup:** Recording window: 15 seconds; Active pulse rate: 96 bpm; Why does it change?: Working muscles need more oxygen and nutrients

**When it works:** Both recordings use a fair counting window. The active rate is 96 beats per minute; the heart is supplying working muscles.

**Hints, one at a time:**

1. Both samples use the same length of time. Compare their beat counts.
2. For 15 seconds multiply the count by four; for 30 seconds multiply it by two.
3. The active rate is 96 beats per minute. During movement, muscles need more oxygen and nutrients.

**Another way to picture it:** Four lots of 15 seconds make one minute. Two lots of 30 seconds make one minute.

### A breath out

Challenge (stage 4). Skill: Breathing and respiration. ID: `pc-breath-review`.

**Pipette says:** The breath scope now holds a sample of air breathed out, drawn as 100 particles.

**Player instruction:** Set how many of the 100 particles are oxygen in air breathed out, and name its most common gas.

- **Oxygen particles:** 0 of 100 / 16 of 100 / 21 of 100 / 100 of 100
- **Most common gas:** Nitrogen / Oxygen / Carbon dioxide

**Starting setup:** Oxygen particles: 100 of 100; Most common gas: Oxygen

**A correct setup:** Oxygen particles: 16 of 100; Most common gas: Nitrogen

**When it works:** Air breathed out still holds oxygen, about 16 of every 100 particles, with more carbon dioxide than before.

**Hints, one at a time:**

1. Air is a mixture of gases. Oxygen is one of them, but not the largest part.
2. The body takes some oxygen from the air, not all of it. Air breathed out is still mostly nitrogen.
3. Choose 16 of 100 for oxygen, and nitrogen as the most common gas.

**Another way to picture it:** Picture 100 marbles in a jar: most are one colour, nitrogen, and about one in five is another, oxygen.

## Bonus mission

Unlocked when every skill is secure.

### Another character

Bonus mission (stage 8). Skill: Compare pulse recordings. ID: `pc-bonus`.

**Pipette says:** Compare two recordings from the same imaginary character, resting and just after movement. The data are invented for this investigation, not health advice.

**Player instruction:** Choose a counting window. Read the counts, calculate the active rate in beats per minute, and explain the change.

- **Recording window:** 15 seconds / 30 seconds
- **Active pulse rate:** 66 bpm / 84 bpm / 132 bpm / 264 bpm
- **Why does it change?:** Working muscles need more oxygen and nutrients / Lungs pump blood faster / Blood does not carry nutrients

**Starting setup:** Recording window: 15 seconds; Active pulse rate: 84 bpm; Why does it change?: Lungs pump blood faster

**A correct setup:** Recording window: 15 seconds; Active pulse rate: 132 bpm; Why does it change?: Working muscles need more oxygen and nutrients

**When it works:** Both recordings use a fair counting window. The active rate is 132 beats per minute; the heart is supplying working muscles.

**Hints, one at a time:**

1. Both samples use the same length of time. Compare their beat counts.
2. For 15 seconds multiply the count by four; for 30 seconds multiply it by two.
3. The active rate is 132 beats per minute. During movement, muscles need more oxygen and nutrients.

**Another way to picture it:** Four lots of 15 seconds make one minute. Two lots of 30 seconds make one minute.

## Compare endings

**Compare recording windows** · Calculate the same rate using the other counting window.

Why can two different window lengths give the same number of beats per minute?

## Design your own

This experiment and the ending comparison keep the original result and award no XP.

### Compare the recording windows

Unscored design challenge. Skill: Compare pulse recordings. ID: `pc-design`.

**Pipette says:** Compare two recordings from the same imaginary character, resting and just after movement. The data are invented for this investigation, not health advice.

**Player instruction:** Choose a counting window. Read the counts, calculate the active rate in beats per minute, and explain the change.

- **Recording window:** 15 seconds / 30 seconds
- **Active pulse rate:** 58 bpm / 88 bpm / 116 bpm / 232 bpm
- **Why does it change?:** Working muscles need more oxygen and nutrients / Lungs pump blood faster / Blood does not carry nutrients

**Starting setup:** Recording window: 15 seconds; Active pulse rate: 88 bpm; Why does it change?: Lungs pump blood faster

**A correct setup:** Recording window: 15 seconds; Active pulse rate: 116 bpm; Why does it change?: Working muscles need more oxygen and nutrients

**When it works:** Both recordings use a fair counting window. The active rate is 116 beats per minute; the heart is supplying working muscles.

**Hints, one at a time:**

1. Both samples use the same length of time. Compare their beat counts.
2. For 15 seconds multiply the count by four; for 30 seconds multiply it by two.
3. The active rate is 116 beats per minute. During movement, muscles need more oxygen and nutrients.

**Another way to picture it:** Four lots of 15 seconds make one minute. Two lots of 30 seconds make one minute.

## Feedback for each misconception

- `destination`: That proposed route does not match this stage of the loop. Trace the connected blood vessels back through the heart.
- `cargo`: The destination fits, but the job does not. Check where oxygen enters blood, where nutrients and oxygen are delivered, and where blood returns.
- `rate`: Compare the count with the length of the recording window. Convert to a full minute.
- `reason`: The rate changes because active muscles need a greater supply of oxygen and nutrients. The heart pumps blood; the lungs do not pump blood.
- `pure`: Air is not pure oxygen. It is a mixture of gases, and most of it is nitrogen.
- `mixture`: Carbon dioxide is only a small part of air. The most common gas in air is nitrogen.
- `exhaled`: The body takes some of the oxygen from each breath, not all of it. Air breathed out still contains oxygen.
- `amount`: Check the oxygen count. In air breathed in, about one particle in five is oxygen; breathed out, a little less.
- `place`: Breathing happens in the lungs, in the chest. Respiration happens in cells all over the body, and the extra oxygen for running is used by the working leg muscle.
- `process`: The place fits, but what happens there does not. Breathing moves air in and out; respiration is cells using oxygen to release energy.

## Rewards and recap

- **Route Keeper:** finish the mission.
- **Signal Restorer:** solve a level after a test that did not work.
- **Circulation Explorer:** make every skill secure.
- One dispatch stamp is collected for each level.

- The heart pumps blood around the body in blood vessels.
- The lungs, in the chest, are for breathing. Air is a mixture of gases; most is nitrogen, and about a fifth is oxygen.
- Breathing moves air in and out of the lungs. Respiration is different: cells use oxygen to release energy.
- Blood collects oxygen in the lungs and supplies oxygen and nutrients to body tissues.
- In these recordings, active muscles need more oxygen and nutrients. The heart beats faster. Compare pulse using beats per minute.
