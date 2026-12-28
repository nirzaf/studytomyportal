# LearnHouse review of 28 December 2026: reconciliation and adoption plan

> Record under the [mandatory upstream review protocol](UPSTREAM-MONITORING.md#mandatory-upstream-review-protocol). The review and plan below (Stages A/B) were written before any code change. On 28 December 2026 the decision-maker approved implementing all twelve RECOMMEND candidates ("Implement all 12"); the [implementation record](#implementation-record) at the end gives the commits, evidence, deferrals, risks and rollback (Stage C/D). No deployment, migration or production change is part of it. The recorded adoption baseline `144c843b` does not move.

## Compared revisions

| Source | Verified revision |
|---|---|
| Studytomy `main` (fetched from origin) | [`4117cd26bbdac3fba01c8bab7647916a89a04206`](https://github.com/nirzaf/studytomyportal/commit/4117cd26bbdac3fba01c8bab7647916a89a04206) |
| Recorded LearnHouse adoption point | [`144c843b4a7910a3340b73e17f0f576afec4cb87`](https://github.com/learnhouse/learnhouse/commit/144c843b4a7910a3340b73e17f0f576afec4cb87), present in Studytomy ancestry (baseline known) |
| Previous selective adoption (2.0.1) | Studytomy commits `8e4a89365` (API) and `dc1a21260` (web), both on `main`; record in [LEARNHOUSE-2.0.1-SELECTIVE.md](LEARNHOUSE-2.0.1-SELECTIVE.md) |
| LearnHouse stable `main` | [`ef160e5329fe97a3efb76845fba8edbff8b1b2b4`](https://github.com/learnhouse/learnhouse/commit/ef160e5329fe97a3efb76845fba8edbff8b1b2b4) (2.0.1, 21 December 2026). **Unchanged since the 2.0.1 review.** |
| LearnHouse `dev` | [`a5c41e3e633d08bd1c14fc3f077c3ad60ebc2e7b`](https://github.com/learnhouse/learnhouse/commit/a5c41e3e633d08bd1c14fc3f077c3ad60ebc2e7b) (27 December 2026), 187 commits ahead of stable |

**Release status.** Every candidate in this review exists only on LearnHouse `dev`; none is in a tagged or stable release. Root `AGENTS.md` §4 treats `dev` as discovery input. Adopting any of these is a selective port of unreleased upstream code and needs the explicit, per-candidate approval requested at the end of this document.

**Licence.** The root `LICENSE` is AGPL-3.0 and did not change between stable 2.0.1 and `dev`. No candidate diff adds a licence header, a proprietary notice, or a file under a private Enterprise module. Three diffs touch Enterprise-gated hook or template files; those hunks are excluded below. All proposed ports retain upstream AGPL attribution in the commit message and this record.

**Method.** Each merge commit was located on `upstream/dev` by its PR number. For every file a candidate changes, the Studytomy file was classified as absent, identical to the PR's parent, already containing the PR's result, or diverged; for diverged files the PR's hunks were test-applied with `git apply --check` (forward and reverse). Relevant Studytomy source was then read to decide whether the behaviour is present, missing, partial, or not applicable. No candidate applies cleanly as a whole: each one is a selective port.

## Summary

| Candidate | Upstream merge (on `dev`) | Edition | Studytomy status at `4117cd26b` | Recommendation | Priority |
|---|---|---|---|---|---|
| [#1551](https://github.com/learnhouse/learnhouse/pull/1551) access and session hardening | [`d0050c8b`](https://github.com/learnhouse/learnhouse/commit/d0050c8befad97e9bee0c3965c7fb532a2b4c3bf) | CE (one EE hook hunk excluded) | **Missing** for API-token sessions, email change, provisioning, cross-org group filters, folder search and import metadata; impersonation and console parts not applicable | RECOMMEND selective port (items 1a–1g) | P0 |
| [#1565](https://github.com/learnhouse/learnhouse/pull/1565) private storage by default | [`d4e547c0`](https://github.com/learnhouse/learnhouse/commit/d4e547c0089a35907a39d0d95a56c9d4e07e59c3) | CE | **Missing**: any `orgs/{org}/…` path not matched earlier is served as public on both storage routes | RECOMMEND port with a Studytomy-reconciled allowlist | P0 |
| [#1508](https://github.com/learnhouse/learnhouse/pull/1508) removal clears access | [`fe6af9ad`](https://github.com/learnhouse/learnhouse/commit/fe6af9ad18d2db52f5b5a54f2909bc0e9b2faf70) | CE | **Missing** on the admin API path (dashboard path already correct); last-admin guard present | RECOMMEND port, plus Studytomy governance hook | P0 |
| [#1552](https://github.com/learnhouse/learnhouse/pull/1552) dependency and CI hardening | [`1093ef20`](https://github.com/learnhouse/learnhouse/commit/1093ef20c276f81eea526099891a8734a5763d5b) | CE | **Partial**: Studytomy CI already read-only and pinned; three API packages behind; Pillow still has no fixed release | RECOMMEND targeted patch bumps only after advisory check; keep Pillow exception | P0 |
| [#1558](https://github.com/learnhouse/learnhouse/pull/1558) / [#1562](https://github.com/learnhouse/learnhouse/pull/1562) signed client address | [`00dcc3bd`](https://github.com/learnhouse/learnhouse/commit/00dcc3bda322638651da0aee9d3380db6372a3f5) / [`97b1c776`](https://github.com/learnhouse/learnhouse/commit/97b1c776733df3a8ceb4d038d84ce9dfb104c3b6) | CE | **Missing** | RECOMMEND, off unless the shared key is set | P1 |
| [#1559](https://github.com/learnhouse/learnhouse/pull/1559) DNS off the event loop | [`db8b2cf0`](https://github.com/learnhouse/learnhouse/commit/db8b2cf0c0e46147ef4d84871cfedfe60cd5feb1) | CE | **Missing** (blocking lookups in link previews, webhooks, Zapier, custom domains and the email base-URL helpers; corrected during implementation, see the record) | RECOMMEND | P1 |
| [#1513](https://github.com/learnhouse/learnhouse/pull/1513) drafts excluded from certificates | [`3b98c24f`](https://github.com/learnhouse/learnhouse/commit/3b98c24fde0ff6bfa462a694b2b886f4a072f496) | CE | **Missing** | RECOMMEND | P1 |
| [#1501](https://github.com/learnhouse/learnhouse/pull/1501) + [#1503](https://github.com/learnhouse/learnhouse/pull/1503) maths and code in assessments | [`ee3eb89c`](https://github.com/learnhouse/learnhouse/commit/ee3eb89c94ccd3506086632ce0157b6b07fae154) + [`1685351a`](https://github.com/learnhouse/learnhouse/commit/1685351a74f1e8ae0539f4ad4093048fc06b4d04) | CE | **Missing** (assignment tasks render plain text; the quiz block and rich-text components do not exist here) | RECOMMEND as one bundle, scoped to existing assignment task types | P1 |
| [#1516](https://github.com/learnhouse/learnhouse/pull/1516) failed collaborative saves | [`84bbdb0a`](https://github.com/learnhouse/learnhouse/commit/84bbdb0ab097819d36bfde55a45875c101b2c973) | CE | **Not applicable as code**: Studytomy collab serves boards only, and its persistence queue already retains failed states and flushes on shutdown | REJECT port; optional regression test | P3 |
| [#1542](https://github.com/learnhouse/learnhouse/pull/1542) PATCH bodies | [`a384b7e3`](https://github.com/learnhouse/learnhouse/commit/a384b7e328952550ff7f7c449fc61945bacc34d3) | CE | **Missing** (latent: no current caller sends PATCH through these helpers) | RECOMMEND (two-line fix) | P1 |
| [#1539](https://github.com/learnhouse/learnhouse/pull/1539) PostgreSQL batching | [`ccb66fa0`](https://github.com/learnhouse/learnhouse/commit/ccb66fa01835cd56be74b5b0e772b230ce9ac9d4) | CE | **Partial/conflicting**: 10 of 24 files absent, 5 conflict, touches authorization-sensitive reads | DEFER code; RECOMMEND benchmark first | P2 |
| [#1553](https://github.com/learnhouse/learnhouse/pull/1553) container hardening | [`a5c41e3e`](https://github.com/learnhouse/learnhouse/commit/a5c41e3e633d08bd1c14fc3f077c3ad60ebc2e7b) | CE (CLI EE template excluded) | **Mostly present**: all four images already run as uid 1001; test packages still in runtime dependencies | RECOMMEND only the dev-dependency split and `.dockerignore` tightening | P2 |
| [`a184a7c9`](https://github.com/learnhouse/learnhouse/commit/a184a7c968591bf2205fcb1c02d088a788ddbe4c) (#1482) feature bundle | squash commit, 312 files | CE (EE hook hunk excluded) | Mixed, see §a184 | Course copying fix: RECOMMEND (privacy). Bounded reads: RECOMMEND. Lesson recovery: DEFER (retention). AI grading: DEFER (prior decision). Conflict recovery: present. Demo-removal migration: REJECT (destructive) | P0–P3 |

## Candidate detail

### #1551 Access and session hardening (P0)

**Change.** Holds sessions minted from an org API token to that org and refuses account-security changes from them; requires the token to have impersonation reach before changing a member's email and revokes sessions after an email change or provisioning; bars API tokens from erasing accounts with more rights than the token; checks a usergroup filter belongs to the org; hides private folders from org search; only carries finished, in-folder pipeline metadata through course imports; ends prior sessions on inbox proof even without a password. Evidence: upstream `apps/api/src/security/session_context.py`, `services/admin/admin.py`, `services/orgs/users.py`, `services/search/search.py`, `services/courses/activities/activities.py`, `services/auth/utils.py`, test `tests/security/test_access_and_session_hardening.py` (435 lines).

**Studytomy evidence.** `services/admin/admin.py:410` mints a user session from an org API token (`AUTH_METHOD_API_TOKEN`), but `security/session_context.py:150-184` (`refuse_lms_session`, `held_org_id`) only recognise LTI and custom-domain sessions. Such a session can therefore change the member's password, MFA, email or delete the account through the routes that call `refuse_lms_session()` (`routers/users.py`, `routers/mfa.py`, `routers/orgs/orgs.py`), and is not held to its org. `services/auth/utils.py:281` revokes prior sessions only when an untrusted password existed.

**Port scope (items).**
- 1a. `refuse_lms_session` and `held_org_id`: treat `AUTH_METHOD_API_TOKEN` like LTI; `services/orgs/auth_policy.py` holds it to the org. Studytomy wording ("Studytomy Portal") kept.
- 1b. Admin API `update_user_profile`: case-insensitive email comparison, impersonation-reach check, session revocation after change. `provision_user`: revoke prior sessions.
- 1c. Admin API `anonymize_user`: refuse when the member's role exceeds the token's rights. Studytomy retention rules for protected learners stay in force (anonymisation is not deletion of educational records).
- 1d. `services/orgs/users.py`: `_require_org_usergroup` for member listing and CSV export filters.
- 1e. `services/search/search.py`: exclude private and blocked folders (reuses the existing `load_folder_tree` and `viewer_folder_grants` in `services/media/media_access.py`).
- 1f. Course import: `imported_activity_metadata` so package-supplied captions, chapters, HLS and thumbnails keep only finished states and in-folder names.
- 1g. `claim_account_on_inbox_proof`: always stamp `password_changed_at` and revoke earlier sessions.

**Excluded.** `ee_hooks.require_ee_live_recording_access` (Enterprise live sessions), backoffice console token checks (`security/backoffice.py` absent; Studytomy uses the superadmin EE surface guard), impersonation routes (absent), web redirect-origin routing (`lib/routing/decideRoute.ts` absent; verify Studytomy's own redirect validation separately), `UserGroupManager` and learner-notes clean-up (models absent), communities AI tool and collab connection-guard hunks until their Studytomy callers are re-read.

**Compatibility and data.** No schema or API contract change expected; 1a returns 403 with a new error code for API-token-minted sessions on account routes. Any integration relying on a token-exchanged session to manage a learner's own account will stop: none is documented. Guardian authority and protected-learner rules are untouched.

**Verification.** Port the relevant cases from upstream `test_access_and_session_hardening.py` and `test_admin_api_and_email_hardening.py`; run `tests/security`, `tests/admin`, Studytomy access tests, `bun run sdk:check` (error schema), and the browser sign-in journey.

**Rollback.** One commit per item group; `git revert`. Session revocation is not reversible for already-ended sessions; users sign in again.

### #1565 Private storage by default (P0)

**Change.** Org-level storage is public only for named folders (`logos`, `landing`, `favicons`, …) and thumbnails of named resource types; any other `orgs/{org}/…` path is refused. Malformed `Range` headers no longer raise.

**Studytomy evidence.** `routers/content_files.py:339-341` and `routers/local_content.py:247-250` return public for any `orgs/{org}/…` path not matched by the earlier course, podcast, media or Studytomy rules. `is_private_studytomy_path` protects only `orgs/{org}/studytomy/…`. `services/media/media_serve.py:135-138` calls `int()` on the range without catching `ValueError`.

**Studytomy-reconciled allowlist.** Studytomy's org-level upload directories (from `services/orgs/uploads.py` and resource thumbnail services): `logos`, `thumbnails`, `previews`, `landing`, `auth_backgrounds`, `og_images`, `favicons`, `square_logos`; resource thumbnails under `boards`, `communities`, `folders`, `paths`, `playgrounds`, `podcasts`. Upstream extras (`ai_images`, `companies`, `newsletter_avatars`, board `media`) are kept only if a Studytomy writer exists. `users/…` avatars remain public as today (separate decision; not widened). The `studytomy/` namespace stays denied.

**Risk.** A legitimate public image written to an unlisted folder would start returning 403. Mitigation: inventory every `upload_content` call before the change and add a test that enumerates the allowlist against those writers.

**Verification.** Port `is_public_org_file` tests; Studytomy content-access and private-media tests on both local and S3 code paths; browser check of org logo, course card, path and podcast thumbnails at 390 px and 1280 px.

**Rollback.** Revert the commit; no stored file moves.

### #1508 Removal clears access (P0)

**Change.** Removing a member through the admin API runs the same clean-up as the dashboard: groups, authorship (deactivated, history kept), API tokens, connected AI apps and pending invitations.

**Studytomy evidence.** `services/admin/admin.py:1413-1473` only revokes MCP grants. The dashboard path (`services/orgs/users.py:839-861`) already calls `_end_studytomy_owner_assignments`, `_revoke_org_grants` and `_drop_accepted_invites`. The last-admin guard exists on both paths.

**Port.** Call `_end_studytomy_owner_assignments`, `_revoke_org_grants` and `_drop_accepted_invites` from the admin API path in the same order and transaction as the dashboard path. Submissions, grades, attempts and certificates are not touched, so educational records are preserved.

**Verification.** Upstream `test_admin_api.py` removal cases adapted; Studytomy governance-ownership test for removal through the API; last-admin refusal test. **Rollback:** revert.

### #1552 Dependency and CI hardening (P0)

**Studytomy evidence.** All four Studytomy workflows already declare `permissions: contents: read`, pin actions by SHA and use `persist-credentials: false`; upstream's 15 workflow files are absent here and are not imported. `apps/api/uv.lock` has `sqlalchemy 2.0.55`, `starlette 1.9.0`, `urllib3 2.8.0`; upstream moved to `2.0.59`, `1.11.2`, `2.8.1`. PyPI today lists Pillow `13.0.0` as newest, so the time-limited exception in `.github/osv-scanner.toml` (expires 31 January 2027) remains correct. Web: Studytomy already overrides `minimatch@11` and pins `happy-dom 21.0.4`; upstream additionally moves `@react-email/components` out of the web runtime and overrides `inline-style-parser`.

**Port.** Run OSV-Scanner and `bun audit` on current lockfiles first. Bump only packages with an applicable advisory, by patch or minor within the current FastAPI constraint (Starlette must stay inside the range FastAPI pins), never downgrade, regenerate locks with the repository scripts, and keep the Pillow entry until a fixed release exists. No upstream workflow is copied.

**Verification.** Frozen installs, full API and web suites, `bun run sdk:check`, dependency scan job. **Rollback:** revert the lockfile commit.

### #1558 / #1562 Visitor address behind a proxy (P1)

**Change.** The web server signs the visitor's forwarded addresses with an HMAC derived from a shared key; the API trusts the signed copy for rate limiting and audit, including logout.

**Studytomy evidence.** `services/security/rate_limiting.py:51-91` trusts `X-Forwarded-For` only from a private direct peer; `apps/web/lib/auth/clientAddress.ts` is absent; logout proxying in `app/api/auth/[...path]/route.ts:271-300` sends no address.

**Port.** Add the signed header on the auth, v1, token-exchange and signup proxies and on logout; verify on the API. It is inert unless the key is set on both servers. Studytomy uses `CLOUD_INTERNAL_KEY` already for org-plan and CSRF paths; reusing it couples unrelated secrets, so the port reads a dedicated `STUDYTOMY_CLIENT_ADDRESS_KEY`, falling back to nothing (decision requested).

**Relevance condition.** Only matters if the Portal's web server reaches the API through a proxy that rewrites `X-Forwarded-For`. The production topology is not verified from here.

**Verification.** Port `test_signed_client_address.py` and `client-address.test.mjs`; replay and expiry tests. **Rollback:** revert or unset the key.

### #1559 DNS lookups off the event loop (P1)

**Studytomy evidence.** Blocking resolution in async paths: `services/utils/link_preview.py:100`, `services/webhooks/dispatch.py:328`, `services/webhooks/webhooks.py:67`, `services/orgs/custom_domains.py:186,287,720`, and the Studytomy-specific `services/ai/tools/content_assets.py:132`.

**Port.** Wrap each call in `asyncio.to_thread`, keeping `resolve_and_validate_url` and the pinned transport as the only resolution path so the validated address is the one connected to. No SSRF rule changes.

**Verification.** Port `test_dns_lookup_off_event_loop.py`; existing SSRF guard tests must pass unchanged. **Rollback:** revert.

### #1513 Draft assignments and certificates (P1)

**Studytomy evidence.** `services/courses/certifications.py:734-745` counts every assignment linked to a course activity, so an unpublished draft assignment can withhold a certificate (and path completion) indefinitely.

**Port.** Count only assignments whose activity is published, as upstream. Completion, mastery, grading and certification remain separate (Studytomy topic contract); managed-course certificate rules are unchanged.

**Verification.** Port the certification and path tests; Studytomy credential tests. **Rollback:** revert; no certificates are issued or revoked by the change itself, but eligibility re-evaluation after a learner's next completion may now issue one.

### #1501 + #1503 Maths and code in assessments (P1)

**Change.** A small `$…$` / `` `code` `` / fenced-code parser and renderer for quiz and assignment text, KaTeX loaded on demand with `strict: 'ignore'`, `maxSize: 20` and the default `trust: false`; #1503 keeps currency amounts (`$5`, `$5 and $10`) as typed and keeps answer selection working when an option contains a formula.

**Studytomy evidence.** Assignment task editors and the student view (`TaskQuizObject`, `TaskShortAnswerObject`, `TaskNumberAnswerObject`, `TaskFormObject`, `AssignmentStudentActivity`) render plain strings; the upstream quiz block, rich-text components, `useKatex` and peer-review views are absent. Studytomy already ships KaTeX for editor maths blocks.

**Port.** Add `lib/rich-text/{parse,format}.ts`, `components/Objects/RichText/{RichText,RichTextField,HighlightedCode}.tsx` and `hooks/useKatex.ts`, and use them only in the existing assignment task types. Include #1503 in the same commit. Do not import the upstream quiz block, peer review or messaging changes. Answer keys stay server-withheld; rendering is display-only.

**Risks.** Existing questions containing `$` pairs could render as maths; #1503's rules limit this, and a fixture of current Grade 6–13 assessment strings will be rendered before and after. Bundle-size budget must still pass.

**Verification.** Port `rich-text.test.mjs`; XSS cases (`\href`, `<script>` in code, HTML in options); currency cases; browser check of authoring and answering at 390 px and 1280 px; `bun run --cwd apps/web check:js-budget`. **Rollback:** revert.

### #1516 Failed collaborative saves (P3)

Upstream changes `apps/collab/src/activityRoom.ts`, which does not exist here: Studytomy's collab server serves boards only. `apps/collab/src/persistenceQueue.ts` already keeps the latest state per board until the API acknowledges it, retries, and flushes on `SIGTERM`. **REJECT** the port. Optional: one regression test that a failed board write is retried after the last client leaves.

### #1542 PATCH request bodies (P1)

`apps/web/services/utils/ts/requests.ts:65` sends a body only for POST, PUT and DELETE, and line 76 only for POST and PUT, so a PATCH body is silently dropped. No current caller uses these helpers with PATCH (messaging uses its own client), so the defect is latent. **Port:** send a body for every method except GET and HEAD in both helpers; add `request-body.test.mjs`. **Rollback:** revert.

### #1539 PostgreSQL batching (P2)

Replaces per-item queries in resource access, assignments, certifications, paths, podcasts and AI list tools. Ten touched files are absent here (onboarding hub, invitations apply, podcasts AI tool) and five conflict, including `security/rbac/resource_access.py` and `services/courses/activities/assignments.py`, which carry Studytomy policy. This continues the deferred #1471/#1475 item from the 2.0.1 review.

**Plan.** First add query-count tests (adapted from upstream `test_constant_query_lists.py`) against Studytomy's current list endpoints on PostgreSQL to measure, then port only the batches that show a per-item pattern, each with output-parity tests that compare access decisions before and after for learner, guardian, tutor and admin fixtures. No code change in this round without those numbers. **DEFER.**

### #1553 Container hardening (P2)

**Studytomy evidence.** `Dockerfile:147`, `apps/api/Dockerfile:59`, `apps/web/Dockerfile:60` and `apps/collab/Dockerfile:48` already run as uid 1001. `apps/api/pyproject.toml` still lists `pytest`, `pytest-cov`, `pytest-asyncio`, `pytest-xdist`, `faker` and `fakeredis` as runtime dependencies, so `uv sync --no-dev` installs them into images.

**Port.** Move those six into the existing `[dependency-groups] dev`, regenerate `uv.lock`, tighten `.dockerignore` files with the upstream patterns that apply. **Excluded:** Python 3.14.11 runtime bump (a platform change needing its own decision), CLI `ee.ts` template, `run-as-learnhouse.sh` (Studytomy images do not start as root), upstream release workflows.

**Verification.** Image builds for API, web, collab and the combined image; `id -u` is 1001; API starts and passes health; test suite still runs with `uv sync --group dev`. **Rollback:** revert.

### a184a7c96859 (#1482) feature bundle

A squash of 312 files (8,413 additions, 14,423 deletions) including a migration, `d7e1m0r3v0a1_remove_demo_features`, that deletes the demo organisation, its memberships and seeded users. That migration and the demo removal are **REJECTED**: destructive, and Studytomy's `routers/demo.py` is used by its own demo stack. The five named parts were evaluated separately.

| Part | Studytomy status | Recommendation |
|---|---|---|
| Course copying | **Defect found.** `services/courses/courses.py:1605` copies the whole activity folder, including `assignments/…/subs/` (learners' uploaded submissions) into the new course, and no assignment or task rows are cloned, so a copied assignment activity has no assignment. | **RECOMMEND (P0 privacy).** Skip `subs/` on S3 and local copies; clone `Assignment` and `AssignmentTask` (settings, rubric, answer keys, files) without submissions, renaming task folders. Add a test that no submission file exists under the copy. |
| Bounded document and web reads | `link_preview.py`, `webhooks/dispatch.py` and `ai/tools/content_assets.py` count bytes after `httpx` has decompressed a chunk, so a small compressed body can expand in memory before the cap applies. `courses/lms_import/archive.py:151` trusts the zip directory's declared `file_size`. | **RECOMMEND** `services/utils/bounded_body.py` for the three HTTP readers. Verify the LMS import archive reader against a crafted zip; port `bounded_zip.py` for it only if the test fails. `defusedxml` is already a dependency. |
| 30-day lesson recovery | Absent. Upstream keeps removed lessons, their versions and learners' progress for 30 days in `extra_metadata` and a backfill job deletes them later. | **DEFER.** Keeping and later purging learners' progress records is a retention decision under Studytomy's retention execution service and the pending D-series decisions. Revisit with a retention owner. |
| AI grading with model answers | Absent; no `services/ai/grading` module. | **DEFER**, consistent with the [6 December 2026 AI grading review](LEARNHOUSE-SELECTIVE-INTEGRATION.md#up-12-ai-grading-pr-review-6-december-2026): no AI-issued final grades; suggestion-only grading needs data-transfer, rubric-binding, educator-confirmation and appeal approvals. |
| Editor conflict recovery | Present with different mechanics: `services/studytomy/concurrency.require_expected_version` and `components/Objects/Editor/VersionHistory/MergeConflictModal.tsx`. | No port. Compare the upstream "keep mine / take theirs" prompt against the existing modal during a later UX review. |

## Reconciliation with the 2.0.1 adaptation

No candidate repeats an item adopted on 22 December (#1448, #1453, #1458, #1470, #1452). Overlaps to watch: #1565 and #1551 both edit `content_files.py`/`local_content.py`, where #1448's thumbnail guards now live; #1539 is the deferred #1471/#1475 batching item; #1552 continues the Vite/Pillow dependency notes. The recorded adoption baseline `144c843b` does not move with any of these ports, because none comes from a stable release.

## Proposed implementation order (after approval)

1. `#1508` admin API removal clean-up.
2. `#1551` items 1a–1g, one commit per group.
3. `#1565` storage allowlist with writer inventory test.
4. a184 course copying privacy fix.
5. `#1513`, `#1542`, `#1559`, a184 bounded reads.
6. `#1558`/`#1562` signed address (inert until a key is set).
7. `#1501`+`#1503` assessment rendering.
8. `#1552` advisory-driven bumps; `#1553` dev-dependency split.
9. `#1539` query-count benchmark only.

Each step: one or more small commits on a feature branch from current `origin/main`, upstream SHA in the commit message, focused tests, then the full checks in [AGENTS.md](../../AGENTS.md) (`bun install --frozen-lockfile`, `bun run check:shared`, `bun run docs:verify`, `bun run test:affected`, `bun run verify`, SDK generation and compatibility when a contract changes, API suites, OSV scan, browser acceptance where it can run). Rebase onto `origin/main` before each push. No migration, deployment or production change is part of any step.

## Decisions requested

- Which candidates to implement (default proposal: every RECOMMEND row above). **Decided 28 December 2026: all twelve.**
- #1558: a dedicated `STUDYTOMY_CLIENT_ADDRESS_KEY` versus reusing `CLOUD_INTERNAL_KEY`. **No choice given; the plan's default, a dedicated key, was used.**
- Whether to push the approved work to `main` directly or through a pull request. **No choice given; pushed to `main` as the brief asked.**

## Implementation record

Implemented on 28 December 2026 on top of Studytomy `main` (rebased onto `16710082ffb910ef72f0fbf3e250214908cb463d` before pushing). One commit per candidate, each naming its upstream merge SHA and licence; revert the named commit to roll a candidate back. No commit adds an Alembic revision, changes an API route, request, response or security scheme, or touches deployment workflows.

| Candidate | Commit subject on `main` | Evidence | Rollback and remaining risk |
|---|---|---|---|
| #1508 | Clear a removed member's access when the admin API removes them | New `test_clears_the_access_left_behind` failed before the change and passes; admin and org-user suites pass (207). | Revert. Ended grants are not restored by a revert; re-add memberships or tokens by hand. |
| #1551 | Hold API-token sessions to their org and tighten admin account changes | 8 new or ported tests failed before and pass (API-token session held and refused, email change, case-only change, rights-scoped erasure, group filter, folder search, passwordless inbox proof); 3,113 security, admin, auth, import and search tests pass. | Revert. Integrations that used a token-exchanged session to change a member's own password, MFA or email now get 403 `API_TOKEN_SESSION_NOT_ALLOWED`; none is documented. Imports drop Studytomy server-owned markers from packages. |
| #1565 | Serve organization storage only from listed public folders | New tests on both content routes (public folders served, others 401/403, Studytomy namespace closed, malformed ranges); updated upstream content tests; all content and media suites pass. The allowlist was checked against every org-level writer in `services/orgs/uploads.py`, the resource thumbnail services and `routers/ai/images.py`. | Revert; no stored file moves. A file written to an unlisted org folder by a future writer is refused until listed. Not exercised against real S3 here. |
| Course copying (a184a7c9) | Keep learners' uploads out of course copies and clone assignments | 3 new tests (assignment and tasks cloned; `subs/` skipped on local and S3) failed before and pass; 316 course and clone tests pass. | Revert. Copies made before this change may already hold learners' uploads under `assignments/…/subs/`; finding and removing them needs a separate, approved storage review. |
| #1513 | Ignore draft assignments when deciding certificate eligibility | Ported certification and path tests pass with the 1,006 certificate-related tests. | Revert. A learner who completes a course with only draft assignments outstanding may now receive a certificate; revocation follows the existing path. |
| #1542 | Send PATCH request bodies from the web request helpers | `request-body.test.mjs` (3 tests). | Revert. |
| #1559 | Run blocking DNS lookups off the API event loop | `test_dns_lookup_off_event_loop.py` (7 tests, adapted: Studytomy's SSL probe connects with `socket.create_connection`); 2,946 related tests pass. Correction to the plan: the email base-URL helpers do look up DNS (through `domain_points_at_platform`), so upstream's changes there were taken; `ai/tools/content_assets.py` already resolved in a thread. | Revert. Thread-pool pressure under many simultaneous slow lookups is unmeasured. |
| Bounded reads (a184a7c9) | Unpack compressed outside answers in small, capped steps | `test_bounded_body.py` (20 tests) and a 60 MB gzip bomb test for link previews that failed before; webhook responses with unreadable compression still count as delivered. The LMS import archive reader already counts inflated bytes, so `bounded_zip.py` was not needed. | Revert. Servers that only send Brotli or Zstandard to a client that asked for gzip/deflate now fail the fetch. |
| #1558 / #1562 | Sign the visitor's address between the web server and the API | API `test_signed_client_address.py` and web `client-address.test.mjs` (13 tests, including the shared test vector, replay of a faked header, sign-out). | Unset `STUDYTOMY_CLIENT_ADDRESS_KEY` on either server to switch off, or revert. Whether production's proxy rewrites `X-Forwarded-For` was not verified. |
| #1501 / #1503 | Render maths, code and links in assignment tasks | Upstream `rich-text.test.mjs` (71 tests, including prices, snake_case, HTML and answer selection) and a Studytomy safety test (KaTeX `\href`/`\url` render as text; only http(s) links); all 1,128 web tests pass; TypeScript and ESLint 0 errors. | Revert. Existing questions with paired `$` that are not prices may now render as maths; no educator review of live questions was possible here. |
| #1552 | No commit | `pip-audit` on the exported API lock and `bun audit` on all five Bun workspaces: only Pillow GHSA-rr9w-vmjp-9cg9, which keeps its time-limited exception (PyPI still lists 13.0.0 as newest). Studytomy CI already uses read-only permissions, pinned actions and no persisted credentials. OSV itself could not be reached from here; the repository dependency scan runs on push. | Nothing to roll back. Upstream's SQLAlchemy, Starlette and urllib3 bumps were not taken without an applicable advisory. |
| #1553 | Keep test tools, keys and tests out of the container images | `uv sync --frozen --no-dev` no longer installs pytest; `compileall` passes without dev tools; lock regenerated with uv 0.12.13 (the CI version) and `uv lock --check` passes. Image builds and smoke tests run in CI only. | Revert. |

**Full API suite** (`-m "not studytomy_postgres and not ollama"`, no network): 11,222 passed, 54 failed, 16 skipped on this branch; the same 54 tests fail on unchanged `main` in this environment (tokenizer download and an unreachable test host are blocked here). Ruff, `check_api_format` and basedpyright pass. `bun run sdk:check` reports 0 changed files, the SDK compatibility check against `origin/main` passes, and the public SDK `generate:check` is up to date.

**Not run here:** `bun run check:shared` stops at its Bun version assertion (this environment has Bun 1.4.5; the repository pins 1.5.0). Browser acceptance (Playwright browsers cannot be downloaded here), PostgreSQL migration rehearsal (no migration in this change), real S3, real model providers and container builds were left to CI or to a separate signed-in check.

**Deferred and rejected (unchanged from the plan):** #1539 batching awaits a query-count benchmark; 30-day lesson recovery awaits a retention owner; AI grading with model answers stays deferred under the 6 December decision; the #1516 port and the demo-removal migration are rejected; editor conflict recovery already exists.


---

[Home](../../README.md) · [Documentation](README.md) · [Project status](12-project-status/README.md)
