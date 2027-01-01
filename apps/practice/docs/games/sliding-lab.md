# The Sliding Lab

Generated from `../../packages/game-engine/sliding-lab.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Science investigation
- **Setting:** A tidy puffin-sized laboratory with a low ramp, a long table and rolls of different surfaces.
- **Player role:** Lab investigator
- **Guide:** Professor Puffin, a puffin in round goggles who loves a fair test
- **Mission:** Solve the case of the stopping block with fair tests and evidence.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Good day! I’m Professor Puffin. My wooden block keeps stopping in different places, and I don’t know why.
>
> Something is slowing it down. We can’t see it, but we can test it.
>
> Find out which way friction acts, plan fair tests and tell me what the results show.

## Educational mapping

| Skill                        | Learning objective                                                   | Mechanic                                                      | Evidence                                                    |
| ---------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------- | ----------------------------------------------------------- |
| Show which way friction acts | Show which way friction acts on a sliding object.                    | Place a force arrow on a sliding block.                       | Chooses the direction and the touching surfaces together.   |
| Plan a fair test             | Plan a fair test of two surfaces and describe what the results show. | Set up a second trial, changing only the surface.             | Changes the surface and matches everything else.            |
| Read and explain results     | Plan a fair test of two surfaces and describe what the results show. | Measure where the block stops and write a careful conclusion. | Measures to the front of the block and does not over-claim. |

## Scene

A side view of a ramp and table with a ruler along the edge. Trial 1 stays on screen above trial 2. On a test the block slides and stops, with its distance worked out from the surface and the ramp height.

## Levels

### The invisible brake

Tutorial (stage 2). Skill: Show which way friction acts. ID: `sl-tutorial`.

**Professor Puffin says:** I slid my block to the right and let go. It slowed down, even though nobody touched it!

**Player instruction:** The block is sliding right. Choose which way friction acts and where it acts.

- **Friction on the block acts:** To the left / To the right / Upwards
- **Friction acts:** On top of the block / Where the block touches the table / In the air in front

**Starting setup:** Friction on the block acts: To the right; Friction acts: On top of the block

**A correct setup:** Friction on the block acts: To the left; Friction acts: Where the block touches the table

**When it works:** Yes! Friction acts to the left, against the slide, where the block touches the table.

**Hints, one at a time:**

1. Friction slows the block down.
2. It acts against the way the block is sliding.
3. The block slides right, so friction on it acts to the left, where the surfaces touch.

**Another way to picture it:** Slide your hand across your desk. Feel it drag? That drag is against the way your hand moves.

### The second trial

Guided exploration (stage 3). Skill: Plan a fair test. ID: `sl-guided`.

**Professor Puffin says:** Trial 1 used card. For trial 2, I want to find out what happens on a different surface.

**Player instruction:** Set up trial 2 so only the surface is different from trial 1.

- **Surface:** Card / Cork / Felt
- **Ramp height:** 6 to 16 cm in steps of 1
- **Release:** Let go, no push / Give it a push

**Starting setup:** Surface: Card; Ramp height: 15 cm; Release: Give it a push

**A correct setup:** Surface: Felt; Ramp height: 10 cm; Release: Let go, no push

**When it works:** That’s a fair test. If the distance changes, the surface made the difference.

**Hints, one at a time:**

1. Look at each part of trial 1, one at a time.
2. The ramp height must match: 10 cm.
3. Choose felt or cork, a 10 cm ramp and no push.

**Another way to picture it:** Think of a running race. Everyone starts at the same line, or you can’t tell who is fastest.

### Back the other way

Challenge (stage 4). Skill: Show which way friction acts. ID: `sl-direction-1`.

**Professor Puffin says:** Now the block is sliding to the left. Does friction still point the same way?

**Player instruction:** The block is sliding left. Choose which way friction acts and where it acts.

- **Friction on the block acts:** To the left / To the right / Upwards
- **Friction acts:** On top of the block / Where the block touches the table / In the air in front

**Starting setup:** Friction on the block acts: To the left; Friction acts: On top of the block

**A correct setup:** Friction on the block acts: To the right; Friction acts: Where the block touches the table

**When it works:** It switched! The block slides left, so friction on it acts to the right.

**Hints, one at a time:**

1. Friction always acts against the slide.
2. What is the opposite of left?
3. Friction acts to the right, where the surfaces touch.

**Another way to picture it:** Walk one way while a friend gently holds your sleeve. The pull is always behind you.

### The muddled notebook

Challenge (stage 4). Skill: Plan a fair test. ID: `sl-fair-1`.

**Professor Puffin says:** My notebook got splashed. Trial 1 was on felt, from an 8 cm ramp. I let go without pushing.

**Player instruction:** Set up trial 2 so it is a fair comparison with trial 1.

- **Surface:** Card / Cork / Felt
- **Ramp height:** 6 to 16 cm in steps of 1
- **Release:** Let go, no push / Give it a push

**Starting setup:** Surface: Felt; Ramp height: 12 cm; Release: Give it a push

**A correct setup:** Surface: Card; Ramp height: 8 cm; Release: Let go, no push

**When it works:** Excellent. New surface, same ramp height, same release.

**Hints, one at a time:**

1. Only one thing should change.
2. We are testing surfaces, so everything else stays the same.
3. Use a new surface, an 8 cm ramp and no push.

**Another way to picture it:** Put a tick beside each part that matches. You want ticks everywhere except the surface.

### Card and felt

Problem-solving mission (stage 5). Skill: Read and explain results. ID: `sl-results-1`.

**Professor Puffin says:** We tested card and felt three times each. The last felt trial is still on the table. Please measure it!

**Player instruction:** Measure from the foot of the ramp to the front of the block. Then say which surface slowed it more.

- **Distance to the front of the block:** 0 to 50 cm in steps of 1
- **This surface slowed the block more:** Card / Felt
- **My conclusion is about:** Every surface in the world / This block on the surfaces we tested

**Starting setup:** Distance to the front of the block: 0 cm; This surface slowed the block more: Card; My conclusion is about: Every surface in the world

**A correct setup:** Distance to the front of the block: 19 cm; This surface slowed the block more: Felt; My conclusion is about: This block on the surfaces we tested

**When it works:** 19 cm on felt, about 41 cm on card. For this block and these surfaces, felt slowed it more.

**Hints, one at a time:**

1. Read the ruler at the front of the block, not the back.
2. The block that stopped sooner was slowed more.
3. We only tested two surfaces, so our result is only about them.

**Another way to picture it:** Imagine two skaters. One stops quickly and one keeps gliding. Which one was slowed more?

### View from the ceiling

Problem-solving mission (stage 5). Skill: Show which way friction acts. ID: `sl-direction-2`.

**Professor Puffin says:** I’m looking down from my perch. The block is sliding away from me, up the picture.

**Player instruction:** We are looking from above. The block slides up the picture. Choose which way friction acts and where.

- **Friction on the block acts:** Up the picture / Down the picture / To the left / To the right
- **Friction acts:** On top of the block / Where the block touches the table / In the air in front

**Starting setup:** Friction on the block acts: Up the picture; Friction acts: In the air in front

**A correct setup:** Friction on the block acts: Down the picture; Friction acts: Where the block touches the table

**When it works:** You kept the rule, even from up here. Friction acts down the picture, against the slide.

**Hints, one at a time:**

1. The view has changed, but the rule has not.
2. Friction acts against the slide.
3. The block slides up the picture, so friction acts down the picture.

**Another way to picture it:** Turn a piece of paper with an arrow on it. Friction’s arrow turns with it and still points the opposite way.

### Spot every difference

Advanced mission (stage 6). Skill: Plan a fair test. ID: `sl-fair-2`.

**Professor Puffin says:** This time there are more things to check. Trial 1 used cork, a 12 cm ramp and the wooden block.

**Player instruction:** Set up trial 2 so only the surface is different from trial 1.

- **Surface:** Card / Cork / Felt
- **Ramp height:** 6 to 16 cm in steps of 1
- **Release:** Let go, no push / Give it a push
- **Block:** The wooden block / A metal block

**Starting setup:** Surface: Cork; Ramp height: 10 cm; Release: Give it a push; Block: A metal block

**A correct setup:** Surface: Card; Ramp height: 12 cm; Release: Let go, no push; Block: The wooden block

**When it works:** Four things checked and only one changed. That is a very fair test.

**Hints, one at a time:**

1. Check the surface, ramp height, release and block.
2. The block must be the same one, or it could change the result.
3. Keep the wooden block, a 12 cm ramp and no push. Change the cork.

**Another way to picture it:** Cover the surface choice with your hand. Everything you can still see should match trial 1.

### The professor’s report

Final challenge (stage 7). Skill: Read and explain results. ID: `sl-results-2`.

**Professor Puffin says:** Last job! We tested felt and cork. I need a conclusion that I can trust.

**Player instruction:** Measure where the block stopped on cork. Then finish the report.

- **Distance to the front of the block:** 0 to 50 cm in steps of 1
- **This surface slowed the block more:** Felt / Cork
- **My conclusion is about:** Every surface in the world / This block on the surfaces we tested

**Starting setup:** Distance to the front of the block: 0 cm; This surface slowed the block more: Cork; My conclusion is about: Every surface in the world

**A correct setup:** Distance to the front of the block: 27 cm; This surface slowed the block more: Felt; My conclusion is about: This block on the surfaces we tested

**When it works:** 27 cm on cork, about 19 cm on felt. Felt slowed this block more. The evidence backs you up!

**Hints, one at a time:**

1. Measure to the front of the block.
2. Compare the distances. A shorter distance means it was slowed more.
3. Felt stopped the block sooner. We have only tested these surfaces.

**Another way to picture it:** Line up all six results from shortest to longest. Which surface has the shortest ones?

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Sliding towards us

Advanced mission (stage 6). Skill: Show which way friction acts. ID: `sl-direction-review`.

**Professor Puffin says:** I’m on my perch again. This time the block slides down the picture.

**Player instruction:** We are looking from above. The block slides down the picture. Choose which way friction acts and where.

- **Friction on the block acts:** Up the picture / Down the picture / To the left / To the right
- **Friction acts:** On top of the block / Where the block touches the table / In the air in front

**Starting setup:** Friction on the block acts: Down the picture; Friction acts: On top of the block

**A correct setup:** Friction on the block acts: Up the picture; Friction acts: Where the block touches the table

**When it works:** Right again. Friction acts against the slide, whichever way it goes.

**Hints, one at a time:**

1. First say which way the block slides.
2. Now say the opposite.
3. Friction acts up the picture, where the surfaces touch.

**Another way to picture it:** Point one hand the way the block slides. Point the other hand the opposite way.

### One more fair test

Advanced mission (stage 6). Skill: Plan a fair test. ID: `sl-fair-review`.

**Professor Puffin says:** Trial 1 was on card from an 11 cm ramp. I let go without a push.

**Player instruction:** Set up trial 2 so only the surface is different from trial 1.

- **Surface:** Card / Cork / Felt
- **Ramp height:** 6 to 16 cm in steps of 1
- **Release:** Let go, no push / Give it a push

**Starting setup:** Surface: Card; Ramp height: 15 cm; Release: Give it a push

**A correct setup:** Surface: Felt; Ramp height: 11 cm; Release: Let go, no push

**When it works:** Only the surface changed. That’s how to find out what made the difference.

**Hints, one at a time:**

1. Change one thing and keep the rest.
2. The ramp should be 11 cm.
3. Pick felt or cork, an 11 cm ramp and no push.

**Another way to picture it:** When two things change at once, you can’t tell which one mattered.

### Cork and card

Advanced mission (stage 6). Skill: Read and explain results. ID: `sl-results-review`.

**Professor Puffin says:** Here are three trials on cork and three on card.

**Player instruction:** Measure where the block stopped on card. Then say which surface slowed it more.

- **Distance to the front of the block:** 0 to 50 cm in steps of 1
- **This surface slowed the block more:** Cork / Card
- **My conclusion is about:** Every surface in the world / This block on the surfaces we tested

**Starting setup:** Distance to the front of the block: 0 cm; This surface slowed the block more: Card; My conclusion is about: Every surface in the world

**A correct setup:** Distance to the front of the block: 41 cm; This surface slowed the block more: Cork; My conclusion is about: This block on the surfaces we tested

**When it works:** 41 cm on card and about 27 cm on cork. Cork slowed this block more.

**Hints, one at a time:**

1. Find the front of the block and read the ruler below it.
2. Cork trials are all shorter than card trials.
3. Keep your conclusion to the surfaces we tested.

**Another way to picture it:** Draw a bar for each result. The surface with shorter bars slowed the block more.

## Bonus mission

Unlocked when every skill is secure.

### Ring the bell

Bonus mission (stage 8). Skill: Plan a fair test. ID: `sl-bonus`.

**Professor Puffin says:** Just for fun! There’s a bell on the felt table. Can you change the ramp so the block reaches it?

**Player instruction:** The surface is felt. Set the ramp so the block stops between 35 cm and 39 cm.

- **Ramp height:** 6 to 24 cm in steps of 1

**Starting setup:** Ramp height: 6 cm

**A correct setup:** Ramp height: 19 cm

**When it works:** Ding! Changing the height changed the distance. That’s why a fair surface test keeps the height the same.

**Hints, one at a time:**

1. A higher ramp makes the block go further in this lab.
2. From a 10 cm ramp, it travels 19 cm on felt.
3. Try almost double that height.

**Another way to picture it:** Make a table. Write down each height and distance, then look for the pattern.

## Feedback for each misconception

- `with-motion`: That arrow points the same way as the slide, so it would not slow the block. Friction acts against sliding.
- `sideways-arrow`: That arrow points across the slide. Friction acts straight against it.
- `wrong-place`: The direction is right! Now think about where friction acts. Which two things are touching?
- `same-surface`: Both trials use the same surface, so there is nothing to compare. Change the surface.
- `changed-height`: The ramp height changed too. Then you can’t tell whether the ramp or the surface made the difference.
- `added-push`: A push would also change the distance. Release the block the same way as in trial 1.
- `changed-block`: That’s a different block. Keep the same one so the test is fair.
- `back-of-block`: You measured to the back of the block. Read the ruler at the front.
- `misread-ruler`: Check the ruler again. Start at the foot of the ramp and read to the front of the block.
- `reversed-result`: A longer distance means the block was slowed less. Which surface stopped it sooner?
- `over-claim`: Your results support that for these surfaces only. We have not tested every surface.
- `bell-short`: The block stopped before the bell. Try a higher ramp.
- `bell-past`: The block slid past the bell. Try a lower ramp.

## Rewards and recap

- **Lab Investigator:** finish the mission.
- **Test Again:** solve a level after a test that did not work.
- **Fair Test Champion:** make every skill secure.
- One lab star is collected for each level.

- Friction is a force between touching surfaces. It acts against sliding.
- In a fair surface test, change only the surface. Keep the block, ramp and release the same.
- Measure the same way every time, and only claim what your results show.
