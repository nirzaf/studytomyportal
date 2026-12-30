"""Local Portal MCP client tests. Never contact a real service."""

import hashlib
import json
import sys
from email.parser import BytesParser
from email.policy import default
from pathlib import Path
from unittest.mock import AsyncMock

import httpx
import pytest
from mcp.client import Client
from mcp.client.stdio import StdioServerParameters

from scripts import studytomy_course_import as importer
from scripts import studytomy_portal_mcp as bridge

PNG = b"\x89PNG\r\n\x1a\n" + bytes(64)
IMAGE = {"file": "cover.png", "sha256": hashlib.sha256(PNG).hexdigest()}
COURSE = {"course_uuid": "course_one"}
CREATE = dict(
    operation="create_course",
    query={"org_id": 1},
    body={
        "name": "Fractions",
        "description": "A lesson",
        "about": "About",
        "public": False,
    },
)
EDIT = dict(operation="update_course", path=COURSE, body={"description": "Updated"})


class Stub:
    def __init__(self):
        self.calls = []
        self.denied = False
        self.redirect = False
        self.org = 1
        self.policy_status = 200

    def __call__(self, req):
        assert req.url.host == "lms.studytomy.com" and req.url.scheme == "https"
        assert req.url.path.startswith(("/api/v1/", "/content/"))
        if req.url.path == "/api/v1/orgs/slug/default":
            assert "authorization" not in req.headers
            return httpx.Response(
                200,
                json=dict(
                    id=1, slug="default", name="Studytomy Portal", org_uuid="org_test"
                ),
            )
        assert req.headers["authorization"] in ("Bearer test", "Bearer x.y.z")
        if req.url.path == "/api/v1/mcp/orgs/1/access":
            return httpx.Response(
                self.policy_status,
                json=dict(
                    is_api_token=req.headers["authorization"] == "Bearer test",
                    org_id=self.org,
                    org_uuid="org_test",
                ),
            )
        self.calls.append(req)
        if req.url.path.startswith("/content/"):
            return httpx.Response(
                200, content=PNG, headers={"Content-Type": "image/png"}
            )
        if req.url.path.endswith("/api-tokens/openapi.json"):
            return httpx.Response(200, json={"paths": {}})
        if req.url.path == "/api/v1/orgs/1/api-tokens" and req.method == "POST":
            return httpx.Response(
                200,
                json={
                    "token": "private",
                    "name": "Sample",
                    "token_uuid": "token_sample",
                },
            )
        if self.denied:
            return httpx.Response(403, text="private error")
        if self.redirect:
            return httpx.Response(
                307, headers={"Location": "https://elsewhere.invalid"}
            )
        return httpx.Response(200, json=dict(ok=True, **COURSE, accessToken="private"))


@pytest.fixture
def setup(tmp_path, monkeypatch):
    monkeypatch.setattr(importer, "PORTAL_ORG_UUID", "org_test")
    root = tmp_path.resolve()
    (root / "cover.png").write_bytes(PNG)
    monkeypatch.setenv("STUDYTOMY_MEMBER_ACCESS_TOKEN", "x.y.z")
    monkeypatch.setattr(importer, "read_token", lambda: "test")
    stub = Stub()

    def connect(**options):
        return Client(
            bridge.make_portal_server(
                root, transport=httpx.MockTransport(stub), **options
            )
        )

    return root, stub, connect


async def call(client, name, args, error=False):
    reply = await client.call_tool(name, args)
    assert bool(reply.is_error) == error, str(reply.content)[:200]
    if error:
        assert "private" not in str(reply.content)
        return reply.content[0].text
    return json.loads(reply.content[0].text)


async def apply(client, request):
    plan = await call(client, "plan_portal_change", {"request": request})
    result = await call(client, plan["tool"], {"plan_id": plan["plan_id"]})
    assert result["data"] == dict(ok=True, **COURSE)
    return plan


def parts(req):
    data = BytesParser(policy=default).parsebytes(
        ("Content-Type: " + req.headers["content-type"] + "\r\n\r\n").encode()
        + req.content
    )
    return {
        p.get_param("name", header="content-disposition"): p.get_payload(decode=True)
        for p in data.iter_parts()
    }


