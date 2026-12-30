"""Check the native block read and the exact lesson change sent for planning."""

from types import SimpleNamespace

import pytest

from scripts.studytomy_course_import import ImportProblem
from src.db.courses.blocks import Block, BlockTypeEnum
from src.db.users import APITokenUser
from src.services.ai.tools import (
    ToolContext,
    ToolRegistry,
    make_synthetic_request,
    run_tool,
)
from src.services.mcp import portal_bridge, transfer_store
from src.services.mcp.lesson_attachment import PLAN_ATTACHMENT

ID = "block_12345678-abcd-4829-b123-abcdef123456"
ARGS = {
    "course_uuid": "course_test",
    "activity_uuid": "activity_test",
    "kind": "image",
    "block_uuid": ID,
    "expected_version": 1,
}


@pytest.fixture
async def attachment(db, org, admin_user, activity, monkeypatch):
    registry = ToolRegistry()
    registry.register(PLAN_ATTACHMENT)
    org.slug = "default"
    config = SimpleNamespace(hosting_config=SimpleNamespace(tenancy="single"))
    monkeypatch.setattr(portal_bridge, "get_learnhouse_config", lambda: config)
    who = transfer_store.Owner(org.id, admin_user.id, "mcp:synthetic-grant")
    plans = {}

    def save(key, raw, *, nx, ex):
        assert nx and ex == 600 and key not in plans
        plans[key] = raw
        return True

    cache = SimpleNamespace(
        set=save,
        get=plans.get,
        eval=lambda script, count, key, raw: int(plans.pop(key) == raw),
    )
    monkeypatch.setattr(portal_bridge, "_redis", lambda: cache)
    block = Block(
        block_type=BlockTypeEnum.BLOCK_IMAGE,
        block_uuid=ID,
        content={"activity_uuid": activity.activity_uuid, "file_id": "example"},
        org_id=org.id,
        course_id=activity.course_id,
        activity_id=activity.id,
        creation_date="",
        update_date="",
    )
    db.add(block)
    await db.commit()

    async def call(*, user=admin_user, admin=True, **changes):
        ctx = ToolContext(
            request=make_synthetic_request(),
            db_session=db,
            user=user,
            org=org,
            org_slug=org.slug,
            surface="mcp",
            scope_key=who.scope_key,
            mode="execute",
            can_admin=admin,
        )
        return await run_tool(registry, PLAN_ATTACHMENT.name, ARGS | changes, ctx)

    return SimpleNamespace(call=call, block=block, who=who, plans=plans)


@pytest.mark.parametrize(
    "kind, block_type, node_type, index",
    [
        ("image", BlockTypeEnum.BLOCK_IMAGE, "blockImage", 0),
        ("pdf", BlockTypeEnum.BLOCK_DOCUMENT_PDF, "blockPDF", None),
        ("audio", BlockTypeEnum.BLOCK_AUDIO, "blockAudio", 1),
    ],
)
async def test_plans_exact_attachment_without_writing(
    attachment, activity, db, kind, block_type, node_type, index
):
    original = {"type": "doc", "content": [{"type": "paragraph"}, {"type": "callout"}]}
    activity.content = original
    attachment.block.block_type = block_type
    await db.commit()
    result = await attachment.call(kind=kind, index=index)
    assert result.status == "executed", result.reason
    position = 2 if index is None else index
    assert result.result["index"] == position
    assert result.result["tool"] == "apply_portal_change"
    assert result.result["block_uuid"] == ID and result.result["published"]
    assert "admin" in result.result["apply_requirement"]
    assert "content" not in result.result
    args = (attachment.who, result.result["plan_id"], "member", False)
    request = portal_bridge._load(*args, consume=True)
    with pytest.raises(ImportProblem, match="already used"):
        portal_bridge._load(*args, consume=True)
    assert request.operation == "update_activity"
    assert request.path == {"activity_uuid": activity.activity_uuid}
    body = request.body
    assert set(body) == {"content", "expected_current_version"}
    assert body["expected_current_version"] == 1
    nodes = list(body["content"]["content"])
    inserted = nodes.pop(position)
    assert inserted["type"] == node_type
    assert inserted["attrs"]["blockObject"]["block_uuid"] == ID
    if kind == "image":
        assert inserted["attrs"]["size"] == {"width": 600}
        assert inserted["attrs"]["alignment"] == "center"
    assert nodes == original["content"]
    assert activity.content == original and activity.current_version == 1
    assert not db.dirty


async def test_rejects_unapproved_target_or_duplicate(
    attachment, activity, db, org, regular_user
):
    for params, expected in [
        ({"admin": False}, "insufficient_scope"),
        ({"user": APITokenUser(org_id=org.id)}, "not_for_api_tokens"),
        ({"user": regular_user}, "http_403"),
        ({"course_uuid": "course_wrong"}, "http_404"),
        ({"expected_version": 2}, "http_409"),
        ({"index": 1}, "http_400"),
        ({"index": -1}, "invalid_args"),
        ({"kind": "video"}, "invalid_args"),
        ({"kind": "pdf"}, "http_404"),
    ]:
        result = await attachment.call(**params)
        assert result.denied_code == expected, result.reason
    node = {"type": "blockImage", "attrs": {"blockObject": {"block_uuid": ID}}}
    activity.content = {
        "type": "doc",
        "content": [{"type": "callout", "content": [node]}],
    }
    await db.commit()
    assert (await attachment.call()).denied_code == "http_409"
    assert not attachment.plans


async def test_receipt_must_belong_to_exact_lesson(attachment, other_org, db):
    attachment.block.content = {"activity_uuid": "activity_other", "file_id": "wrong"}
    await db.commit()
    assert (await attachment.call()).denied_code == "http_404"
    attachment.block.content = {"activity_uuid": "activity_test", "file_id": "example"}
    attachment.block.org_id = other_org.id
    await db.commit()
    assert (await attachment.call()).denied_code == "http_404"
    assert not attachment.plans
