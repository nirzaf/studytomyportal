"""Tests for configure_captions() in src/services/courses/activities/video.py."""

import asyncio
from datetime import datetime
from io import BytesIO

import pytest
from fastapi import HTTPException, UploadFile

from src.db.courses.activities import Activity, ActivitySubTypeEnum, ActivityTypeEnum
from src.services.courses.activities import video as video_mod
from src.services.courses.activities.video import CaptionsConfigIn, CaptionLanguageIn, configure_captions


async def _add_video(db, org, course, uuid):
    a = Activity(
        name="V",
        activity_type=ActivityTypeEnum.TYPE_VIDEO,
        activity_sub_type=ActivitySubTypeEnum.SUBTYPE_VIDEO_HOSTED,
        content={"filename": "v.mp4"},
        published=True,
        org_id=org.id,
        course_id=course.id,
        activity_uuid=uuid,
        creation_date=str(datetime.now()),
        update_date=str(datetime.now()),
    )
    db.add(a)
    await db.commit()
    return a


def _mock_common(monkeypatch, enqueued):
    async def _access(*a, **k):
        return True

    monkeypatch.setattr(video_mod, "check_resource_access", _access)

    import src.security.features_utils.usage as usage

    async def _feat(*a, **k):
        return True

    async def _summary(*a, **k):
        return {"remaining_credits": 100}

    monkeypatch.setattr(usage, "check_feature_enabled", _feat)
    monkeypatch.setattr(usage, "get_ai_credits_summary", _summary)

    import src.services.utils.caption_jobs as cj
    monkeypatch.setattr(cj, "enqueue", lambda uuid: enqueued.append(uuid))

    import src.security.auth as auth_mod
    import src.services.security.rate_limiting as rl
    monkeypatch.setattr(auth_mod, "resolve_acting_user_id", lambda user: 1)
    monkeypatch.setattr(rl, "enforce_ai_rate_limit", lambda user_id, org_id: None)


async def test_configure_enables_and_enqueues(monkeypatch, db, org, course, chapter, activity):
    enqueued = []
    _mock_common(monkeypatch, enqueued)
    await _add_video(db, org, course, "capcfg1")
    cfg = CaptionsConfigIn(
        enabled=True, source_language="auto",
        languages=[CaptionLanguageIn(code="fr", label="French"),
                   CaptionLanguageIn(code="sw", label="Swahili")],  # custom lang
    )
    out = await configure_captions(None, "capcfg1", None, db, cfg)
    assert out["enabled"] is True
    assert out["status"] == "queued"
    assert [x["code"] for x in out["languages"]] == ["fr", "sw"]
    assert enqueued == ["capcfg1"]


async def test_configure_rejects_bad_code(monkeypatch, db, org, course, chapter, activity):
    _mock_common(monkeypatch, [])
    await _add_video(db, org, course, "capcfg2")
    cfg = CaptionsConfigIn(enabled=True, languages=[CaptionLanguageIn(code="../etc")])
    with pytest.raises(HTTPException) as ei:
        await configure_captions(None, "capcfg2", None, db, cfg)
    assert ei.value.status_code == 400


async def test_configure_enabled_needs_language(monkeypatch, db, org, course, chapter, activity):
    _mock_common(monkeypatch, [])
    await _add_video(db, org, course, "capcfg3")
    cfg = CaptionsConfigIn(enabled=True, languages=[])
    with pytest.raises(HTTPException) as ei:
        await configure_captions(None, "capcfg3", None, db, cfg)
    assert ei.value.status_code == 400


async def test_configure_disable_no_enqueue(monkeypatch, db, org, course, chapter, activity):
    enqueued = []
    _mock_common(monkeypatch, enqueued)
    await _add_video(db, org, course, "capcfg4")
    cfg = CaptionsConfigIn(enabled=False, languages=[])
    out = await configure_captions(None, "capcfg4", None, db, cfg)
    assert out["enabled"] is False and out["status"] == "idle"
    assert enqueued == []


