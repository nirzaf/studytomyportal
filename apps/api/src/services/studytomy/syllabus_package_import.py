"""Authorize and stage portable packages through the existing syllabus library."""

import asyncio
from collections import defaultdict
from contextlib import aclosing
from datetime import UTC, datetime
from hashlib import sha256
import re
from typing import Annotated, BinaryIO
from uuid import NAMESPACE_URL, uuid4, uuid5
from zipfile import ZipFile

from fastapi import HTTPException
from pydantic import BaseModel, ConfigDict, Field, StringConstraints
from sqlalchemy import literal_column
from sqlmodel import func, select
from sqlmodel.ext.asyncio.session import AsyncSession

from src.db.organizations import Organization
from src.db.studytomy.syllabus import StudySyllabusChunk, StudySyllabusSource, StudySyllabusSourceVersion
from src.db.users import PublicUser
from src.security.org_auth import require_org_membership
from src.services.ai.llm.embeddings import LOCAL_EMBEDDING_PROVIDER, embed_query, embedding_provenance
from src.services.ai.llm.provider import AINotConfiguredError
from src.services.courses.transfer.storage_utils import delete_storage_file, write_file_content
from src.services.studytomy.business_events import append_business_event
from src.services.studytomy.policies import lock_organization
from src.services.studytomy.syllabus_library import (
    SyllabusSourcePage, SyllabusSourceVersionRead, _current_package_permissions, _embedding_batch, _grade_key, _indexable_chunks,
    _lexical_match_score, _package_key, _published_curriculum, _query_identifiers, _query_terms, _read_version,
    _source_figures, _topic_search_terms, package_matches_curriculum,
    read_package_figure_asset, require_source_manager,
)
from src.services.studytomy.syllabus_packages import (
    ISSUES, MAPPINGS, MAX_RECORD_BYTES, ORIGINAL, PAGES, MappingCandidate, PackageReviewBlockers, PageMap, ReviewIssue,
    SyllabusPackageManifest, ValidatedSyllabusPackage, package_review_blockers, validate_syllabus_package,
)
from src.services.utils.upload_content import open_content_stream


class PrivatePackageSearch(BaseModel):
    model_config = ConfigDict(extra="forbid")

    query: Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=400)]
    subject: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=120)]
    grade: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=32)] | None = None
    source_version_uuid: Annotated[str, StringConstraints(min_length=1, max_length=80)] | None = None
    limit: Annotated[int, Field(strict=True, ge=1, le=10)] = 5


class SyllabusPackagePreflight(BaseModel):
    package_id: str
    title: str
    package_revision: int
    fingerprint: str
    source_sha256: str
    physical_pages: int
    chapters: int
    text_blocks: int
    figures: int
    pages_for_review: int
    unresolved_issues: int
    review_blockers: PackageReviewBlockers
    estimated_embeddings: int
    existing_version_uuid: str | None


class PackageReviewPage(SyllabusSourcePage):
    issues: list[ReviewIssue]
    original_figure_id: str
    disposition_reason: str | None = Field(default=None, exclude_if=lambda value: value is None)


class PackageReviewPages(BaseModel):
    version_uuid: str
    package_fingerprint: str
    total_pages: int
    pages_needing_review: int
    unresolved_issues: int
    pages: list[PackageReviewPage]
    next_offset: int | None


class MappingEvidenceSeed(BaseModel):
    page: int
    quote: str


class PackageMappingCandidate(MappingCandidate):
    mapping_evidence: MappingEvidenceSeed | None = None


class PackageMappingCandidates(BaseModel):
    version_uuid: str
    package_fingerprint: str
    candidates: list[PackageMappingCandidate]
    next_offset: int | None


