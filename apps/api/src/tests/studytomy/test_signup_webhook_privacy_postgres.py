"""PostgreSQL checks for tenant-scoped signup webhook privacy."""

from datetime import UTC, datetime

import pytest

from src.db.studytomy.governance import StudyPolicyVersion
from src.services.studytomy.privacy import should_suppress_studytomy_signup_webhook

pytestmark = pytest.mark.studytomy_postgres


@pytest.mark.asyncio
async def test_signup_webhook_suppression_detects_policy_context_on_postgres(
    postgres_test_rows,
):
    async with postgres_test_rows.session_factory() as session:
        assert not await should_suppress_studytomy_signup_webhook(
            session,
            org_id=postgres_test_rows.org_id,
            user_id=postgres_test_rows.user_id,
        )

        policy = StudyPolicyVersion(
            org_id=postgres_test_rows.org_id,
            policy_key="D-02",
            scope_uuid=f"st-pg-{postgres_test_rows.token}",
            evidence_reference="Synthetic policy-context fixture",
            effective_from=datetime.now(UTC),
            created_by_user_id=postgres_test_rows.user_id,
        )
        session.add(policy)
        await session.commit()
        try:
            assert await should_suppress_studytomy_signup_webhook(
                session,
                org_id=postgres_test_rows.org_id,
                user_id=postgres_test_rows.user_id,
            )
        finally:
            await session.delete(policy)
            await session.commit()
