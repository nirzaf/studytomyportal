"""Exercise the stock hosted tools/list handler against the actual local servers."""

import base64
import hashlib
from contextlib import asynccontextmanager
from itertools import count
from types import SimpleNamespace

import httpx
import pytest
from fastapi import FastAPI

from scripts.studytomy_course_import import make_server
from scripts.studytomy_portal_mcp import make_portal_server
from src.core.events.database import get_db_session
from src.db.users import APITokenUser
from src.routers import auth
from src.security.mcp_auth import MCPAuthMiddleware, MCPPrincipal
from src.services.mcp import handlers, oauth, portal_bridge, server, transfer_store

PACKAGES = {"list_course_packages", "plan_course_import", "import_course_package"}
VIDEOS = {"list_lesson_videos", "plan_lesson_video", "upload_lesson_video"}
DOWNLOADS = {"download_api_access_schema", "download_portal_content"}
PORTAL_ADMIN = {
    "list_admin_workflows",
    "list_portal_operations",
    "describe_portal_operation",
    "read_portal_operation",
    "plan_portal_change",
    "apply_portal_change",
    "apply_portal_deletion",
    "plan_lesson_attachment",
} | DOWNLOADS
LOCAL = PACKAGES | VIDEOS | PORTAL_ADMIN | {"get_portal_link", "list_upload_files"}
CHUNKS = {"begin_upload", "upload_chunk", "finish_upload", "discard_upload"}
HOSTED = LOCAL | CHUNKS | {"open_upload_page"}


@pytest.fixture
def isolated(db, monkeypatch):
    # Keep production registration and authorization. Only the backing session
    # and rate limiter are replaced. No Redis or network access is needed.
    @asynccontextmanager
    async def session():
        yield db

    monkeypatch.setattr(handlers, "_async_session_factory", session)
    monkeypatch.setattr(handlers, "_rate_limited", lambda principal: False)
    monkeypatch.delenv("LEARNHOUSE_STUDYTOMY_MCP_DRAFTS_ENABLED", raising=False)


@pytest.fixture
def visible(isolated, org, admin_user, admin_role):
    hosted = server.build_mcp_server()
    listing = hosted.get_request_handler("tools/list")
    assert listing is not None

    async def tools(*, toolsets=None, profile="admin"):
        if profile == "token":
            user = APITokenUser(
                org_id=org.id,
                created_by_user_id=admin_user.id,
                rights=admin_role.rights,
            )
            principal = MCPPrincipal(
                user=user,
                org_id=org.id,
                scopes=frozenset(oauth.SUPPORTED_SCOPES),
                kind="api_token",
            )
        else:
            scopes = {
                "admin": {"mcp:read", "mcp:write", "mcp:admin"},
                "writer": {"mcp:read", "mcp:write"},
                "reader": {"mcp:read"},
            }[profile]
            principal = MCPPrincipal(
                user=admin_user,
                org_id=org.id,
                scopes=frozenset(scopes),
                kind="oauth",
                grant_uuid="mcpgrant_parity",
            )
        request = SimpleNamespace(
            scope={"state": {"mcp_principal": principal}},
            query_params={"toolsets": toolsets} if toolsets else {},
        )
        result = await listing.handler(SimpleNamespace(request=request), None)
        names = {tool.name for tool in result.tools}
        assert len(names) == len(result.tools), "Duplicate hosted MCP tool names"
        return names

    return tools