async def _read_package_rows[Record: BaseModel](
    org: Organization, version: StudySyllabusSourceVersion, record_path: str, model: type[Record],
) -> list[Record]:
    files = version.package_metadata["manifest"]["files"]
    descriptor = next((item for item in files if item["path"] == record_path), None)
    prefix = f"content/orgs/{org.org_uuid}/"
    if descriptor is None or not 0 <= descriptor["size_bytes"] <= MAX_RECORD_BYTES or not (
        version.storage_reference.startswith(prefix) and version.storage_reference.endswith(".pdf")
    ):
        raise HTTPException(409, "The retained review record is unavailable.")
    subdirectory, filename = record_path.rsplit("/", 1)
    directory = version.storage_reference.removeprefix(prefix).removesuffix(".pdf") + "/" + subdirectory
    content = bytearray()
    try:
        stream = await open_content_stream(directory, "orgs", org.org_uuid, filename)
        async with aclosing(stream):
            async for chunk in stream:
                if len(content) + len(chunk) > descriptor["size_bytes"]:
                    raise HTTPException(409, "The retained review record failed its integrity check.")
                content.extend(chunk)
    except HTTPException as error:
        if error.status_code == 404:
            raise HTTPException(409, "The retained review record is unavailable.") from error
        raise
    if len(content) != descriptor["size_bytes"] or sha256(content).hexdigest() != descriptor["sha256"]:
        raise HTTPException(409, "The retained review record failed its integrity check.")
    try:
        return await asyncio.to_thread(
            lambda: [model.model_validate_json(line) for line in content.splitlines() if line]
        )
    except ValueError as error:
        raise HTTPException(409, "The retained review record is invalid.") from error


def _candidate_evidence(version: StudySyllabusSourceVersion, candidate: MappingCandidate) -> MappingEvidenceSeed | None:
    if candidate.status == "rejected" or version.review_status != "approved" or version.ingestion_status != "ready":
        return None
    words = candidate.evidence_quote.split()
    if not words:
        return None
    verbatim = re.compile(r"\s+".join(re.escape(word) for word in words))
    for row in version.extracted_pages[candidate.first_page - 1:candidate.last_page]:
        if row.get("status") not in {"native_text", "ocr_text", "reviewed_text"}:
            continue
        match = verbatim.search(row["text"])
        if match is not None and 15 <= len(match[0]) <= 1000:
            return MappingEvidenceSeed(page=row["page"], quote=match[0])
    return None


async def _staff_package_version(
    db: AsyncSession, org: Organization, actor: PublicUser, version_uuid: str,
) -> StudySyllabusSourceVersion:
    await require_source_manager(db, org, actor, mode="view")
    version = (await db.exec(select(StudySyllabusSourceVersion).where(
        StudySyllabusSourceVersion.org_id == org.id,
        StudySyllabusSourceVersion.version_uuid == version_uuid,
        StudySyllabusSourceVersion.package_fingerprint.is_not(None),
    ))).one_or_none()
    if version is None:
        raise HTTPException(404, "Syllabus package version not found.")
    return version


async def read_package_mapping_candidates(
    db: AsyncSession, org: Organization, actor: PublicUser, version_uuid: str, *,
    offset: int, limit: int,
) -> PackageMappingCandidates:
    version = await _staff_package_version(db, org, actor, version_uuid)
    candidates = await _read_package_rows(org, version, MAPPINGS, MappingCandidate)
    return PackageMappingCandidates(
        version_uuid=version.version_uuid,
        package_fingerprint=version.package_fingerprint,
        candidates=[PackageMappingCandidate(**candidate.model_dump(), mapping_evidence=_candidate_evidence(version, candidate))
                    for candidate in candidates[offset:offset + limit]],
        next_offset=offset + limit if offset + limit < len(candidates) else None,
    )


async def require_package_candidate_evidence(
    org: Organization, version: StudySyllabusSourceVersion, candidate_id: str, first: int, last: int, quote: str,
) -> None:
    if version.package_fingerprint:
        candidates = await _read_package_rows(org, version, MAPPINGS, MappingCandidate)
        candidate = next((candidate for candidate in candidates if candidate.id == candidate_id), None)
        evidence = _candidate_evidence(version, candidate) if candidate is not None else None
        if evidence is not None and first == last == evidence.page and quote == evidence.quote:
            return
    raise HTTPException(422, "The mapping evidence must match the selected package candidate.")


