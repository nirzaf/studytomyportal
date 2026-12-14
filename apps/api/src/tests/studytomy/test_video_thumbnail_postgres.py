"""Database-backed acceptance tests for private video posters.

These tests use the opt-in disposable PostgreSQL fixture. They exercise the
real resource access checks, persisted activity metadata, and local private
storage rather than mocking the thumbnail service boundary.
"""

import asyncio
from io import BytesIO
from pathlib import Path
from uuid import uuid4

import pytest
from fastapi import HTTPException, UploadFile
from PIL import Image
from sqlalchemy import delete, select
from starlette.requests import Request

from src.db.courses.activities import (
    Activity,
    ActivityLockType,
    ActivitySubTypeEnum,
    ActivityTypeEnum,
)
from src.db.courses.chapter_activities import ChapterActivity
from src.db.courses.chapters import Chapter
from src.db.courses.course_chapters import CourseChapter
from src.db.courses.courses import Course
from src.db.roles import Role, RoleTypeEnum
from src.db.user_organizations import UserOrganization
from src.db.users import AnonymousUser, PublicUser, User
from src.services.courses.activities.video import (
    remove_video_thumbnail,
    upload_video_thumbnail,
)

pytestmark = pytest.mark.studytomy_postgres


def _request() -> Request:
    # ResourceAccessChecker caches decisions on a Request, as it does for an
    # HTTP request. Each independent reader must get a fresh request object.
    return Request(
        {"type": "http", "method": "GET", "path": "/", "headers": [], "query_string": b""}
    )


def _poster_upload() -> UploadFile:
    image = Image.new("RGB", (32, 24), (24, 96, 144))
    encoded = BytesIO()
    image.save(encoded, format="PNG")
    encoded.seek(0)
    return UploadFile(filename="poster.png", file=encoded)


async def _create_video_rows(postgres_test_rows, token: str):
    """Create a private hosted-video tree with a real org admin and outsider."""
    factory = postgres_test_rows.session_factory
    org_id = postgres_test_rows.org_id
    user_id = postgres_test_rows.user_id
    course_uuid = f"course_thumb_{token}"
    chapter_uuid = f"chapter_thumb_{token}"
    activity_uuid = f"activity_thumb_{token}"
    now = "2026-12-14T00:00:00+00:00"

    async with factory() as session:
        owner_row = await session.get(User, user_id)
        assert owner_row is not None
        outsider_row = User(
            username=f"thumb_out_{token[:12]}",
            first_name="Unrelated",
            last_name="Reader",
            email=f"thumb-out-{token[:12]}@example.com",
            user_uuid=f"thumb-out-{token}",
            creation_date=now,
            update_date=now,
        )
        session.add(outsider_row)
        await session.flush()

        # Core role IDs 1 and 2 are the repository's actual Admin/Maintainer
        # authorization contract. Use Admin in this dedicated test database.
        role = await session.get(Role, 1)
        if role is None:
            role = Role(
                id=1,
                name="Admin",
                org_id=org_id,
                role_type=RoleTypeEnum.TYPE_ORGANIZATION,
                role_uuid=f"role_thumb_{token}",
                rights={},
                creation_date=now,
                update_date=now,
            )
            session.add(role)
            await session.flush()

        session.add(
            UserOrganization(
                user_id=user_id,
                org_id=org_id,
                role_id=1,
                creation_date=now,
                update_date=now,
            )
        )
        course = Course(
            name="Private thumbnail test",
            description="Synthetic acceptance fixture",
            public=False,
            published=True,
            open_to_contributors=False,
            org_id=org_id,
            course_uuid=course_uuid,
            creation_date=now,
            update_date=now,
        )
        session.add(course)
        await session.flush()
        chapter = Chapter(
            name="Video chapter",
            description="",
            org_id=org_id,
            course_id=course.id,
            chapter_uuid=chapter_uuid,
            creation_date=now,
            update_date=now,
        )
        session.add(chapter)
        await session.flush()
        activity = Activity(
            name="Hosted video",
            activity_type=ActivityTypeEnum.TYPE_VIDEO,
            activity_sub_type=ActivitySubTypeEnum.SUBTYPE_VIDEO_HOSTED,
            content={"filename": "lesson.mp4"},
            published=True,
            lock_type=ActivityLockType.PUBLIC,
            org_id=org_id,
            course_id=course.id,
            activity_uuid=activity_uuid,
            current_version=1,
            creation_date=now,
            update_date=now,
        )
        session.add(activity)
        await session.flush()
        session.add_all(
            [
                CourseChapter(
                    order=1,
                    course_id=course.id,
                    chapter_id=chapter.id,
                    org_id=org_id,
                    creation_date=now,
                    update_date=now,
                ),
                ChapterActivity(
                    order=1,
                    chapter_id=chapter.id,
                    activity_id=activity.id,
                    course_id=course.id,
                    org_id=org_id,
                    creation_date=now,
                    update_date=now,
                ),
            ]
        )
        await session.commit()

        owner = PublicUser.model_validate(owner_row, from_attributes=True)
        outsider = PublicUser.model_validate(outsider_row, from_attributes=True)

    return {
        "activity_uuid": activity_uuid,
        "course_uuid": course_uuid,
        "owner": owner,
        "outsider": outsider,
        "outsider_id": outsider.id,
        "factory": factory,
        "org_id": org_id,
        "owner_id": user_id,
    }


