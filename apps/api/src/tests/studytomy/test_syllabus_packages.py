from asyncio import CancelledError, to_thread
from dataclasses import replace
from datetime import UTC, datetime, timedelta
from hashlib import sha256
from io import BytesIO
import json
import os
import re
from types import SimpleNamespace
from unittest.mock import AsyncMock, Mock
from uuid import uuid4
from zipfile import ZipFile

from PIL import Image
from fastapi import HTTPException, UploadFile
import httpx
import pytest
from sqlalchemy import delete

from src.services.ai.llm import embeddings
from scripts.studytomy_syllabus_packages import _draft_grade_package, _metadata_evidence, _seal_revision, _unpack
from src.db.organizations import Organization
from src.db.roles import Role, RoleTypeEnum
from src.db.studytomy.adaptive import StudyCurriculumRevision
from src.db.studytomy.governance import (
    POLICY_REQUIRED_DECISION_AREAS, StudyOwnerAssignment, StudyPolicyApproval, StudyPolicyKey, StudyPolicyVersion,
)
from src.db.studytomy.syllabus import StudySyllabusChunk, StudySyllabusSource, StudySyllabusSourceVersion
from src.db.user_organizations import UserOrganization
from src.db.users import PublicUser, User
from src.services.studytomy import syllabus_library as library
from src.services.studytomy import syllabus_package_import as importer
from src.services.studytomy.policies import POLICY_REQUIRED_RESPONSIBILITIES
from src.services.studytomy.syllabus_package_import import read_package_figure
from src.services.studytomy.syllabus_packages import (
    BLOCKS, COVERAGE, FIGURES, ISSUES, MAPPINGS, ORIGINAL, PAGES,
    Block, Chapter, Figure, PackageFile, PageMap, SyllabusPackageManifest,
    _checksums, chapter_markdown, manifest_json, validate_syllabus_package,
)
from src.tests.services.rag_helpers import make_pdf


async def test_private_document_embedding_refuses_a_remote_provider(monkeypatch):
    monkeypatch.setattr(embeddings, "_embedding_target", lambda _config: ("openai", "synthetic"))
    remote_embedder = Mock(side_effect=AssertionError("Private text reached a remote provider"))
    monkeypatch.setattr(embeddings, "_embedder", remote_embedder)

    with pytest.raises(embeddings.AINotConfiguredError, match="require local embeddings"):
        await embeddings.embed_documents(["Synthetic private excerpt"], local_only=True)

    remote_embedder.assert_not_called()


def test_package_mapping_audit_preserves_exact_provenance():
    from src.services.studytomy.business_events import _safe_state

    state = {
        "status": "pending_review",
        "source_mapping_id": 42,
        "package_candidate_id": "triangle-late-page",
        "package_fingerprint": "a" * 64,
    }
    assert _safe_state(state) == state
    for invalid in (
        {"package_candidate_id": "unstructured text"},
        {"package_fingerprint": "not-a-digest"},
        {"evidence_quote": "Private text from the source"},
    ):
        with pytest.raises(HTTPException) as error:
            _safe_state(state | invalid)
        assert error.value.status_code == 422


@pytest.mark.parametrize("read_image", [False, True])
async def test_managed_syllabus_evidence_checks_lesson_progression_before_reading(monkeypatch, read_image):
    from src.services.studytomy import access_policy as managed

    org = SimpleNamespace(id=7)
    actor = SimpleNamespace(id=8)
    release = SimpleNamespace(snapshot={
        "activities": [{"activity_uuid": "activity_fixture", "activity_sub_type": "dynamic"}],
    })
    policy = SimpleNamespace()
    monkeypatch.setattr(managed, "lock_organization", AsyncMock(return_value=org))
    monkeypatch.setattr(managed, "resolve_managed_release_authority", AsyncMock(
        return_value=SimpleNamespace(release=release, progression_policy=policy),
    ))
    monkeypatch.setattr(managed, "_assessed_pass_delivery", AsyncMock(return_value=(False, None)))
    project_lesson = Mock(side_effect=HTTPException(403, "Lesson locked by progression"))
    monkeypatch.setattr(managed, "_project_text_lesson", project_lesson)
    citations = AsyncMock(return_value=[])
    image = AsyncMock(return_value=b"synthetic image")
    monkeypatch.setattr(managed, "learner_release_syllabus_citations", citations)
    monkeypatch.setattr(managed, "read_learner_release_syllabus_page", image)

    args = (None, org, actor, "course_fixture", "release_fixture", "activity_fixture")
    expected = image if read_image else citations
    evidence_call = (managed.read_managed_lesson_syllabus_page(*args, "mapping_fixture")
                     if read_image else managed.list_managed_lesson_syllabus_citations(*args))
    with pytest.raises(HTTPException, match="Lesson locked by progression"):
        await evidence_call
    expected.assert_not_awaited()

    project_lesson.side_effect = None
    if read_image:
        assert await managed.read_managed_lesson_syllabus_page(*args, "mapping_fixture") == b"synthetic image"
        expected.assert_awaited_once_with(None, org, release.snapshot, "activity_fixture", "mapping_fixture")
    else:
        assert await managed.list_managed_lesson_syllabus_citations(*args) == []
        expected.assert_awaited_once_with(None, org, release.snapshot, "activity_fixture")


def _fixture(*, change=None, unsafe_member=False, invalid_checksum=False, revision=1, original=None,
             second_page=None, extraction_provenance=None):
    page_count = 2 if second_page is not None else 1
    chapter = Chapter(id="intro", title="Synthetic diagram", first_page=1, last_page=page_count, path="chapters/ch-0001.md")
    page = PageMap(page=1, label="i", chapter_id=chapter.id, status="native_text", block_ids=["source"], figure_ids=["page-0001"])
    block = Block(id="source", chapter_id=chapter.id, page=1, order=0,
                  text="A triangle has three sides.", figure_ids=["page-0001"], provenance="native_pdf")
    figure = Figure(id="page-0001", page=1, path="pages/pdf-0001.jpg", kind="page_evidence", bounds=(0, 0, 100, 100),
                    coordinate_space="pdf_points_top_left", rotation=0, alt_text="Synthetic figure", block_ids=["source"])
    image = BytesIO()
    Image.new("RGB", (50, 50), color="white").save(image, format="JPEG")
    pages, blocks, figures = [page], [block], [figure]
    original = original or make_pdf([block.text] + ([second_page] if second_page is not None else []))
    if second_page is not None:
        pages.append(page.model_copy(update={"page": 2, "label": "ii", "block_ids": ["appendix"], "figure_ids": ["page-0002"]}))
        blocks.append(block.model_copy(update={"id": "appendix", "page": 2, "text": second_page, "figure_ids": ["page-0002"]}))
        figures.append(figure.model_copy(update={"id": "page-0002", "page": 2, "path": "pages/pdf-0002.jpg", "block_ids": ["appendix"]}))
    entries = {
        ORIGINAL: original, PAGES: b"\n".join(row.model_dump_json().encode() for row in pages),
        BLOCKS: b"\n".join(row.model_dump_json().encode() for row in blocks),
        FIGURES: b"\n".join(row.model_dump_json().encode() for row in figures), MAPPINGS: b"", ISSUES: b"",
        COVERAGE: json.dumps({"physical_pages": page_count, "pages_for_review": 0, "images": page_count}).encode(),
        chapter.path: chapter_markdown(chapter, pages, {row.id: row for row in blocks}).encode(),
        **{row.path: image.getvalue() for row in figures},
    }
    if change:
        entries.update(change)
    files = [PackageFile(path=name, sha256=sha256(data).hexdigest(), size_bytes=len(data)) for name, data in entries.items()]
    manifest = SyllabusPackageManifest(
        schema_version=1, package_id="synthetic-maths", package_revision=revision, title="Synthetic",
        jurisdiction="Sri Lanka", grade="Grade 8", subject="Mathematics", language="en", source_type="textbook",
        source_revision="fixture", source_sha256=sha256(original).hexdigest(), pdf_page_count=page_count,
        original_path=ORIGINAL, chapters=[chapter], files=files,
        extraction_provenance=extraction_provenance if extraction_provenance is not None else {"fixture": "local test"},
    )
    result = BytesIO()
    with ZipFile(result, "w") as archive:
        for path, data in entries.items():
            archive.writestr(path, data)
        archive.writestr("manifest.json", manifest_json(manifest))
        archive.writestr("checksums.sha256", b"changed" if invalid_checksum else _checksums(files))
        if unsafe_member:
            archive.writestr("../unlisted.jpg", image.getvalue())
    return result


