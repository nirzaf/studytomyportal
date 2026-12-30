"""Exercise the local MCP access gate with real SQLite membership and policies."""

from types import SimpleNamespace

import pytest
from fastapi import FastAPI
from httpx import ASGITransport, AsyncClient

from src.core.events.database import get_db_session
from src.db.organization_config import OrganizationConfig
from src.db.studytomy.family import StudyLearnerProfile
from src.db.users import AnonymousUser, APITokenUser
from src.routers import mcp_oauth
from src.security.auth import get_current_user
from src.services.mcp import access


@pytest.fixture
def mcp_config(monkeypatch):
    config = SimpleNamespace(enabled=True)
    monkeypatch.setattr(
        access, "get_learnhouse_config", lambda: SimpleNamespace(mcp_config=config)
    )
    return config


@pytest.fixture
async def check_access(db, mcp_config):
    app = FastAPI()
    app.include_router(mcp_oauth.router, prefix="/api/v1/mcp")
    app.dependency_overrides[get_db_session] = lambda: db
    async with AsyncClient(
        transport=ASGITransport(app=app), base_url="http://api.test"
    ) as client:

        async def check(user, org_id):
            app.dependency_overrides[get_current_user] = lambda: user
            return await client.get(f"/api/v1/mcp/orgs/{org_id}/access")

        yield check


@pytest.fixture(params=["member", "token"])
def principal(request, org, regular_user):
    if request.param == "member":
        return regular_user
    return APITokenUser(org_id=org.id, created_by_user_id=regular_user.id)


async def test_access_returns_only_organization_and_credential_type(
    check_access, org, principal
):
    response = await check_access(principal, org.id)
    assert response.status_code == 200
    assert response.headers["cache-control"] == "no-store"
    assert response.json() == {
        "org_id": org.id,
        "org_uuid": org.org_uuid,
        "is_api_token": isinstance(principal, APITokenUser),
    }


async def test_access_requires_current_membership(
    check_access, regular_user, other_org
):
    token = APITokenUser(org_id=other_org.id, created_by_user_id=regular_user.id)
    for principal in (regular_user, token):
        response = await check_access(principal, other_org.id)
        assert response.status_code == 403


async def test_access_requires_matching_token_scope_and_delegation(
    check_access, regular_user, org, other_org
):
    # The creator is a member of the target org, but the token belongs elsewhere.
    foreign = APITokenUser(org_id=other_org.id, created_by_user_id=regular_user.id)
    assert (await check_access(foreign, org.id)).status_code == 403
    # A token's own id must never be mistaken for the id of a member.
    unowned = APITokenUser(id=regular_user.id, org_id=org.id)
    assert (await check_access(unowned, org.id)).status_code == 403


async def test_access_rejects_anonymous(check_access, org):
    assert (await check_access(AnonymousUser(), org.id)).status_code == 401


async def test_access_honors_server_switch(check_access, mcp_config, principal, org):
    mcp_config.enabled = False
    assert (await check_access(principal, org.id)).status_code == 403


@pytest.mark.parametrize(
    "toggles, error_code",
    [
        ({"mcp": {"disabled": True}}, None),
        ({"security": {"require_2fa": True}}, "MFA_REQUIRED_BY_ORG"),
    ],
)
async def test_access_honors_org_policy(
    check_access, db, org, principal, toggles, error_code
):
    db.add(
        OrganizationConfig(
            org_id=org.id,
            config={"config_version": "2.0", "admin_toggles": toggles},
            creation_date="",
            update_date="",
        )
    )
    await db.commit()
    response = await check_access(principal, org.id)
    assert response.status_code == 403
    if error_code:
        assert response.json()["detail"]["code"] == error_code


async def test_access_rejects_managed_learner(
    check_access, db, org, admin_user, regular_user, principal
):
    db.add(
        StudyLearnerProfile(
            org_id=org.id,
            user_id=regular_user.id,
            created_by_user_id=admin_user.id,
        )
    )
    await db.commit()
    response = await check_access(principal, org.id)
    assert response.status_code == 409
    assert response.json()["detail"]["code"] == "POLICY_NOT_APPROVED"
