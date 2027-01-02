# Game mastery tracker

This is the running log for the standing brief Fazrin set on 2 January 2027: audit, overhaul, build and test every Cambridge and Edexcel lesson game one at a time, and loop through cycles until stopped. It continues the [single-game register](single-game-quality-tracker.md), whose inventory lives in [records/single-game-quality-tracker.csv](../records/single-game-quality-tracker.csv), and the [board scope](board-scope.md) gap map.

Rules kept here:

- At most one game is **IN PROGRESS [LOCKED]**. Statuses are `QUEUED`, `IN PROGRESS [LOCKED]` and `PERFECTED & VERIFIED`; open items carry `EXPERT_REVIEW` (a person must check the content) or `BLOCKED` (something outside the repo stops the work), each with its evidence and a safe fallback.
- A game's pull request merges to `main` once every check passes (Fazrin, 2 January 2027). A merge deploys to practice.studytomy.com.
- Tests are never weakened to pass; failures are fixed at their cause.

## Cycle 1 (from 2 January 2027)

| Game                                  | Status                                        | Evidence                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Open flags                                                                                               |
| ------------------------------------- | --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Slipstream Station: Rescue Test Range | Merged (pull request #113, all checks passed) | Harbour 3D model, truer newton meter, caption fix, slash-key hydration fix. In the old repo: `bun run check` 1,459 pass, `test:design` 8, `test:e2e:built` 307; screenshots at 320–1440 px. Ported to this monorepo as pull request #113 (old pull request #41 closed): `bun run check` steps pass (1,470 unit tests), `test:design` 8, the Slipstream, games index and Aurora scroll browser specs 50 pass. See the visual craft pass in the [single-game register](single-game-quality-tracker.md).                                    | `EXPERT_REVIEW`: independent science review (Azra) pending; the game stays playable on `main` meanwhile. |
| Pulse Courier: The Living Loop        | **IN PROGRESS [LOCKED]**                      | Breath lab built (design brief below): air scope for 7.7, body map for 7.6 and 7.9, lesson questions pc-q7 to pc-q9, assessment and content versions raised to 2, award map and gap matrix regenerated. `bun run check` 1,473 unit tests pass with typecheck, lint and format; `pulse-courier`, `games` and board accessibility browser specs 139 pass on the built site; screenshots at 320–1440 px in the shared visual-quality folder. Visual review fixed a clipped panel note and an air-in arrow that pointed away from the mouth. | `EXPERT_REVIEW`: a person should check the rounded air figures and the body-map simplification.          |

Slipstream's lock is released under the brief's rule for open flags: its remaining item is a person's review, logged above with the game still playable on `main`. On 2 January 2027 the practice site moved into the `studytomyportal` monorepo (`apps/practice`, shared game code in `packages/game-engine` and `packages/game-player`); the old repository's workflow was switched off on purpose for that move, so its earlier `BLOCKED` flag is closed.

### Why Pulse Courier next

The Pearson International Award in Primary Science (JSC11, Issue 2, November 2024, printed p. 12) lists nine Topic 7 identifiers for Year 6. Pulse Courier, the only native Topic 7 game, covers 7.1–7.5 and 7.8. Three remain without any game: 7.6 (the lungs are in the chest and are used for breathing), 7.7 (air is a mixture of gases, one of which is oxygen) and 7.9 (breathing is not respiration). It is also one of the plainest native games: two modes, a flat schematic and no 3D view. Completing Topic 7 inside the existing game keeps learner history, the lesson and its URL, rather than adding a near-duplicate game.

### Design brief: Pulse Courier

**Curriculum criteria.** JSC11 7.1–7.9, printed p. 12 (paraphrased, not quoted): the heart is an organ that pumps blood; blood carries water and nutrients; the circulatory system is the heart and blood vessels; pulse rate changes with exercise and is measured in beats per minute; the change links to muscles' need for oxygen and nutrients; the lungs, in the chest, are the organs of breathing; air is a mixture of gases including oxygen; blood collects oxygen in the lungs and carries it to organs; breathing (air in and out of the lungs) differs from respiration (the body's cells using oxygen).

**Edge cases and misconceptions to diagnose.**

- The lungs pump blood (the existing reason option keeps this).
- Breathing and respiration are the same thing; respiration happens in the lungs.
- Air is pure oxygen, or we breathe in oxygen and breathe out only carbon dioxide (exhaled air is still mostly nitrogen and still contains oxygen).
- The lungs sit in the stomach or lower abdomen.
- Blood "uses up" and disappears after a delivery (the existing route rule keeps blood in vessels).

**Accepted facts and numbers, independently checked.** Dry air at sea level is about 78% nitrogen, 21% oxygen and 1% other gases (argon and a little carbon dioxide). Exhaled air is roughly 16% oxygen and 4% carbon dioxide, still about 78% nitrogen. The lungs sit in the chest (thorax) inside the rib cage, above the diaphragm. The game uses rounded whole-number percentages, labels them as approximate, and shows particles in those proportions out of 100.

**Signature mechanic: the breath lab.** Beside the existing dispatch board, a cut-away chest station. The learner works an air-sample scope and a body map:

- **Air mixture levels (7.7):** a sample chamber holds 100 particles of an air sample. The learner sets how many of the 100 are oxygen and names the main gas, then tests; the chamber shows the real mixture for inhaled or exhaled air. Diagnostic feedback separates "all oxygen", "no nitrogen" and "exhaled air has no oxygen".
- **Where it happens (7.6, 7.9):** a body map with the lungs in the chest, the heart, and a working leg muscle. The learner places a process marker (breathing or respiration) at the right organ and names what moves there (air in and out, or oxygen used by cells). The tested picture shows air flowing in and out of the lungs for breathing, and a glowing muscle cell using oxygen for respiration.
- The catalogue rule is eight core levels per game (checked in `lib/games/catalogue.test.ts`), so three core levels were retired to make room: `pc-return` (the lungs-to-heart return; `pc-used` still teaches the return lane), `pc-same-time` and `pc-fresh-record` (`pc-first-record`, the final level, the rate review, bonus and design still practise recording windows). Saves hold no level IDs, so no learner data is lost. The finale links all three: air in the lungs gives oxygen to blood, the heart pumps it, muscles respire and need more when active, and the pulse rises.

**Art direction.** A clinic-lab at night with a deep indigo and coral palette distinct from the other Year 6 games: a glass body map lit from within, coral for oxygen-rich blood and indigo for oxygen-poor blood (labelled, never colour alone), a mint breath scope with 100 countable particles in a 10 × 10 grid, soft rim lighting, and gentle breathing motion off under reduced motion. An optional 3D view models the chest station and the dispatch board as the same diagram, not an anatomical dissection.

**Integration.** Guest play, XP, badges, review levels and the compare-endings view stay. New levels get new IDs; the lesson's objective codes, assessment items and the award map gain 7.6, 7.7 and 7.9, with the assessment version raised so stored results are not mixed with the new questions.
