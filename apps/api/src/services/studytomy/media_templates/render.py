"""Run an operator-installed renderer on a trusted educational template."""

import asyncio
import logging
import os
import shutil
import signal
from contextlib import suppress
from io import BytesIO
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZIP_STORED, ZipFile

from fastapi import HTTPException
from redis.exceptions import RedisError

from src.core.redis import get_redis_client

_RENDER_TIMEOUT = 40
_RENDER_LEASE_SECONDS = 75
_RENDER_LOCK = "studytomy:educational-media:renderer:v1"
_MAX_VIDEO_BYTES = 8 * 1024 * 1024
_MAX_POSTER_BYTES = 512 * 1024
logger = logging.getLogger(__name__)


def _operator_executable(variable: str) -> str | None:
    path = Path(os.getenv(variable, ""))
    if path.is_absolute() and path.is_file() and os.access(path, os.X_OK):
        return str(path)
    return None


def fraction_render_available() -> bool:
    return bool(
        _operator_executable("LEARNHOUSE_STUDYTOMY_HYPERFRAMES_EXECUTABLE")
        and _operator_executable("LEARNHOUSE_STUDYTOMY_HYPERFRAMES_BROWSER")
        and shutil.which("ffmpeg")
    )


async def _run_render_tool(argv: list[str], directory: Path, env: dict[str, str], timeout: int) -> None:
    process = await asyncio.create_subprocess_exec(
        *argv, cwd=directory, env=env, start_new_session=True,
        stdin=asyncio.subprocess.DEVNULL, stdout=asyncio.subprocess.DEVNULL, stderr=asyncio.subprocess.DEVNULL,
    )
    try:
        if await asyncio.wait_for(process.wait(), timeout) != 0:
            raise RuntimeError("Media tool exited unsuccessfully")
    finally:
        if process.returncode is None:
            # HyperFrames can launch Chromium and an encoder. Kill the process
            # group so a cancelled request cannot leave those processes running.
            with suppress(ProcessLookupError):
                os.killpg(process.pid, signal.SIGKILL)
            await process.wait()


def _bundle(project: bytes, video: Path, poster: Path) -> bytes:
    if not 0 < video.stat().st_size <= _MAX_VIDEO_BYTES or not 0 < poster.stat().st_size <= _MAX_POSTER_BYTES:
        raise RuntimeError("Rendered assets exceed their bounds")
    mp4, png = video.read_bytes(), poster.read_bytes()
    if mp4[4:8] != b"ftyp" or not png.startswith(b"\x89PNG\r\n\x1a\n"):
        raise RuntimeError("The renderer produced an unexpected file format")
    with BytesIO(project) as result:
        with ZipFile(result, "a", compression=ZIP_STORED) as archive:
            archive.writestr("equivalent-fractions.mp4", mp4)
            archive.writestr("equivalent-fractions-thumb.png", png)
        return result.getvalue()


async def render_fraction_project(project: bytes) -> bytes:
    executable = _operator_executable("LEARNHOUSE_STUDYTOMY_HYPERFRAMES_EXECUTABLE")
    browser = _operator_executable("LEARNHOUSE_STUDYTOMY_HYPERFRAMES_BROWSER")
    encoder = shutil.which("ffmpeg")
    if not executable or not browser or not encoder:
        raise HTTPException(503, "Local video rendering is unavailable.")
    redis = get_redis_client()
    if redis is None:
        raise HTTPException(503, "Local video rendering is unavailable.")
    lock = redis.lock(_RENDER_LOCK, timeout=_RENDER_LEASE_SECONDS, thread_local=False)
    try:
        acquired = await asyncio.to_thread(lock.acquire, blocking=False)
    except RedisError as error:
        raise HTTPException(503, "Local video rendering is temporarily unavailable.") from error
    if not acquired:
        raise HTTPException(429, "A video is already rendering. Try again shortly.", headers={"Retry-After": "10"})

    try:
        with TemporaryDirectory(prefix="studytomy-video-") as temporary:
            directory = Path(temporary)
            composition = directory / "composition"
            composition.mkdir()
            with ZipFile(BytesIO(project)) as archive:
                (composition / "index.html").write_bytes(archive.read("index.html"))
            environment = {
                "PATH": os.environ.get("PATH", os.defpath),
                "HOME": temporary,
                "TMPDIR": temporary,
                "LANG": "C.UTF-8",
                "HYPERFRAMES_BROWSER_PATH": browser,
                "HYPERFRAMES_NO_TELEMETRY": "1",
            }
            video, poster = directory / "lesson.mp4", directory / "poster.png"
            await _run_render_tool([
                executable, "render", str(composition), "--workers", "1", "--fps", "24",
                "--quality", "draft", "--no-browser-gpu", "--low-memory-mode", "-o", str(video),
            ], directory, environment, _RENDER_TIMEOUT)
            await _run_render_tool([
                encoder, "-v", "error", "-protocol_whitelist", "file", "-ss", "4", "-i", str(video),
                "-frames:v", "1", str(poster),
            ], directory, environment, 8)
            return await asyncio.to_thread(_bundle, project, video, poster)
    except TimeoutError as error:
        raise HTTPException(504, "The video render timed out. Try again.") from error
    except (OSError, RuntimeError) as error:
        logger.warning("Educational media render failed: %s", type(error).__name__)
        raise HTTPException(503, "The video could not be rendered. Try again.") from error
    finally:
        with suppress(RedisError):
            await asyncio.to_thread(lock.release)
