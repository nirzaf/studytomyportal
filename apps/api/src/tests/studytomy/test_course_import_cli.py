"""Isolated tests of the local terminal and stdio importer. No live credentials."""

import json
import os
import sys
from pathlib import Path
from zipfile import ZipFile

import httpx
import pytest
from mcp.client import Client
from mcp.client.stdio import StdioServerParameters

from scripts import studytomy_course_import as importer

ENTRY = {"course_uuid": "course_src", "name": "Fractions", "path": "courses/course_src"}
REMOTE = {"course_uuid": "course_saved", "name": ENTRY["name"], "org_id": 1}


@pytest.fixture
def folder(tmp_path, monkeypatch):
    monkeypatch.setattr(importer, "PORTAL_ORG_UUID", "org_test")
    root = tmp_path.resolve() / "books"
    root.mkdir()
    token = tmp_path / "test-token"
    token.write_text("lh_" + "x" * 43)
    token.chmod(0o600)
    monkeypatch.setattr(importer, "TOKEN_FILE", token)
    monkeypatch.setenv(importer.WINDOWS_TOKEN_ENV, "lh_" + "x" * 43)
    with ZipFile(root / "maths.zip", "w") as z:
        z.writestr(
            "manifest.json",
            json.dumps(
                dict(
                    format="learnhouse-course-export", version="1.0.0", courses=[ENTRY]
                )
            ),
        )
        z.writestr(
            "courses/course_src/course.json",
            json.dumps(dict(ENTRY, thumbnail_image="cover.png")),
        )
        z.writestr("courses/course_src/thumbnails/cover.png", b"cover")
        z.writestr("courses/course_src/chapters/chapter_1/chapter.json", "{}")
        z.writestr(
            "courses/course_src/chapters/chapter_1/activities/activity_1/activity.json",
            '{"published":false}',
        )
    return root


def fake_portal(*, fail=None):
    saved = []
    posts = []

    def respond(req):
        assert req.url.host == "lms.studytomy.com" and req.url.scheme == "https"
        path = req.url.path.removeprefix("/api/v1/")
        if path == "orgs/slug/default":
            assert "authorization" not in req.headers
            return httpx.Response(
                200,
                json=dict(
                    slug="default",
                    id=2 if fail == "org" else 1,
                    org_uuid="org_other" if fail == "uuid" else "org_test",
                    name="Studytomy Portal" if fail == "uuid" else "Studytomy",
                ),
            )
        assert req.headers["authorization"] == "Bearer lh_" + "x" * 43
        if path == "mcp/orgs/1/access":
            return httpx.Response(
                403 if fail == "mcp_disabled" else 200,
                json=dict(org_id=1, org_uuid="org_test", is_api_token=True),
            )
        if path.startswith("courses/org_slug/default/page/"):
            assert req.url.params["include_unpublished"] == "true"
            if fail == "denied":
                return httpx.Response(403, text="never echo a response body")
            if fail == "page" and "/page/1/" in path:
                return httpx.Response(
                    200,
                    json=[
                        dict(REMOTE, course_uuid=f"course_{i}", name=str(i))
                        for i in range(100)
                    ],
                )
            return httpx.Response(200, json=saved)
        if path == "courses/course_saved/meta":
            return httpx.Response(
                200,
                json=dict(
                    REMOTE,
                    public=fail == "public",
                    published=False,
                    thumbnail_image="stored.png",
                    chapters=[{"activities": [{"published": fail == "published"}]}],
                ),
            )
        assert req.method == "POST" and req.url.params["org_id"] == "1"
        posts.append(path)
        if path == "courses/import/analyze":
            assert b'name="zip_file"' in req.read()
            return httpx.Response(
                200,
                json=dict(
                    temp_id="8d51b209-1786-4d54-9a49-f8236c3340b7",
                    courses=[
                        dict(
                            ENTRY,
                            chapters_count=1,
                            activities_count=1,
                            has_thumbnail=fail != "analysis",
                        )
                    ],
                ),
            )
        assert path == "courses/import"
        assert json.loads(req.content) == dict(
            temp_id="8d51b209-1786-4d54-9a49-f8236c3340b7",
            course_uuids=["course_src"],
            set_private=True,
            set_unpublished=True,
        )
        saved.append(REMOTE)
        if fail == "lost":
            raise httpx.ReadTimeout("lost after commit")
        return httpx.Response(
            200,
            json=dict(
                successful=1,
                failed=0,
                courses=[
                    dict(
                        success=True,
                        original_uuid="course_src",
                        new_uuid="course_saved",
                        name=ENTRY["name"],
                    )
                ],
            ),
        )

    return httpx.MockTransport(respond), saved, posts


