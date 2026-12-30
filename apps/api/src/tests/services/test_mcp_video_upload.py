"""Exercise the hosted MCP pipeline against SQLite, with no external services."""

import hashlib
import json
from types import SimpleNamespace
from unittest.mock import AsyncMock

import httpx
import pytest
from sqlmodel import select

from src.db.courses.activities import ActivitySubTypeEnum
from src.db.courses.activity_versions import ActivityVersion
from src.db.courses.blocks import Block
from src.db.users import APITokenUser
from src.services.ai.tools import (
    ToolContext,
    content_assets,
    make_synthetic_request,
    run_tool,
)
from src.services.blocks.schemas.files import BlockFile
from src.services.mcp import server
from src.services.mcp import transfer_store as store

VIDEO = b"\x00\x00\x00\x18ftypmp42" + bytes(70)
ARGS = {
    "course_uuid": "course_test",
    "activity_uuid": "activity_test",
    "expected_version": 1,
    "sha256": hashlib.sha256(VIDEO).hexdigest(),
    "url": "https://files.test/video.mp4",
}
TOOL = "upload_lesson_video"


@pytest.fixture
def registry(monkeypatch):
    monkeypatch.setattr(
        server, "Server", lambda *args, **kwargs: SimpleNamespace(**kwargs)
    )
    monkeypatch.delenv("LEARNHOUSE_STUDYTOMY_MCP_DRAFTS_ENABLED", raising=False)
    return server.build_mcp_server().on_call_tool.__self__.registry


@pytest.fixture
def net(monkeypatch):
    calls = []
    responses = [httpx.Response(200, content=VIDEO)]

    def serve(req):
        calls.append(req)
        return responses.pop(0)

    monkeypatch.setattr(
        content_assets, "_transport", lambda: httpx.MockTransport(serve)
    )
    monkeypatch.setattr(content_assets, "_resolve", lambda _: ["93.184.216.34"])
    monkeypatch.setattr(content_assets, "_check_peer", lambda response, ip: None)
    monkeypatch.setattr(
        "src.services.courses.activities.versioning.dispatch_webhooks", AsyncMock()
    )
    monkeypatch.setattr(
        "src.services.blocks.block_types.videoBlock.videoBlock.index_activity",
        lambda *a, **kw: None,
    )
    monkeypatch.setattr("src.services.utils.hls_jobs.enqueue_block", lambda *a: None)
    storage = AsyncMock(
        return_value=BlockFile(
            file_id="block_file",
            file_format="mp4",
            file_name="video.mp4",
            file_size=len(VIDEO),
            file_type="video/mp4",
            activity_uuid="activity_test",
        )
    )
    monkeypatch.setattr(
        "src.services.blocks.block_types.videoBlock.videoBlock.upload_file_and_return_file_object",
        storage,
    )
    return SimpleNamespace(calls=calls, responses=responses, storage=storage)


