from copy import deepcopy
from datetime import UTC, datetime

from fastapi import FastAPI
from httpx import ASGITransport, AsyncClient

from src.core.events.database import get_db_session
from src.db.paths import Path
from src.db.studytomy.governance import StudyPolicyKey
from src.router import v1_router
from src.services.auth.session import mint_session_tokens
from src.services.studytomy.business_events import append_business_event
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
