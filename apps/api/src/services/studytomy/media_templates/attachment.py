"""Attach a server-rendered educational video as a new managed chapter draft."""

import asyncio
import json
from io import BytesIO
from typing import Annotated
from uuid import uuid4
from zipfile import ZipFile

from fastapi import HTTPException, Request
from pydantic import BaseModel, Field, StringConstraints
from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from src.db.courses.activities import Activity, ActivityCreate, ActivitySubTypeEnum, ActivityTypeEnum
from src.db.courses.chapter_activities import ChapterActivity
from src.db.courses.chapters import Chapter
from src.db.users import PublicUser
from src.security.rbac import AccessAction, ResourceAccessChecker
from src.services.courses.activities.activities import create_activity
from src.services.courses.activities.caption_storage import caption_directory
from src.services.courses.transfer.storage_utils import delete_storage_file, write_file_content
from src.services.studytomy.business_events import append_business_event
from src.services.studytomy.grounding import authorize_draft_material_lesson
from src.services.studytomy.idempotency import claim_idempotency, complete_idempotency
from src.services.studytomy.media_templates import EquivalentFractionsParameters, build_equivalent_fractions_project
from src.services.studytomy.media_templates.render import render_fraction_project
from src.services.studytomy.policies import lock_organization

_OPERATION = "studytomy.media.attach_rendered_video"
_VIDEO = "equivalent-fractions.mp4"
_POSTER = "equivalent-fractions-thumb.png"
_CAPTION = "equivalent-fractions.vtt"


class FractionVideoAttachment(EquivalentFractionsParameters):
    expected_current_version: Annotated[int, Field(strict=True, ge=1)]
    title: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=160)]
    narrate: bool = False


class RenderedVideoDraft(BaseModel):
    activity_uuid: str
    title: str


async def _target_draft(
    db: AsyncSession, request: Request, actor: PublicUser, org_uuid: str, course_uuid: str, lesson_uuid: str,
    version: int, *, locked: bool = False,
) -> tuple[int, int]:
    course, lesson = await authorize_draft_material_lesson(
        db, request, actor, org_uuid, course_uuid, lesson_uuid, lock=locked, fresh_permissions=True,
    )
    if lesson.activity_sub_type != ActivitySubTypeEnum.SUBTYPE_DYNAMIC_PAGE or lesson.current_version != version:
        raise HTTPException(409, "This draft page changed. Reload it before attaching a video.")
    decision = await ResourceAccessChecker(request, db, actor).check_access(course_uuid, AccessAction.CREATE)
    if not decision.allowed:
        raise HTTPException(403, "Course activity creation permission is required.")
    chapters = (await db.exec(
        select(Chapter.id)
        .join(ChapterActivity, ChapterActivity.chapter_id == Chapter.id)
        .where(
            ChapterActivity.activity_id == lesson.id,
            ChapterActivity.course_id == course.id, ChapterActivity.org_id == course.org_id,
            Chapter.course_id == course.id, Chapter.org_id == course.org_id,
        ).limit(2)
    )).all()
    if len(chapters) != 1:
        raise HTTPException(409, "A video can only be attached to a draft page with one chapter.")
    return course.org_id, chapters[0]


async def attach_fraction_video(
    db: AsyncSession, request: Request, actor: PublicUser, org_uuid: str, course_uuid: str, lesson_uuid: str,
    command: FractionVideoAttachment, key: str,
) -> RenderedVideoDraft:
    org_id, chapter_id = await _target_draft(
        db, request, actor, org_uuid, course_uuid, lesson_uuid, command.expected_current_version,
    )
    claim = {
        "org_id": org_id, "actor_user_id": actor.id, "operation": _OPERATION, "idempotency_key": key,
    }
    payload = {**command.model_dump(mode="json"), "course_uuid": course_uuid, "lesson_uuid": lesson_uuid}
    replay = await claim_idempotency(db, **claim, request_payload=payload)
    await db.rollback()
    if replay is not None:
        return RenderedVideoDraft.model_validate(replay.response_projection)

    parameters = EquivalentFractionsParameters(
        numerator=command.numerator, denominator=command.denominator, scale=command.scale,
    )
    project = build_equivalent_fractions_project(
        parameters, activity_uuid=lesson_uuid, activity_version=command.expected_current_version,
    )
    rendered = await render_fraction_project(project, narrate=command.narrate)

    draft_uuid = uuid4()
    activity_uuid = f"activity_{draft_uuid}"
    root = f"content/orgs/{org_uuid}/courses/{course_uuid}/activities/{activity_uuid}/video"
    generation = uuid4().hex
    caption = f"{caption_directory(generation)}/en.vtt"
    staged: list[str] = []
    commit_started = False
    try:
        with ZipFile(BytesIO(rendered)) as archive:
            provenance = json.loads(archive.read("studytomy-media.json"))
            for relative_path, filename in ((_VIDEO, _VIDEO), (_POSTER, _POSTER), (caption, _CAPTION)):
                storage_key = f"{root}/{relative_path}"
                staged.append(storage_key)
                write = asyncio.create_task(asyncio.to_thread(write_file_content, storage_key, archive.read(filename)))
                try:
                    stored = await asyncio.shield(write)
                except asyncio.CancelledError:
                    await write
                    raise
                if not stored:
                    raise HTTPException(503, "The generated media could not be stored. Retry the attachment.")

        async with AsyncSession(bind=db.bind) as fresh:
            await lock_organization(fresh, org_id)
            current_org, current_chapter = await _target_draft(
                fresh, request, actor, org_uuid, course_uuid, lesson_uuid, command.expected_current_version,
                locked=True,
            )
            if current_org != org_id or current_chapter != chapter_id:
                raise HTTPException(409, "The source lesson moved chapters. Reload it before attaching a video.")
            replay = await claim_idempotency(fresh, **claim, request_payload=payload)
            if replay is not None:
                return RenderedVideoDraft.model_validate(replay.response_projection)
            draft = await create_activity(
                request,
                ActivityCreate(
                    chapter_id=chapter_id, name=command.title, published=False,
                    activity_type=ActivityTypeEnum.TYPE_VIDEO,
                    activity_sub_type=ActivitySubTypeEnum.SUBTYPE_VIDEO_HOSTED,
                    content={"filename": _VIDEO, "activity_uuid": activity_uuid},
                ),
                actor, fresh, transactional_draft=True, draft_uuid=draft_uuid,
            )
            record = await fresh.get(Activity, draft.id)
            record.extra_metadata = {
                "studytomy_rendered_media": {**provenance, "poster_filename": _POSTER},
                "captions": {"enabled": True, "status": "ready", "languages": [{
                    "code": "en", "label": "English", "status": "ready", "source": "upload",
                    "storage_generation": generation, "storage_filename": _VIDEO,
                }]},
            }
            fresh.add(record)
            result = RenderedVideoDraft(activity_uuid=activity_uuid, title=command.title)
            await append_business_event(
                fresh, org_id=org_id, actor_user_id=actor.id,
                action=_OPERATION, reason_code="RENDERED_VIDEO_DRAFT_ATTACHED",
                resource_kind="activity", resource_uuid=activity_uuid,
                after_state={"evidence_reference": lesson_uuid, "version": command.expected_current_version},
            )
            await complete_idempotency(
                fresh, **claim, resource_kind="activity", resource_uuid=activity_uuid,
                response_status=201, response_projection=result.model_dump(),
            )
            # Commit errors may be ambiguous. Leave files available if the row committed.
            commit_started = True
            await fresh.commit()
            return result
    finally:
        if not commit_started:
            for storage_key in staged:
                await asyncio.to_thread(delete_storage_file, storage_key)
