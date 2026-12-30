"""Library uploads and reusable attachments through the real tool pipeline."""

import hashlib
import json
from types import SimpleNamespace
from unittest.mock import AsyncMock

import httpx
import pytest
from sqlmodel import select

from src.db.folders.folder_content import FolderContent
from src.db.media.media import Media, MediaTypeEnum
from src.db.users import APITokenUser
from src.services.ai.tools import (
    ToolContext,
    ToolRegistry,
    content_assets,
    make_synthetic_request,
    run_tool,
)
from src.services.mcp import server
from src.services.mcp import transfer_store as store
from src.services.mcp.library_files import SPECS

PDF = b"%PDF-1.7\nsynthetic"
UPLOAD = {
    "name": "Class notes",
    "kind": "pdf",
    "url": "https://files.test/notes.pdf",
    "sha256": hashlib.sha256(PDF).hexdigest(),
}
ATTACH = {
    "course_uuid": "course_test",
    "activity_uuid": "activity_test",
    "expected_version": 1,
    "media_uuid": "media_test",
}


@pytest.fixture
def tools(db, org, admin_user, monkeypatch):
    registry = ToolRegistry()
    registry.register_all(SPECS)
    calls = []

    def serve(request):
        calls.append(request)
        return httpx.Response(200, content=PDF)

    storage = AsyncMock(return_value="stored.pdf")
    monkeypatch.setattr(
        content_assets, "_transport", lambda: httpx.MockTransport(serve)
    )
    monkeypatch.setattr(content_assets, "_check_peer", lambda response, ip: None)
    monkeypatch.setattr(content_assets, "_resolve", lambda _: ["93.184.216.34"])
    monkeypatch.setattr("src.services.media.media.upload_file", storage)
    monkeypatch.setattr(
        "src.services.courses.activities.versioning.dispatch_webhooks", AsyncMock()
    )

    async def call(name, args, *, user=admin_user, approved=True, read_only=False):
        ctx = ToolContext(
            request=make_synthetic_request(),
            db_session=db,
            user=user,
            org=org,
            org_slug=org.slug,
            mode="execute",
            scope_key="test",
            surface="mcp",
            approved=approved,
            read_only=read_only,
        )
        return await run_tool(registry, name, args, ctx)

    return SimpleNamespace(call=call, calls=calls, storage=storage)


def test_library_uploads_registered_on_hosted_server(monkeypatch):
    monkeypatch.setattr(
        server, "Server", lambda *args, **kwargs: SimpleNamespace(**kwargs)
    )
    registry = server.build_mcp_server().on_call_tool.__self__.registry
    for name in ("upload_library_file", "attach_library_file"):
        spec = registry.get(name)
        assert spec.toolset == "library" and spec.required_access == "write"
        assert "approval_id" in server.tool_definition(spec).input_schema["properties"]
        assert not spec.audit_arguments


async def test_uncertain_placement_must_be_reconciled(tools, db, monkeypatch):
    monkeypatch.setattr(
        "src.services.folders.folders.add_org_root_content",
        AsyncMock(side_effect=RuntimeError("private storage detail")),
    )
    out = await tools.call("upload_library_file", UPLOAD)
    assert out.denied_code == "library_upload_unconfirmed"
    assert "private storage detail" not in out.reason
    error = server.error_result(out.denied_code, out.reason)
    assert not error.structured_content["error"]["retryable"]
    assert (await db.execute(select(Media))).scalars().one().name == UPLOAD["name"]
    assert tools.storage.await_count == 1


@pytest.fixture
async def file(db, org):
    media = Media(
        org_id=org.id,
        name="Course handout",
        media_uuid="media_test",
        file_id="private-key.pdf",
        file_format="pdf",
        file_mime="application/pdf",
        file_size=len(PDF),
        public=True,
        url="https://private.example",
    )
    db.add(media)
    await db.commit()
    return media


async def test_create_private_library_file(tools, db, org):
    out = await tools.call("upload_library_file", UPLOAD)
    assert out.status == "executed", out.reason
    media = (await db.execute(select(Media))).scalars().one()
    placement = (await db.execute(select(FolderContent))).scalars().one()
    assert media.org_id == placement.org_id == org.id and not media.public
    assert placement.folder_id is None
    assert media.media_uuid == placement.resource_uuid == out.result["media"]["uuid"]
    assert media.file_format == "pdf" and media.file_size == len(PDF)
    assert tools.storage.await_args.kwargs["file"].file.closed
    payload = json.dumps(out.result)
    assert "stored.pdf" not in payload and "files.test" not in payload and not media.url
    assert not any(spec.audit_arguments for spec in SPECS)


