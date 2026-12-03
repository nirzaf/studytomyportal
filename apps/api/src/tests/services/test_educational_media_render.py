import asyncio
from io import BytesIO
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import Mock
from zipfile import ZipFile

import pytest
from fastapi import HTTPException

from src.services.studytomy.media_templates import EquivalentFractionsParameters, build_equivalent_fractions_project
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
