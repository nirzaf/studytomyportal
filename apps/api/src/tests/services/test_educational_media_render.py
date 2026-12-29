import asyncio
import json
import wave
from io import BytesIO
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import Mock
from zipfile import ZipFile

import pytest
from fastapi import HTTPException

from src.services.studytomy.media_templates import (
    EquivalentFractionsParameters,
    TriangleAreaParameters,
    build_equivalent_fractions_project,
    build_triangle_area_project,
)
from src.services.studytomy.media_templates import render


@pytest.fixture
def project():
    return build_equivalent_fractions_project(
        EquivalentFractionsParameters(numerator=2, denominator=3, scale=3),
        activity_uuid="activity_fixture", activity_version=1,
    )


def configure_runtime(monkeypatch):
    monkeypatch.setattr(render, "_operator_executable", lambda _: "/usr/local/bin/operator-tool")
    monkeypatch.setattr(render.shutil, "which", lambda _: "/usr/bin/ffmpeg")


async def test_busy_renderer_returns_retry_without_starting_another_process(monkeypatch, project):
    configure_runtime(monkeypatch)
    held = SimpleNamespace(acquire=Mock(return_value=False), release=Mock())
    monkeypatch.setattr(render, "get_redis_client", lambda: SimpleNamespace(lock=lambda *_, **__: held))
    with pytest.raises(HTTPException) as busy:
        await render.render_fraction_project(project)
    assert busy.value.status_code == 429
    assert busy.value.headers == {"Retry-After": "10"}
    held.release.assert_not_called()


async def test_renderer_packages_media_without_exposing_application_credentials(monkeypatch, project):
    configure_runtime(monkeypatch)
    monkeypatch.setenv("LEARNHOUSE_AUTH_JWT_SECRET_KEY", "synthetic-secret")
    lease = SimpleNamespace(acquire=Mock(return_value=True), release=Mock())
    monkeypatch.setattr(render, "get_redis_client", lambda: SimpleNamespace(lock=lambda *_, **__: lease))

    async def tool(argv, directory, env, timeout):
        assert "LEARNHOUSE_AUTH_JWT_SECRET_KEY" not in env
        assert env["HOME"] == str(directory) and timeout <= 40
        assert "activity_fixture" not in (directory / "composition" / "index.html").read_text()
        target = Path(argv[-1])
        if target.suffix == ".mp4":
            target.write_bytes(b"\x00\x00\x00\x10ftypisom")
        else:
            target.write_bytes(b"\x89PNG\r\n\x1a\n")

    monkeypatch.setattr(render, "_run_render_tool", tool)
    bundle = await render.render_fraction_project(project)
    with ZipFile(BytesIO(bundle)) as files:
        assert files.read("equivalent-fractions.mp4")[4:8] == b"ftyp"
        assert files.read("equivalent-fractions-thumb.png").startswith(b"\x89PNG")
        assert b"6 of 9 equal parts" in files.read("equivalent-fractions.vtt")
    lease.release.assert_called_once()


async def test_renderer_releases_capacity_after_task_cancellation(monkeypatch, project):
    configure_runtime(monkeypatch)
    lease = SimpleNamespace(acquire=Mock(return_value=True), release=Mock())
    monkeypatch.setattr(render, "get_redis_client", lambda: SimpleNamespace(lock=lambda *_, **__: lease))
    entered = asyncio.Event()

    async def tool(*args):
        entered.set()
        await asyncio.Future()

    monkeypatch.setattr(render, "_run_render_tool", tool)
    task = asyncio.create_task(render.render_fraction_project(project))
    await entered.wait()
    task.cancel()
    with pytest.raises(asyncio.CancelledError):
        await task
    lease.release.assert_called_once()


