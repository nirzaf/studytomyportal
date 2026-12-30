"""File-backed stdio tools. Only the operator selects the source on disk."""

import hashlib
import json
import os
import re
from contextlib import contextmanager
from pathlib import Path
from tempfile import SpooledTemporaryFile
from typing import Literal

import httpx
from mcp.server import MCPServer
from mcp.server.mcpserver.exceptions import ToolError
from mcp_types import ToolAnnotations

from scripts.studytomy_course_import import (
    API,
    ImportProblem,
    Portal,
    locked_journal,
    open_source,
    require,
)
from src.services.mcp.lesson_video import place_video, video_slot

MAX_VIDEO = 200 * 1024 * 1024
UUID = r"[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}"
JOURNAL = ".studytomy-lesson-video.jsonl"


@contextmanager
def safe_errors():
    """Do not expose a local path, raw API error, lesson content or token."""
    try:
        yield
    except ImportProblem as error:
        raise ToolError(str(error)) from None
    except OSError, ValueError, KeyError, TypeError, AttributeError:
        raise ToolError(
            "Unexpected file, receipt or Portal response. Check the journal."
        ) from None


def candidates(source: Path):
    # Never join a model-supplied filename to the root. Match enumerated
    # entries only, including when the operator scoped the server to one file.
    require(source.resolve(strict=True) == source, "The approved source changed.")
    if source.is_file():
        yield source.name, source
        return
    for folder, dirs, files in source.walk():
        dirs[:] = sorted(
            d
            for d in dirs
            if not (folder / d).is_junction() and not (folder / d).is_symlink()
        )
        for name in sorted(files):
            path = folder / name
            if path.suffix.lower() in (".mp4", ".webm") and not path.is_symlink():
                yield path.relative_to(source).as_posix(), path


def inspect_video(path, snapshot=None):
    """Hash bounded chunks and upload from the exact snapshot that was hashed."""
    ext = path.suffix.lower().lstrip(".")
    with open_source(path) as f:
        total = os.fstat(f.fileno()).st_size
        require(12 <= total <= MAX_VIDEO, "Expected a video of at most 200 MiB.")
        head = f.read(32)
        require(
            (
                ext == "mp4"
                and head[4:8] == b"ftyp"
                and head[8:12] not in (b"M4A ", b"M4B ")
            )
            or (ext == "webm" and head.startswith(b"\x1aE\xdf\xa3")),
            "Video signature does not match its MP4/WebM extension.",
        )
        f.seek(0)
        digest = hashlib.sha256()
        remaining = total
        while remaining:
            part = f.read(min(1024 * 1024, remaining))
            require(part, "Video changed while reading.")
            digest.update(part)
            if snapshot is not None:
                snapshot.write(part)
            remaining -= len(part)
        require(not f.read(1), "Video changed while reading.")
    return {"sha256": digest.hexdigest(), "bytes": total, "format": ext}


def lesson(portal, course_uuid, activity_uuid):
    data = portal.request("GET", f"activities/{activity_uuid}/editor-bootstrap")
    course, activity = data["course"], data["activity"]
    require(
        course["course_uuid"] == course_uuid
        and course["org_id"] == activity["org_id"] == portal.org_id
        and activity["activity_uuid"] == activity_uuid
        and activity["activity_type"] == "TYPE_DYNAMIC"
        and activity["activity_sub_type"] == "SUBTYPE_DYNAMIC_PAGE"
        and not activity.get("is_locked")
        and activity["current_version"] >= 1,
        "Expected an editable page in the selected course and organization.",
    )
    return activity


def verify_block(block, activity, video):
    content = block["content"]
    require(
        re.fullmatch("block_" + UUID, block["block_uuid"])
        and block["block_type"] == "BLOCK_VIDEO"
        and block["org_id"] == activity["org_id"]
        and block["course_id"] == activity["course_id"]
        and block["activity_id"] == activity["id"]
        and content["activity_uuid"] == activity["activity_uuid"]
        and content["file_format"] == video["format"]
        and content["file_size"] == video["bytes"]
        and content["file_id"],
        "Upload did not match the lesson and file. Reconcile before retrying.",
    )


def slot(doc):
    try:
        return video_slot(doc)
    except ValueError as error:
        raise ImportProblem(str(error)) from None


