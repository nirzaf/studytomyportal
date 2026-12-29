import json
import re
from io import BytesIO
from zipfile import ZipFile

import pytest
from pydantic import ValidationError

from src.services.ai.chapters import parse_vtt_cues
from src.services.studytomy.media_templates import (
    TriangleAreaParameters,
    build_media_template_project,
    build_triangle_area_project,
    media_template_definition,
)


@pytest.mark.parametrize(
    "parameters",
    [
        {"base": 1, "perpendicular_height": 4},
        {"base": 6, "perpendicular_height": 13},
        {"base": 6.5, "perpendicular_height": 4},
        {"base": True, "perpendicular_height": 4},
        {"base": 6, "perpendicular_height": 4, "formula": "unsafe"},
    ],
)
def test_triangle_area_parameters_are_bounded_strict_integers(parameters):
    with pytest.raises(ValidationError):
        TriangleAreaParameters.model_validate(parameters)


@pytest.mark.parametrize(
    ("base", "height", "area"),
    [(6, 4, "12"), (5, 3, "7.5"), (12, 12, "72")],
)
def test_triangle_area_project_has_exact_math_perpendicular_geometry_and_review_state(base, height, area):
    project = build_triangle_area_project(
        TriangleAreaParameters(base=base, perpendicular_height=height),
        activity_uuid="activity_fixture",
        activity_version=3,
    )
    with ZipFile(BytesIO(project)) as archive:
        html = archive.read("index.html").decode()
        manifest = json.loads(archive.read("studytomy-media.json"))
        cues = parse_vtt_cues(archive.read("triangle-area.vtt").decode())

    assert f"{base} × {height} ÷ 2 = {area} square units" in html
    assert '<line class="altitude"' in html
    assert '<path class="right-angle"' in html
    assert 'data-duration="12"' in html
    assert "A diagonal halves the rectangle" in html
    assert "Area = ½ × base × perpendicular height. Diagrams not to scale." in html
    assert manifest["template"] == "triangle-area"
    assert manifest["parameters"]["area_square_units"] == area
    assert manifest["review_state"] == "teacher_review_required"
    assert [(cue[0], cue[1]) for cue in cues] == [(0, 4), (4, 8), (8, 12)]


def test_triangle_area_scenes_keep_lesson_context_inside_each_timed_clip():
    project = build_triangle_area_project(
        TriangleAreaParameters(base=5, perpendicular_height=4),
        activity_uuid="activity_fixture",
        activity_version=3,
    )
    with ZipFile(BytesIO(project)) as archive:
        html = archive.read("index.html").decode()

    assert html.count('class="clip scene') == 3
    assert html.count("Studytomy · Mathematics") == 3
    assert html.count('<strong class="lesson-title">Area of a triangle</strong>') == 3
    assert "bottom: 10px" in html


def test_triangle_area_visual_scale_keeps_minimum_measurements_readable():
    project = build_triangle_area_project(
        TriangleAreaParameters(base=2, perpendicular_height=2),
        activity_uuid="activity_fixture",
        activity_version=3,
    )
    with ZipFile(BytesIO(project)) as archive:
        html = archive.read("index.html").decode()

    assert 'points="128,200 512,200 320,8"' in html


@pytest.mark.parametrize(("base", "height"), [(2, 2), (5, 4), (3, 3), (12, 12)])
def test_triangle_area_rectangle_label_clears_maximum_height_diagram(base, height):
    project = build_triangle_area_project(
        TriangleAreaParameters(base=base, perpendicular_height=height),
        activity_uuid="activity_fixture",
        activity_version=3,
    )
    with ZipFile(BytesIO(project)) as archive:
        html = archive.read("index.html").decode()

    rectangle = re.search(
        r'<polygon class="bottom-triangle" points="\d+,\d+ \d+,\d+ (\d+),(\d+)"',
        html,
    )
    label = re.search(
        r'<text class="dimension" x="320" y="(\d+)" text-anchor="middle">'
        r"same base and perpendicular height</text>",
        html,
    )
    assert rectangle is not None and label is not None
    rectangle_bottom = int(rectangle.group(2))
    label_baseline = int(label.group(1))
    assert rectangle_bottom + 20 <= label_baseline


def test_template_discriminator_and_profile_keep_fraction_contract_and_triangle_files_separate():
    assert media_template_definition("equivalent-fractions").video_filename == "equivalent-fractions.mp4"
    assert media_template_definition("triangle-area").caption_filename == "triangle-area.vtt"
    project = build_media_template_project(
        {"template": "triangle-area", "parameters": {"base": 6, "perpendicular_height": 4}},
        activity_uuid="activity_fixture",
        activity_version=3,
    )
    with ZipFile(BytesIO(project)) as archive:
        assert "triangle-area.vtt" in archive.namelist()
        assert "equivalent-fractions.vtt" not in archive.namelist()

    with pytest.raises(ValidationError):
        build_media_template_project(
            {"template": "arbitrary-html", "parameters": {"html": "<script>"}},
            activity_uuid="activity_fixture",
            activity_version=3,
        )

    with pytest.raises(ValueError, match="Unsupported educational media template"):
        media_template_definition("generated-html")