async def read_package_review_pages(
    db: AsyncSession, org: Organization, actor: PublicUser, version_uuid: str, *,
    needs_review: bool, offset: int, limit: int,
) -> PackageReviewPages:
    version = await _staff_package_version(db, org, actor, version_uuid)
    pages = version.extracted_pages
    issues_by_page: dict[int, list[ReviewIssue]] = defaultdict(list)
    issues = await _read_package_rows(org, version, ISSUES, ReviewIssue)
    unresolved_pages = {issue.page for issue in issues if issue.status == "unresolved"}
    for issue in issues:
        issues_by_page[issue.page].append(issue)
    flagged = [page for page in pages if page.get("status") == "review_required" or page["page"] in unresolved_pages]
    selected = flagged if needs_review else pages
    original_figures = {
        figure["page"]: figure["id"] for figure in version.package_metadata["figures"]
        if figure["kind"] == "page_evidence"
    }
    window = selected[offset:offset + limit]
    if any(page["page"] not in original_figures for page in window):
        raise HTTPException(409, "An original page image is missing from this package.")
    dispositions = [page for page in window if page.get("status") in {"review_required", "excluded", "restricted"}]
    reasons = {}
    if dispositions:
        page_map = {row.page: row for row in await _read_package_rows(org, version, PAGES, PageMap)}
        for page in dispositions:
            number = page["page"]
            row = page_map.get(number)
            if row is None or row.status != page["status"] or not row.reason.strip():
                raise HTTPException(409, "The retained page disposition is inconsistent with this package version.")
            reasons[number] = row.reason
    return PackageReviewPages(
        version_uuid=version.version_uuid,
        package_fingerprint=version.package_fingerprint,
        total_pages=len(pages),
        pages_needing_review=len(flagged),
        unresolved_issues=sum(issue.status == "unresolved" for issue in issues),
        pages=[PackageReviewPage(
            **page, issues=issues_by_page[page["page"]], original_figure_id=original_figures[page["page"]],
            disposition_reason=reasons.get(page["page"]),
        ) for page in window],
        next_offset=offset + limit if offset + limit < len(selected) else None,
    )


async def inspect_package(db: AsyncSession, org: Organization, actor: PublicUser, handle: BinaryIO) -> ValidatedSyllabusPackage:
    await require_source_manager(db, org, actor)
    try:
        return await asyncio.to_thread(validate_syllabus_package, handle)
    except (OSError, ValueError) as error:
        raise HTTPException(422, f"Invalid syllabus package. {str(error)[:180]}") from None


async def _existing_version(db: AsyncSession, org_id: int, fingerprint: str):
    return (await db.execute(
        select(StudySyllabusSource, StudySyllabusSourceVersion)
        .join(StudySyllabusSourceVersion, StudySyllabusSourceVersion.source_id == StudySyllabusSource.id)
        .where(StudySyllabusSource.org_id == org_id, StudySyllabusSourceVersion.org_id == org_id,
               StudySyllabusSourceVersion.package_fingerprint == fingerprint)
    )).one_or_none()


def _package_source_uuid(org_uuid: str, package_id: str) -> str:
    return f"syllabus_{uuid5(NAMESPACE_URL, f'{org_uuid}/syllabus/{package_id}')}"


