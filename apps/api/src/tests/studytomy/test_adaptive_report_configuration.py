from types import SimpleNamespace
from unittest.mock import AsyncMock, call

import pytest
from fastapi import HTTPException

from src.db.courses.courses import Course
from src.db.studytomy.adaptive import StudyCurriculumRevision
from src.security.studytomy_access import StudytomyCapabilityName
from src.services.studytomy import adaptive_configuration


@pytest.mark.parametrize("scoped,native_allowed", [(True, True), (True, False), (False, True)])
async def test_report_only_configuration_uses_course_scope_without_authoring_data(
    monkeypatch, scoped, native_allowed
):
    async def no_authoring(*args, **kwargs):
        raise HTTPException(404)

    monkeypatch.setattr(adaptive_configuration, "authorize_adaptive_course_editor", no_authoring)
    monkeypatch.setattr(adaptive_configuration, "authorize_studytomy_staff_action", no_authoring)
    monkeypatch.setattr(adaptive_configuration, "adaptive_enabled", AsyncMock(return_value=True), raising=False)
    async def evaluate_scope(db, actor, org, capability, **scope):
        return SimpleNamespace(
            allowed=scoped and capability == StudytomyCapabilityName.PROGRESS_REPORT_REVIEW,
        )

    evaluate = AsyncMock(side_effect=evaluate_scope)
    monkeypatch.setattr(adaptive_configuration, "evaluate_studytomy_staff_access", evaluate, raising=False)
    native = AsyncMock(return_value=SimpleNamespace(allowed=native_allowed))
    monkeypatch.setattr(adaptive_configuration, "check_resource_access", native, raising=False)
    request, actor, org = object(), object(), SimpleNamespace(id=1)
    course = Course(id=1, org_id=1, course_uuid="course_fixture", name="Synthetic course")
    revision = StudyCurriculumRevision(
        id=1, uuid="curriculum_fixture", org_id=1, owner_course_uuid=course.course_uuid,
        subject="Mathematics", level="Test", revision=1, version=1, status="published",
    )
    db = SimpleNamespace(execute=AsyncMock(side_effect=[
        SimpleNamespace(scalar_one_or_none=lambda: course),
        SimpleNamespace(scalars=lambda: SimpleNamespace(all=lambda: [revision])),
    ]))

    if not (scoped and native_allowed):
        with pytest.raises(HTTPException, match="Course not found"):
            await adaptive_configuration.get_adaptive_configuration(request, db, org, actor, course.course_uuid)
        assert db.execute.await_count == 1
        assert native.await_count == int(scoped)
        return

    result = await adaptive_configuration.get_adaptive_configuration(request, db, org, actor, course.course_uuid)
    assert evaluate.await_args_list == [
        call(
            db, actor, org, capability,
            target_scope_kind="course", target_resource_uuid=course.course_uuid,
        )
        for capability in (
            StudytomyCapabilityName.ASSESSMENT_MODERATION,
            StudytomyCapabilityName.PROGRESS_REPORT_REVIEW,
        )
    ]
    native.assert_awaited_once()
    assert result.can_review_reports is True
    assert result.can_view_staff_mastery is False
    assert result.can_view_topic_timeline is False
    assert result.can_author is False and result.can_review is False
    assert [choice.uuid for choice in result.curricula] == [revision.uuid]
    assert result.concepts == result.items == result.diagnostics == result.activities == []
    assert db.execute.await_count == 2
    assert "status IN" in str(db.execute.await_args.args[0])
