from typing import Literal, Optional
import asyncio
from io import BytesIO
import json
import logging
import re
import warnings
from src.db.courses.courses import Course
from src.db.organizations import Organization

from pydantic import BaseModel
from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession
from src.db.courses.chapters import Chapter
from src.db.courses.activities import (
    Activity,
    ActivityRead,
    ActivitySubTypeEnum,
    ActivityTypeEnum,
)
from src.db.courses.chapter_activities import ChapterActivity
from src.db.courses.course_chapters import CourseChapter
from src.db.users import AnonymousUser, PublicUser
from src.services.courses.activities.uploads.videos import upload_video
from fastapi import HTTPException, status, UploadFile, Request
from uuid import uuid4
from datetime import datetime
from src.security.rbac import check_resource_access, AccessAction
from src.services.courses.activities.activities import keep_server_owned_metadata
from src.services.ai.rag.queue import index_activity
from src.services.courses.activities.utils import track_activity_created

logger = logging.getLogger(__name__)

MAX_VIDEO_THUMBNAIL_BYTES = 10 * 1024 * 1024
MAX_VIDEO_THUMBNAIL_DIMENSION = 4096
MAX_VIDEO_THUMBNAIL_PIXELS = 16_000_000
_VIDEO_THUMBNAIL_FILENAME_RE = re.compile(r"^thumbnail-[0-9a-f]{32}\.(?:jpg|png)$")


def normalize_video_thumbnail(raw: bytes) -> tuple[bytes, str]:
    """Decode and re-encode one bounded raster poster, dropping source metadata."""
    from PIL import Image, ImageOps, UnidentifiedImageError

    if not raw or len(raw) > MAX_VIDEO_THUMBNAIL_BYTES:
        raise ValueError("Thumbnail must be between 1 byte and 10 MiB")

    try:
        with warnings.catch_warnings():
            warnings.simplefilter("error", Image.DecompressionBombWarning)
            with Image.open(BytesIO(raw)) as source:
                if source.format not in {"JPEG", "PNG", "WEBP"}:
                    raise ValueError("Use a JPEG, PNG, or WebP thumbnail")
                if getattr(source, "n_frames", 1) != 1:
                    raise ValueError("Animated thumbnails are not supported")
                if (
                    source.width < 1
                    or source.height < 1
                    or source.width > MAX_VIDEO_THUMBNAIL_DIMENSION
                    or source.height > MAX_VIDEO_THUMBNAIL_DIMENSION
                    or source.width * source.height > MAX_VIDEO_THUMBNAIL_PIXELS
                ):
                    raise ValueError("Thumbnail dimensions exceed the supported limit")
                source.load()
                oriented = ImageOps.exif_transpose(source)
                has_alpha = "A" in oriented.getbands() or "transparency" in oriented.info
                mode = "RGBA" if has_alpha else "RGB"
                pixels = oriented.convert(mode)
                # Create a fresh image so EXIF, ICC, comments, and other untrusted
                # source metadata are not copied into the stored poster.
                clean = Image.new(mode, pixels.size)
                clean.paste(pixels)
                output = BytesIO()
                if has_alpha:
                    clean.save(output, format="PNG", optimize=True)
                    extension = "png"
                else:
                    clean.save(output, format="JPEG", quality=86, optimize=True)
                    extension = "jpg"
                normalized = output.getvalue()
                if len(normalized) > MAX_VIDEO_THUMBNAIL_BYTES:
                    raise ValueError("Normalized thumbnail exceeds the 10 MiB limit")
                return normalized, extension
    except (Image.DecompressionBombError, Image.DecompressionBombWarning, UnidentifiedImageError, OSError) as error:
        raise ValueError("Thumbnail is not a safe, readable raster image") from error


