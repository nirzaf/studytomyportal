# The Colour of Ash

Generated from `../../packages/game-engine/colour-of-ash.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Wildlife film reconstruction
- **Setting:** The island archive above a volcanic beach
- **Player role:** Picture researcher
- **Guide:** Dev, A natural history illustrator with a field camera and a sketchbook.
- **Mission:** Rebuild the evidence one generation at a time.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Our photographers disagree about the middle of the film. Is either of them wrong?
>
> One remembers a dark swarm, the other pale wings everywhere. Both brought back the same final photograph.

## Educational mapping

| Skill                       | Learning objective                                                                                 | Mechanic                                                                                            | Evidence                                                                                       |
| --------------------------- | -------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Measure variation           | Repeated sightings count once. Compare like frequencies across different population sizes.         | Align two aerial views, fit dark silhouettes into a population ring and tilt its comparison needle. | The unreduced fraction identifies the actual individuals and the needle compares it correctly. |
| Predict selection           | Per-capita reproductive contribution and starting abundance jointly determine the next generation. | Extend two family fans and set the dark share’s trend.                                              | Both surviving offspring totals and the change in relative frequency match.                    |
| Evaluate competing accounts | An endpoint can admit different sequences of selective conditions.                                 | Splice two environmental records and draw the intervening swarm.                                    | A predicted intermediate census and the final census both follow from the selected records.    |

## Scene

Restore a coastal panorama, open family fans and splice successive generations. Each adult keeps its inherited pattern. Each offspring belongs to one line, with no migration, chance or new variation. These fictional records establish no universal advantage or cause such as camouflage.

## Levels

### The double exposure

Tutorial (stage 2). Skill: Measure variation. ID: `colour-of-ash-l1`.

**Dev says:** The cliff appears twice. So do two of our skimmers.

**Player instruction:** Join the two views. Set dark, whole and the change in dark share.

- **Dark ring:** 0 to 9 in steps of 1
- **Whole ring:** 1 to 16 in steps of 1
- **Dark share:** Rise / Fall / Same

**Starting setup:** Dark ring: 4; Whole ring: 8; Dark share: Rise

**A correct setup:** Dark ring: 3; Whole ring: 6; Dark share: Rise

**When it works:** B and D each had two portraits.

**Hints, one at a time:**

1. Align the cliff.
2. Keep A, B and E in the dark group.
3. Set three, six and Rise.

**Another way to picture it:** Trace each matching letter between the prints. Each connecting line represents one skimmer.

### The split fan

Guided exploration (stage 3). Skill: Predict selection. ID: `colour-of-ash-l2`.

**Dev says:** Each little fold is one survivor in the new photograph.

**Player instruction:** Open a fold for each surviving offspring. Predict the dark trend.

- **Dark fan:** 0 to 16 in steps of 1
- **Pale fan:** 0 to 16 in steps of 1
- **Dark share:** Rise / Fall / Same

**Starting setup:** Dark fan: 3; Pale fan: 3; Dark share: Same

**A correct setup:** Dark fan: 6; Pale fan: 3; Dark share: Rise

**When it works:** Equal starts can lead to unequal shares.

**Hints, one at a time:**

1. Look below the strip.
2. Multiply each three separately.
3. Use six, three and Rise.

**Another way to picture it:** Look at the bracket under one adult. Each fold above it represents one survivor.

### The growing crowd

Challenge (stage 4). Skill: Measure variation. ID: `colour-of-ash-l3`.

**Dev says:** I see more dark wings than last year. Did their share grow?

**Player instruction:** Rebuild the whole swarm and tilt the needle for its dark share.

- **Dark ring:** 0 to 9 in steps of 1
- **Whole ring:** 1 to 16 in steps of 1
- **Dark share:** Rise / Fall / Same

**Starting setup:** Dark ring: 4; Whole ring: 10; Dark share: Rise

**A correct setup:** Dark ring: 4; Whole ring: 10; Dark share: Fall

**When it works:** More dark individuals, smaller share.

**Hints, one at a time:**

1. Join C and G.
2. Compare both pictures in tenths.
3. Set four, ten and Fall.

**Another way to picture it:** Compare the two ten-sector rings. The first picture has three fifths dark.

### The small advantage

Challenge (stage 4). Skill: Predict selection. ID: `colour-of-ash-l4`.

**Dev says:** A majority can still be losing ground.

**Player instruction:** Open both offspring fans. Set the trend for the dark group.

- **Dark fan:** 0 to 16 in steps of 1
- **Pale fan:** 0 to 16 in steps of 1
- **Dark share:** Rise / Fall / Same

**Starting setup:** Dark fan: 4; Pale fan: 7; Dark share: Fall

**A correct setup:** Dark fan: 4; Pale fan: 7; Dark share: Rise

**When it works:** The smaller group increased its share.

**Hints, one at a time:**

1. Track the same pattern.
2. Compare four elevenths with two ninths.
3. Choose four, seven and Rise.

**Another way to picture it:** Stretch both generations to the same width. Which dark stripe now extends further?

### The twin shadows

Problem-solving mission (stage 5). Skill: Evaluate competing accounts. ID: `colour-of-ash-l5`.

**Dev says:** The light group finishes exactly where it began.

**Player instruction:** Fill both intervals and draw the swarm after just the first.

- **First strip:** Ash / Sand / Mist
- **Second strip:** Ash / Sand / Mist
- **Middle frame · dark:** 0 to 16 in steps of 1
- **Middle frame · pale:** 0 to 16 in steps of 1

**Starting setup:** First strip: Ash; Second strip: Mist; Middle frame · dark: 4; Middle frame · pale: 3

**A correct setup:** First strip: Ash; Second strip: Ash; Middle frame · dark: 4; Middle frame · pale: 3

**When it works:** Each dark generation doubled.

**Hints, one at a time:**

1. Leave pale numbers unchanged.
2. Dark needs two doublings.
3. Choose Ash twice and draw four, three.

**Another way to picture it:** Read the two multiplication marks above the gaps. Track each group through both steps.

### Over the crater

Problem-solving mission (stage 5). Skill: Measure variation. ID: `colour-of-ash-l6`.

**Dev says:** A reduced fraction fits the caption. I need every individual mark on the film.

**Player instruction:** Rebuild the full count and compare its dark share.

- **Dark ring:** 0 to 9 in steps of 1
- **Whole ring:** 1 to 16 in steps of 1
- **Dark share:** Rise / Fall / Same

**Starting setup:** Dark ring: 2; Whole ring: 5; Dark share: Same

**A correct setup:** Dark ring: 6; Whole ring: 15; Dark share: Same

**When it works:** Three times as many in each group preserves the share.

**Hints, one at a time:**

1. Match C, D, J and K.
2. Count A through F once.
3. Use six, fifteen and Same.

**Another way to picture it:** Each column contains three skimmers. Which two columns have dark wings?

### The white inlet

Advanced mission (stage 6). Skill: Predict selection. ID: `colour-of-ash-l7`.

**Dev says:** The biggest fan belonged to yesterday’s shore.

**Player instruction:** Use the Sand record for both groups and forecast the dark trend.

- **Dark fan:** 0 to 16 in steps of 1
- **Pale fan:** 0 to 16 in steps of 1
- **Dark share:** Rise / Fall / Same

**Starting setup:** Dark fan: 16; Pale fan: 3; Dark share: Rise

**A correct setup:** Dark fan: 8; Pale fan: 6; Dark share: Fall

**When it works:** The dark count held steady while its share fell.

**Hints, one at a time:**

1. Read Sand again.
2. Double only the three.
3. Set eight, six and Fall.

**Another way to picture it:** Compare the same dark count against each whole population. Notice how far the pale fan extends.

### The missing photograph

Final challenge (stage 7). Skill: Evaluate competing accounts. ID: `colour-of-ash-l8`.

**Dev says:** Can either witness’s memory fit those two prints?

**Player instruction:** Make one possible film. Draw the population between the two changes.

- **First strip:** Ash / Sand / Mist
- **Second strip:** Ash / Sand / Mist
- **Middle frame · dark:** 0 to 16 in steps of 1
- **Middle frame · pale:** 0 to 16 in steps of 1

**Starting setup:** First strip: Ash; Second strip: Sand; Middle frame · dark: 6; Middle frame · pale: 8

**A correct setup:** First strip: Ash; Second strip: Sand; Middle frame · dark: 6; Middle frame · pale: 4

**When it works:** Your witness could be right. We still need the missing print.

**Hints, one at a time:**

1. Both groups must double.
2. Give each pattern one favourable interval.
3. Try Ash then Sand with six and four, or Sand then Ash with three and eight.

**Another way to picture it:** Cover the final frame and work from the first strip alone. Lift the flap to check the ending.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Rock pool

Challenge (stage 4). Skill: Measure variation. ID: `colour-of-ash-r1`.

**Dev says:** Check the reflection.

**Player instruction:** Count distinct marks and compare.

- **Dark ring:** 0 to 9 in steps of 1
- **Whole ring:** 1 to 16 in steps of 1
- **Dark share:** Rise / Fall / Same

**Starting setup:** Dark ring: 3; Whole ring: 7; Dark share: Rise

**A correct setup:** Dark ring: 2; Whole ring: 6; Dark share: Rise

**When it works:** Same dark count, greater share.

**Hints, one at a time:**

1. Align A.
2. Compare two sixths with two eighths.
3. Use two, six and Rise.

**Another way to picture it:** Ignore the repeat under the translucent band. Count each remaining letter once.

### Fog bank

Challenge (stage 4). Skill: Predict selection. ID: `colour-of-ash-r2`.

**Dev says:** The shore disappeared.

**Player instruction:** Open the new fans and compare shares.

- **Dark fan:** 0 to 16 in steps of 1
- **Pale fan:** 0 to 16 in steps of 1
- **Dark share:** Rise / Fall / Same

**Starting setup:** Dark fan: 5; Pale fan: 2; Dark share: Rise

**A correct setup:** Dark fan: 5; Pale fan: 2; Dark share: Same

**When it works:** Five sevenths again.

**Hints, one at a time:**

1. Check Mist.
2. Both rates equal one.
3. Use five, two and Same.

**Another way to picture it:** Line up both rows. Does either pattern gain any extra folds?

### Shell ridge

Challenge (stage 4). Skill: Evaluate competing accounts. ID: `colour-of-ash-r3`.

**Dev says:** Pause halfway.

**Player instruction:** Restore both strips and the middle census.

- **First strip:** Ash / Sand / Mist
- **Second strip:** Ash / Sand / Mist
- **Middle frame · dark:** 0 to 16 in steps of 1
- **Middle frame · pale:** 0 to 16 in steps of 1

**Starting setup:** First strip: Sand; Second strip: Sand; Middle frame · dark: 5; Middle frame · pale: 4

**A correct setup:** First strip: Sand; Second strip: Sand; Middle frame · dark: 5; Middle frame · pale: 2

**When it works:** One, two, four.

**Hints, one at a time:**

1. Hold dark steady.
2. Double pale twice.
3. Set Sand twice and five, two.

**Another way to picture it:** Start with the single pale line and pause after just one doubling.

## Bonus mission

Unlocked when every skill is secure.

### The quiet interval

Bonus mission (stage 8). Skill: Evaluate competing accounts. ID: `colour-of-ash-bonus`.

**Dev says:** One interval left no change.

**Player instruction:** Place the quiet interval and sketch the middle.

- **First strip:** Ash / Sand / Mist
- **Second strip:** Ash / Sand / Mist
- **Middle frame · dark:** 0 to 16 in steps of 1
- **Middle frame · pale:** 0 to 16 in steps of 1

**Starting setup:** First strip: Ash; Second strip: Ash; Middle frame · dark: 8; Middle frame · pale: 5

**A correct setup:** First strip: Ash; Second strip: Mist; Middle frame · dark: 8; Middle frame · pale: 5

**When it works:** Both films contain one doubling.

**Hints, one at a time:**

1. Exclude Sand.
2. Pair Mist with Ash.
3. Ash first gives eight, five. Mist first gives four, five.

**Another way to picture it:** Hold the transparent Mist strip over a frame. Its two rates leave both counts unchanged.

## Compare endings

**Believe the other witness** · Use the opposite first shore. Rebuild the middle photograph. Which missing count would tell these films apart?

Can the last frame tell you which form was more common halfway through the film?

## Design your own

This experiment and the ending comparison keep the original result and award no XP.

### Vanishing advantage

Unscored design challenge. Skill: Evaluate competing accounts. ID: `colour-of-ash-design`.

**Dev says:** Make a dark majority appear halfway and disappear again.

**Player instruction:** Begin with fewer dark wings. Give them a strict majority in the middle and restore the original dark share at the end.

- **Starting dark count:** 1 to 6 in steps of 1
- **Starting pale count:** 1 to 6 in steps of 1
- **First strip:** Ash / Sand / Mist
- **Second strip:** Ash / Sand / Mist

**Starting setup:** Starting dark count: 2; Starting pale count: 5; First strip: Mist; Second strip: Mist

**A correct setup:** Starting dark count: 3; Starting pale count: 5; First strip: Ash; Second strip: Sand

**When it works:** Only the middle frame has a dark majority.

**Hints, one at a time:**

1. Choose a narrow starting minority.
2. Change which line contributes more.
3. Try three dark, five pale, Ash then Sand.

**Another way to picture it:** Compare the widths of the dark stripes.

## Feedback for each misconception

- `colour-of-ash-l1`: Four dark sightings include B twice. Count the distinct marks.
- `colour-of-ash-l2`: You have kept the adult numbers. On Ash each dark line contributes two.
- `colour-of-ash-l3`: Three in five would fill six places in ten. Compare four with six.
- `colour-of-ash-l4`: Four is below seven. The needle compares the dark share across generations.
- `colour-of-ash-l5`: Mist holds the first four steady. The last picture has eight.
- `colour-of-ash-l6`: Two fifths is the proportion. The ring needs all fifteen individuals.
- `colour-of-ash-l7`: On this strip pale lines have the higher contribution. Starting numbers do not set that rate.
- `colour-of-ash-l8`: Six and eight belong to the last photograph. Stop the film after one strip.
- `colour-of-ash-r1`: A appears twice.
- `colour-of-ash-r2`: A majority alone cannot demonstrate an increase.
- `colour-of-ash-r3`: Four needs both intervals.
- `colour-of-ash-bonus`: Two Ash strips give sixteen.
- `impossible`: Dark individuals cannot outnumber the whole population. Check both rings.
- `distinct`: Count each individual once, even if its letter appears in both views.
- `fan`: Multiply the number of adults by the number each line contributes.
- `share`: Compare the dark fractions across generations.
- `final`: Check both strips against the last photograph.
- `middle`: Stop after the first strip and sketch only this generation.
- `minority`: Start with fewer dark than pale skimmers.
- `lead`: Dark must lead after the first strip.
- `restore`: Restore the original dark fraction in the final frame.

## Rewards and recap

- **Picture Researcher:** finish the mission.
- **Second Exposure:** solve a level after a test that did not work.
- **Island Historian:** make every skill secure.
- One captioned frame is collected for each level.

- Count individuals once.
- Compare shares across generations.
- A last photograph can hide more than one history.