def _cloud_page(*, model="synthetic/model-v1", permission="test-only", image=True, status="ocr_text",
                review="unresolved", checked=False):
    page = PageMap(page=1, label="i", chapter_id="intro", status=status,
                   block_ids=["source"], figure_ids=["page-0001"])
    block = Block(id="source", chapter_id="intro", page=1, order=0, text="A triangle has three sides.",
                  figure_ids=page.figure_ids if image else [], provenance="cloud_ocr",
                  validation_state="checked" if checked else "unreviewed")
    issue = {"page": 1, "code": "cloud_ocr_review", "status": review, "detail": "Synthetic page comparison"}
    return _fixture(
        change={PAGES: page.model_dump_json().encode(), BLOCKS: block.model_dump_json().encode(),
                ISSUES: json.dumps(issue).encode() if review else b""},
        extraction_provenance={"cloud_ocr_model": model, "cloud_ocr_permission_reference": permission},
    )


def test_cloud_ocr_preserves_page_evidence_and_draft_review():
    pending = validate_syllabus_package(_cloud_page())
    assert pending.blocks[0].provenance == "cloud_ocr"
    assert pending.issues[0].status == "unresolved"
    assert pending.extracted_pages()[0]["status"] == "ocr_text"
    assert pending.extracted_pages()[0]["printed_page"] == "i"
    checked = validate_syllabus_package(_cloud_page(checked=True, review="resolved"))
    assert checked.fingerprint != pending.fingerprint
    assert checked.manifest.review_state == "draft"
    assert checked.manifest.rights_status == "unverified"


@pytest.mark.parametrize("invalid", [
    {"model": " "}, {"permission": ""}, {"image": False}, {"status": "native_text"},
    {"review": None}, {"review": "resolved"}, {"review": "excluded"},
])
def test_cloud_ocr_rejects_missing_provenance_or_premature_review(invalid):
    with pytest.raises(ValueError, match="Cloud OCR"):
        validate_syllabus_package(_cloud_page(**invalid))


def test_corpus_verification_checks_current_sources_and_package_receipts(tmp_path):
    from scripts.studytomy_syllabus_packages import _verify_corpus

    source_dir = tmp_path / "input"
    package_dir = tmp_path / "packages"
    source_dir.mkdir()
    package_dir.mkdir()
    original = make_pdf(["A triangle has three sides."])
    package = _fixture(original=original)
    fingerprint = validate_syllabus_package(package).fingerprint
    source = source_dir / "Book.PDF"
    source.write_bytes(original)
    (package_dir / "synthetic-maths-v001.zip").write_bytes(package.getvalue())
    receipt = {"source": source.name, "package": "synthetic-maths-v001.zip", "fingerprint": fingerprint}
    report = package_dir / "preparation-report.json"
    report.write_text(json.dumps([receipt]))

    assert _verify_corpus(source_dir, package_dir) == {
        "documents": 1, "physical_pages": 1, "ocr_pages": 0, "pages_for_review": 0,
    }
    evidence = tmp_path / "metadata-evidence.json"
    _verify_corpus(source_dir, package_dir, metadata_output=evidence)
    (document,) = json.loads(evidence.read_text())["packages"]
    assert evidence.stat().st_mode & 0o077 == 0
    assert document["package_fingerprint"] == fingerprint
    assert document["source_sha256"] == sha256(original).hexdigest()
    assert document["review_blockers"]["missing_fields"] == [
        "exam_board", "syllabus_edition", "effective_cohort", "publisher",
    ]
    assert document["excerpts"] == []
    with pytest.raises(FileExistsError):
        _verify_corpus(source_dir, package_dir, metadata_output=evidence)
    additional = source_dir / "Second.pdf"
    additional.write_bytes(original)
    with pytest.raises(ValueError, match="inventory"):
        _verify_corpus(source_dir, package_dir)
    additional.unlink()
    source.write_bytes(make_pdf(["A different source."]))
    with pytest.raises(ValueError, match="source bytes"):
        _verify_corpus(source_dir, package_dir)
    source.write_bytes(original)
    report.write_text(json.dumps([receipt | {"fingerprint": "a" * 64}]))
    with pytest.raises(ValueError, match="fingerprint"):
        _verify_corpus(source_dir, package_dir)


@pytest.mark.studytomy_postgres
async def test_catalog_audit_compares_sealed_package_and_stored_vectors(
    tmp_path, postgres_session_factory, postgres_test_rows, monkeypatch,
):
    from scripts import studytomy_syllabus_catalog as catalog
    from scripts.studytomy_syllabus_packages import _verified_corpus

    second_page = "A rectangle has four sides."
    original = make_pdf(["A triangle has three sides.", second_page])
    archive = _fixture(original=original, second_page=second_page)
    package = validate_syllabus_package(archive)
    inputs, packages = tmp_path / "input", tmp_path / "packages"
    inputs.mkdir()
    packages.mkdir()
    (inputs / "book.pdf").write_bytes(original)
    (packages / "book.zip").write_bytes(archive.getvalue())
    (packages / "preparation-report.json").write_text(json.dumps([
        {"source": "book.pdf", "package": "book.zip", "fingerprint": package.fingerprint},
    ]))
    receipts = _verified_corpus(inputs, packages, workers=1, include_catalog_evidence=True)
    target = catalog.local_catalog_url(os.environ["STUDYTOMY_TEST_DATABASE_URL"])
    space = "f" * 64
    monkeypatch.setattr(catalog, "embedding_provenance", lambda: (space, {}))
    monkeypatch.setattr(importer, "require_source_manager", AsyncMock())
    content_root = tmp_path / "storage"

    def write_asset(reference, data):
        path = content_root / reference
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)
        return True

    monkeypatch.setattr(importer, "write_file_content", write_asset)
    monkeypatch.setattr(importer, "_embedding_batch", AsyncMock(return_value=(space, [[1.] + [0.] * 767] * 2)))
    monkeypatch.setattr(importer, "embedding_provenance", lambda: (space, {"provider": importer.LOCAL_EMBEDDING_PROVIDER}))
    monkeypatch.setattr("src.services.studytomy.syllabus_library.local_syllabus_document_windows", lambda chunk: [chunk])
    monkeypatch.setattr(importer, "append_business_event", AsyncMock())
    try:
        async with postgres_session_factory() as db:
            org = await db.get(Organization, postgres_test_rows.org_id)
            actor = await db.get(User, postgres_test_rows.user_id)
            org_uuid = org.org_uuid
            with pytest.raises(ValueError, match="missing"):
                await to_thread(catalog.audit_catalog, target, org_uuid, receipts)
            await importer.import_package(db, org, actor, archive)

        report = await to_thread(catalog.audit_catalog, target, org_uuid, receipts, content_root=content_root)
        assert report["documents"] == 1
        assert report["chunks"] == 2
        assert report["review_status"] == {"pending_review": 1}
        assert report["rights_status"] == {"unverified": 1}
        assert report["verified_private_files"] == len(package.manifest.files) + 2
        assert await to_thread(
            catalog.audit_catalog, target, org_uuid, receipts, report["vector_bytes_sha256"], content_root=content_root,
        ) == report
        image = next(content_root.rglob("pdf-0001.jpg"))
        expected_bytes = image.read_bytes()
        image.write_bytes(bytes(len(expected_bytes)))
        with pytest.raises(ValueError, match="differs.*pdf-0001.jpg"):
            await to_thread(catalog.audit_catalog, target, org_uuid, receipts, content_root=content_root)
        image.unlink()
        with pytest.raises(ValueError, match="unavailable.*pdf-0001.jpg"):
            await to_thread(catalog.audit_catalog, target, org_uuid, receipts, content_root=content_root)
        external = tmp_path / "external.jpg"
        external.write_bytes(expected_bytes)
        image.symlink_to(external)
        with pytest.raises(ValueError, match="outside.*pdf-0001.jpg"):
            await to_thread(catalog.audit_catalog, target, org_uuid, receipts, content_root=content_root)
        with pytest.raises(ValueError, match="checkpoint"):
            await to_thread(catalog.audit_catalog, target, org_uuid, receipts, "0" * 64)
        with pytest.raises(ValueError, match="missing"):
            await to_thread(catalog.audit_catalog, target, "another-organisation", receipts)
        monkeypatch.setattr(catalog, "embedding_provenance", lambda: ("e" * 64, {}))
        with pytest.raises(ValueError, match="Invalid chunk or embedding"):
            await to_thread(catalog.audit_catalog, target, org_uuid, receipts)
        monkeypatch.setattr(catalog, "embedding_provenance", lambda: (space, {}))
        async with postgres_session_factory() as db, db.begin():
            await db.execute(delete(StudySyllabusChunk).where(
                StudySyllabusChunk.org_id == postgres_test_rows.org_id,
                StudySyllabusChunk.page_number == 2,
            ))
        with pytest.raises(ValueError, match="Missing stored chunks"):
            await to_thread(catalog.audit_catalog, target, org_uuid, receipts)
    finally:
        async with postgres_session_factory() as db, db.begin():
            for model in (StudySyllabusSourceVersion, StudySyllabusSource):
                await db.execute(delete(model).where(model.org_id == postgres_test_rows.org_id))


