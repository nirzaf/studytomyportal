"""Hosted MCP adapter for one verified video on an existing lesson page."""

import hashlib
import logging
from typing import Literal
from urllib.parse import urlsplit

import anyio
from fastapi import HTTPException
from pydantic import BaseModel, ConfigDict, Field, field_validator

from src.db.courses.activities import ActivitySubTypeEnum, ActivityTypeEnum
from src.security.rbac import AccessAction
from src.services.ai.tools import content_assets, doc_ops, results
from src.services.ai.tools.base import ActionTier, ToolContext, ToolDenied, ToolSpec
from src.services.ai.tools.content_edit import (
    Page,
    check_version,
    load_editable,
    load_page,
    save,
)
from src.services.mcp.lesson_video import place_video, video_slot

logger = logging.getLogger(__name__)


class LessonVideoInput(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)

    course_uuid: str = Field(pattern=r"^course_[a-zA-Z0-9_-]+$", max_length=100)
    activity_uuid: str = Field(pattern=r"^activity_[a-zA-Z0-9_-]+$", max_length=100)
    expected_version: int = Field(
        ge=1, description="Version from get_activity_content."
    )
    sha256: str = Field(
        pattern=r"^[0-9a-f]{64}$",
        description="Lowercase SHA-256 of the original video bytes.",
    )
    url: str = Field(
        min_length=9,
        max_length=2048,
        description="Direct public HTTPS file URL without credentials, query or fragment.",
    )
    size: Literal["small", "medium", "large"] = "medium"

    @field_validator("url")
    @classmethod
    def public_https(cls, value: str) -> str:
        content_assets.check_public_https(value)
        return value


def _check_page(ctx: ToolContext, page: Page, p: LessonVideoInput) -> int:
    activity = page.activity
    if (
        page.course.course_uuid != p.course_uuid
        or activity.course_id != page.course.id
        or activity.org_id != ctx.org.id
        or activity.activity_uuid != p.activity_uuid
    ):
        raise HTTPException(404, "Lesson not found in this course.")
    if (
        activity.activity_type != ActivityTypeEnum.TYPE_DYNAMIC
        or activity.activity_sub_type != ActivitySubTypeEnum.SUBTYPE_DYNAMIC_PAGE
    ):
        raise HTTPException(400, "Select a dynamic lesson page.")
    check_version(page, p.expected_version)
    try:
        doc_ops.check_loadable(activity.content)
        return video_slot(activity.content)
    except ValueError as err:
        raise HTTPException(409, str(err)) from None


async def _upload(ctx: ToolContext, p: LessonVideoInput) -> dict:
    # Check edit rights and the exact target before any external request, but
    # don't hold a row lock during the download or the digest calculation.
    initial = await load_page(ctx, p.activity_uuid, AccessAction.UPDATE)
    _check_page(ctx, initial, p)
    fetched = await content_assets.fetch(p.url, "video", public_https=True)
    try:
        digest = await anyio.to_thread.run_sync(
            hashlib.file_digest, fetched.file, "sha256"
        )
        if digest.hexdigest() != p.sha256:
            raise HTTPException(400, "Video SHA-256 mismatch. No video was stored.")
        fetched.file.seek(0)
        page, _ = await load_editable(ctx, p.activity_uuid, p.expected_version)
        _check_page(ctx, page, p)
        block = await content_assets._store(ctx, "video", fetched, p.activity_uuid)
    finally:
        fetched.file.close()

    # The native upload commits separately. Re-lock and recheck the revision
    # before attaching its receipt. Never apply an old request to a newer edit.
    try:
        page, _ = await load_editable(ctx, p.activity_uuid, p.expected_version)
        slot = _check_page(ctx, page, p)
        # Preserve every original node, including legacy callout formatting.
        doc = place_video(page.activity.content, block, p.size)
        before, after, undo = await save(ctx, page, doc)
    except Exception as err:
        # Standard MCP 409 and 5xx results tell clients to retry. A second
        # upload could create a duplicate, so return a non-retryable receipt.
        logger.warning(
            "MCP video attachment unconfirmed for %s (%s)",
            block.get("block_uuid"),
            type(err).__name__,
        )
        raise ToolDenied(
            "video_reconciliation_required",
            f"Video {block.get('block_uuid')} was stored but attachment was not confirmed. "
            "Inspect the lesson and reconcile the stored block before retrying.",
        ) from None

    return results.changed(
        "Attached the verified video to the lesson.",
        activity=await page.ref(ctx),
        block={"type": "blockVideo", "path": [slot], "uuid": block["block_uuid"]},
        media={"sha256": p.sha256, "bytes": fetched.size, "content_type": fetched.mime},
        version_before=before,
        version_after=after,
        undo=undo,
    )


SPECS = [
    ToolSpec(
        name="upload_lesson_video",
        title="Upload a lesson video",
        description=(
            "Verify and store one public HTTPS MP4 or WebM (up to 200 MiB) in an existing lesson. "
            "Fill its single empty video slot, or insert after the opening callout or at the start. "
            "Refuse occupied slots and stale versions. A published lesson changes immediately."
        ),
        params_model=LessonVideoInput,
        tier=ActionTier.EDIT,
        rights_bucket="activities",
        access_action=AccessAction.UPDATE,
        execute=_upload,
        target_param="activity_uuid",
        target_kind="activity",
        open_world=True,
        # Mirror /blocks' get_non_api_token_user dependency.
        api_tokens=False,
        approval=True,
        audit_arguments=False,
        summarize=lambda p: (
            f"Fetch a video from {urlsplit(p.url).hostname} and attach it to "
            f"{p.activity_uuid} in {p.course_uuid} at version {p.expected_version}. "
            "Students may see this change immediately."
        ),
    )
]
