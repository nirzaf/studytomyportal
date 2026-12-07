"""PostgreSQL proof that concurrent finalization is idempotent per session.

The shared fixture only accepts the explicitly configured loopback ``*_test``
database and verifies that its schema matches the current Alembic heads.
"""

import asyncio
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock, patch

import pytest
from sqlmodel import select
from sqlalchemy import delete, func

from src.db.billing_usage import UsageEvent
from src.db.courses.activities import Activity
from src.db.courses.chapter_activities import ChapterActivity
from src.db.courses.chapters import Chapter
from src.db.courses.course_chapters import CourseChapter
from src.db.courses.courses import Course
from src.db.resource_authors import ResourceAuthor
from src.routers.ai import courseplanning as cp
from src.services.ai.schemas.courseplanning import (
    ActivityPlan,
    ChapterPlan,
    CoursePlan,
    CoursePlanningSessionData,
    FinalizeCoursePlanRequest,
)


def _plan() -> CoursePlan:
    return CoursePlan(
        name="Concurrent plan",
        description="Synthetic PostgreSQL concurrency fixture",
        learnings="Test transaction safety",
        tags=["test"],
        chapters=[
            ChapterPlan(
                name="Chapter 1",
                description="First",
                activities=[
                    ActivityPlan(name="Lesson 1", description="One"),
                    ActivityPlan(name="Lesson 2", description="Two"),
                ],
            ),
            ChapterPlan(
                name="Chapter 2",
                description="Second",
                activities=[ActivityPlan(name="Lesson 3", description="Three")],
            ),
        ],
    )


@pytest.mark.studytomy_postgres
async def test_concurrent_course_plan_finalization_creates_one_complete_course(
    postgres_test_rows,
):
    rows = postgres_test_rows
    session_uuid = f"cp_{rows.token}"
    idempotency_key = cp._course_planning_idempotency_key(session_uuid)
    current_user = SimpleNamespace(id=rows.user_id)

    def planning_session(_session_uuid: str) -> CoursePlanningSessionData:
        return CoursePlanningSessionData(
            session_uuid=session_uuid,
            org_id=rows.org_id,
            user_id=rows.user_id,
        )

    async def finalize_once():
        async with rows.session_factory() as db_session:
            return await cp.finalize_course_plan(
                MagicMock(),
                FinalizeCoursePlanRequest(session_uuid=session_uuid, plan=_plan()),
                current_user,
                db_session,
            )

    try:
        with patch.object(cp, "get_course_planning_session", side_effect=planning_session), \
             patch.object(cp, "save_course_planning_session", return_value=True) as save_session, \
             patch.object(cp, "resolve_acting_user_id", return_value=rows.user_id), \
             patch.object(cp, "verify_user_org_membership", new=AsyncMock(return_value=True)), \
             patch.object(cp, "check_resource_access", new=AsyncMock()), \
             patch.object(cp, "require_org_create_permission", new=AsyncMock()), \
             patch.object(cp, "check_limits_with_usage", new=AsyncMock()), \
             patch.object(cp, "invalidate_usage_cache", return_value=True), \
             patch.object(cp, "track", new=AsyncMock()) as track:
            results = await asyncio.gather(finalize_once(), finalize_once())

        assert results[0].course_id == results[1].course_id
        assert results[0].course_uuid == results[1].course_uuid
        assert [chapter["name"] for chapter in results[0].chapters] == ["Chapter 1", "Chapter 2"]
        assert [activity["name"] for activity in results[0].chapters[0]["activities"]] == [
            "Lesson 1",
            "Lesson 2",
        ]
        assert track.await_count == 1
        assert save_session.call_count == 2

        async with rows.session_factory() as db_session:
            course = (
                await db_session.execute(
                    select(Course).where(Course.creation_draft_uuid == idempotency_key)
                )
            ).scalar_one()
            assert course.published is False
            assert course.public is False
            assert await db_session.scalar(
                select(func.count()).select_from(ResourceAuthor).where(
                    ResourceAuthor.resource_uuid == course.course_uuid
                )
            ) == 1
            assert await db_session.scalar(
                select(func.count()).select_from(CourseChapter).where(
                    CourseChapter.course_id == course.id
                )
            ) == 2
            assert await db_session.scalar(
                select(func.count()).select_from(ChapterActivity).where(
                    ChapterActivity.course_id == course.id
                )
            ) == 3
            assert await db_session.scalar(
                select(func.count()).select_from(UsageEvent).where(
                    UsageEvent.org_id == rows.org_id,
                    UsageEvent.feature == "courses",
                    UsageEvent.event_type == "add",
                )
            ) == 1
    finally:
        async with rows.session_factory() as db_session:
            course_uuids = select(Course.course_uuid).where(Course.org_id == rows.org_id)
            await db_session.execute(
                delete(ChapterActivity).where(ChapterActivity.org_id == rows.org_id)
            )
            await db_session.execute(
                delete(CourseChapter).where(CourseChapter.org_id == rows.org_id)
            )
            await db_session.execute(
                delete(ResourceAuthor).where(ResourceAuthor.resource_uuid.in_(course_uuids))
            )
            await db_session.execute(delete(Activity).where(Activity.org_id == rows.org_id))
            await db_session.execute(delete(Chapter).where(Chapter.org_id == rows.org_id))
            await db_session.execute(delete(UsageEvent).where(UsageEvent.org_id == rows.org_id))
            await db_session.execute(delete(Course).where(Course.org_id == rows.org_id))
            await db_session.commit()
