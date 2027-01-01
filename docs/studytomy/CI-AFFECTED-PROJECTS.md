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
revision evidence blocks automatic deployment. Independent production workflows
must explicitly validate this evidence before selecting a new release.

Required check guidance: [GitHub required status checks](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/troubleshooting-required-status-checks).

## Baseline and outcomes

Before migration: Portal baseline CI 18 successful jobs, 291 seconds wall time;
website validation 40 seconds; full Practice baseline 1,459 unit and 307 browser
tests. Exact run links, source SHAs and limitations are in the
[Migration record](MONOREPO-MIGRATION.md). The local detector's 18 tests and 37
assertions passed. This is not an end-to-end CI timing claim. A later measurement
must record exact commit and compared change, jobs selected, queued/executed
runner minutes, cache state, test count and wall clock. Full-catalog and shared
Tomy changes intentionally keep all affected gates. No speedup is yet claimed.
