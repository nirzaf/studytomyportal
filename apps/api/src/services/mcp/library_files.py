"""Upload reusable Library files and attach native references to lesson pages."""

import hashlib
from copy import deepcopy
from typing import Literal
from urllib.parse import urlsplit

import anyio
from fastapi import HTTPException
from pydantic import BaseModel, ConfigDict, Field, field_validator
from starlette.datastructures import Headers, UploadFile

from src.db.courses.activities import ActivitySubTypeEnum
from src.db.media.media import MediaCreate, MediaTypeEnum
from src.db.users import APITokenUser
from src.security.api_token_utils import require_token_right
from src.security.auth import resolve_acting_user_id
from src.security.file_validation import EXT_TO_CANONICAL_MIME
from src.security.org_auth import (
    require_org_create_permission,
    require_org_role_permission,
)
from src.security.rbac import AccessAction, check_resource_access
from src.services.ai.tools import content_assets, doc_ops, refs, results
from src.services.ai.tools.base import (
    ActionTier,
    ToolContext,
    ToolDenied,
    ToolSpec,
    require_approval,
)
from src.services.ai.tools.content_edit import load_editable, save
from src.services.ai.tools.library import _media_ref
from src.services.courses.transfer.library_media import library_refs
from src.services.media.media import authorize_media_file, create_media


class LibraryUpload(BaseModel):
    model_config = ConfigDict(strict=True, extra="forbid")

    name: str = Field(min_length=1, max_length=200)
    kind: Literal["image", "audio", "pdf", "video"]
    url: str = Field(
        min_length=9,
        max_length=2048,
        description="Direct public HTTPS file URL without credentials, query or fragment.",
    )
    sha256: str = Field(pattern=r"^[0-9a-f]{64}$")
    public: bool = Field(
        default=False, description="Allow anonymous file access at the Library root."
    )

    @field_validator("name")
    @classmethod
    def display_name(cls, value: str) -> str:
        if not value.strip() or not value.isprintable():
            raise ValueError("Enter a visible single-line Library name.")
        return value.strip()

    @field_validator("url")
    @classmethod
    def public_https(cls, value: str) -> str:
        content_assets.check_public_https(value)
        return value


class LibraryAttachment(BaseModel):
    model_config = ConfigDict(strict=True, extra="forbid")

    course_uuid: str = Field(pattern=r"^course_[a-zA-Z0-9_-]+$", max_length=100)
    activity_uuid: str = Field(pattern=r"^activity_[a-zA-Z0-9_-]+$", max_length=100)
    media_uuid: str = Field(pattern=r"^media_[a-zA-Z0-9_-]+$", max_length=100)
    expected_version: int = Field(
        ge=1, description="Version from get_activity_content."
    )


async def _upload(ctx: ToolContext, p: LibraryUpload) -> dict:
    # Native create_media commits the media before filing it. Verify root filing
    # and organisation-specific create rights before fetching a single byte.
    await require_org_role_permission(
        resolve_acting_user_id(ctx.user),
        ctx.org.id,
        ctx.db_session,
        "media",
        "action_create",
    )
    await require_org_create_permission(ctx.user, ctx.org.id, ctx.db_session, "folders")
    for placeholder in ("media_x", "folder_x"):
        await check_resource_access(
            ctx.request, ctx.db_session, ctx.user, placeholder, AccessAction.CREATE
        )
    if isinstance(ctx.user, APITokenUser):
        require_token_right(ctx.user, "folders", "action_update")
        require_token_right(ctx.user, "media", "action_read")

    fetched = await content_assets.fetch(p.url, p.kind, public_https=True)
    try:
        digest = await anyio.to_thread.run_sync(
            hashlib.file_digest, fetched.file, "sha256"
        )
        if digest.hexdigest() != p.sha256:
            raise HTTPException(400, "File SHA-256 mismatch. Nothing was uploaded.")
        fetched.file.seek(0)
        upload = UploadFile(
            file=fetched.file,
            filename=f"{p.kind}.{fetched.ext}",
            size=fetched.size,
            headers=Headers({"content-type": fetched.mime}),
        )
        try:
            media = await create_media(
                ctx.request,
                MediaCreate(
                    name=p.name,
                    org_id=ctx.org.id,
                    public=p.public,
                    media_type=MediaTypeEnum.UPLOAD,
                ),
                ctx.user,
                ctx.db_session,
                file=upload,
            )
        except Exception:
            raise ToolDenied(
                "library_upload_unconfirmed",
                "Library upload or placement could not be confirmed. Check list_media before retrying.",
            ) from None
    finally:
        fetched.file.close()
    return results.changed(
        "Uploaded a reusable Library file.", media=_media_ref(media), sha256=p.sha256
    )


