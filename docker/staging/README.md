# Studytomy Portal staging

[Open staging](https://lms.studytomy.com) · [Sign in](https://lms.studytomy.com/login)

The Hostinger VM runs the `studytomy` Compose project in `/opt/studytomy`. Cloudflare serves a DNS-only A record for `lms.studytomy.com`. Caddy handles HTTPS and WebSockets. The app image runs the web, API and collaboration processes. PostgreSQL 19 with pgvector and Redis have no published ports. The site is publicly reachable. Signup requires an invitation. Use synthetic data on staging.

## Release from Windows

Run this from the repository root on the workstation with the staging SSH key.

```powershell
.\docker\staging\release.ps1
```

The command fetches the current GitHub `main` commit on the VM. It skips a revision already in service. Local edits stay on the workstation. No registry, CI approval, GitHub deployment secret or webhook is involved. GitHub checks continue independently. Keep the SSH session open until the command finishes.

The script builds the public Community Edition image while the current version serves requests. It saves a PostgreSQL archive before replacing the app container. Expect a brief interruption while the API starts and applies pending migrations. The script checks the container and the public API, web health and login routes. The Compose configuration and release scripts are managed separately on the VM. An app release does not overwrite them.

```powershell
.\docker\staging\release.ps1 status
.\docker\staging\release.ps1 rollback
```

Rollback becomes available after the first change of revision. It uses the previous image and requires the same Alembic head. A failed app switch attempts the same recovery when the schema still matches. If a migration changed the schema, inspect the logs and compare revisions before recovery. Never blindly restore over the live database. Review data compatibility even when the head matches.

## Operator notes

- MCP defaults to on at `https://lms.studytomy.com/mcp`. The hosted endpoint and [local upload adapter](../../docs/studytomy/COURSE-IMPORT-MCP.md) still require the organisation switch, authentication and native permissions. The VM keeps its own Compose file across releases. Apply these settings there when upgrading an existing installation and recreate the Portal service. For emergency shutdown set `LEARNHOUSE_MCP_ENABLED: "false"` in the Portal environment in `compose.override.yaml` and recreate that service. The release script rewrites `.env` with the revision only.
- The Windows wrappers use the `studytomy-loglane-builder` alias in `~/.ssh/config`. Configure its HostName, User and IdentityFile locally and verify the SSH host key before use. The equivalent VM command is `bash /opt/studytomy/release.sh`.
- Keep `.env.portal`, `.env.db` and the initial login private. The two active files contain signing and connection secrets. Preserve them between releases. `initialize.sh` is for first provisioning only. Remove `.env.bootstrap` from the active environment after the administrator is created.
- Run `docker compose ps` from `/opt/studytomy` to inspect services. Build logs are under `logs/`. Avoid printing resolved Compose configuration or sharing raw container logs.
- Database archives live in `backups/` on the same VM. These archives exclude uploaded files, application data volumes, and secrets. Arrange a separate off-host backup before storing valuable data. Monitor free space and keep the previous image available. Avoid `docker compose down -v`.
- The included Caddyfile is a Portal-only template. Preserve the active VM configuration, which also routes the public website and redirects www to the apex. Caddy stores certificates in a named volume. Publish only TCP ports 80 and 443 for the site. Keep the public website and its DNS records separate.
- [Loglane](loglane/README.md) collects filtered Docker events independently of releases. Keep the ingest token outside the image, the repository and the application environment.

## Initial verification

On 24 December 2026, staging ran commit `2919dc63000f978a3ddb9b9eb72ab195bacf9aaa` with Alembic head `e91a6f4c2b7d`. HTTPS, administrator sign-in, session refresh, page reload, logout, and a PostgreSQL restore into an isolated temporary container passed. The initial deployment also verified that running the release command again at the same commit left the app running. A rollback between different deployed revisions remains untested.
