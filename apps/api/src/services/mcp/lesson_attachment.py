"""Validate existing lesson media and plan a version-guarded attachment."""

from copy import deepcopy
from typing import Literal

from fastapi import HTTPException
from pydantic import BaseModel, ConfigDict, Field

from src.db.courses.activities import ActivitySubTypeEnum, ActivityTypeEnum
from src.db.courses.blocks import BlockTypeEnum
from src.security.rbac import AccessAction
from src.services.ai.tools import content_assets, doc_ops
from src.services.ai.tools.base import ActionTier, ToolContext, ToolSpec
from src.services.ai.tools.content_edit import Page, check_version, load_page
from src.services.blocks.block_types.audioBlock.audioBlock import get_audio_block
from src.services.blocks.block_types.imageBlock.imageBlock import get_image_block
from src.services.blocks.block_types.pdfBlock.pdfBlock import get_pdf_block


class LessonTarget(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)

    course_uuid: str = Field(pattern=r"^course_[a-zA-Z0-9_-]+$", max_length=100)
    activity_uuid: str = Field(pattern=r"^activity_[a-zA-Z0-9_-]+$", max_length=100)


class VersionedLesson(LessonTarget):
    expected_version: int = Field(
        ge=1, description="Version from get_activity_content."
    )


def check_lesson(ctx: ToolContext, page: Page, target: LessonTarget) -> None:
    activity = page.activity
    if (
        page.course.course_uuid != target.course_uuid
        or activity.course_id != page.course.id
        or activity.org_id != ctx.org.id
        or activity.activity_uuid != target.activity_uuid
    ):
        raise HTTPException(404, "Lesson not found in this course.")
    if (
        activity.activity_type != ActivityTypeEnum.TYPE_DYNAMIC
        or activity.activity_sub_type != ActivitySubTypeEnum.SUBTYPE_DYNAMIC_PAGE
    ):
        raise HTTPException(400, "Select a dynamic lesson page.")
    if isinstance(target, VersionedLesson):
        check_version(page, target.expected_version)
    try:
        doc_ops.check_loadable(activity.content)
    except ValueError as err:
        raise HTTPException(409, str(err)) from None


class AttachmentInput(VersionedLesson):
    block_uuid: str = Field(
        pattern=r"^block_[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$",
        description="Block ID from the native file upload receipt.",
    )
    kind: Literal["image", "pdf", "audio"]
    index: int | None = Field(
        None, ge=0, description="Zero-based insertion index. Omit to append."
    )


_BLOCKS = {
    "image": (get_image_block, BlockTypeEnum.BLOCK_IMAGE),
    "pdf": (get_pdf_block, BlockTypeEnum.BLOCK_DOCUMENT_PDF),
    "audio": (get_audio_block, BlockTypeEnum.BLOCK_AUDIO),
}


async def _plan_attachment(ctx: ToolContext, p: AttachmentInput) -> dict:
    from src.services.mcp.portal_bridge import async_plan

    page = await load_page(ctx, p.activity_uuid, AccessAction.UPDATE)
    check_lesson(ctx, page, p)
    doc = deepcopy(page.activity.content)
    nodes = doc["content"]
    index = len(nodes) if p.index is None else p.index
    if index > len(nodes):
        raise HTTPException(400, "Invalid lesson block index.")
    pending = list(nodes)
    while pending:
        node = pending.pop()
        existing = (node.get("attrs") or {}).get("blockObject")
        if isinstance(existing, dict) and existing.get("block_uuid") == p.block_uuid:
            raise HTTPException(409, "The lesson already contains this file.")
        pending.extend(doc_ops.children(node))

    load_block, expected_type = _BLOCKS[p.kind]
    block = await load_block(ctx.request, p.block_uuid, ctx.user, ctx.db_session)
    if (
        block.block_uuid != p.block_uuid
        or block.block_type != expected_type
        or block.org_id != ctx.org.id
        or block.course_id != page.course.id
        or block.activity_id != page.activity.id
        or block.content.get("activity_uuid") != p.activity_uuid
        or not block.content.get("file_id")
    ):
        raise HTTPException(404, "The uploaded file does not match this lesson.")
    nodes.insert(index, content_assets._node(p.kind, block.model_dump(mode="json")))
    try:
        doc_ops.check_loadable(doc)
    except ValueError as err:
        raise HTTPException(400, str(err)) from None
    plan = await async_plan(
        ctx,
        {
            "operation": "update_activity",
            "path": {"activity_uuid": p.activity_uuid},
            "body": {"content": doc, "expected_current_version": p.expected_version},
        },
    )
    return {
        **plan,
        "index": index,
        "block_uuid": p.block_uuid,
        "expected_version": p.expected_version,
        "published": page.activity.published,
        "apply_requirement": "Review the one-use plan. Applying it requires MCP admin access.",
    }


PLAN_ATTACHMENT = ToolSpec(
    name="plan_lesson_attachment",
    toolset="media",
    title="Plan an attachment in a lesson",
    description=(
        "Plan insertion of an uploaded image, PDF or audio block in its original "
        "lesson. Use the receipt from create_image_file_block, create_pdf_file_block "
        "or create_audio_file_block. No lesson changes until an admin applies the plan."
    ),
    params_model=AttachmentInput,
    tier=ActionTier.READ,
    access="admin",
    rights_bucket="activities",
    access_action=AccessAction.UPDATE,
    target_param="activity_uuid",
    target_kind="activity",
    execute=_plan_attachment,
    api_tokens=False,
    audit_arguments=False,
)