def test_metadata_evidence_keeps_date_kinds_separate_and_links_exact_source(tmp_path):
    package = validate_syllabus_package(_fixture())
    text = "G.C.E. Advanced Level\nEffective from 2017\nFirst Print - 2018\nNational Institute of Education"
    block = package.blocks[0].model_copy(update={"text": text, "provenance": "local_ocr"})
    package = replace(package, blocks=(block,))
    report = _metadata_evidence("source.pdf", tmp_path / "package.zip", package)
    excerpts = {item["category"]: item for item in report["excerpts"]}
    assert set(excerpts) == {"grade_or_exam_level", "institution", "syllabus_timing", "printing_or_isbn"}
    assert "Effective from 2017" in excerpts["syllabus_timing"]["text"]
    assert "First Print - 2018" in excerpts["printing_or_isbn"]["text"]
    for item in excerpts.values():
        assert item["text"] in text
        assert (item["physical_page"], item["printed_page"], item["block_id"],
                item["original_figure_id"], item["provenance"]) == (1, "i", "source", "page-0001", "local_ocr")
    assert report["manifest_fields"]["effective_cohort"] is None
    restricted = replace(package, pages=(package.pages[0].model_copy(update={"status": "restricted"}),))
    assert _metadata_evidence("source.pdf", tmp_path / "package.zip", restricted)["excerpts"] == []


def test_verified_bulk_import_binds_current_pdfs_to_uploaded_fingerprints(tmp_path, monkeypatch, capsys):
    from scripts import studytomy_syllabus_packages as cli

    sources = tmp_path / "sources"
    packages = tmp_path / "packages"
    sources.mkdir()
    packages.mkdir()
    original = make_pdf(["A triangle has three sides."])
    source = sources / "Book.PDF"
    source.write_bytes(original)
    archive = _fixture(original=original)
    fingerprint = validate_syllabus_package(archive).fingerprint
    (packages / "book.zip").write_bytes(archive.getvalue())
    (packages / "unlisted.zip").write_bytes(archive.getvalue())
    (packages / "preparation-report.json").write_text(json.dumps([
        {"source": source.name, "package": "book.zip", "fingerprint": fingerprint},
    ]))
    requests = []
    actual_fingerprint = fingerprint

    def request_handler(request):
        requests.append(request)
        if request.url.path.endswith("/preflight"):
            return httpx.Response(200, json={"fingerprint": actual_fingerprint})
        return httpx.Response(201, json={
            "source_uuid": "source", "version_uuid": "version", "package_fingerprint": actual_fingerprint,
            "page_count": 1, "ingestion_status": "ready", "review_status": "pending_review",
            "rights_status": "unverified", "duplicate": True,
        })

    original_client = httpx.Client
    monkeypatch.setattr(cli.httpx, "Client", lambda **kwargs: original_client(
        **kwargs, transport=httpx.MockTransport(request_handler)
    ))
    sign_in = Mock()
    monkeypatch.setattr(cli, "_sign_in", sign_in)
    args = SimpleNamespace(
        input=packages, verified_pdf_root=sources, follow_preparation=False, wait_seconds=1,
        preflight=False, api="http://127.0.0.1:1352", org_uuid="org_synthetic",
    )

    assert cli._import_packages(args)
    assert len(requests) == 1 and requests[0].url.params["expected_fingerprint"] == fingerprint
    assert json.loads(capsys.readouterr().out)["package"] == "book.zip"

    args.preflight = True
    actual_fingerprint = "f" * 64
    assert not cli._import_packages(args)
    assert "fingerprint" in json.loads(capsys.readouterr().out)["error"]

    sign_in.reset_mock()
    source.write_bytes(make_pdf(["Changed PDF."]))
    with pytest.raises(ValueError, match="source bytes"):
        cli._import_packages(args)
    sign_in.assert_not_called()
    assert len(requests) == 2


async def test_preflight_and_import_enforce_original_identity_and_same_checked_archive(monkeypatch):
    original = make_pdf(["A triangle has three sides."])
    old = validate_syllabus_package(_fixture(original=original))
    org = SimpleNamespace(id=8, org_uuid="org_synthetic")
    actor = object()
    head = SimpleNamespace(version_number=1, content_sha256=old.manifest.source_sha256, package_fingerprint=old.fingerprint)
    db = SimpleNamespace(execute=AsyncMock(return_value=SimpleNamespace(one_or_none=lambda: head)))
    monkeypatch.setattr(importer, "require_source_manager", AsyncMock())
    monkeypatch.setattr(importer, "_existing_version", AsyncMock(return_value=None))
    fail_if_indexed = AsyncMock(side_effect=AssertionError("Conflicting archives must fail before indexing."))
    monkeypatch.setattr(importer, "_embedding_batch", fail_if_indexed)
    second = _fixture(revision=2, original=original)
    result = await importer.package_preflight(db, org, actor, second)
    assert result.package_revision == 2 and result.source_sha256 == old.manifest.source_sha256
    assert result.estimated_embeddings == 1
    assert result.review_blockers.model_dump() == {
        "draft": True,
        "missing_fields": ["exam_board", "syllabus_edition", "effective_cohort", "publisher"],
        "pages_for_review": 0,
        "unresolved_issues": 0,
    }
    different_pdf = _fixture(revision=2, original=make_pdf(["A different original PDF."]))
    for operation in (importer.package_preflight, importer.import_package):
        with pytest.raises(HTTPException, match="keep the original PDF") as rejected:
            await operation(db, org, actor, different_pdf)
        assert rejected.value.status_code == 409
    with pytest.raises(HTTPException, match="differs from the validated package"):
        await importer.import_package(db, org, actor, second, expected_fingerprint=old.fingerprint)
    with pytest.raises(HTTPException, match="Seal package revision 2"):
        await importer.package_preflight(db, org, actor, _fixture(revision=3, original=original))
    head.package_fingerprint = None
    for operation in (importer.package_preflight, importer.import_package):
        with pytest.raises(HTTPException, match="regular PDF as its latest revision") as rejected:
            await operation(db, org, actor, second)
        assert rejected.value.status_code == 409
    head.package_fingerprint = old.fingerprint
    fail_if_indexed.assert_not_awaited()

    monkeypatch.setattr(importer, "_indexable_chunks", Mock(side_effect=OSError("Tokenizer unavailable")))
    with pytest.raises(HTTPException, match="local tokenizer") as unavailable:
        await importer.package_preflight(db, org, actor, second)
    assert unavailable.value.status_code == 503


