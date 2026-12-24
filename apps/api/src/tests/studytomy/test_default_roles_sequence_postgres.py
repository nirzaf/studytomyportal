"""Default global roles must not leave PostgreSQL's role sequence behind.

``install_default_elements`` writes the global roles with fixed IDs 1-4.
PostgreSQL does not advance a serial sequence for explicit IDs, so before the
fix the first ordinary ``Role`` insert on a fresh database drew ID 1 and failed
on ``role_pkey``. This test rewinds the sequence to reproduce a fresh install,
then proves that the installer leaves the next insert free of collisions.
"""

from uuid import uuid4

import pytest
from sqlalchemy import delete, text

from src.db.organizations import Organization
from src.db.roles import Role, RoleTypeEnum
from src.services.setup.setup import install_default_elements

pytestmark = pytest.mark.studytomy_postgres

_SEQUENCE = "pg_get_serial_sequence('role', 'id')"


async def _next_role_id(session) -> int:
    return int((await session.execute(text(f"SELECT nextval({_SEQUENCE})"))).scalar_one())


async def test_default_roles_advance_role_sequence_past_fixed_ids(postgres_session_factory):
    token = uuid4().hex
    async with postgres_session_factory() as session:
        org = Organization(
            name="Role sequence test",
            slug=f"role-seq-{token}",
            email=f"role-seq-{token}@example.com",
            org_uuid=f"org_{token}",
            creation_date="",
            update_date="",
        )
        session.add(org)
        await session.commit()
        org_id = org.id

        # Remember the highest value any earlier test drew so the sequence can
        # never be left lower than it was, then simulate a fresh database.
        high_water = int(
            (
                await session.execute(
                    text(
                        "SELECT GREATEST(COALESCE((SELECT MAX(id) FROM role), 0), "
                        f"COALESCE(pg_sequence_last_value({_SEQUENCE}::regclass), 0))"
                    )
                )
            ).scalar_one()
        )
        await session.execute(text(f"SELECT setval({_SEQUENCE}, 1, false)"))
        await session.commit()

    created_role_id = None
    try:
        async with postgres_session_factory() as session:
            assert await install_default_elements(session) is True

        async with postgres_session_factory() as session:
            role = Role(
                name="Sequence probe",
                org_id=org_id,
                role_type=RoleTypeEnum.TYPE_ORGANIZATION,
                role_uuid=f"role_{token}",
                rights={},
                creation_date="",
                update_date="",
            )
            session.add(role)
            await session.commit()
            created_role_id = role.id

        assert created_role_id > 4

        # A second run must be idempotent and never move the sequence back.
        async with postgres_session_factory() as session:
            assert await install_default_elements(session) is True
            assert await _next_role_id(session) > created_role_id
    finally:
        async with postgres_session_factory() as session:
            if created_role_id is not None:
                await session.execute(delete(Role).where(Role.id == created_role_id))
            await session.execute(delete(Organization).where(Organization.id == org_id))
            await session.execute(
                text(
                    f"SELECT setval({_SEQUENCE}, GREATEST(:floor, "
                    f"COALESCE(pg_sequence_last_value({_SEQUENCE}::regclass), 1)))"
                ),
                {"floor": max(high_water, 4)},
            )
            await session.commit()