async def create_video_activity(
    request: Request,
    name: str,
    chapter_id: int,
    current_user: PublicUser,
    db_session: AsyncSession,
    video_file: UploadFile | None = None,
    details: str = "{}",
    extra_metadata: Optional[dict] = None,
):
    # get chapter_id
    statement = select(Chapter).where(Chapter.id == chapter_id)
    chapter = (await db_session.execute(statement)).scalars().first()

    # convert details to dict
    details = json.loads(details)

    if not chapter:
        raise HTTPException(
            status_code=404,
            detail="Chapter not found",
        )

    statement = select(CourseChapter).where(CourseChapter.chapter_id == chapter_id)
    coursechapter = (await db_session.execute(statement)).scalars().first()

    if not coursechapter:
        raise HTTPException(
            status_code=404,
            detail="CourseChapter not found",
        )

    # Get course_uuid for RBAC check
    statement = select(Course).where(Course.id == coursechapter.course_id)
    course = (await db_session.execute(statement)).scalars().first()

    if not course:
        raise HTTPException(
            status_code=404,
            detail="Course not found",
        )

    # RBAC check
    await check_resource_access(
        request, db_session, current_user, course.course_uuid, AccessAction.CREATE
    )

    # Get org_uuid
    statement = select(Organization).where(Organization.id == coursechapter.org_id)
    organization = (await db_session.execute(statement)).scalars().first()

    # generate activity_uuid
    activity_uuid = str(f"activity_{uuid4()}")

    # check if video_file is not None
    if not video_file:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Video : No video file provided",
        )

    if video_file.content_type not in ["video/mp4", "video/webm"]:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT, detail="Video : Wrong video format"
        )

    if not video_file.filename:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Video : No video file provided",
        )

    # Upload video first to get safe filename
    saved_filename = None
    if video_file and organization and course:
        saved_filename = await upload_video(
            video_file,
            activity_uuid,
            organization.org_uuid,
            course.course_uuid,
        )

    activity_object = Activity(
        name=name,
        activity_type=ActivityTypeEnum.TYPE_VIDEO,
        activity_sub_type=ActivitySubTypeEnum.SUBTYPE_VIDEO_HOSTED,
        activity_uuid=activity_uuid,
        org_id=coursechapter.org_id,
        course_id=coursechapter.course_id,
        content={
            "filename": saved_filename or "video",
            "activity_uuid": activity_uuid,
        },
        details=details if isinstance(details, dict) else json.loads(details),
        creation_date=str(datetime.now()),
        update_date=str(datetime.now()),
        extra_metadata=extra_metadata and keep_server_owned_metadata(extra_metadata, None),
    )

    # create activity
    activity = Activity.model_validate(activity_object)
    db_session.add(activity)
    await db_session.commit()
    await db_session.refresh(activity)

    # Find the last activity order in the chapter
    statement = (
        select(ChapterActivity)
        .where(ChapterActivity.chapter_id == chapter.id)
        .order_by(ChapterActivity.order)  # type: ignore
    )
    chapter_activities = (await db_session.execute(statement)).scalars().all()
    last_order = chapter_activities[-1].order if chapter_activities else 0
    to_be_used_order = last_order + 1

    # update chapter
    chapter_activity_object = ChapterActivity(
        chapter_id=chapter.id,  # type: ignore
        activity_id=activity.id,  # type: ignore
        course_id=coursechapter.course_id,
        org_id=coursechapter.org_id,
        creation_date=str(datetime.now()),
        update_date=str(datetime.now()),
        order=to_be_used_order,
    )

    # Insert ChapterActivity link in DB
    db_session.add(chapter_activity_object)
    await db_session.commit()
    await db_session.refresh(chapter_activity_object)
    index_activity(activity.id, transcribe=True)
    await track_activity_created(activity, course, current_user)

    # Kick off HLS transcoding (no-op unless LEARNHOUSE_HLS_ENABLED). The MP4 is
    # served as the fallback until HLS is ready.
    try:
        from src.services.utils.hls_jobs import enqueue as enqueue_hls
        enqueue_hls(activity.activity_uuid)
    except Exception:
        logger.exception("Failed to enqueue HLS transcode for %s", activity.activity_uuid)

    return ActivityRead.model_validate(activity)


class ExternalVideo(BaseModel):
    name: str
    uri: str
    type: Literal["youtube", "vimeo"]
    chapter_id: int
    details: str = "{}"
    extra_metadata: Optional[dict] = None


class ExternalVideoInDB(BaseModel):
    activity_id: int


