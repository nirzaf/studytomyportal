# Studytomy monorepo migration

Status: **in progress; production cutover authorised only after verified readiness.** The original
Practice repository and all three existing production deployments remain in
place. This is a migration branch, not a release.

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
  workflows; no new production secret or enable-switch changes.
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
