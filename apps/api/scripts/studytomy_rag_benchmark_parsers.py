"""Isolated, page-aware adapters used only by the offline RAG benchmark.

Optional parser packages are imported lazily.  The production package-prep
command and application parser configuration are not modified.
"""

from __future__ import annotations

from dataclasses import dataclass
from hashlib import sha256
import io
import math
import os
from pathlib import Path
import resource
import time
from typing import Any, Literal, Protocol

from pydantic import BaseModel, ConfigDict, Field, StrictInt, field_validator, model_validator

from scripts.studytomy_rag_benchmark_state import canonical_json_bytes, digest_file


PARSER_SCHEMA_REVISION = 2
# One identity for cache keys, the owner-supplied audit and worker execution.
PARSER_PINS = {
    "text_only": ("pypdf", "7.3.1"),
    "markitdown": ("markitdown", "0.1.10"),
    "liteparse": ("liteparse", "2.22.0"),
    "docling": ("docling", "2.156.0"),
}
MAX_PARSER_RESULT_BYTES = 64 * 1024 * 1024
MAX_PAGE_TEXT_CHARS = 60_000


class ParseBlock(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)

    order: int = Field(strict=True, ge=0, le=100_000)
    kind: str = Field(min_length=1, max_length=48)
    text: str | None = Field(default=None, max_length=MAX_PAGE_TEXT_CHARS)
    heading_level: int | None = Field(default=None, strict=True, ge=1, le=6)
    table_cells: list[list[str]] | None = None
    formula_tokens: list[str] | None = None
    figure_id: str | None = Field(default=None, max_length=120)


class PageParseResult(BaseModel):
    """Normalized output; absent capabilities stay null instead of being guessed."""

    model_config = ConfigDict(extra="forbid", frozen=True)

    parser_name: str = Field(min_length=1, max_length=80)
    parser_version: str = Field(min_length=1, max_length=120)
    parser_signature: str = Field(pattern=r"^[a-f0-9]{64}$")
    physical_page: int = Field(strict=True, ge=1, le=1200)
    text_markdown: str | None = Field(default=None, max_length=MAX_PAGE_TEXT_CHARS)
    blocks: list[ParseBlock] | None = None
    headings: list[str] | None = None
    tables: list[list[list[str]]] | None = None
    formulas: list[str] | None = None
    figures: list[dict[str, Any]] | None = None
    reading_order: list[StrictInt] | None = None
    warnings: list[str] = Field(default_factory=list, max_length=100)
    status: Literal["success", "partial", "failed"]
    elapsed_ms: float | None = Field(default=None, ge=0, allow_inf_nan=False)
    peak_rss_mb: float | None = Field(default=None, ge=0, allow_inf_nan=False)
    cpu_seconds: float | None = Field(default=None, ge=0, allow_inf_nan=False)
    output_bytes: int | None = Field(default=None, strict=True, ge=0)

    @field_validator("warnings")
    @classmethod
    def bounded_warnings(cls, value: list[str]) -> list[str]:
        if any(len(item) > 500 for item in value):
            raise ValueError("Parser warnings are limited to 500 characters each.")
        return value

    @model_validator(mode="after")
    def validate_result(self):
        if self.status == "success" and self.text_markdown is None and self.blocks is None:
            raise ValueError("Successful pages need text/Markdown or structured blocks.")
        if self.blocks is not None and [block.order for block in self.blocks] != sorted(
            block.order for block in self.blocks
        ):
            raise ValueError("Block order must be monotonic.")
        if self.reading_order is not None and len(set(self.reading_order)) != len(self.reading_order):
            raise ValueError("Reading-order indices must be unique.")
        if self.reading_order is not None and any(not 0 <= index <= 100_000 for index in self.reading_order):
            raise ValueError("Reading-order indices must be bounded nonnegative integers.")
        return self


