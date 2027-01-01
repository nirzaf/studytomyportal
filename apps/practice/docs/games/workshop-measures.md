# The Measure Workshop

Generated from `../../packages/game-engine/workshop-measures.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Measuring workshop
- **Setting:** Bruno’s cosy workshop, with a ruler, balance scales and a big wall clock.
- **Player role:** Workshop helper
- **Guide:** Bruno, a cheerful beaver builder who measures twice and cuts once
- **Mission:** Measure everything in the workshop so Bruno can build.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Hello! I am Bruno the beaver. I build bridges, boats and very good shelves.
>
> Good builders measure carefully. We start the ruler at zero and read the marks.
>
> Help me measure planks, weigh parcels and set the workshop clock.

## Educational mapping

| Skill          | Learning objective                                                                  | Mechanic                                                       | Evidence                                                           |
| -------------- | ----------------------------------------------------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------ |
| Measure length | Measure in centimetres and metres, starting the ruler at zero, and compare lengths. | Line up a ruler with a plank and read the mark at the far end. | Puts zero at the edge and reads the length in the right unit.      |
| Weigh and pour | Compare mass in kilograms and grams with a balance, and measure capacity in litres. | Load balance pans with weights until they balance.             | Balances the pans and chooses kilograms, grams or litres sensibly. |
| Tell the time  | Read o'clock, half past, quarter past and quarter to on a clock, and order events.  | Move the short hour hand and the long minute hand.             | Sets both hands correctly and puts the day in order.               |

## Scene

A ruler slides along a plank or pencil, balance pans tip after testing, and a wall clock shows the hands the learner has set.

## Levels

### A plank for the bridge

Tutorial (stage 2). Skill: Measure length. ID: `y2me-plank`.

**Bruno says:** Bruno says, “This plank will mend the bridge. First, how long is it?”

**Player instruction:** Line the ruler up with the plank and read the mark at the far end, in centimetres.

- **Where the ruler starts:** 0 at the edge / 1 at the edge / 0 past the edge
- **Mark at the far end:** 3 to 15 cm in steps of 1

**Starting setup:** Where the ruler starts: 1 at the edge; Mark at the far end: 7 cm

**A correct setup:** Where the ruler starts: 0 at the edge; Mark at the far end: 6 cm

**When it works:** “6 centimetres!” says Bruno. “Zero at the edge, every time.”

**Hints, one at a time:**

1. The ruler must start at the very edge of the plank.
2. Start at 0, not at 1.
3. The far end of the plank reaches the 6 mark, so it is 6 cm long.

**Another way to picture it:** Put your finger on 0. Slide along the plank to the far end and read that number.

### Weighing the parcel

Guided exploration (stage 3). Skill: Weigh and pour. ID: `y2me-parcel`.

**Bruno says:** Bruno must post a parcel of nails. “Let us weigh it on the balance.”

**Player instruction:** Put 1 kg weights on the other pan until the balance is level, then choose the label.

- **1 kg weights:** 0 to 8 in steps of 1
- **Choose the label:** 2 kg / 200 g / 4 kg / 500 g / 5 kg

**Starting setup:** 1 kg weights: 4; Choose the label: 200 g

**A correct setup:** 1 kg weights: 2; Choose the label: 2 kg

**When it works:** “Level pans!” says Bruno. “The parcel weighs 2 kilograms.”

**Hints, one at a time:**

1. Add weights one at a time and watch the pans.
2. The pans balance when both sides weigh the same.
3. Two 1 kg weights balance the parcel, so it weighs 2 kg.

**Another way to picture it:** A balance is like a see-saw. The heavier side goes down.

### Half past three tea

Challenge (stage 4). Skill: Tell the time. ID: `y2me-half-past`.

**Bruno says:** Bruno always stops for tea at half past three. “Set the clock, please!”

**Player instruction:** Set the clock hands to show half past three.

- **Hour in the clock time:** 1 to 12 in steps of 1
- **Long hand:** O'clock — long hand on 12 / Quarter past — long hand on 3 / Half past — long hand on 6 / Quarter to — long hand on 9

**Starting setup:** Hour in the clock time: 6; Long hand: Half past — long hand on 6

**A correct setup:** Hour in the clock time: 3; Long hand: Half past — long hand on 6

**When it works:** “Half past three,” says Bruno. “Time for tea and a biscuit.”

**Hints, one at a time:**

1. The short hand tells us the hour. At half past, it is halfway between 3 and 4.
2. Half past means the long hand points down at 6.
3. Choose hour 3, with the long hand on 6: half past three.

**Another way to picture it:** The long hand goes all the way round in one hour. Halfway round is half past.

### Bruno’s best pencil

Challenge (stage 4). Skill: Measure length. ID: `y2me-pencil`.

**Bruno says:** Bruno guesses his pencil is about 10 cm long. “Now measure it properly to check.”

**Player instruction:** Measure the pencil in centimetres. Start the ruler at zero.

- **Where the ruler starts:** 0 at the edge / 1 at the edge / 0 past the edge
- **Mark at the far end:** 3 to 15 cm in steps of 1

**Starting setup:** Where the ruler starts: 0 past the edge; Mark at the far end: 10 cm

**A correct setup:** Where the ruler starts: 0 at the edge; Mark at the far end: 9 cm

**When it works:** “9 centimetres,” says Bruno. “A good guess, and now a real measure.”

**Hints, one at a time:**

1. Bruno’s guess was close, but guesses are not measures.
2. Put 0 at the end of the pencil, not 1.
3. The tip reaches the 9 mark, so the pencil is 9 cm long.

**Another way to picture it:** Estimate first, then measure. Estimating is guessing with your eyes open.

### Big box, small brick

Challenge (stage 4). Skill: Weigh and pour. ID: `y2me-big-box`.

**Bruno says:** Bruno laughs. “This huge box is empty. This little brick is solid. Which is heavier?”

**Player instruction:** Choose the heavier thing, then balance the brick with 1 kg weights.

- **Which is heavier?:** The big empty box / The small brick / They weigh the same
- **1 kg weights:** 0 to 8 in steps of 1

**Starting setup:** Which is heavier?: The big empty box; 1 kg weights: 1

**A correct setup:** Which is heavier?: The small brick; 1 kg weights: 4

**When it works:** “The little brick wins!” says Bruno. “Heavier is not always bigger.”

**Hints, one at a time:**

1. Big things are not always heavy.
2. The empty box is mostly air. The brick is solid all through.
3. The brick is heavier, and four 1 kg weights balance it.

**Another way to picture it:** Think of a big balloon and a small stone. The stone is heavier.

### Ribbon or rope?

Problem-solving mission (stage 5). Skill: Measure length. ID: `y2me-ribbon-rope`.

**Bruno says:** Bruno has a 2 m ribbon and a 90 cm rope. “90 is a bigger number,” he says. “But is the rope longer?”

**Player instruction:** Choose the longer one. Then show how many centimetres are in 2 metres.

- **Which is longer?:** The 2 m ribbon / The 90 cm rope / They are the same
- **2 metres in centimetres:** 0 to 250 cm in steps of 50

**Starting setup:** Which is longer?: The 90 cm rope; 2 metres in centimetres: 50 cm

**A correct setup:** Which is longer?: The 2 m ribbon; 2 metres in centimetres: 200 cm

**When it works:** “The ribbon is longer!” says Bruno. “2 metres beats 90 centimetres.”

**Hints, one at a time:**

1. Centimetres and metres are different units. Compare them fairly.
2. One metre is 100 centimetres.
3. 2 metres is 200 centimetres, which is longer than 90 centimetres.

**Another way to picture it:** A metre stick is as long as 100 centimetre cubes in a row.

### Flour for the picnic

Advanced mission (stage 6). Skill: Weigh and pour. ID: `y2me-flour`.

**Bruno says:** Bruno is baking for a picnic. This bag of flour is lighter than a kilogram.

**Player instruction:** Balance the flour with 100 g weights, then choose the label.

- **100 g weights:** 0 to 8 in steps of 1
- **Choose the label:** 2 kg / 200 g / 4 kg / 500 g / 5 kg

**Starting setup:** 100 g weights: 2; Choose the label: 5 kg

**A correct setup:** 100 g weights: 5; Choose the label: 500 g

**When it works:** “500 grams of flour,” says Bruno. “Just right for the picnic pies.”

**Hints, one at a time:**

1. Grams are for lighter things. Kilograms are for heavier things.
2. Count the 100 g weights: 100, 200, 300…
3. Five 100 g weights balance the flour, so it weighs 500 g.

**Another way to picture it:** A big bag of sugar is 1 kg. Half of that bag would be 500 g.

### Quarter to five, home time

Final challenge (stage 7). Skill: Tell the time. ID: `y2me-quarter-to`.

**Bruno says:** The workshop shuts at quarter to five. “Set the clock so we do not miss home time.”

**Player instruction:** Set the clock hands to show quarter to five.

- **Hour in the clock time:** 1 to 12 in steps of 1
- **Long hand:** O'clock — long hand on 12 / Quarter past — long hand on 3 / Half past — long hand on 6 / Quarter to — long hand on 9

**Starting setup:** Hour in the clock time: 5; Long hand: Quarter past — long hand on 3

**A correct setup:** Hour in the clock time: 5; Long hand: Quarter to — long hand on 9

**When it works:** “Quarter to five,” says Bruno. “Tools away. Home time soon!”

**Hints, one at a time:**

1. Quarter to five is before five o’clock, not after it.
2. The long hand points at 9 for quarter to.
3. Choose hour 5, with the long hand on 9. The short hand is nearly at 5.

**Another way to picture it:** Quarter to means a quarter of an hour is left before the next hour.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### A ribbon for the kite

Challenge (stage 4). Skill: Measure length. ID: `y2me-length-review`.

**Bruno says:** Bruno needs to measure this kite ribbon before he ties it on.

**Player instruction:** Measure the ribbon in centimetres. Start the ruler at zero.

- **Where the ruler starts:** 0 at the edge / 1 at the edge / 0 past the edge
- **Mark at the far end:** 3 to 15 cm in steps of 1

**Starting setup:** Where the ruler starts: 1 at the edge; Mark at the far end: 13 cm

**A correct setup:** Where the ruler starts: 0 at the edge; Mark at the far end: 12 cm

**When it works:** “12 centimetres,” says Bruno. “The kite will fly beautifully.”

**Hints, one at a time:**

1. Put 0 at the very start of the ribbon.
2. Follow the ribbon to its far end.
3. The far end reaches the 12 mark, so it is 12 cm long.

**Another way to picture it:** If you start at 1, your answer will be one too big.

### The heavy toolbox

Challenge (stage 4). Skill: Weigh and pour. ID: `y2me-mass-review`.

**Bruno says:** Bruno’s toolbox is very heavy. “Help me weigh it before I lift it.”

**Player instruction:** Put 1 kg weights on the other pan until the balance is level, then choose the label.

- **1 kg weights:** 0 to 8 in steps of 1
- **Choose the label:** 2 kg / 200 g / 4 kg / 500 g / 5 kg

**Starting setup:** 1 kg weights: 3; Choose the label: 500 g

**A correct setup:** 1 kg weights: 5; Choose the label: 5 kg

**When it works:** “5 kilograms!” puffs Bruno. “No wonder my arms ache.”

**Hints, one at a time:**

1. Add 1 kg weights one at a time.
2. Watch for the pans to sit level.
3. Five 1 kg weights balance the toolbox, so it weighs 5 kg.

**Another way to picture it:** Level pans mean both sides weigh the same.

### Bruno’s busy day

Challenge (stage 4). Skill: Tell the time. ID: `y2me-time-review`.

**Bruno says:** Bruno mixes up his day. “Breakfast, lunch and bedtime — which comes first?”

**Player instruction:** Put breakfast, lunch and bedtime in the order they happen in a day.

- **First:** Breakfast / Lunch / Bedtime
- **Next:** Breakfast / Lunch / Bedtime
- **Last:** Breakfast / Lunch / Bedtime

**Starting setup:** First: Bedtime; Next: Breakfast; Last: Lunch

**A correct setup:** First: Breakfast; Next: Lunch; Last: Bedtime

**When it works:** “Breakfast, lunch, bedtime,” says Bruno. “That is my day sorted.”

**Hints, one at a time:**

1. Think about the start of your day.
2. Lunch is in the middle of the day.
3. Breakfast first, then lunch, then bedtime last.

**Another way to picture it:** Picture the sun: morning, middle of the day, then night.

## Bonus mission

Unlocked when every skill is secure.

### Water for the seedlings

Bonus mission (stage 8). Skill: Weigh and pour. ID: `y2me-bonus`.

**Bruno says:** Bruno’s seedlings are thirsty. “Fill the jug with 3 litres of water, please.”

**Player instruction:** Fill the jug to 3 litres, then choose the label for how much water it holds.

- **Water in the jug:** 0 to 5 litres in steps of 1
- **Choose the label:** 3 litres / 3 metres / 30 litres

**Starting setup:** Water in the jug: 1 litres; Choose the label: 3 metres

**A correct setup:** Water in the jug: 3 litres; Choose the label: 3 litres

**When it works:** “3 litres!” says Bruno. “The seedlings say thank you.”

**Hints, one at a time:**

1. Litres measure how much liquid a jug holds.
2. Fill up to the 3 mark on the jug.
3. The jug holds 3 litres of water. Metres measure length.

**Another way to picture it:** A big bottle of milk holds about 2 litres.

## Feedback for each misconception

- `start-at-one`: “Start at zero!” says Bruno. “If you start at 1, every measure comes out wrong.”
- `extra-centimetre`: “That is one centimetre too many,” says Bruno. “You counted from 1 instead of 0.”
- `read-mark`: “Read the mark at the far end again,” says Bruno. “That number is the length.”
- `bigger-number`: “90 is a bigger number, but centimetres are tiny,” says Bruno. “Change metres into centimetres first.”
- `convert-metres`: “One metre is 100 centimetres,” says Bruno. “So count 100, then 200.”
- `too-heavy`: “That side crashed down,” says Bruno. “Too many weights. Take some off.”
- `too-light`: “That side is still up in the air,” says Bruno. “Add more weights to balance it.”
- `grams-kilograms`: “Grams or kilograms?” asks Bruno. “Grams are for light things and kilograms for heavy things.”
- `wrong-label`: “That label does not match the balance,” says Bruno. “Count the weights again.”
- `big-is-heavy`: “Big is not always heavy!” laughs Bruno. “The empty box is mostly air.”
- `hands-swapped`: “The hands are swapped,” says Bruno. “The short hand shows the hour and the long hand shows the minutes.”
- `minute-hand`: “Look at the long hand,” says Bruno. “It points to 12, 3, 6 or 9 for o’clock, quarter past, half past and quarter to.”
- `hour-hand`: “Look at the short hand,” says Bruno. “It creeps towards the next hour number.”
- `event-order`: “Think about your day,” says Bruno. “Morning first, then the middle of the day, then night.”
- `jug-unit`: “Metres measure how long things are,” says Bruno. “We measure how much water a jug holds in litres.”
- `jug-amount`: “Thirty litres is ten times as much,” says Bruno. “Read the water level again.”
- `jug-fill`: “Check the marks on the jug,” says Bruno. “Fill it right up to the 3 litre mark.”

## Rewards and recap

- **Workshop Finisher:** finish the mission.
- **Measure-Again Star:** solve a level after a test that did not work.
- **Master Measurer:** make every skill secure.
- One brass ruler is collected for each level.

- Start the ruler at zero and read the mark at the far end. 100 cm make 1 m.
- Level balance pans weigh the same. Grams are for light things, kilograms for heavy things, and litres for liquids.
- The short hand shows the hour. The long hand shows o'clock, quarter past, half past and quarter to.
