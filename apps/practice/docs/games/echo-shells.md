# The Echo Shells

Generated from `../../packages/game-engine/echo-shells.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Tide-pool inheritance puzzle
- **Setting:** A spiral tide-pool shell that unrolls into a four-chamber Punnett grid
- **Player role:** Tide-pool detective
- **Guide:** Ralu, A curious shore snail with a single narrow stripe along its shell.
- **Mission:** Complete monohybrid crosses, separate genotype from phenotype probabilities and deduce plausible family histories.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> That smooth shell on the left belonged to my plain parent. How did I get this stripe?
>
> Learn to read four possibilities. Then decide what the shoreline can really tell us.

## Educational mapping

| Skill                           | Learning objective                                                                   | Mechanic                                                                             | Evidence                                     |
| ------------------------------- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------ | -------------------------------------------- |
| Complete a cross                | Pair one allele from each parent into all four grid positions.                       | Set SS, Ss or ss in each of the four chambers in reading order.                      | Two independent reconstructions (L3 and L6). |
| Separate genotype and phenotype | Distinguish striped probability (SS and Ss) from heterozygous probability (Ss).      | Slide the outer striped band and inner mixed-pair band independently (0–4 quarters). | Two independent forecasts (L4 and L7).       |
| Test family histories           | Reconstruct parent genotypes compatible with observed offspring and forecast shares. | Choose left and right parent records and the striped share.                          | Two independent explanations (L5 and L8).    |

## Scene

Tide-pool sandstone shell that unrolls to a high-contrast 2×2 Punnett grid, paired outer/inner probability bands, and monochrome-safe stripe patterns.

## Levels

### The first ripple

Tutorial (stage 2). Skill: Complete a cross. ID: `echo-shells-l1`.

**Ralu says:** Why does one half of my shell have only big letters?

**Player instruction:** Left rim S, S and right rim s, s. Follow one ripple from each parent into every chamber.

- **Top-left chamber:** SS / Ss / ss
- **Top-right chamber:** SS / Ss / ss
- **Bottom-left chamber:** SS / Ss / ss
- **Bottom-right chamber:** SS / Ss / ss

**Starting setup:** Top-left chamber: SS; Top-right chamber: SS; Bottom-left chamber: ss; Bottom-right chamber: ss

**A correct setup:** Top-left chamber: Ss; Top-right chamber: Ss; Bottom-left chamber: Ss; Bottom-right chamber: Ss

**When it works:** Each crossing received one capital S and one small s.

**Hints, one at a time:**

1. Use a row and a column.
2. Every column carries small s.
3. Fit Ss in all four chambers.

**Another way to picture it:** Trace the row S and column s into the top-left chamber together.

### The double band

Guided exploration (stage 3). Skill: Separate genotype and phenotype. ID: `echo-shells-l2`.

**Ralu says:** I see two mixed pairs. Are there only two striped shells?

**Player instruction:** Both parents are Ss (SS, Ss, Ss, ss). Set the striped band (outer) and mixed-pair band (inner).

- **Striped band (quarters of 4):** 0 to 4 in steps of 1
- **Mixed-pair Ss band (quarters of 4):** 0 to 4 in steps of 1

**Starting setup:** Striped band (quarters of 4): 2; Mixed-pair Ss band (quarters of 4): 2

**A correct setup:** Striped band (quarters of 4): 3; Mixed-pair Ss band (quarters of 4): 2

**When it works:** The double capital pair shows a stripe too.

**Hints, one at a time:**

1. Start with the plain chamber.
2. Only ss is plain.
3. Set 3 striped quarters and 2 mixed quarters.

**Another way to picture it:** Stripe symbols sit above SS, Ss and Ss.

### The broken ledge

Challenge (stage 4). Skill: Complete a cross. ID: `echo-shells-l3`.

**Ralu says:** I counted two of each and the seam still won’t close.

**Player instruction:** Rows S, s and columns s, s. Repair the four crossings in their actual positions.

- **Top-left chamber:** SS / Ss / ss
- **Top-right chamber:** SS / Ss / ss
- **Bottom-left chamber:** SS / Ss / ss
- **Bottom-right chamber:** SS / Ss / ss

**Starting setup:** Top-left chamber: Ss; Top-right chamber: ss; Bottom-left chamber: Ss; Bottom-right chamber: ss

**A correct setup:** Top-left chamber: Ss; Top-right chamber: Ss; Bottom-left chamber: ss; Bottom-right chamber: ss

**When it works:** Both upper paths carry capital S. Both lower paths carry small s.

**Hints, one at a time:**

1. Compare the column labels.
2. Matching columns must make matching pairs in each row.
3. Use Ss twice above and ss twice below.

**Another way to picture it:** Stretch the row labels S and s all the way across both columns.

### The identical beach

Challenge (stage 4). Skill: Separate genotype and phenotype. ID: `echo-shells-l4`.

**Ralu says:** If every shell has a stripe, can you tell the pairs apart?

**Player instruction:** Left parent SS and right parent Ss. Forecast the striped and mixed shares.

- **Striped band (quarters of 4):** 0 to 4 in steps of 1
- **Mixed-pair Ss band (quarters of 4):** 0 to 4 in steps of 1

**Starting setup:** Striped band (quarters of 4): 4; Mixed-pair Ss band (quarters of 4): 4

**A correct setup:** Striped band (quarters of 4): 4; Mixed-pair Ss band (quarters of 4): 2

**When it works:** Certain stripes can hide different genotypes.

**Hints, one at a time:**

1. Every row supplies S.
2. Only one column supplies s.
3. Set 4 outside and 2 inside.

**Another way to picture it:** Lift the cover on the first column to compare SS with Ss.

### Two stripes and a surprise

Problem-solving mission (stage 5). Skill: Test family histories. ID: `echo-shells-l5`.

**Ralu says:** There’s a plain shell in the family. Where could both small letters have come from?

**Player instruction:** Both observed parents are striped. A plain hatchling was seen. Restore both parents and forecast stripes.

- **Left parent record:** SS / Ss / ss
- **Right parent record:** SS / Ss / ss
- **Striped forecast (quarters of 4):** 0 to 4 in steps of 1

**Starting setup:** Left parent record: SS; Right parent record: Ss; Striped forecast (quarters of 4): 4

**A correct setup:** Left parent record: Ss; Right parent record: Ss; Striped forecast (quarters of 4): 3

**When it works:** Each striped parent could pass on small s.

**Hints, one at a time:**

1. Plain means ss.
2. Each parent needs a stripe and a small s.
3. Set both to Ss and the band to 3.

**Another way to picture it:** Trace both small s letters backwards from the plain shell.

### The returning tide

Problem-solving mission (stage 5). Skill: Complete a cross. ID: `echo-shells-l6`.

**Ralu says:** The tide turned one rim around. Did it change the odds?

**Player instruction:** Rows s, S (reversed) and columns S, s. Rebuild every chamber from the new paths.

- **Top-left chamber:** SS / Ss / ss
- **Top-right chamber:** SS / Ss / ss
- **Bottom-left chamber:** SS / Ss / ss
- **Bottom-right chamber:** SS / Ss / ss

**Starting setup:** Top-left chamber: SS; Top-right chamber: Ss; Bottom-left chamber: Ss; Bottom-right chamber: ss

**A correct setup:** Top-left chamber: Ss; Top-right chamber: ss; Bottom-left chamber: SS; Bottom-right chamber: Ss

**When it works:** The positions changed. Three of the four possibilities still have stripes.

**Hints, one at a time:**

1. Read the left rim afresh.
2. The plain chamber is in the top row.
3. Fit Ss, ss, SS and Ss.

**Another way to picture it:** Follow the lower row S into column 1 (S) to get SS at bottom left.

### Three shells on the sand

Advanced mission (stage 6). Skill: Separate genotype and phenotype. ID: `echo-shells-l7`.

**Ralu says:** All three had stripes. Is the next one certain to match?

**Player instruction:** Parents are ss and Ss. Forecast one further hatchling despite 3 earlier striped shells.

- **Striped band (quarters of 4):** 0 to 4 in steps of 1
- **Mixed-pair Ss band (quarters of 4):** 0 to 4 in steps of 1

**Starting setup:** Striped band (quarters of 4): 3; Mixed-pair Ss band (quarters of 4): 3

**A correct setup:** Striped band (quarters of 4): 2; Mixed-pair Ss band (quarters of 4): 2

**When it works:** Each new hatchling still has a half chance of a stripe in this model.

**Hints, one at a time:**

1. One parent only supplies small s.
2. Half the crossings get a capital S.
3. Use 2 quarters on both bands.

**Another way to picture it:** Keep the 3 past observations separate from the 4 future possibilities.

### Ralu’s missing half

Final challenge (stage 7). Skill: Test family histories. ID: `echo-shells-l8`.

**Ralu says:** What can you work out about the other shell from mine?

**Player instruction:** The left parent was plain and Ralu is striped. Build a possible family and forecast stripes.

- **Left parent record:** SS / Ss / ss
- **Right parent record:** SS / Ss / ss
- **Striped forecast (quarters of 4):** 0 to 4 in steps of 1

**Starting setup:** Left parent record: ss; Right parent record: ss; Striped forecast (quarters of 4): 0

**A correct setup:** Left parent record: ss; Right parent record: SS; Striped forecast (quarters of 4): 4

**When it works:** Four striped chambers form a continuous spiral. In this family every possibility is striped (4/4).

**Hints, one at a time:**

1. Fix the plain parent first.
2. The other parent needs at least one capital S.
3. Try ss, Ss and 2 striped quarters (or ss, SS and 4).

**Another way to picture it:** Ralu must be Ss: small s from the plain parent, capital S from the unknown parent.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Turning pool

Challenge (stage 4). Skill: Complete a cross. ID: `echo-shells-r1`.

**Ralu says:** This time check the columns.

**Player instruction:** Rows s, s. Columns s, S. Restore every chamber.

- **Top-left chamber:** SS / Ss / ss
- **Top-right chamber:** SS / Ss / ss
- **Bottom-left chamber:** SS / Ss / ss
- **Bottom-right chamber:** SS / Ss / ss

**Starting setup:** Top-left chamber: Ss; Top-right chamber: ss; Bottom-left chamber: Ss; Bottom-right chamber: ss

**A correct setup:** Top-left chamber: ss; Top-right chamber: Ss; Bottom-left chamber: ss; Bottom-right chamber: Ss

**When it works:** The plain shells line up.

**Hints, one at a time:**

1. Trace downwards.
2. Both rows match.
3. Use ss then Ss on each row.

**Another way to picture it:** Highlight the first column: both labels are small s.

### Long strand

Challenge (stage 4). Skill: Separate genotype and phenotype. ID: `echo-shells-r2`.

**Ralu says:** Each parent can send only one letter type.

**Player instruction:** Use SS and ss to forecast stripes and mixed pairs.

- **Striped band (quarters of 4):** 0 to 4 in steps of 1
- **Mixed-pair Ss band (quarters of 4):** 0 to 4 in steps of 1

**Starting setup:** Striped band (quarters of 4): 4; Mixed-pair Ss band (quarters of 4): 0

**A correct setup:** Striped band (quarters of 4): 4; Mixed-pair Ss band (quarters of 4): 4

**When it works:** Every possibility is striped and mixed.

**Hints, one at a time:**

1. Trace one pair.
2. Every crossing is Ss.
3. Set both bands to 4.

**Another way to picture it:** Every crossing combines one S with one s.

### The old forecast

Challenge (stage 4). Skill: Test family histories. ID: `echo-shells-r3`.

**Ralu says:** This is a model forecast.

**Player instruction:** Both parents were striped. Plain was impossible and half the pairs were mixed. Restore records and striped share.

- **Left parent record:** SS / Ss / ss
- **Right parent record:** SS / Ss / ss
- **Striped forecast (quarters of 4):** 0 to 4 in steps of 1

**Starting setup:** Left parent record: Ss; Right parent record: Ss; Striped forecast (quarters of 4): 3

**A correct setup:** Left parent record: SS; Right parent record: Ss; Striped forecast (quarters of 4): 4

**When it works:** Either parent could hold the mixed pair.

**Hints, one at a time:**

1. Exclude ss offspring.
2. One parent always sends S.
3. Try SS, Ss and 4.

**Another way to picture it:** Compare 0 plain chambers (SS × Ss) with 1 plain chamber (Ss × Ss).

## Bonus mission

Unlocked when every skill is secure.

### Footprints at dawn

Bonus mission (stage 8). Skill: Test family histories. ID: `echo-shells-bonus`.

**Ralu says:** One more trail before the tide comes in.

**Player instruction:** The left parent is striped. A plain hatchling was seen. Rebuild the parents and forecast stripes.

- **Left parent record:** SS / Ss / ss
- **Right parent record:** SS / Ss / ss
- **Striped forecast (quarters of 4):** 0 to 4 in steps of 1

**Starting setup:** Left parent record: SS; Right parent record: ss; Striped forecast (quarters of 4): 4

**A correct setup:** Left parent record: Ss; Right parent record: ss; Striped forecast (quarters of 4): 2

**When it works:** One plain shell fits two different histories. With Ss × ss, two of four tracks are striped.

**Hints, one at a time:**

1. Trace ss backwards.
2. The striped left parent must be mixed.
3. Try Ss, ss and 2 (or Ss, Ss and 3).

**Another way to picture it:** Trace both recessive s letters back to each parent.

## Feedback for each misconception

- `l1-ss-same`: Both capital letters came from the same parent. Follow a column from the other one.
- `l2-two-striped`: Look at SS. Does it have the dominant allele?
- `l3-tally`: Your totals work. Follow the upper row all the way across.
- `l4-all-mixed`: The right parent sometimes sends a capital S. Look at what joins it.
- `l5-parent-ss`: This parent always supplies a capital S. The plain hatchling needs small s from both.
- `l6-top-ss`: The top ripple now carries a small s. Trace it before using a familiar pattern.
- `l7-past-sample`: Those three shells are past observations. Build the four possible pairings for the next one.
- `l8-both-plain`: Neither parent can supply the capital S in Ralu’s stripe.
- `r1-col`: The first column has no capital letter.
- `r2-homo`: The parents have matching copies within themselves. Their hatchling receives one from each.
- `r3-plain-possible`: Two mixed parents leave a plain possibility.
- `bonus-no-s`: Both parents must be able to supply small s.
- `cross-tally`: The counts match. Trace the marked chamber.
- `cross-read`: Read one letter from each rim.
- `band-striped`: Check the striped band. Count each of the four paths once.
- `band-mixed`: Check the mixed-pair band. Count each of the four paths once.
- `hist-parent`: This parent’s markings disagree with the record.
- `hist-possible`: The observed hatchling needs at least one possible path.
- `hist-forecast`: Test the forecast against all four paths.

## Rewards and recap

- **Shell Reader:** finish the mission.
- **Second Look:** solve a level after a test that did not work.
- **Tide Detective:** make every skill secure.
- One shoreline shell is collected for each level.

- Take one allele from each parent for every chamber in the Punnett square.
- Count all four paths once: SS and Ss are striped, only ss is plain.
- A single observed shell can fit more than one family history.
