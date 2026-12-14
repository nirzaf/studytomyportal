"""Tests for src/services/courses/activities/video.py."""

from io import BytesIO
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock, patch

import pytest
from fastapi import HTTPException, UploadFile
from PIL import Image
from sqlmodel.ext.asyncio.session import AsyncSession

from src.db.courses.activities import Activity, ActivitySubTypeEnum, ActivityTypeEnum
from src.services.courses.activities.video import (
    create_external_video_activity,
    create_video_activity,
    ExternalVideo,
    keep_server_owned_metadata,
    normalize_video_thumbnail,
    upload_video_thumbnail,
)


def _mock_video_file(content_type: str = "video/mp4", filename: str = "test.mp4") -> MagicMock:
    uf = MagicMock(spec=UploadFile)
    uf.content_type = content_type
    uf.filename = filename
    return uf


class TestCreateVideoActivity:
    @pytest.mark.asyncio
    async def test_raises_404_when_chapter_not_found(
        self, mock_request, db, org, admin_user
    ):
        with pytest.raises(HTTPException) as exc:
            await create_video_activity(
                mock_request,
                name="Test Video",
                chapter_id=9999,
                current_user=admin_user,
                db_session=db,
                video_file=None,
            )
        assert exc.value.status_code == 404

    @pytest.mark.asyncio
    async def test_raises_409_when_no_video_file(
        self, mock_request, db, org, course, chapter, admin_user
    ):
        with patch(
            "src.services.courses.activities.video.check_resource_access",
            new_callable=AsyncMock,
        ):
            with pytest.raises(HTTPException) as exc:
                await create_video_activity(
                    mock_request,
                    name="Test Video",
                    chapter_id=chapter.id,
                    current_user=admin_user,
                    db_session=db,
                    video_file=None,
                )
        assert exc.value.status_code == 409

    @pytest.mark.asyncio
    async def test_raises_409_for_invalid_video_content_type(
        self, mock_request, db, org, course, chapter, admin_user
    ):
        with patch(
            "src.services.courses.activities.video.check_resource_access",
            new_callable=AsyncMock,
        ):
            with pytest.raises(HTTPException) as exc:
                await create_video_activity(
                    mock_request,
                    name="Test Video",
                    chapter_id=chapter.id,
                    current_user=admin_user,
                    db_session=db,
                    video_file=_mock_video_file(content_type="text/plain"),
                )
        assert exc.value.status_code == 409

    @pytest.mark.asyncio
    async def test_creates_video_activity_successfully(
        self, mock_request, db, org, course, chapter, admin_user, rag_dispatch
    ):
        with patch(
            "src.services.courses.activities.video.check_resource_access",
            new_callable=AsyncMock,
        ), patch(
            "src.services.courses.activities.video.upload_video",
            new_callable=AsyncMock,
            return_value="video_test.mp4",
        ), patch(
            "src.services.courses.activities.utils.track", new_callable=AsyncMock
        ) as mock_track:
            result = await create_video_activity(
                mock_request,
                name="Test Video",
                chapter_id=chapter.id,
                current_user=admin_user,
                db_session=db,
                video_file=_mock_video_file(),
            )

        assert result.name == "Test Video"
        assert rag_dispatch.call_args.args[2] is True  # transcribe only uploads
        assert mock_track.await_args.kwargs["event_name"] == "activity_created"
        assert mock_track.await_args.kwargs["properties"]["activity_type"] == "TYPE_VIDEO"
        assert mock_track.await_args.kwargs["properties"]["activity_uuid"] == result.activity_uuid


class TestCreateExternalVideoActivity:
    @pytest.mark.asyncio
    async def test_raises_404_when_chapter_not_found(
        self, mock_request, db, org, admin_user
    ):
        data = ExternalVideo(
            name="YT Video", uri="https://youtube.com/watch?v=abc", type="youtube", chapter_id=9999
        )
        with pytest.raises(HTTPException) as exc:
            await create_external_video_activity(mock_request, admin_user, data, db)
        assert exc.value.status_code == 404

    @pytest.mark.asyncio
    async def test_creates_external_video_activity(
        self, mock_request, db, org, course, chapter, admin_user, rag_dispatch
    ):
        data = ExternalVideo(
            name="YT Video",
            uri="https://youtube.com/watch?v=abc123",
            type="youtube",
            chapter_id=chapter.id,
        )
        with patch(
            "src.services.courses.activities.video.check_resource_access",
            new_callable=AsyncMock,
        ), patch(
            "src.services.courses.activities.utils.track", new_callable=AsyncMock
        ) as mock_track:
            result = await create_external_video_activity(
                mock_request, admin_user, data, db
            )
        assert result.name == "YT Video"
        assert mock_track.await_args.kwargs["event_name"] == "activity_created"
        assert mock_track.await_args.kwargs["org_id"] == course.org_id
        assert mock_track.await_args.kwargs["properties"]["activity_type"] == "TYPE_VIDEO"
        assert rag_dispatch.call_args.args[2] is False  # transcribe only uploads


def _thumbnail_bytes(mode: str = "RGB", fmt: str = "PNG") -> bytes:
    image = Image.new(mode, (32, 24), (20, 80, 140, 120) if mode == "RGBA" else (20, 80, 140))
    output = BytesIO()
    image.save(output, format=fmt)
    return output.getvalue()