async def create_external_video_activity(
    request: Request,
    current_user: PublicUser | AnonymousUser,
    data: ExternalVideo,
    db_session: AsyncSession,
):
    # get chapter_id
    statement = select(Chapter).where(Chapter.id == data.chapter_id)
    chapter = (await db_session.execute(statement)).scalars().first()

    if not chapter:
        raise HTTPException(
            status_code=404,
            detail="Chapter not found",
        )

    statement = select(CourseChapter).where(CourseChapter.chapter_id == data.chapter_id)
    coursechapter = (await db_session.execute(statement)).scalars().first()

    if not coursechapter:
        raise HTTPException(
            status_code=404,
            detail="CourseChapter not found",
        )

    # Get course_uuid for RBAC check
    statement = select(Course).where(Course.id == coursechapter.course_id)
    course = (await db_session.execute(statement)).scalars().first()

    if not course:
        raise HTTPException(
            status_code=404,
            detail="Course not found",
        )

    # RBAC check
    await check_resource_access(
        request, db_session, current_user, course.course_uuid, AccessAction.CREATE
    )

    # generate activity_uuid
    activity_uuid = str(f"activity_{uuid4()}")

    # convert details to dict
    details = json.loads(data.details)

    activity_object = Activity(
        name=data.name,
        activity_type=ActivityTypeEnum.TYPE_VIDEO,
        activity_sub_type=ActivitySubTypeEnum.SUBTYPE_VIDEO_YOUTUBE,
        activity_uuid=activity_uuid,
        course_id=coursechapter.course_id,
        org_id=coursechapter.org_id,
        content={
            "uri": data.uri,
            "type": data.type,
            "activity_uuid": activity_uuid,
        },
        details=details,
        creation_date=str(datetime.now()),
        update_date=str(datetime.now()),
        extra_metadata=data.extra_metadata and keep_server_owned_metadata(data.extra_metadata, None),
    )

    # create activity
    activity = Activity.model_validate(activity_object)
    db_session.add(activity)
    await db_session.commit()
    await db_session.refresh(activity)

    # Find the last activity order in the chapter
    statement = (
        select(ChapterActivity)
        .where(ChapterActivity.chapter_id == coursechapter.chapter_id)
        .order_by(ChapterActivity.order)  # type: ignore
    )
    chapter_activities = (await db_session.execute(statement)).scalars().all()
    last_order = chapter_activities[-1].order if chapter_activities else 0
    to_be_used_order = last_order + 1

    # update chapter
    chapter_activity_object = ChapterActivity(
        chapter_id=coursechapter.chapter_id,  # type: ignore
        activity_id=activity.id,  # type: ignore
        course_id=coursechapter.course_id,
        org_id=coursechapter.org_id,
        creation_date=str(datetime.now()),
        update_date=str(datetime.now()),
        order=to_be_used_order,
    )

    # Insert ChapterActivity link in DB
    db_session.add(chapter_activity_object)
    await db_session.commit()
    index_activity(activity.id)
    await track_activity_created(activity, course, current_user)

    return ActivityRead.model_validate(activity)