async def _require_next_package_revision(
    db: AsyncSession, org_id: int, source_uuid: str, manifest: SyllabusPackageManifest,
) -> None:
    current = (await db.execute(
        select(StudySyllabusSourceVersion.version_number, StudySyllabusSourceVersion.content_sha256,
               StudySyllabusSourceVersion.package_fingerprint)
        .join(StudySyllabusSource, StudySyllabusSource.id == StudySyllabusSourceVersion.source_id)
        .where(StudySyllabusSource.org_id == org_id, StudySyllabusSource.source_uuid == source_uuid,
               StudySyllabusSourceVersion.org_id == org_id)
        .order_by(StudySyllabusSourceVersion.version_number.desc()).limit(1)
    )).one_or_none()
    if current is not None:
        if current.package_fingerprint is None:
            raise HTTPException(409, "This source has a regular PDF as its latest revision. Use a separate package ID.")
        if current.content_sha256 != manifest.source_sha256:
            raise HTTPException(409, "A package revision must keep the original PDF. Use a separate package ID for a different PDF.")
    expected = current.version_number + 1 if current is not None else 1
    if manifest.package_revision != expected:
        raise HTTPException(409, f"Seal package revision {expected} before staging this source.")


async def package_preflight(
    db: AsyncSession, org: Organization, actor: PublicUser, handle: BinaryIO,
) -> SyllabusPackagePreflight:
    package = await inspect_package(db, org, actor, handle)
    manifest = package.manifest
    existing = await _existing_version(db, org.id, package.fingerprint)
    estimated = 0
    if not existing:
        await _require_next_package_revision(db, org.id, _package_source_uuid(org.org_uuid, manifest.package_id), manifest)
        try:
            estimated = await asyncio.to_thread(
                lambda: len(_indexable_chunks(package.extracted_pages(), check_model_window=False))
            )
        except (ImportError, OSError, ValueError):
            raise HTTPException(503, "The local tokenizer could not validate the source text. Retry preflight.") from None
    blockers = package_review_blockers(
        manifest.model_dump(exclude={"files", "chapters"}),
        pages_for_review=sum(page.status == "review_required" for page in package.pages),
        unresolved_issues=sum(issue.status == "unresolved" for issue in package.issues),
    )
    return SyllabusPackagePreflight(
        package_id=manifest.package_id, title=manifest.title, package_revision=manifest.package_revision,
        fingerprint=package.fingerprint, source_sha256=manifest.source_sha256,
        physical_pages=len(package.pages), chapters=len(manifest.chapters),
        text_blocks=len(package.blocks), figures=len(package.figures),
        pages_for_review=blockers.pages_for_review, unresolved_issues=blockers.unresolved_issues,
        review_blockers=blockers,
        estimated_embeddings=estimated,
        existing_version_uuid=existing[1].version_uuid if existing else None,
    )


def _stage_files(handle: BinaryIO, package: ValidatedSyllabusPackage, prefix: str) -> list[str]:
    stored = []
    try:
        handle.seek(0)
        with ZipFile(handle) as archive:
            for relative in [item.path for item in package.manifest.files] + ["manifest.json", "checksums.sha256"]:
                target = prefix + ".pdf" if relative == ORIGINAL else f"{prefix}/{relative}"
                stored.append(target)
                if not write_file_content(target, archive.read(relative)):
                    raise HTTPException(503, "Private storage could not stage the package assets.")
        return stored
    except Exception:
        for path in stored:
            delete_storage_file(path)
        raise