@pytest.fixture
async def video_rows(postgres_test_rows):
    rows = await _create_video_rows(postgres_test_rows, uuid4().hex)
    try:
        yield rows
    finally:
        async with rows["factory"]() as session, session.begin():
            await session.execute(delete(User).where(User.id == rows["outsider_id"]))


async def _read_activity(factory, activity_uuid: str) -> Activity:
    async with factory() as session:
        activity = (
            await session.execute(
                select(Activity).where(Activity.activity_uuid == activity_uuid)
            )
        ).scalars().one()
        return activity


@pytest.mark.asyncio
async def test_private_poster_upload_serve_and_remove_use_real_postgres_and_access_checks(
    video_rows, monkeypatch, tmp_path
):
    from src.routers import local_content
    from src.services.courses.transfer import storage_utils

    rows = video_rows
    monkeypatch.chdir(tmp_path)
    monkeypatch.setattr(storage_utils, "_CONTENT_ROOT", "content")
    monkeypatch.setattr(storage_utils, "get_content_delivery_type", lambda: "filesystem")
    monkeypatch.setattr(local_content, "CONTENT_DIR", tmp_path / "content")

    async with rows["factory"]() as session:
        result = await upload_video_thumbnail(
            _request(), rows["activity_uuid"], rows["owner"], session, _poster_upload()
        )

    stored = await _read_activity(rows["factory"], rows["activity_uuid"])
    assert stored.extra_metadata["studytomy_video_thumbnail"] == result
    relative_path = (
        f"orgs/{(await _organization_uuid(rows['factory'], rows['org_id']))}"
        f"/courses/{rows['course_uuid']}/activities/{rows['activity_uuid']}"
        f"/video/{result['filename']}"
    )
    poster_path = tmp_path / "content" / relative_path
    assert poster_path.is_file()
    assert poster_path.read_bytes().startswith(b"\xff\xd8")

    async with rows["factory"]() as session:
        response = await local_content.serve_local_content(
            _request(), relative_path, rows["owner"], session
        )
    assert response.status_code == 200
    assert response.media_type == "image/jpeg"
    assert response.headers["cache-control"] == "private, no-store"

    for identity, expected_status in [
        (AnonymousUser(), 401),
        (rows["outsider"], 403),
    ]:
        async with rows["factory"]() as session:
            with pytest.raises(HTTPException) as denied:
                await local_content.serve_local_content(
                    _request(), relative_path, identity, session
                )
        assert denied.value.status_code == expected_status

    async with rows["factory"]() as session:
        removed = await remove_video_thumbnail(
            _request(), rows["activity_uuid"], rows["owner"], session
        )
    assert removed == {"removed": True}
    final = await _read_activity(rows["factory"], rows["activity_uuid"])
    assert "studytomy_video_thumbnail" not in (final.extra_metadata or {})
    assert not poster_path.exists()


async def _organization_uuid(factory, org_id: int) -> str:
    from src.db.organizations import Organization

    async with factory() as session:
        org = await session.get(Organization, org_id)
        assert org is not None
        return org.org_uuid


@pytest.mark.asyncio
async def test_poster_upload_rechecks_revoked_staff_access_after_storage_io(
    video_rows, monkeypatch, tmp_path
):
    from src.services.courses.activities import video
    from src.services.courses.transfer import storage_utils

    rows = video_rows
    monkeypatch.chdir(tmp_path)
    monkeypatch.setattr(storage_utils, "_CONTENT_ROOT", "content")
    monkeypatch.setattr(storage_utils, "get_content_delivery_type", lambda: "filesystem")

    real_to_thread = asyncio.to_thread
    revoked = False

    async def write_then_revoke(function, *args):
        nonlocal revoked
        result = await real_to_thread(function, *args)
        if function.__name__ == "write_file_content" and not revoked:
            revoked = True
            async with rows["factory"]() as session:
                await session.execute(
                    delete(UserOrganization).where(
                        UserOrganization.user_id == rows["owner_id"],
                        UserOrganization.org_id == rows["org_id"],
                    )
                )
                await session.commit()
        return result

    monkeypatch.setattr(video.asyncio, "to_thread", write_then_revoke)
    async with rows["factory"]() as session:
        with pytest.raises(HTTPException) as denied:
            await video.upload_video_thumbnail(
                _request(), rows["activity_uuid"], rows["owner"], session, _poster_upload()
            )

    assert denied.value.status_code == 403
    assert revoked
    stored = await _read_activity(rows["factory"], rows["activity_uuid"])
    assert "studytomy_video_thumbnail" not in (stored.extra_metadata or {})
    assert not list(Path("content").rglob("thumbnail-*.jpg"))
