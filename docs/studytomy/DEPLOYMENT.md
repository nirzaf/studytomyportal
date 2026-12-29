# Studytomy deployment

Each site has an independent enable switch. Only the owner should enable a site after completing the setup below. A merge to `main` does not authorize a production migration; the migration allowlist and the environment reviewer are the two approvals.

## What runs

| Site | Workflow | When |
| --- | --- | --- |
| Studytomy Portal (`lms.studytomy.com`) | [Deploy Portal](../../.github/workflows/deploy-portal.yml) | After **CI Build** and **Repository security checks** pass for the commit that is still the head of `main`, or on **Run workflow** from `main` |
| Studytomy Portal rollback | [Roll back Portal](../../.github/workflows/rollback-portal.yml) | Manually, from `main`, with the input `rollback` |
| Public website (`studytomy.com`, Hostinger VPS) | [Deploy website](../../.github/workflows/deploy-website.yml) | After **Studytomy website**, **CI Build** and **Repository security checks** pass for the commit that is still the head of `main`, or on **Run workflow** from `main` |

### Automatic selection

Each push to `main` starts two read-only decision jobs. They compare the trees before and after the entire push using [the deployment selector](../../scripts/deploy-changed.sh). The jobs can appear green while the actual build and publish jobs are skipped. CI and security checks still run.

| Changed inputs | Automatic release |
| --- | --- |
| Website app or root Bun workspace manifest, lockfile or configuration | Website |
| Portal web or API, collaboration runtime, lab manifest, combined Docker image inputs or migration approvals | Portal |
| Inputs for both sites, including shared visual practice components and moves between sites | Both independently |
| Documentation, workflow definitions or test suites alone | Neither |

The Portal image uses its own dependency locks. Update the selector and its tests when adding a build input. Missing comparison history fails the decision. **Run workflow** on `main` deliberately bypasses file selection for a redeploy, subject to the same enable switch, checks and approvals. If a newer push supersedes a release before it publishes, check the live revision and use this manual option for any outstanding changes from an earlier push.

### Portal deploy, step by step

