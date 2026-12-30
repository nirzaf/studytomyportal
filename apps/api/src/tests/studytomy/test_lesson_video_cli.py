"""Exercise the local MCP protocol with the native block and version contracts."""

import hashlib
import json
import os
import sys
from copy import deepcopy
from pathlib import Path

import httpx
import pytest
from mcp.client import Client
from mcp.client.stdio import StdioServerParameters

from scripts import studytomy_course_import as importer
from scripts import studytomy_lesson_video as videos
from src.services.mcp.lesson_video import place_video, video_slot

COURSE = "course_732e1c77-3f6b-4d2b-956f-163dbd5d2b7a"
ACTIVITY = "activity_4bdbf898-03b0-4063-96d5-e5c9ead68baf"
BLOCK = "block_de38a797-cdd9-4191-a4a5-210a152c0fda"
MP4 = b"\x00\x00\x00\x20ftypisom" + b"\x00" * 32
EMPTY = {"type": "blockVideo", "attrs": {"blockObject": None}}
OBJECTIVE = {"type": "callout", "content": [{"type": "paragraph"}]}
QUIZ = {"type": "blockQuiz", "attrs": {"questions": [{"text": "Keep this"}]}}
DOC = {"type": "doc", "content": [OBJECTIVE, EMPTY, QUIZ, {"type": "paragraph"}]}
ARGS = {
    "course_uuid": COURSE,
    "activity_uuid": ACTIVITY,
    "file": "video.mp4",
    "sha256": hashlib.sha256(MP4).hexdigest(),
}
WRITE = dict(ARGS, expected_version=2)
TOOL = "upload_lesson_video"


class PortalStub:
    def __init__(self):
        self.activity = dict(
            activity_type="TYPE_DYNAMIC",
            activity_sub_type="SUBTYPE_DYNAMIC_PAGE",
            current_version=2,
            published=True,
            activity_uuid=ACTIVITY,
            org_id=1,
            course_id=7,
            id=11,
            content=deepcopy(DOC),
        )
        self.block = dict(
            block_type="BLOCK_VIDEO",
            block_uuid=BLOCK,
            org_id=1,
            course_id=7,
            activity_id=11,
            content=dict(
                file_id="media",
                file_format="mp4",
                file_size=len(MP4),
                activity_uuid=ACTIVITY,
            ),
        )
        self.fail = None
        self.writes = []

    def __call__(self, request):
        def ok(data):
            return httpx.Response(200, json=data)

        assert request.url.host == "lms.studytomy.com" and request.url.scheme == "https"
        path = request.url.path.removeprefix("/api/v1/")
        if path == "orgs/slug/default":
            assert "authorization" not in request.headers
            return ok(
                dict(slug="default", name="Studytomy Portal", id=1, org_uuid="org_test")
            )
        assert request.headers["authorization"] == "Bearer test"
        if path == "mcp/orgs/1/access":
            return ok(dict(is_api_token=False, org_id=1, org_uuid="org_test"))
        if path == f"activities/{ACTIVITY}/editor-bootstrap":
            if self.fail == "denied":
                return httpx.Response(403, text="sensitive error")
            return ok(
                dict(course=dict(org_id=1, course_uuid=COURSE), activity=self.activity)
            )
        if path == "blocks/video" and request.method == "GET":
            assert request.url.params["block_uuid"] == BLOCK
            return ok(self.block)
        self.writes.append(request.method)
        if path == "blocks/video":
            assert request.method == "POST"
            assert b'name="file_object"' in request.content and MP4 in request.content
            assert (
                b'name="activity_uuid"' in request.content
                and ACTIVITY.encode() in request.content
            )
            if self.fail == "lost_upload":
                raise httpx.ReadTimeout("sensitive error")
            return ok(self.block)
        assert path == f"activities/{ACTIVITY}" and request.method == "PUT"
        data = json.loads(request.content)
        assert set(data) == {"expected_current_version", "content"}
        assert data["expected_current_version"] == self.activity["current_version"]
        if self.fail == "conflict":
            self.activity["current_version"] += 1
            self.activity["content"]["content"].append(
                {"type": "paragraph", "attrs": {"id": "another-editor"}}
            )
            return httpx.Response(409, text="sensitive error")
        self.activity["content"] = data["content"]
        self.activity["current_version"] += 1
        if self.fail == "lost_save":
            raise httpx.ReadTimeout("sensitive error")
        if self.fail == "dropped":
            self.activity["content"] = deepcopy(DOC)
        return ok(self.activity)


@pytest.fixture
def local(tmp_path, monkeypatch):
    monkeypatch.setattr(importer, "PORTAL_ORG_UUID", "org_test")
    folder = tmp_path.resolve()
    (folder / "video.mp4").write_bytes(MP4)
    monkeypatch.setattr(importer, "read_member_token", lambda: "test")
    return folder, PortalStub()


def connect(folder, stub):
    return Client(
        videos.make_video_server(folder, True, transport=httpx.MockTransport(stub))
    )


async def call(client, name, args):
    reply = await client.call_tool(name, args)
    assert not reply.is_error, str(reply.content)
    return json.loads(reply.content[0].text)


async def refused(client, args):
    result = await client.call_tool(TOOL, args)
    assert result.is_error
    assert "sensitive error" not in str(result.content)