async def test_mounted_http_upload_and_native_portal_read(
    isolated, db, org, admin_user, monkeypatch, tmp_path
):
    org.slug = "default"
    await db.commit()
    principal = MCPPrincipal(
        user=admin_user,
        org_id=org.id,
        scopes=frozenset(oauth.SUPPORTED_SCOPES),
        kind="oauth",
        grant_uuid="mcpgrant_http",
    )
    monkeypatch.setattr(transfer_store, "ROOT", tmp_path.resolve() / "staging")
    monkeypatch.setattr(handlers.audit, "record", lambda *args, **kwargs: None)
    monkeypatch.setattr(
        portal_bridge,
        "get_learnhouse_config",
        lambda: SimpleNamespace(hosting_config=SimpleNamespace(tenancy="single")),
    )
    app = FastAPI()
    app.include_router(auth.router, prefix="/api/v1/auth")
    app.dependency_overrides[get_db_session] = lambda: db
    manager = server.build_mcp_session_manager(portal_app=app)
    authenticated = MCPAuthMiddleware(server.MCPASGIApp(manager))

    async def resolve(token, request):
        return principal if token == "fixture" else None

    monkeypatch.setattr(authenticated, "_resolve", resolve)
    app.add_route("/mcp", authenticated, methods=["POST"])
    version = "2025-11-25"
    ids = count(1)
    async with (
        manager.run(),
        httpx.AsyncClient(
            transport=httpx.ASGITransport(app=app),
            base_url="http://localhost",
            headers={"Accept": "application/json, text/event-stream"},
        ) as client,
    ):
        assert (await client.post("/mcp", json={})).status_code == 401
        client.headers["Authorization"] = "Bearer fixture"

        async def rpc(method, **params):
            response = await client.post(
                "/mcp?toolsets=uploads",
                json={
                    "jsonrpc": "2.0",
                    "id": next(ids),
                    "method": method,
                    "params": params,
                },
            )
            assert response.status_code == 200, response.text[:300]
            reply = response.json()
            assert "error" not in reply, reply.get("error")
            return reply["result"]

        async def call(tool, **arguments):
            reply = await rpc("tools/call", name=tool, arguments=arguments)
            assert not reply.get("isError"), reply.get("content")
            return reply["structuredContent"]

        init = await rpc(
            "initialize",
            protocolVersion=version,
            capabilities={},
            clientInfo={"name": "offline", "version": "1"},
        )
        assert init["protocolVersion"] == version
        client.headers["MCP-Protocol-Version"] = version
        listed = await rpc("tools/list")
        assert HOSTED <= {tool["name"] for tool in listed["tools"]}
        data = b"Course notes"
        digest = hashlib.sha256(data).hexdigest()
        file = (await call("begin_upload", name="notes.txt", size=len(data)))["file"]
        chunk = await call(
            "upload_chunk",
            file=file,
            offset=0,
            data_base64=base64.b64encode(data).decode(),
        )
        assert chunk["offset"] == len(data)
        entry = await call("finish_upload", file=file, sha256=digest)
        assert entry["sha256"] == digest
        assert (await call("list_upload_files"))["items"] == [entry]
        me = await call("read_portal_operation", request={"operation": "me"})
        assert me["status"] == 200 and me["data"]["user_uuid"] == admin_user.user_uuid


async def test_default_hosted_registry_and_uploads_include_all_stdio_names(
    visible, tmp_path
):
    source = tmp_path.resolve() / "uploads"
    output = tmp_path.resolve() / "downloads"
    source.mkdir()
    output.mkdir()
    portal = make_portal_server(
        source, output=output, allow_write=True, allow_delete=True
    )
    importer = make_server(source, allow_import=True, check_activities=True)
    local = {tool.name for srv in (portal, importer) for tool in await srv.list_tools()}
    assert local == LOCAL and len(local) == 18
    default = await visible()
    uploads = await visible(toolsets="uploads")
    assert HOSTED <= uploads <= default
    assert {"upload_library_file", "attach_library_file"} <= uploads
    assert await visible(toolsets="files") & HOSTED == CHUNKS | {
        "open_upload_page",
        "list_upload_files",
    }
    assert await visible(toolsets="packages") & HOSTED == PACKAGES


@pytest.mark.parametrize("toolsets", [None, "uploads"])
async def test_hosted_tool_visibility_tracks_grant_and_credential(visible, toolsets):
    async def names(profile):
        return HOSTED & await visible(toolsets=toolsets, profile=profile)

    assert await names("admin") == HOSTED
    assert await names("reader") == {
        "list_lesson_videos",
        "plan_lesson_video",
        "get_portal_link",
    }
    assert await names("writer") == HOSTED - PORTAL_ADMIN
    # Tokens may upload in chunks. The picker, native lesson blocks and
    # signed-in download pages belong to an interactive member.
    assert await names("token") == HOSTED - VIDEOS - DOWNLOADS - {
        "open_upload_page",
        "plan_lesson_attachment",
    }