class ParseRun(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)

    schema_version: Literal[1]
    source_id: str = Field(min_length=1, max_length=120)
    source_sha256: str = Field(pattern=r"^[a-f0-9]{64}$")
    parser_name: str = Field(min_length=1, max_length=80)
    parser_version: str = Field(min_length=1, max_length=120)
    parser_signature: str = Field(pattern=r"^[a-f0-9]{64}$")
    pages_requested: list[StrictInt]
    pages_processed: list[StrictInt]
    page_results: list[PageParseResult]
    elapsed_ms: float | None = Field(default=None, ge=0, allow_inf_nan=False)
    peak_rss_mb: float | None = Field(default=None, ge=0, allow_inf_nan=False)
    cpu_seconds: float | None = Field(default=None, ge=0, allow_inf_nan=False)
    output_bytes: int | None = Field(default=None, strict=True, ge=0)
    status: Literal["success", "partial", "failed"]
    config_sha256: str = Field(pattern=r"^[a-f0-9]{64}$")
    cache_hit: bool = False
    network_isolated: bool = False

    @model_validator(mode="after")
    def validate_run_identity(self):
        if len(self.pages_requested) != len(set(self.pages_requested)):
            raise ValueError("Requested physical pages must be unique.")
        if len(self.pages_processed) != len(set(self.pages_processed)):
            raise ValueError("Processed physical pages must be unique.")
        result_pages = [row.physical_page for row in self.page_results]
        if len(result_pages) != len(set(result_pages)) or sorted(result_pages) != sorted(self.pages_requested):
            raise ValueError("Page results must map exactly to requested physical pages.")
        if not set(self.pages_requested).issubset(self.pages_processed):
            raise ValueError("Selected pages must be included in the parser's actual processed scope.")
        if any((row.parser_name, row.parser_version, row.parser_signature) !=
               (self.parser_name, self.parser_version, self.parser_signature) for row in self.page_results):
            raise ValueError("Page parser identity must match its enclosing parse run.")
        page_failures = any(row.status in {"partial", "failed"} for row in self.page_results)
        if page_failures and self.status == "success":
            raise ValueError("A parse run with partial or failed pages cannot be marked successful.")
        if any(row.status == "failed" for row in self.page_results) and self.status not in {"partial", "failed"}:
            raise ValueError("A failed page requires an aggregate partial or failed run status.")
        return self


def validate_page_results(
    rows: list[PageParseResult], expected_pages: list[int], page_count: int,
) -> list[PageParseResult]:
    expected = sorted(set(expected_pages))
    if not expected or any(page < 1 or page > page_count for page in expected):
        raise ValueError("BENCHMARK_PARSER_FAILED: invalid physical-page selection.")
    pages = [row.physical_page for row in rows]
    if len(pages) != len(set(pages)) or sorted(pages) != expected:
        raise ValueError("BENCHMARK_PARSER_FAILED: parser output does not map one-to-one to selected physical pages.")
    for row in rows:
        if any(value is not None and not math.isfinite(value) for value in (
            row.elapsed_ms, row.peak_rss_mb, row.cpu_seconds,
        )):
            raise ValueError("BENCHMARK_PARSER_FAILED: parser reported a non-finite measurement.")
        if row.output_bytes is not None and row.output_bytes > MAX_PARSER_RESULT_BYTES:
            raise ValueError("BENCHMARK_PARSER_FAILED: page output exceeds the result bound.")
    return sorted(rows, key=lambda row: row.physical_page)


def _signature(name: str, version: str, config: dict[str, Any]) -> str:
    return sha256(canonical_json_bytes({"adapter_schema_revision": PARSER_SCHEMA_REVISION,
                                        "config": config, "name": name, "version": version})).hexdigest()


def execution_config(config: dict[str, Any], *, dependency_audit_sha256: str,
                     model_root_sha256: str | None) -> dict[str, Any]:
    """Bind parser cache identity to the reviewed worker and local models."""
    if len(dependency_audit_sha256) != 64 or any(
        char not in "0123456789abcdef" for char in dependency_audit_sha256
    ):
        raise ValueError("BENCHMARK_MANIFEST_MISMATCH: worker audit digest is invalid.")
    if model_root_sha256 is not None and (len(model_root_sha256) != 64 or any(
        char not in "0123456789abcdef" for char in model_root_sha256
    )):
        raise ValueError("BENCHMARK_MANIFEST_MISMATCH: model artifact digest is invalid.")
    return config | {"worker_dependency_audit_sha256": dependency_audit_sha256,
                     "model_artifact_tree_sha256": model_root_sha256}


