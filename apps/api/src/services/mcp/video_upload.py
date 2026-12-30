"""Hosted MCP adapter for one verified video on an existing lesson page."""

import logging
from typing import Literal

import anyio
from fastapi import HTTPException
from pydantic import BaseModel, ConfigDict, Field

from src.security.rbac import AccessAction
from src.services.ai.tools import content_assets, results
from src.services.ai.tools.base import ActionTier, ToolContext, ToolDenied, ToolSpec
from src.services.ai.tools.content_edit import (
    Page,
    load_editable,
    load_page,
    save,
)
from src.services.mcp import transfer_store as store
from src.services.mcp.lesson_attachment import (
    PLAN_ATTACHMENT,
    LessonTarget,
    VersionedLesson,
    check_lesson,
)
from src.services.mcp.lesson_video import place_video, video_slot
from src.services.mcp.media_source import (
    SHA256,
    MediaSource,
    StagedFile,
    verified_media,
)

logger = logging.getLogger(__name__)


class VideoListInput(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)

    offset: int = Field(0, ge=0)
    limit: int = Field(25, ge=1, le=50)


class VideoPlanInput(LessonTarget):
    file: StagedFile
    sha256: SHA256


class LessonVideoInput(VersionedLesson, MediaSource):
    size: Literal["small", "medium", "large"] = "medium"


def _check_page(ctx: ToolContext, page: Page, p: LessonTarget) -> int:
    check_lesson(ctx, page, p)
    try:
        return video_slot(page.activity.content)
    except ValueError as err:
        raise HTTPException(409, str(err)) from None


def _video_page(owner: store.Owner, p: VideoListInput) -> dict:
    # Paginate the video subset, so unrelated images do not consume slots.
    items = []
    offset = 0
    while True:
        page = store.list_files(owner, offset, 50)
        for entry in page["items"]:
            ext = entry["file"].rsplit(".", 1)[-1]
            if (
                ext in ("mp4", "webm")
                and 12 <= entry["bytes"] <= content_assets.KINDS["video"].cap
            ):
                items.append({**entry, "format": ext})
        offset = page["next_offset"]
        if offset is None or len(items) > p.offset + p.limit:
            break
    end = p.offset + p.limit
    return {
        "items": items[p.offset : end],
        "next_offset": end if len(items) > end else None,
    }


async def _list(ctx: ToolContext, p: VideoListInput) -> dict:
    return await anyio.to_thread.run_sync(_video_page, store.owner(ctx), p)


async def _plan(ctx: ToolContext, p: VideoPlanInput) -> dict:
    page = await load_page(ctx, p.activity_uuid, AccessAction.UPDATE)
    index = _check_page(ctx, page, p)
    source = MediaSource(file=p.file, sha256=p.sha256)
    async with verified_media(ctx, source, "video") as video:
        return {
            **p.model_dump(),
            "expected_version": page.version,
            "published": page.activity.published,
            "index": index,
            "bytes": video.size,
            "format": video.ext,
        }


async def _upload(ctx: ToolContext, p: LessonVideoInput) -> dict:
    # Check edit rights and the exact target before any external request, but
    # don't hold a row lock during the download or the digest calculation.
    initial = await load_page(ctx, p.activity_uuid, AccessAction.UPDATE)
    _check_page(ctx, initial, p)
    async with verified_media(ctx, p, "video") as fetched:
        page, _ = await load_editable(ctx, p.activity_uuid, p.expected_version)
        _check_page(ctx, page, p)
        block = await content_assets._store(ctx, "video", fetched, p.activity_uuid)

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
        name="list_lesson_videos",
        toolset="media",
        title="List staged lesson videos",
        description=(
            "List staged MP4 and WebM candidates for this connection with their SHA-256. "
            "Use plan_lesson_video to verify the bytes and placement."
        ),
        params_model=VideoListInput,
        tier=ActionTier.READ,
        rights_bucket=None,
        access_action=AccessAction.READ,
        execute=_list,
        api_tokens=False,
        audit_arguments=False,
    ),
    ToolSpec(
        name="plan_lesson_video",
        toolset="media",
        title="Plan a lesson video",
        description=(
            "Verify a staged file and editable lesson. Return the current version and "
            "zero-based player position without changes. Pass expected_version to upload_lesson_video."
        ),
        params_model=VideoPlanInput,
        tier=ActionTier.READ,
        rights_bucket="activities",
        access_action=AccessAction.UPDATE,
        target_param="activity_uuid",
        target_kind="activity",
        execute=_plan,
        api_tokens=False,
        audit_arguments=False,
    ),
    PLAN_ATTACHMENT,
    ToolSpec(
        name="upload_lesson_video",
        title="Upload a lesson video",
        description=(
            "Verify and store one MP4 or WebM (up to 200 MiB) in an existing lesson. "
            "Provide the SHA-256 and exactly one staged file ID or direct public HTTPS URL. "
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
            f"Use a video {p.source_label()} and attach it to "
            f"{p.activity_uuid} in {p.course_uuid} at version {p.expected_version}. "
            "Students may see this change immediately."
        ),
    ),
]