async def test_configure_rejects_non_hosted(monkeypatch, db, org, course, chapter, activity):
    _mock_common(monkeypatch, [])
    a = Activity(
        name="Ext",
        activity_type=ActivityTypeEnum.TYPE_VIDEO,
        activity_sub_type=ActivitySubTypeEnum.SUBTYPE_VIDEO_YOUTUBE,
        content={"uri": "https://youtu.be/x"},
        published=True,
        org_id=org.id,
        course_id=course.id,
        activity_uuid="capcfg5",
        creation_date=str(datetime.now()),
        update_date=str(datetime.now()),
    )
    db.add(a)
    await db.commit()
    cfg = CaptionsConfigIn(enabled=True, languages=[CaptionLanguageIn(code="fr")])
    with pytest.raises(HTTPException) as ei:
        await configure_captions(None, "capcfg5", None, db, cfg)
    assert ei.value.status_code == 400


async def test_configure_too_many_languages(monkeypatch, db, org, course, chapter, activity):
    _mock_common(monkeypatch, [])
    await _add_video(db, org, course, "capcfg7")
    many = [CaptionLanguageIn(code=f"l{i:02d}") for i in range(20)]
    cfg = CaptionsConfigIn(enabled=True, languages=many)
    with pytest.raises(HTTPException) as ei:
        await configure_captions(None, "capcfg7", None, db, cfg)
    assert ei.value.status_code == 400


async def test_configure_bad_source_language(monkeypatch, db, org, course, chapter, activity):
    _mock_common(monkeypatch, [])
    await _add_video(db, org, course, "capcfg8")
    cfg = CaptionsConfigIn(enabled=True, source_language="../x", languages=[CaptionLanguageIn(code="fr")])
    with pytest.raises(HTTPException) as ei:
        await configure_captions(None, "capcfg8", None, db, cfg)
    assert ei.value.status_code == 400


async def test_configure_no_credits_blocks(monkeypatch, db, org, course, chapter, activity):
    _mock_common(monkeypatch, [])
    import src.security.features_utils.usage as usage

    async def _empty(*a, **k):
        return {"remaining_credits": 0}

    monkeypatch.setattr(usage, "get_ai_credits_summary", _empty)
    await _add_video(db, org, course, "capcfg6")
    cfg = CaptionsConfigIn(enabled=True, languages=[CaptionLanguageIn(code="fr")])
    with pytest.raises(HTTPException) as ei:
        await configure_captions(None, "capcfg6", None, db, cfg)
    assert ei.value.status_code == 402


async def test_ai_settings_preserve_teacher_uploaded_track(monkeypatch, db, org, course):
    enqueued = []
    _mock_common(monkeypatch, enqueued)
    activity = await _add_video(db, org, course, "capcfg-upload")
    uploaded = {"code": "en", "status": "ready", "source": "upload"}
    activity.extra_metadata = {"captions": {"enabled": True, "languages": [uploaded]}}
    db.add(activity)
    await db.commit()
    config = CaptionsConfigIn(enabled=True, languages=[CaptionLanguageIn(code="en")])
    result = await configure_captions(None, activity.activity_uuid, None, db, config)
    assert result["enabled"] and result["languages"] == [uploaded]
    assert result["status"] == "ready" and enqueued == []
    result = await configure_captions(None, activity.activity_uuid, None, db, CaptionsConfigIn(enabled=False))
    assert result["enabled"] and result["languages"] == [uploaded]
    assert enqueued == []


async def test_caption_upload_discards_staged_track_when_video_is_replaced(monkeypatch, db, org, course):
    from src.services.courses.transfer import storage_utils

    _mock_common(monkeypatch, [])
    activity = await _add_video(db, org, course, "cap-race")
    activity.published = False
    activity_id = activity.id
    activity_uuid = activity.activity_uuid
    await db.commit()
    loop = asyncio.get_running_loop()
    staged = {}
    removed = []

    async def replace_video():
        current = await db.get(Activity, activity_id)
        current.content = {"filename": "replacement.mp4"}
        await db.commit()

    def write_and_replace(key, payload):
        staged[key] = payload
        asyncio.run_coroutine_threadsafe(replace_video(), loop).result(timeout=5)
        return True

    monkeypatch.setattr(storage_utils, "write_file_content", write_and_replace)
    monkeypatch.setattr(storage_utils, "delete_storage_file", lambda key: removed.append(key))
    track = UploadFile(BytesIO(b"WEBVTT\n\n00:00.000 --> 00:02.000\nOne half\n"), filename="lesson.vtt")
    with pytest.raises(HTTPException, match="changed during caption upload") as error:
        await video_mod.upload_caption_track(None, activity_uuid, None, db, "en", "English", track)
    assert error.value.status_code == 409
    assert removed == list(staged) and len(removed) == 1
    current = await db.get(Activity, activity_id)
    assert current.content["filename"] == "replacement.mp4"
    assert not (current.extra_metadata or {}).get("captions")


