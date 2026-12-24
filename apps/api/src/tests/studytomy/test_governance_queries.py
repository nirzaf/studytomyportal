"""The owner directory should read only the identity columns of its own page."""

from datetime import UTC, datetime

import pytest
from fastapi import HTTPException
from sqlalchemy import event

from src.db.studytomy.governance import StudyOwnerAssignment, StudyStaffScope
from src.db.users import User
from src.services.studytomy.policies import list_owner_assignments, list_staff_scopes


def _assignment(org, owner, assigned_by, **overrides):
    return StudyOwnerAssignment(
        org_id=org.id,
        user_id=owner,
        assigned_by_user_id=assigned_by,
        responsibility="education",
        scope_uuid=org.org_uuid,
        evidence_reference="synthetic",
        effective_from=datetime(2026, 1, 1, tzinfo=UTC),
        created_at=datetime(2026, 1, 1, tzinfo=UTC),
        **overrides,
    )


async def test_owner_directory_query_budget_and_isolation(
    db, engine, org, other_org, admin_user
):
    for index in range(2, 8):
        db.add(
            User(
                id=index,
                username=f"owner{index}",
                first_name="Test",
                last_name="Owner",
                email=f"owner{index}@example.com",
                password="synthetic",
                user_uuid=f"user_{index}",
                creation_date="2026-01-01",
                update_date="2026-01-01",
            )
        )
    await db.flush()
    for index in range(2, 8):
        db.add(
            _assignment(
                org, index, admin_user.id, ended_by_user_id=2 if index == 7 else None
            )
        )
    db.add(_assignment(other_org, 2, admin_user.id))
    await db.commit()
    statements = []

    def capture(_connection, _cursor, statement, *_):
        statements.append(statement)

    event.listen(engine.sync_engine, "before_cursor_execute", capture)
    try:
        page = await list_owner_assignments(db, org, limit=5)
    finally:
        event.remove(engine.sync_engine, "before_cursor_execute", capture)
    assert [item.user_uuid for item in page] == [f"user_{i}" for i in range(7, 2, -1)]
    assert all(item.assigned_by_user_uuid == admin_user.user_uuid for item in page)
    assert page[0].ended_by_user_uuid == "user_2"
    assert page[1].ended_by_user_uuid is None
    assert len(statements) <= 2
    assert all("password" not in sql and "email" not in sql for sql in statements)


async def test_owner_directory_fails_closed_if_required_user_is_missing(
    db, org, admin_user
):
    # The SQLite fixture deliberately allows an inconsistent FK for this case.
    db.add(_assignment(org, 9001, admin_user.id))
    await db.commit()
    with pytest.raises(HTTPException) as error:
        await list_owner_assignments(db, org)
    assert error.value.status_code == 409
    assert error.value.detail == "Service-owner identity is unavailable"


async def test_staff_scope_creators_are_batched_for_the_requested_org(
    db, engine, org, other_org, admin_user, regular_user
):
    owner = _assignment(org, regular_user.id, admin_user.id)
    db.add(owner)
    await db.flush()
    for i in range(4):
        db.add(
            StudyStaffScope(
                org_id=org.id,
                assignment_id=owner.id,
                capability="content_release_review",
                scope_kind="course",
                scope_uuid=f"course_{i}",
                created_by_user_id=admin_user.id if i % 2 else regular_user.id,
                evidence_reference="synthetic",
                created_at=datetime(2026, 1, 1, tzinfo=UTC),
            )
        )
    await db.commit()
    statements = []

    def capture(_connection, _cursor, statement, *_):
        statements.append(statement)

    event.listen(engine.sync_engine, "before_cursor_execute", capture)
    try:
        page = await list_staff_scopes(db, org, owner.owner_uuid, limit=3)
    finally:
        event.remove(engine.sync_engine, "before_cursor_execute", capture)
    assert len(statements) <= 3
    assert [item.scope_uuid for item in page] == ["course_3", "course_2", "course_1"]
    assert [item.created_by_user_uuid for item in page] == [
        admin_user.user_uuid,
        regular_user.user_uuid,
        admin_user.user_uuid,
    ]
    with pytest.raises(HTTPException) as error:
        await list_staff_scopes(db, other_org, owner.owner_uuid)
    assert error.value.status_code == 404