def test_plan_create_verify_and_repeat(folder):
    transport, _, posts = fake_portal()
    plan = importer.run(folder, "plan", transport=transport)
    assert not posts and plan[0]["status"] == "new"
    assert not (folder / ".studytomy-import.jsonl").exists()
    created = importer.run(folder, "import", plan[0]["sha256"], True, transport)
    assert (
        created[0]["status"] == "created_verified"
        and created[0]["course_uuid"] == "course_saved"
    )
    assert (
        importer.run(folder, "import", transport=transport)[0]["status"] == "verified"
    )
    assert posts == ["courses/import/analyze", "courses/import"]


def test_stdio_zip_respects_mcp_policy_before_sending_content(folder):
    transport, _, posts = fake_portal(fail="mcp_disabled")
    with pytest.raises(importer.ImportProblem, match="HTTP 403"):
        importer.run(folder, "import", transport=transport, mcp=True)
    assert not posts


@pytest.mark.parametrize(
    "fail", ["org", "uuid", "denied", "analysis", "lost", "public", "published"]
)
def test_fails_closed(folder, fail):
    transport, _, posts = fake_portal(fail=fail)
    with pytest.raises(importer.ImportProblem) as error:
        importer.run(folder, "import", check_activities=True, transport=transport)
    assert "echo" not in str(error.value)
    if fail in ("org", "uuid", "denied"):
        assert not posts
    elif fail == "analysis":
        assert posts == ["courses/import/analyze"]
    else:
        with pytest.raises(importer.ImportProblem):
            importer.run(folder, "import", check_activities=True, transport=transport)
        assert posts.count("courses/import") == 1


def test_duplicate_on_second_page_and_folder_lock(folder):
    transport, saved, posts = fake_portal(fail="page")
    saved.append(dict(REMOTE, name=" FRACTIONS  "))
    assert (
        importer.run(folder, "import", transport=transport)[0]["status"] == "existing"
    )
    with (
        importer.journal(folder),
        pytest.raises(importer.ImportProblem, match="Another import"),
    ):
        importer.run(folder, "import", transport=transport)
    assert not posts


def test_reject_changed_files_and_unsafe_entries(folder):
    old = importer.catalog(folder)[0]
    package = folder / old.file
    with ZipFile(package, "a") as z:
        z.writestr("courses/course_src/other.json", "{}")
    with pytest.raises(importer.ImportProblem, match="Select"):
        importer.run(folder, "import", old.sha256)
    with ZipFile(package, "a") as z:
        z.writestr("../outside", "x")
    with pytest.raises(importer.ImportProblem, match="Unsafe"):
        importer.catalog(folder)


def test_token_source_is_os_specific(folder, monkeypatch):
    if os.name == "nt":
        monkeypatch.delenv(importer.WINDOWS_TOKEN_ENV)
        with pytest.raises(importer.ImportProblem, match=importer.WINDOWS_TOKEN_ENV):
            importer.read_token()
        monkeypatch.setenv(importer.WINDOWS_TOKEN_ENV, "invalid-secret")
        with pytest.raises(importer.ImportProblem) as error:
            importer.read_token()
        assert "invalid-secret" not in str(error.value)
    else:
        importer.TOKEN_FILE.chmod(0o644)
        with pytest.raises(importer.ImportProblem, match="private"):
            importer.read_token()