async def import_package(
    db: AsyncSession, org: Organization, actor: PublicUser, handle: BinaryIO, *, expected_fingerprint: str | None = None,
) -> SyllabusSourceVersionRead:
    package = await inspect_package(db, org, actor, handle)
    manifest = package.manifest
    if expected_fingerprint is not None and package.fingerprint != expected_fingerprint:
        raise HTTPException(409, "The ZIP differs from the validated package. Run preflight again.")
    existing = await _existing_version(db, org.id, package.fingerprint)
    if existing:
        return _read_version(*existing, duplicate=True)
    source_uuid = _package_source_uuid(org.org_uuid, manifest.package_id)
    await _require_next_package_revision(db, org.id, source_uuid, manifest)
    try:
        space, provenance = embedding_provenance()
    except (OSError, ValueError, RuntimeError, AINotConfiguredError):
        raise HTTPException(409, "Configure a verified local embedding model before importing packages.") from None
    if provenance["provider"] != LOCAL_EMBEDDING_PROVIDER:
        raise HTTPException(409, "Private package staging requires the configured local embedding provider.")

    pages = package.extracted_pages()
    try:
        chunks = _indexable_chunks(pages)
    except (AINotConfiguredError, ImportError, OSError, ValueError):
        raise HTTPException(409, "The private embedding tokenizer could not prepare source chunks.") from None
    if not chunks:
        raise HTTPException(422, "The package needs extractable or OCR text before indexing.")
    org_id, org_uuid, actor_id = org.id, org.org_uuid, actor.id
    digests = [sha256(text.encode()).hexdigest() for _, _, text in chunks]
    vectors_by_hash = dict((await db.execute(
        select(StudySyllabusChunk.text_sha256, StudySyllabusChunk.embedding)
        .join(StudySyllabusSourceVersion, StudySyllabusSourceVersion.id == StudySyllabusChunk.source_version_id)
        .join(StudySyllabusSource, StudySyllabusSource.id == StudySyllabusSourceVersion.source_id)
        .where(StudySyllabusChunk.org_id == org_id, StudySyllabusSourceVersion.org_id == org_id,
               StudySyllabusSource.org_id == org_id, StudySyllabusSource.source_uuid == source_uuid,
               StudySyllabusChunk.embedding_space == space, StudySyllabusChunk.text_sha256.in_(set(digests)),
               StudySyllabusSourceVersion.ingestion_status == "ready",
               StudySyllabusSourceVersion.review_status.in_(("pending_review", "approved", "superseded")))
        .distinct(StudySyllabusChunk.text_sha256)
        .order_by(StudySyllabusChunk.text_sha256, StudySyllabusSourceVersion.version_number.desc())
    )).all())
    # The upload has been authorized and no writes have occurred. Hold no
    # transaction or organization lock during local embedding and file staging.
    await db.commit()
    missing = {digest: chunk for digest, chunk in zip(digests, chunks, strict=True) if digest not in vectors_by_hash}
    try:
        generated_space, generated = await _embedding_batch(list(missing.values()), local_only=True)
        if generated_space != space:
            raise ValueError("The embedding space changed during the import.")
        vectors_by_hash.update(zip(missing, generated, strict=True))
    except Exception:
        raise HTTPException(503, "Local embedding did not finish. Retry the same package.") from None
    version_uuid = f"syllabus_version_{uuid4()}"
    prefix = f"content/orgs/{org_uuid}/studytomy/syllabus-library/{source_uuid}/{version_uuid}"
    stage_task = asyncio.create_task(asyncio.to_thread(_stage_files, handle, package, prefix))
    try:
        staged = await asyncio.shield(stage_task)
    except asyncio.CancelledError:
        staged = await stage_task
        await asyncio.to_thread(_discard_stage, staged)
        raise
    committed = False
    try:
        org = await lock_organization(db, org_id)
        await require_source_manager(db, org, actor)
        existing = await _existing_version(db, org_id, package.fingerprint)
        if existing:
            return _read_version(*existing, duplicate=True)
        await _require_next_package_revision(db, org_id, source_uuid, manifest)
        source = (await db.exec(select(StudySyllabusSource).where(
            StudySyllabusSource.org_id == org_id, StudySyllabusSource.source_uuid == source_uuid,
        ))).one_or_none()
        if source is None:
            source = StudySyllabusSource(
                org_id=org_id, source_uuid=source_uuid, title=manifest.title, created_by_user_id=actor_id,
            )
            db.add(source)
            await db.flush()
        now = datetime.now(UTC)
        original = next(item for item in manifest.files if item.path == ORIGINAL)
        version = StudySyllabusSourceVersion(
            org_id=org_id, source_id=source.id, version_uuid=version_uuid, version_number=manifest.package_revision,
            title=manifest.title, extracted_pages=pages,
            jurisdiction=manifest.jurisdiction, grade=(manifest.grade or "Unverified")[:32],
            subject=manifest.subject[:120], language=manifest.language,
            syllabus_edition=(manifest.syllabus_edition or "Unverified")[:64],
            effective_cohort=(manifest.effective_cohort or "Unverified")[:64],
            publisher=manifest.publisher or "Unverified", source_type=manifest.source_type,
            source_revision=manifest.source_revision[:120], rights_status="unverified",
            original_filename="original.pdf", storage_reference=prefix + ".pdf",
            content_sha256=manifest.source_sha256, size_bytes=original.size_bytes, page_count=manifest.pdf_page_count,
            package_fingerprint=package.fingerprint,
            package_metadata={
                "manifest": manifest.model_dump(mode="json"),
                "figures": [figure.model_dump(mode="json") for figure in package.figures],
                "unresolved_issues": sum(issue.status == "unresolved" for issue in package.issues),
            },
            ingestion_status="ready", review_status="pending_review", uploaded_by_user_id=actor_id,
            created_at=now, updated_at=now,
        )
        db.add(version)
        await db.flush()
        db.add_all([
            StudySyllabusChunk(
                org_id=org_id, source_version_id=version.id, page_number=page, chunk_index=index,
                chunk_text=text, text_sha256=digest, embedding_space=space, embedding=vectors_by_hash[digest],
            )
            for (page, index, text), digest in zip(chunks, digests, strict=True)
        ])
        source.updated_at = now
        await append_business_event(
            db, org_id=org_id, actor_user_id=actor_id, resource_kind="syllabus_source_version",
            resource_uuid=version_uuid, action="studytomy.syllabus.import_package", reason_code="SOURCE_PACKAGE_IMPORTED",
            after_state={"evidence_sha256": package.fingerprint, "status": "pending_review"},
        )
        receipt = _read_version(source, version)
        commit_task = asyncio.create_task(db.commit())
        try:
            await asyncio.shield(commit_task)
        except asyncio.CancelledError:
            await commit_task
            committed = True
            raise
        committed = True
        return receipt
    finally:
        if not committed:
            await db.rollback()
            await asyncio.to_thread(_discard_stage, staged)


