"""Learner pricing is additional to the existing course and org boundaries."""

from datetime import UTC, datetime
import os
from unittest.mock import patch

import pytest
from fastapi import FastAPI, HTTPException
from httpx import ASGITransport, AsyncClient

from src.core.events.database import get_db_session
from src.db.organization_config import OrganizationConfig
from src.db.usergroup_user import UserGroupUser
from src.db.usergroups import UserGroup
from src.db.users import AnonymousUser
from src.routers.orgs.orgs import router
from src.security.auth import get_current_user
from src.security.features_utils import usage
from src.security.features_utils.dependencies import require_playgrounds_feature
from src.security.features_utils.learner_credits import credit_key
from src.services.courses.activities.access import verify_activity_reader_access_by_uuid
from src.services.courses.activities.activities import get_activity
from src.services.courses.courses import get_course_meta, get_courses_orgslug, search_courses
from src.services.orgs.course_access import learner_plan, my_plan
from src.services.security.rate_limiting import ai_acting_user
from src.services.studytomy.access_policy import read_managed_virtual_lab
from src.services.trail.trail import add_course_to_trail

pytestmark = pytest.mark.asyncio
SETTINGS = dict(enabled=True, pricing_url="https://example.org/plans", pro_group="usergroup_pro", plus_group="usergroup_plus")


@pytest.fixture
async def plans(db, org, course):
    course.public = False
    row = OrganizationConfig(org_id=org.id, config={"config_version": "2.0", "course_access": SETTINGS})
    db.add(row)
    for n, key in enumerate(["pro_group", "plus_group"], 1):
        db.add(UserGroup(id=n, org_id=org.id, name=key, description="", usergroup_uuid=SETTINGS[key]))
    await db.commit()
    return row


async def join(db, org, user, group):
    membership = UserGroupUser(usergroup_id=group, user_id=user.id, org_id=org.id)
    db.add(membership)
    await db.commit()
    return membership


async def test_free_catalog_without_learning(db, org, regular_user, course, activity, plans, mock_request):
    r, u = mock_request, regular_user
    for page in (await get_courses_orgslug(r, u, org.slug, db), await search_courses(r, u, org.slug, "Test", db)):
        assert [(c.name, c.upgrade_required) for c in page] == [(course.name, True)]
    for slim in (False, True):
        meta = await get_course_meta(r, course.course_uuid, True, u, db, slim=slim)
        assert meta.upgrade_required and meta.chapters == []
    for fn, args in (
        (get_activity, (r, activity.activity_uuid, u, db)),
        (add_course_to_trail, (r, u, course.course_uuid, db)),
        (verify_activity_reader_access_by_uuid, (r, activity.activity_uuid, u, db)),
        (get_course_meta, (r, course.course_uuid, False, AnonymousUser(), db)),
    ):
        with pytest.raises(HTTPException) as exc:
            await fn(*args)
        assert exc.value.status_code == 403
    course.published = False
    await db.commit()
    with pytest.raises(HTTPException):
        await get_course_meta(None, course.course_uuid, False, u, db)


async def test_paid_staff_revoke_and_disable(db, org, regular_user, admin_user, course, activity, plans, mock_request):
    member = await join(db, org, regular_user, 1)
    assert await learner_plan(db, org.id, regular_user.id) == "pro"
    for user in (regular_user, admin_user):
        meta = await get_course_meta(mock_request, course.course_uuid, False, user, db)
        assert not meta.upgrade_required and meta.chapters[0].activities[0].content == activity.content
        assert (await get_activity(mock_request, activity.activity_uuid, user, db)).content == activity.content
    with pytest.raises(HTTPException) as exc:
        await read_managed_virtual_lab(db, org, regular_user, "course", "release", "activity")
    assert exc.value.status_code == 404
    plus = await join(db, org, regular_user, 2)
    assert (await my_plan(db, org.id, regular_user.id)).monthly_credits == 3000
    await db.delete(plus)
    await db.delete(member)
    await db.commit()
    assert (await get_course_meta(None, course.course_uuid, False, regular_user, db)).upgrade_required
    plans.config = {"course_access": {"enabled": False}}
    await db.commit()
    assert not (await get_course_meta(None, course.course_uuid, False, regular_user, db)).upgrade_required


