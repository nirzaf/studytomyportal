"""Assignment draft refinement scope and database lifecycle regression checks."""

from types import SimpleNamespace
from unittest.mock import AsyncMock, Mock

import pytest
from fastapi import HTTPException
from sqlalchemy import select, update

from src.db.ai.generations import AIGeneration
from src.db.courses.activities import Activity, ActivitySubTypeEnum, ActivityTypeEnum
from src.db.courses.courses import Course
from src.routers.ai import assignment_gen as router
from src.services.ai import assignment_gen as service
from src.services.ai.schemas.assignment import (
    AIAssignmentPlan,
    AIShortAnswerContents,
    AITask,
    GenerateAssignmentRequest,
)


@pytest.mark.studytomy_postgres
async def test_assignment_refinement_scope_and_stale_source(
    postgres_session_factory, postgres_test_rows, monkeypatch,
):
    pool = postgres_session_factory.kw["bind"].pool
    org_id = postgres_test_rows.org_id
    actor = SimpleNamespace(id=postgres_test_rows.user_id)
    first_uuid = f"course_first_{postgres_test_rows.token}"
    other_uuid = f"course_other_{postgres_test_rows.token}"
    async with postgres_session_factory() as db, db.begin():
        course = Course(org_id=org_id, course_uuid=first_uuid, name="Synthetic course", public=False, open_to_contributors=False)
        db.add_all([course, Course(org_id=org_id, course_uuid=other_uuid, name="Other course", public=False, open_to_contributors=False)])
        await db.flush()
        activity = Activity(
            org_id=org_id, course_id=course.id, activity_uuid=f"activity_{postgres_test_rows.token}",
            name="Synthetic activity", activity_type=ActivityTypeEnum.TYPE_DYNAMIC,
            activity_sub_type=ActivitySubTypeEnum.SUBTYPE_DYNAMIC_PAGE,
        )
        db.add(activity)
        await db.flush()
        activity_id = activity.id

    for name in ("enforce_org_mfa", "check_resource_access", "reserve_ai_credit"):
        monkeypatch.setattr(router, name, AsyncMock())
    monkeypatch.setattr(router, "is_org_member", AsyncMock(return_value=True))
    monkeypatch.setattr(router, "enforce_ai_rate_limit", Mock())
    monkeypatch.setattr(router, "resolve_model_for_org", AsyncMock(return_value="synthetic-model"))
    refund = Mock()
    monkeypatch.setattr(router, "refund_ai_credit", refund)

    connections = []
    requests = []

    async def context(course_id, org_id, db):
        await db.execute(select(Activity.id).where(Activity.course_id == course_id, Activity.org_id == org_id))
        connections.append(pool.checkedout())
        return "The seed germinated on day three."

    async def generate(**kwargs):
        connections.append(pool.checkedout())
        requests.append(kwargs)
        if len(requests) == 3:
            async with postgres_session_factory() as db, db.begin():
                await db.execute(update(Activity).where(Activity.id == activity_id).values(current_version=2))
        return AIAssignmentPlan(
            title="Germination", description="Review the observations",
            tasks=[AITask(
                title="Observation", description="Record the day", assignment_type="SHORT_ANSWER",
                short_answer=AIShortAnswerContents(prompt="When did it germinate?", correct_answers=["Day three"]),
            )],
        )

    monkeypatch.setattr(service, "_course_context", context)
    monkeypatch.setattr(service, "generate", generate)

    async def draft(course_uuid, prompt, session_uuid=None):
        async with postgres_session_factory() as db:
            return await router.api_generate_assignment(
                GenerateAssignmentRequest(
                    org_id=org_id, course_uuid=course_uuid, prompt=prompt, session_uuid=session_uuid,
                ),
                SimpleNamespace(), actor, db,
            )

    original = await draft(first_uuid, "Create one question")
    with pytest.raises(HTTPException) as wrong_course:
        await draft(other_uuid, "Copy the question", original.session_uuid)
    assert wrong_course.value.status_code == 404
    assert router.reserve_ai_credit.await_count == 1

    refined = await draft(first_uuid, "Make it easier", original.session_uuid)
    assert refined.session_uuid == original.session_uuid
    assert requests[0]["history"] == []
    assert requests[1]["history"][0] == {"role": "user", "content": "Create one question"}
    assert '"correct_answers":["Day three"]' in requests[1]["history"][1]["content"]

    with pytest.raises(HTTPException) as stale:
        await draft(first_uuid, "Try again", original.session_uuid)
    assert stale.value.status_code == 409
    refund.assert_called_once_with(org_id, router.ASSIGNMENT_CREDIT_COST)
    assert connections == [1, 0, 1, 0, 1, 0]
    assert [
        call.kwargs["reuse_request_cache"] for call in router.check_resource_access.await_args_list
    ] == [True, False, True, True, False, True, False]

    await draft(other_uuid, "Generate for another course")
    async with postgres_session_factory() as db:
        history = await router.api_list_assignment_history(
            SimpleNamespace(), org_id, limit=1, current_user=actor, db_session=db, course_uuid=first_uuid,
        )
        assert [item.ai_generation_uuid for item in history] == [refined.ai_generation_uuid]
        older = await router.api_list_assignment_history(
            SimpleNamespace(), org_id, limit=1, offset=1, current_user=actor, db_session=db, course_uuid=first_uuid,
        )
        assert [item.ai_generation_uuid for item in older] == [original.ai_generation_uuid]

    router.check_resource_access.side_effect = HTTPException(status_code=403, detail="Access revoked")
    async with postgres_session_factory() as db:
        saved = (await db.execute(select(AIGeneration.id).where(AIGeneration.org_id == org_id))).all()
        assert len(saved) == 3
        history = await router.api_list_assignment_history(
            SimpleNamespace(), org_id, current_user=actor, db_session=db,
        )
        assert history == []
        with pytest.raises(HTTPException) as denied:
            await router.api_list_assignment_history(
                SimpleNamespace(), org_id, current_user=actor, db_session=db, course_uuid=first_uuid,
            )
        assert denied.value.status_code == 403
