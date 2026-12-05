"""Run an operator-installed renderer on a trusted educational template."""

import asyncio
import json
import logging
import os
import shutil
import signal
import wave
from contextlib import suppress
from io import BytesIO
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZIP_STORED, ZipFile

from fastapi import HTTPException
from redis.exceptions import RedisError

from src.core.redis import get_redis_client
from src.services.ai.chapters import parse_vtt_cues
from src.services.studytomy.media_templates import MediaTemplateDefinition, media_template_definition

_RENDER_TIMEOUT = 40
_RENDER_LEASE_SECONDS = 90
_RENDER_LOCK = "studytomy:educational-media:renderer:v1"
_MAX_VIDEO_BYTES = 8 * 1024 * 1024
_MAX_POSTER_BYTES = 512 * 1024
_MAX_NARRATION_BYTES = 512 * 1024
_NARRATION_EXECUTABLE = "LEARNHOUSE_STUDYTOMY_NARRATION_EXECUTABLE"
_NARRATION_SPEEDS = (235, 180)
_MANIFEST_NAME = "studytomy-media.json"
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


def fraction_narration_available() -> bool:
    return _operator_executable(_NARRATION_EXECUTABLE) is not None


async def _run_render_tool(
    argv: list[str], directory: Path, env: dict[str, str], timeout: int, *, speech: str | None = None,
) -> None:
    process = await asyncio.create_subprocess_exec(
        *argv, cwd=directory, env=env, start_new_session=True,
        stdin=asyncio.subprocess.DEVNULL if speech is None else asyncio.subprocess.PIPE,
        stdout=asyncio.subprocess.DEVNULL, stderr=asyncio.subprocess.DEVNULL,
    )
    try:
        if speech is None:
            await asyncio.wait_for(process.wait(), timeout)
        else:
            await asyncio.wait_for(process.communicate(speech.encode("utf-8")), timeout)
        if process.returncode != 0:
            raise RuntimeError("Media tool exited unsuccessfully")
    finally:
        if process.returncode is None:
            # HyperFrames can launch Chromium and an encoder. Kill the process
            # group so a cancelled request cannot leave those processes running.
            with suppress(ProcessLookupError):
                os.killpg(process.pid, signal.SIGKILL)
            await process.wait()


async def _narrate_project(
    project: bytes,
    composition: Path,
    env: dict[str, str],
    executable: str,
    definition: MediaTemplateDefinition,
) -> bytes:
    with ZipFile(BytesIO(project)) as archive:
        captions = archive.read(definition.caption_filename)
        manifest = json.loads(archive.read(_MANIFEST_NAME))
    cues = parse_vtt_cues(captions.decode("utf-8"))
    if len(cues) != len(definition.narration_speeds):
        raise RuntimeError("Unexpected narration cue count")
    clips = []
    for index, ((start, end, speech), speed, window) in enumerate(
        zip(cues, definition.narration_speeds, definition.narration_windows, strict=True), 1,
    ):
        if (start, end) != window:
            raise RuntimeError("Unexpected narration cue timing")
        audio = composition / f"narration-{index}.wav"
        await _run_render_tool([
            executable, "-v", "en-gb", "-s", str(speed), "-w", str(audio), "--stdin",
        ], composition, env, 7, speech=speech)
        if not 0 < audio.stat().st_size <= _MAX_NARRATION_BYTES:
            raise RuntimeError("Narration file exceeds its bounds")
        with wave.open(str(audio), "rb") as track:
            duration = track.getnframes() / track.getframerate()
        if not 0 < duration <= end - start:
            raise RuntimeError("Narration exceeds its caption slot")
        clips.append(
            f'  <audio id="narration-{index}" src="{audio.name}" data-start="{start:g}" '
            f'data-duration="{end-start:g}" data-track-index="3"></audio>'
        )
    index_html = composition / "index.html"
    html = index_html.read_text(encoding="utf-8").replace("</main>", "\n".join(clips) + "\n</main>", 1)
    index_html.write_text(html, encoding="utf-8")
    manifest["narration"] = {
        "source": "local_synthesis", "locale": "en-GB", "timing": definition.caption_filename,
    }
    with BytesIO() as result:
        with ZipFile(result, "w", compression=ZIP_STORED) as archive:
            archive.writestr("index.html", html)
            archive.writestr(definition.caption_filename, captions)
            archive.writestr(_MANIFEST_NAME, json.dumps(manifest, sort_keys=True))
            for index in range(1, len(clips) + 1):
                filename = f"narration-{index}.wav"
                archive.write(composition / filename, filename)
        return result.getvalue()


