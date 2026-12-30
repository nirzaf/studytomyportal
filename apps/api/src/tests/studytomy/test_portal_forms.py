"""Round-trip every reviewed upload through HTTPX and Starlette, entirely offline."""

import hashlib
import json
from zipfile import ZipFile

import httpx
import pytest
from starlette.requests import Request

from scripts import studytomy_portal_catalog as catalog
from scripts import studytomy_portal_mcp as bridge

UUID = "fefa5765-a464-44ea-9d65-d90b9e27a5b3"
ORG = {"org_id": 1, "org_uuid": "org_" + UUID, "org_slug": "default"}
PDF = "worksheet.pdf"
IMAGE = "cover.png"
VIDEO = "lesson.mp4"
AUDIO = "reading.wav"
ZIP = "course.zip"

# Expected native field names and cardinality, independent of the bridge's file
# detection. In particular three custom routes document files as format=binary.
UPLOADS = {
    "upload_course_evidence": {"file": PDF},
    "upload_eligibility_evidence": {"file": PDF},
    "upload_relationship_evidence": {"file": PDF},
    "upload_record_request_evidence": {"file": PDF},
    "upload_managed_assignment_file": {"sub_file": PDF},
    "upload_source": {"file": PDF},
    "upload_syllabus_source": {"file": PDF},
    "syllabus_package_preflight": {"file": ZIP},
    "import_syllabus_package": {"file": ZIP},
    "attach_case_evidence": {"file": PDF},
    "update_avatar_user": {"avatar_file": IMAGE},
    "upload_org_auth_background": {"background_file": IMAGE},
    "upload_org_og_image": {"og_image_file": IMAGE},
    "update_org_logo": {"logo_file": IMAGE},
    "update_org_favicon": {"favicon_file": IMAGE},
    "update_org_square_logo": {"square_logo_file": IMAGE},
    "update_org_thumbnail": {"thumbnail_file": IMAGE},
    "update_org_preview": {"preview_file": IMAGE},
    "upload_org_landing_content": {"content_file": IMAGE},
    "create_image_file_block": {"file_object": IMAGE},
    "create_video_file_block": {"file_object": VIDEO},
    "create_pdf_file_block": {"file_object": PDF},
    "create_audio_file_block": {"file_object": AUDIO},
    "analyze_import_package": {"zip_file": ZIP},
    "start_lms_import": {"package": ZIP},
    "create_course": {"thumbnail": IMAGE},
    "create_course_thumbnail": {"thumbnail": IMAGE},
    "set_my_course_draft_thumbnail": {"thumbnail": IMAGE},
    "upload_migration_files": {"files": [PDF, VIDEO]},
    "put_assignment_solution_file": {"solution_file": PDF},
    "put_assignment_task_ref_file": {"reference_file": PDF},
    "put_assignment_task_sub_file": {"sub_file": PDF},
    "create_video_activity": {"video_file": VIDEO},
    "create_documentpdf_activity": {"pdf_file": PDF},
    "update_video_activity": {"video_file": VIDEO},
    "upload_video_thumbnail": {"thumbnail_file": IMAGE},
    "upload_video_captions": {"caption_file": "lesson.vtt"},
    "update_documentpdf_activity": {"pdf_file": PDF},
    "upload_folder_thumbnail": {"thumbnail": IMAGE},
    "create_media": {"file": PDF},
    "upload_path_thumbnail": {"thumbnail": IMAGE},
    "update_community_thumbnail": {"thumbnail": IMAGE},
    "create_podcast": {"thumbnail": IMAGE},
    "update_podcast_thumbnail": {"thumbnail": IMAGE},
    "create_episode": {"audio": AUDIO, "thumbnail": IMAGE},
    "upload_episode_audio": {"audio": AUDIO},
    "upload_episode_thumbnail": {"thumbnail": IMAGE},
    "update_board_thumbnail": {"thumbnail": IMAGE},
    "update_playground_thumbnail": {"thumbnail": IMAGE},
    "upload_sqlite_db": {"file_object": "practice.sqlite"},
    "submit_feedback": {"attachments": [IMAGE, PDF]},
}

METADATA = {
    "title": "Fractions",
    "jurisdiction": "Sri Lanka",
    "grade": "7",
    "subject": "Maths",
    "language": "en",
    "syllabus_edition": "Sample",
    "effective_cohort": "Grade 7",
    "publisher": "Test publisher",
    "source_type": "supplementary",
    "source_revision": "1",
}
FIELDS = {
    **ORG,
    **METADATA,
    "purpose": "content_rights",
    "revision_sha256": "a" * 64,
    "parent_book_title": "Grade 7 Maths",
    "publisher_authority": METADATA["publisher"],
    "resource_type": "unit_extract",
    "source_language": "en",
    "printed_page_range": "1-3",
    "physical_page_offset": -1,
    "rights_status": "unverified",
    "metadata": json.dumps(METADATA),
    "name": "Lesson 1 – Fractions",
    "description": "Learn to compare ⅓ and ½",
    "public": False,
    "learnings": "Compare fractions",
    "tags": "maths,fractions",
    "about": "Practice",
    "thumbnail_type": "image",
    "extra_metadata": '{"grade":7}',
    "creation_draft_uuid": None,
    "base_revision": 0,
    "chapter_id": 12,
    "details": '{"startTime":0}',
    "start_time": 0,
    "end_time": 60,
    "autoplay": "false",
    "muted": "true",
    "label": "English",
    "media_type": "UPLOAD",
    "url": None,
    "duration_seconds": 45,
    "published": True,
    "block_id": "block_" + UUID,
    "message": "The thumbnail is cropped.",
    "email": "sample@example.invalid",
    "associated_event_id": None,
    "user_id": 7,
    "request_reference": UUID,
    "case_uuid": UUID,
    "expected_fingerprint": "d" * 64,
    "source": "auto",
    "quiz_mode": "assignment",
    "temp_id": UUID,
}


