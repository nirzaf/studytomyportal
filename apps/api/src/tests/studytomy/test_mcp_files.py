"""Exercise the stdio bridge's upload boundary without a server or network."""

import hashlib
import os

import httpx
import pytest

from scripts import studytomy_mcp_files as files
from scripts.studytomy_course_import import ImportProblem


@pytest.fixture
def root(tmp_path):
    folder = tmp_path.resolve() / "uploads"
    folder.mkdir()
    return folder


def _ref(name, payload=b"sample"):
    return {"file": name, "sha256": hashlib.sha256(payload).hexdigest()}


def test_catalog_pages_and_mime_types(root):
    entries = {
        "cover.JPG": "image/jpeg",
        "lesson.pdf": "application/pdf",
        "narration.m4a": "audio/mp4",
        "other.abcde": "application/octet-stream",
        "slides.pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        "topic/clip.mp4": "video/mp4",
        "topic/clip.vtt": "text/vtt",
        "topic/worksheet.zip": "application/zip",
    }
    (root / "topic").mkdir()
    for name in entries:
        (root / name).write_bytes(b"sample")
    page = files.list_files(root, limit=3)
    assert page["next_offset"] == 3
    last = files.list_files(root, offset=page["next_offset"])
    assert last["next_offset"] is None
    assert page["items"] + last["items"] == [
        dict(_ref(name), bytes=6, mime_type=mime) for name, mime in entries.items()
    ]
    assert files.list_files(root, offset=999) == {"items": [], "next_offset": None}
    assert (
        files.list_files(root / "topic" / "clip.mp4")["items"][0]["file"] == "clip.mp4"
    )


@pytest.mark.parametrize(
    "offset,limit", [(-1, 1), (0, 0), (0, 51), (True, 1), (0, "1")]
)
def test_bad_pages_are_rejected(root, offset, limit):
    with pytest.raises(ImportProblem):
        files.list_files(root, offset, limit)


def test_upload_is_pinned_and_uses_ordered_immutable_snapshots(root, monkeypatch):
    monkeypatch.setattr(files, "CHUNK_SIZE", 2)
    (root / "clips").mkdir()
    targets = ["clips/lesson.webm", "audio.wav", "notes.txt"]
    for name in targets:
        (root / name).write_bytes(b"sample")
    refs = {"media": [_ref(name) for name in targets[:2]], "resource": _ref(targets[2])}
    with files.upload_files(root, refs) as parts:
        assert [(field, name, mime) for field, (name, _, mime) in parts] == [
            ("media", "lesson.webm", "video/webm"),
            ("media", "audio.wav", "audio/wav"),
            ("resource", "notes.txt", "text/plain"),
        ]
        (root / "audio.wav").write_bytes(b"changed after check")
        body = httpx.Request("POST", "https://example.invalid/", files=parts).read()
        assert body.count(b"sample") == 3
        assert b"changed" not in body and b"clips/" not in body
        assert body.count(b'name="media"') == 2
    assert all(stream.closed for _, (_, stream, _) in parts)
    with pytest.raises(ImportProblem, match="changed"), files.upload_files(root, refs):
        pytest.fail("A stale digest must fail before the request")


def test_secret_hidden_and_linked_entries_cannot_be_selected(root):
    blocked = [
        ".git/config",
        ".env",
        ".settings/readme",
        "secrets/notes.csv",
        "service-account.json",
        "server.pem",
        "key.p12",
        "course-import.token",
        "id_ed25519",
        "credentials.backup.json",
        "private_key",
        "passwords.txt",
        "api-keys.json",
        "~$Locked.docx",
    ]
    for name in blocked:
        (root / name).parent.mkdir(exist_ok=True)
        (root / name).write_bytes(b"sample")
    (root / "outside").hardlink_to(root / "passwords.txt")
    assert not files.list_files(root)["items"]
    for name in [*blocked, "outside"]:
        with (
            pytest.raises(ImportProblem),
            files.upload_files(root, {"file": _ref(name)}),
        ):
            pytest.fail("A matching digest alone cannot grant file access")


def test_no_symlink_files_or_directories(root):
    elsewhere = root.parent / "other"
    elsewhere.mkdir()
    (elsewhere / "x").write_bytes(b"sample")
    try:
        (root / "s").symlink_to(elsewhere / "x")
        (root / "d").symlink_to(elsewhere, target_is_directory=True)
    except OSError as error:
        if getattr(error, "winerror", None) == 1314:
            pytest.skip("Windows symlink privilege unavailable")
        raise
    assert not files.list_files(root)["items"]
    with pytest.raises(ImportProblem), files.upload_files(root, {"file": _ref("d/x")}):
        pytest.fail("Symlink directory must stay outside the catalog")


def test_single_file_scope_and_aggregate_budget(root, monkeypatch):
    first = root / "one"
    first.write_bytes(b"sample")
    (root / "two").write_bytes(b"sample")
    with files.upload_files(first, {"file": _ref("one")}) as parts:
        assert parts[0][1][1].read() == b"sample"
    with pytest.raises(ImportProblem), files.upload_files(first, {"file": _ref("two")}):
        pytest.fail("A single-file scope cannot include a sibling")
    monkeypatch.setattr(files, "MAX_UPLOAD_BYTES", 10)
    with (
        pytest.raises(ImportProblem, match="size"),
        files.upload_files(root, {"files": [_ref("one"), _ref("two")]}),
    ):
        pytest.fail("The size limit applies to the full request")
    with files.upload_files(root, {}) as parts:
        assert parts == []


@pytest.mark.parametrize(
    "refs",
    [
        {"file": {"file": "x"}},
        {"file": {**_ref("x"), "extra": True}},
        {"file": _ref("../x")},
        {"file": _ref("C:\\x")},
        {"file": _ref("/x")},
        {"file": _ref("folder/../x")},
        {"file": _ref("x:stream")},
        {"file": _ref("./x")},
        {"file": []},
        {"file": [_ref("x")] * 33},
        {"file": "x"},
        {"file\r\n": _ref("x")},
        {'file"': _ref("x")},
    ],
)
def test_malformed_arguments_never_yield_multipart_data(root, refs):
    (root / "x").write_bytes(b"sample")
    with pytest.raises(ImportProblem), files.upload_files(root, refs):
        pytest.fail("Invalid multipart input")


def test_untrusted_filenames_cannot_change_multipart_headers(root):
    for name in ['bad"name.txt', "a\\b", "a\nb", "name:stream"]:
        assert not files._safe_name(name)
        if os.name != "nt":
            (root / name).write_bytes(b"sample")
    assert not files.list_files(root)["items"]


def test_hidden_scopes_and_missing_roots_fail_safely(root):
    hidden = root / ".git" / "objects"
    hidden.mkdir(parents=True)
    (hidden / "object").write_bytes(b"sample")
    for source in [hidden, hidden / "object", root / "missing", None]:
        with pytest.raises(ImportProblem) as error:
            files.list_files(source)
        assert str(root) not in str(error.value)