def _discard_stage(staged: list[str]) -> None:
    for path in staged:
        delete_storage_file(path)


async def read_package_figure(
    db: AsyncSession, org: Organization, actor: PublicUser, version_uuid: str, figure_id: str, *,
    curriculum_uuid: str | None = None,
) -> bytes:
    if curriculum_uuid is None:
        await require_source_manager(db, org, actor, mode="view")
    else:
        await require_org_membership(actor.id, org.id, db)
    version = (await db.exec(select(StudySyllabusSourceVersion).where(
        StudySyllabusSourceVersion.org_id == org.id,
        StudySyllabusSourceVersion.version_uuid == version_uuid,
        StudySyllabusSourceVersion.package_fingerprint.is_not(None),
    ))).one_or_none()
    if version is None:
        raise HTTPException(404, "Package figure not found.")
    figure = next((item for item in version.package_metadata["figures"] if item["id"] == figure_id), None)
    if figure is None:
        raise HTTPException(404, "Package figure not found.")
    if curriculum_uuid is not None:
        await require_learner_figure_access(db, org, version, figure, curriculum_uuid)
    return await read_package_figure_asset(version, figure)


async def require_learner_figure_access(db, org, version, figure, curriculum_uuid: str) -> None:
    if (version.review_status != "approved" or version.rights_status != "verified_permitted"
            or version.ingestion_status != "ready" or figure not in _source_figures(version, figure["page"])):
        raise HTTPException(404, "Package figure not found.")
    permissions = await _current_package_permissions(db, org)
    revision = await _published_curriculum(db, org, curriculum_uuid)
    if "retrieval" not in permissions.get(_package_key(version), ()) or not package_matches_curriculum(version, revision):
        raise HTTPException(404, "Package figure not found.")


