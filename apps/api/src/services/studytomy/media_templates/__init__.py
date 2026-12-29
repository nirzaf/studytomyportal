"""Bounded HyperFrames projects made from repository-owned templates."""

import json
import os
from dataclasses import dataclass
from io import BytesIO
from pathlib import Path
from string import Template
from typing import Annotated, Literal, Self
from zipfile import ZIP_DEFLATED, ZipFile

from pydantic import BaseModel, ConfigDict, Field, TypeAdapter, model_validator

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


class TriangleAreaParameters(BaseModel):
    model_config = ConfigDict(extra="forbid")

    base: Annotated[int, Field(strict=True, ge=2, le=12)]
    perpendicular_height: Annotated[int, Field(strict=True, ge=2, le=12)]


class EquivalentFractionsTemplateSpec(BaseModel):
    model_config = ConfigDict(extra="forbid")

    template: Literal["equivalent-fractions"]
    parameters: EquivalentFractionsParameters


class TriangleAreaTemplateSpec(BaseModel):
    model_config = ConfigDict(extra="forbid")

    template: Literal["triangle-area"]
    parameters: TriangleAreaParameters


MediaTemplateSpec = Annotated[
    EquivalentFractionsTemplateSpec | TriangleAreaTemplateSpec,
    Field(discriminator="template"),
]
_MEDIA_TEMPLATE_ADAPTER = TypeAdapter(MediaTemplateSpec)


@dataclass(frozen=True)
class MediaTemplateDefinition:
    template: Literal["equivalent-fractions", "triangle-area"]
    caption_filename: str
    video_filename: str
    poster_filename: str
    download_filename: str
    rendered_filename: str
    poster_second: int
    narration_speeds: tuple[int, ...]
    narration_windows: tuple[tuple[int, int], ...]


MEDIA_TEMPLATE_DEFINITIONS = {
    "equivalent-fractions": MediaTemplateDefinition(
        template="equivalent-fractions",
        caption_filename="equivalent-fractions.vtt",
        video_filename="equivalent-fractions.mp4",
        poster_filename="equivalent-fractions-thumb.png",
        download_filename="equivalent-fractions.zip",
        rendered_filename="equivalent-fractions-render.zip",
        poster_second=4,
        narration_speeds=(235, 180),
        narration_windows=((0, 2), (2, 6)),
    ),
    "triangle-area": MediaTemplateDefinition(
        template="triangle-area",
        caption_filename="triangle-area.vtt",
        video_filename="triangle-area.mp4",
        poster_filename="triangle-area-thumb.png",
        download_filename="triangle-area.zip",
        rendered_filename="triangle-area-render.zip",
        poster_second=6,
        narration_speeds=(235, 235, 235),
        narration_windows=((0, 4), (4, 8), (8, 12)),
    ),
}


def media_template_definition(template: str) -> MediaTemplateDefinition:
    definition = MEDIA_TEMPLATE_DEFINITIONS.get(template)
    if definition is None:
        raise ValueError("Unsupported educational media template")
    return definition


def build_media_template_project(
    specification: object, *, activity_uuid: str, activity_version: int,
) -> bytes:
    """Validate the two supported template variants before building a project."""
    validated = _MEDIA_TEMPLATE_ADAPTER.validate_python(specification)
    if isinstance(validated, EquivalentFractionsTemplateSpec):
        return build_equivalent_fractions_project(
            validated.parameters, activity_uuid=activity_uuid, activity_version=activity_version,
        )
    if isinstance(validated, TriangleAreaTemplateSpec):
        return build_triangle_area_project(
            validated.parameters, activity_uuid=activity_uuid, activity_version=activity_version,
        )
    raise ValueError("Unsupported educational media template")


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
        "cover the same area.\n"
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


def build_triangle_area_project(
    parameters: TriangleAreaParameters, *, activity_uuid: str, activity_version: int,
) -> bytes:
    definition = media_template_definition("triangle-area")
    base = parameters.base
    height = parameters.perpendicular_height
    product = base * height
    area = f"{product // 2}.5" if product % 2 else str(product // 2)

    visual_scale = 12 / max(base, height)
    width_px = round(base * 32 * visual_scale)
    height_px = round(height * 16 * visual_scale)
    left = (640 - width_px) // 2
    right = left + width_px
    base_y = 200
    apex_x = left + width_px // 2
    apex_y = base_y - height_px
    # Keep the maximum-height rectangle clear of its SVG label and the
    # persistent caption while preserving the existing diagram scale.
    rect_top = 6
    rect_bottom = rect_top + height_px
    html = Template(
        Path(__file__).with_name("triangle_area.html").read_text(encoding="utf-8")
    ).substitute(
        base=base,
        height=height,
        area=area,
        left=left,
        right=right,
        apex_x=apex_x,
        apex_y=apex_y,
        base_y=base_y,
        right_angle_top=base_y - 18,
        rect_top=rect_top,
        rect_bottom=rect_bottom,
        triangle_points=f"{left},{base_y} {right},{base_y} {apex_x},{apex_y}",
        rectangle_left=left,
        rectangle_right=right,
    )
    subtitles = (
        "WEBVTT\n\n"
        "00:00:00.000 --> 00:00:04.000\n"
        "The perpendicular height meets the base at a right angle.\n\n"
        "00:00:04.000 --> 00:00:08.000\n"
        "A diagonal divides the rectangle into two equal areas.\n\n"
        f"00:00:08.000 --> 00:00:12.000\nArea is {base} times {height} divided by two: "
        f"{area} square units.\n"
    )
    manifest = {
        "template": definition.template,
        "template_version": 1,
        "activity_uuid": activity_uuid,
        "activity_version": activity_version,
        "review_state": "teacher_review_required",
        "source": "Studytomy triangle-area template",
        "parameters": {
            "base": base,
            "perpendicular_height": height,
            "area_square_units": area,
        },
    }
    with BytesIO() as target:
        with ZipFile(target, "w", compression=ZIP_DEFLATED) as archive:
            archive.writestr("index.html", html)
            archive.writestr(definition.caption_filename, subtitles)
            archive.writestr("studytomy-media.json", json.dumps(manifest, sort_keys=True))
        return target.getvalue()
