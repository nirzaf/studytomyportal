# Aurora Switchworks — incremental release candidate

## Purpose and scope

A single original, native Pearson iPrimary Year 6 Science game fills a previously unmapped circuit lesson. It is the only game under the new locked sequential mastery process. The remaining 111 games are queued, not independently signed off. This branch changes no other game's mechanics, visual assets, assessment content, or history.

## Learning and gameplay

- Eight original core challenges, two adaptive reviews, a bonus and a free-design laboratory.
- Match cell, lamp, motor, buzzer, wire and switch symbols to physical components; predict and compare two ideal series circuits with targeted misconception feedback, progressive hints and alternate solutions.
- Hold other inputs constant for fair tests. Open switching is visually and logically consistent; equal supply per identical output can be achieved in more than one final configuration.
- Relative model, not a claim of real lamp brightness, motor RPM or buzzer loudness. No mains wiring or real construction activity.
- Original assessment scenarios with eight separately checked answer keys, native JSC11 14.1–14.2 source-linked subset, and curriculum review status retained. Independent educator sign-off remains outstanding.

## Visual and accessibility changes

- Night-time aurora workshop with engraved schematic tiles, contrasting brass contacts, six distinctive physical components and twin comparison benches.
- Standard circuit symbol diagrams and meaningful textual output in the primary SVG view, with optional WebGL2 geometry as a secondary view; no 3D dependency or new package.
- Genuine existing TOMY mascot in unique 480px and 960px original workshop artwork. No copied book figures.
- Existing guest access, XP, badges, progress, reduced-motion, mute and fallback contracts preserved. No database or authentication migration.

## Verification and status

- Source and design brief: see the [locked register](single-game-quality-tracker.md).
- Independent exact arithmetic comparison of 1,296 reachable game configurations, 16 accepted outcomes, eight assessment answer keys and feedback.
- Built Hostinger preview: six targeted Chromium journeys passed, including responsive five-width checks, axe accessibility checks and a complete campaign/bonus/alternate ending.
- Exact design suite: eight of eight passed. Dedicated active-game mastery suite: final five of five passed (adaptive/recovery, alternate/bonus/design, all SVG label bounds and control extremes, five responsive widths and actual 390/1440 WebGL2 canvas/keyboard). During the initial mastery review, the motor silhouette overlapped its own label; corrected in the active game and both strict geometry tests then passed without relaxed assertions.
- The initial complete local check hit memory/resource exhaustion and did not finish; corrected local wording/recorded-voice assertions passed in focused checks. Track final remaining checks and educator review in the locked register. No claim of a complete catalogue quality gate or launch approval.

## Deployment and rollback

This is a feature-branch review candidate only, not a merge or deployment request. No production data changed. Normal rollback is the release revert if the branch is ever merged, subject to existing deployment retention policy. No migration or manual intervention needed.

## Mascot Tomy stability update

The new scroll requirement revealed three failure modes during the same locked game's real-browser review:

- Long headings and bottom curriculum metadata could sit under the floating companion. The existing avoidance contract now includes those learning navigation regions; actual text line boxes are checked at captured scroll positions.
- The companion's compact-to-full size toggle caused an unanimated 47–89px centre snap at 768px. Keep the outer avatar's anchor constant and interpolate only compact scale and translate, including under the software-rendered low-frame-rate test. This does not change the separate native walking, jumping, landing, drag, trick or WebGL pose systems.
- Reduced-motion scrolling could trigger the legacy fade for clearance. Scroll-induced clearance now keeps the dock fully opaque and relocates immediately after the scroll settles; explicit/non-scroll fade behavior is preserved. The pre-existing fade regression and new reduced-motion scroll regression passed together.

Six of six final active-game scroll tests passed: five widths, normal motion, rapid scroll, actual mouse wheel / touch movement, simulated dynamic viewport height, stable DOM node identity, non-hidden actual rendered figure, hit-test protection, text-line non-overlap and unchanged strict continuity threshold; plus the specific reduced-motion scroll probe. Fifteen full viewport screenshots show top/middle/bottom. Browser resize is an emulation of toolbar changes, not a claim about native mobile hardware. The previous type/lint-corrected head passed all seven hosted CI jobs; latest head must pass again before the draft can be considered for release.

### Outstanding verification (do not release as perfected)

The local final combined scroll/motion suite passed 17/18; six active scroll cases and 11/12 existing motion cases passed. The long-run/landing test measured 202.96px between sampled frames against an unchanged <196px limit. Isolated repeat: 2/3 (one 247.52px failure); same-environment prior commit: 3/3. Cause remains unverified. Keep the active game locked, retain the strict assertions, and do not imply established baseline failure. A final progress-indicator avoidance marker prevents the guide obscuring the lesson's progress bar; the active scroll spec also tests that bar and the elapsed-time rate of actual compact CSS transitions without reducing the unanimated threshold. The enhanced six-case scroll rerun passed 6/6 (1.4 minutes); latest candidate must pass its own CI and the unresolved run/leap verification before sign-off.

### Release follow-up: preserve visible steps after a missed frame

- **Before:** on the built page the previously intermittent 980px journey jumped 236.9px between samples separated by 233ms; three deliberately blocked frames travelled 316.7–320px. The destination and mathematical path were correct, but the character caught up to wall time after the browser missed paints.
- **After:** normal travel advances the original choreography by at most 48ms per presented frame. Dock, body, shadow and animated limbs share the same clock. Idle adds no animation loop. Redirect, grab, drag, reduced-motion and previous native playback on older browsers are preserved; an individual journey intentionally takes longer on heavily stalled devices. No styling, renderer, game content, artwork, curriculum or learning records changed.
- **Tests:** the existing long-run assertions remain intact. A new Chromium regression stalls the main thread for 300ms during a real run, requires each visible step to remain below 120px, then requires a grounded landing at the exact destination. Three no-retry repetitions of both the original and stall cases passed (6/6). Fourteen focused learning and motion tests passed (5,163 assertions). Test setup waits for the relocation itself, not the SVG fallback's intentional infinite blinking animation.
- **Release and rollback:** no migrations, configuration changes or new dependencies. Revert this commit independently if needed. Keep this game locked; these engineering results do not provide independent educator sign-off, or freehand circuit-drawing assessment.

### Compact avatar timing correction

The combined rerun found a distinct 768px tablet failure: code used 320ms for compact scale/translation while the documented and tested transition budget was 640ms. The sampled shift reached 12.26px against an 8px allowance. The two CSS durations now match the existing 640ms contract. A computed-style assertion checks both properties before measuring motion; no visual tolerance was increased. One complete retry-free tablet scenario passed on the corrected build; a separate local repetition experienced a Chromium renderer crash before starting gameplay and is not counted as a pass. The normal game artwork, colours and controls are unchanged. Revert this small change independently if needed.

### Integration with released TOMY contrast and educator review

The draft now includes released contrast from main `907ff3088c87b6cd46481b62d6543d255e5e6ea5` while preserving the paced journey and documented compact 640ms transitions. The upstream change outlines the rendered silhouette rather than the tap target or canvas. No curriculum/assessment/learning-data change, no schema change or new dependency. Prior exact-head CI was fully green: 1,414 unit tests, 283 browser tests, and seven required jobs. Integrated candidate must supply its own evidence. The cloud's isolated exact full-check command encountered unrelated model-test timeouts, so the command is not counted as passed. The project owner appointed Azra for independent educational review. Authorise a private review-only artifact after current technical gates, never a public learner deployment before reviewer sign-off; review is of the documented subset, not a claim of complete Pearson accreditation. Rollback of the draft integration does not undo the already released contrast hotfix on main.
