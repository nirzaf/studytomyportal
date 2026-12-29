# LearnHouse upstream monitoring

The monitor reads LearnHouse's stable `main` branch and release tags. It reports revisions, incoming commits, overlapping paths, and areas that need review. It keeps the Studytomy build and approval process separate from upstream discovery.

## Current comparison

The [2.0.1 selective integration record](LEARNHOUSE-2.0.1-SELECTIVE.md) covers the latest scoped review. It identifies the fetched stable and Studytomy revisions, distinguishes adopted and deferred changes, and records the checks and rollback. The [release notes](RELEASE-NOTES.md) explain the user-visible effect. The recorded upstream adoption point has not moved. The [28 December 2026 review](LEARNHOUSE-DEV-REVIEW-2026-12-28.md) reconciles later `dev`-only candidates; twelve were approved and selectively adapted the same day without moving the baseline. Stable `main` was unchanged at that date.

## Local setup and review

Inspect `git remote -v` first. In a checkout without an `upstream` remote, configure it once:

```bash
git remote add -t main upstream https://github.com/learnhouse/learnhouse.git
git remote set-url --push upstream disabled://learnhouse
git config remote.upstream.tagOpt --no-tags
git config --add remote.upstream.fetch '+refs/tags/*:refs/upstream/learnhouse/tags/*'
```

LearnHouse release refs live outside `refs/tags`, so `git push --tags` and `git push --follow-tags` exclude them. Studytomy's `main` still tracks `origin/main`. Verify these fetch refspecs if `upstream` already exists. In checkouts with the earlier `refs/tags/learnhouse/*` layout, verify the replacement refs have the same object IDs before removing the old local copies. Use explicit branch refspecs for publication. A mirror push sends internal refs as well.

```bash
git fetch origin main
python3 scripts/report_learnhouse_upstream.py --fetch --studytomy-ref origin/main
```

The reporter fetches stable `main` and release refs, plus the recorded baseline object if a clean checkout lacks it. It leaves the checked-out files, local branches, Studytomy tags, and `FETCH_HEAD` alone. Omit `--fetch` to report from the already-fetched refs. The default comparison ref is `HEAD`. Pass an explicit ref to compare a different committed tree. Local uncommitted changes are outside the report.

## GitHub Actions

The [LearnHouse upstream review workflow](../../.github/workflows/learnhouse-upstream.yml) is configured for Mondays at 04:17 UTC. Once the workflow is on the default branch, open **Actions → LearnHouse upstream review → Run workflow** to run a review on demand. The run's job summary records both commit SHAs, the highest application release tag reachable from upstream stable, incoming commits, and overlapping paths. The workflow has read-only repository permissions and uses no deployment credentials.

The report's comparison anchor is the adopted LearnHouse commit in the [baseline record](BASELINE.md). If the adoption commit diverges from stable, the stable path diff starts at their shared ancestor. The Studytomy delta always compares the adoption tree with the requested Studytomy tree. This still surfaces overlapping paths after a history replacement. If the comparison anchor cannot be established, the monitor reports `BASELINE UNKNOWN` and fails the run. Advance the pinned SHA in the reporter and the adoption record together after an approved integration and verified release.

## Integrating an approved change

1. Select the exact upstream commit or release with the maintainer. Review the upstream source, licence notices, and the affected Studytomy paths before proposing an integration.
2. Create a dedicated integration branch or worktree from current `origin/main`. Prefer a selective port for bounded fixes. Consider a full merge only after confirming shared ancestry and reviewing the entire change set. If histories are unrelated, port or reimplement the approved change against current Studytomy source.
3. Review overlaps in authentication, authorisation, migrations, dependencies, frontend code, adaptive learning, privacy, and rights controls. Keep Studytomy policy checks, database history, and AGPL attribution intact. Resolve each overlap against current callers and tests.
4. Open a pull request for review when authorised. Compare the approved patch against the current Studytomy baseline. Verify affected backend and frontend checks, authorisation and tenant isolation, browser workflows, required security checks, and migrations or restore on a disposable database where applicable. Resolve any regressions before integration.
5. Record the integration SHA, retained local patches, migration requirements, and rollback steps. Before release, abandon the unpublished integration branch if necessary. After release, use a reviewed forward fix or revert and validate schema and data compatibility before changing the runtime. Database recovery needs separate approval and a verified backup.

Path overlap is a review signal. A passing monitor run does not certify a merge, an upgrade, or upstream security fixes. For the project's review and approval requirements, see [AGENTS.md](../../AGENTS.md#4-upstream-monitoring-and-change-control).

## Mandatory upstream review protocol

**Purpose**: Keep Studytomy informed about useful changes to the original LearnHouse project, without silently changing the Studytomy fork.

### Check cadence and triggers

