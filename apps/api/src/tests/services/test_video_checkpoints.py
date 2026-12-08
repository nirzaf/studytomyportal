import pytest
from fastapi import HTTPException

from src.db.courses.activities import ActivitySubTypeEnum, ActivityTypeEnum
from src.services.courses.activities.video_checkpoints import (
    VideoCheckpointManifest,
    validate_video_checkpoint_content,
)


def _manifest(**checkpoint_overrides):
    checkpoint = {
        "id": "checkpoint_angles-1",
        "timestampSeconds": 80,
        "timeLimitSeconds": 30,
        **checkpoint_overrides,
    }
    return {"version": 1, "checkpoints": [checkpoint]}


def test_manifest_rejects_answers_and_invalid_order_or_bounds():
    VideoCheckpointManifest.model_validate(_manifest())
    VideoCheckpointManifest.model_validate(_manifest(timeLimitSeconds=None))

    with pytest.raises(ValueError):
        VideoCheckpointManifest.model_validate(_manifest(answer="acute"))

    with pytest.raises(ValueError):
        VideoCheckpointManifest.model_validate({
            "version": 1,
            "checkpoints": [
                {"id": "checkpoint_first", "timestampSeconds": 81},
                {"id": "checkpoint_second", "timestampSeconds": 80},
            ],
        })

    with pytest.raises(ValueError):
        VideoCheckpointManifest.model_validate(_manifest(timeLimitSeconds=4))


@pytest.mark.parametrize(
    ("activity_type", "subtype"),
    [
        (ActivityTypeEnum.TYPE_DYNAMIC, ActivitySubTypeEnum.SUBTYPE_DYNAMIC_PAGE),
        (ActivityTypeEnum.TYPE_VIDEO, ActivitySubTypeEnum.SUBTYPE_VIDEO_HOSTED),
        (ActivityTypeEnum.TYPE_VIDEO, ActivitySubTypeEnum.SUBTYPE_VIDEO_YOUTUBE),
    ],
)
def test_checkpoint_metadata_is_video_only(activity_type, subtype):
    if activity_type == ActivityTypeEnum.TYPE_VIDEO:
        validate_video_checkpoint_content(activity_type, subtype, {
            "uri": "https://youtu.be/example",
            "interactive_checkpoints": _manifest(),
        })
        return

    with pytest.raises(HTTPException) as error:
        validate_video_checkpoint_content(activity_type, subtype, {
            "interactive_checkpoints": _manifest(),
        })
    assert error.value.status_code == 422


def test_invalid_checkpoint_data_is_rejected_without_echoing_payload():
    with pytest.raises(HTTPException) as error:
        validate_video_checkpoint_content(
            ActivityTypeEnum.TYPE_VIDEO,
            ActivitySubTypeEnum.SUBTYPE_VIDEO_HOSTED,
            {"interactive_checkpoints": _manifest(secret="must-not-be-echoed")},
        )
    assert error.value.status_code == 422
    assert "must-not-be-echoed" not in str(error.value.detail)
