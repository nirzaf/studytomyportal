# Studytomy deployment

**Status:** the Portal and website workflows are in the repository but switched off until the owner completes the setup below. Nothing deploys until then. A merge to `main` does not authorize a production migration; the migration allowlist and the environment reviewer are the two approvals.

## What runs

| Site | Workflow | When |
| --- | --- | --- |
| Studytomy Portal (`lms.studytomy.com`) | [Deploy Portal](../../.github/workflows/deploy-portal.yml) | After **CI Build** and **Repository security checks** pass for the commit that is still the head of `main`, or on **Run workflow** from `main` |
| Studytomy Portal rollback | [Roll back Portal](../../.github/workflows/rollback-portal.yml) | Manually, from `main`, with the input `rollback` |
| Public website (`www.studytomy.com`, Hostinger web hosting) | [Deploy website](../../.github/workflows/deploy-website.yml) | After **Studytomy website** and **Repository security checks** pass for the commit that is still the head of `main`, or on **Run workflow** from `main` |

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

1. **Gate**: the same checks as the Portal, with the variable `STUDYTOMY_WEBSITE_DEPLOY_ENABLED` and the **Studytomy website** workflow.
2. **Settings**: the job runs in the `website` environment and fails before building if a secret is missing or the deploy path is a root or home folder.
3. **Build**: `bun run build:website` at the exact commit, with the same output checks as CI (no `admin`, `staff`, `tutor` or `supabase` paths).
4. **Backup**: over SSH (host key pinned), the job stops if the site folder is missing, then archives it to `~/studytomy-website-backups/site-<UTC time>.tar.gz` on the hosting account.
5. **Upload**: `rsync` copies `apps/website/out/` into the site folder. `.htaccess` and `.well-known/` on the host are never touched. Files that are no longer in the build are kept unless `STUDYTOMY_WEBSITE_DELETE_STALE` is `true`, because the folder may hold routes maintained elsewhere (see the [website README](../../apps/website/README.md)).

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

### Website (Hostinger web hosting)

1. **SSH access**: in hPanel, open the hosting plan for the site, then **Advanced → SSH Access**, enable SSH and note the host, port (usually `65002`) and username. Generate a new key pair for deploys and add its public key there. Do not reuse a personal key.
2. **Environment**: create a `website` environment, allow only `main`, and add yourself under **Required reviewers** if every website publish should wait for your approval.
3. **Environment secrets** (in `website`):

   | Secret | Holds |
   | --- | --- |
   | `STUDYTOMY_WEBSITE_SSH_HOST` | SSH host shown in hPanel |
   | `STUDYTOMY_WEBSITE_SSH_USER` | SSH username shown in hPanel |
   | `STUDYTOMY_WEBSITE_SSH_PRIVATE_KEY` | The deploy private key (whole file) |
   | `STUDYTOMY_WEBSITE_SSH_KNOWN_HOSTS` | The host key line(s), from `ssh-keyscan -p <port> <host>` checked against hPanel or a first manual login |
   | `STUDYTOMY_WEBSITE_DEPLOY_PATH` | The site folder, for example `~/domains/studytomy.com/public_html` |

4. **Variables**:

   | Variable | Holds |
   | --- | --- |
   | `STUDYTOMY_WEBSITE_DEPLOY_ENABLED` | `true` to switch website deploys on |
   | `STUDYTOMY_WEBSITE_SSH_PORT` | Optional; SSH port, default `65002` |
   | `STUDYTOMY_WEBSITE_DELETE_STALE` | Optional; `true` removes files the build no longer has (for example removed pages). Leave unset for the first deploy and check the folder first |

5. **First run**: **Actions → Deploy website → Run workflow** on `main`, then open the site and check the homepage, a removed page and the contact page.

## Approving migrations

Production migrations stay blocked until their business decisions are approved; see [Migration and rollback](MIGRATION-AND-ROLLBACK.md) and [Local-only development](../../LOCAL-ONLY.md) for D-04, D-12, D-13, D-14 and D-15. When the guard stops a deploy, its log lists each pending revision with its description. After the covering decision is approved, add that revision ID to `deploy/portal/approved-migrations.txt` with a comment naming the decision, approver and date, and push to `main`. The next run applies it, after the backup, through the API's normal startup migration path.

## Rolling back

- **Image only** (no migration applied by the failed deploy): run **Actions → Roll back Portal** from `main` with `rollback`. It restores the image that ran before the last deploy and checks health. A failed health check after a deploy already does this automatically.
- **After migrations applied**: an older build refuses a newer Alembic head and stays down. Either keep the new build and fix forward, or follow [Older-application rollback](MIGRATION-AND-ROLLBACK.md#older-application-rollback) (the `LEARNHOUSE_ALLOW_UNKNOWN_ALEMBIC_HEAD` option, only for verified additive migrations), or restore the pre-deploy dump. Restoring is destructive and is done by hand: stop the application service, restore `backups/pre-deploy-<…>.dump` with `pg_restore --clean --if-exists --single-transaction` into the production database, then run the rollback workflow. Writes made after the deploy are lost.

- **Website**: on the hosting account, restore the archive from before the deploy with `tar -C <site folder> -xzf ~/studytomy-website-backups/site-<UTC time>.tar.gz`, or revert the change on `main`, which publishes again after the checks pass. Restoring the archive puts back older files but does not remove files the newer deploy added.

Deploy history is in `.studytomy-deploy/history.log` in the install directory. Backups are not deleted automatically; prune old dumps and website archives by hand when disk space needs it.

---

[Home](../../README.md) · [Documentation](README.md) · [Operations](OPERATIONS.md)
