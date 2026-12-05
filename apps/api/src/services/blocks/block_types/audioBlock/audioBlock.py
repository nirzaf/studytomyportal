import logging
from datetime import datetime
from uuid import uuid4
from src.db.organizations import Organization
from fastapi import HTTPException, status, UploadFile, Request
from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession
from src.db.courses.activities import Activity
from src.db.courses.blocks import Block, BlockRead, BlockTypeEnum
from src.db.courses.courses import Course
from src.db.users import AnonymousUser, PublicUser
from src.security.org_auth import is_org_member, enforce_org_mfa
from src.security.rbac import check_resource_access, AccessAction
from src.services.courses.activities.access import verify_activity_reader_access
from src.services.blocks.utils.upload_files import upload_file_and_return_file_object
from src.services.ai.rag.queue import index_activity
from src.services.utils.upload_content import delete_content

logger = logging.getLogger(__name__)


async def create_audio_block(
    request: Request, audio_file: UploadFile, activity_uuid: str, db_session: AsyncSession,
    current_user: PublicUser | AnonymousUser = None,
):
    statement = select(Activity).where(Activity.activity_uuid == activity_uuid)
    activity = (await db_session.execute(statement)).scalars().first()

    if not activity:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Activity not found"
        )

    block_type = "audioBlock"

    # get org_uuid
    statement = select(Organization).where(Organization.id == activity.org_id)
    org = (await db_session.execute(statement)).scalars().first()

    if not org:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Organization not found"
        )

    # get course
    statement = select(Course).where(Course.id == activity.course_id)
    course = (await db_session.execute(statement)).scalars().first()

    if not course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Course not found"
        )

    # Require authentication and always enforce UPDATE access. current_user
    # defaults to None, so a guarded check would silently fail open for any
    # caller that omits it; reject None explicitly and let check_resource_access
    # deny anonymous/unauthorized users.
    if current_user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Authentication required"
        )
    await check_resource_access(request, db_session, current_user, course.course_uuid, AccessAction.UPDATE)

    # Snapshot only scalar identifiers before ending the authorization read
    # transaction. File validation and private storage upload can take a while.
    activity_id = activity.id
    activity_org_id = activity.org_id
    activity_course_id = activity.course_id
    org_id = org.id
    org_uuid = org.org_uuid
    course_id = course.id
    course_uuid = course.course_uuid
    if course.org_id != org_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Course not found"
        )
    await db_session.rollback()

    # get block id
    block_uuid = str(f"block_{uuid4()}")

    block_data = None
    try:
        block_data = await upload_file_and_return_file_object(
            request,
            audio_file,
            activity_uuid,
            block_uuid,
            ["mp3", "wav", "ogg", "m4a"],
            block_type,
            org_uuid,
            str(course_uuid),
        )

        # Re-read the ownership chain and recheck authoring access after the
        # upload, before creating a durable block that references the object.
        current_activity = (
            await db_session.execute(
                select(Activity).where(Activity.activity_uuid == activity_uuid)
            )
        ).scalars().first()
        if not current_activity:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Activity not found"
            )
        current_org = (
            await db_session.execute(
                select(Organization).where(Organization.id == current_activity.org_id)
            )
        ).scalars().first()
        current_course = (
            await db_session.execute(
                select(Course).where(Course.id == current_activity.course_id)
            )
        ).scalars().first()
        if (
            not current_org
            or not current_course
            or current_activity.id != activity_id
            or current_activity.org_id != activity_org_id
            or current_activity.course_id != activity_course_id
            or current_org.id != org_id
            or current_org.org_uuid != org_uuid
            or current_course.id != course_id
            or current_course.org_id != org_id
            or current_course.course_uuid != course_uuid
        ):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="The activity changed while uploading audio. Try again.",
            )
        await check_resource_access(
            request, db_session, current_user, current_course.course_uuid, AccessAction.UPDATE
        )
    except BaseException:
        # The uploaded file has no database row yet. Best-effort cleanup keeps
        # failed reauthorization or stale activity state from leaving an orphan.
        try:
            await db_session.rollback()
        except BaseException:
            pass
        if block_data is not None:
            try:
                await delete_content(
                    directory=(
                        f"courses/{course_uuid}/activities/{activity_uuid}/dynamic/"
                        f"blocks/{block_type}/{block_uuid}"
                    ),
                    type_of_dir="orgs",
                    uuid=org_uuid,
                    file_and_format=f"{block_data.file_id}.{block_data.file_format}",
                )
            except BaseException:
                logger.error("Failed to remove an unrecorded audio block upload")
        raise

    # create block
    block = Block(
        activity_id=activity_id if activity_id else 0,
        block_type=BlockTypeEnum.BLOCK_AUDIO,
        content=block_data.model_dump(),
        org_id=org_id if org_id else 0,
        course_id=course_id if course_id else 0,
        block_uuid=block_uuid,
        creation_date=str(datetime.now()),
        update_date=str(datetime.now()),
    )

    # insert block
    db_session.add(block)
    await db_session.commit()
    await db_session.refresh(block)
    index_activity(activity_id, transcribe=True)

    block = BlockRead.model_validate(block)

    return block


async def get_audio_block(
    request: Request, block_uuid: str, current_user: PublicUser | AnonymousUser, db_session: AsyncSession
):
    statement = select(Block).where(Block.block_uuid == block_uuid)
    block = (await db_session.execute(statement)).scalars().first()

    if not block:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Audio file does not exist"
        )

    # SECURITY: enforce RBAC on the owning course so the block UUID does not
    # act as a capability token across organizations.
    activity = (await db_session.execute(
        select(Activity).where(Activity.id == block.activity_id)
    )).scalars().first()
    if not activity:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Audio file does not exist"
        )
    course = (await db_session.execute(
        select(Course).where(Course.id == activity.course_id)
    )).scalars().first()
    if not course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Audio file does not exist"
        )
    await check_resource_access(
        request, db_session, current_user, course.course_uuid, AccessAction.READ
    )

    if not course.public and isinstance(current_user, PublicUser):
        if not await is_org_member(current_user.id, block.org_id, db_session):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have access to this resource",
            )

        # Org-wide two-factor policy, applied after the membership gate.
        await enforce_org_mfa(current_user.id, block.org_id, db_session)  # pragma: no cover - guard mirrors tested call sites; enforce_org_mfa covered centrally

    # The block is activity content: the activity's own gate (drafts,
    # paywall, chapter/activity locks) applies, not just course READ.
    await verify_activity_reader_access(request, activity, course, current_user, db_session)
    return BlockRead.model_validate(block)
