# Affected-project CI/CD

The [change detector](../../scripts/ci/detect-changes.ts) selects checks and identifies release inputs. PRs
compare the merge base and full head; pushes compare the complete range,
including deletions and both sides of renames. Workspace dependency manifests,
tracked source imports, and declared runtime edges include transitive consumers.
The required `Full regression` summary always exists; it rejects missing,
unexpected skipped, failed or cancelled required jobs. Unknown inputs or
unavailable comparison history run full validation, never an inferred deploy.

| Change | Website | LMS/API | Practice |
| --- | --- | --- | --- |
| Website source | Build, test | — | — |
| Practice game/curriculum | — | — | Build, test |
| LMS source | — | Build, test | — |
| Shared game engine, player or learning types | — | Build, test | Build, test |
| Shared Tomy | Build, test | Build, test | Build, test |
| Backend or API contract | Dependent tests if imported | Build, contract, database and browser tests | Dependent tests if imported |
| Docs only | — | Documentation validation | — |
| Test only | Affected test gates | Affected test gates | Affected test gates |
| Root lock / shared configuration | Build, test | Build, test | Build, test |
| Unknown comparison | Full | Full | Full |

Security scans remain mandatory. The [detector suite](../../scripts/ci/detect-changes.test.ts) covers the
matrix plus multiple apps, deletion/rename, shared dependency closure, unknown
history, failed/cancelled/concurrent deployment attempts, verified rollback, and
exact required status results. A verified deployment base is distinct from an
attempt or Git event: a failed/cancelled attempt never advances it, and a verified
rollback records the actual restored revision. A success without verifiable
revision evidence blocks automatic deployment. The independent production workflows
use the same comparison wrapper, and main CI adds outstanding changes since each
verified release. Exact old Website build IDs are mapped to independently
verified on-host receipts; new static builds use the immutable Git SHA. Portal
renders a revision header for SHA-built images (the verified legacy Next Flight root `b` build ID is parsed strictly), and site/Worker health endpoints
report their exact Git SHAs. The time-limited pre-migration Portal image-digest evidence and
Worker provider attestations are checked again under the actual deployment lock
or provider query before publishing. A missing or mismatching identity blocks
that release; unknown comparisons force full validation. Full detailed path
and rename evidence is uploaded as an artifact, while compact job output stays
below GitHub's one-megabyte limit. The three scheduled workflows perform a full
regression without deployment.

Required check guidance: [GitHub required status checks](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/troubleshooting-required-status-checks).

## Reading a run