async def search_private_packages(
    db: AsyncSession, org: Organization, actor: PublicUser, command: PrivatePackageSearch,
) -> list[dict]:
    await require_source_manager(db, org, actor, mode="view")
    distance = None
    try:
        space, provenance = embedding_provenance()
        if provenance["provider"] != LOCAL_EMBEDDING_PROVIDER:
            raise AINotConfiguredError("Local model required")
        vector = await embed_query(command.query)
        distance = StudySyllabusChunk.embedding.cosine_distance(vector)
    except (AINotConfiguredError, OSError, ValueError, RuntimeError):
        # A compatible local model augments the private PostgreSQL text index.
        pass
    query = (
        select(StudySyllabusChunk, StudySyllabusSourceVersion)
        .join(StudySyllabusSourceVersion, StudySyllabusSourceVersion.id == StudySyllabusChunk.source_version_id)
        .where(
            StudySyllabusChunk.org_id == org.id,
            StudySyllabusSourceVersion.org_id == org.id, StudySyllabusSourceVersion.package_fingerprint.is_not(None),
            StudySyllabusSourceVersion.ingestion_status == "ready",
            StudySyllabusSourceVersion.review_status.in_(("pending_review", "approved")),
            func.lower(StudySyllabusSourceVersion.subject) == command.subject.casefold(),
        )
    )
    if command.grade is not None:
        grade = func.replace(func.replace(func.lower(StudySyllabusSourceVersion.grade), "grade", ""), " ", "")
        query = query.where(grade == _grade_key(command.grade))
    if command.source_version_uuid:
        query = query.where(StudySyllabusSourceVersion.version_uuid == command.source_version_uuid)
    matches = {}
    if distance is not None:
        semantic = (await db.execute(query.add_columns(distance).where(StudySyllabusChunk.embedding_space == space)
            .order_by(distance, StudySyllabusChunk.id).limit(32))).all()
        for rank, (chunk, version, cosine_distance) in enumerate(semantic, 1):
            matches[chunk.id] = (1 / (60 + rank), chunk, version, cosine_distance)
    terms = _topic_search_terms(command.query)
    if terms:
        config = literal_column("'simple'::regconfig")
        tsvector = func.to_tsvector(config, StudySyllabusChunk.chunk_text)
        tsquery = func.to_tsquery(config, " | ".join(terms))
        lexical = (await db.execute(query.where(tsvector.bool_op("@@")(tsquery))
            .order_by(func.ts_rank_cd(tsvector, tsquery).desc(), StudySyllabusChunk.id).limit(32))).all()
        query_terms, identifiers = _query_terms(command.query), _query_identifiers(command.query)
        for rank, (chunk, version) in enumerate(lexical, 1):
            relevance = _lexical_match_score(query_terms, identifiers, chunk.chunk_text)
            if relevance is not None:
                previous = matches.get(chunk.id, (0, chunk, version, None))
                matches[chunk.id] = (previous[0] + 1 / (60 + rank), chunk, version, previous[3])
    ordered = sorted(matches.values(), key=lambda row: (-row[0], row[1].id))
    rows = {}
    for _, chunk, version, cosine_distance in ordered:
        rows.setdefault((version.id, chunk.page_number), (chunk, version, cosine_distance))
        if len(rows) == command.limit:
            break
    return [
        {
            "title": version.title, "version_uuid": version.version_uuid, "fingerprint": version.package_fingerprint,
            "subject": version.subject, "grade": version.grade, "review_status": version.review_status,
            "pdf_page": chunk.page_number, "chunk": chunk.chunk_index, "text": chunk.chunk_text,
            "figure_ids": version.extracted_pages[chunk.page_number - 1]["figure_ids"],
            "printed_page": version.extracted_pages[chunk.page_number - 1]["printed_page"],
            "cosine_distance": cosine_distance,
        }
        for chunk, version, cosine_distance in rows.values()
    ]