async def test_real_stdio_portal_discovery_and_write_gate(setup):
    root, _, _ = setup
    args = [str(Path(importer.__file__).resolve()), "serve-portal", str(root)]
    async with Client(
        StdioServerParameters(command=sys.executable, args=args)
    ) as client:
        tools = (await client.list_tools()).tools
        assert all(t.annotations.read_only_hint for t in tools)
        tasks = await call(client, "list_admin_workflows", {"query": "thumbnail"})
        assert any("create_course_thumbnail" in row["steps"] for row in tasks["items"])
        assert not {
            "apply_portal_change",
            "apply_portal_deletion",
            "upload_lesson_video",
        } & {t.name for t in tools}
        found = await call(
            client, "list_portal_operations", dict(query="create_course", limit=1)
        )
        assert found["items"][0]["name"] == "create_course"
        schema = await call(
            client, "describe_portal_operation", dict(operation="create_media")
        )
        assert schema["body_format"] == "multipart/form-data"
        assert "file" in schema["body_schema"]["properties"]
        listing = await call(client, "list_upload_files", {})
        assert listing["items"][0]["sha256"] == IMAGE["sha256"]
        assert (await call(client, "plan_portal_change", {"request": CREATE}))[
            "enabled"
        ] is False


async def test_course_creation_edit_read_and_one_use_plans(setup):
    _, stub, connect = setup
    async with connect(allow_write=True) as client:
        creation = await apply(client, dict(CREATE, files={"thumbnail": IMAGE}))
        await call(
            client, "apply_portal_change", dict(plan_id=creation["plan_id"]), True
        )
        await apply(client, EDIT)
        await call(
            client,
            "read_portal_operation",
            dict(request=dict(operation="get_course", path=COURSE)),
        )
    assert [q.method for q in stub.calls] == ["POST", "PUT", "GET"]
    post, put, get = stub.calls
    assert post.url.path == "/api/v1/courses/" and post.url.params["org_id"] == "1"
    form = parts(post)
    assert (
        form["thumbnail"] == PNG
        and form["name"] == b"Fractions"
        and form["public"] == b"false"
    )
    assert put.url.path == get.url.path == "/api/v1/courses/course_one"
    assert json.loads(put.content) == EDIT["body"]


async def test_mcp_to_fastapi_admin_course_round_trip(
    setup, db, admin_user, monkeypatch
):
    """Use the real forms, validators, authorisation, services and SQLite records."""
    from fastapi import FastAPI
    from fastapi.testclient import TestClient
    from sqlmodel import select
    from src.core.events.database import get_db_session
    from src.db.courses.courses import Course
    from src.routers import mcp_oauth
    from src.routers.courses.courses import router
    from src.security.auth import get_current_user
    from src.security.features_utils.dependencies import require_courses_feature
    from src.services.courses import courses

    source, stub, _ = setup
    app = FastAPI()
    app.include_router(router, prefix="/api/v1/courses")
    app.include_router(mcp_oauth.router, prefix="/api/v1/mcp")
    monkeypatch.setattr(mcp_oauth, "mcp_enabled_for_org", AsyncMock(return_value=True))
    app.dependency_overrides[get_db_session] = lambda: db
    app.dependency_overrides[get_current_user] = lambda: admin_user
    app.dependency_overrides[require_courses_feature] = lambda: True
    for side_effect in (
        "check_limits_with_usage",
        "increase_feature_usage",
        "track",
        "dispatch_webhooks",
    ):
        monkeypatch.setattr(courses, side_effect, AsyncMock())
    monkeypatch.setattr(courses, "index_course", lambda *_: None)
    with TestClient(app, follow_redirects=False) as local:

        def dispatch(req):
            if req.url.path.startswith(("/api/v1/courses/", "/api/v1/mcp/")):
                # Starlette's pinned test client uses httpx2. Cross the same
                # HTTP boundary as stdio by exchanging only headers and bytes.
                response = local.request(
                    req.method,
                    str(req.url),
                    headers=dict(req.headers),
                    content=req.content,
                )
                return httpx.Response(
                    response.status_code,
                    headers=dict(response.headers),
                    content=response.content,
                )
            return stub(req)

        async with Client(
            bridge.make_portal_server(
                source, allow_write=True, transport=httpx.MockTransport(dispatch)
            )
        ) as client:

            async def save(req):
                plan = await call(client, "plan_portal_change", dict(request=req))
                return (await call(client, plan["tool"], {"plan_id": plan["plan_id"]}))[
                    "data"
                ]

            saved = await save(CREATE)
            assert (
                saved["name"] == "Fractions"
                and not saved["public"]
                and not saved["published"]
            )
            target = {"course_uuid": saved["course_uuid"]}
            edited = await save(dict(EDIT, path=target))
            assert edited["description"] == "Updated"
            stored = (
                (
                    await db.execute(
                        select(Course).where(Course.course_uuid == saved["course_uuid"])
                    )
                )
                .scalars()
                .one()
            )
            assert (
                stored.description == "Updated"
                and stored.org_id == 1
                and not stored.published
            )


