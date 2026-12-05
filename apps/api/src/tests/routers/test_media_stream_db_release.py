"""Database sessions must be released before storage reads and media streams."""

from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock

import pytest
from fastapi import BackgroundTasks, Response

from src.db.courses.activities import ActivitySubTypeEnum
from src.routers import content_files, local_content, stream
from src.routers.ai import ai as ai_routes
from src.routers.courses import courses as course_routes
from src.routers.studytomy import commerce, files as study_files


def _released_session():
    released = {"value": False}

    async def close():
        released["value"] = True

    db = AsyncMock()
    db.close = AsyncMock(side_effect=close)
    return db, released


async def _body(response) -> bytes:
    return b"".join([chunk async for chunk in response.body_iterator])


async def test_learning_surface_stream_closes_after_preparation(monkeypatch):
    db, released = _released_session()
    surface = SimpleNamespace(model_dump=lambda **_kwargs: {"kind": "practice"})
    monkeypatch.setattr(ai_routes, "start_learning_surface", AsyncMock(return_value=surface))

    response = await ai_routes.api_start_learning_surface(
        request=MagicMock(),
        start=MagicMock(),
        current_user=MagicMock(),
        db_session=db,
    )

    db.close.assert_awaited_once()
    assert released["value"] is True
    events = [event async for event in response.body_iterator]
    assert any('"kind": "practice"' in event for event in events)


def _stream_body(released):
    async def body():
        assert released["value"] is True
        yield b"media"

    return body()


@pytest.mark.parametrize(
    "route_name",
    [
        "stream_activity_video",
        "stream_block_audio",
        "stream_block_video",
        "stream_podcast_audio",
    ],
)
async def test_media_stream_routes_close_before_storage_and_response(route_name, monkeypatch):
    db, released = _released_session()

    async def authorize(*_args, **_kwargs):
        return None

    monkeypatch.setattr(stream, "_verify_course_activity_access", authorize)
    monkeypatch.setattr(stream, "_verify_podcast_episode_access", authorize)
    monkeypatch.setattr(stream, "validate_video_path", lambda *_args: "content/media.mp4")
    monkeypatch.setattr(stream, "_redirect_to_storage", lambda _path: None)

    def file_info(_path):
        assert released["value"] is True
        return 5, "video/mp4", True

    monkeypatch.setattr(stream, "get_file_info", file_info)
    monkeypatch.setattr(stream, "stream_video_file", lambda *_args: _stream_body(released))

    request = SimpleNamespace(headers={})
    user = MagicMock()
    if route_name == "stream_podcast_audio":
        response = await getattr(stream, route_name)(
            request=request,
            org_uuid="org",
            podcast_uuid="podcast",
            episode_uuid="episode",
            filename="lesson.mp3",
            current_user=user,
            db_session=db,
        )
    else:
        kwargs = {
            "request": request,
            "org_uuid": "org",
            "course_uuid": "course",
            "activity_uuid": "activity",
            "filename": "lesson.mp4",
            "current_user": user,
            "db_session": db,
        }
        if route_name in {"stream_block_audio", "stream_block_video"}:
            kwargs["block_uuid"] = "block"
        response = await getattr(stream, route_name)(**kwargs)

    db.close.assert_awaited_once()
    assert released["value"] is True
    assert await _body(response) == b"media"


@pytest.mark.parametrize(
    "route_name",
    ["head_block_audio", "head_activity_video", "head_block_video", "head_podcast_audio"],
)
async def test_media_metadata_routes_close_before_storage_info(route_name, monkeypatch):
    db, released = _released_session()

    async def authorize(*_args, **_kwargs):
        return None

    monkeypatch.setattr(stream, "_verify_course_activity_access", authorize)
    monkeypatch.setattr(stream, "_verify_podcast_episode_access", authorize)
    monkeypatch.setattr(stream, "validate_video_path", lambda *_args: "content/media.mp4")

    def file_info(_path):
        assert released["value"] is True
        return 5, "video/mp4", True

    monkeypatch.setattr(stream, "get_file_info", file_info)
    request = SimpleNamespace(headers={})
    args = {
        "request": request,
        "org_uuid": "org",
        "current_user": MagicMock(),
        "db_session": db,
    }
    if route_name == "head_podcast_audio":
        args.update(podcast_uuid="podcast", episode_uuid="episode", filename="lesson.mp3")
    else:
        args.update(course_uuid="course", activity_uuid="activity", filename="lesson.mp4")
        if route_name in {"head_block_audio", "head_block_video"}:
            args["block_uuid"] = "block"

    response = await getattr(stream, route_name)(**args)
    db.close.assert_awaited_once()
    assert response.headers["content-length"] == "5"


