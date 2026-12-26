"""Bounded, portable syllabus packages with immutable source provenance."""

from collections import defaultdict
from collections.abc import Mapping
from dataclasses import dataclass
from hashlib import sha256
from html import escape
import json
from pathlib import PurePosixPath
import re
import stat
from typing import Annotated, BinaryIO, Literal
from zipfile import BadZipFile, ZIP_DEFLATED, ZIP_STORED, ZipFile

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

MAX_SOURCE_BYTES = 96 * 1024 * 1024
MAX_PACKAGE_BYTES = 512 * 1024 * 1024
MAX_PAGES = 1200
MAX_ASSET_BYTES = 16 * 1024 * 1024
MAX_RECORD_BYTES = 32 * 1024 * 1024
MAX_FILES = 10_000
ORIGINAL = "source/original.pdf"
PAGES = "records/page-map.jsonl"
BLOCKS = "records/blocks.jsonl"
FIGURES = "records/figures.jsonl"
MAPPINGS = "records/curriculum-mappings.jsonl"
ISSUES = "review/issues.jsonl"
COVERAGE = "review/coverage.json"
RECORD_FILES = {PAGES, BLOCKS, FIGURES, MAPPINGS, ISSUES, COVERAGE}
_DATA_PATH = re.compile(
    r"(?:chapters/ch-[0-9]{4}\.md|pages/pdf-[0-9]{4}\.jpg|assets/pdf-[0-9]{4}-fig-[0-9]{2}\.jpg)"
)
Digest = Annotated[str, StringConstraints(pattern=r"^[a-f0-9]{64}$")]
Identifier = Annotated[str, StringConstraints(pattern=r"^[a-z0-9][a-z0-9_-]{0,79}$")]
SyllabusPackageUse = Literal["private_storage", "retrieval", "derivatives", "external_model", "publication"]
Label = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)]
PageNumber = Annotated[int, Field(strict=True, ge=1, le=MAX_PAGES)]


class Contract(BaseModel):
    model_config = ConfigDict(extra="forbid")


class PackageFile(Contract):
    path: Annotated[str, StringConstraints(max_length=120)]
    sha256: Digest
    size_bytes: Annotated[int, Field(strict=True, ge=0, le=MAX_SOURCE_BYTES)]


class Chapter(Contract):
    id: Identifier
    title: Label
    first_page: PageNumber
    last_page: PageNumber
    path: Annotated[str, StringConstraints(pattern=r"^chapters/ch-[0-9]{4}\.md$")]


class SyllabusPackageManifest(Contract):
    schema_version: Literal[1]
    package_id: Identifier
    package_revision: Annotated[int, Field(strict=True, ge=1)]
    title: Label
    jurisdiction: Label
    grade: Label | None = None
    subject: Label
    language: Annotated[str, StringConstraints(pattern=r"^[A-Za-z0-9-]{1,32}$")]
    exam_board: Label | None = None
    syllabus_edition: Label | None = None
    effective_cohort: Label | None = None
    publisher: Label | None = None
    source_type: Literal["syllabus", "textbook", "resource_book", "supplementary", "teacher_guide"]
    source_revision: Label
    isbn: Label | None = None
    source_sha256: Digest
    pdf_page_count: PageNumber
    original_path: Literal["source/original.pdf"]
    rights_status: Literal["unverified", "verified_permitted", "restricted"] = "unverified"
    rights_reference: Annotated[str, StringConstraints(max_length=500)] = ""
    allowed_uses: list[SyllabusPackageUse] = Field(
        default_factory=list, max_length=5
    )
    chapters: Annotated[list[Chapter], Field(min_length=1, max_length=MAX_PAGES)]
    files: Annotated[list[PackageFile], Field(min_length=7, max_length=MAX_FILES)]
    extraction_provenance: dict[str, Annotated[str, StringConstraints(max_length=200)]]
    review_state: Literal["draft", "ready_for_review"] = "draft"