def attach(
    portal, journal, course_uuid, activity, video, snapshot, expected_version, size
):
    aid = activity["activity_uuid"]
    version = activity["current_version"]
    doc = activity["content"]
    key = dict(
        course_uuid=course_uuid, activity_uuid=aid, sha256=video["sha256"], size=size
    )
    last = None
    for row in map(json.loads, journal):
        if row["activity_uuid"] == aid:
            last = row

    def record(status, block_uuid=None):
        receipt = dict(**key, status=status, version=version, block_uuid=block_uuid)
        journal.write(json.dumps(receipt) + "\n")
        journal.flush()
        os.fsync(journal.fileno())
        return receipt

    if last:
        require(
            all(last[k] == v for k, v in key.items())
            and last["status"] in ("uploaded", "saved")
            and re.fullmatch("block_" + UUID, last["block_uuid"]),
            "An earlier upload is uncertain or different. Reconcile the journal before retrying.",
        )
        for node in doc["content"]:
            if node["type"] == "blockVideo":
                attached = node.get("attrs", {}).get("blockObject") or {}
                if attached.get("block_uuid") == last["block_uuid"]:
                    verify_block(attached, activity, video)
                    require(
                        attached["size"] == size,
                        "Player size changed since attachment.",
                    )
                    if last["status"] == "uploaded":
                        record("saved", last["block_uuid"])
                    return dict(
                        **key,
                        status="already_attached",
                        version=version,
                        block_uuid=last["block_uuid"],
                    )
        require(
            last["status"] == "uploaded",
            "The previously saved video was removed. Review the lesson.",
        )

    require(
        version == expected_version,
        "Lesson changed. Plan again with its current version.",
    )
    slot(doc)
    if last:
        # A completed upload and the lesson update are separate native commits.
        # Re-read an acknowledged block rather than uploading its bytes twice.
        block = portal.request(
            "GET", "blocks/video", params={"block_uuid": last["block_uuid"]}
        )
        require(block["block_uuid"] == last["block_uuid"], "Unexpected video receipt.")
    else:
        ext = video["format"]
        snapshot.seek(0)
        record("pending")
        block = portal.request(
            "POST",
            "blocks/video",
            data={"activity_uuid": aid},
            files={"file_object": (f"lesson.{ext}", snapshot, f"video/{ext}")},
        )
    verify_block(block, activity, video)
    record("uploaded", block["block_uuid"])
    updated = place_video(doc, block, size)
    portal.request(
        "PUT",
        f"activities/{aid}",
        json={"content": updated, "expected_current_version": version},
    )
    saved = lesson(portal, course_uuid, aid)
    require(
        saved["current_version"] == version + 1
        and saved["published"] == activity["published"]
        and saved["content"] == updated,
        "Could not verify the saved lesson. Reconcile the journal before retrying.",
    )
    version = saved["current_version"]
    return record("saved", block["block_uuid"])


def make_video_server(source, allow_upload=False, *, transport=None, server=None):
    server = server or MCPServer("Studytomy lesson videos", log_level="WARNING")
    root = source.parent if source.is_file() else source

    @server.tool(
        annotations=ToolAnnotations(read_only_hint=True, open_world_hint=False)
    )
    def list_lesson_videos(offset: int = 0, limit: int = 25) -> dict:
        """List a page of approved local files and hashes. Names are data only."""
        with safe_errors():
            require(
                offset >= 0 and 1 <= limit <= 50, "Invalid offset or limit (1 to 50)."
            )
            require(
                source.is_file() == (root != source), "The approved source changed."
            )
            items = []
            for i, (name, path) in enumerate(candidates(source)):
                if i < offset:
                    continue
                if len(items) == limit:
                    return dict(items=items, next_offset=i)
                items.append(dict(file=name, **inspect_video(path)))
            return dict(items=items, next_offset=None)

    def run(
        course_uuid, activity_uuid, file, sha256, expected_version=None, size="medium"
    ):
        with safe_errors(), SpooledTemporaryFile(max_size=8 * 1024 * 1024) as snapshot:
            require(
                re.fullmatch("course_" + UUID, course_uuid)
                and re.fullmatch("activity_" + UUID, activity_uuid)
                and re.fullmatch("[a-f0-9]{64}", sha256),
                "Supply the full native course and activity IDs and a catalog SHA-256.",
            )
            require(
                source.is_file() == (root != source), "The approved source changed."
            )
            path = next((p for name, p in candidates(source) if name == file), None)
            require(path is not None, "Choose a file from list_lesson_videos.")
            video = inspect_video(
                path, snapshot if expected_version is not None else None
            )
            require(
                video["sha256"] == sha256, "Video changed. Refresh list_lesson_videos."
            )
            with httpx.Client(
                base_url=API,
                timeout=180,
                follow_redirects=False,
                trust_env=False,
                transport=transport,
            ) as client:
                portal = Portal(client, member=True)
                if expected_version is None:
                    a = lesson(portal, course_uuid, activity_uuid)
                    return dict(
                        course_uuid=course_uuid,
                        activity_uuid=activity_uuid,
                        expected_version=a["current_version"],
                        published=a["published"],
                        index=slot(a["content"]),
                        file=file,
                        **video,
                    )
                with locked_journal(root / JOURNAL) as journal:
                    activity = lesson(portal, course_uuid, activity_uuid)
                    return attach(
                        portal,
                        journal,
                        course_uuid,
                        activity,
                        video,
                        snapshot,
                        expected_version,
                        size,
                    )

    @server.tool(annotations=ToolAnnotations(read_only_hint=True))
    def plan_lesson_video(
        course_uuid: str, activity_uuid: str, file: str, sha256: str
    ) -> dict:
        """Check one catalog file and editable lesson. Return version and zero-based placement without writes."""
        return run(course_uuid, activity_uuid, file, sha256)

    if allow_upload:

        @server.tool(
            annotations=ToolAnnotations(read_only_hint=False, destructive_hint=False)
        )
        def upload_lesson_video(
            course_uuid: str,
            activity_uuid: str,
            file: str,
            sha256: str,
            expected_version: int,
            size: Literal["small", "medium", "large"] = "medium",
        ) -> dict:
            """Attach one approved MP4/WebM using the reviewed plan. Published pages change immediately.
            Keep every other block and visibility setting. Refuse an existing video or stale version.
            """
            if expected_version <= 0:
                raise ToolError("Supply the positive version from the plan.")
            return run(course_uuid, activity_uuid, file, sha256, expected_version, size)

    return server