async def test_narration_uses_caption_text_and_includes_timed_source_audio(monkeypatch, project):
    configure_runtime(monkeypatch)
    lease = SimpleNamespace(acquire=Mock(return_value=True), release=Mock())
    monkeypatch.setattr(render, "get_redis_client", lambda: SimpleNamespace(lock=lambda *_, **__: lease))
    spoken = []

    async def tool(argv, directory, env, timeout, *, speech=None):
        if speech is not None:
            spoken.append(speech)
            with wave.open(argv[argv.index("-w") + 1], "wb") as audio:
                audio.setparams((1, 2, 8000, 0, "NONE", "not compressed"))
                audio.writeframes(b"\x01\x00" * 8000)
            return
        if argv[-1] == "-":
            assert "0:a:0" in argv
            return
        target = Path(argv[-1])
        if target.suffix == ".mp4":
            assert '<audio id="narration-2" src="narration-2.wav" data-start="2"' in (
                directory / "composition" / "index.html"
            ).read_text()
            target.write_bytes(b"\x00\x00\x00\x10ftypisom")
        else:
            target.write_bytes(b"\x89PNG\r\n\x1a\n")

    monkeypatch.setattr(render, "_run_render_tool", tool)
    bundle = await render.render_fraction_project(project, narrate=True)
    assert spoken == ["2 of 3 equal parts are shaded.", "6 of 9 equal parts cover the same area."]
    with ZipFile(BytesIO(bundle)) as files:
        assert {"narration-1.wav", "narration-2.wav"} <= set(files.namelist())
        assert json.loads(files.read("studytomy-media.json"))["narration"]["source"] == "local_synthesis"
    lease.release.assert_called_once()


async def test_overlong_narration_cannot_fall_back_to_a_silent_download(monkeypatch, project):
    configure_runtime(monkeypatch)
    lease = SimpleNamespace(acquire=Mock(return_value=True), release=Mock())
    monkeypatch.setattr(render, "get_redis_client", lambda: SimpleNamespace(lock=lambda *_, **__: lease))

    async def overlong(argv, directory, env, timeout, *, speech=None):
        assert speech is not None
        with wave.open(argv[argv.index("-w") + 1], "wb") as audio:
            audio.setparams((1, 2, 8000, 0, "NONE", "not compressed"))
            audio.writeframes(b"\x01\x00" * 24000)

    monkeypatch.setattr(render, "_run_render_tool", overlong)
    with pytest.raises(HTTPException) as failed:
        await render.render_fraction_project(project, narrate=True)
    assert failed.value.status_code == 503
    lease.release.assert_called_once()


async def test_triangle_area_narration_uses_its_three_caption_windows_and_filename(monkeypatch):
    project = build_triangle_area_project(
        TriangleAreaParameters(base=6, perpendicular_height=4),
        activity_uuid="activity_fixture",
        activity_version=1,
    )
    configure_runtime(monkeypatch)
    lease = SimpleNamespace(acquire=Mock(return_value=True), release=Mock())
    monkeypatch.setattr(render, "get_redis_client", lambda: SimpleNamespace(lock=lambda *_, **__: lease))
    spoken = []

    async def tool(argv, directory, env, timeout, *, speech=None):
        if speech is not None:
            spoken.append(speech)
            with wave.open(argv[argv.index("-w") + 1], "wb") as audio:
                audio.setparams((1, 2, 8000, 0, "NONE", "not compressed"))
                audio.writeframes(b"\x01\x00" * 4000)
            return
        if argv[-1] == "-":
            assert "0:a:0" in argv
            return
        target = Path(argv[-1])
        if target.suffix == ".mp4":
            html = (directory / "composition" / "index.html").read_text()
            assert 'data-start="0"' in html
            assert 'data-start="4"' in html
            assert 'data-start="8"' in html
            target.write_bytes(b"\x00\x00\x00\x10ftypisom")
        else:
            target.write_bytes(b"\x89PNG\r\n\x1a\n")

    monkeypatch.setattr(render, "_run_render_tool", tool)
    bundle = await render.render_triangle_area_project(project, narrate=True)
    assert spoken == [
        "The perpendicular height meets the base at a right angle.",
        "A diagonal divides the rectangle into two equal areas.",
        "Area is 6 times 4 divided by two: 12 square units.",
    ]
    with ZipFile(BytesIO(bundle)) as files:
        manifest = json.loads(files.read("studytomy-media.json"))
        assert manifest["narration"]["timing"] == "triangle-area.vtt"
        assert {"narration-1.wav", "narration-2.wav", "narration-3.wav"} <= set(files.namelist())
    lease.release.assert_called_once()
