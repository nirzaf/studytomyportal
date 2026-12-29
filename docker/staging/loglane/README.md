# Studytomy Portal staging logs

[Sign in to Loglane](https://logs.studytomy.com/login) with the dedicated Loglane account. Portal credentials and Cloudflare tokens do not sign you into Loglane. In [Explorer](https://logs.studytomy.com/studytomy/explore), select the `staging` dataset. Filter on `studytomy-portal` for API responses.

The VM's `studytomy-loglane.timer` collects Docker logs once a minute. The collector works independently of portal releases. Each run reads at most the latest 2,000 lines per container and catches up at most 10 minutes after an interruption. This is best-effort troubleshooting data. Use a separate audit trail for compliance.

The collector emits UTC timestamps, severity, HTTP method, broad route group, response code and selected service events. It drops arbitrary text, usernames, paths with identifiers, IP addresses, headers, query strings, and successful health checks. Docker keeps the original logs on the VM. The collector cannot recover logs from containers already removed during a release.

Before connecting or during delivery failures, the VM stores only filtered batches in `/var/lib/studytomy-loglane` for up to 24 hours or 20 MiB, whichever limit is reached first. A confirmed HTTP 202 with no rejected events removes a batch. Retries may produce duplicates. The collector never follows a redirect with an ingest credential.

## Cloudflare configuration

The separate [Loglane checkout](https://github.com/coreplanelabs/loglane/tree/452781f6ae17ee851f27f17b9794841f755a919a) sits next to the Portal checkout. Its ignored `loglane.config.json` records deployment identifiers. Preserve this file, the Cloudflare runtime token and the matching API and workspace session secrets when maintaining the deployment. The runtime token has account-wide R2 Storage and Basin Catalogue write access, Analytics and Basin SQL read access, and no expiration. Keep it off the VM. Wrangler uses its own authorisation for deployments.

The dashboard uses email sign-in. After the owner account was created, the Cloudflare rule `Studytomy Loglane - prevent public registration` blocked POST requests to `/api/auth/signup` on `logs.studytomy.com` only. Existing users can still sign in and verify their email. Review this rule before onboarding other staff. The rule does not protect other hostnames.

Loglane is configured for seven days of event retention. The API schedules daily maintenance at 04:17 UTC. Check the run outcome before relying on data expiry. This setting is independent of the VM buffer, Docker logs and Cloudflare storage snapshots.

## Rebuilding or reconnecting

1. Run `.\docker\staging\loglane\install.ps1` in PowerShell from the portal checkout. It uses the sibling Loglane checkout and the VM's Docker builder over SSH. The VM does not expose a TCP Docker API. The launcher disables install telemetry for that process.
2. Authorise Wrangler for the Cloudflare account containing `studytomy.com`. The [installer](https://github.com/coreplanelabs/loglane#deploy) requires Workers Paid and R2. Check pricing before changing any subscription. Use `logs.studytomy.com` as the Loglane domain. Enter the scoped Cloudflare runtime token in the installer's masked prompt. Keep that credential out of the portal, shell history and chat.
3. Set up Cloudflare Email Sending for `logs.studytomy.com` for sign-in codes. A fresh installation accepts registrations by default. Create the owner, restrict registration, and keep automatic membership disabled. Keep the JSON ingestion endpoint reachable from the VM.
4. Sign in to the Loglane workspace and create a **staging ingest token** under Settings. Run `.\docker\staging\loglane\connect.ps1` and enter that token when prompted. This writes the ingest-only credential to a root-only file on the VM. The next successful upload includes the remaining filtered buffer.
5. Check the staging dataset in Explorer. The JSON endpoint is `https://events.logs.studytomy.com/v1/staging/studytomy-<service>` for `portal`, `caddy`, `db` and `redis`. An anonymous GET to the portal's `/api/v1/auth/me` should produce an HTTP 401 event under `studytomy-portal`.

## Operating the collector

For a fresh VM, copy this directory to `/opt/studytomy/loglane` as root, then run these commands from that directory.

```bash
python3 -B test_forward.py
install -m 0644 studytomy-loglane.service studytomy-loglane.timer /etc/systemd/system/
systemctl daemon-reload
systemctl enable --now studytomy-loglane.timer
systemctl start studytomy-loglane.service
```

The collector expects the default Compose names `studytomy-<service>-1`. The host reads its ingest-only token from `/opt/studytomy/.env.loglane-token` (root, mode 0600). It is scoped to the workspace. Loglane's ingest token creation API does not offer dataset-level restrictions. Keep other environments in separate workspaces.

Run `python -B docker/staging/loglane/test_forward.py` locally to test the filters and simulated delivery. On the VM use `systemctl status studytomy-loglane.timer` and `journalctl -u studytomy-loglane.service -n 20` to inspect scheduling and delivery. Stop collection with `systemctl disable --now studytomy-loglane.timer` and stop an active run with `systemctl stop studytomy-loglane.service`. Revoke the workspace token in Loglane before discarding it. These steps leave the portal running.