def context(db, org, user, *, approved=True, read_only=False):
    return ToolContext(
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


def test_hosted_tool_is_scoped_and_redacted(registry):
    spec = registry.get(TOOL)
    assert spec.toolset == "content" and spec.required_access == "write"
    assert spec.open_world and spec.approval and not spec.audit_arguments
    assert not spec.api_tokens
    assert "approval_id" in server.tool_definition(spec).input_schema["properties"]
    summary = spec.summarize(spec.params_model.model_validate(ARGS))
    assert "files.test" in summary and "/video.mp4" not in summary


@pytest.mark.parametrize(
    "changes",
    [
        {"url": None},
        {"file": "up_" + "a" * 32 + ".mp4"},
        {"file": "../lesson.mp4", "url": None},
        {"published": True},
        {"org_id": 1},
        {"expected_version": 0},
        {"size": "wide"},
        {"sha256": "untrusted"},
        {"url": "file:///video.mp4"},
        {"url": "http://files.test/v.mp4"},
        {"url": "https://admin:pass@files.test/v.mp4"},
        {"url": "https://files.test/v.mp4?token=secret"},
        {"url": "https://files.test/v.mp4#secret"},
    ],
)
def test_input_is_bounded(changes):
    from src.services.mcp.video_upload import LessonVideoInput

    with pytest.raises(ValueError):
        LessonVideoInput.model_validate(ARGS | changes)


async def test_attach_native_video_and_no_replay(
    registry, db, org, admin_user, course, activity, net
):
    first = {"type": "paragraph", "content": [{"type": "text", "text": "Keep this."}]}
    last = {"type": "paragraph"}
    original = {
        "type": "doc",
        "content": [
            first,
            {"type": "blockVideo", "attrs": {"blockObject": None}},
            last,
        ],
    }
    activity.content = original
    await db.commit()
    ctx = context(db, org, admin_user)
    result = await run_tool(registry, TOOL, ARGS, ctx)
    assert result.status == "executed", result.reason
    out = result.result
    assert out["version_before"] == 1 and out["version_after"] == 2
    assert out["block"]["path"] == [1] and out["media"]["sha256"] == ARGS["sha256"]
    assert out["undo"]["args"]["version"] == 1
    assert "files.test" not in json.dumps(out)
    await db.refresh(activity)
    assert activity.published and course.published and course.public
    before, player, after = activity.content["content"]
    assert before == first and after == last
    saved = (await db.execute(select(Block))).scalars().one()
    assert (
        saved.activity_id == activity.id
        and saved.course_id == course.id
        and saved.org_id == org.id
    )
    assert (
        player["attrs"]["blockObject"]["block_uuid"]
        == saved.block_uuid
        == out["block"]["uuid"]
    )
    assert player["attrs"]["blockObject"]["size"] == "medium"
    assert (
        await db.execute(select(ActivityVersion))
    ).scalars().one().content == original
    for version in (1, 2):
        replay = await run_tool(
            registry, TOOL, ARGS | {"expected_version": version}, ctx
        )
        assert replay.denied_code == "http_409"
    assert len(net.calls) == net.storage.await_count == 1
    assert net.storage.await_args.args[1].file.closed


async def test_rights_approval_and_target_before_download(
    registry, db, org, admin_user, regular_user, activity, net
):
    for ctx, changes, code in [
        (context(db, org, admin_user, approved=False), {}, "approval_required"),
        (context(db, org, admin_user, read_only=True), {}, "insufficient_scope"),
        (context(db, org, regular_user), {}, "http_403"),
        (
            context(
                db,
                org,
                APITokenUser(
                    org_id=org.id,
                    rights={
                        "activities": {"action_update": True},
                        "courses": {"action_update": True},
                    },
                ),
            ),
            {},
            "not_for_api_tokens",
        ),
        (context(db, org, admin_user), {"course_uuid": "course_wrong"}, "http_404"),
        (context(db, org, admin_user), {"expected_version": 2}, "http_409"),
    ]:
        out = await run_tool(registry, TOOL, ARGS | changes, ctx)
        assert out.denied_code == code
    activity.activity_sub_type = ActivitySubTypeEnum.SUBTYPE_DYNAMIC_EMBED
    await db.commit()
    assert (
        await run_tool(registry, TOOL, ARGS, context(db, org, admin_user))
    ).denied_code == "http_400"
    assert not net.calls and not net.storage.await_count


async def test_other_organisation_is_invisible(
    registry, db, org, other_org, admin_user, activity, course, net
):
    activity.org_id = course.org_id = other_org.id
    await db.commit()
    out = await run_tool(registry, TOOL, ARGS, context(db, org, admin_user))
    assert out.denied_code == "http_404"
    assert not net.calls and not net.storage.await_count


async def test_webm_on_private_draft_stays_private(
    registry, db, org, admin_user, activity, course, net
):
    webm = b"\x1a\x45\xdf\xa3" + bytes(80)
    activity.published = course.published = course.public = False
    await db.commit()
    net.responses[0] = httpx.Response(200, content=webm)
    net.storage.return_value.file_format = "webm"
    net.storage.return_value.file_type = "video/webm"
    net.storage.return_value.file_size = len(webm)
    args = ARGS | {"sha256": hashlib.sha256(webm).hexdigest(), "size": "large"}
    out = await run_tool(registry, TOOL, args, context(db, org, admin_user))
    assert out.status == "executed", out.reason
    assert net.storage.await_args.args[1].content_type == "video/webm"
    await db.refresh(activity)
    assert not activity.published and not course.published and not course.public
    assert activity.content["content"][0]["attrs"]["blockObject"]["size"] == "large"


@pytest.mark.parametrize(
    "response",
    [
        httpx.Response(200, content=VIDEO + b"wrong digest"),
        httpx.Response(200, content=b"%PDF-fake"),
        httpx.Response(
            200, content=VIDEO, headers={"content-length": str(201 * 1024 * 1024)}
        ),
        httpx.Response(302, headers={"location": "http://files.test/insecure.mp4"}),
        httpx.Response(
            302, headers={"location": "https://files.test/file?token=secret"}
        ),
    ],
)
async def test_refuses_bad_file_before_storage(
    registry, db, org, admin_user, activity, net, response
):
    net.responses[0] = response
    result = await run_tool(registry, TOOL, ARGS, context(db, org, admin_user))
    assert result.denied_code == "http_400" and "secret" not in result.reason
    assert len(net.calls) == 1 and not net.storage.await_count
    assert activity.current_version == 1


async def test_conflict_during_fetch_stops_before_upload(
    registry, db, org, admin_user, activity, net, monkeypatch
):
    real_fetch = content_assets.fetch

    async def concurrent_change(*args, **kwargs):
        fetched = await real_fetch(*args, **kwargs)
        activity.current_version = 2
        activity.content = {"type": "doc", "content": [{"type": "paragraph"}]}
        await db.commit()
        return fetched

    monkeypatch.setattr(content_assets, "fetch", concurrent_change)
    result = await run_tool(registry, TOOL, ARGS, context(db, org, admin_user))
    assert len(net.calls) == 1 and not net.storage.await_count
    assert result.denied_code == "http_409", result.reason
    assert (await db.execute(select(Block))).scalars().first() is None
    await db.refresh(activity)
    assert activity.current_version == 2 and activity.content["content"] == [
        {"type": "paragraph"}
    ]


async def test_post_upload_conflict_keeps_concurrent_edit(
    registry, db, org, admin_user, activity, net, monkeypatch
):
    real_store = content_assets._store

    async def concurrent_change(*args):
        receipt = await real_store(*args)
        activity.current_version = 2
        activity.content = {"type": "doc", "content": [{"type": "paragraph"}]}
        await db.commit()
        return receipt

    monkeypatch.setattr(content_assets, "_store", concurrent_change)
    result = await run_tool(registry, TOOL, ARGS, context(db, org, admin_user))
    assert net.storage.await_count == 1, result.reason
    assert result.denied_code == "video_reconciliation_required", result.reason
    error = server.error_result(result.denied_code, result.reason)
    assert not error.structured_content["error"]["retryable"]
    assert (await db.execute(select(Block))).scalars().one().block_uuid in result.reason
    await db.refresh(activity)
    assert activity.current_version == 2 and activity.content["content"] == [
        {"type": "paragraph"}
    ]


@pytest.fixture
def stage(tmp_path, monkeypatch):
    monkeypatch.setattr(store, "ROOT", tmp_path / "transfers")

    def upload(ctx, name, data=VIDEO):
        who = store.owner(ctx)
        handle = store.begin_upload(who, name, len(data))["file"]
        store.upload_chunk(who, handle, 0, data)
        entry = store.finish_upload(who, handle)
        return {"file": handle, "sha256": entry["sha256"]}

    return upload


async def test_staged_video_listing_plan_and_upload(
    registry, db, org, admin_user, activity, net, stage
):
    ctx = context(db, org, admin_user, approved=False)
    other = context(db, org, admin_user)
    other.scope_key = "other-grant"
    stage(other, "private.mp4")
    stage(ctx, "notes.pdf", b"%PDF-1.7")
    mp4 = stage(ctx, "lesson.mp4")
    webm = stage(ctx, "intro.webm", b"\x1aE\xdf\xa3" + bytes(80))
    files = []
    for offset in (0, 1):
        out = await run_tool(
            registry, "list_lesson_videos", {"offset": offset, "limit": 1}, ctx
        )
        assert out.status == "executed", out.reason
        assert out.result["next_offset"] == (1 if offset == 0 else None)
        files.extend(out.result["items"])
    assert {row["file"] for row in files} == {mp4["file"], webm["file"]}
    assert {row["format"] for row in files} == {"mp4", "webm"}

    activity.content = {"type": "doc", "content": [{"type": "callout"}]}
    await db.commit()
    target = {k: ARGS[k] for k in ("course_uuid", "activity_uuid")}
    out = await run_tool(registry, "plan_lesson_video", target | mp4, ctx)
    assert out.status == "executed", out.reason
    assert out.result == {
        **target,
        **mp4,
        "bytes": len(VIDEO),
        "index": 1,
        "expected_version": 1,
        "published": True,
        "format": "mp4",
    }
    args = dict(target, **mp4, expected_version=out.result["expected_version"])
    summary = registry.get(TOOL).summarize(registry.get(TOOL).params_model(**args))
    assert "staging" in summary and mp4["file"] not in summary
    assert (
        await run_tool(registry, TOOL, args, ctx)
    ).denied_code == "approval_required"
    assert (await run_tool(registry, TOOL, args, other)).denied_code == "http_404"
    assert not net.storage.await_count
    ctx.approved = True
    out = await run_tool(registry, TOOL, args, ctx)
    assert out.status == "executed", out.reason
    assert out.result["version_after"] == 2 and out.result["block"]["path"] == [1]
    assert out.result["media"]["sha256"] == mp4["sha256"]
    assert net.storage.await_args.args[1].file.closed
    assert (await run_tool(registry, TOOL, args, ctx)).denied_code == "http_409"
    duplicate = await run_tool(registry, "plan_lesson_video", target | webm, ctx)
    assert duplicate.denied_code == "http_409"
    assert not net.calls and net.storage.await_count == 1


async def test_staged_video_rechecks_hash_kind_size_and_access(
    registry, db, org, admin_user, activity, net, stage, monkeypatch
):
    from dataclasses import replace

    ctx = context(db, org, admin_user)
    target = {k: ARGS[k] for k in ("course_uuid", "activity_uuid")}
    valid = stage(ctx, "first.mp4")
    for source, code in [
        (valid | {"sha256": "0" * 64}, "http_409"),
        (stage(ctx, "bad.webm"), "http_400"),
        (stage(ctx, "wrong.mp4", b"%PDF-1.7" + bytes(30)), "http_400"),
        (stage(ctx, "short.mp4", VIDEO[:8]), "http_400"),
    ]:
        out = await run_tool(registry, "plan_lesson_video", target | source, ctx)
        assert out.denied_code == code, out.reason
    monkeypatch.setitem(
        content_assets.KINDS, "video", replace(content_assets.KINDS["video"], cap=20)
    )
    args = dict(target, **valid, expected_version=1)
    assert (await run_tool(registry, TOOL, args, ctx)).denied_code == "http_400"
    token_ctx = context(
        db, org, APITokenUser(org_id=org.id, created_by_user_id=admin_user.id)
    )
    for name, params in [
        ("list_lesson_videos", {}),
        ("plan_lesson_video", target | valid),
    ]:
        result = await run_tool(registry, name, params, token_ctx)
        assert result.denied_code == "not_for_api_tokens"
    assert (
        activity.current_version == 1 and not net.calls and not net.storage.await_count
    )