def adapter_config(name: str, pages: list[int], *, package_fingerprint: str | None = None) -> dict[str, Any]:
    selected = sorted(set(pages))
    common = {"adapter_schema_revision": PARSER_SCHEMA_REVISION, "selected_physical_pages": selected}
    if name == "text_only":
        return common | {"extract_text": "default", "strict": True}
    if name == "markitdown":
        return common | {"api": "convert_stream", "page_slice": "one original page via pypdf", "ocr": False}
    if name == "liteparse":
        return common | {"constructor": {
            "ocr_enabled": False, "target_pages": ",".join(map(str, selected)),
            "extract_images": False, "output_format": "markdown", "image_mode": "off",
            "num_workers": 1, "keep_headers_footers": True, "quiet": True,
        }, "structured_blocks": "use page.blocks when returned by pinned parser"}
    if name == "docling":
        return common | {"api": "DocumentConverter.convert", "scope": "whole_document",
                         "score_pages": selected, "ocr": "engine_default_local_only",
                         "network": "sandbox_required"}
    if name == "native_selective_ocr_baseline":
        if not package_fingerprint:
            raise ValueError("BENCHMARK_INPUT_MISSING: native baseline package identity is required.")
        return common | {"package_fingerprint": package_fingerprint, "prepared_baseline": True}
    raise ValueError("BENCHMARK_INPUT_MISSING: unknown parser adapter.")


def _resource_snapshot() -> tuple[float, float]:
    usage = resource.getrusage(resource.RUSAGE_SELF)
    # Linux reports ru_maxrss in KiB; this toolkit is supported only on Linux.
    return usage.ru_maxrss / 1024.0, usage.ru_utime + usage.ru_stime


def _result(
    name: str, version: str, config: dict[str, Any], page: int, *, text: str | None,
    blocks: list[ParseBlock] | None = None, headings: list[str] | None = None,
    tables: list[list[list[str]]] | None = None, formulas: list[str] | None = None,
    figures: list[dict[str, Any]] | None = None, reading_order: list[int] | None = None,
    warnings: list[str] | None = None, status: Literal["success", "partial", "failed"] = "success",
) -> PageParseResult:
    if text is not None and len(text) > MAX_PAGE_TEXT_CHARS:
        return PageParseResult(
            parser_name=name, parser_version=version, parser_signature=_signature(name, version, config),
            physical_page=page, text_markdown=text[:MAX_PAGE_TEXT_CHARS], status="partial",
            warnings=(warnings or []) + ["output_exceeded_page_text_limit"], output_bytes=None,
        )
    return PageParseResult(
        parser_name=name, parser_version=version, parser_signature=_signature(name, version, config),
        physical_page=page, text_markdown=text, blocks=blocks, headings=headings, tables=tables,
        formulas=formulas, figures=figures, reading_order=reading_order, warnings=warnings or [], status=status,
        output_bytes=len((text or "").encode("utf-8")),
    )


class ParserAdapter(Protocol):
    name: str
    version: str

    def parse(self, pdf_path: Path, pages: list[int], *, page_count: int) -> tuple[list[PageParseResult], list[int]]: ...


@dataclass(frozen=True)
class TextOnlyAdapter:
    """Pinned pypdf extraction control; it does not infer layout or OCR."""

    name: str = "text_only"

    @property
    def version(self) -> str:
        from importlib.metadata import version

        return version("pypdf")

    def parse(self, pdf_path: Path, pages: list[int], *, page_count: int):
        from pypdf import PdfReader

        reader = PdfReader(pdf_path, strict=True)
        if reader.is_encrypted or len(reader.pages) != page_count:
            raise ValueError("BENCHMARK_PARSER_FAILED: PDF page inventory changed or is protected.")
        config = adapter_config(self.name, pages)
        results = []
        for page_no in pages:
            text = reader.pages[page_no - 1].extract_text() or ""
            results.append(_result(self.name, self.version, config, page_no, text=text,
                                   headings=None, tables=None, formulas=None, figures=None,
                                   reading_order=None, status="success" if text.strip() else "partial",
                                   warnings=[] if text.strip() else ["page_has_no_text_layer"]))
        return results, pages


@dataclass(frozen=True)
class MarkItDownAdapter:
    """Process one extracted physical page at a time to preserve page identity."""

    name: str = "markitdown"

    @property
    def version(self) -> str:
        from importlib.metadata import version

        return version("markitdown")

    def parse(self, pdf_path: Path, pages: list[int], *, page_count: int):
        from markitdown import MarkItDown
        from pypdf import PdfReader, PdfWriter

        reader = PdfReader(pdf_path, strict=True)
        if reader.is_encrypted or len(reader.pages) != page_count:
            raise ValueError("BENCHMARK_PARSER_FAILED: PDF page inventory changed or is protected.")
        converter = MarkItDown()
        config = adapter_config(self.name, pages)
        results = []
        for page_no in pages:
            writer = PdfWriter()
            writer.add_page(reader.pages[page_no - 1])
            output = io.BytesIO()
            writer.write(output)
            output.seek(0)
            converted = converter.convert_stream(output, file_extension=".pdf")
            text = getattr(converted, "text_content", None)
            if not isinstance(text, str):
                raise ValueError("BENCHMARK_PARSER_FAILED: MarkItDown did not return text content.")
            results.append(_result(self.name, self.version, config, page_no, text=text,
                                   headings=None, tables=None, formulas=None, figures=None,
                                   warnings=["layout_capabilities_not_exposed_by_adapter"]))
        return results, pages