async def test_library_file_resource_folder_and_image_block(setup):
    _, stub, connect = setup
    async with connect(allow_write=True) as client:
        await apply(
            client,
            dict(
                operation="create_media",
                body=dict(org_id=1, name="Cover"),
                files={"file": IMAGE},
            ),
        )
        await apply(
            client,
            dict(
                operation="add_folder_content",
                path=dict(folder_uuid="folder_one"),
                query=dict(resource_uuid="media_one"),
            ),
        )
        await apply(
            client,
            dict(
                operation="create_image_file_block",
                body=dict(activity_uuid="activity_one"),
                files={"file_object": IMAGE},
            ),
        )
        await apply(
            client,
            dict(
                operation="create_course_thumbnail",
                path=COURSE,
                files={"thumbnail": IMAGE},
            ),
        )
    media, folder, block, cover = stub.calls
    assert parts(media)["public"] == b"false" and parts(media)["file"] == PNG
    assert folder.url.params["resource_uuid"] == "media_one"
    assert parts(block) == dict(activity_uuid=b"activity_one", file_object=PNG)
    assert cover.method == "PUT" and parts(cover)["thumbnail"] == PNG


@pytest.mark.parametrize(
    "req",
    [
        dict(operation="login"),
        dict(operation="admin_issue_token"),
        dict(operation="wipe_org_content"),
        dict(operation="decide_approval"),
        dict(operation="create_api_token"),
        dict(operation="https://elsewhere.invalid"),
        dict(EDIT, path=dict(course_uuid="..")),
        dict(EDIT, path=dict(course_uuid="abc%2Fdef")),
        dict(EDIT, path=dict(course_uuid="../orgs")),
        dict(EDIT, body=dict(unknown=True)),
        dict(EDIT, body=dict(public="yes")),
        dict(EDIT, body=dict(extra_metadata={"password": "test"})),
        dict(EDIT, body=dict(extra_metadata={"accessToken": "test"})),
        dict(
            operation="update_user",
            path={"user_id": 1},
            body={
                "username": "person",
                "email": "name@example.org",
                "mfa_code": "123456",
            },
        ),
        dict(EDIT, query=dict(org_id=1)),
        dict(CREATE, query={"org_id": 2}),
        dict(CREATE, files=dict(unknown=IMAGE)),
        dict(CREATE, files=dict(thumbnail=dict(IMAGE, file="../cover.png"))),
        dict(CREATE, files=dict(thumbnail=dict(IMAGE, sha256="0" * 64))),
        dict(
            operation="update_activity",
            path=dict(activity_uuid="activity_one"),
            body={"content": {}},
        ),
    ],
)
async def test_reject_unsafe_or_incomplete_inputs_before_writes(setup, req):
    _, stub, connect = setup
    async with connect(allow_write=True, allow_delete=True) as client:
        await call(client, "plan_portal_change", dict(request=req), True)
    assert not stub.calls


async def test_separate_delete_gate_expiry_and_changed_file(setup, monkeypatch):
    root, stub, connect = setup
    delete = dict(request=dict(operation="delete_course", path=COURSE))
    async with connect(allow_write=True) as client:
        assert not (await call(client, "plan_portal_change", delete))["enabled"]
        await call(client, "read_portal_operation", delete, True)
        plan = await call(
            client,
            "plan_portal_change",
            dict(request=dict(CREATE, files={"thumbnail": IMAGE})),
        )
        (root / "cover.png").write_bytes(PNG + b"new")
        await call(client, "apply_portal_change", dict(plan_id=plan["plan_id"]), True)
    assert not stub.calls
    async with connect(allow_write=True, allow_delete=True) as client:
        old = await call(client, "plan_portal_change", delete)
        assert old["destructive"] and old["tool"] == "apply_portal_deletion"
        monkeypatch.setattr(bridge, "monotonic", lambda: float("inf"))
        await call(client, old["tool"], dict(plan_id=old["plan_id"]), True)
        monkeypatch.setattr(bridge, "monotonic", lambda: 0)
        await apply(client, delete["request"])
    assert len(stub.calls) == 1 and stub.calls[0].method == "DELETE"


async def test_native_denial_redirect_and_wrong_profile(setup):
    _, stub, connect = setup
    async with connect(allow_write=True, credential="api_token") as client:
        assert "upload_lesson_video" not in {
            t.name for t in (await client.list_tools()).tools
        }
        msg = await call(
            client,
            "plan_portal_change",
            dict(request=dict(operation="create_image_file_block")),
            True,
        )
        assert "member" in msg
        for status in (403, 307):
            stub.denied = status == 403
            stub.redirect = status == 307
            plan = await call(client, "plan_portal_change", dict(request=EDIT))
            msg = await call(client, plan["tool"], dict(plan_id=plan["plan_id"]), True)
            assert str(status) in msg
    assert len(stub.calls) == 2


