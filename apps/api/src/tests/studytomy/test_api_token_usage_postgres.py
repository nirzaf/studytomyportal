import asyncio
from datetime import UTC, datetime, timedelta

import pytest
from sqlalchemy import event

from src.db.api_tokens import APIToken
from src.security.security import security_hash_token
from src.services.api_tokens import api_tokens


@pytest.mark.studytomy_postgres
async def test_concurrent_validations_of_one_stale_token_write_usage_once(
    postgres_session_factory, postgres_test_rows, monkeypatch,
):
    raw_token = f"lh_{postgres_test_rows.token}"
    stale = (datetime.now(UTC) - timedelta(minutes=10)).isoformat()
    async with postgres_session_factory.begin() as db:
        db.add(APIToken(
            token_uuid=f"apitoken_{postgres_test_rows.token}",
            token_prefix=raw_token[:12], token_hash=security_hash_token(raw_token),
            org_id=postgres_test_rows.org_id, created_by_user_id=postgres_test_rows.user_id,
            name="Synthetic concurrent API token", last_used_at=stale,
        ))

    started = asyncio.Barrier(2)

    async def after_both_loaded(token, _db):
        # Hold both requests after the token read and hash verification to guarantee contention.
        assert token.last_used_at == stale
        await started.wait()
        return True

    monkeypatch.setattr(api_tokens, "_api_token_is_live", after_both_loaded)
    engine = postgres_session_factory.kw["bind"].sync_engine
    updated = []

    def count_writes(_connection, cursor, statement, _parameters, _context, _executemany):
        if statement.lstrip().lower().startswith("update apitoken"):
            updated.append(cursor.rowcount)

    async def authenticate():
        async with postgres_session_factory() as db:
            return await api_tokens.validate_api_token_for_auth(raw_token, db)

    event.listen(engine, "after_cursor_execute", count_writes)
    try:
        valid = await asyncio.wait_for(asyncio.gather(authenticate(), authenticate()), timeout=10)
    finally:
        event.remove(engine, "after_cursor_execute", count_writes)

    assert all(row is not None for row in valid)
    assert sum(updated) == 1