- Review upstream at least weekly. The read-only LearnHouse workflow reports stable branch changes after it reaches the default branch. Use the local review procedure above.
- Check on demand when requested, before any planned upgrade, and when relevant upstream changes could solve an approved Studytomy requirement.
- Prioritise tagged stable releases, security advisories, migrations, and bug fixes. Follow the upstream `dev` branch for discovery only; never merge it directly into production.
- Compare against the last adopted upstream tag and exact SHA recorded in the Studytomy fork (currently `144c843b`). If this baseline is absent, report `BASELINE UNKNOWN` and establish it read-only before suggesting an upgrade.
- If the scheduled check cannot access the fork, report upstream candidates and mark fork-specific compatibility `UNVERIFIED`. Do not assume its state.

### Read-only discovery workflow

1. Verify the remote URL and inspect the Studytomy branch, commit SHA, dirty worktree and applicable `AGENTS.md` files.
2. Inspect upstream latest releases/tags, release notes, commits/PRs since the recorded baseline, security notices, changes to licensing and prerequisites.
3. Confirm changed behaviour in source, relevant tests, configuration, API routes, deployment files and Alembic migrations. Release notes are orientation, not implementation proof.
4. Compare each candidate to Studytomy's current implementation, approved roadmap and actual user journeys; identify duplicative work that can be avoided.
5. Categorise: **Security fix**, **Bug fix**, **Useful feature**, **Performance/reliability**, **Breaking change**, **Enterprise-only**, or **Irrelevant**.
6. Produce the decision report below. Never automatically upgrade packages, fetch-and-merge, cherry-pick, rebase, alter DB schema, open PRs, deploy, or change production. Read-only fetching of upstream history is allowed.

With the upstream remote configured as described in the runbook:

```bash
git status --short --branch
git remote -v
git fetch origin main
python3 scripts/report_learnhouse_upstream.py --fetch --studytomy-ref origin/main
```

Keep discovery on stable `upstream/main` by default. A separate review of `dev` needs to identify its source branch and release status explicitly.

### Required upstream benefit report

For each meaningful candidate, include:

| Field | Required content |
|---|---|
| **Review date and references** | Upstream tag/release/PR URL, candidate commit SHA, Studytomy current SHA and adopted upstream baseline SHA |
| **Change** | What actually changed; source/test evidence and whether Community Edition includes it |
| **Studytomy relevance** | Specific feature, user journey, business or engineering problem it solves |
| **Benefits** | Measurable or testable effect: avoided work, defect remediation, security, quality, performance or maintainability |
| **Compatibility** | Affected Next.js/FastAPI/Python/DB versions, API contracts, runtime configuration, dependencies and custom fork patches |
| **Data and security** | Schema/backfill requirements, authentication/roles/tenant risks, student privacy, AI-data implications and license compatibility |
| **Implementation options** | Reuse as-is / upgrade a release / selectively adapt / implement equivalent / defer / reject; explain tradeoffs |
| **Verification** | Needed focused tests, migration dry run, smoke tests, load/security tests where justified |
| **Rollout and rollback** | Proposed sequence, reversible steps, backups and rollback constraints |
| **Decision** | `RECOMMEND` / `DEFER` / `REJECT` / `UNVERIFIED`, priority, owner and `APPROVAL PENDING` |

**Reporting behaviour**: Return a short comparison table across candidates, then detailed analysis for only the most relevant changes. Clearly identify security-critical updates. When there are no relevant updates, report **No actionable upstream changes found** with the compared SHAs and check date. Do not fabricate benefit percentages or performance results.

### Approval-controlled adoption process

- **Stage A — Discover and report (no approval required)**: Inspect the upstream change, evaluate evidence, produce a proposed minimal integration plan and acceptance tests. No product code changes.
- **Stage B — Request approval**: Ask the designated Studytomy decision-maker to select the precise candidate tag/commit/PR, agreed scope, and intended release. Approval of a review is not approval to implement.
- **Stage C — Implement only after explicit implementation approval**: Work in an isolated feature branch; preserve unrelated code; use the smallest viable patch rather than automatically merging upstream wholesale; run focused tests; produce a reviewable diff and PR only if authorised.
- **Stage D — Merge/release**: Merges, pushes, and releases proceed on the user's explicit instruction. For production migrations, force pushes, history rewrites, or other irreversible actions, the user must name the action they authorise. No unattended auto-merge or auto-deploy of newly discovered upstream changes.
- **Stage E — Record baseline**: After an authorised release and verified acceptance, update the adopted upstream tag/SHA and Studytomy release record. Record any local patches still carried forward, release notes, rollback points and the next evaluation baseline.

### Change priority

- **P0**: Confirmed, applicable security advisory or serious data-loss issue; escalate immediately for emergency review, still no unauthorised production change.
- **P1**: Clear correctness, authorisation, or reliability improvement in an active Studytomy workflow.
- **P2**: Approved feature with evidenced user benefit or meaningful reduction in custom code.
- **P3**: Cosmetic, speculative, upstream-only or irrelevant changes; normally defer.

---

---

[Home](../../README.md) · [Documentation](README.md) · [Project status](12-project-status/README.md)