async def update_video_activity(
    request: Request,
    activity_uuid: str,
    current_user: PublicUser | AnonymousUser,
    db_session: AsyncSession,
    name: Optional[str] = None,
    video_file: UploadFile | None = None,
    details: Optional[str] = None,
) -> ActivityRead:
    statement = select(Activity).where(Activity.activity_uuid == activity_uuid)
    activity = (await db_session.execute(statement)).scalars().first()

    if not activity:
        raise HTTPException(status_code=404, detail="Activity not found")

    statement = select(Course).where(Course.id == activity.course_id)
    course = (await db_session.execute(statement)).scalars().first()

    if not course:
        raise HTTPException(status_code=404, detail="Course not found")

    await check_resource_access(
        request, db_session, current_user, course.course_uuid, AccessAction.UPDATE
    )

    replaced_thumbnail_filename = None
    if name is not None:
        activity.name = name

    if details:
        activity.details = json.loads(details)

    if video_file and video_file.filename:
        if video_file.content_type not in ["video/mp4", "video/webm"]:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Video : Wrong video format",
            )

        statement = select(Organization).where(Organization.id == activity.org_id)
        organization = (await db_session.execute(statement)).scalars().first()

        if organization and course:
            saved_filename = await upload_video(
                video_file,
                activity_uuid,
                organization.org_uuid,
                course.course_uuid,
            )
            new_content = dict(activity.content) if activity.content else {}
            if new_content.get("filename") != saved_filename:
                from src.services.courses.activities.caption_storage import invalidate_replaced_video_captions

                activity.extra_metadata = invalidate_replaced_video_captions(activity.extra_metadata)
                thumbnail_meta = dict(activity.extra_metadata or {})
                stored_thumbnail = thumbnail_meta.pop("studytomy_video_thumbnail", None)
                if isinstance(stored_thumbnail, dict):
                    replaced_thumbnail_filename = stored_thumbnail.get("filename")
                activity.extra_metadata = thumbnail_meta or None
                from sqlalchemy.orm.attributes import flag_modified

                flag_modified(activity, "extra_metadata")
            new_content["filename"] = saved_filename
            activity.content = new_content
            from sqlalchemy.orm.attributes import flag_modified

            flag_modified(activity, "content")

    activity.update_date = str(datetime.now())
    db_session.add(activity)
    await db_session.commit()
    await db_session.refresh(activity)
    if isinstance(replaced_thumbnail_filename, str):
        try:
            from src.services.courses.transfer.storage_utils import delete_storage_file

            key = _video_thumbnail_asset_key(
                organization.org_uuid, course.course_uuid, activity_uuid,
                replaced_thumbnail_filename,
            )
            await asyncio.to_thread(delete_storage_file, key)
        except Exception:
            logger.exception("Replaced private video thumbnail cleanup failed")
    index_activity(activity.id, transcribe=video_file is not None)

    return ActivityRead.model_validate(activity)


# --------------------------------------------------------------------------
# AI closed captions
# --------------------------------------------------------------------------

_CAPTION_LANG_RE = re.compile(r"^[A-Za-z0-9-]{2,20}$")
MAX_CAPTION_LANGUAGES = 15


class CaptionLanguageIn(BaseModel):
    code: str
    label: Optional[str] = None


class CaptionsConfigIn(BaseModel):
    enabled: bool = True
    # "auto" = let the model detect the spoken language, or a specific code.
    source_language: str = "auto"
    languages: list[CaptionLanguageIn] = []


async def configure_captions(
    request: Request,
    activity_uuid: str,
    current_user: PublicUser | AnonymousUser,
    db_session: AsyncSession,
    config: CaptionsConfigIn,
) -> dict:
    """Persist AI-caption settings on a hosted-video activity and (when enabled)
    enqueue generation. Instructor must have UPDATE rights on the course.

    Languages may be any of the platform's available languages OR custom
    additions; any well-formed BCP-47-ish code is accepted (the model can
    translate to it). Returns the stored `captions` metadata block.
    """
    activity = (
        await db_session.execute(select(Activity).where(Activity.activity_uuid == activity_uuid).with_for_update())
    ).scalars().first()
    if not activity:
        raise HTTPException(status_code=404, detail="Activity not found")
    if activity.activity_sub_type != ActivitySubTypeEnum.SUBTYPE_VIDEO_HOSTED:
        raise HTTPException(status_code=400, detail="Captions are only available for hosted videos")

    course = (
        await db_session.execute(select(Course).where(Course.id == activity.course_id))
    ).scalars().first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    await check_resource_access(
        request, db_session, current_user, course.course_uuid, AccessAction.UPDATE
    )

    meta = dict(activity.extra_metadata or {})
    captions = dict(meta.get("captions") or {})
    manual = [
        track for track in captions.get("languages") or []
        if isinstance(track, dict) and track.get("source") == "upload"
    ]
    # A configured AI language must not replace an authored track.
    seen = {track["code"].lower() for track in manual if isinstance(track.get("code"), str)}
    if not config.enabled:
        manual = [track for track in manual if track.get("status") == "ready"]
    langs: list[dict] = []
    for lang in config.languages:
        code = (lang.code or "").strip()
        if not _CAPTION_LANG_RE.match(code):
            raise HTTPException(status_code=400, detail=f"Invalid language code: {lang.code!r}")
        if code.lower() in seen:
            continue
        seen.add(code.lower())
        langs.append({"code": code, "label": (lang.label or code).strip(), "status": "queued"})
    if len(langs) + len(manual) > MAX_CAPTION_LANGUAGES:
        raise HTTPException(status_code=400, detail=f"At most {MAX_CAPTION_LANGUAGES} languages")
    src = (config.source_language or "auto").strip()
    if src != "auto" and not _CAPTION_LANG_RE.match(src):
        raise HTTPException(status_code=400, detail="Invalid source language code")
    if config.enabled and not langs and not manual:
        raise HTTPException(status_code=400, detail="Choose at least one caption language")

    # Feature + credit pre-check for immediate feedback (the job re-checks + meters).
    if config.enabled and langs:
        from src.security.features_utils.usage import (
            check_feature_enabled,
            get_ai_credits_summary,
        )
        from src.security.auth import resolve_acting_user_id
        from src.services.security.rate_limiting import enforce_ai_rate_limit

        await check_feature_enabled("ai", activity.org_id, db_session)
        # Each enabled save can enqueue a paid transcription job
        enforce_ai_rate_limit(resolve_acting_user_id(current_user), activity.org_id)
        summary = await get_ai_credits_summary(activity.org_id, db_session)
        remaining = summary.get("remaining_credits")
        if isinstance(remaining, (int, float)) and remaining != -1 and remaining <= 0:
            raise HTTPException(status_code=402, detail="No AI credits remaining")

    from sqlalchemy.orm.attributes import flag_modified

    captions.update({
        "enabled": config.enabled or bool(manual),
        "auto_generate": True,
        "source_language": src,
        "languages": [*manual, *(langs if config.enabled else [])] if manual else langs,
        "status": "queued" if (config.enabled and langs) else ("ready" if manual else "idle"),
        "error": None,
        "updated_at": str(datetime.now()),
    })
    meta["captions"] = captions
    activity.extra_metadata = meta
    flag_modified(activity, "extra_metadata")
    db_session.add(activity)
    await db_session.commit()

    if config.enabled and langs:
        try:
            from src.services.utils.caption_jobs import enqueue as enqueue_captions
            enqueue_captions(activity_uuid)
        except Exception:
            logging.getLogger(__name__).exception(
                "Failed to enqueue captions for %s", activity_uuid
            )

    return captions