async def test_admin_settings(db, org, other_org, regular_user, admin_user, plans):
    app = FastAPI()
    app.include_router(router)
    app.dependency_overrides[get_db_session] = lambda: db
    actor = regular_user
    app.dependency_overrides[get_current_user] = lambda: actor
    path = f"/{org.id}/config/course-access"
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        assert (await client.put(path, json=SETTINGS)).status_code == 403
        assert (await client.get(f"/{org.id}/learner-plan")).json()["plan"] == "free"
        assert (await client.get(f"/{other_org.id}/learner-plan")).status_code == 403
        actor = admin_user
        for bad in ("javascript:alert(1)", "http://test.org", "//test.org", "https://user:pass@test.org"):
            assert (await client.put(path, json={**SETTINGS, "pricing_url": bad})).status_code == 422
        assert (await client.put(path, json={**SETTINGS, "plus_group": SETTINGS["pro_group"]})).status_code == 422
        db.add(UserGroup(org_id=other_org.id, name="Other", description="", usergroup_uuid="usergroup_other"))
        await db.commit()
        assert (await client.put(path, json={**SETTINGS, "plus_group": "usergroup_other"})).status_code == 400
        body = {**SETTINGS, "pricing_url": "https://example.org/upgrade"}
        assert (await client.put(path, json=body)).json() == body
        await db.refresh(plans)
        assert plans.config == {"config_version": "2.0", "course_access": body}


async def test_playground_and_ai_denials(db, org, regular_user, plans, mock_request):
    mock_request.scope["path_params"] = {"org_id": org.id}
    with pytest.raises(HTTPException) as exc:
        await require_playgrounds_feature(mock_request, db, regular_user)
    assert exc.value.status_code == 403
    token = ai_acting_user.set((regular_user.id, org.id))
    try:
        with patch.object(usage, "_get_redis_client") as redis:
            with pytest.raises(HTTPException, match="Upgrade"):
                await usage.reserve_ai_credit(org.id, db)
            redis.assert_not_called()
    finally:
        ai_acting_user.reset(token)
    await join(db, org, regular_user, 1)
    with patch("src.security.features_utils.dependencies.require_org_playgrounds_feature", return_value=True):
        assert await require_playgrounds_feature(mock_request, db, regular_user)


async def test_month_boundary():
    assert credit_key(1, 2, datetime(2026, 12, 31, 18, 29, tzinfo=UTC)).endswith("202612")
    assert credit_key(1, 2, datetime(2026, 12, 31, 18, 30, tzinfo=UTC)).endswith("202701")


@pytest.mark.skipif(not os.getenv("STUDYTOMY_TEST_REDIS_SOCKET"), reason="Requires disposable Redis")
async def test_monthly_quota(db, org, regular_user, plans):
    from redis import Redis
    from concurrent.futures import ThreadPoolExecutor
    from src.security.features_utils.learner_credits import _RESERVE

    r = Redis(unix_socket_path=os.environ["STUDYTOMY_TEST_REDIS_SOCKET"])
    token = ai_acting_user.set((regular_user.id, org.id))
    try:
        await join(db, org, regular_user, 1)
        with patch.object(usage, "_get_redis_client", return_value=r):
            await usage.reserve_ai_credit(org.id, db, 1000)
            with pytest.raises(HTTPException, match="Monthly"):
                await usage.reserve_ai_credit(org.id, db)
            await join(db, org, regular_user, 2)
            await usage.reserve_ai_credit(org.id, db, 2000)
            usage.refund_ai_credit(org.id, 1, idempotency_key="retry")
            usage.refund_ai_credit(org.id, 1, idempotency_key="retry")
            assert (await my_plan(db, org.id, regular_user.id)).credits_used == 2999
            key = credit_key(org.id, regular_user.id)
            with ThreadPoolExecutor(8) as pool:
                results = list(pool.map(lambda _: r.eval(_RESERVE, 1, key, 1, 3000), range(8)))
            assert results.count(3000) == 1 and results.count(-1) == 7
            assert r.ttl(key) > 0
            assert not r.exists(credit_key(org.id, 99))
    finally:
        ai_acting_user.reset(token)
        r.close()
