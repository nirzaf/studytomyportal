# Pulse Courier: The Living Loop

Generated from `../../packages/game-engine/pulse-courier.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Circulation routing and data investigation
- **Setting:** A futuristic dispatch station that models two connected circulation loops and records a fictional pulse.
- **Player role:** Circulation investigator
- **Guide:** Pipette, a small monitoring robot with a glowing heart badge
- **Mission:** Restore the circulation routes and explain a simulated change in pulse.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> I’m Pipette. Our dispatch board models blood travelling through a body. It is a diagram, not an anatomical drawing.
>
> Follow the two loops from the heart to the lungs and to working muscles. Blood does not disappear or stop after making a delivery.
>
> Then investigate recordings from an imaginary character. Compare the beat counts in equal time windows; you do not need to exercise or share health information.

## Educational mapping

| Skill                      | Learning objective                                                                                                                       | Mechanic                                                                  | Evidence                                                                                                  |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Route blood and deliveries | Explain how blood pumped by the heart travels in vessels, collects oxygen in the lungs and carries oxygen and nutrients to body tissues. | Send each dispatch to the correct destination and choose its role.        | Identifies where blood travels and what is exchanged or delivered.                                        |
| Compare pulse recordings   | Compare pulse rates using beats per minute and explain why active muscles need an increased blood supply.                                | Choose a counting window, convert counts into a rate and select a reason. | Correctly interprets the synthetic counts in either time window and explains the activity-related change. |

## Scene

A stylised circulation schematic preserves the actual double route. A separate dashed proposed route can be wrong; it never redraws the real circulation loop. Synthetic counts use equivalent 15- and 30-second windows. No personal data, exercise instructions or diagnostic claims.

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

### Return to the pump

Guided exploration (stage 3). Skill: Route blood and deliveries. ID: `pc-return`.

**Pipette says:** Blood has picked up oxygen in the lungs.

**Player instruction:** Choose where the blood goes next and what that movement does.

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

### The fair comparison

Problem-solving mission (stage 5). Skill: Compare pulse recordings. ID: `pc-same-time`.

**Pipette says:** Compare two recordings from the same imaginary character, resting and just after movement. The data are invented for this investigation, not health advice.

**Player instruction:** Choose a counting window. Read the counts, calculate the active rate in beats per minute, and explain the change.

- **Recording window:** 15 seconds / 30 seconds
- **Active pulse rate:** 60 bpm / 80 bpm / 120 bpm / 240 bpm
- **Why does it change?:** Working muscles need more oxygen and nutrients / Lungs pump blood faster / Blood does not carry nutrients

**Starting setup:** Recording window: 15 seconds; Active pulse rate: 80 bpm; Why does it change?: Lungs pump blood faster

**A correct setup:** Recording window: 15 seconds; Active pulse rate: 120 bpm; Why does it change?: Working muscles need more oxygen and nutrients

**When it works:** Both recordings use a fair counting window. The active rate is 120 beats per minute; the heart is supplying working muscles.

**Hints, one at a time:**

1. Both samples use the same length of time. Compare their beat counts.
2. For 15 seconds multiply the count by four; for 30 seconds multiply it by two.
3. The active rate is 120 beats per minute. During movement, muscles need more oxygen and nutrients.

**Another way to picture it:** Four lots of 15 seconds make one minute. Two lots of 30 seconds make one minute.

### A fresh recording

Advanced mission (stage 6). Skill: Compare pulse recordings. ID: `pc-fresh-record`.

**Pipette says:** Compare two recordings from the same imaginary character, resting and just after movement. The data are invented for this investigation, not health advice.

**Player instruction:** Choose a counting window. Read the counts, calculate the active rate in beats per minute, and explain the change.

- **Recording window:** 15 seconds / 30 seconds
- **Active pulse rate:** 56 bpm / 68 bpm / 112 bpm / 224 bpm
- **Why does it change?:** Working muscles need more oxygen and nutrients / Lungs pump blood faster / Blood does not carry nutrients

**Starting setup:** Recording window: 15 seconds; Active pulse rate: 68 bpm; Why does it change?: Lungs pump blood faster

**A correct setup:** Recording window: 15 seconds; Active pulse rate: 112 bpm; Why does it change?: Working muscles need more oxygen and nutrients

**When it works:** Both recordings use a fair counting window. The active rate is 112 beats per minute; the heart is supplying working muscles.

**Hints, one at a time:**

1. Both samples use the same length of time. Compare their beat counts.
2. For 15 seconds multiply the count by four; for 30 seconds multiply it by two.
3. The active rate is 112 beats per minute. During movement, muscles need more oxygen and nutrients.

**Another way to picture it:** Four lots of 15 seconds make one minute. Two lots of 30 seconds make one minute.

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

## Rewards and recap

- **Route Keeper:** finish the mission.
- **Signal Restorer:** solve a level after a test that did not work.
- **Circulation Explorer:** make every skill secure.
- One dispatch stamp is collected for each level.

- The heart pumps blood around the body in blood vessels.
- Blood collects oxygen in the lungs and supplies oxygen and nutrients to body tissues.
- In these recordings, active muscles need more oxygen and nutrients. The heart beats faster. Compare pulse using beats per minute.