class ChapterIn(BaseModel):
    start: float
    title: str


class ChaptersIn(BaseModel):
    items: list[ChapterIn] = []


async def _load_video_for_update(
    request: Request,
    activity_uuid: str,
    current_user: PublicUser | AnonymousUser,
    db_session: AsyncSession,
    *,
    for_update: bool = False,
) -> Activity:
    """The hosted-video activity, after checking UPDATE rights on its course."""
    statement = select(Activity).where(Activity.activity_uuid == activity_uuid)
    if for_update:
        statement = statement.with_for_update().execution_options(populate_existing=True)
    activity = (await db_session.execute(statement)).scalars().first()
    if not activity:
        raise HTTPException(status_code=404, detail="Activity not found")
    if activity.activity_sub_type != ActivitySubTypeEnum.SUBTYPE_VIDEO_HOSTED:
        raise HTTPException(status_code=400, detail="This action is only available for hosted videos")
    course = (
        await db_session.execute(select(Course).where(Course.id == activity.course_id))
    ).scalars().first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    if for_update:
        # upload_video_thumbnail releases the transaction during storage I/O.
        # The org-auth helper memoizes positive membership rows on the session;
        # rollback expires ORM instances, and a mid-upload revocation must not
        # reuse that cached membership for the post-I/O authorization check.
        membership_cache = getattr(db_session, "_user_org_cache", None)
        if membership_cache is not None:
            membership_cache.clear()
    await check_resource_access(
        request,
        db_session,
        current_user,
        course.course_uuid,
        AccessAction.UPDATE,
        # Thumbnail storage runs outside the database transaction. The locked
        # read after that I/O must observe membership changes that happened
        # during the upload, so it cannot reuse the request's earlier RBAC
        # decision cache.
        reuse_request_cache=not for_update,
    )
    return activity


def _video_thumbnail_asset_key(org_uuid: str, course_uuid: str, activity_uuid: str, filename: str) -> str:
    if not _VIDEO_THUMBNAIL_FILENAME_RE.fullmatch(filename):
        raise HTTPException(status_code=409, detail="Stored video thumbnail metadata is invalid")
    return (
        f"content/orgs/{org_uuid}/courses/{course_uuid}/activities/{activity_uuid}"
        f"/video/{filename}"
    )


