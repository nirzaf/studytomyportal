# Studytomy monorepo migration

## Release ownership on 1 January 2027

[Practice Ground joined the workspace](https://github.com/nirzaf/studytomyportal/pull/93) with its history. The monorepo now owns the website, Studytomy Portal, Practice and the separate Practice narration Worker. See the [architecture](ARCHITECTURE.md) for components and the [operator guide](DEPLOYMENT.md) for current controls.

Before switching Practice, the prior release matched the original repository at `65b20b32e52732688c3027d31166df0cd77f2edf`. All three recovery copies passed their 4,042-file checks. The original deploy workflow was disabled before both monorepo switches were enabled. Keep only one deployer active, including during recovery.

[Browser balancing](https://github.com/nirzaf/studytomyportal/pull/95), [Worker preflight](https://github.com/nirzaf/studytomyportal/pull/96), [shared speech](https://github.com/nirzaf/studytomyportal/pull/97), [deployment notes](https://github.com/nirzaf/studytomyportal/pull/98) and the [guide test correction](https://github.com/nirzaf/studytomyportal/pull/99) are included at `1e1a3f2fc`.

| Target | Verified deployment record |
| --- | --- |
| Website | [Static export](https://github.com/nirzaf/studytomyportal/releases/tag/website-53163731877-20270101162058-1e1a3f2fc991) |
| Studytomy Portal | [Combined image](https://github.com/nirzaf/studytomyportal/releases/tag/portal-53163731702-20270101162027-1e1a3f2fc991) |
| Practice Ground | [Hostinger release at `965afb7ac`](https://github.com/nirzaf/studytomyportal/releases/tag/practice-53168284857-20270101165553-965afb7ac0cf) |
| Practice narration Worker | [Cloudflare release](https://github.com/nirzaf/studytomyportal/releases/tag/practice-worker-53165041349-20270101162905-1e1a3f2fc991) |

The [first Practice run](https://github.com/nirzaf/studytomyportal/actions/runs/53165041349) published the Worker but stopped the site before upload because the Node version differed from the build receipt. [The runtime correction](https://github.com/nirzaf/studytomyportal/pull/100) pins Node 26.15.1 while preserving exact receipt checks. The [next run](https://github.com/nirzaf/studytomyportal/actions/runs/53168284857) published the site and left the unchanged Worker in place. Public probes confirmed `965afb7ac` for the site and `1e1a3f2fc` for the three other targets. In Chromium each application served six sampled recordings with matching hashes, one per audience choice.

> **Historical checkpoints follow.** These record the migration as it happened. Earlier instructions to leave deployment off and references to unfinished work describe their original checkpoints.

## Baseline checkpoint, 1 January 2027

| Source | Exact main commit | Verified source baseline |
| --- | --- | --- |
| Portal and website | `4749b66bdae04eb9869f4059e05c787c79c639b9` | CI Build [52788417137](https://github.com/nirzaf/studytomyportal/actions/runs/52788417137), 18 jobs successful, 291 seconds total; website [52788416980](https://github.com/nirzaf/studytomyportal/actions/runs/52788416980), 40-second successful job. Security [52788417096](https://github.com/nirzaf/studytomyportal/actions/runs/52788417096), both checks successful. |
| Practice | `65b20b32e52732688c3027d31166df0cd77f2edf` | Practice CI/CD [53120454755](https://github.com/nirzaf/practice.studytomy.com/actions/runs/53120454755), 1,459 units, 307 browser tests, both deploy jobs successful. Latest light-grey tape, palette, travel, accessibility fixes and 113-game catalogue. |

Both source repositories had no open PRs at audit time. Both source clones
had their full main history, no uncommitted files, and neither was shallow.
The Portal contains 4,870 files and 3,925 reachable commits; Practice has
4,647 tracked files and 209 reachable commits.

The first two-parent import commit `ca93f8e8b863ba20b64579e0a8d85089e871c680`
has the two baseline source commits as parents. Its `apps/practice` subtree
has the source Git tree `e2a86c4ca202a246a126c99c806a37df107cb50e`; every file
and mode is identical. No history rewriting, squash, submodule, or nested
Git metadata. Run:

```sh
git merge-base --is-ancestor 65b20b32e52732688c3027d31166df0cd77f2edf ca93f8e8b863ba20b64579e0a8d85089e871c680
git rev-parse ca93f8e8b863ba20b64579e0a8d85089e871c680:apps/practice
git rev-parse '65b20b32e52732688c3027d31166df0cd77f2edf^{tree}'
```

Import audit: names in current and reachable Practice history contain no
local environmental files, credential files, database dumps, PDFs, or
dependency directories; only the committed `.env.example` template.
A limited local scan of 3,275 historical text blobs found no common key or
token signatures. This does not establish a comprehensive secret scan;
the existing hosted security checks remain mandatory. Preserve the original
source and all applicable licences/attributions. No copyright clearance or
independent educator review is asserted here.

Public baseline browser captures: website at 390 and 1440 px returned
HTTP 200; LMS 390 returned HTTP 200 but remained loading during capture.
Fresh desktop LMS/Practice baseline attempts were interrupted by the
network/browser environment, not established app regressions. Independently
verified public Practice screenshots from the same exact source release
show the light-grey mute tape on and off. Authenticated learner data is not
used for migration verification.

## Gap map and milestones

- **1. Import:** complete exact source/history checkpoint.
- **2. Workspace and Tomy:** register the Practice and shared Tomy packages,
  preserve independent builds and standalone lock contracts, reconcile
  source differences; verify both host adapters and retain local preferences.
- **3. Regression:** clean frozen install, production builds for all three
  applications and existing suites, actual browser comparison and timing.
- **4. CI and deployment:** independent checks and guarded staging/release
  workflows; protected environment credentials prepared separately, with new deployment switches still disabled.
- **5. Cutover:** blocked pending verified parity, rechecked source heads,
  environment/rollback evidence and passing release prerequisites.

The latest Practice source supplies travel, antic/nap/gaze, SVG and WebGL
rendering, adaptive outline, and light-grey mute tape. Portal source
adds protected callback scopes, route and account cleanup, cancellation
and pause safety, host panel placement, and quiet/no-auto voice semantics.
Each requires explicit reconciliation and regression tests; copying either
runtime over the other is insufficient.

## Boundaries

The three web frontends remain separate. Only shared frontend code and
approved host adapters move; no production database, session, secret,
account, grading, entitlement, API contract or storage changes. The
website remains a static export; Portal remains a Next.js/FastAPI/Docker
application; Practice remains TanStack Start/Vite with separate
Cloudflare/Hostinger and Records services. No mandatory sign-in for
anonymous Practice activities. No data or auth cross-origin migration.


## Verified live rollback baseline and cutover gates (1 January 2027)

The authenticated operator performed read-only on-host/provider verification.
These are the current and two prior verified source identities, not an authorisation
to overwrite either service or a claim that all rollback binaries already exist.

| Target | Current | Previous | Previous 2 | Recovery status |
| --- | --- | --- | --- | --- |
| Website | `4749b66bdae04eb9869f4059e05c787c79c639b9` / build `iXZrQ1owzUzX1Yr3CQtoe` | `b930e957762d31194c6bb43b451796bb9eb8a681` / `HSWjzCcHm4azX3bbp46U8` | `0442387ed4829a413eaf6f31f9ca3671b2d6a3ae` / `4IgvNwU55oBjkNwuEOkkG` | Three existing release archives and receipts verified |
| Portal | `4749b66bdae04eb9869f4059e05c787c79c639b9` | `b930e957762d31194c6bb43b451796bb9eb8a681` | `da1c0a7c35b15e1f20a48d2a0c5f1fd1e07f697b` | Live image/health verified; older exact binaries missing locally and recovery reconstruction must pass schema and runtime tests |
| Practice site | `65b20b32e52732688c3027d31166df0cd77f2edf` | `a9829ce4bce24c853a917bedbf5480aeb07dfa72` | `71b3ec862bb13b701a4043b42ff9f11634bc4a9b` | Three exact host archives verified in private durable copies; third on-host point must be restored/staged without replacing live |
| Narration Worker | `a6c9ab70-bb9d-4c48-aace-0d324d2da144` | `2f302d70-8069-4d0f-86bd-52264b1c165c` | `3c4e0179-5c02-4db1-9cb5-ab07630801ca` | Provider readback confirms current 100% traffic and both prior deployable versions |

The Portal's actual live image identity is
`sha256:ccde8150865facd6e24da2a2968572847600786111797418d4abcda1365387cf`.
Read-only Alembic head is `e91a6f4c2b7d`; older source diffs did not change
migration/model paths. A rebuilt old release is a **new reconstructed artifact**,
not the original historical binary, and must be proved compatible in isolated
runtime and database checks before counting as a verified rollback point.

The existing Practice receiver is administrator-managed outside the application
mount: it currently deletes all but current and one prior release. The source
revision removes unattended rollback cleanup, verifies exact local health, and
records a checksummed receipt. Before cutover, the authorised operator must back
up the prior receiver, install and verify the reviewed exact revision under the
existing restricted SSH boundary, restore/stage the second prior verified archive,
and independently verify that the active release and two previous recovery points
remain intact. Never perform both old and monorepo Practice deployments together.
Keep the new deploy switches off until the candidate passes all gates, production
credentials and reviewed environments are ready, and the previous production
deployer has been disabled for cutover with an explicit rollback procedure.
No production secret values, user data, account permissions, DNS or API contracts
have been changed by this migration source branch.

The initial three scanner/contract blockers were resolved. Combined full-history
and current-source Gitleaks passed using only exact previously reviewed historical
dispositions; the 14 distinct dependency-lock advisories were remediated and hosted
security [53125912997](https://github.com/nirzaf/studytomyportal/actions/runs/53125912997)
passed both scans. Website hosted typecheck/build
[53126570870](https://github.com/nirzaf/studytomyportal/actions/runs/53126570870)
passed with the explicit shared React type dependencies. The Practice browser test dependencies were aligned with the Website-supported Playwright 1.66.0, including the standalone Practice and E2E locks, after typechecking detected two different Page implementations. Browser suites and security scans remain required. The final combined
main/PR candidate, full browser tests, current rollback reconstructions and
production smoke are still required. No release or completed-migration claim.


The final source deduplication moved only the three existing byte-identical grouped
Tomy narration assets into `packages/tomy/assets/recordings` (1,473,708 duplicate
bytes removed), preserving their same-origin public URLs and SHA-256 checksums.
Nineteen pure re-export compatibility files were removed and their users import
`@studytomy/tomy` directly. Host-specific coaching, auth and page adapters and all
game/lesson recordings remain. Source/asset drift checks enforce the shared boundary.


### Isolated reconstructed Portal recovery candidates

The two prior exact source revisions have now been rebuilt as new private
linux/amd64 artifacts (not the original historical binary bytes) with pinned
available base image digests and frozen source locks. Reconstructed image IDs:

- `b930e957762d31194c6bb43b451796bb9eb8a681`: `sha256:84e93f66d74b3b8263f4fcf7e08445c8f177f39729306e52590dd487ca6a1f1e`.
- `da1c0a7c35b15e1f20a48d2a0c5f1fd1e07f697b`: `sha256:ed249ecbd36b1e3b4721403bd42ca56885cc950b9c3366b19b51511d953e0201`.

Both pass the original combined-image smoke, exact current-source isolated
PostgreSQL head `e91a6f4c2b7d`, migration guard `pending_count=0`, unchanged
schema fingerprint `ef4d4248bf51bdf6926cb50a809d26197e1e4c2210a6613afdc2adf555c99691`,
and actual Portal app/API health. The `b930 → da1c → b930` isolated rollback
cycle preserved that fingerprint. The exact original live Portal OCI image is
privately preserved; each reconstructed archive's complete OCI blob/layer
inventory is independently verified. No live database mutation or release
activation was part of the test. On-host recovery-only staging and readback,
and the explicit exclusive cutover, remain required.


### Candidate acceptance checkpoint (before release)

The operator has now staged the three exact Practice host recovery archives
and the three Portal OCI archives (one original live image and two tested
reconstructed prior images) in private, root-owned recovery storage. The
server re-read the SHA-256, byte length and ownership of all 16 relevant
archive/receipt files, and both reconstructed Portal images were loaded as
unique recovery-only image aliases with their verified IDs. The original
Portal and Practice live release identities remained unchanged. Provider
read-back also confirmed all three deployable narration Worker versions;
all six Practice site/Worker CI artifacts were retained privately with
their original checksums. This is recovery preparation, not activation.

Protected main-only deployment environments have been created under explicit
owner authorisation. The new Hostinger automation-only key is restricted to
the existing fixed Practice receiver command; arbitrary SSH commands were rejected. The new receiver must still be installed and verified during cutover.
The Portal deployment identity is not authorised on the host until the exact
reviewed, fixed-command receiver is installed. All new deployment switches
remain off, and the existing Practice deployment is still active. Scoped Worker editor access in the new protected environment must be verified before its publication. Never use
an unrestricted SSH key, copy existing credential values, enable overlapping
deployers, or substitute a candidate archive for a verified release.

Candidate evidence to date:

- The full Portal CI checks for `23d7e074adc876d8110783b65404a1942efe9dab`
  passed (19 jobs). Practice and security checks for that revision passed too.
- Practice CI [53129210881](https://github.com/nirzaf/studytomyportal/actions/runs/53129210881)
  and security [53129210885](https://github.com/nirzaf/studytomyportal/actions/runs/53129210885)
  passed on `83ec3dea82f8920f159a6e0c0b88fbe36efff44b`, including all four
  Practice browser shards, full-history and tracked-source secret scanning,
  and the dependency vulnerability scan.
- Portal CI [53129210941](https://github.com/nirzaf/studytomyportal/actions/runs/53129210941)
  rejected a stale audio-test fixture that still read the removed per-app
  source copies. The focused correction stages both hosts using the actual
  shared build helper, maintains the original prompt coverage/timing checks,
  and verifies the canonical byte lengths and SHA-256. Pinned Bun 1.5.0
  local focused audio test: 9 passed, 551 assertions; combined Portal/shared
  Tomy regressions: 33 passed, 793 assertions.
- Website static export, lint, typecheck and 189 unit tests passed on prior
  candidates; three-browser acceptance has not passed yet. Historical
  website CI did not run that suite, so earlier green builds are not proof
  of browser parity. Do not release with a cancelled or failing browser gate.

Browser acceptance retains rendered PNG evidence for the Practice and Website
Tomy views at 320, 390, 768, 1024 and 1440 pixels, muted/unmuted transitions,
and scroll/contrast checks. Portal's enrolled synthetic learner acceptance
runs only against a loopback instance, blocks non-loopback browser traffic and
retains the responsive mute/scroll/keyboard/fallback screenshots without
accessing production learner data. Screenshot files and reports are
workflow artifacts, not newly invented visual proof: inspect the actual
successful output before signing off. Website additionally emits bounded
per-test assertion diagnostics while retaining the complete browser report.

All gates must pass on the exact final combined revision before merge or
deployment. Previous intermediate successes cannot stand in for that proof.


### Independently reproduced and corrected Website mascot regressions

An isolated Mac operator built exact original Portal/Website `4749b66b`
and migrated candidate `83ec3dea` without live authentication. The original
passed four representative Chromium cases; the migrated run passed the
same lesson demonstrations but exposed a reduced-motion tape duration of
0.00001 s due to the host's global override, and a real mid-flight tap
teleport: trusted touch missed the panel twice after the avatar jumped
roughly 94–104 pixels in about one millisecond. The settled open/close
position had been stable; sampling a deliberate walk as if stationary was
also an incorrect test precondition.

On exact `64ca1c31370aa10732e66438cec4ddafa72d0525`, 10/10 representative
one-worker Chromium tests passed in 31.2 seconds, including six previously
failing Website lesson/preview scenarios, continuous visible avoidance
walk and exact settled-position equality, pin/cancel/rotation, zero-duration
mute tape persistence and the new trusted touch-during-walk regression.
Independent additional real touch/tap and mouse replays all opened the
panel with measured drift 0.01–0.02 px, no page errors; actual mid-flight
touch/mouse drags retained the chosen endpoint and manual pin, cancelled
touch restored automatic clearance without pinning. The settled touch
panel was visually inspected in a 390 × 844 viewport, fully opaque and
contained at x12/y12/width352/height641.34. This is genuine local candidate
evidence, not proof of the final hosted cross-browser release.

The source correction scopes true zero-duration tape transitions to
reduced-motion/still mode, preserves the currently presented position
under the pointer, and captures the open panel without falsely creating
or rewriting a user pin. Normal visible walk animation remains intact.
All 33 focused Portal/shared Tomy unit tests (793 assertions) and shared
TypeScript passed. The subsequent Website matrix and receipt pipeline
reduce contention and reuse the tested static export without bypassing
any of the three browser engines or the required release gate.

Additional independent one-worker WebKit/Firefox verification on exact
`64ca1c31370aa10732e66438cec4ddafa72d0525`: WebKit 10/10 passed; Firefox
9/10 passed with a sole numerical geometry mismatch. Two independent
Firefox browser traces measured settled/closed y=568.13330078125 and
open y=568.1333618164062 (0.000061035 CSS px difference), with x and
size unchanged, 54 distinct visible movement frames, exact zero x/y
range across 32 rapid scroll samples, connected avatar and zero page
errors. The open/close comparison therefore permits only 0.01 CSS px
per coordinate to account for browser floating-point layout conversion;
the continuous journey, exact scroll-position set, true touch freeze,
visibility, clearance and all other invariants remain enforced. This
does not change the production animation or permit a visible jump.

The exact `1cce940d417ed9d25460fc28a2e0a10ca0aa06e5` local Practice
unit stage passed 1,457 tests in 143 files (717,501 assertions). The
original 1,459 Practice unit count included two presented-travel
tests; their source moved byte-for-byte into the shared package
(SHA-256 `a0eac7285b566bedf745fae7392673ac5f8d12361577111997398b9636532a9d`).
The separate mandatory shared package unit gate passed three tests
(18 assertions), including those two and the new recorded-audio
identity test. Combined coverage is therefore 1,460 tests, not a
removal of the two existing motion regressions.


### Full 1cce hosted checkpoint and additional browser corrections

Exact `1cce940d417ed9d25460fc28a2e0a10ca0aa06e5` passed Portal CI
19/19 (1,167 Web unit tests, 1,478,962 assertions, 12 actual synthetic
browser journeys and exact combined image smoke), security both scans,
and Practice all required checks/design 8/8. Practice 307 browser
cases completed, 306 first attempt and one existing number-line model
test on retry. The first failure trace was not retained; the successful
retry showed the expected objective and actual control. Source review
identified an independent possible race: progress-store hydration
previously advertised the provisional SSR question as ready before the
actual saved practice session was reconciled. The narrow readiness
barrier now prevents early interaction/nudges, and a real-browser
regression observes the first ready model after restoring a saved
base-ten objective, then the real number-line Explore interaction. This
is a justified readiness correction, not a proven diagnosis of the
missing initial trace.

Website exact static build and 189 unit/lint/typecheck, all three
artifact receipts, passed, but full matrix browser acceptance was red.
Independent one-worker Mac repro passed all six additional Firefox
cases (11.5 seconds), nine WebKit physics/guide/tank/train cases
(1.7 minutes) and seven Chromium responsive/guide/education cases
(16.7 seconds). Receipt-verified actual PR static artifact 97 files
(synthetic merge checkout `f07f57613ed6bb2f560274637be50817adb397f4`,
not live) independently ran on pinned Linux Firefox one worker:
the assistant disclosure and actual manual walkthrough drag passed;
only the already measured 0.000061 CSS-px geometry assertion failed.
Local diagnostic Serve could not query network interfaces in the
sandbox, so the same unchanged verified bytes were served over a
local-only Python static server; this is not claimed as identical
production runner hardware.

Hosted traces nevertheless showed real guide overlap over native
`summary` controls; the guide now prioritises actual interactive
clearance over decorative text/sticky placement and permits click-through
of decorative nonbutton regions. A scientific/grammar feedback status
has an explicit accessible name, preserving the separate guide live
announcement. Trusted moving touch and walkthrough takeover tests
now measure the actual current hit target and actual started/cancelled
drag, not stale coordinates sampled hundreds of milliseconds earlier.
The original real press snap correction and all no-jump/no-remount
assertions stay intact.

Real headless Linux WebAudio can be suspended indefinitely despite
approved recording HTTP200. Production now bounds unavailable output
startup, releases sources and listeners, falls back to an available
local device voice or honest Audio unavailable text, preserves intended
pause/stop/mute and stale-request semantics, and unlocks the output
within the user gesture when unmuting. The dedicated suspended-device
unit regression passed in addition to all six previous speech lifecycle
tests. See [CI-affected project record](CI-AFFECTED-PROJECTS.md) for
the actual audio endpoint, WebGL capability, browser sharding, and
timing evidence. No final release is asserted until the new exact
full browser matrix, all existing gates and actual production
rollback/deployment prerequisites pass.


### Exact 7f13 additional browser evidence

The exact `7f13f40a71b5b17bbb80b790b9ebd049a2067153` candidate
has a green complete Portal CI run (19/19) and both security scans.
Practice's previously retried all-manipulative check passed on the first
attempt. Its genuine optional Slipstream 3D run failed the old 5-second
visibility poll, but the retained retry trace proves the actual loading
indicator appeared about 0.01s after selection and the rendered 390px
canvas appeared 7.39s after selection, 2.36s after the original timeout.
Thirty requested resources returned HTTP 200; no application error or
missing chunk was observed, and Chromium recorded a GPU stall. The
specific real 3D initialization gate now requires actual renderer
`data-ready=true` within 15s, a visible canvas, removed loader, actual
rotation and every original subsequent physics/educational-state
assertion. The scientific model and its outcomes are unchanged.

A separate Practice test first reported x=802.665 CSS px after restoring
a saved x=12 pin; its successful retry proved the actual drag, persistent
pin and rotation all worked, but its initial failure trace was not kept.
A source review found an independently plausible startup race: the
relative saved pin becomes a pixel position only after the first layout
measurement. The first provisional position must never be used as a
travel origin. Both host adapters now wait for that viewport measurement
before starting travel. The new real-browser observer captures the
first visible restored pin and requires x/y=12 with no flight, followed
by the full existing reload, real drag, viewport and keyboard regression.
The initial failure cause is not asserted without its trace. Practice
now retains both original failures and retry traces/screenshots.

The floating Website guide's previous test used Playwright trial/click,
which can scroll its partly visible control and change its literal
operation from Perform to Bring. Revised acceptance clicks the current
hit-tested actual button after nine stable layout frames, performs a
real Bring only if needed, and requires actual synthetic capture,
trusted real avatar hit, cancellation without completion, and the
original precise drop. The independent Mac diagnostic succeeded in all
three engines. The updated exact test also passed (11.2s, 15.4s total)
in actual pinned Linux Firefox against the unchanged 7f13 hosted
97-file static artifact (synthetic checkout
`2ac1e621001eb50f998dd78e9690d7a5616453af`, workflow run 53134551065
attempt 1, SHA-256 `867a152323edcdbdfbb4465223d20e6374e80786485b282212a4c9ce7b44b5d3`).
All 97 individual file hashes/sizes and original ZIP CRC were verified
before serving those exact bytes on localhost. The original real page
error, pointer capture, cancellation and geometry assertions passed.
This is candidate verification, not a public release.


Exact 7f13 Practice browser suite: 308 cases across four shards,
306 first-attempt passes, one successful retry and one failed actual
3D initialization deadline. The new saved-session readiness
regression passed first try (7.6s), as did the previous all-manipulative
test. The final two specific corrections above strengthen evidence,
not cut scope. Practice isolated frozen install, full TypeScript,
27 targeted case discoveries and all changed source formatting pass
locally. A local pinned Chromium download was refused HTTP 403;
no substitute browser or claim of a local Practice E2E pass is made.
Website exact7f13 Firefox full hosted matrix passed (108 runnable,
seven explicit skips) on advancing real Linux audio output; WebKit
had two actual input-delivery test failures, not false green, and
Chromium 115 cases were prevented by the actual audio preflight.
The final Plant cell trace shows four successful real presses,
the intact fully visible final guide/Start quiz state at 3D step
5/5 and fourteen scrolling-into-view timeouts without a fifth
actual pointer input. The full guide's automated visitor now uses
stable, hit-tested, trusted physical pointing with no implicit test
scroll and checks every actual pointer hit, while retaining the
original completion and replay assertions/deadlines (50s/70s).
See the [affected CI record](CI-AFFECTED-PROJECTS.md) for measured
run totals and the outstanding successful verification.

The revised full-guide trusted pointer test on the same unchanged and
receipt-verified 7f13 static bytes in the actual pinned Linux Firefox
passed three representative journeys with every physical press proven:
Plant cell 17.1s, Mass and velocity 25.6s and the mobile activities
guide 11.6s (3/3 in 58.9s including setup). All original guide-finished,
next/replay, mobile geometry and page-error gates passed. This supports
the specific delivery correction; it is not a replacement for a full
hosted three-engine run or proof that Chromium's new private audio
preflight has passed.

### Exact ba68 retained first-failure evidence and corrections

Exact `ba68eecb535b72d9ce6918b9855f5ea5b1c4f063` validated all
19 Portal checks (1,168 Web units, 1,478,970 assertions and 12
synthetic browser journeys), both security scans and all ten Practice
gates. Practice's 308 browser cases included 307 first-attempt passes
and one serious transient accessibility finding that passed only on
retry. The previously failing actual Slipstream 3D at 390px
(20.0s) and saved-position reload/drag (15.4s) passed first attempt.
The original axe trace was retained: real greeting controls initially
had contrast 2.08:1 and 3.3:1 rather than required 4.5:1, and the
panel extended beyond the actual right viewport edge as the mascot
travelled to its left-side landing. At the end the same panel was
opaque and fully visible. This was a real visible accessibility
defect, not simply a wait to hide from axe.

Both adapters replace the entry fade with the existing small
transform-only pop and stop dimming interactive text while dragging.
Reduced-motion open Practice help relocates without fading text;
the existing closed-avatar reduced-motion fade remains. The shared
presented-panel hook bounds the actual visual rectangle (including
the current WAAPI travel offset), keeping the host's anchor,
focus, pin, content, movement and layout while independently applying
a clamped panel translation before paint and on active travel/entry
frames. It removes its own prior correction when recalculating,
caps dimensions to the actual visual viewport, keeps the existing
host height reserve and tears down frame/resize observers. It does
not sample the whole page on scroll or leave a stationary RAF loop.
Three pure exact-geometry tests and focused real-browser entry
tests for the two host adapters exercise first rendered geometry,
the real CSS animation at 0/40/90%, actual effective opacity,
native control fit and axe contrast while the panel is visible.
The existing all-route axe and movement tests are retained.

Website all six real audio preflights passed and every 345 listed
browser case ran: 322 passed, 12 failed, 11 explicit capability
skips. Chromium2's actual advancing audio clock was
0.011609977324263039 to 0.046439909297052155s (trusted real source,
no error); its 57 browser tests all passed, including previous
manual takeover (2.8s); WebKit2 and Firefox2 also green. The remaining
suite failures were traced to the generalized guide acceptance
helper, not missing educational outcomes in all those cases. In
three exact Chromium final-step traces the visitor's real trusted
final input succeeded and the DOM actually reached Guide finished,
then a stale locator waited 39–44 seconds for an action already
replaced by the replay control. Other traces revealed repeated
input while the synthetic guide drag owned the pointer; the proof
listener saw no event (still “waiting”), not a proved missed click.
Real busy state now appears in the guide's accessible busy and
disabled state without losing keyboard focus, with cleanup on
completion/cancellation and the existing genuine pointer protection.
The acceptance helper reads current control synchronously, clicks
the exact actual ready step with ordinary native delivery, never
repeats an already delivered action on that step, and uses a
stable hit-tested physical fallback only if no native input was
delivered and that same state remains. No force-click or fabricated
event. Real unrelated control activation is still an error; the
existing 50s/70s deadlines, full completion and replay stay. The
original 3D synthetic-pointer safety and manual takeover regressions
also prove readiness releases rather than remaining falsely busy.
Full exact revised browser and deployment gates are still required.

The next local-only exact `5612a8d772351e7fcdefefa94b1d203baaadc6d1`
production Website builds succeeded independently (cloud Linux
and Mac). Actual new entry/contrast/viewport/axe tests passed at
320px and 1440px in Chromium and Linux/Mac Firefox; WebKit passed
the same initial entry/contrast/viewport assertions, but real
dragging exposed another reproducible native-focus difference.
The actual WebKit trusted pointerdown/mousedown reached the
avatar inside the dock, then WebKit moved focus from the open
panel to MAIN before native capture notification. The document
outside-focus handler closed the panel during the valid grab.
The adapters now preserve it when the synchronous actual grab ref
is active; ordinary outside keyboard focus and real outside
pointerdown still dismiss. Actual Chromium candidate screenshots
of the 40% entry frame and actual pressed desktop drag retained
solid text, all measured viewport bounds and no page errors.

Two local assisted guides also proved that a normal native
Playwright click may cause the floating action's label to change
from Do to Go during implicit auto-scroll, before the actual
trusted event arrives. A pre-click sampled Do therefore cannot
be treated as a performed Do when the real event only accepted
Bring. The guide publishes an accepted-action sequence only
after the handler's real guard passes; the test records the
actual event-time step/label and only suppresses genuinely
accepted actions. Its existing same-state physical fallback,
full guide completion, replay and deadlines stay intact. The
local pinned Linux manual takeover trace also showed a legitimate
synthetic drag already completed after a 1.2s slow automation
round trip; the test now freezes the browser's own timer/frame
clock only while the real synthetic pointer is active, delivers
a real trusted pointerdown and explicitly proves cancellation
before resuming the clock, without changing the production drag
duration or synthesizing the visitor's pointer. The existing
precise drop and capture-restoration assertions remain.

Exact `c7a57c408ed9ad64917ce1c95c0608d59af83e93` independent
production builds and prior-failure real-browser retests passed
16/16 focused cases: seven Website on Mac Chromium/WebKit, seven
Website on Linux Firefox and the two actual Practice greeting
cases on isolated Mac Chromium. Hosted Practice all 310 real
browser cases passed first attempt, zero flaky, including the
original /practice/L01 axe and both greeting contrast/viewport
regressions, actual Slipstream canvas and restored pin. The sole
Practice checks failure was standalone shared TypeScript generic
inference of an impossible number/string intersection; the
explicit Omit-based return accurately describes the same runtime
string max-height while retaining every other property. Actual
standalone shared unit/type checks and the three consuming app
typechecks passed. The original shared geometry tests are
unchanged.

The c7 hosted Firefox full phone balance walkthrough also exposed
one remaining helper assumption: x+3=7 requires six accepted
lifts *within the same guide step*. The retained trace verifies
one real native accepted left lift (x+2<7), then the actual next
right-side target, and 67 following polls with no repeat input.
The guide's existing real post-action guard now exposes its
settling readiness until it expires or an actual step changes.
The test uses the actual accepted action generation and visible
busy-state release, rather than suppressing the same step
forever. The existing mobile case now explicitly proves exactly
six distinct real accepted lifts alternating left/right and the
actual working x+3=7, x+2=6, x+1=5 and x=4 before advancing to
the real next equation, then requires the original guide finish,
replay and responsive geometry. Neither model truth nor original
guide deadline is changed. No completion claim until final exact
hosted validation and controlled cutover.

### c7 browser acceptance evidence and bounded completion

The exact c7 desktop Electric circuit trace finished its real sixth trusted
action and displayed Guide finished 2.282s after the previous cumulative
50s timer. The nested retry deadline had already abandoned an in-flight
action. Await each bounded action to completion, observe accepted generation
receipts synchronously, require progress, and bound the whole Electric
journey to 65s (85s full case). For Momentum, the retained c7 Chromium
trace shows the first genuine watch-only experiment took 21.45s. Its
second watch advanced to 2.20 simulated seconds at the previous 50s whole
journey deadline, with the independently calculated actual model terminal
19/6s; approximately eight real seconds remained at the measured cadence.
The 70s Momentum journey (90s full case) watchdog reads the real displayed
experiment time to distinguish ongoing progress from a stalled result; all
result, native input, completion and replay assertions remain mandatory.
Other guide journeys retain 50s/70s. The established scientific simulation
step cap and physics remain unchanged. The exact 3D interruption trace
completed all actual safety checks, including genuine interruption and
readiness release, with the final step assertion just 584ms beyond the old
30s whole-case timer. The scoped 60s overall case retains each original
assertion and its individual bound.

The WebKit phone tank replay trace already showed a fresh first step and
real reset tank, but the moving target was now above the viewport; its
legitimate visible Go to this step action is followed using trusted
viewport input before the original hand/step-one assertion (not a forced
scroll or synthetic target click). The exact intermediate c1a Linux Firefox
local production build passed the three phone balance, tank and practice
journeys including all six alternating balance operations and replay.
The c7 second WebKit shard never reached browser execution after a sustained
browser installation stall: no success is attributed to it; the next exact
candidate must run and pass the entire six-shard matrix.

The exact eba Linux replay retained a transient real target-motion race:
its newly reset teak changed the remote from Bring to Do between sampled
aim and dispatched native click, and the strict unintended-action
assertion caught the actual accepted first operation. The replay now
requires the *highlighted target ring itself*, remote hit area and scroll
position to remain stationary throughout a bounded 500ms sample, longer
than the existing ring transition and scheduled automatic bring. It
observes an unchanged action identity/generation and still-away target
before attempting the trusted Bring. The no-unintended-action proof and
original first-step/hand assertion remain unchanged.
