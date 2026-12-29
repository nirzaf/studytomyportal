# Studytomy migration and rollback notes

**Status:** local engineering guidance; not production approval.

For a PostgreSQL 16 to 19 logical migration, use the dedicated [PostgreSQL 19
upgrade and recovery procedure](POSTGRESQL-19-UPGRADE.md). The historical
PostgreSQL 16 rehearsals below remain evidence for their recorded revisions;
they do not define the current fresh-install database image.

Business decisions D-13 and D-15 remain unapproved. Do not apply these migrations
to production, backfill learner or family records, or activate Studytomy flows
until the applicable decisions and release gates are approved.

## 22 December 2026 reliability update

The [28 December 2026 LearnHouse adaptations](LEARNHOUSE-DEV-REVIEW-2026-12-28.md#implementation-record) add no Alembic revision either; each candidate is one commit to revert, and none needs a database rollback. The [LearnHouse 2.0.1 selective change](LEARNHOUSE-2.0.1-SELECTIVE.md#verification-and-rollback) introduces no Alembic revision, dependency migration, schema downgrade, or production data change. Use the two independent code reverts if rollback is needed; retain existing media, caption files, completion records, and audit history. A routine GitHub merge does not authorise a production migration.

## Database paths

- **Fresh database:** use the application's `ensure_schema()` path. It creates
  the current model schema and stamps the current Alembic head. The historical
  Alembic chain starts from an existing schema; running `alembic upgrade head`
  against an empty database is not a supported clean-install path.
- **Existing database:** use the normal application migration path against a
  verified backup and the inspected Alembic revision. It runs under the
  PostgreSQL advisory lock and fails startup if the resulting head is unexpected.
- **Studytomy migration rehearsal:** restore or create an isolated test database
  from the actual parent revision, run `ensure_schema()`, verify the head and
  schema, then run the opt-in PostgreSQL tests. Never point
  `STUDYTOMY_TEST_DATABASE_URL` at a runtime or production database.

## Historical foundation rehearsal

The foundation checkpoint described here began at `f5a8b3d0c2e4` and ended at
`8b53c0d1e6a4`. A disposable PostgreSQL 16 rehearsal created the parent schema
with clean `main`, upgraded it with the working tree, and started the older app
with the explicit rollback option. The old app reported `forward-compatible`,
left the revision at `8b53c0d1e6a4`, and retained all 15 Studytomy tables. The
PostgreSQL-enabled Studytomy suite then passed 169 tests. A separate local run
downgraded and re-upgraded the suffix against a model-created schema. These are
local schema/startup results; they are not production backup/restore or full
feature-level old-application compatibility acceptance.

## Local upgrade rehearsal on 17 November 2026

| Evidence | Observed result |
| --- | --- |
| Starting code and schema | `4f3346af99b516bab2d422217905d078096d55ac` bootstrapped a synthetic database to `f5a8b3d0c2e4` using `ensure_schema()`. |
| Target code | `f29a31aed8e28697ab820141d0ec90c1c200bb8c` applied the published Alembic chain with `alembic upgrade head`. |
| Isolation | Disposable Docker PostgreSQL 16 with pgvector, an empty synthetic database, and a loopback-only ephemeral port. |
| Result | Direct inspection of `alembic_version` confirmed the target revision `61e73f9b4c20`. The test container was removed. |

A follow-up run at `2124b593516a546bff11c4b95527ba69a5c425b2` seeded a
synthetic organisation, user and public published course at `f5a8b3d0c2e4`.
After upgrade to `61e73f9b4c20`, all three rows were present, the course still
belonged to the same organisation, and the new managed-course flag was false.
A custom-format PostgreSQL dump taken before the upgrade restored into a
separate database in the disposable container. The restored sample and parent
revision matched. This verifies one local backup-and-restore path. Historical
business-data backfill, production snapshot restore, and older application
behaviour at this target revision still require separate evidence.

## Determine the current graph before changing a database

Published family, commerce, adaptive and publication revisions extend the
foundation rehearsal's historical head. Inspect staged, unstaged
and untracked migration files. From `apps/api`, run `uv run --no-sync alembic heads`
and `uv run --no-sync alembic history`; compare with the target database revision
using read-only inspection. Do not stamp or downgrade a database merely to match
a number copied from this document. `ALE-LOCAL-PILOT.md` and
`ALE-IMPLEMENTATION.md`, both in this directory, hold later dated rehearsal records; their
counts/heads are also checkpoint evidence, not universal current facts.

## Older-application rollback

An older app does not recognise a newer Alembic revision and therefore fails
startup by default. Keep that fail-closed behaviour for normal operation.

For a reviewed rollback to an app version that includes the forward-schema
compatibility change, an operator may explicitly set
`LEARNHOUSE_ALLOW_UNKNOWN_ALEMBIC_HEAD=true`. That mode:

1. accepts only database heads unknown to that app (mixed known/unknown heads
   still fail);
2. skips Alembic migrations and performs only additive reconciliation against
   the older app's models;
3. preserves all unknown revision markers and newer tables; and
4. reports the database as `forward-compatible`.

Use the option only after confirming the newer migrations are additive and the
older app is compatible with the retained schema. It does not reverse or mark
down a migration, remove new tables, approve a business decision, or make a
production rollback safe by itself. Disable it after returning to a version
that recognises the database head. A deployed older version that predates this
compatibility option still cannot start against an unknown newer Alembic head.

## Synthetic PostgreSQL migration and recovery rehearsal on 18 November 2026

The opt-in migration test suite added in commit
[`ec0cebbe373f1a201b30cebea5820a401705e8b6`](../../apps/api/src/tests/core/test_migrations_postgres.py)
uses a loopback PostgreSQL URL ending in `_test`. Each test creates a unique
database from `template0` and drops only that exact database afterward. The
rehearsal used the dedicated Docker PostgreSQL 16.16 server with pgvector 0.8.7;
it did not use the normal development database.

| Check | Result |
| --- | --- |
| Concurrent empty-database `ensure_schema()` calls, current tables, integrity triggers/constraints, vector extension and immutable business-event update rejection | 3 PostgreSQL migration tests passed overall |
| Interrupted startup migration and transactional DDL rollback | Passed; the synthetic probe table was absent and the revision remained unchanged |
| Parent-to-current application startup path | Passed from `a78f2c9d1e64` to `b91d2f6a08c3` through `ensure_schema()`; a synthetic business-event row survived |
| Core migration and graph tests | 52 passed |
| Synthetic evidence hold, tombstone and restore replay regression (`test_checkout_router.py -m studytomy_postgres -k free-reentry`) | 1 passed, 11 deselected |

The parent-state rehearsal was constructed in a fresh synthetic database by
downgrading the current head's migration one step. The affected attempt and
tutor-session tables were empty before doing so. It verifies the current
migration's parent revision and the application upgrade path, but it is not a
restore or upgrade of an independently captured historical database.

A separate manual check used a custom-format, schema-scoped `pg_dump` of a
synthetic schema and `pg_restore` into a second disposable database. The target
had pgvector installed in `public` before restore. The restored synthetic
business event, migration head, immutable-event trigger and relevant constraints
matched; the synthetic row digest was
`46ea1bc69b322efcb2cec8a3e88c12deed7569ceaccd37813dd900056addf6d1`. This was
not a full database backup restore or a production-shaped snapshot. Temporary
rehearsal databases and dump files were removed after verification.

### Full synthetic database restore follow-up

At repository revision `85686f3cd7fea3b9234f34f1fa7515d742caae59`, a custom-format `pg_dump` of `studytomy_aud03_test` was restored with `pg_restore --exit-on-error --single-transaction` into a fresh `template0` database named `studytomy_aud19_full_restore_test`. Both databases were inside the same disposable Docker PostgreSQL instance bound to `127.0.0.1:60607`. The restore completed successfully. The source and restored database matched on Alembic head `b91d2f6a08c3`, pgvector `0.8.7`, row counts for 137 public tables and definitions for 42 public user triggers. The compared counts included 3,041 business events, 253 consent events, 205 course releases and 229 learning evidence records.

The follow-up compared counts and order-independent fingerprints of JSON-serialised rows for all 137 public tables in read-only transactions. The fingerprints matched. On the restored database, a rollback-protected probe also confirmed that the business-event trigger rejected both an update and a delete of a retained synthetic event.

At `a088b7ef66c34228117ede0dc6bf33c58a620c97`, `python -m pytest -q src/tests/studytomy/test_checkout_router.py -m studytomy_postgres -k 'free-reentry or free-release-media'` targeted only `studytomy_aud19_full_restore_test` and passed **2 tests, 10 deselected** in 29.13 seconds. The API exercised re-entry, retention replay and authenticated media delivery with newly seeded synthetic records and temporary files on the restored schema. Behaviour for pre-existing restored records through the application, external object recovery and restore from a production snapshot remain unverified. The local dump and restored test database were retained for follow-up.

At `0c8d16e77231c3ad888a3cd834f97fef8ffad361`, a read-only application service probe resolved one already-present synthetic grant from the source database and called `read_managed_release_overview` for the same learner, course and release in both databases. The authorised response matched exactly. This exercised current eligibility, consent, policy and grant checks using an actor resolved from the fixture. HTTP authentication and recovery of the original media objects were outside this probe.

The retention/replay check covers synthetic database evidence and local test
fixtures only. It does not verify deletion, versioning or restoration in the
configured external object store. A production-shaped pre-migration backup,
independent historical schema/data upgrade, object-store retention/recovery,
and older-application product reads/writes remain unverified. No production
migration, downgrade or destructive recovery was run.

## Remaining verification

At `661294ca8a2365937713753c4299d9eef5e4e4a9`, the TASK-069 outbox and report delivery selection (`python -m pytest -q src/tests/studytomy/test_concurrency_postgres.py -k 'outbox or report_delivery'`) passed **4 tests, 9 deselected** in 4.60 seconds on the disposable full restore. It exercised parallel claims, lease expiry with unknown outcome, rejection of a stale sender, and an opted-in scheduler processing PostgreSQL outbox rows under synthetic recipient and provider conditions. No live provider, process restart, or service target was verified.

The read-only inventory also checks finalised managed native submission rows for a frozen response event matching the organisation and exact current attempt identity. At `fc966faeb7ec36f0262a218382b762bda7c99388`, two invocations on the disposable older-app clone returned identical output. Six of 18 submitted, graded or late rows lacked that evidence. The CLI rejected malformed, remote, non-test and query-routed targets. The inventory counts missing evidence without printing identifiers or responses. An event's presence alone does not establish that its contents are still valid. Earlier attempts and cleared responses are outside this count.

For TASK-068, `python scripts/studytomy_backfill.py --dry-run` (also the default without arguments) from `apps/api` reports aggregate mapping counts against the explicit `STUDYTOMY_TEST_DATABASE_URL`. It requires a numeric loopback host, a database ending in `_test`, and no URL query options. All queries run in a read-only transaction. Memberships without a profile are counted as distinct organisation and user pairs, including staff. These counts do not identify eligible learners or authorise creating profiles. On the disposable older-app clone at `b91d2f6a08c3`, the inventory reported 304 managed courses, 84 native courses, 354 existing profiles and 669 memberships without a profile. The approved mapping and historical evidence rules are still needed before a write-capable backfill can be rehearsed.

An older-code probe used an archived copy of `69e2e562baf7ce0c741d3d04cf565a11ddc8fd49`, the parent of the commit that added `b91d2f6a08c3`. On a separate disposable clone of the synthetic restore, `ensure_schema` with the explicit compatibility option reported `forward-compatible`, preserved `b91d2f6a08c3`, and reconciled zero items. The older `Course` model read an existing course, flushed and refreshed a synthetic description edit, and rolled the edit back. The initial probe stopped after schema startup because it read the wrong report attribute. The corrected probe checked `state` and `after` and passed. Afterward, the clone and its source matched on row counts and row fingerprints across 137 public tables, all 42 public user trigger definitions, and SHA-256 fingerprints of schema-only dumps after excluding the dump session delimiters. This covers one native ORM write path. HTTP authorisation and broader product compatibility still need rehearsal.

- Rehearse the actual deployed pre-migration snapshot and restore process in an
  isolated environment before any production approval.
- Validate the older app's product reads and writes with new Studytomy tables
  present; schema startup evidence alone does not establish feature
  compatibility.
- Complete approved retention/backfill decisions before writing historical
  identity, consent, guardian, purchase, or assessment data.
- Keep production activation, destructive recovery, and release authorisation as
  separate decisions from code review and local test success.

### Edition boundaries in the shared schema

Retain the shared upstream migration chain in Community Edition, including payments
(`0314ec7791e1`, `f2a3b4c5d6e7`), analytics (`f5a8b3d0c2e4`), LTI
(`bea69132ae0f`), documents (`j0e1f2a3b4c5`), and SSO (`a1b2c3d4e5f6`).
Their tables are schema compatibility artefacts. Feature access is determined by
the installed edition, server-side feature checks, and resource authorisation.
Keep these migrations and their tables in backup, restore, and upgrade rehearsals.

### Populated PostgreSQL 19 rehearsal

The opt-in `test_populated_pre_studytomy_upgrade_and_restore` test in
`apps/api/src/tests/core/test_migrations_postgres.py` uses the historical
application at `4f3346af99b516bab2d422217905d078096d55ac` to create the
`f5a8b3d0c2e4` fixture. It requires that commit locally and server-compatible
`pg_dump` and `pg_restore` on PATH. Run it with the same disposable
`STUDYTOMY_TEST_DATABASE_URL` used by the other migration tests.

The local PostgreSQL 19 run restored a custom-format backup into a separate
empty database. Both copies upgraded to the single head `2d6a1b7c9e40`, retained
the same synthetic organisation, user, published course and completed trail,
and had the course-release digest constraint after upgrade. The complete
migration PostgreSQL module passed five tests. This exercise used no production
snapshot or business records.

### Restoring a previously published generated video

A 4 December 2026 rehearsal used the disposable browser scenario that published an equivalent-fractions video and recorded learner completion. A custom-format PostgreSQL dump restored into a fresh `template0` database. The extension version, Alembic head and row fingerprints matched across 62 checked tables. Four release objects were copied into an independent private content tree and verified against the release manifest.

A fresh API process read the restored database and content tree. The synthetic learner signed in again and retrieved the MP4, WebVTT and PNG with matching SHA-256 hashes and private cache headers. The original lesson and course completion indicators were present. The API denied the unauthenticated poster request. This rehearsal used filesystem storage and a disposable cluster. External object-store and production recovery still require their own acceptance runs.

---

[Home](../../README.md) · [Documentation](README.md) · [Project status](12-project-status/README.md)
