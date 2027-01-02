# Studytomy deployment

Each site has an independent enable switch. Only the owner should enable a site after completing the setup below. A merge to `main` does not authorize a production migration; the migration allowlist and the required `production` reviewer are the two approvals. The optional automatic Portal path cannot apply pending migrations.

## What runs

| Site | Workflow | When |
| --- | --- | --- |
| Studytomy Portal (`lms.studytomy.com`) | [Deploy Portal](../../.github/workflows/deploy-portal.yml) | After **CI Build** and **Repository security checks** pass for the commit that is still the head of `main`, or on **Run workflow** from `main` |
| Studytomy Portal rollback | [Roll back Portal](../../.github/workflows/rollback-portal.yml) | Manually, from `main`, with the input `rollback` |
| Public website (`studytomy.com`, Hostinger VPS) | [Deploy website](../../.github/workflows/deploy-website.yml) | After **Studytomy website**, **CI Build** and **Repository security checks** pass for the commit that is still the head of `main`, or on **Run workflow** from `main` |
| Practice site and narration Worker | [Practice CI/CD](../../.github/workflows/practice.yml) | Independent verified live-revision gates after exact main CI/security and explicitly confirmed exclusive cutover |

### Automatic selection

Each push to `main` runs the authoritative [affected-project detector](CI-AFFECTED-PROJECTS.md). The [deployment selector](../../scripts/deploy-changed.sh) compares each actual verified live Git revision with the candidate, including earlier unreleased changes, rather than assuming the last push was deployed. The jobs can appear green while unaffected build/publish jobs are intentionally skipped. Mandatory security checks still run.

| Changed inputs | Automatic release |
| --- | --- |
| Website app | Website |
| Practice app | Practice and any affected narration Worker |
| Root Bun workspace manifest, lockfile or shared Tomy | All actual affected consumers |
| Portal web or API, collaboration runtime, lab manifest, combined Docker image inputs or migration approvals | Portal |
| Inputs for multiple sites, including shared visual practice components and moves between sites | Each affected site independently |
| Documentation, workflow definitions or test suites alone | No new application release. Previously unreleased application changes are still evaluated. |

The Portal image uses its own dependency lock. Missing comparison or live release evidence fails closed and runs full validation; **Run workflow** still compares to the actual verified deployment base. A newer push or failed deployment cannot erase outstanding changes.

### Inspect a deployment

Run the following read-only checks from the repository root with Bun. The website and Portal expose release headers. Practice and its narration Worker expose health endpoints. Each command reports its own source identity and verification method.

```sh
bun scripts/ci/release-base.ts website --json
bun scripts/ci/release-base.ts web --json
bun scripts/ci/release-base.ts practice --json
bun scripts/ci/release-base.ts practice-worker --json
```

