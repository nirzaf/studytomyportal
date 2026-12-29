# Studytomy operations

## Stripe learner sandbox

This is an independent Studytomy test integration. Keep the Community Edition payment and SaaS billing guards in place. The sandbox on **Courses** shows a simulated Pro or Pro Plus membership for a single authorised organisation member. It never writes real roles, groups, course grants, AI credits or virtual lab permissions. Use synthetic payment details only.

- Configure the server-only environment variables `STUDYTOMY_STRIPE_TEST_SECRET` (the sandbox endpoint signing secret) and `STUDYTOMY_STRIPE_TEST_CONFIG` (JSON containing `org_id`, `user_uuid`, a random 48-character lowercase hexadecimal `reference`, and `pro` and `plus` objects with `price`, `link` and `url` from separate Stripe test Payment Links). Keep these values out of source control. Removing the variables and recreating the Portal disables the integration.
- Send Stripe snapshot events to `POST /api/v1/studytomy/stripe/sandbox/webhook` with API version `2026-12-16.endive`. Subscribe to `checkout.session.completed`, `invoice.paid`, and `customer.subscription.created`, `.updated` and `.deleted`. Start checkout from Courses so the opaque reference binds the subscription. Unbound public links cannot activate a member.
- Verify the paid monthly LKR amount (7,000 or 12,000), the active subscription and the same plan in the learner panel. Cancel in the Stripe sandbox. A scheduled cancellation preserves the paid period. Immediate cancellation is terminal for that subscription. A later payment requires a new subscription. If delivery fails, check endpoint status and resend the signed events from Stripe.
- Redis stores event markers and minimal test membership state under `studytomy:stripe:test:` for 100 days after writes. Paid access expires independently. Keep persistence enabled. If state is lost, the sandbox fails closed. For synthetic CLI verification, issue a temporary Redis key under that prefix with a random `fixture_` suffix followed by 32 lowercase hex characters. Supply only that suffix as `studytomy_synthetic` subscription metadata. These identities cannot match the designated member.

## Hosted video caption and transcode reliability

A video-only source is recorded without generating captions or an AI transcript. Check whether the uploaded file actually contains an audio track before investigating the AI provider. An extraction error or an uncertain provider response is distinct and retains existing failure handling. Do not modify the caption record directly or broaden media access as a repair.

For a timed-out live conversion, check the existing video job and source first. The automatic HLS reconciliation and the scheduled HLS backfill no longer requeue timed-out jobs. An authorised operator can still use the existing `transcode-backfill` CLI in a scoped test environment; it queues existing hosted videos that are not ready, may include multiple videos, and is not a read-only command. Do not invoke it as a production retry without separate approval. See the [release notes](RELEASE-NOTES.md) and [rollback guidance](MIGRATION-AND-ROLLBACK.md#22-december-2026-reliability-update).

## Report delivery recovery

The report scheduler is off by default. Enable `LEARNHOUSE_STUDYTOMY_REPORT_DELIVERY_ENABLED=true` only in the isolated test API for a synthetic rehearsal. Live operation requires named owners, approved disclosure policies, and service targets under TASK-069. No availability, response, or recovery target has been approved in this record.

## Local outbox inspection and bounded drain

From `apps/api`, `uv run --no-sync python cli.py report-outbox-status` prints aggregate counts only. `uv run --no-sync python cli.py report-outbox-drain --limit 10` is a read-only preview. Execution requires `--execute`, the exact report-delivery opt-in, a loopback PostgreSQL database whose name ends in `_test`, and SMTP configured to a loopback sink (`localhost`, `127.0.0.1` or `::1`). Each invocation processes at most 25 records through the normal recipient, consent, policy, resource-version and lease checks. Resend and non-loopback SMTP targets are refused. Use synthetic recipients and a disposable database; this command is not a production delivery path.

## When an outbox lease expires

The next poll moves the expired lease to `reconciliation_required` with `LEASE_EXPIRED_OUTCOME_UNKNOWN`. The provider may already have accepted the message. The scheduler does not claim that row again, and the original sender cannot finalise the expired lease. Keep the row and its recorded outcome for review.

1. Check aggregate scheduler logs for reconciliation and dead-letter counts. `oldest_unknown_delivery_age_seconds` measures time since the oldest unresolved delivery was first queued. Use the affected organisation's authorised operational access to confirm the state. Keep recipient addresses, report contents, and private identifiers out of shared tickets and logs.
2. Preserve the pending record and refer it to the named operator. Confirm provider acceptance using approved provider records, if available. If the evidence is inconclusive, maintain the unknown outcome. Provider acceptance alone does not establish recipient delivery.
3. Before any authorised replacement notification, recheck the current report version, recipient authority, and purpose. Operators record the outcome through the staff reconciliation endpoints: `GET /orgs/{org_uuid}/staff/report-deliveries/reconciliation` lists pending records, and `POST /orgs/{org_uuid}/staff/report-deliveries/{record_uuid}/reconciliation` applies a disposition of `accepted`, `known_unsent`, `suppressed` or `unknown` against an `expected_version`, with a required `Idempotency-Key` header and a bounded opaque `evidence_reference` (free text and URLs are rejected). Keep that path for the resolution; editing the database row directly or restarting the scheduler establishes neither provider acceptance nor recipient delivery and bypasses the retained decision. Follow the approved incident workflow when available.

The disposable PostgreSQL recovery test at `64cc4e5015dccde985ebe2a139efc944d9c2772d` passed all 13 concurrency tests. A fresh process handled an expired lease and the stale sender was refused. The lease deadline was simulated and no external provider was used. [Backup and restore evidence](MIGRATION-AND-ROLLBACK.md) covers the separate synthetic database rehearsal.

## Pilot cash reconciliation

The internal TASK-065 projection groups supported confirmed movements by organisation and currency. Use the half-open period from the start timestamp up to, but excluding, the end timestamp. Collections and refunds use retained settlement dates. Chargebacks and reversals use their effective dates, including when they fall in a later period than the collection. Cash amounts are in minor units. Collections lacking manual settlement evidence are outside the projection, and tax and revenue figures are unavailable. An empty result means no supported confirmed movements in that scope.

The paid checkout regression on disposable PostgreSQL covers duplicate requests, a complete refund, a later chargeback reversal at the exact period boundary, and an empty ledger in a separate organisation. The projection is read through the staff endpoints `GET /orgs/{org_uuid}/pilot/cash-report-offers` and `GET /orgs/{org_uuid}/pilot/offers/{offer_uuid}/versions/{offer_version_uuid}/confirmed-cash` (half-open `start`/`end`; responses are `private, no-store`), and the service layer requires the `FINANCIAL_RECONCILIATION` Studytomy capability in that organisation. Finance authorisation, approved reporting scope, and production acceptance are required before showing pilot figures.

## Lesson tutor retention

The learning retention worker runs hourly while the API is running. It clears response text and optional feedback notes from tutor turns that have reached their recorded D-13 deadline. Authorised reads hide expired content immediately, before the next worker pass. Operation receipts retain turn status, and the database retains feedback issue codes.

Each pass handles up to 20 PostgreSQL batches of 500 turns, starting with the earliest deadline and skipping rows locked by concurrent work. The next pass can process skipped or remaining rows. A batch-limit warning indicates possible backlog. A failed-pass warning contains the error class. Migration `b71f09c4e236` builds a partial index using ordinary PostgreSQL index creation, which can block writes while the index builds. Downgrading to `e58c91b74daa` removes the index. Backup expiration follows the separate backup policy.

---

[Home](../../README.md) · [Documentation](README.md) · [Project status](12-project-status/README.md)