def test_normalize_video_thumbnail_reencodes_safe_rasters_and_rejects_other_formats():
    normalized, extension = normalize_video_thumbnail(_thumbnail_bytes())
    assert extension == "jpg"
    with Image.open(BytesIO(normalized)) as image:
        assert image.format == "JPEG"
        assert image.size == (32, 24)

    transparent, extension = normalize_video_thumbnail(_thumbnail_bytes("RGBA"))
    assert extension == "png"
    with Image.open(BytesIO(transparent)) as image:
        assert image.format == "PNG"
        assert "A" in image.getbands()

    with pytest.raises(ValueError, match="safe, readable raster"):
        normalize_video_thumbnail(b"<svg xmlns='http://www.w3.org/2000/svg'/>")


def test_video_thumbnail_metadata_cannot_be_forged_by_activity_updates():
    key = "studytomy_video_thumbnail"
    assert key not in keep_server_owned_metadata({key: {"filename": "forged.jpg"}}, None)
    stored = {key: {"filename": "thumbnail-" + "a" * 32 + ".jpg"}}
    assert keep_server_owned_metadata({key: {"filename": "forged.jpg"}}, stored)[key] == stored[key]


@pytest.mark.asyncio
async def test_upload_video_thumbnail_rechecks_scope_and_preserves_old_until_commit(
    mock_request, admin_user, monkeypatch
):
    activity = Activity(
        id=15,
        name="Video",
        activity_type=ActivityTypeEnum.TYPE_VIDEO,
        activity_sub_type=ActivitySubTypeEnum.SUBTYPE_VIDEO_HOSTED,
        course_id=7,
        org_id=9,
        activity_uuid="activity_thumb",
        content={"filename": "lesson.mp4"},
        current_version=4,
        extra_metadata={"studytomy_video_thumbnail": {"filename": "thumbnail-" + "b" * 32 + ".jpg"}},
    )
    course = SimpleNamespace(id=7, org_id=9, course_uuid="course_thumb")
    organization = SimpleNamespace(id=9, org_uuid="org_thumb")
    db = MagicMock(spec=AsyncSession)
    db.get = AsyncMock(side_effect=[course, organization, course, organization])
    db.rollback = AsyncMock()
    db.commit = AsyncMock()
    db.add = MagicMock()
    request_file = UploadFile(filename="poster.png", file=BytesIO(_thumbnail_bytes()))
    storage_events: list[tuple[str, int]] = []

    async def fake_to_thread(function, *args):
        if function.__name__ == "write_file_content":
            storage_events.append(("write", db.rollback.await_count))
            return True
        if function.__name__ == "delete_storage_file":
            storage_events.append(("delete", db.commit.await_count))
            return None
        return function(*args)

    monkeypatch.setattr(
        "src.services.courses.activities.video._load_video_for_update",
        AsyncMock(side_effect=[activity, activity]),
    )
    monkeypatch.setattr("src.services.courses.activities.video.asyncio.to_thread", fake_to_thread)

    result = await upload_video_thumbnail(
        mock_request, "activity_thumb", admin_user, db, request_file
    )

    assert result["filename"].startswith("thumbnail-")
    assert activity.extra_metadata["studytomy_video_thumbnail"]["filename"] == result["filename"]
    assert db.rollback.await_count == 1
    assert db.commit.await_count == 1
    assert storage_events[0] == ("write", 1)
    assert storage_events[1] == ("delete", 1)
    assert len(storage_events) == 2


@pytest.mark.asyncio
async def test_upload_video_thumbnail_discards_staged_asset_when_video_revision_changes(
    mock_request, admin_user, monkeypatch
):
    activity = Activity(
        id=16,
        name="Video",
        activity_type=ActivityTypeEnum.TYPE_VIDEO,
        activity_sub_type=ActivitySubTypeEnum.SUBTYPE_VIDEO_HOSTED,
        course_id=7,
        org_id=9,
        activity_uuid="activity_thumb_stale",
        content={"filename": "lesson.mp4"},
        current_version=4,
        extra_metadata={"studytomy_video_thumbnail": {"filename": "thumbnail-" + "b" * 32 + ".jpg"}},
    )
    changed = Activity.model_validate(activity.model_dump())
    changed.current_version = 5
    course = SimpleNamespace(id=7, org_id=9, course_uuid="course_thumb")
    organization = SimpleNamespace(id=9, org_uuid="org_thumb")
    db = MagicMock(spec=AsyncSession)
    db.get = AsyncMock(side_effect=[course, organization, course, organization])
    db.rollback = AsyncMock()
    db.commit = AsyncMock()
    db.add = MagicMock()
    deleted_keys: list[str] = []

    async def fake_to_thread(function, *args):
        if function.__name__ == "write_file_content":
            return True
        if function.__name__ == "delete_storage_file":
            deleted_keys.append(args[0])
            return None
        return function(*args)

    monkeypatch.setattr(
        "src.services.courses.activities.video._load_video_for_update",
        AsyncMock(side_effect=[activity, changed]),
    )
    monkeypatch.setattr("src.services.courses.activities.video.asyncio.to_thread", fake_to_thread)

    with pytest.raises(HTTPException) as stale:
        await upload_video_thumbnail(
            mock_request,
            "activity_thumb_stale",
            admin_user,
            db,
            UploadFile(filename="poster.png", file=BytesIO(_thumbnail_bytes())),
        )

    assert stale.value.status_code == 409
    assert db.commit.await_count == 0
    assert len(deleted_keys) == 1
    assert "/thumbnail-" in deleted_keys[0]
    assert activity.extra_metadata["studytomy_video_thumbnail"]["filename"] == "thumbnail-" + "b" * 32 + ".jpg"