async def upload_video_thumbnail(
    request: Request,
    activity_uuid: str,
    current_user: PublicUser,
    db_session: AsyncSession,
    thumbnail_file: UploadFile,
) -> dict:
    """Replace the private poster for a hosted video after a revision recheck."""
    from sqlalchemy.orm.attributes import flag_modified
    from src.services.courses.transfer.storage_utils import delete_storage_file, write_file_content

    activity = await _load_video_for_update(request, activity_uuid, current_user, db_session)
    if not (activity.content or {}).get("filename"):
        raise HTTPException(status_code=409, detail="Upload the video before adding a thumbnail")
    course = await db_session.get(Course, activity.course_id)
    organization = await db_session.get(Organization, activity.org_id)
    if course is None or organization is None or course.org_id != organization.id:
        raise HTTPException(status_code=404, detail="Video scope not found")

    snapshot = (
        activity.id,
        activity.course_id,
        activity.org_id,
        activity.current_version or 1,
        (activity.content or {}).get("filename"),
        course.course_uuid,
        organization.org_uuid,
    )
    await db_session.rollback()
    try:
        raw = await thumbnail_file.read(MAX_VIDEO_THUMBNAIL_BYTES + 1)
        normalized, extension = await asyncio.to_thread(normalize_video_thumbnail, raw)
    except ValueError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error

    generation = uuid4().hex
    filename = f"thumbnail-{generation}.{extension}"
    asset_key = _video_thumbnail_asset_key(
        snapshot[6], snapshot[5], activity_uuid, filename
    )
    if not await asyncio.to_thread(write_file_content, asset_key, normalized):
        await asyncio.to_thread(delete_storage_file, asset_key)
        raise HTTPException(status_code=503, detail="Private file storage is unavailable")

    try:
        activity = await _load_video_for_update(
            request, activity_uuid, current_user, db_session, for_update=True
        )
        current_course = await db_session.get(Course, activity.course_id)
        current_org = await db_session.get(Organization, activity.org_id)
        current_video = (activity.content or {}).get("filename")
        if (
            activity.id != snapshot[0]
            or activity.course_id != snapshot[1]
            or activity.org_id != snapshot[2]
            or (activity.current_version or 1) != snapshot[3]
            or current_video != snapshot[4]
            or current_course is None
            or current_org is None
            or current_course.course_uuid != snapshot[5]
            or current_org.org_uuid != snapshot[6]
            or current_course.org_id != current_org.id
        ):
            raise HTTPException(status_code=409, detail="The video changed during thumbnail upload. Retry.")

        metadata = dict(activity.extra_metadata or {})
        previous_meta = metadata.get("studytomy_video_thumbnail")
        previous = previous_meta.get("filename") if isinstance(previous_meta, dict) else None
        metadata["studytomy_video_thumbnail"] = {"filename": filename}
        activity.extra_metadata = metadata
        activity.update_date = str(datetime.now())
        flag_modified(activity, "extra_metadata")
        db_session.add(activity)
    except HTTPException:
        await db_session.rollback()
        await asyncio.to_thread(delete_storage_file, asset_key)
        raise
    except Exception:
        await db_session.rollback()
        await asyncio.to_thread(delete_storage_file, asset_key)
        raise

    # A commit error can be an acknowledgement failure after the database has
    # committed. Keep the new object in that uncertain case rather than risk
    # deleting the poster now referenced by the row.
    await db_session.commit()

    if isinstance(previous, str) and previous != filename:
        try:
            previous_key = _video_thumbnail_asset_key(
                snapshot[6], snapshot[5], activity_uuid, previous
            )
            await asyncio.to_thread(delete_storage_file, previous_key)
        except Exception:
            logger.exception("Old private video thumbnail cleanup failed")
    return {"filename": filename}


