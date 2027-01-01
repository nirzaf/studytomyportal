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
