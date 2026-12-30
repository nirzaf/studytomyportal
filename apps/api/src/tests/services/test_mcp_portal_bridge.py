"""Hosted dashboard bridge through MCP handlers, a native ASGI router and SQLite."""

import base64
import hashlib
import json
from contextlib import asynccontextmanager
from dataclasses import replace
from types import SimpleNamespace

import pytest
from fastapi import Depends, FastAPI, HTTPException, Request, Response

from src.core.events.database import get_db_session
from src.db.organization_config import OrganizationConfig
from src.routers.courses.courses import router as courses
from src.security.auth import get_current_user
from src.services.ai.tools import ToolRegistry
from src.services.courses import courses as service
from src.services.mcp import approvals, handlers, oauth, portal_bridge as bridge, server
from src.services.mcp import transfer_pages as pages, transfer_store as store
from src.tests.services.test_mcp_approvals import FakeRedis, call, ctx_for, member


class PlanRedis(FakeRedis):
    def eval(self, script, count, key, raw):
        if self.get(key) != raw:
            return 0
        self.data.pop(key)
        return 1


@pytest.fixture
async def portal(db, org, admin_user, course, monkeypatch, tmp_path):
    org.slug = "default"
    db.add(
        OrganizationConfig(
            org_id=org.id,
            config={"config_version": "2.0"},
            creation_date="",
            update_date="",
        )
    )
    await db.commit()
    redis = PlanRedis()
    for module in (bridge, approvals, pages):
        monkeypatch.setattr(module, "get_redis_client", lambda: redis)
    monkeypatch.setattr(store, "ROOT", tmp_path.resolve() / "staging")
    monkeypatch.setattr(oauth, "frontend_base", lambda: "https://portal.test")
    monkeypatch.setattr(
        bridge,
        "get_learnhouse_config",
        lambda: SimpleNamespace(hosting_config=SimpleNamespace(tenancy="single")),
    )
    monkeypatch.delenv("LEARNHOUSE_STUDYTOMY_MCP_ADMIN_ACTIONS", raising=False)
    monkeypatch.setattr(server, "mcp_allowed", lambda config: True)
    monkeypatch.setattr(handlers, "_rate_limited", lambda principal: False)

    @asynccontextmanager
    async def session():
        db.expunge_all()
        for key in ("_user_org_cache", "_auth_policy_cache"):
            if hasattr(db, key):
                delattr(db, key)
        yield db

    monkeypatch.setattr(handlers, "_async_session_factory", session)
    who = member(admin_user, org, oauth.SUPPORTED_SCOPES)
    registry = ToolRegistry()
    registry.register_all(bridge.SPECS + store.SPECS + pages.SPECS)
    app = FastAPI()
    app.dependency_overrides[get_db_session] = lambda: db
    seen = []

    @app.get("/api/v1/courses/hidden")
    async def hidden():
        seen.append("wrong route")
        return {}

    @app.get("/api/v1/auth/me")
    async def me(request: Request, user=Depends(get_current_user)):
        assert not request.headers.get("authorization")
        assert not request.cookies
        assert user is request.state.user
        return {"id": user.id, "token": "private"}

    @app.get("/api/v1/orgs/{org_id}/api-tokens/openapi.json")
    async def schema(org_id: int, user=Depends(get_current_user)):
        assert org_id == who.org_id and user.id == who.user.id
        return {"openapi": "3.1.0"}

    @app.post("/api/v1/media/{media_uuid}/share-link")
    async def share(media_uuid: str, user=Depends(get_current_user)):
        assert user.id == who.user.id
        seen.append(media_uuid)
        return {"token": "private_fixture_value"}

    @app.get("/content/{file_path:path}")
    async def content(file_path: str, user=Depends(get_current_user)):
        assert user.id == who.user.id
        if not file_path.endswith("/example.png"):
            raise HTTPException(403, "Internal details")
        return Response(b"sample", media_type="image/png")

    app.include_router(courses, prefix="/api/v1/courses")

    async def upload(file, org_uuid, course_uuid):
        seen.append((file.filename, await file.read(), org_uuid, course_uuid))
        return "stored.png"

    monkeypatch.setattr(service, "upload_thumbnail", upload)
    h = handlers.Handlers(registry, portal_app=app)

    async def invoke(name, data=None, principal=who):
        reply = await h.call_tool(ctx_for(principal), call(name, data))
        return reply.structured_content

    return SimpleNamespace(
        call=invoke,
        principal=who,
        seen=seen,
        redis=redis,
        db=db,
        owner=store.Owner(org.id, who.user.id, "mcp:" + who.grant_uuid),
    )


async def test_catalog_and_authorized_native_read(portal):
    invoke = portal.call
    result = await invoke(
        "list_portal_operations", {"query": "create_course_thumbnail"}
    )
    assert result["items"][0]["enabled_in_client"]
    desc = await invoke(
        "describe_portal_operation", {"operation": "create_course_thumbnail"}
    )
    assert desc["enabled_in_client"] and desc["requires_plan"]
    assert (await invoke("list_admin_workflows"))["total"] > 0
    assert "course_thumbnail" in (await invoke("get_portal_link"))["file_kinds"]
    result = await invoke("read_portal_operation", {"request": {"operation": "me"}})
    assert result == {"status": 200, "data": {"id": portal.principal.user.id}}
    hidden = await invoke(
        "read_portal_operation",
        {"request": {"operation": "get_course", "path": {"course_uuid": "hidden"}}},
    )
    assert "error" in hidden and not portal.seen