def _bundle(
    project: bytes, video: Path, poster: Path, definition: MediaTemplateDefinition,
) -> bytes:
    if not 0 < video.stat().st_size <= _MAX_VIDEO_BYTES or not 0 < poster.stat().st_size <= _MAX_POSTER_BYTES:
        raise RuntimeError("Rendered assets exceed their bounds")
    mp4, png = video.read_bytes(), poster.read_bytes()
    if mp4[4:8] != b"ftyp" or not png.startswith(b"\x89PNG\r\n\x1a\n"):
        raise RuntimeError("The renderer produced an unexpected file format")
    with BytesIO(project) as result:
        with ZipFile(result, "a", compression=ZIP_STORED) as archive:
            archive.writestr(definition.video_filename, mp4)
            archive.writestr(definition.poster_filename, png)
        return result.getvalue()


def _project_definition(project: bytes) -> MediaTemplateDefinition:
    try:
        with ZipFile(BytesIO(project)) as archive:
            manifest = json.loads(archive.read(_MANIFEST_NAME))
        definition = media_template_definition(manifest["template"])
        if manifest.get("template_version") != 1:
            raise ValueError("Unsupported media template version")
        return definition
    except (KeyError, TypeError, ValueError, EOFError) as error:
        raise HTTPException(422, "The educational media project is invalid.") from error


async def render_media_template_project(project: bytes, *, narrate: bool = False) -> bytes:
    definition = _project_definition(project)
    executable = _operator_executable("LEARNHOUSE_STUDYTOMY_HYPERFRAMES_EXECUTABLE")
    browser = _operator_executable("LEARNHOUSE_STUDYTOMY_HYPERFRAMES_BROWSER")
    encoder = shutil.which("ffmpeg")
    if not executable or not browser or not encoder:
        raise HTTPException(503, "Local video rendering is unavailable.")
    narrator = _operator_executable(_NARRATION_EXECUTABLE) if narrate else None
    if narrate and not narrator:
        raise HTTPException(503, "Local narration is unavailable.")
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
            if narrator:
                data = os.getenv("LEARNHOUSE_STUDYTOMY_NARRATION_DATA")
                if data:
                    environment["ESPEAK_DATA_PATH"] = data
                project = await _narrate_project(project, composition, environment, narrator, definition)
            video, poster = directory / "lesson.mp4", directory / "poster.png"
            await _run_render_tool([
                executable, "render", str(composition), "--workers", "1", "--fps", "24",
                "--quality", "draft", "--no-browser-gpu", "--low-memory-mode", "-o", str(video),
            ], directory, environment, _RENDER_TIMEOUT)
            await _run_render_tool([
                encoder, "-v", "error", "-protocol_whitelist", "file", "-ss", str(definition.poster_second), "-i", str(video),
                "-frames:v", "1", str(poster),
            ], directory, environment, 8)
            if narrator:
                # Fail closed if the rendered video lacks a decodable voice track.
                await _run_render_tool([
                    encoder, "-v", "error", "-protocol_whitelist", "file", "-i", str(video),
                    "-map", "0:a:0", "-t", "1", "-f", "null", "-",
                ], directory, environment, 5)
            return await asyncio.to_thread(_bundle, project, video, poster, definition)
    except TimeoutError as error:
        raise HTTPException(504, "The video render timed out. Try again.") from error
    except (OSError, RuntimeError, EOFError, wave.Error) as error:
        logger.warning("Educational media render failed: %s", type(error).__name__)
        raise HTTPException(503, "The video could not be rendered. Try again.") from error
    finally:
        with suppress(RedisError):
            await asyncio.to_thread(lock.release)


async def render_fraction_project(project: bytes, *, narrate: bool = False) -> bytes:
    return await render_media_template_project(project, narrate=narrate)


async def render_triangle_area_project(project: bytes, *, narrate: bool = False) -> bytes:
    return await render_media_template_project(project, narrate=narrate)