@dataclass(frozen=True)
class LiteParseAdapter:
    """LiteParse local PDFium parser with network OCR explicitly disabled."""

    name: str = "liteparse"

    @property
    def version(self) -> str:
        from importlib.metadata import version

        return version("liteparse")

    def parse(self, pdf_path: Path, pages: list[int], *, page_count: int):
        from liteparse import LiteParse

        config = adapter_config(self.name, pages)
        parser = LiteParse(**config["constructor"])
        parsed = parser.parse(pdf_path)
        if parsed.total_pages != page_count:
            raise ValueError("BENCHMARK_PARSER_FAILED: LiteParse source page count differs from the manifest.")
        results = []
        pages_processed = sorted(page.page_num for page in parsed.pages)
        for page in parsed.pages:
            blocks = None
            headings = None
            tables = None
            if page.blocks is not None:
                normalized = []
                heading_rows = []
                table_rows = []
                for order, block in enumerate(page.blocks):
                    kind = str(block.kind)
                    cell_rows = None
                    if kind == "table":
                        cell_rows = []
                        if block.header is not None:
                            cell_rows.append([cell.text for cell in block.header])
                        cell_rows.extend([[cell.text for cell in row] for row in (block.rows or [])])
                        table_rows.append(cell_rows)
                    block_text = block.text
                    if kind == "heading" and block_text:
                        heading_rows.append(block_text)
                    normalized.append(ParseBlock(order=order, kind=kind, text=block_text,
                                                 heading_level=block.level if kind == "heading" else None,
                                                 table_cells=cell_rows))
                blocks, headings, tables = normalized, heading_rows, table_rows
            page_text = page.markdown or page.text
            results.append(_result(self.name, self.version, config, page.page_num, text=page_text,
                                   blocks=blocks, headings=headings, tables=tables, formulas=None,
                                   figures=None, reading_order=list(range(len(blocks))) if blocks is not None else None,
                                   status="success" if page_text.strip() else "partial",
                                   warnings=[] if page_text.strip() else ["page_has_no_text_layer"]))
        return results, pages_processed


@dataclass(frozen=True)
class DoclingAdapter:
    """Docling local full-document conversion; only selected physical pages are retained."""

    name: str = "docling"

    @property
    def version(self) -> str:
        from importlib.metadata import version

        return version("docling")

    def parse(self, pdf_path: Path, pages: list[int], *, page_count: int):
        # Offline flags force pre-provisioned local models; the outer bubblewrap
        # sandbox is still required to guarantee network isolation.
        os.environ["HF_HUB_OFFLINE"] = "1"
        os.environ["TRANSFORMERS_OFFLINE"] = "1"
        from docling.document_converter import DocumentConverter

        config = adapter_config(self.name, pages)
        converted = DocumentConverter().convert(str(pdf_path))
        document = converted.document
        by_page: dict[int, list[tuple[str, str, int | None, list[list[str]] | None]]] = {}
        for item, _level in document.iterate_items():
            for provenance in getattr(item, "prov", ()) or ():
                page_no = getattr(provenance, "page_no", None)
                if isinstance(page_no, int):
                    if not 1 <= page_no <= page_count:
                        raise ValueError("BENCHMARK_PARSER_FAILED: Docling provenance points outside the source page range.")
                    label_obj = getattr(item, "label", "")
                    label = str(getattr(label_obj, "value", label_obj)).casefold()
                    text = getattr(item, "text", None)
                    if not isinstance(text, str):
                        text = ""
                    table_cells = None
                    if "table" in label and callable(getattr(item, "export_to_markdown", None)):
                        try:
                            text = item.export_to_markdown(doc=document)
                        except (TypeError, ValueError):
                            pass
                    by_page.setdefault(page_no, []).append((label, text, getattr(item, "level", None), table_cells))
        # A PDF page with no text/layout item still counts as processed only if
        # Docling's document page inventory confirms it exists.
        document_pages = getattr(document, "pages", {})
        page_count_found = len(document_pages) if hasattr(document_pages, "__len__") else page_count
        if page_count_found != page_count:
            raise ValueError("BENCHMARK_PARSER_FAILED: Docling source page count differs from the manifest.")
        results = []
        for page_no in pages:
            items = by_page.get(page_no, [])
            blocks = [ParseBlock(order=index, kind=label[:48] or "unknown", text=text or None,
                                 heading_level=level if isinstance(level, int) and 1 <= level <= 6 else None)
                      for index, (label, text, level, _cells) in enumerate(items)]
            headings = [row.text for row in blocks if row.kind in {"section_header", "title"} and row.text]
            page_text = "\n\n".join(row.text for row in blocks if row.text)
            results.append(_result(self.name, self.version, config, page_no, text=page_text,
                                   blocks=blocks or None, headings=headings,
                                   tables=None, formulas=None, figures=None,
                                   reading_order=list(range(len(blocks))) if blocks else None,
                                   status="success" if page_text.strip() else "partial",
                                   warnings=[] if page_text.strip() else ["page_has_no_text_layout_item"]))
        # Docling converts the full document, including pages with no emitted
        # text/layout items. Report the full physical input scope only after
        # its document inventory confirms the manifest page count.
        return results, list(range(1, page_count + 1))