@pytest.mark.parametrize("status", [401, 403, 404, 409])
async def test_organizational_policy_is_required_even_after_a_plan(setup, status):
    _, stub, connect = setup
    async with connect(allow_write=True) as client:
        plan = await call(client, "plan_portal_change", dict(request=EDIT))
        stub.policy_status = status
        msg = await call(client, plan["tool"], dict(plan_id=plan["plan_id"]), True)
        assert str(status) in msg
        await call(
            client,
            "read_portal_operation",
            dict(request=dict(operation="get_course", path=COURSE)),
            True,
        )
    assert not stub.calls


async def test_token_organization_and_secret_fields_checked_before_sending(setup):
    _, stub, connect = setup
    stub.org = 2
    async with connect(allow_write=True, credential="api_token") as client:
        plan = await call(client, "plan_portal_change", dict(request=EDIT))
        error = await call(client, plan["tool"], dict(plan_id=plan["plan_id"]), True)
        assert "organization" in error
        req = dict(
            operation="admin_provision_user",
            path={"org_slug": "default"},
            body={
                "email": "name@example.org",
                "username": "person",
                "password": "private",
            },
        )
        await call(client, "plan_portal_change", dict(request=req), True)
    assert not stub.calls


async def test_get_side_effects_are_never_run_by_read_tool(setup):
    _, stub, connect = setup
    async with connect() as client:
        for operation in (
            "link_preview",
            "read_assignment_task",
            "get_my_course_draft",
            "resume_tutor_session",
        ):
            msg = await call(
                client,
                "read_portal_operation",
                {"request": {"operation": operation}},
                True,
            )
            assert "write plan" in msg
    assert not stub.calls


async def test_dashboard_content_and_access_schema_are_scoped_to_output(setup):
    source, stub, connect = setup
    dest = source.parent / "exports"
    dest.mkdir()
    async with connect() as client:
        assert not {"download_portal_content", "download_api_access_schema"} & {
            tool.name for tool in (await client.list_tools()).tools
        }
        link = await call(
            client, "get_portal_link", dict(page="folder", ids={"folder": "folder_two"})
        )
        assert link == {"url": "https://lms.studytomy.com/library/folder/two"}
        lesson = await call(
            client,
            "get_portal_link",
            dict(
                page="lesson",
                ids={"course": "course_test", "activity": "activity_demo"},
            ),
        )
        assert lesson["url"].endswith("/course/test/activity/demo")
    async with connect(output=dest) as client:
        req = dict(
            kind="course_thumbnail", ids={"course": "course_one"}, filename="cover.png"
        )
        for bad in (
            dict(req, ids={"course": "course_../bad"}),
            dict(req, filename="%2e%2e"),
            dict(req, kind="orgs"),
        ):
            await call(client, "download_portal_content", bad, True)
        assert not stub.calls
        report = await call(client, "download_portal_content", req)
        assert (dest / report["download"]["file"]).read_bytes() == PNG
        assert (
            stub.calls[0].url.path
            == "/content/orgs/org_test/courses/course_one/thumbnails/cover.png"
        )
        report = await call(client, "download_api_access_schema", {})
        assert json.loads((dest / report["download"]["file"]).read_bytes()) == {
            "paths": {}
        }


async def test_restricted_actions_are_explicit_and_cannot_be_enabled_by_clients(setup):
    _, stub, connect = setup
    for flags in (
        dict(admin_actions=["unknown"]),
        dict(admin_actions=["wipe_org_content"], allow_write=True),
        dict(
            admin_actions=["set_org_mfa_policy"],
            allow_write=True,
            allow_delete=True,
            credential="api_token",
        ),
        dict(admin_actions=["create_api_token"], allow_write=True),
    ):
        with pytest.raises(bridge.ImportProblem):
            connect(**flags)
    req = dict(operation="put_settings", path={"org_id": 1}, body={"enabled": False})
    async with connect(allow_write=True, allow_delete=True) as client:
        msg = await call(client, "plan_portal_change", dict(request=req), True)
        assert "operator" in msg
    async with connect(
        allow_write=True, allow_delete=True, admin_actions=["put_settings"]
    ) as client:
        info = await call(
            client, "describe_portal_operation", {"operation": "put_settings"}
        )
        assert (
            info["admin_opt_in"] and info["destructive"] and info["enabled_in_client"]
        )
        await call(
            client,
            "plan_portal_change",
            dict(request=dict(req, operation="wipe_org_content")),
            True,
        )
        plan = await apply(client, req)
        assert plan["tool"] == "apply_portal_deletion"
    assert (
        len(stub.calls) == 1 and stub.calls[0].url.path == "/api/v1/mcp/orgs/1/settings"
    )


