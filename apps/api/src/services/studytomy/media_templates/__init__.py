"""Bounded HyperFrames projects made from repository-owned templates."""

import json
import os
from io import BytesIO
from pathlib import Path
from string import Template
from typing import Annotated, Self
from zipfile import ZIP_DEFLATED, ZipFile

from pydantic import BaseModel, ConfigDict, Field, model_validator

_FRACTIONS_HTML = Template(Path(__file__).with_name("equivalent_fractions.html").read_text(encoding="utf-8"))
_MAX_PARTS = 24


def media_templates_enabled() -> bool:
    return os.getenv("LEARNHOUSE_STUDYTOMY_MEDIA_TEMPLATES_ENABLED") == "true"


class EquivalentFractionsParameters(BaseModel):
    model_config = ConfigDict(extra="forbid")

    numerator: Annotated[int, Field(strict=True, ge=1, le=11)]
    denominator: Annotated[int, Field(strict=True, ge=2, le=12)]
    scale: Annotated[int, Field(strict=True, ge=2, le=6)]

    @model_validator(mode="after")
    def validate_diagram(self) -> Self:
        if self.numerator >= self.denominator:
            raise ValueError("Choose a numerator smaller than the denominator.")
        if self.denominator * self.scale > _MAX_PARTS:
            raise ValueError(f"The scaled bar can contain at most {_MAX_PARTS} equal parts.")
        return self


def _bar(numerator: int, denominator: int) -> str:
    return '<span class="filled"></span>' * numerator + "<span></span>" * (denominator - numerator)


def build_equivalent_fractions_project(
    parameters: EquivalentFractionsParameters, *, activity_uuid: str, activity_version: int,
) -> bytes:
    numerator, denominator, scale = parameters.numerator, parameters.denominator, parameters.scale
    scaled_numerator, scaled_denominator = numerator * scale, denominator * scale
    html = _FRACTIONS_HTML.substitute(
        denominator=denominator,
        scaled_denominator=scaled_denominator,
        base_bar=_bar(numerator, denominator),
        scaled_bar=_bar(scaled_numerator, scaled_denominator),
        fraction=f"{numerator}/{denominator}",
        scaled_fraction=f"{scaled_numerator}/{scaled_denominator}",
    )
    verb = "is" if numerator == 1 else "are"
    subtitles = (
        "WEBVTT\n\n"
        f"00:00:00.000 --> 00:00:02.000\n{numerator} of {denominator} equal parts {verb} shaded.\n\n"
        f"00:00:02.000 --> 00:00:06.000\n{scaled_numerator} of {scaled_denominator} equal parts "
        "shade the same amount.\n"
    )
    manifest = {
        "template": "equivalent-fractions",
        "template_version": 1,
        "activity_uuid": activity_uuid,
        "activity_version": activity_version,
        "review_state": "teacher_review_required",
        "source": "Studytomy equivalent-fractions template",
        "parameters": parameters.model_dump(),
    }
    with BytesIO() as target:
        with ZipFile(target, "w", compression=ZIP_DEFLATED) as archive:
            archive.writestr("index.html", html)
            archive.writestr("equivalent-fractions.vtt", subtitles)
            archive.writestr("studytomy-media.json", json.dumps(manifest, sort_keys=True))
        return target.getvalue()
