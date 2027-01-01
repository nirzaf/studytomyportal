# Affected-project CI/CD

The migration centralises selection in `scripts/ci/detect-changes.ts`. PRs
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
| Shared Tomy | Build, test | Build, test | Build, test |
| Backend or API contract | Dependent tests if imported | Build, contract, database and browser tests | Dependent tests if imported |
| Docs only | — | Documentation validation | — |
| Test only | Affected test gates | Affected test gates | Affected test gates |
| Root lock / shared configuration | Build, test | Build, test | Build, test |
| Unknown comparison | Full | Full | Full |

Security scans remain mandatory. The detector's 18-case unit suite covers the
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
