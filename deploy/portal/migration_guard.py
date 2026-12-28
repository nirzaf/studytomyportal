"""Pre-deploy Alembic guard for Studytomy Portal production deploys.

Runs inside the *new* application image, against the production database, before
any container is switched. It only reads: the connection is opened with
``default_transaction_read_only=on`` and the script never calls Alembic commands
that write.

It compares the database's ``alembic_version`` with the heads shipped in the new
image and lists every revision the API would apply on startup. The deploy is
allowed only when each pending revision is listed in
``STUDYTOMY_APPROVED_MIGRATIONS`` (whitespace- or comma-separated revision IDs,
taken from ``deploy/portal/approved-migrations.txt``).

Exit codes: 0 = safe to deploy, 3 = blocked (do not deploy), 2 = guard error.
Output never contains the connection string or any row data.
"""

import os
import re
import sys

EXIT_OK, EXIT_ERROR, EXIT_BLOCKED = 0, 2, 3


def emit(key, value):
    print(f"guard.{key}={value}", flush=True)


def revisions_reachable(script, starts):
    """Every revision reachable from ``starts`` through down revisions and
    declared dependencies, including the starting revisions."""
    seen, stack = set(), list(starts)
    while stack:
        rev_id = stack.pop()
        if rev_id in seen:
            continue
        revision = script.get_revision(rev_id)
        if revision is None:
            raise LookupError(rev_id)
        seen.add(revision.revision)
        for attr in ("down_revision", "dependencies"):
            value = getattr(revision, attr, None)
            if not value:
                continue
            stack.extend((value,) if isinstance(value, str) else value)
    return seen


def main():
    sys.path.insert(0, os.getcwd())
    from alembic.script import ScriptDirectory
    from sqlalchemy import create_engine, inspect, text
    from sqlalchemy.pool import NullPool

    from src.core.migrations import alembic_config, sync_database_url

    approved = {
        token
        for token in re.split(r"[\s,]+", os.environ.get("STUDYTOMY_APPROVED_MIGRATIONS", ""))
        if token
    }

    script = ScriptDirectory.from_config(alembic_config())
    target_heads = sorted(script.get_heads())
    emit("target_heads", ",".join(target_heads) or "none")

    engine = create_engine(
        sync_database_url(),
        poolclass=NullPool,
        connect_args={"options": "-c default_transaction_read_only=on"},
    )
    try:
        with engine.connect() as connection:
            tables = set(inspect(connection).get_table_names())
            if "alembic_version" not in tables:
                state = "empty" if not tables else "unstamped"
                emit("database_state", state)
                print(
                    "BLOCKED: the production database has no alembic_version table "
                    f"({state}). A deploy would create or reconcile the schema "
                    "without a reviewed migration path. Inspect it by hand first.",
                    flush=True,
                )
                return EXIT_BLOCKED
            current = sorted(
                row[0] for row in connection.execute(text("SELECT version_num FROM alembic_version"))
            )
    finally:
        engine.dispose()

    emit("database_state", "stamped")
    emit("current_heads", ",".join(current) or "none")

    unknown = [rev for rev in current if script.get_revision(rev) is None]
    if unknown:
        print(
            "BLOCKED: the database is at revision(s) this build does not know: "
            f"{', '.join(unknown)}. The database is newer than the code being deployed.",
            flush=True,
        )
        return EXIT_BLOCKED

    pending = sorted(revisions_reachable(script, target_heads) - revisions_reachable(script, current))
    emit("pending_count", len(pending))
    for rev in pending:
        revision = script.get_revision(rev)
        doc = " ".join((revision.doc or "").split())[:120]
        mark = "approved" if rev in approved else "NOT APPROVED"
        print(f"guard.pending {rev} [{mark}] {doc}", flush=True)

    unapproved = [rev for rev in pending if rev not in approved]
    if unapproved:
        print(
            f"BLOCKED: {len(unapproved)} pending migration(s) are not listed in "
            "deploy/portal/approved-migrations.txt. Production migrations need the "
            "approvals described in docs/studytomy/DEPLOYMENT.md.",
            flush=True,
        )
        return EXIT_BLOCKED

    print("OK: no unapproved migrations would run on startup.", flush=True)
    return EXIT_OK


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception as error:  # noqa: BLE001 - report the class only, never the message
        print(f"ERROR: migration guard failed ({type(error).__name__}).", flush=True)
        sys.exit(EXIT_ERROR)
