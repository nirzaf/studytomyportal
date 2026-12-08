"""Validation for the public, answer-free video checkpoint manifest."""

from typing import Annotated, Literal

from fastapi import HTTPException
from pydantic import BaseModel, ConfigDict, Field, StringConstraints, ValidationError, model_validator

from src.db.courses.activities import ActivitySubTypeEnum, ActivityTypeEnum


class VideoCheckpoint(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True, populate_by_name=True)

    id: Annotated[str, StringConstraints(pattern=r"^checkpoint_[A-Za-z0-9-]{1,64}$")]
    timestamp_seconds: Annotated[int, Field(alias="timestampSeconds", ge=1, le=86_400)]
    time_limit_seconds: int | None = Field(default=30, alias="timeLimitSeconds", ge=5, le=300)


class VideoCheckpointManifest(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)

    version: Literal[1]
    checkpoints: Annotated[list[VideoCheckpoint], Field(max_length=20)]

    @model_validator(mode="after")
    def unique_ids_and_ordered_timestamps(self):
        ids = [checkpoint.id for checkpoint in self.checkpoints]
        timestamps = [checkpoint.timestamp_seconds for checkpoint in self.checkpoints]
        if len(ids) != len(set(ids)):
            raise ValueError("Checkpoint IDs must be unique.")
        if any(current <= previous for previous, current in zip(timestamps, timestamps[1:])):
            raise ValueError("Checkpoints must be in strictly increasing timestamp order.")
        return self


def validate_video_checkpoint_content(
    activity_type: ActivityTypeEnum | str,
    activity_sub_type: ActivitySubTypeEnum | str,
    content: object,
) -> None:
    """Validate checkpoint data before any video activity content is saved."""
    if not isinstance(content, dict) or "interactive_checkpoints" not in content:
        return
    if activity_type != ActivityTypeEnum.TYPE_VIDEO or activity_sub_type not in {
        ActivitySubTypeEnum.SUBTYPE_VIDEO_HOSTED,
        ActivitySubTypeEnum.SUBTYPE_VIDEO_YOUTUBE,
    }:
        raise HTTPException(422, "Interactive checkpoints are supported only on video activities.")
    try:
        VideoCheckpointManifest.model_validate(content["interactive_checkpoints"])
    except ValidationError as error:
        # Pydantic's validation detail is intentionally not echoed back: the
        # manifest is user-authored public metadata, but callers only need the
        # safe correction request and should not depend on validator internals.
        raise HTTPException(422, "The interactive video checkpoint manifest is invalid.") from error