class Block(Contract):
    id: Identifier
    chapter_id: Identifier
    page: PageNumber
    order: Annotated[int, Field(strict=True, ge=0, le=50_000)]
    kind: Literal["source_text", "objective", "definition", "explanation", "formula", "worked_example",
                  "exercise", "activity", "table", "figure_description", "summary", "answer_key", "marking_guidance"] = "source_text"
    text: Annotated[str, StringConstraints(min_length=1, max_length=60_000)]
    figure_ids: Annotated[list[Identifier], Field(max_length=80)]
    provenance: Literal["native_pdf", "local_ocr", "cloud_ocr", "educator_transcription"]
    section: Label | None = None
    continues_block: Identifier | None = None
    validation_state: Literal["unreviewed", "checked"] = "unreviewed"


class Figure(Contract):
    id: Identifier
    page: PageNumber
    path: Annotated[str, StringConstraints(pattern=r"^(?:pages|assets)/pdf-[0-9]{4}(?:-fig-[0-9]{2})?\.jpg$")]
    kind: Literal["page_evidence", "figure"]
    bounds: tuple[float, float, float, float]
    coordinate_space: Literal["pdf_points_top_left"]
    rotation: Literal[0, 90, 180, 270]
    alt_text: Annotated[str, StringConstraints(min_length=1, max_length=800)]
    block_ids: Annotated[list[Identifier], Field(max_length=1000)]
    visible_labels: Annotated[list[Label], Field(max_length=100)] = Field(default_factory=list)
    relationships: Annotated[list[Label], Field(max_length=100)] = Field(default_factory=list)
    measurements: Annotated[list[Label], Field(max_length=100)] = Field(default_factory=list)
    ambiguities: Annotated[list[Label], Field(max_length=100)] = Field(default_factory=list)


class PageMap(Contract):
    page: PageNumber
    label: Label | None
    chapter_id: Identifier
    status: Literal["native_text", "ocr_text", "reviewed_text", "review_required", "excluded", "restricted"]
    block_ids: Annotated[list[Identifier], Field(max_length=1000)]
    figure_ids: Annotated[list[Identifier], Field(min_length=1, max_length=80)]
    reason: Annotated[str, StringConstraints(max_length=500)] = ""


class MappingCandidate(Contract):
    id: Identifier
    first_page: PageNumber
    last_page: PageNumber
    block_id: Identifier | None = None
    concept_identifier: Label
    objective: Label
    evidence_quote: Annotated[str, StringConstraints(min_length=1, max_length=500)]
    status: Literal["candidate", "checked", "rejected"] = "candidate"


class ReviewIssue(Contract):
    page: PageNumber
    code: Identifier
    status: Literal["unresolved", "resolved", "excluded"]
    detail: Annotated[str, StringConstraints(max_length=500)] = ""


class Coverage(Contract):
    physical_pages: PageNumber
    pages_for_review: Annotated[int, Field(strict=True, ge=0, le=MAX_PAGES)]
    images: Annotated[int, Field(strict=True, ge=1, le=MAX_FILES)]


class PackageReviewBlockers(BaseModel):
    draft: bool
    missing_fields: list[str]
    pages_for_review: int
    unresolved_issues: int

    @property
    def ready(self) -> bool:
        return not (self.draft or self.missing_fields or self.pages_for_review or self.unresolved_issues)


def package_review_blockers(
    manifest: Mapping[str, object], *, pages_for_review: int, unresolved_issues: int,
) -> PackageReviewBlockers:
    fields = ("grade", "exam_board", "syllabus_edition", "effective_cohort", "publisher")
    return PackageReviewBlockers(
        draft=manifest.get("review_state") != "ready_for_review",
        missing_fields=[field for field in fields if not manifest.get(field)],
        pages_for_review=pages_for_review,
        unresolved_issues=unresolved_issues,
    )


@dataclass(frozen=True)
class ValidatedSyllabusPackage:
    manifest: SyllabusPackageManifest
    fingerprint: str
    pages: tuple[PageMap, ...]
    blocks: tuple[Block, ...]
    figures: tuple[Figure, ...]
    mappings: tuple[MappingCandidate, ...]
    issues: tuple[ReviewIssue, ...]

    def extracted_pages(self) -> list[dict]:
        text_by_page: dict[int, list[str]] = defaultdict(list)
        for block in self.blocks:
            text_by_page[block.page].append(block.text)
        return [
            {"page": row.page, "text": "\n\n".join(text_by_page[row.page]), "printed_page": row.label,
             "status": row.status, "figure_ids": row.figure_ids}
            for row in self.pages
        ]