async def test_caption_upload_storage_failure_preserves_previous_track(monkeypatch, db, org, course):
    from src.services.courses.transfer import storage_utils

    _mock_common(monkeypatch, [])
    activity = await _add_video(db, org, course, "cap-write-fail")
    activity.published = False
    existing = {
        "code": "en", "label": "English", "status": "ready", "source": "upload",
        "storage_generation": "1" * 32, "storage_filename": "v.mp4",
    }
    activity.extra_metadata = {"captions": {"enabled": True, "languages": [existing]}}
    activity_id = activity.id
    activity_uuid = activity.activity_uuid
    await db.commit()
    attempted = []
    removed = []

    def fail_write(key, _payload):
        attempted.append(key)
        return False

    monkeypatch.setattr(storage_utils, "write_file_content", fail_write)
    monkeypatch.setattr(storage_utils, "delete_storage_file", lambda key: removed.append(key))
    track = UploadFile(BytesIO(b"WEBVTT\n\n00:00.000 --> 00:02.000\nOne half\n"), filename="lesson.vtt")
    with pytest.raises(HTTPException) as error:
        await video_mod.upload_caption_track(None, activity_uuid, None, db, "en", "English", track)
    assert error.value.status_code == 503
    assert attempted == removed and len(removed) == 1
    assert existing["storage_generation"] not in removed[0]
    current = await db.get(Activity, activity_id)
    assert current.extra_metadata["captions"]["languages"] == [existing]


async def test_caption_upload_replaces_case_variant_without_breaking_original_track_url(monkeypatch, db, org, course):
    from src.services.courses.activities.caption_storage import ready_caption_path
    from src.services.courses.transfer import storage_utils

    _mock_common(monkeypatch, [])
    video = await _add_video(db, org, course, "cap-upload-case")
    video.published = False
    video.extra_metadata = {"captions": {"enabled": True, "status": "ready", "languages": [
        {"code": "en-AU", "label": "Australian English", "status": "ready"},
        {"code": "ta", "label": "Tamil", "status": "ready"},
    ]}}
    activity_uuid = video.activity_uuid
    await db.commit()
    written = {}

    def write(key, payload):
        written[key] = payload
        return True

    monkeypatch.setattr(storage_utils, "write_file_content", write)
    raw = b"WEBVTT\n\n00:00.000 --> 00:02.000\nOne half\n"
    track = UploadFile(BytesIO(raw), filename="lesson.vtt")
    updated = await video_mod.upload_caption_track(None, activity_uuid, None, db, "en-au", "English", track)
    assert len(updated["languages"]) == 2
    for code in ("en-AU", "en-au"):
        current_path = ready_caption_path(updated, "v.mp4", code)
        assert current_path and next(iter(written)).endswith(f"/{current_path}")
    assert ready_caption_path(updated, "v.mp4", "ta") == "captions/ta.vtt"


async def test_ai_caption_settings_dedupe_case_variants_and_preserve_authored_language(monkeypatch, db, org, course):
    enqueued = []
    _mock_common(monkeypatch, enqueued)
    video = await _add_video(db, org, course, "cap-config-case")
    authored = {"code": "en-AU", "label": "Australian English", "status": "ready", "source": "upload"}
    video.extra_metadata = {"captions": {"enabled": True, "status": "ready", "languages": [authored]}}
    await db.commit()
    config = CaptionsConfigIn(enabled=True, languages=[
        CaptionLanguageIn(code="EN-au"), CaptionLanguageIn(code="ta-LK"), CaptionLanguageIn(code="TA-lk"),
    ])
    updated = await configure_captions(None, "cap-config-case", None, db, config)
    assert updated["languages"][0] == authored
    assert [item["code"] for item in updated["languages"]] == ["en-AU", "ta-LK"]
    assert enqueued == ["cap-config-case"]