@pytest.mark.parametrize("route_name", ["stream_activity_hls", "stream_block_hls"])
async def test_hls_routes_close_before_reading_storage(route_name, monkeypatch):
    db, released = _released_session()

    async def authorize(*_args, **_kwargs):
        return None

    monkeypatch.setattr(stream, "_verify_course_activity_access", authorize)

    def read_file(_path):
        assert released["value"] is True
        return b"#EXTM3U\n"

    monkeypatch.setattr(stream, "read_file_content", read_file)
    monkeypatch.setattr(stream, "rewrite_playlist", lambda *_args: "#EXTM3U\n")
    args = {
        "request": SimpleNamespace(headers={}),
        "org_uuid": "org",
        "course_uuid": "course",
        "activity_uuid": "activity",
        "hls_path": "master.m3u8",
        "current_user": MagicMock(),
        "db_session": db,
    }
    if route_name == "stream_block_hls":
        args["block_uuid"] = "block"

    response = await getattr(stream, route_name)(**args)
    db.close.assert_awaited_once()
    assert isinstance(response, Response)
    assert response.body == b"#EXTM3U\n"


async def test_caption_route_closes_after_authorization_before_storage_read(monkeypatch):
    db, released = _released_session()
    activity = SimpleNamespace(
        id=4,
        org_id=7,
        activity_sub_type=ActivitySubTypeEnum.SUBTYPE_VIDEO_HOSTED,
        extra_metadata={"captions": {"enabled": True}},
        content={"filename": "lesson.mp4"},
    )
    db.get.return_value = SimpleNamespace(org_uuid="org")

    async def authorize(*_args, **_kwargs):
        return activity

    monkeypatch.setattr(stream, "_verify_course_activity_access", authorize)
    monkeypatch.setattr(
        "src.services.courses.activities.caption_storage.ready_caption_path",
        lambda *_args: "captions/en.vtt",
    )

    def read_file(_path):
        assert released["value"] is True
        return b"WEBVTT\n"

    monkeypatch.setattr(stream, "read_file_content", read_file)
    response = await stream.stream_activity_captions(
        request=SimpleNamespace(headers={}),
        org_uuid="org",
        course_uuid="course",
        activity_uuid="activity",
        lang="en",
        current_user=MagicMock(),
        db_session=db,
    )
    db.close.assert_awaited_once()
    assert response.body == b"WEBVTT\n"


class _S3Body:
    def read(self):
        return b"media"

    def close(self):
        pass


async def test_generic_content_stream_closes_before_object_storage(monkeypatch):
    db, released = _released_session()

    class S3:
        def head_object(self, **_kwargs):
            assert released["value"] is True
            return {"ContentLength": 5}

        def get_object(self, **_kwargs):
            assert released["value"] is True
            return {"Body": _S3Body()}

    monkeypatch.setattr(content_files, "_validate_content_path", lambda _path: "orgs/org/media.mp4")
    monkeypatch.setattr(content_files, "_check_content_access", AsyncMock(return_value=True))
    monkeypatch.setattr(content_files, "get_storage_client", lambda: S3())
    monkeypatch.setattr(content_files, "get_s3_bucket_name", lambda: "bucket")
    response = await content_files.serve_content_file(
        request=SimpleNamespace(headers={}),
        file_path="orgs/org/media.mp4",
        current_user=MagicMock(),
        db_session=db,
    )
    db.close.assert_awaited_once()
    assert await _body(response) == b"media"