@pytest.mark.studytomy_postgres
async def test_only_latest_staged_package_can_replace_an_approved_version(
    postgres_session_factory, postgres_test_rows, monkeypatch,
):
    package = validate_syllabus_package(_fixture())
    manifest = package.manifest.model_dump(mode="json") | {
        "review_state": "ready_for_review", "exam_board": "Synthetic board", "syllabus_edition": "Fixture",
        "effective_cohort": "Fixture", "publisher": "Synthetic",
    }
    rights = "Synthetic permitted-use evidence"
    approve = library.SyllabusSourceReview(decision="approve", evidence="Independent review evidence", rights_reference=rights)
    monkeypatch.setattr(library, "require_source_manager", AsyncMock())
    monkeypatch.setattr(library, "_active_policy", AsyncMock(return_value=SimpleNamespace(body={})))
    monkeypatch.setattr(library, "_package_permissions", lambda _: {
        (character * 64, rights): {"retrieval"} for character in "bc"
    })
    monkeypatch.setattr(library, "append_business_event", AsyncMock())
    async with postgres_session_factory() as db:
        org = await db.get(Organization, postgres_test_rows.org_id)
        stamp = datetime.now(UTC).isoformat()
        reviewer = User(
            username=f"reviewer_{postgres_test_rows.token}", email=f"reviewer-{postgres_test_rows.token}@example.com",
            first_name="Synthetic", last_name="Reviewer", user_uuid=f"user_{uuid4()}",
            creation_date=stamp, update_date=stamp,
        )
        source = StudySyllabusSource(org_id=org.id, title="Synthetic revision chain", created_by_user_id=postgres_test_rows.user_id)
        db.add_all([source, reviewer])
        await db.flush()

        def revision(number, character, approved=False):
            return StudySyllabusSourceVersion(
                org_id=org.id, source_id=source.id, version_number=number, title=source.title,
                jurisdiction="Sri Lanka", grade="Grade 8", subject="Mathematics", language="en",
                syllabus_edition="Fixture", effective_cohort="Fixture", publisher="Synthetic", source_type="syllabus",
                source_revision="Fixture", original_filename="fixture.pdf", storage_reference=f"fixture/{number}.pdf",
                size_bytes=100, page_count=1, extracted_pages=package.extracted_pages(),
                content_sha256=manifest["source_sha256"], package_fingerprint=character * 64,
                package_metadata={"manifest": manifest | {"package_revision": number}, "unresolved_issues": 0},
                ingestion_status="ready", review_status="approved" if approved else "pending_review",
                rights_status="verified_permitted" if approved else "unverified", rights_reference=rights if approved else "",
                uploaded_by_user_id=postgres_test_rows.user_id,
                reviewed_by_user_id=reviewer.id if approved else None,
                review_evidence=approve.evidence if approved else None, approved_at=datetime.now(UTC) if approved else None,
            )

        baseline, older, latest = revision(1, "a", True), revision(2, "b"), revision(3, "c")
        older.package_metadata = older.package_metadata | {"unresolved_issues": 1}
        db.add_all([baseline, older, latest])
        await db.flush()
        embed = AsyncMock(return_value=("a" * 64, [[1.0] + [0.0] * 767]))
        write = Mock(return_value=True)
        monkeypatch.setattr(library, "_embedding_batch", embed)
        monkeypatch.setattr(library, "write_file_content", write)
        plain = library.SyllabusSourceUpload(
            title=source.title, source_uuid=source.source_uuid, jurisdiction="Sri Lanka",
            grade="Grade 8", subject="Mathematics", language="en", syllabus_edition="Fixture",
            effective_cohort="Fixture", publisher="Synthetic", source_type="syllabus", source_revision="4",
        )
        pdf = make_pdf(["A bare PDF must never replace a sealed package."])
        with pytest.raises(HTTPException, match="sealed syllabus package") as wrong_format:
            await library.upload_syllabus_source(
                db, org, SimpleNamespace(id=postgres_test_rows.user_id), UploadFile(BytesIO(pdf), filename="plain.pdf"), plain,
            )
        assert wrong_format.value.status_code == 409
        embed.assert_not_awaited()
        write.assert_not_called()

        with pytest.raises(HTTPException, match="newer package revision") as refused:
            await library.review_syllabus_source(db, org, reviewer, older.version_uuid, approve)
        assert refused.value.status_code == 409
        assert baseline.review_status == "approved" and older.review_status == "pending_review"
        listed = {version.version_uuid: version for version in (await library.list_source_versions(db, org, reviewer)).sources}
        assert listed[older.version_uuid].package_has_newer_revision is True
        assert listed[latest.version_uuid].package_has_newer_revision is False
        result = await library.review_syllabus_source(db, org, reviewer, latest.version_uuid, approve)
        assert result.review_status == "approved"
        assert baseline.review_status == "superseded"
        # Simulate a regular PDF already inserted by earlier application code.
        incompatible = revision(4, "d")
        incompatible.package_fingerprint = None
        incompatible.package_metadata = None
        db.add(incompatible)
        await db.flush()
        with pytest.raises(HTTPException, match="requires a sealed syllabus package"):
            await library.review_syllabus_source(db, org, reviewer, incompatible.version_uuid, approve)
        assert latest.review_status == "approved" and incompatible.review_status == "pending_review"
        listed = {version.version_uuid: version for version in (await library.list_source_versions(db, org, reviewer)).sources}
        assert listed[incompatible.version_uuid].source_uses_packages is True

        author = SimpleNamespace(id=postgres_test_rows.user_id)
        initial = await library.upload_syllabus_source(
            db, org, author, UploadFile(BytesIO(pdf), filename="plain.pdf"),
            plain.model_copy(update={"source_uuid": None, "source_revision": "1"}),
        )
        revised = await library.upload_syllabus_source(
            db, org, author, UploadFile(BytesIO(make_pdf(["Second ordinary PDF version."])), filename="plain.pdf"),
            plain.model_copy(update={"source_uuid": initial.source_uuid, "source_revision": "2"}),
        )
        assert revised.source_uuid == initial.source_uuid and revised.version_number == 2
        assert not revised.source_uses_packages

        def flagged_source(title, character, pages, issue_count):
            work = StudySyllabusSource(org_id=org.id, title=title, created_by_user_id=postgres_test_rows.user_id)
            db.add(work)
            return work, character, pages, issue_count

        native_pages = package.extracted_pages()
        fixtures = [
            flagged_source("A · OCR page", "e", [native_pages[0] | {"status": "review_required"}], 0),
            flagged_source("B · Unresolved issue", "f", native_pages, 1),
            flagged_source("C · No page issues", "9", native_pages, 0),
        ]
        await db.flush()
        for work, character, pages, issues in fixtures:
            item = revision(1, character)
            item.source_id, item.title, item.extracted_pages = work.id, work.title, pages
            item.package_metadata = item.package_metadata | {"unresolved_issues": issues}
            db.add(item)
        await db.flush()
        first = await library.list_source_versions(db, org, reviewer, limit=1, flagged_packages_only=True)
        assert [item.title for item in first.sources] == ["A · OCR page"]
        assert first.next_offset == 1
        second = await library.list_source_versions(db, org, reviewer, limit=1, offset=first.next_offset, flagged_packages_only=True)
        assert [item.title for item in second.sources] == ["B · Unresolved issue"]
        assert second.next_offset is None
        pending = await library.list_source_versions(db, org, reviewer, limit=2, pending_packages_only=True)
        assert [item.title for item in pending.sources] == ["A · OCR page", "B · Unresolved issue"]
        assert pending.next_offset == 2
        pending_tail = await library.list_source_versions(
            db, org, reviewer, limit=2, offset=pending.next_offset, pending_packages_only=True,
        )
        assert [item.title for item in pending_tail.sources] == ["C · No page issues"]
        assert pending_tail.next_offset is None
        matching = await library.list_source_versions(
            db, org, reviewer, limit=1, pending_packages_only=True, search="  NO PAGE ISSUES  ",
        )
        assert [item.title for item in matching.sources] == ["C · No page issues"]
        assert matching.next_offset is None
        no_match = await library.list_source_versions(db, org, reviewer, search="%")
        assert no_match.sources == []
        flagged_search = await library.list_source_versions(
            db, org, reviewer, flagged_packages_only=True, search="No page issues",
        )
        assert flagged_search.sources == []
        for term in ("Mathematics", "Grade 8", "fixture.pdf"):
            search_results = await library.list_source_versions(db, org, reviewer, search=term)
            assert any(row.title == "C · No page issues" for row in search_results.sources)
        other_org = SimpleNamespace(id=-1)
        outside = await library.list_source_versions(db, other_org, reviewer, search="No page issues")
        assert outside.sources == []
        await db.rollback()