@pytest.mark.asyncio
async def test_real_stdio_read_only_single_file(local):
    folder, _ = local
    (folder / "other.mp4").write_bytes(MP4)
    args = [
        str(Path(importer.__file__).resolve()),
        "serve-videos",
        str(folder / "video.mp4"),
    ]
    async with Client(
        StdioServerParameters(command=sys.executable, args=args)
    ) as client:
        tools = (await client.list_tools()).tools
        assert {t.name for t in tools} == {"list_lesson_videos", "plan_lesson_video"}
        assert all(t.annotations.read_only_hint for t in tools)
        result = await call(client, "list_lesson_videos", {})
        assert result["items"] == [
            dict(file="video.mp4", sha256=ARGS["sha256"], format="mp4", bytes=len(MP4))
        ]
    assert not (folder / videos.JOURNAL).exists()


@pytest.mark.asyncio
@pytest.mark.parametrize("published", [True, False])
async def test_plan_attach_verify_and_repeat(local, published):
    folder, stub = local
    stub.activity["published"] = published
    async with connect(folder, stub) as client:
        plan = await call(client, "plan_lesson_video", ARGS)
        assert plan["expected_version"] == 2 and plan["index"] == 1
        assert plan["published"] is published and "questions" not in str(plan)
        assert not (folder / videos.JOURNAL).exists() and not stub.writes
        saved = await call(client, TOOL, WRITE)
        assert saved["status"] == "saved" and saved["version"] == 3
        assert saved["block_uuid"] == BLOCK
        assert (await call(client, TOOL, WRITE))["status"] == "already_attached"
        await refused(client, dict(WRITE, size="large"))
    assert stub.writes == ["POST", "PUT"]
    assert stub.activity["published"] is published
    expected = deepcopy(DOC)
    expected["content"][1]["attrs"]["blockObject"] = dict(stub.block, size="medium")
    assert stub.activity["content"] == expected
    assert "questions" not in (folder / videos.JOURNAL).read_text()


@pytest.mark.asyncio
@pytest.mark.parametrize(
    "problem",
    [
        "version",
        "org",
        "denied",
        "path",
        "wrong_course",
        "hash",
        "locked",
        "occupied",
        "malformed",
        "type",
    ],
)
async def test_refuse_before_upload(local, problem):
    folder, stub = local
    changes = {
        "version": {"expected_version": 1},
        "path": {"file": "../video.mp4"},
        "wrong_course": {"course_uuid": COURSE.replace("732e", "732f")},
        "hash": {"sha256": "0" * 64},
    }
    if problem == "org":
        stub.activity["org_id"] = 2
    if problem == "locked":
        stub.activity["is_locked"] = True
    if problem == "occupied":
        stub.activity["content"]["content"][1]["attrs"]["blockObject"] = stub.block
    if problem == "type":
        stub.activity["activity_sub_type"] = "SUBTYPE_DYNAMIC_EMBED"
    if problem == "malformed":
        (folder / "video.mp4").write_bytes(b"invalid video content")
    stub.fail = problem
    async with connect(folder, stub) as client:
        await refused(client, dict(WRITE, **changes.get(problem, {})))
    assert not stub.writes


@pytest.mark.asyncio
@pytest.mark.parametrize(
    "problem", ["wrong_block", "lost_upload", "lost_save", "conflict", "dropped"]
)
async def test_safe_retries(local, problem):
    folder, stub = local
    stub.fail = problem
    if problem == "wrong_block":
        stub.block["activity_id"] = 12
    async with connect(folder, stub) as client:
        await refused(client, WRITE)
    stub.fail = None
    async with connect(folder, stub) as client:
        if problem == "lost_save":
            assert (await call(client, TOOL, WRITE))["status"] == "already_attached"
        else:
            await refused(client, WRITE)
        if problem == "conflict":
            await call(client, TOOL, dict(WRITE, expected_version=3))
            assert (
                stub.activity["content"]["content"][-1]["attrs"]["id"]
                == "another-editor"
            )
    assert stub.writes.count("POST") == 1
    if problem in ("lost_upload", "wrong_block"):
        assert "PUT" not in stub.writes


def test_video_formats_and_bounds(local, monkeypatch):
    folder, _ = local
    webm = folder / "lesson.webm"
    webm.write_bytes(b"\x1a\x45\xdf\xa3" + b"webm" * 8)
    assert videos.inspect_video(webm)["format"] == "webm"
    also = folder / "linked.webm"
    os.link(webm, also)
    with pytest.raises(importer.ImportProblem):
        videos.inspect_video(also)
    monkeypatch.setattr(videos, "MAX_VIDEO", 20)
    with pytest.raises(importer.ImportProblem):
        videos.inspect_video(folder / "video.mp4")


def test_top_level_placement_and_no_nested_overwrites():
    block = PortalStub().block
    for original, expected in [
        ([], 0),
        ([QUIZ], 0),
        ([OBJECTIVE, QUIZ], 1),
        ([QUIZ, EMPTY], 1),
    ]:
        doc = {"type": "doc", "content": deepcopy(original)}
        result = place_video(doc, block, "large")
        assert doc["content"] == original
        player = result["content"].pop(expected)
        assert player["attrs"]["blockObject"] == dict(block, size="large")
        assert result["content"] == [n for n in original if n != EMPTY]
    for nodes in [
        [EMPTY, EMPTY],
        [{"type": "toggleBlock", "content": [EMPTY]}],
        [None],
    ]:
        with pytest.raises(ValueError):
            video_slot({"type": "doc", "content": nodes})
