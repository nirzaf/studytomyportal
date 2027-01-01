# Parcel Zero

Generated from `../../packages/game-engine/parcel-zero.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** A deduction game in a floating parcel depot
- **Setting:** A floating parcel depot where the label ZERO has appeared over two different lockers, although a single travelling sketchbook was sent.
- **Player role:** Apprentice dispatcher
- **Guide:** Ravi, the apprentice dispatcher who watched the double label appear and refuses to trust a feeling
- **Mission:** Finish eight files to discover the difference between the receipt’s shared routing mark and a unique delivery address.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> One parcel. Two labels. I’ve got a feeling about the roof, but a feeling won’t do.
>
> A single travelling sketchbook was sent. Did it somehow arrive twice?
>
> Read the earlier records. Keep every route that still fits.

## Educational mapping

| Skill                          | Learning objective                                                       | Mechanic                                                       | Evidence                                                                                                |
| ------------------------------ | ------------------------------------------------------------------------ | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Read for evidence              | Distinguish a record from speculation.                                   | Fold away routes contradicted by the text.                     | The open branches are exactly those compatible with the whole record.                                   |
| Choose the strength of a claim | Express what is possible, necessary or ruled out.                        | Pin a record to a locker and turn a modal dial.                | The specific sentence and its supporting record meet the brief.                                         |
| Preserve alternatives          | Build a defensible claim while keeping alternative explanations visible. | Send a test parcel from the surviving map and attach a report. | The map is complete, the named route fits the task and the wording reflects the remaining alternatives. |

## Scene

A noir locker-room investigation board in a floating depot: solid lines for records, a pencil texture for guesses, square stamps on verified entries and both surviving routes always visible beside the route under inspection. Comparing endings traces the other deck and can add a clearly hypothetical deck record; the design challenge asks for a fair clue of two positive records.

## Levels

### Up the ramp

Tutorial (stage 2). Skill: Read for evidence. ID: `parcel-zero-l1`.

**Ravi says:** I heard someone mention a leaf. Did the scanner say that?

**Player instruction:** Close the paths the record rules out. Keep all others.

- **Locker A route (Roof, Leaf badge, Wheel mark):** Locker A open / Locker A closed
- **Locker B route (Roof, Star badge, Feather mark):** Locker B open / Locker B closed
- **Locker C route (Quay, Leaf badge, Feather mark):** Locker C open / Locker C closed
- **Locker D route (Quay, Star badge, Wheel mark):** Locker D open / Locker D closed

**Starting setup:** Locker A route (Roof, Leaf badge, Wheel mark): Locker A open; Locker B route (Roof, Star badge, Feather mark): Locker B open; Locker C route (Quay, Leaf badge, Feather mark): Locker C open; Locker D route (Quay, Star badge, Wheel mark): Locker D open

**A correct setup:** Locker A route (Roof, Leaf badge, Wheel mark): Locker A open; Locker B route (Roof, Star badge, Feather mark): Locker B open; Locker C route (Quay, Leaf badge, Feather mark): Locker C closed; Locker D route (Quay, Star badge, Wheel mark): Locker D closed

**When it works:** The scanner settled the deck only.

**Hints, one at a time:**

1. Read the labels beside each line.
2. Use the roof record.
3. Leave A and B open.

**Another way to picture it:** A bar is laid across the roof row and the guess label is dimmed.

### The leaf below

Guided exploration (stage 3). Skill: Choose the strength of a claim. ID: `parcel-zero-l2`.

**Ravi says:** A leaf is only half an address.

**Player instruction:** Point to the quay’s leaf locker. State whether the parcel can be there. Pin the line that settles that question.

- **Locker:** Locker A — Roof, Leaf badge, Wheel mark / Locker B — Roof, Star badge, Feather mark / Locker C — Quay, Leaf badge, Feather mark / Locker D — Quay, Star badge, Wheel mark
- **Strength of claim:** must be / might be / cannot be
- **Pin the supporting line:** Line 1 (Record): The parcel reached the roof. / Line 2 (Record): Its badge was a leaf.

**Starting setup:** Locker: Locker C — Quay, Leaf badge, Feather mark; Strength of claim: might be; Pin the supporting line: Line 2 (Record): Its badge was a leaf.

**A correct setup:** Locker: Locker C — Quay, Leaf badge, Feather mark; Strength of claim: cannot be; Pin the supporting line: Line 1 (Record): The parcel reached the roof.

**When it works:** The deck is the decisive clue.

**Hints, one at a time:**

1. Locate the lower leaf.
2. Find the deck statement.
3. Choose C, cannot, line one.

**Another way to picture it:** The two leaf lockers are put beside the floor stamp.

### A missing wheel

Challenge (stage 4). Skill: Read for evidence. ID: `parcel-zero-l3`.

**Ravi says:** The little word ‘not’ survived the smudge.

**Player instruction:** Keep only destinations consistent with both lines.

- **Locker A route (Roof, Leaf badge, Wheel mark):** Locker A open / Locker A closed
- **Locker B route (Roof, Star badge, Feather mark):** Locker B open / Locker B closed
- **Locker C route (Quay, Leaf badge, Feather mark):** Locker C open / Locker C closed
- **Locker D route (Quay, Star badge, Wheel mark):** Locker D open / Locker D closed

**Starting setup:** Locker A route (Roof, Leaf badge, Wheel mark): Locker A closed; Locker B route (Roof, Star badge, Feather mark): Locker B open; Locker C route (Quay, Leaf badge, Feather mark): Locker C open; Locker D route (Quay, Star badge, Wheel mark): Locker D closed

**A correct setup:** Locker A route (Roof, Leaf badge, Wheel mark): Locker A closed; Locker B route (Roof, Star badge, Feather mark): Locker B closed; Locker C route (Quay, Leaf badge, Feather mark): Locker C open; Locker D route (Quay, Star badge, Wheel mark): Locker D closed

**When it works:** The quay’s feather fits both.

**Hints, one at a time:**

1. Remove both wheels.
2. Read the second record as well.
3. Leave C open alone.

**Another way to picture it:** The non-wheel and quay selections are overlaid with different hatch marks.

### A persuasive voice

Challenge (stage 4). Skill: Choose the strength of a claim. ID: `parcel-zero-l4`.

**Ravi says:** They sound very sure. What does the written evidence allow?

**Player instruction:** Make the strongest justified claim about the roof’s feather locker and pin the supporting record.

- **Locker:** Locker A — Roof, Leaf badge, Wheel mark / Locker B — Roof, Star badge, Feather mark / Locker C — Quay, Leaf badge, Feather mark / Locker D — Quay, Star badge, Wheel mark
- **Strength of claim:** must be / might be / cannot be
- **Pin the supporting line:** Line 1 (Guess): I’m sure the delivery went upstairs. / Line 2 (Record): The carrier bore a feather.

**Starting setup:** Locker: Locker B — Roof, Star badge, Feather mark; Strength of claim: must be; Pin the supporting line: Line 1 (Guess): I’m sure the delivery went upstairs.

**A correct setup:** Locker: Locker B — Roof, Star badge, Feather mark; Strength of claim: might be; Pin the supporting line: Line 2 (Record): The carrier bore a feather.

**When it works:** The other feather is still possible.

**Hints, one at a time:**

1. Find both feathers.
2. Only the carrier mark is verified.
3. Use B, might, line two.

**Another way to picture it:** An empty verification square is shown beside the first line.

### A single address

Problem-solving mission (stage 5). Skill: Preserve alternatives. ID: `parcel-zero-l5`.

**Ravi says:** The address line is blank. Can the symbols do its job?

**Player instruction:** Keep the complete map and make a report naming the only possible destination.

- **Locker A route (Roof, Leaf badge, Wheel mark):** Locker A open / Locker A closed
- **Locker B route (Roof, Star badge, Feather mark):** Locker B open / Locker B closed
- **Locker C route (Quay, Leaf badge, Feather mark):** Locker C open / Locker C closed
- **Locker D route (Quay, Star badge, Wheel mark):** Locker D open / Locker D closed
- **Locker:** Locker A — Roof, Leaf badge, Wheel mark / Locker B — Roof, Star badge, Feather mark / Locker C — Quay, Leaf badge, Feather mark / Locker D — Quay, Star badge, Wheel mark
- **Strength of claim:** must be / might be / cannot be

**Starting setup:** Locker A route (Roof, Leaf badge, Wheel mark): Locker A open; Locker B route (Roof, Star badge, Feather mark): Locker B closed; Locker C route (Quay, Leaf badge, Feather mark): Locker C open; Locker D route (Quay, Star badge, Wheel mark): Locker D closed; Locker: Locker A — Roof, Leaf badge, Wheel mark; Strength of claim: might be

**A correct setup:** Locker A route (Roof, Leaf badge, Wheel mark): Locker A open; Locker B route (Roof, Star badge, Feather mark): Locker B closed; Locker C route (Quay, Leaf badge, Feather mark): Locker C closed; Locker D route (Quay, Star badge, Wheel mark): Locker D closed; Locker: Locker A — Roof, Leaf badge, Wheel mark; Strength of claim: must be

**When it works:** Only one locker carries both.

**Hints, one at a time:**

1. Look among leaf lockers.
2. The feather cannot stay.
3. Keep A and report A with must.

**Another way to picture it:** The two badge lists are superimposed.

### The word between

Problem-solving mission (stage 5). Skill: Read for evidence. ID: `parcel-zero-l6`.

**Ravi says:** One locker has the two marks together.

**Player instruction:** Keep every address the complete record permits.

- **Locker A route (Roof, Leaf badge, Wheel mark):** Locker A open / Locker A closed
- **Locker B route (Roof, Star badge, Feather mark):** Locker B open / Locker B closed
- **Locker C route (Quay, Leaf badge, Feather mark):** Locker C open / Locker C closed
- **Locker D route (Quay, Star badge, Wheel mark):** Locker D open / Locker D closed

**Starting setup:** Locker A route (Roof, Leaf badge, Wheel mark): Locker A open; Locker B route (Roof, Star badge, Feather mark): Locker B open; Locker C route (Quay, Leaf badge, Feather mark): Locker C closed; Locker D route (Quay, Star badge, Wheel mark): Locker D closed

**A correct setup:** Locker A route (Roof, Leaf badge, Wheel mark): Locker A open; Locker B route (Roof, Star badge, Feather mark): Locker B open; Locker C route (Quay, Leaf badge, Feather mark): Locker C closed; Locker D route (Quay, Star badge, Wheel mark): Locker D open

**When it works:** Both signs together still qualify.

**Hints, one at a time:**

1. Keep the wheels.
2. Add every star.
3. Open A, B and D.

**Another way to picture it:** Two overlapping transparent lists are shown, with D printed once in the overlap.

### Neither sign

Advanced mission (stage 6). Skill: Choose the strength of a claim. ID: `parcel-zero-l7`.

**Ravi says:** A list of things it wasn’t might tell us exactly what it was.

**Player instruction:** Report on the quay’s wheel locker. Pin the statement that supports the strongest claim.

- **Locker:** Locker A — Roof, Leaf badge, Wheel mark / Locker B — Roof, Star badge, Feather mark / Locker C — Quay, Leaf badge, Feather mark / Locker D — Quay, Star badge, Wheel mark
- **Strength of claim:** must be / might be / cannot be
- **Pin the supporting line:** Line 1 (Record): Neither a leaf nor a feather appeared on this delivery. / Line 2 (Guess): The roof office is usually busy.

**Starting setup:** Locker: Locker D — Quay, Star badge, Wheel mark; Strength of claim: might be; Pin the supporting line: Line 2 (Guess): The roof office is usually busy.

**A correct setup:** Locker: Locker D — Quay, Star badge, Wheel mark; Strength of claim: must be; Pin the supporting line: Line 1 (Record): Neither a leaf nor a feather appeared on this delivery.

**When it works:** The star and wheel survive.

**Hints, one at a time:**

1. Remove every leaf.
2. Remove every feather too.
3. D, must, line one.

**Another way to picture it:** The excluded signs are crossed out one group at a time.

### Two lights, one book

Final challenge (stage 7). Skill: Preserve alternatives. ID: `parcel-zero-l8`.

**Ravi says:** Two lights came on. Did we actually send two books?

**Player instruction:** Keep every possible destination. Trace one surviving route and report only what we know about it.

- **Locker A route (Roof, Leaf badge, Wheel mark):** Locker A open / Locker A closed
- **Locker B route (Roof, Star badge, Feather mark):** Locker B open / Locker B closed
- **Locker C route (Quay, Leaf badge, Feather mark):** Locker C open / Locker C closed
- **Locker D route (Quay, Star badge, Wheel mark):** Locker D open / Locker D closed
- **Locker:** Locker A — Roof, Leaf badge, Wheel mark / Locker B — Roof, Star badge, Feather mark / Locker C — Quay, Leaf badge, Feather mark / Locker D — Quay, Star badge, Wheel mark
- **Strength of claim:** must be / might be / cannot be

**Starting setup:** Locker A route (Roof, Leaf badge, Wheel mark): Locker A closed; Locker B route (Roof, Star badge, Feather mark): Locker B closed; Locker C route (Quay, Leaf badge, Feather mark): Locker C closed; Locker D route (Quay, Star badge, Wheel mark): Locker D open; Locker: Locker D — Quay, Star badge, Wheel mark; Strength of claim: must be

**A correct setup:** Locker A route (Roof, Leaf badge, Wheel mark): Locker A closed; Locker B route (Roof, Star badge, Feather mark): Locker B open; Locker C route (Quay, Leaf badge, Feather mark): Locker C closed; Locker D route (Quay, Star badge, Wheel mark): Locker D open; Locker: Locker B — Roof, Star badge, Feather mark; Strength of claim: might be

**When it works:** The parcel might be in locker B.

**Hints, one at a time:**

1. Use the confirmed badge.
2. The deck is missing.
3. Keep B and D. Trace either with might.

**Another way to picture it:** One receipt fans into two projected labels while one sealed book icon is retained.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Green seal

Challenge (stage 4). Skill: Read for evidence. ID: `parcel-zero-r1`.

**Ravi says:** Don’t lose the lower route.

**Player instruction:** Keep every compatible locker.

- **Locker A route (Roof, Leaf badge, Wheel mark):** Locker A open / Locker A closed
- **Locker B route (Roof, Star badge, Feather mark):** Locker B open / Locker B closed
- **Locker C route (Quay, Leaf badge, Feather mark):** Locker C open / Locker C closed
- **Locker D route (Quay, Star badge, Wheel mark):** Locker D open / Locker D closed

**Starting setup:** Locker A route (Roof, Leaf badge, Wheel mark): Locker A open; Locker B route (Roof, Star badge, Feather mark): Locker B closed; Locker C route (Quay, Leaf badge, Feather mark): Locker C closed; Locker D route (Quay, Star badge, Wheel mark): Locker D closed

**A correct setup:** Locker A route (Roof, Leaf badge, Wheel mark): Locker A open; Locker B route (Roof, Star badge, Feather mark): Locker B closed; Locker C route (Quay, Leaf badge, Feather mark): Locker C open; Locker D route (Quay, Star badge, Wheel mark): Locker D closed

**When it works:** Two choices.

**Hints, one at a time:**

1. Keep the leaves.
2. Inspect both decks.
3. Keep A and C.

**Another way to picture it:** The leaf signs on the two decks are joined.

### A clear stamp

Challenge (stage 4). Skill: Choose the strength of a claim. ID: `parcel-zero-r2`.

**Ravi says:** Check the rooftop star.

**Player instruction:** Pin the decisive line and report on that locker.

- **Locker:** Locker A — Roof, Leaf badge, Wheel mark / Locker B — Roof, Star badge, Feather mark / Locker C — Quay, Leaf badge, Feather mark / Locker D — Quay, Star badge, Wheel mark
- **Strength of claim:** must be / might be / cannot be
- **Pin the supporting line:** Line 1 (Guess): I saw a star. / Line 2 (Record): The badge was a leaf.

**Starting setup:** Locker: Locker B — Roof, Star badge, Feather mark; Strength of claim: might be; Pin the supporting line: Line 1 (Guess): I saw a star.

**A correct setup:** Locker: Locker B — Roof, Star badge, Feather mark; Strength of claim: cannot be; Pin the supporting line: Line 2 (Record): The badge was a leaf.

**When it works:** The parcel cannot be in locker B.

**Hints, one at a time:**

1. Locate B.
2. Read the second line.
3. B, cannot, two.

**Another way to picture it:** Both badges are placed side by side.

### No upstairs route

Challenge (stage 4). Skill: Preserve alternatives. ID: `parcel-zero-r3`.

**Ravi says:** Two records arrived.

**Player instruction:** Trace and report the only route.

- **Locker A route (Roof, Leaf badge, Wheel mark):** Locker A open / Locker A closed
- **Locker B route (Roof, Star badge, Feather mark):** Locker B open / Locker B closed
- **Locker C route (Quay, Leaf badge, Feather mark):** Locker C open / Locker C closed
- **Locker D route (Quay, Star badge, Wheel mark):** Locker D open / Locker D closed
- **Locker:** Locker A — Roof, Leaf badge, Wheel mark / Locker B — Roof, Star badge, Feather mark / Locker C — Quay, Leaf badge, Feather mark / Locker D — Quay, Star badge, Wheel mark
- **Strength of claim:** must be / might be / cannot be

**Starting setup:** Locker A route (Roof, Leaf badge, Wheel mark): Locker A closed; Locker B route (Roof, Star badge, Feather mark): Locker B open; Locker C route (Quay, Leaf badge, Feather mark): Locker C closed; Locker D route (Quay, Star badge, Wheel mark): Locker D open; Locker: Locker B — Roof, Star badge, Feather mark; Strength of claim: might be

**A correct setup:** Locker A route (Roof, Leaf badge, Wheel mark): Locker A closed; Locker B route (Roof, Star badge, Feather mark): Locker B closed; Locker C route (Quay, Leaf badge, Feather mark): Locker C closed; Locker D route (Quay, Star badge, Wheel mark): Locker D open; Locker: Locker D — Quay, Star badge, Wheel mark; Strength of claim: must be

**When it works:** The parcel must be in locker D.

**Hints, one at a time:**

1. Start on the quay.
2. Keep the star.
3. D only. Trace D with must.

**Another way to picture it:** The lower row is shaded.

## Bonus mission

Unlocked when every skill is secure.

### The torn receipt

Bonus mission (stage 8). Skill: Preserve alternatives. ID: `parcel-zero-bonus`.

**Ravi says:** Half the receipt is gone.

**Player instruction:** Keep all routes, trace one possible route and report its status.

- **Locker A route (Roof, Leaf badge, Wheel mark):** Locker A open / Locker A closed
- **Locker B route (Roof, Star badge, Feather mark):** Locker B open / Locker B closed
- **Locker C route (Quay, Leaf badge, Feather mark):** Locker C open / Locker C closed
- **Locker D route (Quay, Star badge, Wheel mark):** Locker D open / Locker D closed
- **Locker:** Locker A — Roof, Leaf badge, Wheel mark / Locker B — Roof, Star badge, Feather mark / Locker C — Quay, Leaf badge, Feather mark / Locker D — Quay, Star badge, Wheel mark
- **Strength of claim:** must be / might be / cannot be

**Starting setup:** Locker A route (Roof, Leaf badge, Wheel mark): Locker A open; Locker B route (Roof, Star badge, Feather mark): Locker B closed; Locker C route (Quay, Leaf badge, Feather mark): Locker C closed; Locker D route (Quay, Star badge, Wheel mark): Locker D open; Locker: Locker A — Roof, Leaf badge, Wheel mark; Strength of claim: must be

**A correct setup:** Locker A route (Roof, Leaf badge, Wheel mark): Locker A open; Locker B route (Roof, Star badge, Feather mark): Locker B closed; Locker C route (Quay, Leaf badge, Feather mark): Locker C closed; Locker D route (Quay, Star badge, Wheel mark): Locker D open; Locker: Locker A — Roof, Leaf badge, Wheel mark; Strength of claim: might be

**When it works:** The parcel might be in locker A.

**Hints, one at a time:**

1. Ignore the guess.
2. Find both wheels.
3. Keep A and D. Use might for either.

**Another way to picture it:** Both wheel marks are fitted under the torn edge.

## Feedback for each misconception

- `parcel-closed`: Which record excludes this closed route?
- `parcel-open`: Which record contradicts this open route?
- `parcel-locker`: Check the parcel brief and the recorded evidence against the locker you chose.
- `parcel-modal`: Count the alternatives still possible.
- `parcel-pin`: Pin the verified sentence that settles this claim.
- `parcel-l1-leaf`: The leaf was somebody’s guess. Which other locker is on the roof?
- `parcel-l2-deck`: The leaf agrees with C. It cannot overrule the roof record.
- `parcel-l3-quay`: B passes the first line. Does it stay on the quay?
- `parcel-l4-voice`: Confidence in someone’s voice does not turn a guess into a scan.
- `parcel-l5-leaf`: A leaf alone leaves C open. Check its carrier mark.
- `parcel-l6-both`: D meets both descriptions. Read the last two words.
- `parcel-l7-neither`: Neither excludes each sign. Try finding a second locker without either one.
- `parcel-l8-wheel`: The wheel is unverified. A second light gives us another possible locker. The depot sent one book.
- `parcel-r1-wheel`: The wheel is a guess. Keep every leaf locker open.
- `parcel-r2-guess`: A guess cannot cancel the stamped leaf.
- `parcel-r3-deck`: B fails the deck clue.
- `parcel-bonus-carrier`: Only the carrier is confirmed.

## Rewards and recap

- **Careful Dispatcher:** finish the mission.
- **Reopened File:** solve a level after a test that did not work.
- **Evidence Reader:** make every skill secure.
- One stamped file is collected for each level.

- Separate guesses from records.
- Keep every route the evidence allows.
- Match your confidence to the routes left.