async def remove_video_thumbnail(
    request: Request,
    activity_uuid: str,
    current_user: PublicUser,
    db_session: AsyncSession,
) -> dict:
    """Remove the metadata reference before deleting the private poster object."""
    from sqlalchemy.orm.attributes import flag_modified
    from src.services.courses.transfer.storage_utils import delete_storage_file

    activity = await _load_video_for_update(
        request, activity_uuid, current_user, db_session, for_update=True
    )
    course = await db_session.get(Course, activity.course_id)
    organization = await db_session.get(Organization, activity.org_id)
    if course is None or organization is None or course.org_id != organization.id:
        raise HTTPException(status_code=404, detail="Video scope not found")

    metadata = dict(activity.extra_metadata or {})
    existing = metadata.pop("studytomy_video_thumbnail", None)
    filename = existing.get("filename") if isinstance(existing, dict) else None
    activity.extra_metadata = metadata or None
    activity.update_date = str(datetime.now())
    flag_modified(activity, "extra_metadata")
    db_session.add(activity)
    await db_session.commit()

    if isinstance(filename, str):
        try:
            key = _video_thumbnail_asset_key(
                organization.org_uuid, course.course_uuid, activity_uuid, filename
            )
            await asyncio.to_thread(delete_storage_file, key)
        except Exception:
            logger.exception("Private video thumbnail cleanup failed")
    return {"removed": True}


async def upload_caption_track(
    request: Request,
    activity_uuid: str,
    current_user: PublicUser,
    db_session: AsyncSession,
    language: str,
    label: str,
    caption_file: UploadFile,
) -> dict:
    from src.services.courses.activities.caption_storage import (
        MAX_UPLOADED_VTT_BYTES,
        caption_directory,
        validate_uploaded_webvtt,
    )
    from src.services.courses.transfer.storage_utils import delete_storage_file, write_file_content

    if not _CAPTION_LANG_RE.fullmatch(language):
        raise HTTPException(status_code=422, detail="Invalid caption language code")
    activity = await _load_video_for_update(request, activity_uuid, current_user, db_session)
    if activity.published:
        raise HTTPException(status_code=409, detail="Upload captions to an unpublished video")
    filename = (activity.content or {}).get("filename")
    if not filename:
        raise HTTPException(status_code=409, detail="Upload the video before adding captions")
    course = await db_session.get(Course, activity.course_id)
    organization = await db_session.get(Organization, activity.org_id)
    if course is None or organization is None or course.org_id != organization.id:
        raise HTTPException(status_code=404, detail="Video scope not found")

    course_id, org_id = course.id, organization.id
    generation = uuid4().hex
    asset_key = (
        f"content/orgs/{organization.org_uuid}/courses/{course.course_uuid}"
        f"/activities/{activity_uuid}/video/{caption_directory(generation)}/{language}.vtt"
    )
    await db_session.rollback()
    try:
        raw = validate_uploaded_webvtt(await caption_file.read(MAX_UPLOADED_VTT_BYTES + 1))
    except ValueError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error

    if not await asyncio.to_thread(write_file_content, asset_key, raw):
        await asyncio.to_thread(delete_storage_file, asset_key)
        raise HTTPException(status_code=503, detail="Caption storage is temporarily unavailable")
    try:
        activity = await _load_video_for_update(request, activity_uuid, current_user, db_session, for_update=True)
        if (
            activity.published or activity.course_id != course_id or activity.org_id != org_id
            or (activity.content or {}).get("filename") != filename
        ):
            raise HTTPException(status_code=409, detail="The video changed during caption upload. Retry from its draft.")
        metadata = dict(activity.extra_metadata or {})
        captions = dict(metadata.get("captions") or {})
        if captions.get("status") in {"queued", "processing"}:
            raise HTTPException(status_code=409, detail="Wait for automatic caption generation to finish")
        languages = [
            track for track in captions.get("languages") or []
            if isinstance(track, dict) and str(track.get("code", "")).lower() != language.lower()
        ]
        if len(languages) >= MAX_CAPTION_LANGUAGES:
            raise HTTPException(status_code=409, detail=f"At most {MAX_CAPTION_LANGUAGES} caption languages")
        languages.append({
            "code": language, "label": label.strip() or language, "status": "ready", "source": "upload",
            "storage_generation": generation, "storage_filename": filename,
        })
        captions.update(enabled=True, languages=languages, updated_at=str(datetime.now()))
        if not captions.get("auto_generate"):
            captions.update(status="ready", error=None)
        activity.extra_metadata = {**metadata, "captions": captions}
        db_session.add(activity)
    except HTTPException:
        await db_session.rollback()
        await asyncio.to_thread(delete_storage_file, asset_key)
        raise
    # Retain the staged file on a commit error because acknowledgement may be lost.
    await db_session.commit()
    return captions