async def test_release_pdf_requires_full_file_permission_and_verifies_retained_bytes(monkeypatch):
    content = b"%PDF-synthetic"
    version = SimpleNamespace(storage_reference="fixture/pdf", content_sha256=sha256(content).hexdigest(),
                              original_filename="fixture.pdf")
    citation = SimpleNamespace(pdf_available=False)
    monkeypatch.setattr(library, "_learner_release_syllabus_entries", AsyncMock(return_value=[(citation, version, None)]))
    reader = Mock(return_value=content)
    monkeypatch.setattr(library, "read_file_content", reader)
    with pytest.raises(HTTPException) as denied:
        await library.read_learner_release_syllabus_pdf(None, None, {}, "activity", "mapping")
    assert denied.value.status_code == 404
    reader.assert_not_called()

    citation.pdf_available = True
    assert await library.read_learner_release_syllabus_pdf(None, None, {}, "activity", "mapping") == (content, "fixture.pdf")
    reader.return_value = b"%PDF-different"
    with pytest.raises(HTTPException) as corrupted:
        await library.read_learner_release_syllabus_pdf(None, None, {}, "activity", "mapping")
    assert corrupted.value.status_code == 409


def test_package_keeps_physical_and_printed_locations_for_the_same_original_image():
    package = validate_syllabus_package(_fixture())
    assert package.manifest.review_state == "draft"
    assert package.extracted_pages() == [{"page": 1, "printed_page": "i", "status": "native_text",
                                          "text": "A triangle has three sides.", "figure_ids": ["page-0001"]}]
    assert package.figures[0].path == "pages/pdf-0001.jpg"


async def test_staff_can_open_exact_mapping_page_above_legacy_pdf_limit(monkeypatch):
    payload = {
        "version_uuid": "source_v1", "curriculum_uuid": "curriculum_test", "concept_uuid": "concept_test",
        "page_start": 201, "page_end": 201, "evidence_kind": "supplementary",
        "evidence_quote": "A triangle has three sides.",
    }
    assert library.SyllabusMappingCreate(**payload).page_end == 201
    with pytest.raises(ValueError):
        library.SyllabusMappingCreate(**(payload | {"page_end": 1201}))
    version = SimpleNamespace(
        version_uuid="source_v1", package_fingerprint="a" * 64,
        extracted_pages=[
            {"page": 200, "text": "Unrelated page."},
            {"page": 201, "text": payload["evidence_quote"], "printed_page": "197",
             "figure_ids": ["diagram-0201", "page-0201"]},
        ],
        package_metadata={"figures": [
            {"page": 201, "kind": "diagram", "id": "diagram-0201"},
            {"page": 201, "kind": "page_evidence", "id": "page-0201"},
        ]},
    )
    db = SimpleNamespace(execute=AsyncMock(return_value=SimpleNamespace(scalar_one_or_none=lambda: version)))
    org, actor = SimpleNamespace(id=8), object()
    access = AsyncMock()
    monkeypatch.setattr(library, "require_source_manager", access)
    page = await library.read_source_pages(db, org, actor, version.version_uuid, page_number=201)
    access.assert_awaited_once_with(db, org, actor, mode="view")
    [retained] = page.pages
    assert (retained.page, retained.printed_page, retained.original_figure_id) == (201, "197", "page-0201")
    assert retained.text == payload["evidence_quote"]
    with pytest.raises(HTTPException) as missing:
        await library.read_source_pages(db, org, actor, version.version_uuid, page_number=202)
    assert missing.value.status_code == 404


async def test_staff_review_pages_verify_private_issue_record_and_filter_physical_pages(monkeypatch):
    issue = b'{"page":1,"code":"ocr_uncertain","status":"unresolved","detail":"Compare the exponent with the scan."}'
    package = validate_syllabus_package(_fixture(change={ISSUES: issue}))
    org = SimpleNamespace(id=8, org_uuid="org_synthetic")
    actor = object()
    version = SimpleNamespace(
        version_uuid="source_v1", package_fingerprint=package.fingerprint,
        storage_reference="content/orgs/org_synthetic/studytomy/syllabus-library/source/source_v1.pdf",
        package_metadata={"manifest": package.manifest.model_dump(), "figures": [
            {"page": 1, "id": "crop-0001", "kind": "diagram"},
            package.figures[0].model_dump(),
            {"page": 2, "id": "page-0002", "kind": "page_evidence"},
        ]},
        extracted_pages=[*package.extracted_pages(), {
            "page": 2, "text": "A clean page.", "status": "native_text", "figure_ids": [],
        }],
    )
    db = SimpleNamespace(exec=AsyncMock(return_value=SimpleNamespace(one_or_none=lambda: version)))
    permission = AsyncMock(side_effect=HTTPException(403))
    monkeypatch.setattr(importer, "require_source_manager", permission)

    stored = issue

    async def evidence_stream(*_args):
        async def chunks():
            yield stored

        return chunks()

    open_stream = AsyncMock(side_effect=evidence_stream)
    monkeypatch.setattr(importer, "open_content_stream", open_stream)
    with pytest.raises(HTTPException) as denied:
        await importer.read_package_review_pages(
            db, org, actor, version.version_uuid, needs_review=True, offset=0, limit=1,
        )
    assert denied.value.status_code == 403
    db.exec.assert_not_awaited()
    open_stream.assert_not_awaited()

    permission.side_effect = None
    first = await importer.read_package_review_pages(
        db, org, actor, version.version_uuid, needs_review=True, offset=0, limit=1,
    )
    open_stream.assert_awaited_once_with(
        "studytomy/syllabus-library/source/source_v1/review", "orgs", org.org_uuid, "issues.jsonl",
    )
    assert (first.total_pages, first.pages_needing_review, first.unresolved_issues, first.next_offset) == (2, 1, 1, None)
    assert first.pages[0].printed_page == "i"
    assert first.pages[0].original_figure_id == "page-0001"
    assert first.pages[0].issues[0].detail == "Compare the exponent with the scan."
    page = await importer.read_package_review_pages(
        db, org, actor, version.version_uuid, needs_review=False, offset=0, limit=1,
    )
    assert page.next_offset == 1
    second = await importer.read_package_review_pages(
        db, org, actor, version.version_uuid, needs_review=False, offset=1, limit=1,
    )
    assert second.pages[0].page == 2 and second.pages[0].issues == [] and second.next_offset is None

    stored = issue.replace(b"exponent", b"question")
    with pytest.raises(HTTPException) as corrupted:
        await importer.read_package_review_pages(
            db, org, actor, version.version_uuid, needs_review=False, offset=0, limit=1,
        )
    assert corrupted.value.status_code == 409


async def test_staff_review_reads_the_retained_grade_scope_reason(tmp_path, monkeypatch):
    original, draft = tmp_path / "original.zip", tmp_path / "grade-10.zip"
    original.write_bytes(_fixture(second_page="This page is outside the grade scope.").getvalue())
    _draft_grade_package(original, draft, grade=10, ranges="1")
    with draft.open("rb") as handle:
        package = validate_syllabus_package(handle)
    with ZipFile(draft) as archive:
        stored = {"page-map.jsonl": archive.read(PAGES), "issues.jsonl": archive.read(ISSUES)}
    org, actor = SimpleNamespace(id=8, org_uuid="org_synthetic"), object()
    version = SimpleNamespace(
        version_uuid="source_v1", package_fingerprint=package.fingerprint,
        storage_reference="content/orgs/org_synthetic/studytomy/syllabus-library/source/source_v1.pdf",
        package_metadata={"manifest": package.manifest.model_dump(),
                          "figures": [figure.model_dump() for figure in package.figures]},
        extracted_pages=package.extracted_pages(),
    )
    db = SimpleNamespace(exec=AsyncMock(return_value=SimpleNamespace(one_or_none=lambda: version)))
    monkeypatch.setattr(importer, "require_source_manager", AsyncMock())

    async def evidence_stream(_directory, _scope, _org_uuid, filename):
        async def chunks():
            yield stored[filename]
        return chunks()

    monkeypatch.setattr(importer, "open_content_stream", evidence_stream)
    result = await importer.read_package_review_pages(
        db, org, actor, version.version_uuid, needs_review=False, offset=1, limit=1,
    )
    [page] = result.pages
    assert page.status == "restricted"
    assert page.disposition_reason == "Outside the selected physical pages for this grade draft."
    stored["page-map.jsonl"] = stored["page-map.jsonl"].replace(b"grade draft", b"grade claim")
    with pytest.raises(HTTPException) as corrupted:
        await importer.read_package_review_pages(
            db, org, actor, version.version_uuid, needs_review=False, offset=1, limit=1,
        )
    assert corrupted.value.status_code == 409