def sample(key):
    if key in FIELDS:
        return FIELDS[key]
    assert key.endswith("_uuid")
    return key.removesuffix("_uuid") + "_" + UUID


@pytest.fixture(scope="module")
def source(tmp_path_factory):
    # Small binary fixtures for transport tests. The remote services own media
    # decoding, content validation and import package semantics.
    source = tmp_path_factory.mktemp("portal_forms").resolve()
    (source / PDF).write_bytes(b"%PDF-1.4\n%\xff\xff\xff\xff\n%%EOF\n")
    (source / IMAGE).write_bytes(b"\x89PNG\r\n\x1a\n" + bytes(64))
    (source / VIDEO).write_bytes(b"\0\0\0\x20ftypisom" + bytes(32))
    (source / AUDIO).write_bytes(b"RIFF\x24\0\0\0WAVE" + bytes(32))
    (source / "practice.sqlite").write_bytes(b"SQLite format 3\0" + bytes(84))
    (source / "lesson.vtt").write_bytes(
        b"WEBVTT\n\n00:00:00.000 --> 00:00:02.000\nFractions\n"
    )
    with ZipFile(source / ZIP, "w") as archive:
        archive.write(source / PDF, PDF)
    return source


def reference(source, filename):
    if isinstance(filename, list):
        return [reference(source, entry) for entry in filename]
    digest = hashlib.sha256((source / filename).read_bytes()).hexdigest()
    return {"file": filename, "sha256": digest}


def build_call(source, name):
    spec = catalog.describe(name)
    params = spec["parameters"]
    fields = spec["body_schema"]["properties"].keys() - UPLOADS[name].keys()
    return bridge.Request(
        operation=name,
        path={p["name"]: sample(p["name"]) for p in params if p["in"] == "path"},
        query={p["name"]: sample(p["name"]) for p in params if p["in"] == "query"},
        idempotency_key=UUID if any(p["in"] == "header" for p in params) else None,
        body={k: sample(k) for k in fields},
        files={k: reference(source, v) for k, v in UPLOADS[name].items()},
    )


def encode(source, call):
    op = catalog.catalog()[call.operation]
    path, kwargs = bridge.prepare(op, call, ORG)
    assert path == op.path.format(**call.path)
    with bridge.upload_files(source, call.files) as parts:
        if parts:
            kwargs["files"] = parts
        request = httpx.Request(op.method, "https://example.invalid/" + path, **kwargs)
        payload = request.read()
    assert int(request.headers["content-length"]) == len(payload)
    assert request.headers.get("idempotency-key") == call.idempotency_key
    query = {k: str(v) for k, v in call.query.items() if v is not None}
    if op.group in {"certifications", "paths"}:
        query["org_id"] = "1"
    assert dict(request.url.params) == query

    async def receive():
        return {"type": "http.request", "body": payload}

    headers = [(key.lower(), val) for key, val in request.headers.raw]
    return Request({"type": "http", "headers": headers}, receive)


def test_every_multipart_action_has_a_wire_fixture():
    assert len(UPLOADS) == 51
    assert set(UPLOADS) == {
        op.name
        for op in catalog.catalog().values()
        if "multipart/form-data" in op.schema.get("requestBody", {}).get("content", {})
    }


@pytest.mark.parametrize("name", UPLOADS)
async def test_upload_round_trip(source, name):
    call = build_call(source, name)
    request = encode(source, call)
    assert request.headers["content-type"].startswith("multipart/form-data; boundary=")
    async with request.form() as form:
        values = {k: v for k, v in call.body.items() if v is not None}
        assert set(form) == values.keys() | call.files.keys()
        for key, value in values.items():
            text = json.dumps(value) if isinstance(value, bool) else str(value)
            assert form.getlist(key) == [text]
        for key, filenames in UPLOADS[name].items():
            files = form.getlist(key)
            expected = filenames if isinstance(filenames, list) else [filenames]
            assert [f.filename for f in files] == expected
            for upload in files:
                assert await upload.read() == (source / upload.filename).read_bytes()


@pytest.mark.parametrize(
    "name", ["create_course", "update_video_activity", "submit_feedback"]
)
async def test_omitted_optional_files_are_not_sent_as_strings(source, name):
    call = build_call(source, name)
    call.files = {}
    async with encode(source, call).form() as form:
        assert set(form) == {k for k, v in call.body.items() if v is not None}
        assert form["name"] == FIELDS["name"]


def test_null_fingerprint_is_omitted_instead_of_sending_an_invalid_empty_hash(source):
    call = build_call(source, "import_syllabus_package")
    call.query["expected_fingerprint"] = None
    encode(source, call)


@pytest.mark.parametrize(
    "name,field", [("create_course", "thumbnail"), ("upload_migration_files", "files")]
)
def test_wrong_file_cardinality_is_rejected(source, name, field):
    call = build_call(source, name)
    entry = call.files[field]
    call.files[field] = entry[0] if isinstance(entry, list) else [entry]
    with pytest.raises(bridge.ImportProblem, match="multipart body"):
        bridge.prepare(catalog.catalog()[name], call, ORG)