async def _store_chapters(activity: Activity, db_session: AsyncSession, chapters: dict) -> dict:
    from sqlalchemy.orm.attributes import flag_modified

    meta = dict(activity.extra_metadata or {})
    current = dict(meta.get("chapters") or {})
    current.update(chapters)
    current["updated_at"] = str(datetime.now())
    meta["chapters"] = current
    activity.extra_metadata = meta
    flag_modified(activity, "extra_metadata")
    db_session.add(activity)
    await db_session.commit()
    return current


async def request_chapters_generation(
    request: Request,
    activity_uuid: str,
    current_user: PublicUser | AnonymousUser,
    db_session: AsyncSession,
) -> dict:
    """Validate and mark a hosted video for AI chapter generation from its
    captions. The caller runs ``chapter_jobs.generate_activity_chapters``
    afterwards. Returns the stored `chapters` metadata block."""
    activity = await _load_video_for_update(request, activity_uuid, current_user, db_session)

    from src.services.utils.chapter_jobs import pick_caption_language

    if not pick_caption_language((activity.extra_metadata or {}).get("captions") or {}):
        raise HTTPException(status_code=400, detail="Generate captions for this video first")

    from src.security.features_utils.usage import (
        check_feature_enabled,
        get_ai_credits_summary,
    )
    from src.security.auth import resolve_acting_user_id
    from src.services.security.rate_limiting import enforce_ai_rate_limit

    await check_feature_enabled("ai", activity.org_id, db_session)
    enforce_ai_rate_limit(resolve_acting_user_id(current_user), activity.org_id)
    summary = await get_ai_credits_summary(activity.org_id, db_session)
    remaining = summary.get("remaining_credits")
    if isinstance(remaining, (int, float)) and remaining != -1 and remaining <= 0:
        raise HTTPException(status_code=402, detail="No AI credits remaining")

    return await _store_chapters(activity, db_session, {"status": "queued", "error": None})


async def save_chapters(
    request: Request,
    activity_uuid: str,
    current_user: PublicUser | AnonymousUser,
    db_session: AsyncSession,
    payload: ChaptersIn,
) -> dict:
    """Replace a hosted video's chapters with an instructor's edited list. An
    empty list clears them."""
    activity = await _load_video_for_update(request, activity_uuid, current_user, db_session)

    from src.services.ai.chapters import MIN_CHAPTERS, normalize_chapters

    items = normalize_chapters([c.model_dump() for c in payload.items], None)
    if payload.items and not items:
        raise HTTPException(
            status_code=400,
            detail=f"Provide at least {MIN_CHAPTERS} chapters with titles, at least 15 seconds apart",
        )
    return await _store_chapters(
        activity,
        db_session,
        {"status": "ready" if items else "idle", "items": items, "model": None, "error": None},
    )


async def update_external_video_activity(
    request: Request,
    activity_uuid: str,
    current_user: PublicUser | AnonymousUser,
    db_session: AsyncSession,
    uri: Optional[str] = None,
    name: Optional[str] = None,
    details: Optional[str] = None,
) -> ActivityRead:
    statement = select(Activity).where(Activity.activity_uuid == activity_uuid)
    activity = (await db_session.execute(statement)).scalars().first()

    if not activity:
        raise HTTPException(status_code=404, detail="Activity not found")

    statement = select(Course).where(Course.id == activity.course_id)
    course = (await db_session.execute(statement)).scalars().first()

    if not course:
        raise HTTPException(status_code=404, detail="Course not found")

    await check_resource_access(
        request, db_session, current_user, course.course_uuid, AccessAction.UPDATE
    )

    if name is not None:
        activity.name = name

    if uri:
        content = dict(activity.content) if activity.content else {}
        content["uri"] = uri
        activity.content = content
        from sqlalchemy.orm.attributes import flag_modified

        flag_modified(activity, "content")

    if details:
        activity.details = json.loads(details)

    activity.update_date = str(datetime.now())
    db_session.add(activity)
    await db_session.commit()
    await db_session.refresh(activity)
    index_activity(activity.id)

    return ActivityRead.model_validate(activity)


## 🔒 RBAC Utils ##
