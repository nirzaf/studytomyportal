# The Rainline Radio Club

Generated from `../../packages/game-engine/rainline-radio.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Studio observation simulator
- **Setting:** A sunlit school radio desk editing field recordings from fictional Reedbank Station into accurate weather bulletins.
- **Player role:** Sound editor
- **Guide:** Nila, a young radio presenter with a yellow pencil tucked into her headphones
- **Mission:** Turn rain gauge frames, wind vane ribbons, rotor-turn strips and archive cards into accurate radio captions.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> The labels fell off our field tapes. Listen to this splash.
>
> Can you work out how much rain we caught and edit each weather clip?

## Educational mapping

| Skill                                       | Learning objective                                                                            | Mechanic                                                                     | Evidence                                                                                        |
| ------------------------------------------- | --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Find a 24-hour rainfall depth               | Read a millimetre gauge, pick matching consecutive mornings and subtract any starting water.  | Select rainfall units, splice two film frames and set the new rainfall band. | Matches the 24-hour window and subtracts starting water accurately.                             |
| Report direction and compare rotation rates | Report the wind source from the vane arrowhead and convert turn counts into turns per minute. | Align the studio compass dial and scale one, two or three minute recordings. | Reports source direction (not ribbon direction) and calculates weighted mean turns per minute.  |
| Separate weather from a climate comparison  | Match a current reading with the right month-and-hour 30-year average and measure the gap.    | Patch Today and Typical bars to the matching 1991–2020 archive card.         | Selects matching month and hour, places each reading on the right track and sets the exact gap. |

## Scene

A cosy school radio desk with walnut finish, twin reel-to-reel tape deck, left Source Evidence bay and right Broadcast Edit console, rain gauge with hatched starting water, film cutter, brass compass vane, punched tape strips, archive cards, dual comparison bars, and a matching 3D radio desk.

## Levels

### A splash in the headphones

Tutorial (stage 2). Skill: Find a 24-hour rainfall depth. ID: `rainline-radio-l1`.

**Nila says:** That splash sounded enormous. Let’s give our listeners a measurement.

**Player instruction:** Choose the rainfall unit. Slide the paper band up to the waterline.

- **Rainfall unit:** mm / °C / minutes
- **Rainfall depth:** 0 to 20 mm in steps of 1

**Starting setup:** Rainfall unit: °C; Rainfall depth: 0 mm

**A correct setup:** Rainfall unit: mm; Rainfall depth: 13 mm

**When it works:** Thirteen millimetres in one day. Our first caption fits!

**Hints, one at a time:**

1. Follow the flat top of the water.
2. Each little space is one millimetre.
3. Set mm and move three spaces above 10.

**Another way to picture it:** Unfold a horizontal ruler aligned directly beside the 0–20 mm gauge.

### The backwards ribbon

Guided exploration (stage 3). Skill: Report direction and compare rotation rates. ID: `rainline-radio-l2`.

**Nila says:** Our ribbon and our arrow disagree. Look closely. They’re telling two parts of one story.

**Player instruction:** Turn the studio dial to the direction the wind comes from. Set the cup turns in one minute.

- **Wind source direction:** North / East / South / West
- **Average rotor rate:** 0 to 20 rpm in steps of 1

**Starting setup:** Wind source direction: North; Average rotor rate: 0 rpm

**A correct setup:** Wind source direction: West; Average rotor rate: 6 rpm

**When it works:** From the west, six turns per minute.

**Hints, one at a time:**

1. Find the pointed end.
2. The strip already lasts one minute.
3. Choose west and count the six marks.

**Another way to picture it:** A straight left-to-right airflow strip shows six embossed marks, one per complete turn.

### Cut at eight

Challenge (stage 4). Skill: Find a 24-hour rainfall depth. ID: `rainline-radio-l3`.

**Nila says:** One frame came from the evening camera. Which two belong in our daily report?

**Player instruction:** Choose the start and end frames for the 24 hours ending Tuesday at eight in the morning. Set the rainfall band.

- **Film strip interval:** A–B / B–C / A–C
- **New rainfall depth:** 0 to 40 mm in steps of 1

**Starting setup:** Film strip interval: B–C; New rainfall depth: 0 mm

**A correct setup:** Film strip interval: A–C; New rainfall depth: 16 mm

**When it works:** Sixteen millimetres. Both halves of the day are in the clip.

**Hints, one at a time:**

1. Find Tuesday morning.
2. Look exactly one day back.
3. Use A–C. The gauge rose from zero to sixteen.

**Another way to picture it:** A clock strip shows two 12-hour blocks linking Monday 08:00 to Tuesday 08:00.

### The long recording

Challenge (stage 4). Skill: Report direction and compare rotation rates. ID: `rainline-radio-l4`.

**Nila says:** The tape is twice as long as our studio loop. Make the loop run at the right rate.

**Player instruction:** Point the dial towards the wind’s source. Set the average turns per minute.

- **Wind source direction:** North / East / South / West
- **Average rotor rate:** 0 to 20 rpm in steps of 1

**Starting setup:** Wind source direction: North; Average rotor rate: 0 rpm

**A correct setup:** Wind source direction: South; Average rotor rate: 9 rpm

**When it works:** Nine turns per minute, with air arriving from the south.

**Hints, one at a time:**

1. Trace the arrowhead.
2. Share the marks between two equal minute boxes.
3. South is the source. Half of eighteen is nine.

**Another way to picture it:** Deal 18 tokens equally into two minute trays labelled Average per minute.

### Two voices on one tape

Problem-solving mission (stage 5). Skill: Separate weather from a climate comparison. ID: `rainline-radio-l5`.

**Nila says:** I want to tell listeners how this afternoon compares with a typical June afternoon.

**Player instruction:** Connect the matching archive card. Set Today and Typical on the two bars. Set how many degrees apart they are.

- **Archive card:** June 14:00 (28 °C) / June 08:00 (24 °C) / July 14:00 (29 °C)
- **Today reading:** 20 to 32 °C in steps of 1
- **Typical average:** 20 to 32 °C in steps of 1
- **Temperature gap:** 0 to 12 °C in steps of 1

**Starting setup:** Archive card: June 08:00 (24 °C); Today reading: 20 °C; Typical average: 20 °C; Temperature gap: 0 °C

**A correct setup:** Archive card: June 14:00 (28 °C); Today reading: 31 °C; Typical average: 28 °C; Temperature gap: 3 °C

**When it works:** At two today it was three degrees warmer than the June average for that hour.

**Hints, one at a time:**

1. Match June to June.
2. Both clocks must show two in the afternoon.
3. Put 31 beside 28. Three degrees separate them.

**Another way to picture it:** Lay both bars flat on one shared thermometer scale with distinct end shapes.

### Water left in the tube

Problem-solving mission (stage 5). Skill: Find a 24-hour rainfall depth. ID: `rainline-radio-l6`.

**Nila says:** Our gauge was already part full. Help me describe the new rain.

**Player instruction:** Cut the day ending Thursday at 08:00. Set only the extra rainfall.

- **Film strip interval:** A–B / B–C / A–C
- **New rainfall depth:** 0 to 40 mm in steps of 1

**Starting setup:** Film strip interval: B–C; New rainfall depth: 0 mm

**A correct setup:** Film strip interval: A–B; New rainfall depth: 14 mm

**When it works:** Fourteen new millimetres. We’ve counted every drop once.

**Hints, one at a time:**

1. Find the two eight o’clock labels.
2. Cover the old water.
3. Cut A–B and subtract eleven from twenty-five.

**Another way to picture it:** Mask the matching 11 mm lower water section and start a movable ruler at 11.

### A reel and a half

Advanced mission (stage 6). Skill: Report direction and compare rotation rates. ID: `rainline-radio-l7`.

**Nila says:** Two reporters took turns at the same desk. I need one rate for their whole shift.

**Player instruction:** Set the source direction. Join the strips by setting their total duration, then set the average rotor rate.

- **Wind source direction:** North / East / South / West
- **Total duration:** 0 to 6 min in steps of 1
- **Average rotor rate:** 0 to 20 rpm in steps of 1

**Starting setup:** Wind source direction: North; Total duration: 0 min; Average rotor rate: 0 rpm

**A correct setup:** Wind source direction: East; Total duration: 3 min; Average rotor rate: 8 rpm

**When it works:** From the east, averaging eight turns per minute.

**Hints, one at a time:**

1. Follow the arrow to the east.
2. Count one minute plus two minutes.
3. Share 24 turns across three minutes.

**Another way to picture it:** Expand the shift into three equal minute columns holding 12, 6 and 6 tokens.

### The closing line

Final challenge (stage 7). Skill: Separate weather from a climate comparison. ID: `rainline-radio-l8`.

**Nila says:** Someone wrote ‘September has turned cold’ on my script. What can we actually say about this morning?

**Player instruction:** Build the eight o’clock morning comparison. Connect the archive card, set both bars and measure the gap.

- **Archive card:** Sept 14:00 (30 °C) / Aug 08:00 (24 °C) / Sept 08:00 (25 °C)
- **Today reading:** 20 to 32 °C in steps of 1
- **Typical average:** 20 to 32 °C in steps of 1
- **Temperature gap:** 0 to 12 °C in steps of 1

**Starting setup:** Archive card: Sept 14:00 (30 °C); Today reading: 20 °C; Typical average: 20 °C; Temperature gap: 0 °C

**A correct setup:** Archive card: Sept 08:00 (25 °C); Today reading: 22 °C; Typical average: 25 °C; Temperature gap: 3 °C

**When it works:** This morning was three degrees cooler than usual at eight. One morning cannot tell us that the climate has changed.

**Hints, one at a time:**

1. Look for the morning clock on both records.
2. Match September with September.
3. Today is 22 and Typical is 25. The gap is three.

**Another way to picture it:** Compare one daily sheet beside a stack of thirty September sheets above one shared scale.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Dawn cut

Problem-solving mission (stage 5). Skill: Find a 24-hour rainfall depth. ID: `rainline-radio-r1`.

**Nila says:** Another tube started part full.

**Player instruction:** Cut the 24 hours ending Saturday at 08:00. Set only the new rainfall.

- **Film strip interval:** A–B / B–C / A–C
- **New rainfall depth:** 0 to 40 mm in steps of 1

**Starting setup:** Film strip interval: B–C; New rainfall depth: 0 mm

**A correct setup:** Film strip interval: A–C; New rainfall depth: 19 mm

**When it works:** Nineteen millimetres in that day.

**Hints, one at a time:**

1. Match mornings.
2. Cover eight.
3. Take eight from 27.

**Another way to picture it:** Mask the matching 8 mm lower water section and count upward.

### North loop

Problem-solving mission (stage 5). Skill: Report direction and compare rotation rates. ID: `rainline-radio-r2`.

**Nila says:** Fit this tape to one minute.

**Player instruction:** Set the wind source direction and average turns per minute.

- **Wind source direction:** North / East / South / West
- **Average rotor rate:** 0 to 20 rpm in steps of 1

**Starting setup:** Wind source direction: South; Average rotor rate: 0 rpm

**A correct setup:** Wind source direction: North; Average rotor rate: 5 rpm

**When it works:** North wind, five turns per minute.

**Hints, one at a time:**

1. Trace the point.
2. Use three trays.
3. Share 15 by three.

**Another way to picture it:** Share 15 tokens equally across three minute trays.

### March mix

Problem-solving mission (stage 5). Skill: Separate weather from a climate comparison. ID: `rainline-radio-r3`.

**Nila says:** Match the March afternoon.

**Player instruction:** Connect the matching March 14:00 archive card. Set both bars and the gap.

- **Archive card:** Mar 08:00 (25 °C) / Mar 14:00 (30 °C) / Apr 14:00 (31 °C)
- **Today reading:** 20 to 32 °C in steps of 1
- **Typical average:** 20 to 32 °C in steps of 1
- **Temperature gap:** 0 to 12 °C in steps of 1

**Starting setup:** Archive card: Mar 08:00 (25 °C); Today reading: 20 °C; Typical average: 20 °C; Temperature gap: 0 °C

**A correct setup:** Archive card: Mar 14:00 (30 °C); Today reading: 32 °C; Typical average: 30 °C; Temperature gap: 2 °C

**When it works:** Two degrees warmer this afternoon.

**Hints, one at a time:**

1. Match March.
2. Find 14:00.
3. Compare 32 with 30.

**Another way to picture it:** Place Today (32 °C) and Typical (30 °C) side by side on one scale.

## Bonus mission

Unlocked when every skill is secure.

### Quiet day

Bonus mission (stage 8). Skill: Find a 24-hour rainfall depth. ID: `rainline-radio-bonus`.

**Nila says:** Can our report include zero?

**Player instruction:** Cut the 24 hours ending Wednesday at 08:00. Set only the new rainfall.

- **Film strip interval:** A–B / B–C / A–C
- **New rainfall depth:** 0 to 40 mm in steps of 1

**Starting setup:** Film strip interval: B–C; New rainfall depth: 0 mm

**A correct setup:** Film strip interval: A–B; New rainfall depth: 0 mm

**When it works:** No new rain during that day.

**Hints, one at a time:**

1. Match the morning times.
2. Compare the two nines.
3. Nine minus nine is zero.

**Another way to picture it:** Mask the 9 mm lower section so both gauges show the same flat surface.

## Feedback for each misconception

- `gauge-unit`: The gauge shows a depth. Which unit measures length?
- `gauge-ticks`: Read the thin marks between the numbers too.
- `gauge-count`: Begin at ten and count the spaces up to the surface.
- `vane-ribbon`: The ribbon follows the air away from its source. Start at the arrowhead.
- `vane-bearing`: Read the compass letter under the pointed arrowhead.
- `vane-single-count`: Each mark means one whole turn. Count every mark once.
- `vane-total-tally`: That tally covers all the minutes. Share it equally per minute.
- `vane-rate`: Multiply your rate by the number of minutes. Does that rebuild the tally?
- `cut-half-day`: That strip covers twelve hours. Match the clock time on consecutive days.
- `cut-wrong-window`: Finish at the requested morning mark and go back 24 hours.
- `cut-added-evening`: The later frame still contains the evening rain already counted.
- `cut-leftover`: Subtract the water that was already in the tube.
- `cut-diff`: Put your band above the first waterline. Does it reach the second?
- `join-mins`: Add both strip durations: one minute plus two minutes.
- `join-unweighted`: One rate ran for twice as long. Give each minute equal weight.
- `join-rate`: Divide all the turns by all the minutes.
- `compare-card`: Match both the month and the observation hour.
- `compare-afternoon`: That thermometer was read in the afternoon.
- `compare-swapped`: Keep Today on the Today bar and Typical on the archive bar.
- `compare-today`: Read the thermometer at the requested hour for today’s bar.
- `compare-typical`: Copy the temperature on the matching archive card to the Typical bar.
- `compare-gap`: Count the intervals between the two bar tops, whichever bar is taller.

## Rewards and recap

- **Broadcast complete:** finish the mission.
- **Careful editor:** solve a level after a test that did not work.
- **Evidence expert:** make every skill secure.
- One observation caption is collected for each level.

- Rain needs a clear 24-hour time window minus any starting water.
- Wind needs its source direction (arrowhead) and turns scaled to one minute.
- A typical temperature uses 30 years of readings matched by month and hour.