async def test_package_candidate_requires_verbatim_evidence_on_one_eligible_page(monkeypatch):
    quote = "A triangle has three straight sides."
    verbatim = "A triangle has\nthree straight sides."
    candidate = importer.MappingCandidate(
        id="triangle", first_page=1, last_page=2, concept_identifier="triangle-sides",
        objective="Identify the sides of a triangle.", evidence_quote=quote, status="checked",
    )
    rejected = candidate.model_copy(update={"id": "rejected", "status": "rejected"})
    stored = "\n".join(row.model_dump_json() for row in [candidate, rejected]).encode()
    org = SimpleNamespace(id=8, org_uuid="org_synthetic")
    version = SimpleNamespace(
        version_uuid="source_v1", package_fingerprint="a" * 64,
        review_status="approved", ingestion_status="ready",
        storage_reference="content/orgs/org_synthetic/studytomy/syllabus-library/source/source_v1.pdf",
        package_metadata={"manifest": {"files": [
            {"path": MAPPINGS, "size_bytes": len(stored), "sha256": sha256(stored).hexdigest()},
        ]}},
        extracted_pages=[
            {"page": 1, "text": quote, "status": "review_required"},
            {"page": 2, "text": verbatim, "status": "reviewed_text"},
        ],
    )
    actor = object()
    db = SimpleNamespace(exec=AsyncMock(return_value=SimpleNamespace(one_or_none=lambda: version)))
    monkeypatch.setattr(importer, "require_source_manager", AsyncMock())

    async def evidence_stream(*_args):
        async def chunks():
            yield stored

        return chunks()

    open_stream = AsyncMock(side_effect=evidence_stream)
    monkeypatch.setattr(importer, "open_content_stream", open_stream)
    first = await importer.read_package_mapping_candidates(db, org, actor, version.version_uuid, offset=0, limit=1)
    assert first.candidates[0].mapping_evidence == importer.MappingEvidenceSeed(page=2, quote=verbatim)
    assert first.next_offset == 1
    open_stream.assert_awaited_once_with(
        "studytomy/syllabus-library/source/source_v1/records", "orgs", org.org_uuid, "curriculum-mappings.jsonl",
    )
    second = await importer.read_package_mapping_candidates(db, org, actor, version.version_uuid, offset=1, limit=1)
    assert second.candidates[0].mapping_evidence is None
    assert second.next_offset is None

    await importer.require_package_candidate_evidence(org, version, candidate.id, 2, 2, verbatim)
    with pytest.raises(HTTPException) as mismatch:
        await importer.require_package_candidate_evidence(org, version, candidate.id, 2, 2, quote)
    assert mismatch.value.status_code == 422

    stored = stored.replace(b"triangle-sides", b"triangle-edges")
    with pytest.raises(HTTPException) as corrupted:
        await importer.read_package_mapping_candidates(db, org, actor, version.version_uuid, offset=0, limit=1)
    assert corrupted.value.status_code == 409


@pytest.mark.parametrize(("options", "message"), [
    ({"unsafe_member": True}, "unsafe member"),
    ({"invalid_checksum": True}, "checksum list"),
    ({"change": {COVERAGE: b'{"physical_pages":2,"pages_for_review":0,"images":1}'}}, "coverage summary"),
    ({"change": {ISSUES: b'{"page":2,"code":"damaged_scan","status":"unresolved"}'}}, "source page"),
    ({"change": {"pages/pdf-0001.jpg": b"Invalid JPEG data"}}, "invalid JPEG image"),
    ({"change": {"chapters/ch-0001.md": b"Changed chapter content"}}, "canonical block records"),
    ({"change": {MAPPINGS: b'{"id":"map","first_page":1,"last_page":1,"concept_identifier":"TRI",'
                           b'"objective":"Recognize triangles","evidence_quote":"Invented evidence"}'}}, "cited source text"),
])
def test_package_rejects_inconsistent_evidence(options, message):
    with pytest.raises(ValueError, match=message):
        validate_syllabus_package(_fixture(**options))


def test_lexical_and_vector_index_omits_dispositioned_pages():
    for status in {"excluded", "restricted"}:
        page = {"page": 1, "text": "Reserved page text.", "status": status, "figure_ids": []}
        assert library._indexable_chunks([page]) == []
        assert not library._package_mapping_pages(SimpleNamespace(extracted_pages=[page]), 1, 1)


def test_local_projection_preserves_input_order_and_dot_products(monkeypatch, tmp_path):
    class Vector(list):
        def tolist(self):
            return list(self)

    first = Vector([0.8, 0.6] + [0.0] * 382)
    second = Vector([0.6, -0.8] + [0.0] * 382)

    def fake_embed(sorted_texts, batch_size):
        assert sorted_texts == ["short", "longer phrase"]
        return iter([second, first])

    monkeypatch.setattr(embeddings, "_local_embedder", lambda *_: SimpleNamespace(embed=fake_embed))
    vectors = embeddings._local_vectors(tmp_path, "sentence-transformers/all-MiniLM-L6-v2", ["longer phrase", "short"])
    assert vectors[0][:384] == first and vectors[1][:384] == second
    assert len(vectors[0]) == len(vectors[1]) == 768
    assert sum(a * b for a, b in zip(*vectors, strict=True)) == pytest.approx(0)


def test_model_token_windows_keep_the_end_of_overlong_pdf_text(monkeypatch, tmp_path):
    monkeypatch.setattr(embeddings, "_embedding_target", lambda _: ("fastembed", embeddings.LOCAL_EMBEDDING_MODEL))
    monkeypatch.setattr(embeddings, "_require_local_space", lambda _: tmp_path)
    tokenizer = SimpleNamespace(encode=lambda text, **_: SimpleNamespace(offsets=[match.span() for match in re.finditer(r"\S+", text)]))
    monkeypatch.setattr(embeddings, "_document_tokenizer", lambda _: tokenizer)
    words = [f"word{index}" for index in range(1030)]
    parts = [part.split() for part in embeddings.local_syllabus_document_windows(" ".join(words))]
    assert all(len(part) <= 464 for part in parts)
    assert parts[0][-32:] == parts[1][:32]
    assert set(words) == set(word for part in parts for word in part)


def test_approved_use_is_bound_to_exact_package_and_rights_reference():
    fingerprint = "a" * 64
    rules = {"decision_items": {"review_approvals": {
        "state": "specified", "rationale": "Synthetic rights decision", "evidence_reference": "fixture",
        "value": {"syllabus_packages": [
            {"fingerprint": fingerprint, "rights_reference": "fixture right", "allowed_uses": ["retrieval"]},
            {"fingerprint": "b" * 64, "rights_reference": "fixture right", "allowed_uses": ["retrieval", "external_model"]},
        ]},
    }}}
    policy = library._package_permissions(json.loads(json.dumps(rules)))
    assert policy[(fingerprint, "fixture right")] == {"retrieval"}
    assert policy.get((fingerprint, "different evidence")) is None