1. Start with the detector’s plan. A change to `packages/tomy` reaches three hosts. An edit to a guide test runs browser validation even if the exported application is unchanged.
2. In the [website workflow](../../.github/workflows/website.yml), Chromium, Firefox and WebKit each run two complementary test lists. One runs the long guided journeys. The other uses the inverted list, so newly added specs are included. Both consume the same verified export.
3. [Practice](../../.github/workflows/practice.yml) has four browser jobs, plus separate build, records, design and code checks. Before a release the protected Worker preflight checks the active version. A superseded run cannot claim publication.
4. Check the deployment job and its [release record](https://github.com/nirzaf/studytomyportal/releases). A green validation or a skipped deploy does not establish which revision is live. The [operator guide](DEPLOYMENT.md) explains the public probes and recovery path.

The measurements below describe specific historical runs. Use the current workflows for shard selection and the current repository rules for required checks.

## Baseline and outcomes

Before migration: Portal baseline CI 18 successful jobs, 291 seconds wall time;
website validation 40 seconds; full Practice baseline 1,459 unit and 307 browser
tests. Exact run links, source SHAs and limitations are in the
[Migration record](MONOREPO-MIGRATION.md). The initial local detector's 18 tests and 37
assertions passed. The later combined detector, legacy identity, local selection
and deployment-range suites passed 30 tests and 127 assertions before the final
legacy rollback mappings were added. The 5,000-long-path import regression passed;
the hosted output-limit correction succeeded. This is not an end-to-end CI timing claim. A later measurement
must record exact commit and compared change, jobs selected, queued/executed
runner minutes, cache state, test count and wall clock. Full-catalog and shared
Tomy changes intentionally keep all affected gates. No speedup is yet claimed.


## Measured baseline and actual plan audit (1 January 2027)

Historical same-source full-run job durations, fetched from GitHub's actual
concluded jobs: Portal `52788417137` had **1,539 runner-seconds** across the
15 heavy logical gates (including all three image matrix builds), and the
Website job took 40 seconds. Practice `53120454755` had **1,423 runner-seconds**
for its four browser shards, build, checks and records (excluding deployment).
These sums are not wall-clock times: GitHub jobs execute in parallel.

The real dependency graph of 9,505 tracked paths at the migration branch,
not a toy graph, took 642 ms to discover locally. The following simulation
uses representative tracked paths and the old **measured** Portal job durations
only to estimate avoided heavy runner work. It is not a measured new CI run.

| Representative change | Heavy Portal jobs selected (15 possible) | Modeled Portal heavy runner seconds | Other validation selected | Deployment inputs |
| --- | ---: | ---: | --- | --- |
| `apps/website/src/pages/404.tsx` | 0 | 0 | Website | Website |
| `apps/practice/content/iprimary/cam-stage-4-maths.json` | 0 | 0 | Practice | Practice |
| `apps/web/components/Admin/AdminLeftMenu.tsx` | 8 | 974 | — | LMS/API |
| `packages/tomy/tape.ts` | 8 | 974 | Website, Practice | All three |
| `apps/api/src/services/__init__.py` | 10 | 1,433 | — | LMS/API |
| `docs/studytomy/README.md` | 1 | 42 | — | None |
| `apps/practice/tests/e2e/tomy-tape.pw.ts` | 0 | 0 | Practice tests | None |

This preserves the benefit that Practice previously had as a separate repository,
without running all monorepo builds and browser suites for an unrelated change.
Website-only edits no longer schedule Portal heavy jobs; docs-only edits do not
deploy. The estimate excludes analysis/summary jobs, mandatory security scans,
new Website three-browser acceptance, Practice design and deployment. It therefore
must not be reported as measured end-to-end speedup or a promised price saving.
The exact final hosted full candidate and later like-for-like single-app changes
are the appropriate measured after comparators.

The Practice site and Worker build candidates are uploaded even while deployment
switches are off, allowing verified private staging before exclusive cutover.
Their immutable artifact names include SHA, run ID and attempt; each receipt
records actual Bun and Node versions, platform, architecture, root lock digest,
file inventory, byte lengths and SHA-256. Production publication re-verifies the
same run/attempt/source and every exact file before using credentials. Candidate
artifacts are not a release, and unverified or altered files cannot be deployed.

A change to Website Playwright configuration selects the Website static build
and its actual browser suite without selecting deployment. Website unit-runner
configuration still selects the unit/validation gate only. Practice design-test
and formatting configuration never count as production input. A workflow or
central CI detector change validates all three independent applications and all
required gates, but alone does not make any application eligible for deployment.
The final detector/artifact/release-base suite includes these additional three
regression cases (29 tests, 111 assertions with pinned Bun 1.5.0).


### Website static export acceptance and release identity

The independently isolated original and migrated Website builds exposed two
actual mascot regressions rather than six broken lesson implementations:
a global reduced-motion transition override, and an active-walk touch
teleport that moved the tap target out from under the finger. The previous
single-runner Website acceptance also had many timed-out cases that passed
using one isolated browser worker. Keep every original assertion, browser
and timeout, and split the browser workload by engine (Chromium, Firefox,
WebKit) and two independent one-worker shards per engine (six isolated
workers in total, no fail-fast). The single validated static export
is built with the exact Git revision as its build ID. It is retained with a
SHA/run/attempt/toolchain/platform/root-lock/file-inventory receipt. Each
engine downloads, verifies and tests those same bytes. The always-present
Website aggregate rejects an unexpected skip, failed or cancelled engine.
The inventory is 345 listed project/test cases (342 existing, plus the new
trusted touch regression listed for each engine; its DevTools-only test
explicitly skips unsupported engines).

The Website production workflow consumes that exact static artifact from
the successfully completed main-push validation run, not a fresh build.
It rechecks the current main SHA, previous live revision, exact workflow
path/run/attempt, completed-success status, receipt identity and every
static file. An expired/missing artifact, a newer attempt or an altered
file prevents publication; rerun the full exact validation workflow rather
than reuse a prior attempt. Cross-workflow artifact download uses only the
repository's read-only Actions permission
([official download-artifact inputs](https://github.com/actions/download-artifact/blob/main/action.yml)).
Bun package downloads and per-engine Playwright binaries are cached with
platform, architecture, runtime and root-lock identifiers; installation and
receipt verification still run on a cache hit. No output is trusted from
a cache as a deployable release.

Local validation of this CI change: all 30 detector/receipt/release-base
tests (120 assertions), eight actual aggregate status-shell cases, exact
same-run and cross-workflow receipt CLI checks with rejection of a stale
attempt, actionlint and all workflow shell syntax checks, plus all 345
Playwright cases discovered. Hosted execution on a new exact revision is
still required. Browser engines now run independently to reduce resource
contention and eliminate redundant static compilation, but runner minutes
and wall-clock time may differ. Measure both separately; no measured
speed or pricing claim is made before the exact matrix runs.


#### Measured failed-run comparison and revised Linux environment

Exact candidate `83ec3dea` ran 342 Website project tests on one five-worker
runner: 282 passed, 51 failed, nine existing platform skips, 19.6 minutes.
Exact `1cce940d` separated engines (two workers each), with 345 cases:
Chromium 102 pass/13 fail; WebKit 101 pass/10 fail/four skips; Firefox
101 pass/seven fail/seven skips. Wall time 837 seconds (13m57s);
detector 11, static export 78, Chromium 699, WebKit 697, Firefox 385,
aggregate 3 runner-seconds. All three engine jobs verified the same 97-file
static export receipt. This is a failed-to-failed experiment, not a
successful speedup or proof of final readiness.

Actual WebKit traces showed correct-but-slow simulation progress:
Momentum 1.45 seconds of model time after a 15-second wall budget,
prediction 1.85 versus 2.42; the Railway and tank trace-frame medians
were roughly 250.7 and 131.1 ms. The scientific bounded integration
steps are kept unchanged. Six independent one-worker shards reduce
per-host contention while retaining all 345 project/test cases and
existing high-DPI viewport settings. Only the explicitly multi-stage
responsive and tank journeys get a realistic outer journey budget;
every original per-stage deadline and outcome/geometry assertion stays.
The tank trace left 0.614 seconds of the old overall 30s test after
starting the final keyboard drop, despite its explicit 15s outcome
assertion.

The CI runner now configures a private real PulseAudio null sink (a
local output endpoint that consumes silent test audio) and verifies
a trusted click starts the actual engine's WebAudio context and
advancing clock. It never fakes playing or removes the real voice tests.
Real unavailable WebGL1 is proved by probing the renderer's actual
options; the SVG fallback and educational controls are then exercised,
while supported engines must test true renderer context-loss recovery.
The existing explicit unavailable-audio/graphics regression remains.

The direct pinned Linux Firefox/Node26.13.0/Playwright1.66 diagnostic
revealed suspended AudioContext, no advancing audio clock (0→0) and
unavailable WebGL1. The private local null-sink setup could not run because
this cloud sandbox refused the Unix socket; no restriction was bypassed.
The hosted ephemeral runner setup must prove its actual output clock.


#### Actual Chromium audio endpoint follow-up

The exact 7f13 hosted private PulseAudio endpoint initialized
successfully. Both Chromium shards nevertheless fail-closed at the new
preflight: the trusted click resumed the real context to running, but
the engine clock stayed at 0.011609977324263039 seconds in both samples.
The pinned Playwright 1.66 launch source adds `--mute-audio` to headless
Chromium by default. The exact same launch-option helper is now used
by acceptance and preflight, removing only that default in the
explicit ephemeral CI session whose named `studytomy_ci` PulseAudio
sink has been verified by `pactl` and whose actual local Unix server
matches `PULSE_RUNTIME_PATH/native`. Ordinary local test launches
remain silent. The trusted gesture must really start the audio source,
the running WebAudio clock must advance by >0.02s within a bounded
five-second observation, and any error or stalled clock remains a hard
failure. This avoids a single premature 150ms snapshot during device
initialization without simulating audio or waiving the acceptance gate.
Three focused environment-identity unit regressions, TypeScript, lint
and actionlint pass locally. Actual hosted Chromium output under these
options still requires verification. Independent normal Firefox Mac
output already demonstrated a trusted real advancing clock and the
separate deliberately nonresuming-device regression proved honest
unavailable/retry behavior, rather than false playing.


The exact 7f13 six-shard experiment ended in 708s wall time.
Firefox completed 108 runnable cases with seven explicit capability
skips; WebKit completed 109, with four explicit skips and two failures
(the floating manual takeover and the Plant cell guide). The 115
Chromium cases did **not run**, because both actual audio preflights
failed closed. Of the 230 actually executed project cases, 217 passed,
two failed and eleven explicitly skipped. Job elapsed seconds: detector
14, validated static build 68, Chromium preflight 57/57, Firefox
382/249, WebKit 608/313, aggregate four. This is not a comparable
successful run or a measured runner-cost saving. The remaining
Plant cell trace demonstrates the correct fully visible stable final
control but fourteen subsequent locator `scrolling into view`
timeouts and no actual pointer input. The real guide acceptance now
presses a native hit-tested viewport button with a trusted pointer,
without implicit scrolling, keeps the exact same 50s guide/70s case
budgets and still requires completion, next and replay. Every actual
performed pointer must hit the real control. The full final successful
three-engine matrix is still required.

#### Exact ba68 hosted measurement and verified audio

The exact ba68 candidate proved all six actual browser audio
preflights and ran all 345 Website project cases (322 passes,
12 guide acceptance failures, 11 legitimate pre-existing capability
skips). Wall 1,017s (16m57s); detector 13, static 47, Chromium
600/285, WebKit 716/381, Firefox 930/215, aggregate 3 runner-seconds.
One Firefox dependency install was prolonged; elapsed is not
equivalent to just browser execution. All 12 remaining cases were
in the generalized guide-input helper. Retained traces showed
actual synthetic drag ownership and completed final step replacement,
not a reason to omit input/learning assertions. The corrected
bounded current-state native click/fallback and actual accessible
busy-state handling above retain the same existing case/deadline and
real input/educational end-state checks.

Exact ba68 Practice all ten gates succeeded, wall510s: detector19,
design38, checks95, records36, build48, browser shards439/285/409/277,
aggregate2 seconds. Its 307 first-pass and one retried axe finding
were investigated using the actual retained first-failure trace;
the corrected visible contrast and travelling-panel bounds require
fresh tests. Exact Portal19/19 succeeded, wall270s (original and
revised job durations recorded independently). Security both checks
passed, wall139s. The final complete green runs and future legitimate
affected-only changes will provide the remaining comparable timings;
do not treat a failing run or a modeled single-app selection as
an observed performance improvement.

### Real first-cutover legacy-layout correction

The normal #93 merge `dca063f9b1d666f7b725fef84ee82c840a7c8bc4`
preserved the complete reviewed tree and both repository histories. Its
actual main detector run 53145379819 (job 164572271115) independently
verified the old live Practice/Worker revision `65b20b32...`, but incorrectly
reported both `changed: false`. Direct whole-root comparison reported 9,516
entries across the two historical layouts; Git resolved the objects but the
classifier properly rejected unknown old root paths, such as
`tests/e2e/accessibility.pw.ts`. The aggregate had incorrectly checked only
Git comparison reliability. Keep both new deployment switches off until the
corrected exact main gates and controlled cutover are proven.

The authoritative release selector now requires **both** Git comparison
and actual classification reliability. An unverified classification forces
all gates and blocks that deployment target, keeping the detailed path
evidence. The explicitly verified historic Practice layout is normalised
only when its previous revision belongs to the imported source ancestry,
the exact two-parent import and byte-identical old Practice tree agree,
and both actual Practice manifests identify the same application. The
old real root tree is compared to the candidate's `apps/practice` subtree;
both paths of every rename and deletion are retained. Actual newly
introduced root workspace/shared build inputs and all changes since the
verified full-history import are included. Subsequent monorepo releases
return to normal exact Git comparisons; a verified rollback to a former
standalone revision selects the affected target again. Unknown/unproven
legacy layouts never receive guessed path mappings or release approval. One
plan now reuses the same exact Git revision/layout assessment for targets
with matching baselines without conflating their verified live receipts;
the actual large mixed-layout raw rejection has its own bounded regression.
The complete detector/release/artifact suite passed 34 tests, 170 assertions
in 3.06s locally after reducing redundant history comparisons.

### Post-merge Portal API shutdown race

The exact merged-main Portal CI 53145379832, Test API job
164572407064, failed the existing `TestConsumer.test_stop_requeues_in_flight_refs`
assertion (`activity:5` was missing) despite an earlier green PR. A controlled
real-thread/FakeRedis reproduction using the unchanged dca queue proved two
actual loss interleavings: (1) a pending off-thread poll starts its Redis
claim after shutdown requeues the running result, and steals the ref and
transcription flag; (2) a distinct ref was already removed by the worker,
but cancellation abandoned its result before the consumer spawned work.
Both reproduced deterministically; ordinary repetitions alone could pass.

The consumer now separately owns/shields its claim task until the synchronous
handoff to the spawned task, or collects the real completed claim on stop.
Stop cancels its poller before returning work, maintains cancellation-safe
shared shutdown, tracks each spawned task from creation, waits for actual
unfinished child cancellation, combines original upload permissions by ref,
and preserves any newer debounced due time with Redis `ZADD NX`. Completed
work is not returned merely because shutdown began. The existing Redis
client connect timeout (2s), socket timeout (5s) and bounded five-candidate
claim are retained. This is
a graceful shutdown handoff correction, not a new crash-recovery queue or a
claim that an unavailable Redis service can persist work.

Retain the original functional test and exercise both real-thread interleavings
with explicit barriers, a canceled shutdown waiter, same-ref independent
tasks/OR permissions and preservation of a newer debounce. A hermetic local
run of the exact queue and test methods (real asyncio, thread, ContentRef and
FakeRedis, only unavailable unused ORM/provider and pytest plumbing stubbed)
passed 49 cases including 31 instances of the original formerly flaky
shutdown test. An independent source-digest-verified hermetic run passed 41
additional cases: both original controlled loss interleavings, committed
barrier/cancellation/debounce methods, 30 original repeats, shared cleanup
with repeated waiter cancellation and a controlled pre-claim socket timeout.
Full Python3.14 hosted API/real integration gates remain required.

### Real WebKit Momentum guide playback evidence

The merged-main WebKit shard 1, Website run 53145379770/job 164572843592,
retained the sole guide failure (58 other cases passed). Its exact trace
proves no erroneous model or stalled clock: the native default playback was
0.5×; the first real watch took 23.447s; the second advanced through 0.50,
1.50, 2.50, 3.15 and the terminal 3.17 simulated seconds (19/6 before display
rounding). Its correct visible result (1 m/s common velocity, 6 kg m/s total
momentum, 6 J kinetic energy transferred) appeared ~68.329 real seconds into
the previous 70s budget; the deliberately delayed 1.2s result-settling
transition and slow browser tick left the guide at step 8 when that budget
expired. 243 actual clock observations and all 30 HTTP resources confirm
progress, not a fabricated or incorrect learning result.

Rather than manipulating the clock or growing this bound again, the complete
3D guide uses the existing real accessible **Playback speed** slider: verify
its default 0.5×, send trusted native End, verify actual 2× selection, then
perform all eight genuine guide steps and replay, assert the first elastic
result (−1 and +2 m/s) before replacing it, and the second exact inelastic
feedback plus terminal 3.17s. The separately retained default-speed diagram
case now explicitly verifies real timer advancement at 0.5× and still
requires the existing exact conservation/kinetic-loss result. Existing
70s journey/90s whole-case bound, all native input, learning and replay
assertions remain. No application/RunClock/physics/playback default changed.
