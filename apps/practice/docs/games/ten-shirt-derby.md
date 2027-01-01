# The Ten-Shirt Derby

Generated from `../../packages/game-engine/ten-shirt-derby.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Overhead tactical atom puzzle
- **Setting:** Two football clubs sharing a pitch where both yards aim for ten electron shirts
- **Player role:** Coach of both clubs
- **Guide:** Avi, Team captain in a reversible striped jersey holding a tactics clipboard.
- **Mission:** Draft neutral nuclei, pass electrons so both sides reach 10, predict the right club’s charge and swap isotopes cleanly.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> We’ve tried beating each other. What happens if both sides finish with ten?
>
> Build the clubs, pass the electrons and explain what stays the same when the captain changes.

## Educational mapping

| Skill                 | Learning objective                                                        | Mechanic                                                        | Evidence                                   |
| --------------------- | ------------------------------------------------------------------------- | --------------------------------------------------------------- | ------------------------------------------ |
| Build a neutral model | Match protons to atomic number Z and protons + neutrons to mass number A. | Place proton (+) and neutron (0) counters in the centre circle. | Two independent drafts (L3 and L6).        |
| Account for charge    | Transfer electrons so both yards hold 10 and calculate charge = p − e.    | Choose pass direction, count (1–3) and right club charge flag.  | Two independent passes (L4 and L7).        |
| Identify isotopes     | Swap an atom with an isotope (same Z, different A) before transferring.   | Choose the substitute card and complete the pass.               | Two independent substitutions (L5 and L8). |

## Scene

Overhead pitch tactics board in stadium green with chalk halfway line, nucleus discs (+ and 0), electron shirt tally rows, and element reference strip.

## Levels

### The first eight

Tutorial (stage 2). Skill: Build a neutral model. ID: `ten-shirt-derby-l1`.

**Avi says:** Oxygen brought a whole squad. Only some wear the plus sign.

**Player instruction:** Build neutral O-16. Place the protons and neutrons.

- **Protons (+):** 6 to 13 in steps of 1
- **Neutrons (0):** 0 to 27 in steps of 1

**Starting setup:** Protons (+): 6; Neutrons (0): 6

**A correct setup:** Protons (+): 8; Neutrons (0): 8

**When it works:** Eight plus eight in the middle, eight shirts outside.

**Hints, one at a time:**

1. Read oxygen’s crest (Z = 8).
2. Eight places are already taken by protons.
3. Fit eight protons and eight neutrons.

**Another way to picture it:** A 16-place tray shows 8 occupied proton slots and 8 remaining neutron slots.

### One spare shirt

Guided exploration (stage 3). Skill: Account for charge. ID: `ten-shirt-derby-l2`.

**Avi says:** The right side is one short. What will the extra shirt do to its charge?

**Player instruction:** Left Na-23, right F-19. Give both clubs ten electrons and predict the right charge.

- **Pass direction:** Right → / ← Left
- **Electrons passed:** 1 to 3 in steps of 1
- **Right club charge:** -3 to 3 in steps of 1

**Starting setup:** Pass direction: Right →; Electrons passed: 1; Right club charge: 1

**A correct setup:** Pass direction: Right →; Electrons passed: 1; Right club charge: -1

**When it works:** They gained one negative charge. The other side lost one.

**Hints, one at a time:**

1. Find the larger team.
2. Send one from eleven to nine.
3. Choose Right, one, minus one.

**Another way to picture it:** Pair nine protons with nine electrons on the right; one negative shirt stands alone.

### The captain’s number

Challenge (stage 4). Skill: Build a neutral model. ID: `ten-shirt-derby-l3`.

**Avi says:** The runners still know who they play for.

**Player instruction:** Rebuild this neutral nucleus: 11 electrons, A = 23.

- **Protons (+):** 6 to 13 in steps of 1
- **Neutrons (0):** 0 to 27 in steps of 1

**Starting setup:** Protons (+): 12; Neutrons (0): 11

**A correct setup:** Protons (+): 11; Neutrons (0): 12

**When it works:** Sodium. Eleven decided the name.

**Hints, one at a time:**

1. Use the word neutral.
2. Place eleven positive counters first.
3. Set eleven protons and twelve neutrons.

**Another way to picture it:** Match each of the 11 shirts to one proton before adding neutrons.

### Turn the pitch

Challenge (stage 4). Skill: Account for charge. ID: `ten-shirt-derby-l4`.

**Avi says:** The club with spare shirts is on your right today.

**Player instruction:** Left O-16 faces right Mg-24. Make ten each. Call the charge of magnesium after the pass.

- **Pass direction:** Right → / ← Left
- **Electrons passed:** 1 to 3 in steps of 1
- **Right club charge:** -3 to 3 in steps of 1

**Starting setup:** Pass direction: Right →; Electrons passed: 2; Right club charge: -2

**A correct setup:** Pass direction: ← Left; Electrons passed: 2; Right club charge: 2

**When it works:** Magnesium still has twelve protons.

**Hints, one at a time:**

1. Compare eight with twelve.
2. Magnesium sends two.
3. Set Left, two, plus two.

**Another way to picture it:** Bracket the two unmatched positive discs left on the right.

### A heavier captain

Problem-solving mission (stage 5). Skill: Identify isotopes. ID: `ten-shirt-derby-l5`.

**Avi says:** The new captain must keep our name and add one to the mass number.

**Player instruction:** Left O-16 faces right Mg-24. Replace O-16 with its isotope 1 mass unit higher. Make ten each and call the right charge.

- **Substitute card (left club):** N-15 / O-16 / O-17 / O-18 / F-19 / Ne-20 / Mg-24 / Mg-25 / Mg-26
- **Pass direction:** Right → / ← Left
- **Electrons passed:** 1 to 3 in steps of 1
- **Right club charge:** -3 to 3 in steps of 1

**Starting setup:** Substitute card (left club): F-19; Pass direction: ← Left; Electrons passed: 1; Right club charge: 1

**A correct setup:** Substitute card (left club): O-17; Pass direction: ← Left; Electrons passed: 2; Right club charge: 2

**When it works:** Same transfer. A different nucleus.

**Hints, one at a time:**

1. Keep eight protons.
2. Add one neutron, then look at the shirts.
3. Pick O-17, Left, two, plus two.

**Another way to picture it:** Compare O-16 and O-17 side by side: one extra neutral disc.

### The unsigned sheet

Problem-solving mission (stage 5). Skill: Build a neutral model. ID: `ten-shirt-derby-l6`.

**Avi says:** There is one more neutron than proton.

**Player instruction:** Build the nucleus of a neutral atom with mass number 25 and one more neutron than proton.

- **Protons (+):** 6 to 13 in steps of 1
- **Neutrons (0):** 0 to 27 in steps of 1

**Starting setup:** Protons (+): 13; Neutrons (0): 12

**A correct setup:** Protons (+): 12; Neutrons (0): 13

**When it works:** Mg-25. Our mystery player can keep the old crest.

**Hints, one at a time:**

1. Set aside one neutron.
2. Split the remaining 24 equally.
3. Place twelve protons and thirteen neutrons.

**Another way to picture it:** Twelve paired slots plus one spare striped neutron slot.

### Three abreast

Advanced mission (stage 6). Skill: Account for charge. ID: `ten-shirt-derby-l7`.

**Avi says:** Read the small crest numbers before you count a single shirt.

**Player instruction:** Left Al-27 faces right N-14. Finish with ten each. Predict nitrogen’s charge.

- **Pass direction:** Right → / ← Left
- **Electrons passed:** 1 to 3 in steps of 1
- **Right club charge:** -3 to 3 in steps of 1

**Starting setup:** Pass direction: ← Left; Electrons passed: 3; Right club charge: 3

**A correct setup:** Pass direction: Right →; Electrons passed: 3; Right club charge: -3

**When it works:** Seven protons still hold the nitrogen crest.

**Hints, one at a time:**

1. Read aluminium (13) and nitrogen (7) on the strip.
2. Thirteen can supply all three gaps.
3. Set Right, three, minus three.

**Another way to picture it:** Line up 13 and 7 opposite two target rows of 10.

### Pick the home end

Final challenge (stage 7). Skill: Identify isotopes. ID: `ten-shirt-derby-l8`.

**Avi says:** I can wear either crest. My substitute must be two mass numbers heavier.

**Player instruction:** Pick the home end. Change the left captain to an isotope 2 higher, finish with ten each and predict the charge on the right.

- **Home end:** Terrace (Mg-24 vs O-16) / Tunnel (O-16 vs Mg-24)
- **Substitute card (left club):** N-15 / O-16 / O-17 / O-18 / F-19 / Ne-20 / Mg-24 / Mg-25 / Mg-26
- **Pass direction:** Right → / ← Left
- **Electrons passed:** 1 to 3 in steps of 1
- **Right club charge:** -3 to 3 in steps of 1

**Starting setup:** Home end: Terrace (Mg-24 vs O-16); Substitute card (left club): Mg-25; Pass direction: Right →; Electrons passed: 2; Right club charge: -2

**A correct setup:** Home end: Terrace (Mg-24 vs O-16); Substitute card (left club): Mg-26; Pass direction: Right →; Electrons passed: 2; Right club charge: -2

**When it works:** Terrace sends a rustling scarf wave from left to right. Oxygen received the pass! (Right flag: −2.)

**Hints, one at a time:**

1. Keep the left Z and add two to A.
2. Electrons move from twelve to eight.
3. Terrace uses Mg-26, Right, two, −2. Tunnel uses O-18, Left, two, +2.

**Another way to picture it:** Keep the left proton count fixed and check the right club’s charge flag.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Neon bibs

Challenge (stage 4). Skill: Build a neutral model. ID: `ten-shirt-derby-r1`.

**Avi says:** Two spare striped discs.

**Player instruction:** Build A = 22 with two more neutrons than protons.

- **Protons (+):** 6 to 13 in steps of 1
- **Neutrons (0):** 0 to 27 in steps of 1

**Starting setup:** Protons (+): 11; Neutrons (0): 11

**A correct setup:** Protons (+): 10; Neutrons (0): 12

**When it works:** Neon has its ten.

**Hints, one at a time:**

1. Remove two first.
2. Make ten pairs.
3. Set ten protons and twelve neutrons.

**Another way to picture it:** Ten paired proton-neutron slots plus two extra striped neutron slots.

### Reverse sprint

Challenge (stage 4). Skill: Account for charge. ID: `ten-shirt-derby-r2`.

**Avi says:** Fluorine has moved to the left.

**Player instruction:** Left F-19, right Na-23. Finish ten each and call sodium’s charge.

- **Pass direction:** Right → / ← Left
- **Electrons passed:** 1 to 3 in steps of 1
- **Right club charge:** -3 to 3 in steps of 1

**Starting setup:** Pass direction: Right →; Electrons passed: 1; Right club charge: 1

**A correct setup:** Pass direction: ← Left; Electrons passed: 1; Right club charge: 1

**When it works:** Sodium is positive.

**Hints, one at a time:**

1. Find the team with eleven.
2. Send a single shirt left.
3. Use Left, one, plus one.

**Another way to picture it:** Highlight the one unmatched proton on the right after the transfer.

### New number

Challenge (stage 4). Skill: Identify isotopes. ID: `ten-shirt-derby-r3`.

**Avi says:** Nitrogen is changing captain.

**Player instruction:** Left N-14, right Al-27. Replace nitrogen with its isotope one higher, make ten each and call aluminium’s charge.

- **Substitute card (left club):** N-15 / O-16 / O-17 / O-18 / F-19 / Ne-20 / Mg-24 / Mg-25 / Mg-26
- **Pass direction:** Right → / ← Left
- **Electrons passed:** 1 to 3 in steps of 1
- **Right club charge:** -3 to 3 in steps of 1

**Starting setup:** Substitute card (left club): O-16; Pass direction: ← Left; Electrons passed: 2; Right club charge: 2

**A correct setup:** Substitute card (left club): N-15; Pass direction: ← Left; Electrons passed: 3; Right club charge: 3

**When it works:** The new captain needed the same three.

**Hints, one at a time:**

1. Hold seven protons.
2. The new mass number is fifteen.
3. Use N-15, Left, three, plus three.

**Another way to picture it:** Pin seven positive discs in the nitrogen circle.

## Bonus mission

Unlocked when every skill is secure.

### Return shirts

Bonus mission (stage 8). Skill: Identify isotopes. ID: `ten-shirt-derby-bonus`.

**Avi says:** Give the first captains a lap of honour.

**Player instruction:** Choose Terrace (Mg-26 vs O-16) or Tunnel (O-18 vs Mg-24). Make the left captain 2 mass numbers lighter, play to ten each and call the right charge.

- **Home end:** Terrace (Mg-26 vs O-16) / Tunnel (O-18 vs Mg-24)
- **Substitute card (left club):** N-15 / O-16 / O-17 / O-18 / F-19 / Ne-20 / Mg-24 / Mg-25 / Mg-26
- **Pass direction:** Right → / ← Left
- **Electrons passed:** 1 to 3 in steps of 1
- **Right club charge:** -3 to 3 in steps of 1

**Starting setup:** Home end: Tunnel (O-18 vs Mg-24); Substitute card (left club): O-17; Pass direction: ← Left; Electrons passed: 2; Right club charge: 2

**A correct setup:** Home end: Terrace (Mg-26 vs O-16); Substitute card (left club): Mg-24; Pass direction: Right →; Electrons passed: 2; Right club charge: -2

**When it works:** Two flags fold with a rustle. Both captains are back: Mg-24 passed 2 to O-16 (right flag −2).

**Hints, one at a time:**

1. Keep Z fixed.
2. Start at 26 or 18 and subtract two.
3. Use Mg-24, Right, two, −2 on Terrace or O-16, Left, two, +2 in Tunnel.

**Another way to picture it:** Outline the two departing neutron counters.

## Feedback for each misconception

- `l1-mass-neutrons`: Sixteen counts both kinds of centre disc.
- `l2-sign`: Count the signs on the arriving shirts. Gaining a negative shirt lowers the charge.
- `l3-swap`: Your total fits. A neutral team must have just as many protons as shirts.
- `l4-recv-flag`: You called the receiving club. The right club gave shirts away.
- `l5-extra-n`: Oxygen fits. Count the extra neutrons again.
- `l6-swap`: Put the spare disc in the neutral row.
- `l7-short`: Compare seven with ten. Every gap needs one electron.
- `l8-one-n`: You kept the crest but added only one neutron.
- `r1-equal`: Equal halves leave no spare neutrons.
- `r2-dir`: The eleven-shirt club needs to give a shirt away.
- `r3-element`: A new element would change the crest.
- `bonus-mass`: Remove two from the mass number and leave the crest alone.
- `draft-p`: Check the club’s proton count or the clue about the extra neutrons.
- `draft-mass`: Add only the centre discs.
- `switch-element`: That crest changes the element.
- `switch-mass`: Keep the crest and check the difference in mass numbers.
- `pass-dir`: Send from the larger squad.
- `pass-count`: Count the gaps to ten.
- `pass-flag`: On the right, subtract shirts from protons.

## Rewards and recap

- **Joint Champions:** finish the mission.
- **Tactical Rethink:** solve a level after a test that did not work.
- **Particle Coach:** make every skill secure.
- One tactics diagram is collected for each level.

- Protons decide the element’s crest (atomic number Z).
- Neutrons distinguish isotopes of the same element (changing mass number A).
- Losing electrons makes the charge more positive; gaining them makes it more negative.