def manifest_json(manifest: SyllabusPackageManifest) -> bytes:
    return (json.dumps(manifest.model_dump(mode="json"), ensure_ascii=False, sort_keys=True,
                       separators=(",", ":")) + "\n").encode()


def chapter_markdown(chapter: Chapter, pages: list[PageMap], blocks: dict[str, Block]) -> str:
    lines = [f"# {escape(chapter.title)}", ""]
    for page in pages:
        if page.chapter_id != chapter.id:
            continue
        label = f" · printed page {escape(page.label)}" if page.label else ""
        lines.extend([f"## PDF page {page.page}{label}", ""])
        for block_id in page.block_ids:
            block = blocks[block_id]
            lines.extend([f"### {block.id}", "", escape(block.text).replace("[", "\\[").replace("]", "\\]"), ""])
        for figure_id in page.figure_ids:
            lines.append(f"Source image: `{figure_id}`")
        if page.reason:
            lines.append(escape(page.reason))
        lines.append("")
    return "\n".join(lines)


def _allowed(path: str) -> bool:
    return path == ORIGINAL or path in RECORD_FILES or bool(_DATA_PATH.fullmatch(path))


def _checksums(files: list[PackageFile]) -> bytes:
    return "".join(f"{item.sha256}  {item.path}\n" for item in sorted(files, key=lambda file: file.path)).encode()


def _read_rows(archive: ZipFile, name: str, contract: type[BaseModel]) -> list:
    return [contract.model_validate_json(line) for line in archive.read(name).splitlines() if line]


def validate_syllabus_package(handle: BinaryIO, *, validate_assets: bool = True) -> ValidatedSyllabusPackage:
    """Read verified members without expanding a package onto the filesystem."""
    handle.seek(0, 2)
    if not 0 < handle.tell() <= MAX_PACKAGE_BYTES:
        raise ValueError("Package exceeds the compressed size limit.")
    handle.seek(0)
    try:
        with ZipFile(handle) as archive:
            return _validate_archive(archive, validate_assets=validate_assets)
    except (BadZipFile, EOFError, RuntimeError, NotImplementedError) as error:
        raise ValueError("Invalid or unsupported syllabus ZIP.") from error