def test_reject_linked_files_and_journals(folder):
    package = folder / "maths.zip"
    link = folder / "linked.zip"
    try:
        link.symlink_to(package)
    except OSError as exc:
        if getattr(exc, "winerror", None) == 1314:
            pytest.skip("Windows symlink privilege unavailable")
        raise
    with pytest.raises(importer.ImportProblem, match="Symlink"):
        importer.catalog(folder)
    with pytest.raises(importer.ImportProblem), importer.locked_journal(link):
        pytest.fail("Journal must refuse symlinks")


def test_hard_links_are_refused(folder):
    alias = folder / "alias"
    alias.hardlink_to(folder / "maths.zip")
    with pytest.raises(importer.ImportProblem), importer.open_source(alias):
        pytest.fail("Source must refuse hard links")
    with pytest.raises(importer.ImportProblem), importer.locked_journal(alias):
        pytest.fail("Journal must refuse hard links")


def test_locked_journal_uses_the_same_lock_for_readers_and_writers(folder):
    path = folder / "receipt.jsonl"
    with importer.locked_journal(path) as writer:
        writer.write("one\n")
        writer.flush()
        with (
            pytest.raises(importer.ImportProblem, match="Another import"),
            importer.locked_journal(path, False),
        ):
            pytest.fail("Reader must not race a writer")
    with importer.locked_journal(path) as writer:
        assert writer.read() == "one\n"
        writer.seek(0)
        writer.write("two\n")
    with importer.locked_journal(path, False) as reader:
        assert reader.read() == "one\ntwo\n"


def test_single_zip_scopes_import_and_rejects_mixed_folder(folder):
    for name in ["Studytomy-Book-Courses", "Studytomy-Lessons"]:
        (folder / name).mkdir()
    with pytest.raises(importer.ImportProblem, match="two distributions"):
        importer.catalog(folder)
    (folder / "unrelated.zip").write_bytes(b"not a course")
    transport, _, posts = fake_portal()
    [receipt] = importer.run(folder / "maths.zip", "import", transport=transport)
    assert receipt["status"] == "created_verified"
    assert posts == ["courses/import/analyze", "courses/import"]


def test_cli_requires_explicit_write_flag(folder, monkeypatch):
    monkeypatch.setattr(sys, "argv", ["courses", "import", str(folder)])
    with pytest.raises(SystemExit) as stop:
        importer.main()
    assert stop.value.code == 2
    assert not (folder / ".studytomy-import.jsonl").exists()


def test_published_assignment_is_refused_before_upload(folder):
    with ZipFile(folder / "maths.zip", "a") as z:
        z.writestr(
            "courses/course_src/chapters/chapter_1/activities/activity_1/assignment.json",
            '{"assignment":{"published":true}}',
        )
    with pytest.raises(importer.ImportProblem, match="Assignments must be drafts"):
        importer.run(folder, "import")


@pytest.mark.asyncio
async def test_stdio_catalog_and_write_gate(folder):
    args = [str(Path(importer.__file__).resolve()), "serve", str(folder)]
    async with Client(
        StdioServerParameters(command=sys.executable, args=args)
    ) as client:
        tools = await client.list_tools()
        assert {t.name for t in tools.tools} == {
            "list_course_packages",
            "plan_course_import",
        }
        assert all(t.annotations and t.annotations.read_only_hint for t in tools.tools)
        reply = await client.call_tool("list_course_packages", {})
        assert not reply.is_error and "maths.zip" in str(reply.content)
    async with Client(importer.make_server(folder, True, False)) as client:
        tools = await client.list_tools()
        assert "import_course_package" in {t.name for t in tools.tools}
        invalid = await client.call_tool(
            "import_course_package", {"sha256": "../elsewhere.zip"}
        )
        assert invalid.is_error
