# Festival Grounds

Generated from `../../packages/game-engine/festival-grounds.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Festival measuring workshop
- **Setting:** Felix’s festival field, with pens, stalls, clocks and bunting.
- **Player role:** Festival grounds helper
- **Guide:** Felix, a cheerful fox festival keeper who measures everything twice
- **Mission:** Measure Felix’s festival grounds: fences, times and metric amounts.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Hello, helper! I am Felix. The festival opens soon, and everything must be measured first.
>
> We fence pens by their perimeter, open gates by the clock, and weigh and pour in metric units.
>
> Help me measure the grounds so every stall is ready on time.

## Educational mapping

| Skill                           | Learning objective                                                                                                    | Mechanic                                                                         | Evidence                                                       |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Perimeter of rectilinear shapes | Measure the perimeter of rectangles and L-shaped rectilinear shapes in metres.                                        | Build a fenced pen side by side and add up every side of the fence.              | Sets side lengths that give the asked perimeter and states it. |
| Time to five minutes            | Tell the time to five minutes, use am and pm, and work out finishing times from durations.                            | Set the festival clock hands and choose morning or afternoon.                    | Sets the correct hour, five-minute step and am or pm.          |
| Convert metric units            | Convert between millimetres and centimetres, centimetres and metres, grams and kilograms, and millilitres and litres. | Build an amount from big units and small units, then state it in the small unit. | Chooses the right big and small parts and converts the total.  |

## Scene

A fenced pen is drawn from above with its side lengths. The festival clock shows hour and minute hands, and amounts are built from big and small metric units.

## Levels

### Fencing the flower pen

Tutorial (stage 2). Skill: Perimeter of rectilinear shapes. ID: `festival-grounds-first-pen`.

**Felix says:** Felix says, “The flower pen must be 8 metres long, and we have 24 metres of fence.”

**Player instruction:** Make the pen 8 metres long. Choose the width so the fence goes all the way round, then state the perimeter.

- **Pen length:** 3 to 10m in steps of 1
- **Pen width:** 3 to 10m in steps of 1
- **Perimeter of the fence:** 8 to 48m in steps of 1

**Starting setup:** Pen length: 8m; Pen width: 6m; Perimeter of the fence: 24m

**A correct setup:** Pen length: 8m; Pen width: 4m; Perimeter of the fence: 24m

**When it works:** “Twenty-four metres of fence, exactly,” says Felix.

**Hints, one at a time:**

1. The perimeter is the distance all the way round the pen.
2. Two long sides use 8 + 8 = 16 metres, leaving 8 metres for the two short sides.
3. A width of 4 metres works: 8 + 4 + 8 + 4 = 24 metres.

**Another way to picture it:** Walk round the pen in your head and add every side: length, width, length, width.

### Gates at twenty-five past

Guided exploration (stage 3). Skill: Time to five minutes. ID: `festival-grounds-gates`.

**Felix says:** “The gates open at twenty-five past three in the afternoon,” says Felix.

**Player instruction:** Set the festival clock to twenty-five past three in the afternoon.

- **Hour (short hand):** 1 to 12 in steps of 1
- **Minutes (long hand):** 0 minutes past the hour / 5 minutes past the hour / 10 minutes past the hour / 15 minutes past the hour / 20 minutes past the hour / 25 minutes past the hour / 30 minutes past the hour / 35 minutes past the hour / 40 minutes past the hour / 45 minutes past the hour / 50 minutes past the hour / 55 minutes past the hour
- **Morning or afternoon:** in the morning (am) / in the afternoon or evening (pm)

**Starting setup:** Hour (short hand): 3; Minutes (long hand): 5 minutes past the hour; Morning or afternoon: in the morning (am)

**A correct setup:** Hour (short hand): 3; Minutes (long hand): 25 minutes past the hour; Morning or afternoon: in the afternoon or evening (pm)

**When it works:** “Gates open at 3:25 pm,” calls Felix. “Right on time.”

**Hints, one at a time:**

1. The short hand points just past the 3.
2. Each number on the clock is five minutes. Twenty-five minutes is the 5.
3. Set 3:25, and choose pm for the afternoon.

**Another way to picture it:** Count round the clock in fives: 5, 10, 15, 20, 25 minutes past the hour.

### Ribbon for the bunting

Challenge (stage 4). Skill: Convert metric units. ID: `festival-grounds-bunting-ribbon`.

**Felix says:** Felix measures a ribbon for the bunting. “It is 3 metres and 50 centimetres long.”

**Player instruction:** Build the ribbon from metres and centimetres, then state its length in centimetres.

- **Whole metres:** 0 to 6 in steps of 1
- **Extra centimetres:** 0 centimetres / 25 centimetres / 50 centimetres / 75 centimetres
- **Total in centimetres:** 0 to 600 in steps of 10

**Starting setup:** Whole metres: 3; Extra centimetres: 50 centimetres; Total in centimetres: 80

**A correct setup:** Whole metres: 3; Extra centimetres: 50 centimetres; Total in centimetres: 350

**When it works:** “350 centimetres of ribbon,” says Felix. “Plenty of bunting.”

**Hints, one at a time:**

1. One metre is 100 centimetres.
2. Three metres is 300 centimetres. Now add the extra 50 centimetres.
3. The ribbon is 300 + 50 = 350 centimetres long.

**Another way to picture it:** Turn the metres into centimetres first, then add the spare centimetres.

### The puppet show ends

Challenge (stage 4). Skill: Time to five minutes. ID: `festival-grounds-puppet-show`.

**Felix says:** “The puppet show starts at 2:10 pm and lasts 45 minutes,” says Felix.

**Player instruction:** Set the clock to the time the puppet show ends.

- **Hour (short hand):** 1 to 12 in steps of 1
- **Minutes (long hand):** 0 minutes past the hour / 5 minutes past the hour / 10 minutes past the hour / 15 minutes past the hour / 20 minutes past the hour / 25 minutes past the hour / 30 minutes past the hour / 35 minutes past the hour / 40 minutes past the hour / 45 minutes past the hour / 50 minutes past the hour / 55 minutes past the hour
- **Morning or afternoon:** in the morning (am) / in the afternoon or evening (pm)

**Starting setup:** Hour (short hand): 2; Minutes (long hand): 10 minutes past the hour; Morning or afternoon: in the afternoon or evening (pm)

**A correct setup:** Hour (short hand): 2; Minutes (long hand): 55 minutes past the hour; Morning or afternoon: in the afternoon or evening (pm)

**When it works:** “Curtain down at 2:55 pm,” says Felix. “What a show!”

**Hints, one at a time:**

1. Start at ten past two and count on in fives.
2. Ten minutes past, plus 45 minutes, is 55 minutes past two.
3. The show ends at 2:55 pm.

**Another way to picture it:** Count on from the starting minutes in jumps of five until you have added the whole duration.

### The L-shaped stall

Challenge (stage 4). Skill: Perimeter of rectilinear shapes. ID: `festival-grounds-l-stall`.

**Felix says:** The cake stall is L-shaped. Felix says, “Across the whole stall is 9 metres, and from front to back is 6 metres.”

**Player instruction:** Set the whole width and depth of the L-shaped stall, then state the perimeter of its fence.

- **Whole width of the stall:** 5 to 11m in steps of 1
- **Whole depth of the stall:** 5 to 11m in steps of 1
- **Perimeter of the fence:** 12 to 60m in steps of 1

**Starting setup:** Whole width of the stall: 9m; Whole depth of the stall: 6m; Perimeter of the fence: 15m

**A correct setup:** Whole width of the stall: 9m; Whole depth of the stall: 6m; Perimeter of the fence: 30m

**When it works:** “Thirty metres round the L,” says Felix. “The notch does not change it.”

**Hints, one at a time:**

1. The fence follows every edge of the L, including the notch.
2. The notch edges match the missing pieces, so the total is like a 9 by 6 rectangle.
3. The perimeter is 9 + 6 + 9 + 6 = 30 metres.

**Another way to picture it:** Slide the notch edges outwards in your head. They make the sides of a full rectangle.

### Sacks for the bake stall

Problem-solving mission (stage 5). Skill: Convert metric units. ID: `festival-grounds-bake-sacks`.

**Felix says:** Felix heaves a sack of flour. “Two kilograms and 500 grams for the bake stall.”

**Player instruction:** Build the flour from kilograms and grams, then state its mass in grams.

- **Whole kilograms:** 0 to 5 in steps of 1
- **Extra grams:** 0 grams / 250 grams / 500 grams / 750 grams
- **Total in grams:** 0 to 5000 in steps of 100

**Starting setup:** Whole kilograms: 2; Extra grams: 500 grams; Total in grams: 700

**A correct setup:** Whole kilograms: 2; Extra grams: 500 grams; Total in grams: 2500

**When it works:** “2500 grams of flour,” puffs Felix. “Cakes for everyone.”

**Hints, one at a time:**

1. One kilogram is 1000 grams.
2. Two kilograms is 2000 grams. Now add the extra 500 grams.
3. The flour is 2000 + 500 = 2500 grams.

**Another way to picture it:** Kilograms turn into thousands of grams. Half a kilogram is 500 grams.

### Across midday

Advanced mission (stage 6). Skill: Time to five minutes. ID: `festival-grounds-midday`.

**Felix says:** “The parade sets off at 11:40 in the morning and takes 35 minutes,” says Felix.

**Player instruction:** Set the clock to the time the parade arrives.

- **Hour (short hand):** 1 to 12 in steps of 1
- **Minutes (long hand):** 0 minutes past the hour / 5 minutes past the hour / 10 minutes past the hour / 15 minutes past the hour / 20 minutes past the hour / 25 minutes past the hour / 30 minutes past the hour / 35 minutes past the hour / 40 minutes past the hour / 45 minutes past the hour / 50 minutes past the hour / 55 minutes past the hour
- **Morning or afternoon:** in the morning (am) / in the afternoon or evening (pm)

**Starting setup:** Hour (short hand): 11; Minutes (long hand): 40 minutes past the hour; Morning or afternoon: in the morning (am)

**A correct setup:** Hour (short hand): 12; Minutes (long hand): 15 minutes past the hour; Morning or afternoon: in the afternoon or evening (pm)

**When it works:** “Quarter past twelve, pm!” cheers Felix. “The parade crossed midday.”

**Hints, one at a time:**

1. From 11:40, twenty minutes takes you to 12:00 midday.
2. There are fifteen minutes still to add after midday.
3. The parade arrives at 12:15 pm, in the afternoon.

**Another way to picture it:** Count to the next hour first, then add what is left. After midday, am becomes pm.

### Two pens, one fence

Final challenge (stage 7). Skill: Perimeter of rectilinear shapes. ID: `festival-grounds-two-pens`.

**Felix says:** For the final pen, Felix has 24 metres of fence. “Any shape you like,” he says, “as long as the fence fits exactly.”

**Player instruction:** Build a rectangular pen that uses exactly 24 metres of fence, then state the perimeter.

- **Pen length:** 3 to 10m in steps of 1
- **Pen width:** 3 to 10m in steps of 1
- **Perimeter of the fence:** 8 to 48m in steps of 1

**Starting setup:** Pen length: 8m; Pen width: 8m; Perimeter of the fence: 24m

**A correct setup:** Pen length: 9m; Pen width: 3m; Perimeter of the fence: 24m

**When it works:** “Twenty-four metres, used to the last centimetre,” says Felix.

**Hints, one at a time:**

1. The length and width together make half the perimeter.
2. Half of 24 is 12, so length and width must add up to 12 metres.
3. A pen 9 metres by 3 metres works. So does a square 6 metres by 6 metres.

**Another way to picture it:** Opposite sides of a rectangle are equal, so the perimeter is twice the length plus width.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### The herb garden fence

Challenge (stage 4). Skill: Perimeter of rectilinear shapes. ID: `festival-grounds-herb-review`.

**Felix says:** “The herb garden must be 7 metres long, with 22 metres of fence,” says Felix.

**Player instruction:** Make the garden 7 metres long. Choose the width so the fence fits, then state the perimeter.

- **Pen length:** 3 to 10m in steps of 1
- **Pen width:** 3 to 10m in steps of 1
- **Perimeter of the fence:** 8 to 48m in steps of 1

**Starting setup:** Pen length: 7m; Pen width: 7m; Perimeter of the fence: 22m

**A correct setup:** Pen length: 7m; Pen width: 4m; Perimeter of the fence: 22m

**When it works:** “Twenty-two metres round the herbs,” says Felix.

**Hints, one at a time:**

1. Two long sides use 7 + 7 = 14 metres.
2. That leaves 8 metres for the two short sides.
3. A width of 4 metres works: 7 + 4 + 7 + 4 = 22 metres.

**Another way to picture it:** Add length, width, length and width to walk all the way round.

### Morning rehearsal

Challenge (stage 4). Skill: Time to five minutes. ID: `festival-grounds-rehearsal-review`.

**Felix says:** “Rehearsal is at five past nine in the morning,” says Felix. “Do not be late!”

**Player instruction:** Set the festival clock to five past nine in the morning.

- **Hour (short hand):** 1 to 12 in steps of 1
- **Minutes (long hand):** 0 minutes past the hour / 5 minutes past the hour / 10 minutes past the hour / 15 minutes past the hour / 20 minutes past the hour / 25 minutes past the hour / 30 minutes past the hour / 35 minutes past the hour / 40 minutes past the hour / 45 minutes past the hour / 50 minutes past the hour / 55 minutes past the hour
- **Morning or afternoon:** in the morning (am) / in the afternoon or evening (pm)

**Starting setup:** Hour (short hand): 9; Minutes (long hand): 25 minutes past the hour; Morning or afternoon: in the afternoon or evening (pm)

**A correct setup:** Hour (short hand): 9; Minutes (long hand): 5 minutes past the hour; Morning or afternoon: in the morning (am)

**When it works:** “9:05 am,” says Felix. “The band is ready.”

**Hints, one at a time:**

1. The short hand points just past the 9.
2. Five minutes past is the first number, the 1.
3. Set 9:05, and choose am for the morning.

**Another way to picture it:** Five past the hour is written :05, with a zero before the five.

### A badge ribbon in millimetres

Challenge (stage 4). Skill: Convert metric units. ID: `festival-grounds-badge-review`.

**Felix says:** Felix cuts a badge ribbon. “Four centimetres and five millimetres,” he says.

**Player instruction:** Build the ribbon from centimetres and millimetres, then state its length in millimetres.

- **Whole centimetres:** 0 to 6 in steps of 1
- **Extra millimetres:** 0 millimetres / 2 millimetres / 5 millimetres / 8 millimetres
- **Total in millimetres:** 0 to 69 in steps of 1

**Starting setup:** Whole centimetres: 4; Extra millimetres: 5 millimetres; Total in millimetres: 9

**A correct setup:** Whole centimetres: 4; Extra millimetres: 5 millimetres; Total in millimetres: 45

**When it works:** “45 millimetres,” says Felix. “A perfect badge ribbon.”

**Hints, one at a time:**

1. One centimetre is 10 millimetres.
2. Four centimetres is 40 millimetres. Now add the extra 5.
3. The ribbon is 40 + 5 = 45 millimetres long.

**Another way to picture it:** Centimetres turn into tens of millimetres. Count 10, 20, 30, 40.

## Bonus mission

Unlocked when every skill is secure.

### Juice for the thirsty queue

Bonus mission (stage 8). Skill: Convert metric units. ID: `festival-grounds-bonus`.

**Felix says:** Felix fills a jug for the queue. “One litre and 750 millilitres of juice,” he says.

**Player instruction:** Build the juice from litres and millilitres, then state its volume in millilitres.

- **Whole litres:** 0 to 3 in steps of 1
- **Extra millilitres:** 0 millilitres / 250 millilitres / 500 millilitres / 750 millilitres
- **Total in millilitres:** 0 to 3000 in steps of 50

**Starting setup:** Whole litres: 1; Extra millilitres: 750 millilitres; Total in millilitres: 850

**A correct setup:** Whole litres: 1; Extra millilitres: 750 millilitres; Total in millilitres: 1750

**When it works:** “1750 millilitres,” says Felix. “Enough for the whole queue.”

**Hints, one at a time:**

1. One litre is 1000 millilitres.
2. Add the extra 750 millilitres to the 1000.
3. The jug holds 1000 + 750 = 1750 millilitres.

**Another way to picture it:** Three quarters of a litre is 750 millilitres.

## Compare endings

**Build the other pen** · Predict first: can the same 24 metres of fence make a pen with a different shape? Then build a pen whose shape is different from your first one.

Why can a wide pen, a tall pen and a square pen all use exactly the same length of fence?

## Design your own

This experiment and the ending comparison keep the original result and award no XP.

### Design your own pen

Unscored design challenge. Skill: Perimeter of rectilinear shapes. ID: `festival-grounds-design`.

**Felix says:** “Design a pen of your own,” says Felix. “Twenty metres of fence, and not a square.”

**Player instruction:** Build a rectangular pen with a perimeter of exactly 20 metres, with length and width different, then state the perimeter.

- **Pen length:** 3 to 10m in steps of 1
- **Pen width:** 3 to 10m in steps of 1
- **Perimeter of the fence:** 8 to 48m in steps of 1

**Starting setup:** Pen length: 5m; Pen width: 5m; Perimeter of the fence: 20m

**A correct setup:** Pen length: 7m; Pen width: 3m; Perimeter of the fence: 20m

**When it works:** “Your own pen, exactly twenty metres round,” says Felix.

**Hints, one at a time:**

1. Length and width together make half of 20 metres.
2. Half of 20 is 10, so pick two different numbers that add to 10.
3. A pen 7 metres by 3 metres has a perimeter of 20 metres.

**Another way to picture it:** Pairs that add to 10 include 7 and 3, and 6 and 4.

## Feedback for each misconception

- `fixed-side`: “That side has a fixed length,” says Felix. “Keep the long side as the plan says and change the width.”
- `half-perimeter`: “You only walked halfway round,” says Felix. “The perimeter adds all four sides, not just two.”
- `area-not-perimeter`: “That is the area inside,” says Felix. “The perimeter is the fence round the edge, so add the sides.”
- `perimeter-count`: “Count the fence again,” says Felix. “Add length, width, length and width.”
- `wrong-size`: “Your fence fits your pen,” says Felix, “but the pen is the wrong size. The perimeter must match the plan.”
- `shape-width`: “Measure across the whole stall,” says Felix. “The notch is part of the width.”
- `shape-height`: “Measure from front to back across the whole stall,” says Felix.
- `clock-hour`: “Check the short hand,” says Felix. “It tells you the hour.”
- `hands-swapped`: “The hands are swapped,” says Felix. “The long hand counts minutes in fives round the clock.”
- `clock-minute`: “Count the minutes in fives,” says Felix. “Each number on the clock is five minutes.”
- `am-pm`: “Is that morning or afternoon?” asks Felix. “Am is before midday and pm is after midday.”
- `convert-big`: “Count the big units again,” says Felix. “Build exactly the amount in the plan.”
- `convert-small`: “Check the spare small units,” says Felix. “They are the part left over after the big units.”
- `wrong-multiplier`: “Careful with the conversion,” says Felix. “Check how many small units make one big unit: 10, 100 or 1000.”
- `convert-total`: “Turn the big units into small units first,” says Felix, “then add the spare small units.”
- `design-perimeter`: “Walk round your pen,” says Felix. “Add length, width, length and width to find its perimeter.”
- `design-size`: “That perimeter is not twenty metres,” says Felix. “Adjust a side so the fence is exactly 20 metres.”
- `design-square`: “That is a square,” says Felix. “For your own design, make the length and width different.”

## Rewards and recap

- **Festival Measurer:** finish the mission.
- **Measure-Twice Star:** solve a level after a test that did not work.
- **Grounds Keeper:** make every skill secure.
- One festival rosette is collected for each level.

- Perimeter is the distance all the way round. For a rectangle, add length, width, length and width.
- Clock numbers count minutes in fives. Am is before midday and pm is after midday.
- One metre is 100 centimetres, one kilogram is 1000 grams, and one litre is 1000 millilitres.
