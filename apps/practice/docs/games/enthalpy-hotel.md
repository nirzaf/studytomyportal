# The Enthalpy Hotel

Generated from `../../packages/game-engine/enthalpy-hotel.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** A pop-up hotel mystery
- **Setting:** The porter’s desk, luggage exchange and roof garden
- **Player role:** Evening dispatcher
- **Guide:** Vimo, The night porter wears a striped pillbox hat and a brass key on his lapel.
- **Mission:** Restore eight journeys, repair the missing tickets and reach the garden through the glasshouse or the cellar.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> My two directions disagree about the first stop. They agree about the garden.
>
> Restore the lift diagrams and test the two keys.

## Educational mapping

| Skill                     | Learning objective                                                                         | Mechanic                                                                       | Evidence                                                                             |
| ------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| Reverse and scale         | Reversal changes the sign. Scaling multiplies coefficients and the entire enthalpy change. | Turn a ticket, choose the number of copies and pin the destination.            | Both the requested equation and the signed landing are correct.                      |
| Eliminate an intermediate | Equal amounts of the same state cancel on opposite sides.                                  | Orient and scale each of two tickets. Clip the equations together.             | The combined equation reduces to the full request and the pin equals the signed sum. |
| Infer a missing change    | At fixed conditions the enthalpy change depends on the endpoints.                          | Choose a corridor, mark the intermediate stop and repair an unreadable ticket. | The intermediate pin and missing printed value close the cycle exactly.              |

## Scene

Each page is a separate fictional thermochemical puzzle at constant temperature and pressure. Height means net change in enthalpy for the stated quantity. It does not represent activation energy.

## Levels

### The upside-down bell

Tutorial (stage 2). Skill: Reverse and scale. ID: `enthalpy-hotel-l1`.

**Vimo says:** The bell is already at B. We need the return journey.

**Player instruction:** Send one B to one A. Mark the final change in kJ.

- **First ticket · A → B:** As printed / Reverse
- **Copies of A → B:** 1 to 3 in steps of 1
- **Final pin:** -12 to 12 kJ in steps of 1

**Starting setup:** First ticket · A → B: As printed; Copies of A → B: 1; Final pin: -5 kJ

**A correct setup:** First ticket · A → B: Reverse; Copies of A → B: 1; Final pin: 5 kJ

**When it works:** Back to A means the opposite change.

**Hints, one at a time:**

1. Begin at B.
2. Undo a drop of five.
3. Set Back, one and plus five.

**Another way to picture it:** Draw a five-division arrow down, then an equal arrow back up.

### Disappearing ink

Guided exploration (stage 3). Skill: Eliminate an intermediate. ID: `enthalpy-hotel-l2`.

**Vimo says:** Fold the ticket at B. Can the lift still be ten floors above us?

**Player instruction:** Make A → C. Place the final pin.

- **First ticket · A → B:** As printed / Reverse
- **Copies of A → B:** 1 to 2 in steps of 1
- **Second ticket · B → C:** As printed / Reverse
- **Copies of B → C:** 1 to 2 in steps of 1
- **Final pin:** -12 to 12 kJ in steps of 1

**Starting setup:** First ticket · A → B: As printed; Copies of A → B: 1; Second ticket · B → C: As printed; Copies of B → C: 1; Final pin: 10 kJ

**A correct setup:** First ticket · A → B: As printed; Copies of A → B: 1; Second ticket · B → C: As printed; Copies of B → C: 1; Final pin: 2 kJ

**When it works:** Only two above the desk.

**Hints, one at a time:**

1. Find the common state.
2. Add positive six and negative four.
3. Leave both tickets as printed, one each. Set plus two.

**Another way to picture it:** The downward leg retraces four of the six divisions climbed.

### Double luggage

Challenge (stage 4). Skill: Reverse and scale. ID: `enthalpy-hotel-l3`.

**Vimo says:** The manifest has doubled.

**Player instruction:** Build 2C → 2D and predict the whole change.

- **First ticket · C → D:** As printed / Reverse
- **Copies of C → D:** 1 to 3 in steps of 1
- **Final pin:** -12 to 12 kJ in steps of 1

**Starting setup:** First ticket · C → D: As printed; Copies of C → D: 2; Final pin: -4 kJ

**A correct setup:** First ticket · C → D: As printed; Copies of C → D: 2; Final pin: -8 kJ

**When it works:** Two batches give twice the drop in enthalpy.

**Hints, one at a time:**

1. The arrow is already right.
2. Scale both sides and the signed value.
3. Use On, two, minus eight.

**Another way to picture it:** Place two equal four-division drops end to end.

### The backwards staircase

Challenge (stage 4). Skill: Eliminate an intermediate. ID: `enthalpy-hotel-l4`.

**Vimo says:** Both staircases lead into B. Neither gets out.

**Player instruction:** Connect A to C in one batch. Cancel B and pin the change.

- **First ticket · A → B:** As printed / Reverse
- **Copies of A → B:** 1 to 2 in steps of 1
- **Second ticket · C → B:** As printed / Reverse
- **Copies of C → B:** 1 to 2 in steps of 1
- **Final pin:** -12 to 12 kJ in steps of 1

**Starting setup:** First ticket · A → B: As printed; Copies of A → B: 1; Second ticket · C → B: As printed; Copies of C → B: 1; Final pin: -10 kJ

**A correct setup:** First ticket · A → B: As printed; Copies of A → B: 1; Second ticket · C → B: Reverse; Copies of C → B: 1; Final pin: -4 kJ

**When it works:** Down seven and up three.

**Hints, one at a time:**

1. Leave B on the second leg.
2. Reverse the second sign.
3. Use On one, Back one and minus four.

**Another way to picture it:** Both printed arrows point at B. One has to lead away from it.

### The missing line

Problem-solving mission (stage 5). Skill: Infer a missing change. ID: `enthalpy-hotel-l5`.

**Vimo says:** We’ve climbed above the desk. The destination is below it.

**Player instruction:** Pin B, then restore the printed B → C change.

- **First landing at B:** -12 to 12 kJ in steps of 1
- **Restore as printed · B → C:** -12 to 12 kJ in steps of 1

**Starting setup:** First landing at B: 5 kJ; Restore as printed · B → C: -2 kJ

**A correct setup:** First landing at B: 5 kJ; Restore as printed · B → C: -7 kJ

**When it works:** The second leg crosses zero.

**Hints, one at a time:**

1. Mark the first landing.
2. Measure from plus five to minus two.
3. Pin plus five and print minus seven.

**Another way to picture it:** Count five divisions above zero, then two below it.

### The triple return

Problem-solving mission (stage 5). Skill: Reverse and scale. ID: `enthalpy-hotel-l6`.

**Vimo says:** This printer sold tickets in pairs.

**Player instruction:** Move 6D to 6B. Predict the signed change.

- **First ticket · 2B → 2D:** As printed / Reverse
- **Copies of 2B → 2D:** 1 to 3 in steps of 1
- **Final pin:** -12 to 12 kJ in steps of 1

**Starting setup:** First ticket · 2B → 2D: Reverse; Copies of 2B → 2D: 2; Final pin: -6 kJ

**A correct setup:** First ticket · 2B → 2D: Reverse; Copies of 2B → 2D: 3; Final pin: -9 kJ

**When it works:** Three copies carry six batches.

**Hints, one at a time:**

1. Reverse first.
2. Divide six by the printed two.
3. Set Back, three and minus nine.

**Another way to picture it:** Make three pairs of tags for the six batches. Turn each pair back.

### The spare label

Advanced mission (stage 6). Skill: Eliminate an intermediate. ID: `enthalpy-hotel-l7`.

**Vimo says:** There’s one B poking out of the fold.

**Player instruction:** Deliver 2A → 2C with no intermediate left. Mark the total.

- **First ticket · B → A:** As printed / Reverse
- **Copies of B → A:** 1 to 2 in steps of 1
- **Second ticket · 2B → 2C:** As printed / Reverse
- **Copies of 2B → 2C:** 1 to 2 in steps of 1
- **Final pin:** -12 to 12 kJ in steps of 1

**Starting setup:** First ticket · B → A: Reverse; Copies of B → A: 1; Second ticket · 2B → 2C: As printed; Copies of 2B → 2C: 1; Final pin: -6 kJ

**A correct setup:** First ticket · B → A: Reverse; Copies of B → A: 2; Second ticket · 2B → 2C: As printed; Copies of 2B → 2C: 1; Final pin: -2 kJ

**When it works:** We paid for two returns.

**Hints, one at a time:**

1. Make A the starting state.
2. Reverse and double the first ticket.
3. Use Back two, On one and minus two.

**Another way to picture it:** Stack two A → B tickets opposite one 2B → 2C ticket.

### Two keys to the garden

Final challenge (stage 7). Skill: Infer a missing change. ID: `enthalpy-hotel-l8`.

**Vimo says:** Take either key. Tell me where we’ll stop on the way.

**Player instruction:** Choose a route. Pin its intermediate landing and repair its last ticket.

- **Choose a key:** Glasshouse / Cellar
- **First landing at B:** -12 to 12 kJ in steps of 1
- **Restore as printed · B → D:** -12 to 12 kJ in steps of 1

**Starting setup:** Choose a key: Glasshouse; First landing at B: 8 kJ; Restore as printed · B → D: 3 kJ

**A correct setup:** Choose a key: Glasshouse; First landing at B: 8 kJ; Restore as printed · B → D: -5 kJ

**When it works:** The garden was below the glasshouse.

**Hints, one at a time:**

1. Read your key’s first change.
2. Subtract it from three.
3. Use Glasshouse at plus eight then minus five, or Cellar at minus four then plus seven.

**Another way to picture it:** The two routes begin at zero and end at plus three. Mark each first landing in between.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Linen room

Challenge (stage 4). Skill: Reverse and scale. ID: `enthalpy-hotel-r1`.

**Vimo says:** Return three bundles.

**Player instruction:** Set 3B → 3A.

- **First ticket · A → B:** As printed / Reverse
- **Copies of A → B:** 1 to 3 in steps of 1
- **Final pin:** -12 to 12 kJ in steps of 1

**Starting setup:** First ticket · A → B: As printed; Copies of A → B: 3; Final pin: 6 kJ

**A correct setup:** First ticket · A → B: Reverse; Copies of A → B: 3; Final pin: -6 kJ

**When it works:** Six down.

**Hints, one at a time:**

1. Read the starting state.
2. Reverse three copies.
3. Set Back, three, minus six.

**Another way to picture it:** Pair each outward arrow with its return. All three return arrows point down.

### Clock room

Challenge (stage 4). Skill: Eliminate an intermediate. ID: `enthalpy-hotel-r2`.

**Vimo says:** Two clocks together.

**Player instruction:** Build 2A → 2C.

- **First ticket · A → B:** As printed / Reverse
- **Copies of A → B:** 1 to 2 in steps of 1
- **Second ticket · C → B:** As printed / Reverse
- **Copies of C → B:** 1 to 2 in steps of 1
- **Final pin:** -12 to 12 kJ in steps of 1

**Starting setup:** First ticket · A → B: As printed; Copies of A → B: 1; Second ticket · C → B: Reverse; Copies of C → B: 1; Final pin: -5 kJ

**A correct setup:** First ticket · A → B: As printed; Copies of A → B: 2; Second ticket · C → B: Reverse; Copies of C → B: 2; Final pin: -10 kJ

**When it works:** Both clocks agree.

**Hints, one at a time:**

1. Reverse the second.
2. Double both changes.
3. Use On two, Back two, minus ten.

**Another way to picture it:** Lay out two complete chains, each from A through B to C.

### Laundry hatch

Challenge (stage 4). Skill: Infer a missing change. ID: `enthalpy-hotel-r3`.

**Vimo says:** Enter through A.

**Player instruction:** Pin B and restore B → C.

- **First landing at B:** -12 to 12 kJ in steps of 1
- **Restore as printed · B → C:** -12 to 12 kJ in steps of 1

**Starting setup:** First landing at B: 3 kJ; Restore as printed · B → C: -2 kJ

**A correct setup:** First landing at B: -3 kJ; Restore as printed · B → C: 4 kJ

**When it works:** Back above zero.

**Hints, one at a time:**

1. Turn B to A round.
2. Rise from minus three to plus one.
3. Pin minus three and print plus four.

**Another way to picture it:** Turn the first arrow round so the journey begins at A.

## Bonus mission

Unlocked when every skill is secure.

### Return address

Bonus mission (stage 8). Skill: Infer a missing change. ID: `enthalpy-hotel-bonus`.

**Vimo says:** These final tickets were printed backwards.

**Player instruction:** Pin the stop and repair the value as printed.

- **Choose a key:** Glasshouse / Cellar
- **First landing at B:** -12 to 12 kJ in steps of 1
- **Restore as printed · A → B:** -12 to 12 kJ in steps of 1

**Starting setup:** Choose a key: Glasshouse; First landing at B: 5 kJ; Restore as printed · A → B: -8 kJ

**A correct setup:** Choose a key: Glasshouse; First landing at B: 5 kJ; Restore as printed · A → B: 8 kJ

**When it works:** Home again.

**Hints, one at a time:**

1. Find the height after leg one.
2. Subtract the unknown from that height.
3. Use Glasshouse plus five and plus eight, or Cellar minus seven and minus four.

**Another way to picture it:** Draw the printed second arrow separately from the one you travel along. They point in opposite directions.

## Compare endings

**Try the other key** · Choose the unvisited route. Which way will the last ticket carry the lift to the garden?

Why do two intermediate stops on opposite sides of zero both reach the same final height?

## Design your own

This experiment and the ending comparison keep the original result and award no XP.

### A new wing

Unscored design challenge. Skill: Infer a missing change. ID: `enthalpy-hotel-design`.

**Vimo says:** The hotel needs two new wings with one shared landing.

**Player instruction:** Draw two different two-leg journeys that each finish at −1 kJ.

- **West wing · first leg:** -12 to 12 kJ in steps of 1
- **West wing · second leg:** -12 to 12 kJ in steps of 1
- **East wing · first leg:** -12 to 12 kJ in steps of 1
- **East wing · second leg:** -12 to 12 kJ in steps of 1

**Starting setup:** West wing · first leg: 0 kJ; West wing · second leg: 0 kJ; East wing · first leg: 0 kJ; East wing · second leg: 0 kJ

**A correct setup:** West wing · first leg: 4 kJ; West wing · second leg: -5 kJ; East wing · first leg: -3 kJ; East wing · second leg: 2 kJ

**When it works:** Both wings open onto the same landing from different stops.

**Hints, one at a time:**

1. Each pair starts at zero.
2. Aim one below zero after both legs.
3. Try plus four and minus five against minus three and plus two.

**Another way to picture it:** Line up the final landing of each wing.

## Feedback for each misconception

- `direction`: Follow the printed arrow.
- `amount`: Count batches per copy.
- `connect`: Cancel identical labels on opposite sides.
- `surplus`: Count the unmatched intermediate labels.
- `net`: Check the net amount.
- `sum`: Sum the signed changes.
- `first`: How far from the start is this stop?
- `print`: Does the printed arrow face your journey?
- `sign`: You reversed the arrow. The change has to reverse with it.
- `ink`: Four divisions of travel go back down.
- `luggage`: That tag covers a single batch.
- `stair`: The second ticket was printed for the opposite route.
- `missing`: That is the final height. How far down from five?
- `twins`: Two printed pairs account for only four D.
- `tongue`: The right ticket consumes two B. Your first gives one.
- `direct`: A direct change starts at the lobby. This leg starts elsewhere.
- `linen`: Change the sign on the return.
- `clock`: One pair gives half the request.
- `hatch`: Travel opposite the first printing.
- `address`: Negate the travelled second change before printing.
- `wing`: Check where each pair finishes. Both sums must be minus one.
- `same`: Can one intermediate floor move while its destination stays fixed?

## Rewards and recap

- **Night Porter:** finish the mission.
- **Ticket Repairer:** solve a level after a test that did not work.
- **Cycle Designer:** make every skill secure.
- One Room stamp is collected for each level.

- Reverse the sign.
- Scale the whole ticket.
- Keep the endpoints fixed when comparing paths.