async def _attach(ctx: ToolContext, p: LibraryAttachment) -> dict:
    page, _ = await load_editable(ctx, p.activity_uuid, p.expected_version)
    if (
        page.course.course_uuid != p.course_uuid
        or page.activity.course_id != page.course.id
    ):
        raise HTTPException(404, "Lesson not found in this course.")
    if page.activity.activity_sub_type != ActivitySubTypeEnum.SUBTYPE_DYNAMIC_PAGE:
        raise HTTPException(400, "Select a dynamic lesson page.")
    # A managed reference would turn off native file serving for *every*
    # existing use of this media. Managed files need release-scoped delivery.
    if page.course.studytomy_managed:
        raise HTTPException(
            409, "Use the managed course release workflow for this lesson."
        )
    await refs.load(ctx, "media", p.media_uuid)
    media, public = await authorize_media_file(
        ctx.request, p.media_uuid, ctx.user, ctx.db_session
    )
    if media.media_type != MediaTypeEnum.UPLOAD:
        raise HTTPException(400, "Select an uploaded Library file.")
    if page.course.public and not public:
        raise HTTPException(
            403, "A public course requires a publicly readable Library file."
        )
    try:
        doc_ops.check_loadable(page.activity.content)
    except ValueError as error:
        raise HTTPException(409, str(error)) from None
    doc = deepcopy(page.activity.content)
    if p.media_uuid in library_refs(doc):
        raise HTTPException(409, "This Library file is already attached to the lesson.")
    # The approval prompt names the file. Only request it after the caller's
    # read permission, including folder restrictions, has been established.
    require_approval(ctx, "Attaching a Library file requires approval.")
    # Never cache storage paths, arbitrary URLs, or private metadata on a page.
    # An authenticated viewer refreshes the snapshot through the media service.
    snapshot = {"media_type": "UPLOAD"}
    if public:
        snapshot.update(
            name=media.name,
            file_format=media.file_format,
            file_size=media.file_size,
            file_mime=EXT_TO_CANONICAL_MIME.get(f".{media.file_format}".lower()),
        )
    path = [len(doc["content"])]
    doc["content"].append(
        {
            "type": "blockLibrary",
            "attrs": {
                "resourceType": "media",
                "resourceUuid": media.media_uuid,
                "snapshot": snapshot,
                "display": "inline",
            },
        }
    )
    before, after, undo = await save(ctx, page, doc)
    return results.changed(
        "Attached a Library file to the lesson.",
        activity=await page.ref(ctx),
        block={"type": "blockLibrary", "path": path, "media_uuid": media.media_uuid},
        version_before=before,
        version_after=after,
        undo=undo,
    )


SPECS = [
    ToolSpec(
        name="upload_library_file",
        title="Upload a Library file",
        description=(
            "Store an image (15 MiB), audio (30 MiB), PDF (50 MiB) or video (200 MiB) "
            "from a direct public HTTPS URL at the Library root. Verify its SHA-256. "
            "Defaults to members only. Returns a media UUID for reuse with attach_library_file."
        ),
        params_model=LibraryUpload,
        execute=_upload,
        tier=ActionTier.CREATE,
        rights_bucket="media",
        access_action=AccessAction.CREATE,
        target_kind="media",
        open_world=True,
        approval=True,
        audit_arguments=False,
        summarize=lambda p: (
            f"Fetch {p.kind} from {urlsplit(p.url).hostname} and add {p.name} "
            f"to the Library root as {'public' if p.public else 'members only'}."
        ),
    ),
    ToolSpec(
        name="attach_library_file",
        title="Attach a Library file",
        description=(
            "Append one existing file from list_media to a dynamic lesson as a reusable "
            "Library reference. Retain current file permissions. Public courses require "
            "public files. Use the release workflow for managed courses."
        ),
        params_model=LibraryAttachment,
        execute=_attach,
        tier=ActionTier.EDIT,
        rights_bucket="activities",
        access_action=AccessAction.UPDATE,
        target_kind="activity",
        target_param="activity_uuid",
        approval_in_call=True,
        audit_arguments=False,
        summarize=lambda p: (
            f"Attach {p.media_uuid} to {p.activity_uuid} in {p.course_uuid} "
            f"at version {p.expected_version}. Students may see the change immediately."
        ),
    ),
]