async def test_staged_pdf_uses_library_permissions_and_native_storage(
    tools, db, org, admin_user, regular_user, tmp_path, monkeypatch
):
    monkeypatch.setattr(store, "ROOT", tmp_path / "transfers")
    who = store.Owner(org.id, admin_user.id, "test")
    handle = store.begin_upload(who, "class notes.pdf", len(PDF))["file"]
    store.upload_chunk(who, handle, 0, PDF)
    stored = store.finish_upload(who, handle)
    args = {k: v for k, v in UPLOAD.items() if k != "url"} | {"file": stored["file"]}
    name = "upload_library_file"
    for changes, options, code in [
        ({"url": UPLOAD["url"]}, {}, "invalid_args"),
        ({"file": None}, {}, "invalid_args"),
        ({"kind": "image"}, {}, "http_400"),
        ({"sha256": "a" * 64}, {}, "http_409"),
        ({}, {"approved": False}, "approval_required"),
        ({}, {"user": regular_user}, "http_403"),
    ]:
        result = await tools.call(name, args | changes, **options)
        assert result.denied_code == code, result.reason
    assert tools.storage.await_count == 0
    result = await tools.call(name, args)
    assert result.status == "executed", result.reason
    assert result.result["sha256"] == stored["sha256"]
    media = (await db.execute(select(Media))).scalars().one()
    assert media.file_format == "pdf" and not media.public
    assert tools.storage.await_args.kwargs["file"].file.closed
    assert not tools.calls and tools.storage.await_count == 1


async def test_preflight_and_invalid_sources(tools, regular_user):
    name = "upload_library_file"
    for kwargs, code in [
        ({"approved": False}, "approval_required"),
        ({"read_only": True}, "insufficient_scope"),
        ({"user": regular_user}, "http_403"),
    ]:
        assert (await tools.call(name, UPLOAD, **kwargs)).denied_code == code
    for changes in [
        {"org_id": 2},
        {"kind": "zip"},
        {"name": "\n"},
        {"url": "http://files.test/notes"},
        {"url": "https://files.test/a?token=secret"},
    ]:
        assert (await tools.call(name, UPLOAD | changes)).denied_code == "invalid_args"
    assert not tools.calls
    for changes in [{"sha256": "a" * 64}, {"kind": "image"}]:
        assert (await tools.call(name, UPLOAD | changes)).denied_code == "http_400"
    assert len(tools.calls) == 2 and not tools.storage.await_count


async def test_token_needs_root_filing_rights_before_fetch(tools, org, admin_user):
    token = APITokenUser(
        org_id=org.id,
        created_by_user_id=admin_user.id,
        rights={
            "media": {"action_create": True, "action_read": True},
            "folders": {"action_create": True, "action_update": False},
        },
    )
    out = await tools.call("upload_library_file", UPLOAD, user=token)
    assert out.denied_code == "http_403"
    assert not tools.calls and not tools.storage.await_count


async def test_public_file_reused_without_copy_or_private_path(
    tools, db, course, activity
):
    created = await tools.call("upload_library_file", UPLOAD | {"public": True})
    assert created.status == "executed", created.reason
    args = ATTACH | {"media_uuid": created.result["media"]["uuid"]}
    assert (
        await tools.call("attach_library_file", args, approved=False)
    ).denied_code == "approval_required"
    linked = await tools.call("attach_library_file", args)
    assert linked.status == "executed", linked.reason
    assert (
        linked.result["version_after"] == 2
        and linked.result["undo"]["args"]["version"] == 1
    )
    await db.refresh(activity)
    assert activity.published and course.public
    (node,) = activity.content["content"]
    assert node["type"] == "blockLibrary"
    assert node["attrs"]["resourceUuid"] == args["media_uuid"]
    assert node["attrs"]["snapshot"]["file_mime"] == "application/pdf"
    assert (
        "stored.pdf" not in json.dumps(node) and "url" not in node["attrs"]["snapshot"]
    )
    for v in (1, 2):
        assert (
            await tools.call("attach_library_file", args | {"expected_version": v})
        ).denied_code == "http_409"
    assert len(tools.calls) == tools.storage.await_count == 1


async def test_private_folder_is_respected_and_metadata_withheld(
    tools, db, file, folder, course, activity
):
    folder.public = False
    db.add(
        FolderContent(
            folder_id=folder.id,
            resource_uuid=file.media_uuid,
            org_id=file.org_id,
            position=1,
        )
    )
    await db.commit()
    out = await tools.call("attach_library_file", ATTACH)
    assert out.denied_code == "http_403"
    course.public = False
    await db.commit()
    out = await tools.call("attach_library_file", ATTACH)
    assert out.status == "executed", out.reason
    await db.refresh(activity)
    assert activity.content["content"][0]["attrs"]["snapshot"] == {
        "media_type": "UPLOAD"
    }
    assert not tools.calls


async def test_attachment_denies_invalid_or_managed_target(
    tools, db, file, other_org, course, activity, regular_user
):
    name = "attach_library_file"
    assert (await tools.call(name, ATTACH, user=regular_user)).denied_code == "http_403"
    assert (
        await tools.call(name, ATTACH | {"course_uuid": "course_other"})
    ).denied_code == "http_404"
    file.media_type = MediaTypeEnum.EMBED
    await db.commit()
    assert (await tools.call(name, ATTACH)).denied_code == "http_400"
    file.org_id = other_org.id
    await db.commit()
    assert (await tools.call(name, ATTACH)).denied_code == "http_404"
    course.published = course.public = activity.published = False
    course.studytomy_managed = True
    await db.commit()
    assert (await tools.call(name, ATTACH)).denied_code == "http_409"
    assert activity.current_version == 1 and not tools.calls
