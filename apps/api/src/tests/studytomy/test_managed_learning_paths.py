from copy import deepcopy
from datetime import UTC, datetime

import pytest
from fastapi import FastAPI, HTTPException
from httpx import ASGITransport, AsyncClient
from sqlalchemy import select

from src.core.events.database import get_db_session
from src.db.courses.courses import Course
from src.db.paths import Path
from src.db.studytomy.governance import (
    StudyOwnerFunction, StudyPolicyApproval, StudyPolicyApprovalRequest,
    StudyPolicyKey, StudyPolicyProposal, StudyPolicyStatus, StudyPolicyVersion,
)
from src.router import v1_router
from src.services.auth.session import mint_session_tokens
from src.services.studytomy.business_events import append_business_event
from src.services.studytomy.policies import approve_policy_version, propose_policy_version
from src.tests.studytomy.test_studytomy_access import _seed_active_owner, _synthetic_policy_body
from src.tests.studytomy.test_managed_virtual_lab_submission_and_consistency import _seed_pilot_environment


async def test_managed_path_uses_exact_approval_grant_and_release_completion(db, org, admin_user, regular_user):
    seed = await _seed_pilot_environment(db, org, admin_user, regular_user, standalone_assessment=True)
    course, release, grant = seed["course"], seed["release"], seed["grant"]
    path = Path(
        org_id=org.id, path_uuid="path_synthetic", name="Synthetic physics path",
        public=False, published=False, sequential=True, electives_required=1,
    )
    db.add(path)
    progression = seed["policies"][StudyPolicyKey.D_09]

    app = FastAPI()
    app.include_router(v1_router)
    app.dependency_overrides[get_db_session] = lambda: db
    url = f"/api/v1/studytomy/orgs/{org.org_uuid}/learning/paths"
    learner = {"Authorization": f"Bearer {mint_session_tokens(regular_user.email, amr='password', org_id=org.id).access_token}"}
    staff = {"Authorization": f"Bearer {mint_session_tokens(admin_user.email, amr='password', org_id=org.id).access_token}"}
    await db.commit()

    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://paths") as client:
        empty = await client.get(url, headers=learner)
        assert empty.status_code == 200 and empty.json() == []
        assert (await client.get(url, headers=staff)).status_code == 404
        approval = deepcopy(progression.body)
        approval["decision_items"]["release_schedule"]["value"]["managed_learning_paths"] = [{
            "path_uuid": path.path_uuid, "title": path.name, "sequential": True, "electives_required": 1,
            "courses": [
                {"course_uuid": course.course_uuid, "required": True},
                {"course_uuid": "private_elective_identity", "required": False},
            ],
        }]
        progression.body = approval
        await db.commit()
        available = await client.get(url, headers=learner)
        assert available.status_code == 200, available.text
        assert available.headers["Cache-Control"] == "private, no-store"
        (result,) = available.json()
        assert result["title"] == path.name
        assert result["courses"][0]["release"]["release_uuid"] == release.uuid
        assert result["courses"][1] == {"release": None, "locked": True, "completed": False, "required": False}
        assert "private_elective_identity" not in available.text
        assert grant.starts_at is None

        await append_business_event(
            db, org_id=org.id, actor_user_id=regular_user.id,
            action="studytomy.course.completion_recorded", reason_code="RELEASE_REQUIREMENTS_COMPLETED",
            resource_kind="course_release", resource_uuid=release.uuid, policy_refs=[progression.id],
            after_state={"source_snapshot_digest": release.snapshot_sha256},
        )
        await db.commit()
        finished_course = (await client.get(url, headers=learner)).json()[0]
        assert finished_course["required_done"] == 1
        assert finished_course["courses"][1]["locked"] is False
        assert finished_course["completed"] is False

        path.name = "Unreviewed path edit"
        await db.commit()
        assert (await client.get(url, headers=learner)).json() == []
        path.name = result["title"]
        grant.revoked_at = datetime.now(UTC)
        await db.commit()
        assert (await client.get(url, headers=learner)).json() == []



@pytest.mark.parametrize(("fault", "expected_code"), [
    ("duplicate", "MANAGED_PATH_CONFIGURATION_INVALID"),
    ("title", "MANAGED_PATH_DRAFT_MISMATCH"),
    ("course", "MANAGED_PATH_COURSE_UNAVAILABLE"),
    (None, None),
])
async def test_managed_path_policy_validates_private_drafts_before_approval(
    db, org, admin_user, regular_user, fault, expected_code,
):
    await _seed_active_owner(db, org, regular_user.id, admin_user.id, StudyOwnerFunction.EDUCATION)
    path = Path(
        org_id=org.id, path_uuid="path_review_fixture", name="Synthetic mathematics path",
        public=False, published=False, sequential=True, electives_required=0,
    )
    course = Course(
        org_id=org.id, course_uuid="course_review_fixture", name="Synthetic mathematics",
        public=False, published=False, open_to_contributors=False, studytomy_managed=fault != "course",
    )
    db.add_all([path, course])
    await db.commit()
    slot = {"course_uuid": course.course_uuid, "required": True}
    config = {
        "path_uuid": path.path_uuid, "title": "Other title" if fault == "title" else path.name,
        "sequential": True, "electives_required": 0, "courses": [slot, slot] if fault == "duplicate" else [slot],
    }
    key = StudyPolicyKey.D_09
    draft = await propose_policy_version(db, org, admin_user.id, StudyPolicyProposal(
        policy_key=key,
        body=_synthetic_policy_body(key, {"release_schedule": {"managed_learning_paths": [config]}}),
        evidence_reference="Synthetic path review", effective_from=datetime.now(UTC),
    ))
    request = StudyPolicyApprovalRequest(
        responsibility=StudyOwnerFunction.EDUCATION,
        evidence_reference="Synthetic path approval", rationale="Review the exact staged path.",
    )
    if expected_code:
        with pytest.raises(HTTPException) as blocked:
            await approve_policy_version(db, org, regular_user.id, draft.policy_uuid, request)
        assert blocked.value.status_code == 422 and blocked.value.detail["code"] == expected_code
    else:
        await approve_policy_version(db, org, regular_user.id, draft.policy_uuid, request)
    policy = (await db.execute(select(StudyPolicyVersion).where(
        StudyPolicyVersion.policy_uuid == draft.policy_uuid,
    ))).scalar_one()
    approvals = (await db.execute(select(StudyPolicyApproval).where(
        StudyPolicyApproval.policy_version_id == policy.id,
    ))).scalars().all()
    assert len(approvals) == (0 if expected_code else 1)
    assert policy.status == (StudyPolicyStatus.DRAFT.value if expected_code else StudyPolicyStatus.APPROVED.value)