async def test_staged_thumbnail_native_multipart_approval_and_replay(portal):
    invoke = portal.call
    data = b"\x89PNG\r\n\x1a\nfixture"
    file = (await invoke("begin_upload", {"name": "thumbnail.png", "size": len(data)}))[
        "file"
    ]
    await invoke(
        "upload_chunk",
        {"file": file, "offset": 0, "data_base64": base64.b64encode(data).decode()},
    )
    entry = await invoke("finish_upload", {"file": file})
    assert entry["sha256"] == hashlib.sha256(data).hexdigest()
    request = dict(
        operation="create_course_thumbnail",
        path={"course_uuid": "course_test"},
        files={"thumbnail": {"file": file, "sha256": entry["sha256"]}},
    )
    other = replace(portal.principal, grant_uuid="different")
    assert "error" in await invoke("plan_portal_change", {"request": request}, other)
    plan = await invoke("plan_portal_change", {"request": request})
    assert plan["tool"] == "apply_portal_change", plan
    args = {"plan_id": plan["plan_id"]}
    assert "error" in await invoke("apply_portal_deletion", args)
    assert "error" in await invoke(plan["tool"], args, other)
    approval = (await invoke(plan["tool"], args))["error"]
    assert approval["code"] == "approval_required"
    for item in ("create_course_thumbnail", "course_test", entry["sha256"]):
        assert item in approval["summary"]
    assert not portal.seen
    approvals.decide(approval["approval_id"], portal.principal.user.id, True)
    result = await invoke(
        plan["tool"], {**args, "approval_id": approval["approval_id"]}
    )
    assert result.get("status") == 200, result
    assert portal.seen == [("thumbnail.png", data, "org_test", "course_test")]
    assert result["data"]["thumbnail_image"] == "stored.png"
    assert (await invoke(plan["tool"], args))["error"]["code"] == "invalid_plan"


async def test_opt_in_is_exact_and_private_values_stay_out_of_mcp(portal, monkeypatch):
    invoke = portal.call
    operation = "create_media_share_link"
    request = {"operation": operation, "path": {"media_uuid": "media_test"}}
    flag = "LEARNHOUSE_STUDYTOMY_MCP_ADMIN_ACTIONS"
    monkeypatch.setenv(flag, "*")
    assert "error" in await invoke("plan_portal_change", {"request": request})
    monkeypatch.setenv(flag, operation)
    plan = await invoke("plan_portal_change", {"request": request})
    args = {"plan_id": plan["plan_id"]}
    monkeypatch.delenv(flag)
    assert "error" in await invoke(plan["tool"], args)
    assert not portal.seen
    monkeypatch.setenv(flag, operation)
    approval = (await invoke(plan["tool"], args))["error"]
    approvals.decide(approval["approval_id"], portal.principal.user.id, True)
    result = await invoke(
        plan["tool"], {**args, "approval_id": approval["approval_id"]}
    )
    assert "private_receipt" in result, result
    assert portal.seen == ["media_test"]
    assert "private_fixture_value" not in json.dumps(result)
    ticket = result["private_receipt"]["url"].rsplit("/", 1)[1]
    with store.open_download(portal.owner, pages._ticket(ticket)["file"]) as (
        _,
        stream,
    ):
        assert json.load(stream)["token"] == "private_fixture_value"
    assert not store.list_files(portal.owner)["items"]


async def test_expiry_slots_and_deletion_channel(portal):
    request = {"operation": "delete_course", "path": {"course_uuid": "course_test"}}
    assert "error" in await portal.call("read_portal_operation", {"request": request})
    plan = await portal.call("plan_portal_change", {"request": request})
    assert plan["tool"] == "apply_portal_deletion"
    args = {"plan_id": plan["plan_id"]}
    assert "error" in await portal.call("apply_portal_change", args)
    key = bridge._key(portal.owner, plan["plan_id"])
    portal.redis.data[key] = ("expired", 0)
    new = await portal.call("plan_portal_change", {"request": request})
    assert bridge._key(portal.owner, new["plan_id"]) == key
    assert "error" in await portal.call(plan["tool"], args)
    assert (
        "approval_required"
        == (await portal.call(new["tool"], {"plan_id": new["plan_id"]}))["error"][
            "code"
        ]
    )


@pytest.mark.parametrize(
    "request_data",
    [
        {"operation": "update_course", "path": {"course_uuid": "../me"}},
        {
            "operation": "update_course",
            "path": {"course_uuid": "abc"},
            "body": {"org_id": 2},
        },
        {
            "operation": "update_course",
            "path": {"course_uuid": "abc"},
            "body": {"secret": "hidden"},
        },
        {"operation": "me"},
        {"operation": "admin_enroll_user"},
        {"operation": "create_api_token"},
        {
            "operation": "update_activity",
            "path": {"activity_uuid": "activity_test"},
            "body": {"content": {}},
        },
    ],
)
async def test_reject_unreviewed_or_out_of_scope_requests(portal, request_data):
    assert "error" in await portal.call("plan_portal_change", {"request": request_data})
    assert not portal.redis.data and not portal.seen


async def test_private_downloads_and_native_denial(portal):
    invoke = portal.call
    params = {
        "kind": "course_thumbnail",
        "ids": {"course": "course_test"},
        "filename": "example.png",
    }
    for result, content in (
        (await invoke("download_api_access_schema"), b'{"openapi":"3.1.0"}'),
        (await invoke("download_portal_content", params), b"sample"),
    ):
        assert "download" in result, result
        assert result["download"]["sha256"] == hashlib.sha256(content).hexdigest(), (
            result
        )
        assert result["download"]["url"].startswith(
            "https://portal.test/api/v1/mcp/transfers/"
        )
        assert "data" not in result
    denial = await invoke(
        "download_portal_content", {**params, "filename": "other.png"}
    )
    assert "403" in denial["error"]["message"] and "Internal details" not in str(denial)
