# Bitwing Cinema

Generated from `../../packages/game-engine/bitwing-cinema.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Stop-motion film editor and binary calculator
- **Setting:** A travelling cinema at its final screening, where a gecko has slipped out of a damaged film and the last strip is blank.
- **Player role:** Film restorer
- **Guide:** Suli, the travelling cinema’s projectionist, who knows every click and rustle of the soundtrack
- **Mission:** Restore eight film frames with the five-shutter projector and give Piri a way back into the story.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> At the final screening a little gecko named Piri slipped out of a damaged film and is sitting on the lens.
>
> That shadow isn’t on the film. Piri has climbed into the projector!
>
> Repair the pictures and give Piri a way back into the story.

## Educational mapping

| Skill                      | Learning objective                                                                  | Mechanic                                                             | Evidence                                                                                  |
| -------------------------- | ----------------------------------------------------------------------------------- | -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Read and write five places | Encode and decode a five-place binary row, reading place values in both directions. | Turn over a strip, open individual shutters and label a canister.    | The projected bits and the decimal label identify the same row in its proper orientation. |
| Add two binary numbers     | Add two binary numbers and show which columns pass a carry.                         | Connect adjacent carry bridges and punch the output strip.           | Every exchange connects the correct columns and every remaining bit is recorded.          |
| Subtract binary numbers    | Subtract binary numbers, tracing a borrow across empty columns.                     | Split larger tokens over loan bridges to make change for a film cut. | The selected cut, all transfer paths and the remaining row agree.                         |

## Scene

A face-on brass shutter rail reads 16, 8, 4, 2, 1 from left to right. An open shutter is a bright square with a raised dot; a closed one is a dark recessed outline with slats, so the state reads without colour. Bridges are solid arcs with an arrow when connected (left for a carry, right for a loan) and broken dashed arcs when not. The projected film frame on the screen is a five-by-five pixel insert in an original illustrated still, with Piri the gecko, and every number is also printed as text.

## Levels

### Roof aerials

Tutorial (stage 2). Skill: Read and write five places. ID: `bitwing-cinema-l1`.

**Suli says:** This row has room for five windows. Can you get twenty-one out of them?

**Player instruction:** Open the shutters whose values make 21.

- **Output shutter 16:** Closed / Open
- **Output shutter 8:** Closed / Open
- **Output shutter 4:** Closed / Open
- **Output shutter 2:** Closed / Open
- **Output shutter 1:** Closed / Open

**Starting setup:** Output shutter 16: Closed; Output shutter 8: Closed; Output shutter 4: Closed; Output shutter 2: Closed; Output shutter 1: Closed

**A correct setup:** Output shutter 16: Open; Output shutter 8: Closed; Output shutter 4: Open; Output shutter 2: Closed; Output shutter 1: Open

**When it works:** Three aerials click up and lift Piri above the roof. The spaces matter. They keep four and one in place.

**Hints, one at a time:**

1. Find the largest weight that fits.
2. Sixteen leaves five.
3. Open sixteen, four and one.

**Another way to picture it:** The weights become five strips of unit squares beside an empty tray with twenty-one places.

### The single streetlamp

Guided exploration (stage 3). Skill: Add two binary numbers. ID: `bitwing-cinema-l2`.

**Suli says:** My lamp has gone out. I can hear two tokens rattling in one slot.

**Player instruction:** Mix the two strips. Connect every exchange and punch the final row.

- **Output shutter 16:** Closed / Open
- **Output shutter 8:** Closed / Open
- **Output shutter 4:** Closed / Open
- **Output shutter 2:** Closed / Open
- **Output shutter 1:** Closed / Open
- **Carry bridge: 8s to 16s:** Not connected / Connected
- **Carry bridge: 4s to 8s:** Not connected / Connected
- **Carry bridge: 2s to 4s:** Not connected / Connected
- **Carry bridge: 1s to 2s:** Not connected / Connected

**Starting setup:** Output shutter 16: Closed; Output shutter 8: Closed; Output shutter 4: Open; Output shutter 2: Closed; Output shutter 1: Closed; Carry bridge: 8s to 16s: Not connected; Carry bridge: 4s to 8s: Not connected; Carry bridge: 2s to 4s: Not connected; Carry bridge: 1s to 2s: Not connected

**A correct setup:** Output shutter 16: Closed; Output shutter 8: Open; Output shutter 4: Closed; Output shutter 2: Closed; Output shutter 1: Closed; Carry bridge: 8s to 16s: Not connected; Carry bridge: 4s to 8s: Connected; Carry bridge: 2s to 4s: Connected; Carry bridge: 1s to 2s: Not connected

**When it works:** The lamp rises with two small clacks. One trade started another.

**Hints, one at a time:**

1. Start where two tokens meet.
2. Follow the new four.
3. Join two to four and four to eight. Open only eight.

**Another way to picture it:** Each pair of counters moves over its bridge in its own numbered still.

### The backwards sign

Challenge (stage 4). Skill: Read and write five places. ID: `bitwing-cinema-l3`.

**Suli says:** Piri can read this shop sign from inside the film. We need to read it from our seats.

**Player instruction:** Restore the front row and choose its decimal canister label.

- **Output shutter 16:** Closed / Open
- **Output shutter 8:** Closed / Open
- **Output shutter 4:** Closed / Open
- **Output shutter 2:** Closed / Open
- **Output shutter 1:** Closed / Open
- **Canister label:** 0 to 31 in steps of 1

**Starting setup:** Output shutter 16: Closed; Output shutter 8: Open; Output shutter 4: Open; Output shutter 2: Closed; Output shutter 1: Open; Canister label: 13

**A correct setup:** Output shutter 16: Open; Output shutter 8: Closed; Output shutter 4: Open; Output shutter 2: Open; Output shutter 1: Closed; Canister label: 22

**When it works:** The shop blind rolls up with a soft zip. The one nearest us on the right ended up in the sixteens place.

**Hints, one at a time:**

1. The outer shutters exchange places.
2. The centre stays put.
3. Use 10110 and twenty-two.

**Another way to picture it:** Matching marks appear on the same two ends of the strip in both views.

### The bell tower

Challenge (stage 4). Skill: Add two binary numbers. ID: `bitwing-cinema-l4`.

**Suli says:** The little bell is caught in the middle of the mechanism.

**Player instruction:** Mix both strips and let every pair travel as far as it needs to.

- **Output shutter 16:** Closed / Open
- **Output shutter 8:** Closed / Open
- **Output shutter 4:** Closed / Open
- **Output shutter 2:** Closed / Open
- **Output shutter 1:** Closed / Open
- **Carry bridge: 8s to 16s:** Not connected / Connected
- **Carry bridge: 4s to 8s:** Not connected / Connected
- **Carry bridge: 2s to 4s:** Not connected / Connected
- **Carry bridge: 1s to 2s:** Not connected / Connected

**Starting setup:** Output shutter 16: Closed; Output shutter 8: Open; Output shutter 4: Open; Output shutter 2: Open; Output shutter 1: Open; Carry bridge: 8s to 16s: Not connected; Carry bridge: 4s to 8s: Not connected; Carry bridge: 2s to 4s: Not connected; Carry bridge: 1s to 2s: Not connected

**A correct setup:** Output shutter 16: Open; Output shutter 8: Closed; Output shutter 4: Closed; Output shutter 2: Closed; Output shutter 1: Open; Carry bridge: 8s to 16s: Connected; Carry bridge: 4s to 8s: Connected; Carry bridge: 2s to 4s: Connected; Carry bridge: 1s to 2s: Not connected

**When it works:** The two outer pixels lift a bell on a thread with one tap. The ones place kept its single token.

**Hints, one at a time:**

1. Leave the lone one alone.
2. Start at two. Check the next two landings.
3. Connect two to four to eight to sixteen. Open sixteen and one.

**Another way to picture it:** The two strips line up over a see-through row for incoming tokens.

### Change for the tram

Problem-solving mission (stage 5). Skill: Subtract binary numbers. ID: `bitwing-cinema-l5`.

**Suli says:** I have one sixteen. The tram needs three units of film.

**Player instruction:** Split the larger token, remove three and punch what stays.

- **Output shutter 16:** Closed / Open
- **Output shutter 8:** Closed / Open
- **Output shutter 4:** Closed / Open
- **Output shutter 2:** Closed / Open
- **Output shutter 1:** Closed / Open
- **Loan bridge: 16s to 8s:** Not connected / Connected
- **Loan bridge: 8s to 4s:** Not connected / Connected
- **Loan bridge: 4s to 2s:** Not connected / Connected
- **Loan bridge: 2s to 1s:** Not connected / Connected

**Starting setup:** Output shutter 16: Closed; Output shutter 8: Open; Output shutter 4: Open; Output shutter 2: Open; Output shutter 1: Open; Loan bridge: 16s to 8s: Connected; Loan bridge: 8s to 4s: Connected; Loan bridge: 4s to 2s: Connected; Loan bridge: 2s to 1s: Connected

**A correct setup:** Output shutter 16: Closed; Output shutter 8: Open; Output shutter 4: Open; Output shutter 2: Closed; Output shutter 1: Open; Loan bridge: 16s to 8s: Connected; Loan bridge: 8s to 4s: Connected; Loan bridge: 4s to 2s: Connected; Loan bridge: 2s to 1s: Connected

**When it works:** The boarding ramp drops with a hollow thump. One, four and eight remain.

**Hints, one at a time:**

1. Find the first place with a token.
2. Pass change down all four bridges.
3. Keep eight, four and one.

**Another way to picture it:** A sixteen-unit bar breaks into halves again and again, and the two paid pieces are crossed out.

### A scratch through the station flag

Problem-solving mission (stage 5). Skill: Read and write five places. ID: `bitwing-cinema-l6`.

**Suli says:** I can see the signal through a scratch. Can the canister record settle this?

**Player instruction:** Restore the front, resolve the middle shutter and label the film.

- **Output shutter 16:** Closed / Open
- **Output shutter 8:** Closed / Open
- **Output shutter 4:** Closed / Open
- **Output shutter 2:** Closed / Open
- **Output shutter 1:** Closed / Open
- **Canister label:** 0 to 31 in steps of 1

**Starting setup:** Output shutter 16: Open; Output shutter 8: Open; Output shutter 4: Closed; Output shutter 2: Open; Output shutter 1: Closed; Canister label: 26

**A correct setup:** Output shutter 16: Open; Output shutter 8: Open; Output shutter 4: Open; Output shutter 2: Open; Output shutter 1: Closed; Canister label: 30

**When it works:** The flag snaps open with a canvas rustle. Four was the difference between the two versions.

**Hints, one at a time:**

1. Reverse only the positions you know.
2. Compare the two values with the shelf limits.
3. Open the four as well. Choose thirty.

**Another way to picture it:** The two possible rows sit above a number line with the permitted shelf shaded.

### Three in one slot

Advanced mission (stage 6). Skill: Add two binary numbers. ID: `bitwing-cinema-l7`.

**Suli says:** Listen. I heard the bridge lift four times. Why is the signal still missing?

**Player instruction:** Mix both rows. Keep any token left over after the final pair travels.

- **Output shutter 16:** Closed / Open
- **Output shutter 8:** Closed / Open
- **Output shutter 4:** Closed / Open
- **Output shutter 2:** Closed / Open
- **Output shutter 1:** Closed / Open
- **Carry bridge: 8s to 16s:** Not connected / Connected
- **Carry bridge: 4s to 8s:** Not connected / Connected
- **Carry bridge: 2s to 4s:** Not connected / Connected
- **Carry bridge: 1s to 2s:** Not connected / Connected

**Starting setup:** Output shutter 16: Open; Output shutter 8: Closed; Output shutter 4: Closed; Output shutter 2: Closed; Output shutter 1: Closed; Carry bridge: 8s to 16s: Connected; Carry bridge: 4s to 8s: Connected; Carry bridge: 2s to 4s: Connected; Carry bridge: 1s to 2s: Connected

**A correct setup:** Output shutter 16: Open; Output shutter 8: Open; Output shutter 4: Closed; Output shutter 2: Closed; Output shutter 1: Closed; Carry bridge: 8s to 16s: Connected; Carry bridge: 4s to 8s: Connected; Carry bridge: 2s to 4s: Connected; Carry bridge: 1s to 2s: Connected

**When it works:** The signal rises with a pulley squeak. Three means send one and leave one.

**Hints, one at a time:**

1. Count arrivals as well as originals.
2. Three eights fill one pair and leave one eight.
3. Keep sixteen and eight. Connect all four bridges.

**Another way to picture it:** Three discs in the eights column are grouped into a bracketed pair and one separate disc.

### The director’s cut

Final challenge (stage 7). Skill: Subtract binary numbers. ID: `bitwing-cinema-l8`.

**Suli says:** We have enough film for either ending. The cut you make decides where Piri goes.

**Player instruction:** Choose a negative. Connect its loans and punch the row left after the cut.

- **Negative:** Arch (00111) / Tram (01010)
- **Output shutter 16:** Closed / Open
- **Output shutter 8:** Closed / Open
- **Output shutter 4:** Closed / Open
- **Output shutter 2:** Closed / Open
- **Output shutter 1:** Closed / Open
- **Loan bridge: 16s to 8s:** Not connected / Connected
- **Loan bridge: 8s to 4s:** Not connected / Connected
- **Loan bridge: 4s to 2s:** Not connected / Connected
- **Loan bridge: 2s to 1s:** Not connected / Connected

**Starting setup:** Negative: Arch (00111); Output shutter 16: Closed; Output shutter 8: Open; Output shutter 4: Open; Output shutter 2: Open; Output shutter 1: Closed; Loan bridge: 16s to 8s: Not connected; Loan bridge: 8s to 4s: Connected; Loan bridge: 4s to 2s: Connected; Loan bridge: 2s to 1s: Connected

**A correct setup:** Negative: Arch (00111); Output shutter 16: Open; Output shutter 8: Closed; Output shutter 4: Closed; Output shutter 2: Closed; Output shutter 1: Open; Loan bridge: 16s to 8s: Not connected; Loan bridge: 8s to 4s: Connected; Loan bridge: 4s to 2s: Connected; Loan bridge: 2s to 1s: Connected

**When it works:** The film runs again and Piri finds a way out of the picture.

**Hints, one at a time:**

1. Which is the smallest place your cut needs?
2. Arch borrows down to one. Tram stops at two but needs another eight.
3. For Arch split eight down to one and leave sixteen and one. For Tram use the three left bridges and leave eight, four and two.

**Another way to picture it:** The chosen negative separates into paid and remaining bars under the stock.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Market flag

Challenge (stage 4). Skill: Read and write five places. ID: `bitwing-cinema-r1`.

**Suli says:** The label ends in five.

**Player instruction:** Turn over 100?1 and find a decimal label ending in five.

- **Output shutter 16:** Closed / Open
- **Output shutter 8:** Closed / Open
- **Output shutter 4:** Closed / Open
- **Output shutter 2:** Closed / Open
- **Output shutter 1:** Closed / Open
- **Canister label:** 0 to 31 in steps of 1

**Starting setup:** Output shutter 16: Open; Output shutter 8: Closed; Output shutter 4: Closed; Output shutter 2: Closed; Output shutter 1: Open; Canister label: 17

**A correct setup:** Output shutter 16: Open; Output shutter 8: Open; Output shutter 4: Closed; Output shutter 2: Closed; Output shutter 1: Open; Canister label: 25

**When it works:** The flag is facing us.

**Hints, one at a time:**

1. Track the question mark.
2. Compare seventeen with seventeen plus eight.
3. Choose 11001 and twenty-five.

**Another way to picture it:** The two front weights sit under the two possible flag rows.

### Popcorn cart

Challenge (stage 4). Skill: Add two binary numbers. ID: `bitwing-cinema-r2`.

**Suli says:** Two scoops are meeting.

**Player instruction:** Mix 00111 and 00101.

- **Output shutter 16:** Closed / Open
- **Output shutter 8:** Closed / Open
- **Output shutter 4:** Closed / Open
- **Output shutter 2:** Closed / Open
- **Output shutter 1:** Closed / Open
- **Carry bridge: 8s to 16s:** Not connected / Connected
- **Carry bridge: 4s to 8s:** Not connected / Connected
- **Carry bridge: 2s to 4s:** Not connected / Connected
- **Carry bridge: 1s to 2s:** Not connected / Connected

**Starting setup:** Output shutter 16: Closed; Output shutter 8: Open; Output shutter 4: Closed; Output shutter 2: Closed; Output shutter 1: Closed; Carry bridge: 8s to 16s: Not connected; Carry bridge: 4s to 8s: Connected; Carry bridge: 2s to 4s: Connected; Carry bridge: 1s to 2s: Connected

**A correct setup:** Output shutter 16: Closed; Output shutter 8: Open; Output shutter 4: Open; Output shutter 2: Closed; Output shutter 1: Closed; Carry bridge: 8s to 16s: Not connected; Carry bridge: 4s to 8s: Connected; Carry bridge: 2s to 4s: Connected; Carry bridge: 1s to 2s: Connected

**When it works:** The cart rolls again.

**Hints, one at a time:**

1. Start with the two ones.
2. The fours column receives a third token.
3. Connect one through eight and open eight and four.

**Another way to picture it:** The spare four waits beside the outgoing pair.

### Ticket punch

Challenge (stage 4). Skill: Subtract binary numbers. ID: `bitwing-cinema-r3`.

**Suli says:** Borrow only where the cut needs it.

**Player instruction:** Take 01001 from 10101.

- **Output shutter 16:** Closed / Open
- **Output shutter 8:** Closed / Open
- **Output shutter 4:** Closed / Open
- **Output shutter 2:** Closed / Open
- **Output shutter 1:** Closed / Open
- **Loan bridge: 16s to 8s:** Not connected / Connected
- **Loan bridge: 8s to 4s:** Not connected / Connected
- **Loan bridge: 4s to 2s:** Not connected / Connected
- **Loan bridge: 2s to 1s:** Not connected / Connected

**Starting setup:** Output shutter 16: Closed; Output shutter 8: Open; Output shutter 4: Open; Output shutter 2: Closed; Output shutter 1: Closed; Loan bridge: 16s to 8s: Connected; Loan bridge: 8s to 4s: Connected; Loan bridge: 4s to 2s: Connected; Loan bridge: 2s to 1s: Connected

**A correct setup:** Output shutter 16: Closed; Output shutter 8: Open; Output shutter 4: Open; Output shutter 2: Closed; Output shutter 1: Closed; Loan bridge: 16s to 8s: Connected; Loan bridge: 8s to 4s: Not connected; Loan bridge: 4s to 2s: Not connected; Loan bridge: 2s to 1s: Not connected

**When it works:** One exchange was enough.

**Hints, one at a time:**

1. Compare corresponding bits.
2. Only eight is short.
3. Split sixteen once. Keep eight and four.

**Another way to picture it:** The paid one sits beside the loan from sixteen.

## Bonus mission

Unlocked when every skill is secure.

### Night or noon

Bonus mission (stage 8). Skill: Subtract binary numbers. ID: `bitwing-cinema-bonus`.

**Suli says:** Choose the light for the credits.

**Player instruction:** From 10100 cut either 00101 for Night or 01000 for Noon.

- **Negative:** Night (00101) / Noon (01000)
- **Output shutter 16:** Closed / Open
- **Output shutter 8:** Closed / Open
- **Output shutter 4:** Closed / Open
- **Output shutter 2:** Closed / Open
- **Output shutter 1:** Closed / Open
- **Loan bridge: 16s to 8s:** Not connected / Connected
- **Loan bridge: 8s to 4s:** Not connected / Connected
- **Loan bridge: 4s to 2s:** Not connected / Connected
- **Loan bridge: 2s to 1s:** Not connected / Connected

**Starting setup:** Negative: Night (00101); Output shutter 16: Closed; Output shutter 8: Open; Output shutter 4: Open; Output shutter 2: Closed; Output shutter 1: Closed; Loan bridge: 16s to 8s: Connected; Loan bridge: 8s to 4s: Not connected; Loan bridge: 4s to 2s: Not connected; Loan bridge: 2s to 1s: Not connected

**A correct setup:** Negative: Night (00101); Output shutter 16: Closed; Output shutter 8: Open; Output shutter 4: Open; Output shutter 2: Open; Output shutter 1: Open; Loan bridge: 16s to 8s: Connected; Loan bridge: 8s to 4s: Connected; Loan bridge: 4s to 2s: Connected; Loan bridge: 2s to 1s: Connected

**When it works:** The credits have their own sky.

**Hints, one at a time:**

1. Begin at the ones end.
2. Night needs a one and then a four. Noon needs just an eight.
3. Night uses every bridge and leaves fifteen. Noon uses the leftmost and leaves twelve.

**Another way to picture it:** The paid pieces line up under the selected card.

## Feedback for each misconception

- `carry-missing`: A pair is waiting here.
- `carry-extra`: There are fewer than two to send.
- `borrow-missing`: This column owes more than it has.
- `borrow-extra`: This place can already pay.
- `output`: Compare the weight at the first different shutter.
- `label`: Add just the weights of the open shutters.
- `bit-l1-heavy`: Three shutters are open, but those three weigh twenty-eight. Which two smaller weights would go with sixteen?
- `bit-l2-second`: The new four has landed beside another four. They need a second bridge.
- `bit-l3-back`: Thirteen describes the back view. Track the notch as you turn the strip over.
- `bit-l4-lone`: Only one strip brought a one to that column. A lone token stays.
- `bit-l4-occupied`: Lighting every occupied place loses the value of the pairs.
- `bit-l5-two`: That pays just one. The cut also takes a two.
- `bit-l5-short`: An empty column has to borrow before it can lend.
- `bit-l6-shelf`: This version would sit outside the labelled shelf. How much does the covered square add?
- `bit-l7-spare`: One of the three eights is still on the landing. Which shutter records it?
- `bit-l8-path`: The result fits. Follow the loans for the negative you actually chose.
- `bit-r1-hidden`: That label would end in seven. The hidden place is eight from the front.
- `bit-r2-spare`: How many fours are there after the delivery?
- `bit-r3-one`: You already have a one to pay with.

## Rewards and recap

- **Film Restorer:** finish the mission.
- **Second Take:** solve a level after a test that did not work.
- **Projectionist:** make every skill secure.
- One film still is collected for each level.

- Read the places from the front: sixteen, eight, four, two, one, and keep every zero in its place.
- Trade two for one on the way up: a pair in one column becomes one token in the next, and three leave one behind.
- Split one into two on the way down: an empty column borrows before it can lend.