def _validate_archive(archive: ZipFile, *, validate_assets: bool) -> ValidatedSyllabusPackage:
    entries = archive.infolist()
    names = {item.filename for item in entries}
    if len(entries) != len(names) or len(entries) > MAX_FILES + 2:
        raise ValueError("Package file names must be unique and bounded.")
    if sum(item.file_size for item in entries) > MAX_PACKAGE_BYTES:
        raise ValueError("Package exceeds the expanded size limit.")
    for entry in entries:
        name = entry.filename
        limit = MAX_SOURCE_BYTES if name == ORIGINAL else MAX_ASSET_BYTES if name.endswith(".jpg") else MAX_RECORD_BYTES
        if ((not _allowed(name) and name not in {"manifest.json", "checksums.sha256"})
                or entry.orig_filename != name or PurePosixPath(name).is_absolute()
                or stat.S_ISLNK(entry.external_attr >> 16) or entry.flag_bits & 1
                or entry.compress_type not in {ZIP_DEFLATED, ZIP_STORED} or entry.file_size > limit):
            raise ValueError("Package contains an unsafe member or unsupported file type.")
    if not ({ORIGINAL, "manifest.json", "checksums.sha256"} | RECORD_FILES) <= names:
        raise ValueError("Package is missing its required records.")
    manifest = SyllabusPackageManifest.model_validate_json(archive.read("manifest.json"))
    files = {item.path: item for item in manifest.files}
    if len(files) != len(manifest.files) or names != set(files) | {"manifest.json", "checksums.sha256"}:
        raise ValueError("Package inventory and manifest differ.")
    if archive.read("checksums.sha256") != _checksums(manifest.files):
        raise ValueError("Package checksum list differs from its manifest.")
    for item in files.values():
        if archive.getinfo(item.path).file_size != item.size_bytes:
            raise ValueError("A package member's size differs from its manifest.")
        with archive.open(item.path) as stream:
            digest = sha256()
            while chunk := stream.read(1024 * 1024):
                digest.update(chunk)
        if digest.hexdigest() != item.sha256:
            raise ValueError("A package member failed its checksum.")
        if validate_assets and item.path.endswith(".jpg"):
            from PIL import Image

            try:
                with archive.open(item.path) as image_stream, Image.open(image_stream, formats=["JPEG"]) as image:
                    if image.width * image.height > 18_000_000:
                        raise ValueError("Package image pixel count is unsupported.")
                    image.load()
            except (Image.DecompressionBombError, OSError) as error:
                raise ValueError("Package contains an invalid JPEG image.") from error
    with archive.open(ORIGINAL) as original:
        if files[ORIGINAL].sha256 != manifest.source_sha256 or original.read(5) != b"%PDF-":
            raise ValueError("The original PDF does not match the source identity.")
        if validate_assets:
            from pypdf import PdfReader
            from pypdf.errors import PdfReadError

            original.seek(0)
            try:
                pdf = PdfReader(original)
                if pdf.is_encrypted or len(pdf.pages) != manifest.pdf_page_count:
                    raise ValueError("The package does not account for the original PDF's physical pages.")
            except (PdfReadError, RecursionError) as error:
                raise ValueError("The original PDF cannot be validated.") from error

    pages = tuple(_read_rows(archive, PAGES, PageMap))
    blocks = tuple(_read_rows(archive, BLOCKS, Block))
    figures = tuple(_read_rows(archive, FIGURES, Figure))
    mappings = tuple(_read_rows(archive, MAPPINGS, MappingCandidate))
    issues = tuple(_read_rows(archive, ISSUES, ReviewIssue))
    coverage = Coverage.model_validate_json(archive.read(COVERAGE))
    if (coverage.physical_pages, coverage.pages_for_review, coverage.images) != (
            len(pages), sum(row.status == "review_required" for row in pages), len(figures)):
        raise ValueError("The coverage summary does not match the page and image records.")
    _validate_references(manifest, pages, blocks, figures, archive, names)
    _validate_review(pages, blocks, mappings, issues)
    return ValidatedSyllabusPackage(
        manifest, sha256(manifest_json(manifest)).hexdigest(), pages, blocks, figures, mappings, issues,
    )