1. **Gate** — skips with a warning unless the repository variable `STUDYTOMY_PORTAL_DEPLOY_ENABLED` is `true`. Skips if a newer commit has reached `main`. Fails if either check workflow did not pass for the exact commit.
2. **Build** — builds the combined image from the root [`Dockerfile`](../../Dockerfile) with `LEARNHOUSE_PUBLIC=true`, smoke-tests it, and pushes `ghcr.io/nirzaf/studytomyportal:sha-<commit>`. The deploy uses the image digest, not the tag.
3. **Approval** — the deploy job uses the `production` environment, so a required reviewer approves the run in GitHub before any secret is released or the server is contacted.
4. **Server** — the job copies [`deploy/portal`](../../deploy/portal) to a temporary directory on the server over SSH (host key pinned) and runs [`deploy.sh`](../../deploy/portal/deploy.sh):
   1. **Preflight**: Docker Compose v2, the install directory, `.env`, the application service, and no hand-written Compose override file.
   2. **Pull** the new image with a throwaway registry login (the job's own short-lived token; nothing is stored on the server).
   3. **Migration guard**: [`migration_guard.py`](../../deploy/portal/migration_guard.py) runs inside the new image against the production database with a read-only connection. It lists every Alembic revision the API would apply on startup and **stops the deploy unless each one is in [`approved-migrations.txt`](../../deploy/portal/approved-migrations.txt)**. It also stops if the database is unstamped, empty, or at a revision the new code does not know.
   4. **Backup**: `pg_dump -Fc` to `backups/pre-deploy-<UTC time>-<commit>.dump` in the install directory, then `pg_restore --list` to prove it reads back. A Compose `db` service is dumped from inside its container; an external database is dumped with the pinned PostgreSQL 19 client on the app container's network.
   5. **Switch**: writes the image digest to `docker-compose.override.yml` (marked as managed) and recreates only the application service. The previous override, or its absence, is saved under `.studytomy-deploy/`.
   6. **Health**: waits up to 10 minutes for the image's health check (`/api/v1/health` and `/api/health`). If it fails, the previous image is restored automatically and the job fails.

Nothing changes on the server before the guard and the backup succeed. A missing secret fails the job before the server is contacted.

### Website deploy, step by step

1. **Gate**: the same checks as the Portal, with the variable `STUDYTOMY_WEBSITE_DEPLOY_ENABLED` and the **Studytomy website** workflow in addition to **CI Build** and **Repository security checks**.
2. The website environment permits only main. The job builds the checked commit, checks the static routes and rechecks main before upload.
3. A restricted SSH command sends only the static export to the VPS. The receiver stages a separate directory, retains previous static chunks and calls the existing host promotion tool. It validates Caddy, switches the website root and build header, checks origin hashes and rolls back on failure.

## One-time setup (repository owner)

The server must run the Studytomy Portal as a Docker Compose install (the layout the LearnHouse CLI generates: `docker-compose.yml` or `compose.yaml`, an `.env`, and an application service named `learnhouse-app` that runs the combined image). If the live server uses a different layout, move it onto this one first; the script refuses to guess.

1. **Server user**: create a dedicated SSH user on the server that can run `docker` and write to the install directory. Generate a new key pair for it (for example `ssh-keygen -t ed25519 -C studytomy-deploy`) and add the public key to that user's `authorized_keys`. Do not reuse a personal key.
2. **Environment**: in GitHub, **Settings → Environments → New environment** named `production`. Add yourself under **Required reviewers**, and under **Deployment branches and tags** allow only `main`. Create the environment and its reviewer before adding secrets; a job that names an environment creates it without protection if it does not exist.
3. **Environment secrets** (in `production`, not repository secrets):

   | Secret | Holds |
   | --- | --- |
   | `STUDYTOMY_SSH_HOST` | Server hostname or IP address |
   | `STUDYTOMY_SSH_USER` | The deploy user from step 1 |
   | `STUDYTOMY_SSH_PRIVATE_KEY` | That user's private key (whole file) |
   | `STUDYTOMY_SSH_KNOWN_HOSTS` | The server's host key line(s), from `ssh-keyscan -t ed25519 <host>` checked against the key shown on the server itself |
   | `STUDYTOMY_DEPLOY_DIR` | Absolute path of the Compose install directory |

4. **Variables** (repository or environment variables):

   | Variable | Holds |
   | --- | --- |
   | `STUDYTOMY_PORTAL_DEPLOY_ENABLED` | `true` to switch deploys on; anything else skips them |
   | `STUDYTOMY_SSH_PORT` | Optional; SSH port, default `22` |
   | `STUDYTOMY_APP_SERVICE` | Optional; Compose service name, default `learnhouse-app` |

5. **Image access**: the first build creates the `studytomyportal` package in GitHub Container Registry. The deploy job pulls it with its own token, so no registry credential is needed on the server.
6. **First run**: open **Actions → Deploy Portal → Run workflow** on `main`. Expect the migration guard to list the pending revisions between the live database and `main`, and to stop there until they are approved.

### Website (Hostinger VPS)

Caddy serves the same static export from a single `studytomy.com, www.studytomy.com` site block. Keep the apex as the canonical URL in page metadata and the sitemap. Both HTTPS hosts must serve pages directly. Reversing a permanent hostname redirect can trap returning browsers in a loop with an older cached redirect.

The VPS promotion helper checks the apex manifest and requires HTTP 200 with matching content on www for `/` and `/about/?from=www`. Preserve these checks when replacing the helper. After a release, check both public hosts without following redirects and compare their `X-Studytomy-Build` headers. For a browser that cached both directions, open `https://studytomy.com/?refresh=1` to reach the homepage under a fresh URL.

On the existing VPS install [receive.py](../../deploy/website/receive.py) under `/opt/studytomy-public/` alongside the trusted host `promote.py` from a verified release. Keep both root-owned and outside the web root. The receiver expects the existing Caddy layout and release metadata. Use a dedicated SSH public key with `restrict,command="/usr/bin/python3 -I /opt/studytomy-public/receive.py"` in authorized_keys. Never give the workflow an interactive login key.

Restrict the GitHub environment `website` to main. Store the host, user, dedicated private key and verified known-hosts entry there as `STUDYTOMY_WEBSITE_SSH_HOST`, `STUDYTOMY_WEBSITE_SSH_USER`, `STUDYTOMY_WEBSITE_SSH_PRIVATE_KEY` and `STUDYTOMY_WEBSITE_SSH_KNOWN_HOSTS`. The port defaults to 22. Set the repository variable `STUDYTOMY_WEBSITE_DEPLOY_ENABLED=true` for automatic publishing. Check the public X-Studytomy-Build header against the Deploy website run.

## Manual Portal staging release

See the [staging runbook](../../docker/staging/README.md) for the existing VM release command, backup and rollback procedure.

## Approving migrations

Production migrations stay blocked until their business decisions are approved; see [Migration and rollback](MIGRATION-AND-ROLLBACK.md) and [Local-only development](../../LOCAL-ONLY.md) for D-04, D-12, D-13, D-14 and D-15. When the guard stops a deploy, its log lists each pending revision with its description. After the covering decision is approved, add that revision ID to `deploy/portal/approved-migrations.txt` with a comment naming the decision, approver and date, and push to `main`. The next run applies it, after the backup, through the API's normal startup migration path.

## Rolling back

- **Image only** (no migration applied by the failed deploy): run **Actions → Roll back Portal** from `main` with `rollback`. It restores the image that ran before the last deploy and checks health. A failed health check after a deploy already does this automatically.
- **After migrations applied**: an older build refuses a newer Alembic head and stays down. Either keep the new build and fix forward, or follow [Older-application rollback](MIGRATION-AND-ROLLBACK.md#older-application-rollback) (the `LEARNHOUSE_ALLOW_UNKNOWN_ALEMBIC_HEAD` option, only for verified additive migrations), or restore the pre-deploy dump. Restoring is destructive and is done by hand: stop the application service, restore `backups/pre-deploy-<…>.dump` with `pg_restore --clean --if-exists --single-transaction` into the production database, then run the rollback workflow. Writes made after the deploy are lost.

- For the website, consult `/opt/studytomy-public/releases/<active-build>/ROLLBACK.txt` on the VPS. Run that release’s `promote.py rollback` with the administrator account. Revert the change on main to publish a replacement.

Deploy history is in `.studytomy-deploy/history.log` in the install directory. Backups are not deleted automatically; prune old dumps and website archives by hand when disk space needs it.

---

[Home](../../README.md) · [Documentation](README.md) · [Operations](OPERATIONS.md)