@dataclass(frozen=True)
class PreparedPackageAdapter:
    """Read the existing sealed package as the native+selective-OCR baseline."""

    package_path: Path
    name: str = "native_selective_ocr_baseline"

    @property
    def version(self) -> str:
        from src.services.studytomy.syllabus_packages import validate_syllabus_package

        with self.package_path.open("rb") as stream:
            package = validate_syllabus_package(stream)
        return package.manifest.extraction_provenance.get("parser", "sealed-package-v1")

    def parse(self, pdf_path: Path, pages: list[int], *, page_count: int):
        from src.services.studytomy.syllabus_packages import validate_syllabus_package

        with self.package_path.open("rb") as stream:
            package = validate_syllabus_package(stream)
        if package.manifest.source_sha256 != digest_file(pdf_path) or package.manifest.pdf_page_count != page_count:
            raise ValueError("BENCHMARK_MANIFEST_MISMATCH: prepared package differs from the source bytes.")
        block_by_id = {block.id: block for block in package.blocks}
        figure_by_id = {figure.id: figure for figure in package.figures}
        parser_version = package.manifest.extraction_provenance.get("parser", self.version)
        config = adapter_config(self.name, pages, package_fingerprint=package.fingerprint)
        results = []
        for page_no in pages:
            page = package.pages[page_no - 1]
            text = "\n\n".join(block_by_id[item].text for item in page.block_ids)
            normalized = [ParseBlock(order=block_by_id[item].order, kind=block_by_id[item].kind,
                                     text=block_by_id[item].text,
                                     figure_id=next(iter(block_by_id[item].figure_ids), None))
                          for item in page.block_ids]
            figures = [{"id": item, "kind": figure_by_id[item].kind, "path": figure_by_id[item].path}
                       for item in page.figure_ids]
            warnings = [page.reason] if page.reason else []
            results.append(_result(self.name, parser_version, config, page_no, text=text,
                                   blocks=normalized, headings=None, tables=None, formulas=None,
                                   figures=figures, reading_order=list(range(len(normalized))),
                                   status="partial" if page.status in {"review_required", "excluded", "restricted"}
                                   else "success", warnings=warnings))
        return results, pages