def test_grade_draft_restricts_unselected_pages_and_keeps_original(tmp_path):
    parent = tmp_path / "original.zip"
    draft = tmp_path / "grade-10.zip"
    parent.write_bytes(_fixture(second_page="Only an out-of-scope lesson belongs here.").getvalue())
    _draft_grade_package(parent, draft, grade=10, ranges="1")
    with parent.open("rb") as handle:
        original = validate_syllabus_package(handle)
    with draft.open("rb") as handle:
        scoped = validate_syllabus_package(handle)
    assert scoped.manifest.source_sha256 == original.manifest.source_sha256
    assert scoped.manifest.package_id != original.manifest.package_id
    assert scoped.manifest.extraction_provenance["grade_scope_parent_fingerprint"] == original.fingerprint
    assert scoped.manifest.grade == "Grade 10" and scoped.manifest.package_revision == 1
    assert scoped.manifest.review_state == "draft" and scoped.manifest.rights_status == "unverified"
    assert scoped.manifest.allowed_uses == [] and scoped.manifest.rights_reference == ""
    assert [page.status for page in scoped.pages] == ["native_text", "restricted"]
    assert [page for page, _, _ in library._indexable_chunks(scoped.extracted_pages(), check_model_window=False)] == [1]
    version = SimpleNamespace(
        package_fingerprint=scoped.fingerprint, rights_reference="Synthetic permission",
        extracted_pages=scoped.extracted_pages(),
    )
    assert not library._package_can_open_original(version, {
        (scoped.fingerprint, version.rights_reference): {"publication"},
    })
    with pytest.raises(ValueError, match="physical page range"):
        _draft_grade_package(parent, tmp_path / "invalid.zip", grade=10, ranges="1-3")


def test_sealing_a_review_revision_preserves_the_original_and_regenerates_markdown(tmp_path):
    old = tmp_path / "original.zip"
    new = tmp_path / "reviewed.zip"
    work = tmp_path / "review"
    old.write_bytes(_fixture().getvalue())
    _unpack(old, work)
    manifest_path = work / "manifest.json"
    manifest = json.loads(manifest_path.read_text())
    manifest["package_revision"] = 2
    manifest_path.write_text(json.dumps(manifest))
    block_path = work / BLOCKS
    block = json.loads(block_path.read_text())
    block["text"] = "Three sides form a triangle."
    block_path.write_text(json.dumps(block) + "\n")
    receipt = _seal_revision(old, work, new)
    assert receipt["pages"] == 1
    with new.open("rb") as handle:
        package = validate_syllabus_package(handle)
    assert package.manifest.source_sha256 == manifest["source_sha256"]
    assert package.manifest.package_revision == 2
    assert package.blocks[0].text == "Three sides form a triangle."


@pytest.mark.asyncio
@pytest.mark.parametrize(
    ("cancel_during_figure_read", "authorization_denial"),
    [(False, None), (True, None), (False, "The source's current rights do not allow external model processing.")],
)
async def test_visual_answer_releases_database_before_loading_verified_figure(
    monkeypatch, cancel_during_figure_read, authorization_denial,
):
    handle = _fixture()
    package = validate_syllabus_package(handle)
    with ZipFile(handle) as archive:
        jpeg = archive.read(package.figures[0].path)
    version = SimpleNamespace(
        package_fingerprint=package.fingerprint, version_uuid="synthetic-version",
        storage_reference="fixture/synthetic.pdf", extracted_pages=package.extracted_pages(),
        package_metadata={"manifest": package.manifest.model_dump(), "figures": [package.figures[0].model_dump()]},
    )
    generate = AsyncMock(return_value={"claims": [{"reference": 1, "text": "A triangle has three sides.",
                                                    "quote": "A triangle has three sides."}]})
    monkeypatch.setattr(library, "generate", generate)
    monkeypatch.setattr(library, "resolve_model_for_org", AsyncMock(return_value="synthetic-vision"))
    monkeypatch.setattr(library, "enforce_ai_rate_limit", lambda *_: None)
    monkeypatch.setattr(library, "reserve_ai_credit", AsyncMock())
    db = SimpleNamespace(new=set(), dirty=set(), deleted=set(), commit=AsyncMock())

    refund = Mock()
    monkeypatch.setattr(library, "_refund_reserved_syllabus_credit", refund)

    def read_figure(_reference):
        db.commit.assert_awaited_once()
        if cancel_during_figure_read:
            raise CancelledError()
        return jpeg

    monkeypatch.setattr(library, "read_file_content", read_figure)
    answer_kwargs = {}
    authorize = AsyncMock(return_value=authorization_denial)
    if authorization_denial is not None:
        answer_kwargs["authorize_before_external_model"] = authorize
    answer = library._answer(
        db, SimpleNamespace(id=1), SimpleNamespace(id=2), "How many sides does a triangle have?", None,
        [{"version": version, "chunk": SimpleNamespace(page_number=1, chunk_text=package.blocks[0].text)}],
        "en", "Grade 8", include_visuals=True, **answer_kwargs,
    )
    if cancel_during_figure_read:
        with pytest.raises(CancelledError):
            await answer
        refund.assert_called_once_with(1)
        generate.assert_not_awaited()
        return

    if authorization_denial is not None:
        assert await answer == (None, authorization_denial)
        authorize.assert_awaited_once()
        generate.assert_not_awaited()
        refund.assert_called_once_with(1)
        db.commit.assert_awaited_once()
        return

    blocks, warning = await answer
    assert not warning and blocks and blocks[0].citations == [1]
    assert generate.await_args.kwargs["user_prompt"][-1].data == jpeg
    refund.assert_not_called()
    db.commit.assert_awaited_once()


@pytest.mark.asyncio
@pytest.mark.parametrize(
    ("current_source_ids", "allowed_uses", "expected_reason"),
    [
        (set(), {"retrieval", "external_model"}, "approved source set changed"),
        ({7}, {"retrieval"}, "external model processing"),
        ({7}, {"retrieval", "external_model"}, None),
    ],
)
async def test_late_topic_authorization_rechecks_current_source_and_model_rights(
    monkeypatch, current_source_ids, allowed_uses, expected_reason,
):
    version = SimpleNamespace(
        id=7, package_fingerprint="f" * 64, rights_reference="synthetic permission", subject="Mathematics",
    )
    row = {"version": version}
    org, actor = SimpleNamespace(id=2), SimpleNamespace(id=1)
    command = library.ExploreTopicRequest(query="How do triangles work?")
    monkeypatch.setattr(library, "require_org_membership", AsyncMock())
    monkeypatch.setattr(library, "_active_launch_subject_scope", AsyncMock(return_value=frozenset({"maths"})))
    monkeypatch.setattr(library, "_published_curriculum", AsyncMock(return_value=None))
    monkeypatch.setattr(library, "_current_ai_consent", AsyncMock(return_value=(True, None)))
    monkeypatch.setattr(library, "_eligible_topic_source_ids", AsyncMock(return_value=current_source_ids))
    monkeypatch.setattr(library, "_current_package_permissions", AsyncMock(return_value={
        (version.package_fingerprint, version.rights_reference): frozenset(allowed_uses),
    }))
    end_read = AsyncMock()
    monkeypatch.setattr(library, "_end_syllabus_read", end_read)

    reason = await library._authorize_topic_answer_before_external_model(db=None, org=org, actor=actor,
                                                                           command=command, rows=[row])

    if expected_reason is None:
        assert reason is None
        end_read.assert_awaited_once()
    else:
        assert expected_reason in reason
        end_read.assert_not_awaited()


@pytest.mark.asyncio
async def test_late_topic_authorization_rejects_a_revoked_selected_syllabus(monkeypatch):
    org, actor = SimpleNamespace(id=2), SimpleNamespace(id=1)
    command = library.ExploreTopicRequest(
        query="How do triangles work?", search_scope="selected_syllabus", selected_curriculum_uuid="stale",
    )
    monkeypatch.setattr(library, "require_org_membership", AsyncMock())
    monkeypatch.setattr(library, "_active_launch_subject_scope", AsyncMock(return_value=frozenset({"maths"})))
    monkeypatch.setattr(library, "_published_curriculum", AsyncMock(side_effect=library.HTTPException(404)))
    end_read = AsyncMock()
    monkeypatch.setattr(library, "_end_syllabus_read", end_read)

    reason = await library._authorize_topic_answer_before_external_model(
        db=None, org=org, actor=actor, command=command, rows=[],
    )

    assert reason and "selected published syllabus is no longer available" in reason
    end_read.assert_not_awaited()