async def test_guardian_evidence_download_closes_before_stream_consumption(monkeypatch):
    db, released = _released_session()

    async def content():
        assert released["value"] is True
        yield b"evidence"

    monkeypatch.setattr(study_files, "_organization", AsyncMock(return_value=SimpleNamespace()))
    monkeypatch.setattr(
        study_files,
        "open_relationship_evidence",
        AsyncMock(return_value=(SimpleNamespace(evidence_uuid="evidence", media_type="application/pdf"), content())),
    )
    response = await study_files.api_download_relationship_evidence(
        org_uuid="org",
        relationship_uuid="relationship",
        evidence_uuid="evidence",
        current_user=MagicMock(),
        db_session=db,
    )
    db.close.assert_awaited_once()
    assert await _body(response) == b"evidence"


async def test_local_managed_file_closes_before_stream_consumption(monkeypatch, tmp_path):
    db, released = _released_session()
    root = tmp_path / "content"
    file_path = root / "orgs" / "org" / "courses" / "course" / "activities" / "a" / "video.mp4"
    file_path.parent.mkdir(parents=True)
    file_path.write_bytes(b"media")
    monkeypatch.setattr(local_content, "CONTENT_DIR", root)
    monkeypatch.setattr(local_content, "_check_content_access", AsyncMock(return_value=False))
    monkeypatch.setattr(local_content, "enforce_managed_course_file_access", AsyncMock(return_value=True))

    async def revalidate(*_args, **_kwargs):
        assert released["value"] is True
        return True

    monkeypatch.setattr(local_content, "revalidate_managed_file", revalidate)
    response = await local_content.serve_local_content(
        request=SimpleNamespace(headers={"range": "bytes=0-4"}),
        file_path="orgs/org/courses/course/activities/a/video.mp4",
        current_user=MagicMock(),
        db_session=db,
    )
    db.close.assert_awaited_once()
    assert await _body(response) == b"media"


async def test_course_export_routes_close_before_file_response(monkeypatch, tmp_path):
    for route_name in ("api_export_courses_batch", "api_export_course"):
        db, released = _released_session()
        archive = tmp_path / f"{route_name}.zip"
        archive.write_bytes(b"zip")

        async def make_export(*_args, **_kwargs):
            return str(archive)

        monkeypatch.setattr(course_routes, "export_courses_batch", make_export)
        monkeypatch.setattr(course_routes, "export_course", make_export)

        def file_response(**_kwargs):
            assert released["value"] is True
            return Response(content=b"zip", media_type="application/zip")

        monkeypatch.setattr(course_routes, "FileResponse", file_response)
        background_tasks = BackgroundTasks()
        kwargs = {
            "request": MagicMock(),
            "background_tasks": background_tasks,
            "db_session": db,
            "current_user": MagicMock(),
        }
        if route_name == "api_export_courses_batch":
            kwargs["batch_request"] = SimpleNamespace(course_uuids=["course"])
            response = await course_routes.api_export_courses_batch(**kwargs)
        else:
            kwargs["course_uuid"] = "course"
            response = await course_routes.api_export_course(**kwargs)

        db.close.assert_awaited_once()
        assert response.body == b"zip"


async def test_managed_assignment_file_closes_before_opening_storage_stream(monkeypatch):
    db, released = _released_session()
    org = SimpleNamespace(org_uuid="org")
    download = SimpleNamespace(
        directory="assignments",
        org_uuid="org",
        filename="submission.pdf",
        media_type="application/pdf",
    )

    async def open_stream(*_args, **_kwargs):
        assert released["value"] is True

        async def content():
            yield b"submission"

        return content()

    monkeypatch.setattr(commerce, "_member_org", AsyncMock(return_value=org))
    monkeypatch.setattr(commerce, "read_managed_submission_file_download", AsyncMock(return_value=download))
    open_content = AsyncMock(side_effect=open_stream)
    monkeypatch.setattr(commerce, "open_content_stream", open_content)
    response = await commerce.download_managed_assignment_file(
        org_uuid="org",
        course_uuid="course",
        release_uuid="release",
        activity_uuid="activity",
        task_uuid="task",
        filename="submission.pdf",
        actor=MagicMock(),
        db=db,
    )
    db.close.assert_awaited_once()
    open_content.assert_awaited_once()
    assert await _body(response) == b"submission"