Compare the result with the target’s [GitHub Release](https://github.com/nirzaf/studytomyportal/releases) and linked job. A bootstrap attestation requires the separate provider preflight. It cannot prove that a new Worker was deployed. Confirm a representative user journey on each affected site after checking the revision.

### Practice and narration

The monorepo is the active release owner. Keep the old repository’s deploy workflow disabled. The `STUDYTOMY_PRACTICE_CUTOVER_CONFIRMED` and `STUDYTOMY_PRACTICE_DEPLOY_ENABLED` switches work together. Changing either switch does not publish an artifact by itself.

The workflow validates the site archive and Cloudflare bundle separately. Build and verification must use the same exact Node and Bun versions. If a receipt fails, compare the pinned runtimes, lockfile, source, run and attempt before rebuilding. Keep the receipt and artifact together. It checks current `main`, required runs and the [active Worker version](../../scripts/ci/worker-preflight.ts) before either publication. It rechecks the active version before uploading the Worker. Check both deployment jobs independently if only one target succeeds. Retain the previous site archives and Worker versions until recovery is verified. See [cutover evidence](MONOREPO-MIGRATION.md) and the [Practice receiver](../../apps/practice/deploy/receive.py).

### Portal deploy, step by step

1. **Gate** — skips with a warning unless the repository variable `STUDYTOMY_PORTAL_DEPLOY_ENABLED` is `true`. Skips if a newer commit has reached `main`. Fails if either check workflow did not pass for the exact commit.
2. **Build** — builds the combined image from the root [`Dockerfile`](../../Dockerfile) with `LEARNHOUSE_PUBLIC=true`, smoke-tests it, and pushes `ghcr.io/nirzaf/studytomyportal:sha-<commit>`. The deploy uses the image digest, not the tag.
3. **Approval** — the existing `production` environment requires the owner reviewer for manual dispatches, SSH diagnostics, unknown or sensitive changes. Only an owner-enabled, independently verified routine push can use the distinct `production-auto` environment. The automatic gate waits for all five exact main CI and security aggregate checks and retains an immutable image receipt from the successful image build.
4. **Server** — the pinned SSH key invokes only root-owned [`receive.py`](../../deploy/portal/receive.py), which accepts the exact designated repository image digest, candidate SHA, current verified source/image identity and installed tooling digest. No arbitrary SSH command or script upload is permitted. It calls the installed reviewed [`deploy.sh`](../../deploy/portal/deploy.sh):
   1. **Preflight**: verify actual `studytomy` Compose project, `/opt/studytomy`, service `portal`, ordered original `compose.yaml` and `compose.override.yaml`, current OCI source/image identity, health and two distinct retained rollback image receipts under the server lock.
   2. **Pull** the new image with a throwaway registry login (the job's own short-lived token; nothing is stored on the server).
   3. **Migration guard**: [`migration_guard.py`](../../deploy/portal/migration_guard.py) runs inside the new image against the production database with a read-only connection. It lists every Alembic revision the API would apply on startup and **stops the deploy unless each one is in [`approved-migrations.txt`](../../deploy/portal/approved-migrations.txt)**. It also stops if the database is unstamped, empty, or at a revision the new code does not know.
   4. **Backup**: `pg_dump -Fc` to `backups/pre-deploy-<UTC time>-<commit>.dump` in the install directory, then `pg_restore --list` to prove it reads back. A Compose `db` service is dumped from inside its container; an external database is dumped with the pinned PostgreSQL 19 client on the app container's network.
   5. **Switch**: writes the image digest to a separate managed image-only `compose.studytomy-release.yaml` third overlay. Original administrator Compose files remain byte-identical. Recreate only `portal`, without building/pulling unrelated services; verify the exact new image ID/source label. The previous verified image is tagged and archived without deleting older recovery points.
   6. **Health**: waits up to 10 minutes for the image's health check (`/api/v1/health` and `/api/health`). If recreation, health or immutable identity fails, the exact verified prior image is restored, prior rollback slots are retained, and the job fails. Public source identity is checked independently after origin health.

Nothing changes on the server before the guard and the backup succeed. A missing secret fails the job before the server is contacted.

### SSH timeouts and safe recovery

The VPS jobs let OpenSSH try the TCP connection up to three times with a 15-second timeout per attempt. Keepalives detect a lost connection during a transfer. The website, Practice and rollback jobs send their data or command once.

For Studytomy Portal, the image build stays on x64. The [SSH step](../../scripts/ci/portal-ssh.sh) starts on an Arm64 runner and authenticates the pinned host without starting the receiver. If the TCP connection times out, is refused or has no route, the workflow hands off **once** to a fresh x64 runner. Both jobs use the same selected environment. GitHub may require another review for `production`; `production-auto` is independently checked by the restricted automatic receiver. The automatic receipt binds the originating run and attempt: do not rerun only a failed auto publish against an image built in a different attempt. Revalidate the complete current main release, or use the normal reviewed manual dispatch. The second job uses the same image digest, candidate and predecessor. The workflow rechecks the tip of `main` before sending the command over the authenticated connection.

- To test connectivity, run **Deploy Portal** from `main` with **Authenticate SSH only** selected. This diagnostic works even if the public HTTPS endpoint is unavailable. The normal CI, security and environment checks apply. Look for `Authenticated the pinned Portal SSH connection`. This check sends no remote command and produces no image or release notes.
- A real release always requires a verified live revision. Each public revision request has a 15-second deadline and gets one fresh request only on a transport timeout. A missing or invalid identity still blocks publication.
- A key mismatch, failed authentication or invalid configuration stops the run. Verify the environment settings against the trusted server record. Keep host-key checking enabled.
- If both runners cannot connect, check SSH availability and routing. If the connection fails after the command may have started, check the public revision and server history before taking action. Exit 255 alone cannot establish whether the receiver ran. Only a publicly verified deployment can publish release notes.

### Optional routine-only automatic Portal release

The owner-approved branch rules require PRs to `main`, strict up-to-date
passing checks from the GitHub Actions app (ID 15368), no branch deletion or
force push, and no bypass actors. The stable required contexts are
`Full regression`, `Practice regression`, `website`,
`Secret history and source scan` and `Dependency vulnerability scan`.
The aggregate jobs accept only plan-proven unaffected skips. Do not replace
these checks with conditional child jobs, weaken the plan, or force a release.

The default is still manual review. Opt-in classification in
[`automatic_release.py`](../../deploy/portal/automatic_release.py) allows
only named presentation and shared game/TOMY paths with ordinary source or
asset extensions. Both sides of renames are checked. Type changes, executable
files, excluded paths, modification/removal/rename/copy of existing tests,
ambiguous history, and comparisons at GitHub's 300-file cap stay manual. New
ordinary regression tests can be added through the routine path. Backend,
auth/session/permissions, schema, migration, dependency, workflow, deployment,
credential, security, and unknown changes are not routine. The policy examines
both complete old and new text blobs (bounded size, checked against their Git
object identities) for high-signal security, authentication, permission,
server/API/network, unsafe HTML, credential and sensitive-import behavior
even in an innocently named UI file. Missing, oversized or invalid text is
manual. This is conservative lexical evidence, not proof of the semantics of
every program: obfuscated or indirect security-sensitive behavior may not be
recognizable. Review the PR diff; keep a sensitive or uncertain change on the
protected manual route. Do not weaken or hide an existing test to pass a gate.

The automatic receiver independently checks the current protected main, the
active approved rule, exact Git tree/ancestor evidence, five successful
current-main check jobs, current trusted Deploy Portal push workflow,
successful image build and immutable digest-bound receipt, and unique active
publication job. The receipt's original bounded ZIP must match its immutable
SHA-256 and byte count and contain the single exact source/run/attempt/image
JSON; ZIP integrity is verified without extraction. The server uses the job's
existing short-lived package-reader token with repository Actions/Contents
read-only permission for GitHub metadata. It accepts only the documented HTTPS
artifact storage redirect to the exact results receiver or Azure Blob storage
domain and makes a separate credential-free request without forwarding the
token or following further redirects. It does not get an admin token, access
another repository, use user credentials or make GitHub writes. Only the exact verified publish
command reaches the unchanged manual receiver, which still checks the running
predecessor/image, migration guard, backup, host lock, two rollback points,
health, and source identity. If any uncommented approved migration is present
in the installed allowlist, auto publish refuses; the empty allowlist ensures
the existing migration guard rejects *every* pending migration. Rollback is
never accepted by the automatic SSH identity.

**One-time owner-approved setup and review**

1. Keep `production`, its reviewer, manually authorized rollback, existing
   dedicated key, and deployment/rollback tooling untouched. Independently
   verify the actual running revision and both verified recovery points. Do
   not create another SSH login or copy the existing deployment private key.
2. After the policy PR passes every required check, review the exact resulting
   main commit. Run **Deploy Portal** from that main with **Verify current-main
   automatic policy and receipt API only** selected (not Authenticate SSH).
   This read-only runner diagnostic verifies the same active branch rules,
   exact Git tree pins, five real current-main checks, and the exact immutable
   affected-plan ZIP digest/bytes using the actual limited Actions token and
   official storage redirect. It performs no SSH, environment-secret access,
   image build, publication or approval; all deployment jobs are skipped.
   Only after the diagnostic passes, generate the trusted tree manifest from
   an isolated clean checkout of that exact reviewed revision:
   `python3 -B deploy/portal/automatic_release.py --manifest <full-reviewed-main-sha>`.
   Save the JSON privately, compare the exact Git object identities, and
   atomically install it as root-owned
   `/opt/studytomy-deploy/automatic-release-trust.json`. Install the reviewed
   `automatic_release.py` beside it, owned by root, not linked and not
   group/other writable. Do not replace the existing four-file receiver,
   migration allowlist, Compose files or rollback metadata.
3. Explicitly authorize a **new** dedicated restricted SSH key whose only
   forced command is
   `restrict,command="/usr/bin/python3 -I /opt/studytomy-deploy/automatic_release.py"`.
   Preserve every prior authorized key and pinned host key. Verify malformed
   commands, manual rollback and shell actions fail without opening a
   command or changing the live deployment. The automatic receiver verifies
   actual trusted main/workflow evidence before any publication.
4. Create the distinct `production-auto` environment, main branch only,
   with no manual reviewer. Store its own new key and the verified LMS host,
   user and known-host entry as the existing four `STUDYTOMY_SSH_*` names
   **within that environment only**. Do not print, share or commit any secret.
   Keep the original `production` reviewer and secrets unchanged. Disable
   admin protection-rule bypass for the new environment. Verify exact main
   rule and secret names, not values.
5. Set `STUDYTOMY_PORTAL_AUTO_TRUST_REVISION` to the exact reviewed manifest
   revision. Only after verifying the restricted key, policy tests and
   actual repository protection may the owner set
   `STUDYTOMY_PORTAL_AUTO_DEPLOY_ENABLED=true`. Until then all deployments
   use `production`. Changing these variables alone does not deploy.
6. The first release comparing across a sensitive policy change is manual
   (even if no product runtime changed in the policy PR). Review and publish
   that release through the original protected environment. Thereafter a
   genuinely routine affected release can use automatic publication. Changes
   to the pinned workflow, deployment, API, scripts or infrastructure tree
   require explicit review and a deliberate trusted-manifest refresh before
   automation is used again. Switch off automation and confirm no active
   publish before modifying any installed trusted tooling, manifest, migration
   approvals or key. Do not relax the classifier for convenience.
7. Verify the public source header, health, receipt and two recovery points
   after each real release. If evidence is missing, stale or fails, no
   automatic publication occurs. Turn off only
   `STUDYTOMY_PORTAL_AUTO_DEPLOY_ENABLED` to restore normal manual review;
   retain the original production credentials and rollback protection.

The server guard can read the active GitHub branch rule, but GitHub does not
expose the bypass-actor list to a read-only token; the owner independently
verifies it is empty when configuring/reviewing the rule. The guard requires
actual exact successful checks even if someone subsequently changes bypass
settings. No broader token is needed for that metadata.

### Website deploy, step by step

1. **Gate**: the same checks as the Portal, with the variable `STUDYTOMY_WEBSITE_DEPLOY_ENABLED` and the **Studytomy website** workflow in addition to **CI Build** and **Repository security checks**.
2. The website environment permits only main. The job builds the checked commit, checks the static routes and rechecks main before upload.
3. A restricted SSH command sends only the static export to the VPS. The receiver stages a separate directory, retains previous static chunks and calls the existing host promotion tool. It validates Caddy, switches the website root and build header, checks origin hashes and rolls back on failure.

## One-time setup (repository owner)

The verified existing production layout is project `studytomy`, working directory
`/opt/studytomy`, service `portal`, with administrator-managed ordered `compose.yaml`
and `compose.override.yaml`. Do not move, merge, overwrite or normalize those files.
The deploy script writes only its third managed image-only overlay.

1. **Restricted receiver and recovery:** install the four reviewed root-owned files
   `receive.py`, `deploy.sh`, `migration_guard.py`, `approved-migrations.txt`
   together in `/opt/studytomy-deploy`, with root ownership and no group/other write
   access. Verify `python3 -I /opt/studytomy-deploy/receive.py --digest` against
   the exact reviewed commit. Install a dedicated key with
   `restrict,command="/usr/bin/python3 -I /opt/studytomy-deploy/receive.py"`.
   Never install an unrestricted operator/root login key. The receiver permits
   only this repository's exact `publish` or one of two recorded `rollback` slots;
   it refuses an unexpected tooling digest. Production tooling updates need
   separate reviewed operator installation, not automatic remote shell uploads.
2. **Environment:** `production`, only `main`, with the owner as required reviewer.
   Keep the deploy switch off until the verified candidate and both prior exact
   recovery images are staged. The initial reconstructed recovery evidence is
   documented in [Monorepo migration](MONOREPO-MIGRATION.md).
3. **Recovery receipts:** stage each independently verified prior local image with
   tag `studytomy-portal-recovery:sha-<revision>-<first16-image-id>`. Verify its exact
   Docker image ID and `org.opencontainers.image.revision` label. As the authorised
   operator create a root-only receipt directory under `.studytomy-deploy/rollback-points/`
   named `<revision>-<first16-image-id>.initial` (distinct from active). Store `revision`,
   `image-id` (`sha256:…`), `recovery-tag`, and `verified-at`. Point root-only
   `rollback.previous` and `rollback.previous2` at the respective receipt basenames.
   The script verifies both independent slots before any switch, and refuses
   missing, mismatched or current-image slots. It archives the healthy live image
   before switching and advances slots only after exact successful health. No old
   image/backup removal is authorised by this receiver.
4. **Environment secrets** (in protected `production`, not repository secrets):

   | Secret | Holds |
   | --- | --- |
   | `STUDYTOMY_SSH_HOST` | Verified server address |
   | `STUDYTOMY_SSH_USER` | Account with the exact forced command, not interactive login |
   | `STUDYTOMY_SSH_PRIVATE_KEY` | Dedicated restricted automation key, stored directly |
   | `STUDYTOMY_SSH_KNOWN_HOSTS` | Verified pinned server host key line(s) |

   The fixed directory and service are not CI-controlled parameters.
   `STUDYTOMY_SSH_PORT` defaults to 22. Repository variable
   `STUDYTOMY_PORTAL_DEPLOY_ENABLED=true` is permitted only after the complete
   checks, owner review and recovery staging. It does not approve migrations.
5. **Image access:** the first verified build publishes the project's exact GHCR
   digest. The deploy job's short-lived registry token is passed to the restricted
   receiver only on stdin and used for the throwaway registry login. No long-lived
   registry private credential lives on the server. Any pending unapproved Alembic
   revision stops before image switch.

### Website (Hostinger VPS)

Caddy serves the same static export from a single `studytomy.com, www.studytomy.com` site block. Keep the apex as the canonical URL in page metadata and the sitemap. Both HTTPS hosts must serve pages directly. Reversing a permanent hostname redirect can trap returning browsers in a loop with an older cached redirect.

The VPS promotion helper checks the apex manifest and requires HTTP 200 with matching content on www for `/` and `/about/?from=www`. Preserve these checks when replacing the helper. After a release, check both public hosts without following redirects and compare their `X-Studytomy-Build` headers. For a browser that cached both directions, open `https://studytomy.com/?refresh=1` to reach the homepage under a fresh URL.

On the existing VPS install [receive.py](../../deploy/website/receive.py) under `/opt/studytomy-public/` alongside the trusted host `promote.py` from a verified release. Keep both root-owned and outside the web root. The receiver expects the existing Caddy layout and release metadata. Use a dedicated SSH public key with `restrict,command="/usr/bin/python3 -I /opt/studytomy-public/receive.py"` in authorized_keys. Never give the workflow an interactive login key.

Restrict the GitHub environment `website` to main. Store the host, user, dedicated private key and verified known-hosts entry there as `STUDYTOMY_WEBSITE_SSH_HOST`, `STUDYTOMY_WEBSITE_SSH_USER`, `STUDYTOMY_WEBSITE_SSH_PRIVATE_KEY` and `STUDYTOMY_WEBSITE_SSH_KNOWN_HOSTS`. The port defaults to 22. Set the repository variable `STUDYTOMY_WEBSITE_DEPLOY_ENABLED=true` for automatic publishing. Check the public X-Studytomy-Build header against the Deploy website run.

## Manual Portal staging release

See the [staging runbook](../../docker/staging/README.md) for the existing VM release command, backup and rollback procedure.

## Approving migrations

Production migrations stay blocked until their business decisions are approved; see [Migration and rollback](MIGRATION-AND-ROLLBACK.md) and [Local-only development](../../LOCAL-ONLY.md) for D-04, D-12, D-13, D-14 and D-15. When the guard stops a deploy, its log lists each pending revision with its description. After the covering decision is approved, add that revision ID to `deploy/portal/approved-migrations.txt` with a comment naming the decision, approver and date, and merge through the required checked PR into `main`. The reviewed manual run applies it, after the backup, through the API's normal startup migration path.

## Rolling back

- **Image only** (no migration applied by the failed deploy): run **Actions → Roll back Portal** from `main` with `rollback` and choose `previous` or `previous2`. It verifies the selected local exact image and source receipt, recreates only Portal, checks health and verifies the actual public Git revision. A failed rollback restores the exact previously healthy image. An unsuccessful new deployment similarly restores its prior image automatically.
- **After migrations applied**: an older build refuses a newer Alembic head and stays down. Either keep the new build and fix forward, or follow [Older-application rollback](MIGRATION-AND-ROLLBACK.md#older-application-rollback) (the `LEARNHOUSE_ALLOW_UNKNOWN_ALEMBIC_HEAD` option, only for verified additive migrations), or restore the pre-deploy dump. Restoring is destructive and is done by hand: stop the application service, restore `backups/pre-deploy-<…>.dump` with `pg_restore --clean --if-exists --single-transaction` into the production database, then run the rollback workflow. Writes made after the deploy are lost.

- For the website, consult `/opt/studytomy-public/releases/<active-build>/ROLLBACK.txt` on the VPS. Run that release’s `promote.py rollback` with the administrator account. Revert the change on main to publish a replacement.

Deploy history is in `.studytomy-deploy/history.log` in the install directory. Retain the live release plus the two most recent independently verified rollback images/archives, all required recovery copies and audit receipts. No unattended deletion. Reclaim older artifacts only after verifying the retained recovery points and separately applying the approved retention policy.

---

[Home](../../README.md) · [Documentation](README.md) · [Operations](OPERATIONS.md)

## GitHub Releases after deployment

Each successful public verification for the website, Studytomy Portal, Practice Ground, its narration Worker or a Portal rollback supplies the verified revision and UTC timestamp to the shared deployment-notes workflow. Skipped jobs and superseded Practice runs have no receipt and cannot publish notes. The release tag includes the target, workflow run, verification time and revision prefix. A rollback names the restored revision.

The notes include the live target, verification evidence, previous and current source, affected areas, up to 30 recent change summaries, the full comparison, workflow run and recovery guidance. Use descriptive commit subjects suitable for a public changelog. Review the deployed target separately for authenticated journeys. Manual infrastructure work outside these workflows needs its own verified operator release record.

Only the notes job can write releases. It receives no deployment secrets. After a publication error, check the deployment job separately and re-run the failed notes job on the original run. Do not redeploy to retry publication. A matching published tag is reused. A draft, missing release on an existing tag or mismatched tag requires investigation before retrying.