@pytest.mark.studytomy_postgres
async def test_package_citations_and_images_require_exact_active_source_rights_and_curriculum(
    postgres_session_factory, postgres_test_rows, monkeypatch, tmp_path,
):
    parent = tmp_path / "original.zip"
    draft = tmp_path / "grade-8.zip"
    parent.write_bytes(_fixture(second_page="A rectangle has four sides.").getvalue())
    _draft_grade_package(parent, draft, grade=8, ranges="1")
    with draft.open("rb") as handle:
        package = validate_syllabus_package(handle)
    with ZipFile(draft) as archive:
        image = archive.read(package.figures[0].path)
    monkeypatch.setattr(library, "read_file_content", lambda path: image if path.endswith("pdf-0001.jpg") else None)
    monkeypatch.setattr(
        library, "_active_launch_subject_scope", AsyncMock(return_value=frozenset({"maths"}))
    )
    stamp = datetime.now(UTC)
    evidence = "Synthetic rights record"
    program = {"authority": "Synthetic board", "syllabus_edition": "2026-test", "effective_cohort": "2026-test"}

    async with postgres_session_factory() as db:
        org = await db.get(Organization, postgres_test_rows.org_id)
        viewer = await db.get(User, postgres_test_rows.user_id)
        actor = PublicUser.model_validate(viewer, from_attributes=True)
        examiner = User(username=f"examiner_{uuid4().hex}", email=f"{uuid4().hex}@example.invalid",
                        first_name="Synthetic", last_name="Examiner")
        role = Role(name="Synthetic package reader", org_id=org.id, role_type=RoleTypeEnum.TYPE_ORGANIZATION, rights={})
        db.add_all([examiner, role])
        await db.flush()
        db.add_all([UserOrganization(user_id=user.id, org_id=org.id, role_id=role.id,
                                     creation_date=stamp.isoformat(), update_date=stamp.isoformat())
                    for user in (viewer, examiner)])
        source = StudySyllabusSource(org_id=org.id, title="Synthetic source", created_by_user_id=viewer.id)
        active = StudyCurriculumRevision(
            org_id=org.id, curriculum_key="synthetic-math", subject="Mathematics", level="Grade 8", language="en",
            jurisdiction="Sri Lanka", source_reference="Synthetic", rights_reference=evidence, programme_metadata=program,
        )
        wrong = StudyCurriculumRevision(**(active.model_dump(exclude={"id", "uuid"}) | {
            "curriculum_key": "synthetic-other-board", "programme_metadata": program | {"authority": "Other board"},
        }))
        wrong_grade = StudyCurriculumRevision(**(active.model_dump(exclude={"id", "uuid"}) | {
            "curriculum_key": "synthetic-other-grade", "level": "Grade 9",
        }))
        db.add_all([source, active, wrong, wrong_grade])
        await db.flush()
        for revision in (active, wrong, wrong_grade):
            revision.status = "published"
            revision.version += 1
            revision.approved_at = stamp
            revision.reviewer_id = examiner.id
            revision.content_digest = "a" * 64
        await db.flush()
        manifest = package.manifest.model_dump() | {"exam_board": "Synthetic board", "syllabus_edition": "2026-test",
                                                   "effective_cohort": "2026-test"}
        version = StudySyllabusSourceVersion(
            org_id=org.id, source_id=source.id, title="Synthetic source", jurisdiction="Sri Lanka", grade="Grade 8",
            language="en", subject="Mathematics", syllabus_edition="2026-test", effective_cohort="2026-test",
            source_type="textbook", publisher="Synthetic", source_revision="fixture", original_filename="fixture.pdf",
            storage_reference="fixture/synthetic.pdf", page_count=2, size_bytes=100,
            extracted_pages=package.extracted_pages(), content_sha256=manifest["source_sha256"],
            package_fingerprint=package.fingerprint, package_metadata={"manifest": manifest,
                "figures": [figure.model_dump() for figure in package.figures]}, ingestion_status="ready", review_status="approved",
            rights_status="verified_permitted", uploaded_by_user_id=viewer.id, reviewed_by_user_id=examiner.id,
            rights_reference=evidence, review_evidence=evidence, approved_at=stamp,
        )
        db.add(version)
        await db.flush()
        for page, index, text in library._indexable_chunks(package.extracted_pages(), check_model_window=False):
            db.add(StudySyllabusChunk(org_id=org.id, source_version_id=version.id, page_number=page, chunk_index=index,
                                     chunk_text=text, text_sha256=sha256(text.encode()).hexdigest(),
                                     embedding_space="a" * 64, embedding=[1.0] + [0.0] * 767))
        await db.flush()
        query = library.ExploreTopicRequest(query="three sides", sources_only=True,
                                           search_scope="selected_syllabus", selected_curriculum_uuid=active.uuid)
        assert not (await library.explore_topic(db, org, actor, query)).sources
        with pytest.raises(HTTPException) as denied:
            await read_package_figure(db, org, actor, version.version_uuid, "page-0001", curriculum_uuid=active.uuid)
        assert denied.value.status_code == 404

        items = {area: {"state": "not_applicable", "rationale": "Synthetic", "evidence_reference": evidence}
                 for area in POLICY_REQUIRED_DECISION_AREAS[StudyPolicyKey.D_16]}
        items["review_approvals"] = {"state": "specified", "rationale": "Synthetic scope", "evidence_reference": evidence,
                                     "value": {"syllabus_packages": [{"fingerprint": package.fingerprint,
                                         "rights_reference": evidence, "allowed_uses": ["retrieval", "publication"]}]}}
        policy = StudyPolicyVersion(
            org_id=org.id, policy_key=StudyPolicyKey.D_16.value, scope_uuid=org.org_uuid, status="approved",
            body={"decision_items": items}, effective_from=stamp - timedelta(minutes=1),
            effective_to=stamp + timedelta(minutes=5), evidence_reference=evidence, created_by_user_id=viewer.id,
            approved_by_user_id=examiner.id, approved_at=stamp,
        )
        owners = [StudyOwnerAssignment(
            org_id=org.id, user_id=examiner.id, responsibility=responsibility.value, scope_uuid=org.org_uuid,
            evidence_reference=evidence, effective_from=stamp - timedelta(minutes=1), assigned_by_user_id=viewer.id,
        ) for responsibility in POLICY_REQUIRED_RESPONSIBILITIES[StudyPolicyKey.D_16]]
        db.add_all([policy, *owners])
        await db.flush()
        db.add_all([StudyPolicyApproval(
            org_id=org.id, policy_version_id=policy.id, owner_assignment_id=owner.id,
            responsibility=owner.responsibility, approver_user_id=examiner.id, evidence_reference=evidence,
            rationale="Synthetic scope", approved_at=stamp,
        ) for owner in owners])
        await db.flush()
        assert (await library._current_package_permissions(db, org))[(package.fingerprint, evidence)] == {"retrieval", "publication"}
        result = await library.explore_topic(db, org, actor, query)
        [citation] = result.sources
        assert citation.pdf_url is None and citation.printed_page == "i" and citation.figures[0].id == "page-0001"
        assert await read_package_figure(db, org, actor, version.version_uuid, "page-0001", curriculum_uuid=active.uuid) == image
        assert not (await library.explore_topic(db, org, actor, query.model_copy(update={"query": "rectangle four"}))).sources
        with pytest.raises(HTTPException) as restricted_figure:
            await read_package_figure(db, org, actor, version.version_uuid, "page-0002", curriculum_uuid=active.uuid)
        assert restricted_figure.value.status_code == 404
        assert not (await library.explore_topic(db, org, actor, query.model_copy(
            update={"selected_curriculum_uuid": wrong_grade.uuid}
        ))).sources
        assert not (await library.explore_topic(db, org, actor, query.model_copy(
            update={"selected_curriculum_uuid": wrong.uuid}
        ))).sources
        with pytest.raises(HTTPException) as wrong_board:
            await read_package_figure(db, org, actor, version.version_uuid, "page-0001", curriculum_uuid=wrong.uuid)
        assert wrong_board.value.status_code == 404
        version.review_status = "revoked"
        version.revoked_by_user_id = examiner.id
        version.revocation_evidence = "Withdrawn synthetic source"
        version.revoked_at = stamp
        await db.flush()
        assert not (await library.explore_topic(db, org, actor, query)).sources
        with pytest.raises(HTTPException) as revoked:
            await read_package_figure(db, org, actor, version.version_uuid, "page-0001", curriculum_uuid=active.uuid)
        assert revoked.value.status_code == 404
        await db.rollback()