def _validate_references(
    manifest: SyllabusPackageManifest, pages: tuple[PageMap, ...], blocks: tuple[Block, ...],
    figures: tuple[Figure, ...], archive: ZipFile, names: set[str],
) -> None:
    if [row.page for row in pages] != list(range(1, manifest.pdf_page_count + 1)):
        raise ValueError("Every physical page requires exactly one ordered disposition.")
    by_block = {row.id: row for row in blocks}
    by_figure = {row.id: row for row in figures}
    chapter_of: dict[int, str] = {}
    for chapter in manifest.chapters:
        if chapter.path not in names or chapter.first_page > chapter.last_page:
            raise ValueError("Invalid chapter source range or missing Markdown.")
        for page_number in range(chapter.first_page, chapter.last_page + 1):
            if page_number in chapter_of:
                raise ValueError("Chapter source ranges overlap.")
            chapter_of[page_number] = chapter.id
    if len(chapter_of) != manifest.pdf_page_count or not (
        len(by_block) == len(blocks) and len(by_figure) == len(figures)
        and len({chapter.id for chapter in manifest.chapters}) == len(manifest.chapters)
        and len({chapter.path for chapter in manifest.chapters}) == len(manifest.chapters)
        and len({figure.path for figure in figures}) == len(figures)
    ):
        raise ValueError("Package source ranges or record identifiers are ambiguous.")
    seen_blocks, seen_figures = set(), set()
    for row in pages:
        if row.chapter_id != chapter_of.get(row.page) or (
            row.status in {"native_text", "ocr_text", "reviewed_text"} and not row.block_ids
        ) or (
            row.status in {"review_required", "excluded", "restricted"} and not row.reason.strip()
        ):
            raise ValueError("A page is missing its chapter, text or disposition.")
        for ident in row.block_ids:
            block = by_block.get(ident)
            if block is None or ident in seen_blocks or block.page != row.page or block.chapter_id != row.chapter_id:
                raise ValueError("A page references a missing or mismatched block.")
            if not set(block.figure_ids) <= set(row.figure_ids):
                raise ValueError("A block references an image on an unrelated page.")
            if block.provenance == "cloud_ocr":
                # These references document a prior extraction. They grant no transfer or release rights.
                if not all(manifest.extraction_provenance.get(key, "").strip()
                           for key in ("cloud_ocr_model", "cloud_ocr_permission_reference")):
                    raise ValueError("Cloud OCR requires the extraction model and permission reference.")
                if row.status != "ocr_text" or not any(
                    fid in by_figure and by_figure[fid].kind == "page_evidence" for fid in block.figure_ids
                ):
                    raise ValueError("Cloud OCR must cite the original rendering of its OCR page.")
            if block.kind in {"answer_key", "marking_guidance"} and row.status != "restricted":
                raise ValueError("An assessment key or marking guide requires a restricted page disposition.")
            if block.continues_block:
                prior = by_block.get(block.continues_block)
                if not prior or prior.id not in seen_blocks or prior.page < block.page - 1:
                    raise ValueError("A continuation must identify an earlier adjacent source block.")
            seen_blocks.add(ident)
        original_renders = 0
        for ident in row.figure_ids:
            figure = by_figure.get(ident)
            if (figure is None or ident in seen_figures or figure.page != row.page
                    or figure.path not in names or not set(figure.block_ids) <= set(row.block_ids)
                    or not 0 <= figure.bounds[0] < figure.bounds[2] <= 10_000
                    or not 0 <= figure.bounds[1] < figure.bounds[3] <= 10_000):
                raise ValueError("A page references a missing or mismatched source image.")
            if figure.kind == "page_evidence":
                if figure.path != f"pages/pdf-{row.page:04}.jpg":
                    raise ValueError("A source rendering must match its physical PDF page.")
                original_renders += 1
            elif not figure.path.startswith(f"assets/pdf-{row.page:04}-fig-"):
                raise ValueError("A source crop must match its physical PDF page.")
            seen_figures.add(ident)
        if original_renders != 1:
            raise ValueError("Every physical page requires one original rendering.")
    if seen_blocks != set(by_block) or seen_figures != set(by_figure):
        raise ValueError("Package includes unreferenced text or figure records.")
    for chapter in manifest.chapters:
        expected = chapter_markdown(chapter, list(pages), by_block).encode()
        if archive.read(chapter.path) != expected:
            raise ValueError("Chapter Markdown differs from the canonical block records.")
    used_data = {chapter.path for chapter in manifest.chapters} | {figure.path for figure in figures}
    if any(_DATA_PATH.fullmatch(path) and path not in used_data for path in names):
        raise ValueError("Package includes unreferenced Markdown or image files.")


def _validate_review(
    pages: tuple[PageMap, ...], blocks: tuple[Block, ...],
    mappings: tuple[MappingCandidate, ...], issues: tuple[ReviewIssue, ...],
) -> None:
    if len({(issue.page, issue.code) for issue in issues}) != len(issues):
        raise ValueError("Review issues must have unique source locations and codes.")
    if any(issue.page > len(pages) or (issue.status != "unresolved" and not issue.detail.strip()) for issue in issues):
        raise ValueError("Review issues must identify a source page and record any disposition.")
    ocr_reviews = {issue.page: issue for issue in issues if issue.code == "cloud_ocr_review"}
    for block in blocks:
        if block.provenance == "cloud_ocr":
            review = ocr_reviews.get(block.page)
            if review is None or review.status == "excluded" or (
                review.status == "resolved" and block.validation_state != "checked"
            ):
                raise ValueError("Cloud OCR requires a page review that stays open until every OCR block is checked.")
    if len({mapping.id for mapping in mappings}) != len(mappings):
        raise ValueError("Curriculum mapping candidates must have unique identifiers.")
    by_block = {row.id: row for row in blocks}
    for mapping in mappings:
        if not 1 <= mapping.first_page <= mapping.last_page <= len(pages):
            raise ValueError("A curriculum candidate has an invalid page range.")
        evidence = [by_block[identifier].text for page in pages[mapping.first_page - 1:mapping.last_page]
                    for identifier in page.block_ids if mapping.block_id in {None, identifier}]
        if " ".join(mapping.evidence_quote.split()) not in " ".join("\n".join(evidence).split()):
            raise ValueError("A curriculum candidate's evidence must match its cited source text.")