def run_adapter(name: str, pdf_path: Path, pages: list[int], *, page_count: int,
                source_id: str, package_path: Path | None = None,
                dependency_audit_sha256: str | None = None,
                model_root_sha256: str | None = None) -> tuple[list[PageParseResult], list[int], str, str, dict]:
    adapters: dict[str, ParserAdapter] = {
        "text_only": TextOnlyAdapter(),
        "markitdown": MarkItDownAdapter(),
        "liteparse": LiteParseAdapter(),
        "docling": DoclingAdapter(),
    }
    if name == "native_selective_ocr_baseline":
        if package_path is None:
            raise ValueError("BENCHMARK_INPUT_MISSING: native baseline requires its sealed package.")
        adapter: ParserAdapter = PreparedPackageAdapter(package_path)
    elif name in adapters:
        adapter = adapters[name]
    else:
        raise ValueError("BENCHMARK_INPUT_MISSING: parser adapter is not supported.")
    started = time.perf_counter()
    _before_rss, before_cpu = _resource_snapshot()
    if name in PARSER_PINS and adapter.version != PARSER_PINS[name][1]:
        raise ValueError("BENCHMARK_ENV_UNAVAILABLE: worker parser version differs from its pinned candidate.")
    rows, processed = adapter.parse(pdf_path, pages, page_count=page_count)
    rss_after, cpu_after = _resource_snapshot()
    base_config = adapter_config(name, pages, package_fingerprint=(
        validate_package_fingerprint(package_path) if name == "native_selective_ocr_baseline" and package_path else None
    ))
    identity_config = base_config
    if dependency_audit_sha256 is not None:
        identity_config = execution_config(base_config, dependency_audit_sha256=dependency_audit_sha256,
                                           model_root_sha256=model_root_sha256)
    run_signature = _signature(name, adapter.version, identity_config)
    validated = validate_page_results(
        [row.model_copy(update={"parser_signature": run_signature}) for row in rows], pages, page_count,
    )
    if len(processed) != len(set(processed)) or any(not 1 <= number <= page_count for number in processed):
        raise ValueError("BENCHMARK_PARSER_FAILED: parser reported an invalid processed-page list.")
    # Measurements describe the actual whole parser call; page-level values
    # remain null because per-page timing was not independently observed.
    elapsed = (time.perf_counter() - started) * 1000
    config_sha = sha256(canonical_json_bytes(identity_config)).hexdigest()
    return validated, processed, run_signature, config_sha, {
        "elapsed_ms": elapsed,
        "peak_rss_mb": max(0.0, rss_after),
        "cpu_seconds": max(0.0, cpu_after - before_cpu),
        "output_bytes": sum(len(canonical_json_bytes(row.model_dump(mode="json"))) for row in validated),
    }


def validate_package_fingerprint(package_path: Path) -> str:
    from src.services.studytomy.syllabus_packages import validate_syllabus_package

    with package_path.open("rb") as stream:
        return validate_syllabus_package(stream).fingerprint


def worker_main(argv: list[str] | None = None) -> int:
    """Internal sandbox entry point. Inputs and outputs are explicit paths."""
    import argparse

    parser = argparse.ArgumentParser(add_help=False)
    parser.add_argument("--worker", action="store_true")
    parser.add_argument("--adapter", required=True)
    parser.add_argument("--pdf", required=True)
    parser.add_argument("--page-count", type=int, required=True)
    parser.add_argument("--source-id", required=True)
    parser.add_argument("--pages", required=True)
    parser.add_argument("--output", required=True)
    parser.add_argument("--progress", required=True)
    parser.add_argument("--package")
    parser.add_argument("--dependency-audit-sha256", required=True)
    parser.add_argument("--model-root-sha256")
    args = parser.parse_args(argv)
    if not args.worker:
        return 2
    if os.environ.get("STUDYTOMY_RAG_SANDBOXED") != "1":
        raise SystemExit("BENCHMARK_SCOPE_VIOLATION")
    pdf = Path(args.pdf)
    if pdf.is_symlink() or not pdf.is_file():
        raise SystemExit("BENCHMARK_INPUT_MISSING")
    pages = [int(item) for item in args.pages.split(",") if item]
    results, processed, signature, config_sha, telemetry = run_adapter(
        args.adapter, pdf, pages, page_count=args.page_count, source_id=args.source_id,
        package_path=Path(args.package) if args.package else None,
        dependency_audit_sha256=args.dependency_audit_sha256,
        model_root_sha256=args.model_root_sha256,
    )
    run = ParseRun(
        schema_version=1, source_id=args.source_id, source_sha256=digest_file(pdf), parser_name=args.adapter,
        parser_version=results[0].parser_version if results else "unknown", parser_signature=signature,
        pages_requested=sorted(set(pages)), pages_processed=sorted(set(processed)), page_results=results,
        status="success" if all(row.status == "success" for row in results) else "partial",
        config_sha256=config_sha, **telemetry,
    )
    output = Path(args.output)
    progress = Path(args.progress)
    output.write_bytes(canonical_json_bytes(run.model_dump(mode="json")))
    os.chmod(output, 0o600)
    progress.write_bytes(canonical_json_bytes({"pages_processed": run.pages_processed, "status": run.status}))
    os.chmod(progress, 0o600)
    if output.stat().st_size > MAX_PARSER_RESULT_BYTES:
        raise SystemExit("BENCHMARK_PARSER_FAILED")
    return 0