async def test_scope_used_by_native_plan_checks_derived_from_portal(setup):
    _, stub, connect = setup
    async with connect(allow_write=True) as client:
        await apply(
            client,
            dict(operation="create_activity", body={"name": "Lesson", "chapter_id": 1}),
        )
        await call(
            client,
            "read_portal_operation",
            dict(request=dict(operation="get_usergroup", path={"usergroup_id": 1})),
        )
    assert [req.url.params["org_id"] for req in stub.calls] == ["1", "1"]


async def test_admin_receipt_never_returns_issued_secret_to_mcp(setup):
    source, stub, connect = setup
    private_dir = source.parent / "receipts"
    private_dir.mkdir(mode=0o700)
    async with connect(
        allow_write=True, admin_actions=["create_api_token"], secrets_output=private_dir
    ) as client:
        req = dict(
            operation="create_api_token", path={"org_id": 1}, body={"name": "Sample"}
        )
        plan = await call(client, "plan_portal_change", dict(request=req))
        assert not list(private_dir.iterdir()) and not stub.calls
        reply = await call(client, plan["tool"], dict(plan_id=plan["plan_id"]))
        assert "private" not in json.dumps(reply["data"])
        assert (
            json.loads((private_dir / reply["private_file"]).read_bytes())["token"]
            == "private"
        )
        assert len(stub.calls) == 1


@pytest.mark.parametrize(
    "kind,node_type,block_type",
    [
        ("image", "blockImage", "BLOCK_IMAGE"),
        ("audio", "blockAudio", "BLOCK_AUDIO"),
        ("pdf", "blockPDF", "BLOCK_DOCUMENT_PDF"),
    ],
)
async def test_plan_attachment_preserves_the_lesson_and_checks_native_receipts(
    setup, kind, node_type, block_type
):
    source, stub, _ = setup
    suffix = "ffffffff-aaaa-1111-aab1-0123456789ab"
    course, aid, bid = (
        prefix + "_" + suffix for prefix in ("course", "activity", "block")
    )
    first = {
        "type": "paragraph",
        "content": [{"type": "text", "text": "Keep the intro"}],
    }
    activity = dict(
        activity_uuid=aid,
        org_id=1,
        course_id=2,
        id=3,
        current_version=1,
        published=True,
        activity_type="TYPE_DYNAMIC",
        activity_sub_type="SUBTYPE_DYNAMIC_PAGE",
        content={"type": "doc", "content": [first]},
    )
    receipt = dict(
        block_uuid=bid,
        block_type=block_type,
        org_id=1,
        course_id=2,
        activity_id=3,
        content={"activity_uuid": aid, "file_id": "file_one"},
    )

    def dispatch(req):
        if req.url.path.endswith("/editor-bootstrap"):
            return httpx.Response(
                200,
                json={
                    "activity": activity,
                    "course": {"org_id": 1, "course_uuid": course},
                },
            )
        if req.url.path.endswith("/blocks/" + kind):
            assert req.url.params["block_uuid"] == bid
            return httpx.Response(200, json=receipt)
        return stub(req)

    async with Client(
        bridge.make_portal_server(
            source, allow_write=True, transport=httpx.MockTransport(dispatch)
        )
    ) as client:
        args = dict(
            course_uuid=course,
            activity_uuid=aid,
            block_uuid=bid,
            kind=kind,
            expected_version=1,
        )
        await call(
            client, "plan_lesson_attachment", dict(args, expected_version=2), True
        )
        receipt["activity_id"] = 4
        await call(client, "plan_lesson_attachment", args, True)
        receipt["activity_id"] = 3
        plan = await call(client, "plan_lesson_attachment", args)
        assert plan["published"] and plan["index"] == 1 and not stub.calls
        await call(client, plan["tool"], {"plan_id": plan["plan_id"]})
        update = json.loads(stub.calls[0].content)
        intro, media = update["content"]["content"]
        assert update["expected_current_version"] == 1 and intro == first
        assert media["type"] == node_type and media["attrs"]["blockObject"] == receipt
        activity["content"] = update["content"]
        await call(client, "plan_lesson_attachment", args, True)
        assert len(stub.calls) == 1
