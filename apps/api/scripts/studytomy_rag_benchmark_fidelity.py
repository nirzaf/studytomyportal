"""Strict, offline scoring of parser output against owner-supplied human references.

Reference payloads remain private. Reports contain metrics and artifact digests only.
The ``synthetic_fixture`` origin is accepted solely for deterministic tooling tests.
"""

from __future__ import annotations

from hashlib import sha256
import os
from pathlib import Path, PurePosixPath
import stat
import unicodedata
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, ValidationError, model_validator

from scripts.studytomy_rag_benchmark_parsers import PageParseResult
from scripts.studytomy_rag_benchmark_state import MAX_JSON_BYTES, canonical_json_bytes

MAX_REFERENCE_MANIFEST_BYTES = 8 * 1024 * 1024
MAX_REFERENCE_BYTES_TOTAL = 64 * 1024 * 1024


class FigureReference(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)

    figure_id: str = Field(min_length=1, max_length=120)
    caption: str = Field(min_length=1, max_length=2000)


class HumanPageReference(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)

    schema_version: Literal[1]
    source_sha256: str = Field(pattern=r"^[a-f0-9]{64}$")
    package_fingerprint: str = Field(pattern=r"^[a-f0-9]{64}$")
    physical_page: int = Field(strict=True, ge=1, le=1200)
    educator_provenance: str = Field(min_length=8, max_length=500)
    page_classes: list[Literal["native_text", "ocr_text", "review_required", "table", "formula",
                                "diagram", "unusual_layout"]] = Field(max_length=7)
    text_transcription: str | None = Field(default=None, max_length=60_000)
    headings: list[str] | None = Field(default=None, max_length=500)
    ordered_blocks: list[str] | None = Field(default=None, max_length=1000)
    tables: list[list[list[str]]] | None = Field(default=None, max_length=100)
    formulas: list[list[str]] | None = Field(default=None, max_length=500)
    figures: list[FigureReference] | None = Field(default=None, max_length=500)

    @model_validator(mode="after")
    def require_reference_evidence(self):
        if all(value is None for value in (self.text_transcription, self.headings, self.ordered_blocks,
                                           self.tables, self.formulas, self.figures)):
            raise ValueError("A human reference must contain at least one reviewed evidence field.")
        return self

    @model_validator(mode="after")
    def unique_reference_classes_and_figures(self):
        if len(self.page_classes) != len(set(self.page_classes)):
            raise ValueError("Human reference page classes must be unique.")
        if self.figures is not None and len({item.figure_id for item in self.figures}) != len(self.figures):
            raise ValueError("Human reference figure identities must be unique per page.")
        return self


class ReferenceRecord(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)

    source_sha256: str = Field(pattern=r"^[a-f0-9]{64}$")
    package_fingerprint: str = Field(pattern=r"^[a-f0-9]{64}$")
    physical_page: int = Field(strict=True, ge=1, le=1200)
    reference_sha256: str = Field(pattern=r"^[a-f0-9]{64}$")
    reference_file: str = Field(min_length=1, max_length=500)
    page_classes: list[Literal["native_text", "ocr_text", "review_required", "table", "formula",
                               "diagram", "unusual_layout"]] = Field(max_length=7)
    educator_provenance: str = Field(min_length=8, max_length=500)

    @model_validator(mode="after")
    def unique_page_classes(self):
        if len(self.page_classes) != len(set(self.page_classes)):
            raise ValueError("Reference page classes must be unique.")
        return self


class ReferenceManifest(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)

    schema_version: Literal[1]
    reference_origin: Literal["independent_educator", "synthetic_fixture"]
    manifest_sha256: str = Field(pattern=r"^[a-f0-9]{64}$")
    records: list[ReferenceRecord] = Field(min_length=1, max_length=600)

    @model_validator(mode="after")
    def validate_manifest_digest_and_uniqueness(self):
        payload = self.model_dump(mode="json", exclude={"manifest_sha256"})
        if sha256(canonical_json_bytes(payload)).hexdigest() != self.manifest_sha256:
            raise ValueError("Reference manifest digest does not match its canonical content.")
        keys = [(item.source_sha256, item.package_fingerprint, item.physical_page) for item in self.records]
        if len(keys) != len(set(keys)):
            raise ValueError("Human reference page identities must be unique.")
        return self


def _owner_only_file(path: Path, *, maximum: int = MAX_JSON_BYTES) -> bytes:
    absolute = Path(os.path.abspath(path))
    cursor = Path(absolute.anchor)
    for component in absolute.parts[1:]:
        cursor /= component
        if cursor.is_symlink():
            raise ValueError("BENCHMARK_SCOPE_VIOLATION: reference path traverses a symlink.")
    if not absolute.is_file() or absolute.stat().st_size > maximum:
        raise ValueError("BENCHMARK_INPUT_MISSING: human reference artifact is unavailable or oversized.")
    if stat.S_IMODE(absolute.stat().st_mode) & 0o077:
        raise ValueError("BENCHMARK_SCOPE_VIOLATION: human reference artifacts must be owner-only.")
    return absolute.read_bytes()


def load_reference_manifest(manifest_path: Path, reference_root: Path) -> tuple[ReferenceManifest, dict[tuple[str, str, int], HumanPageReference]]:
    raw = _owner_only_file(manifest_path, maximum=MAX_REFERENCE_MANIFEST_BYTES)
    try:
        manifest = ReferenceManifest.model_validate_json(raw)
    except ValidationError:
        raise ValueError("BENCHMARK_MANIFEST_MISMATCH: human reference manifest failed validation.") from None
    root = Path(os.path.abspath(reference_root))
    if root.is_symlink() or not root.is_dir() or stat.S_IMODE(root.stat().st_mode) & 0o077:
        raise ValueError("BENCHMARK_SCOPE_VIOLATION: reference root must be an owner-only directory.")
    payloads: dict[tuple[str, str, int], HumanPageReference] = {}
    total_bytes = 0
    for record in manifest.records:
        relative = PurePosixPath(record.reference_file)
        if relative.is_absolute() or any(part in {"", ".", ".."} for part in relative.parts):
            raise ValueError("BENCHMARK_SCOPE_VIOLATION: reference file path is unsafe.")
        path = root.joinpath(*relative.parts)
        raw_reference = _owner_only_file(path, maximum=2 * 1024 * 1024)
        total_bytes += len(raw_reference)
        if total_bytes > MAX_REFERENCE_BYTES_TOTAL:
            raise ValueError("BENCHMARK_INPUT_MISSING: total human reference bytes exceed the offline bound.")
        if sha256(raw_reference).hexdigest() != record.reference_sha256:
            raise ValueError("BENCHMARK_CHECKPOINT_INVALID: human reference bytes do not match the recorded digest.")
        try:
            page = HumanPageReference.model_validate_json(raw_reference)
        except ValidationError:
            raise ValueError("BENCHMARK_MANIFEST_MISMATCH: human page reference failed validation.") from None
        if (page.source_sha256, page.package_fingerprint, page.physical_page, page.educator_provenance) != (
                record.source_sha256, record.package_fingerprint, record.physical_page, record.educator_provenance):
            raise ValueError("BENCHMARK_MANIFEST_MISMATCH: page reference identity differs from its manifest record.")
        if page.page_classes != record.page_classes:
            raise ValueError("BENCHMARK_MANIFEST_MISMATCH: page classes differ from the human reference record.")
        payloads[(record.source_sha256, record.package_fingerprint, record.physical_page)] = page
    return manifest, payloads


def _norm(value: str) -> str:
    return " ".join(unicodedata.normalize("NFC", value).casefold().split())


def _edit_distance(left: list[str] | str, right: list[str] | str) -> int:
    if len(left) < len(right):
        left, right = right, left
    previous = list(range(len(right) + 1))
    for i, lvalue in enumerate(left, 1):
        current = [i]
        for j, rvalue in enumerate(right, 1):
            current.append(min(current[-1] + 1, previous[j] + 1,
                               previous[j - 1] + (lvalue != rvalue)))
        previous = current
    return previous[-1]


def _set_f1(expected: list[str], actual: list[str]) -> float:
    gold = {_norm(value) for value in expected}
    found = {_norm(value) for value in actual}
    if not gold and not found:
        return 1.0
    if not gold or not found:
        return 0.0
    overlap = len(gold & found)
    precision, recall = overlap / len(found), overlap / len(gold)
    return 2 * precision * recall / (precision + recall) if precision + recall else 0.0


def _order_agreement(expected: list[str], actual: list[str]) -> float | None:
    gold = [_norm(item) for item in expected]
    predicted = [_norm(item) for item in actual]
    common = set(gold) & set(predicted)
    if len(common) < 2 or len(gold) != len(set(gold)) or len(predicted) != len(set(predicted)):
        return None
    gold_order = [item for item in gold if item in common]
    predicted_order = [item for item in predicted if item in common]
    positions = {item: index for index, item in enumerate(predicted_order)}
    pairs = [(left, right) for index, left in enumerate(gold_order) for right in gold_order[index + 1:]]
    if not pairs:
        return None
    correct = sum(positions[left] < positions[right] for left, right in pairs)
    return correct / len(pairs)


def score_page(reference: HumanPageReference, parsed: PageParseResult) -> dict:
    """Return metrics only; parser and human text are never copied to reports."""
    metrics: dict[str, float | None] = {
        "physical_page_mapping": 1.0 if parsed.physical_page == reference.physical_page else 0.0,
        "native_text_fidelity": None, "cer": None, "wer": None, "heading_f1": None,
        "reading_order_accuracy": None, "table_cell_accuracy": None,
        "table_structure_accuracy": None, "formula_exact_accuracy": None,
        "figure_caption_association_accuracy": None,
    }
    if reference.text_transcription is not None and parsed.text_markdown is not None:
        gold_text, actual_text = _norm(reference.text_transcription), _norm(parsed.text_markdown)
        char_distance = _edit_distance(gold_text, actual_text)
        gold_words, actual_words = gold_text.split(), actual_text.split()
        word_distance = _edit_distance(gold_words, actual_words)
        cer = char_distance / max(len(gold_text), 1)
        wer = word_distance / max(len(gold_words), 1)
        metrics.update(cer=cer, wer=wer, native_text_fidelity=max(0.0, 1.0 - cer))
    if reference.headings is not None and parsed.headings is not None:
        metrics["heading_f1"] = _set_f1(reference.headings, parsed.headings)
    if reference.ordered_blocks is not None and parsed.blocks is not None:
        actual_blocks = [block.text for block in parsed.blocks if block.text]
        metrics["reading_order_accuracy"] = _order_agreement(reference.ordered_blocks, actual_blocks)
    if reference.tables is not None and parsed.tables is not None:
        total, matches, exact = 0, 0, 0
        for index, table in enumerate(reference.tables):
            actual = parsed.tables[index] if index < len(parsed.tables) else []
            expected_flat = [cell for row in table for cell in row]
            actual_flat = [cell for row in actual for cell in row]
            total += len(expected_flat)
            matches += sum(_norm(value) == _norm(actual_flat[cell_index])
                           for cell_index, value in enumerate(expected_flat)
                           if cell_index < len(actual_flat))
            exact += int(table == actual)
        metrics["table_cell_accuracy"] = matches / total if total else None
        metrics["table_structure_accuracy"] = exact / len(reference.tables) if reference.tables else None
    if reference.formulas is not None and parsed.formulas is not None:
        expected = [_norm(" ".join(row)) for row in reference.formulas]
        actual = [_norm(value) for value in parsed.formulas]
        metrics["formula_exact_accuracy"] = sum(value in actual for value in expected) / len(expected) if expected else None
    if reference.figures is not None and parsed.figures is not None:
        actual = {str(item.get("id", item.get("figure_id"))): item
                 for item in parsed.figures if isinstance(item, dict)}
        supported = [item for item in reference.figures
                     if item.figure_id in actual and isinstance(actual[item.figure_id].get("caption"), str)]
        metrics["figure_caption_association_accuracy"] = (
            sum(_norm(item.caption) == _norm(actual[item.figure_id]["caption"]) for item in supported)
            / len(reference.figures) if reference.figures and len(supported) == len(reference.figures) else None
        )
    return {
        "source_sha256": reference.source_sha256,
        "package_fingerprint": reference.package_fingerprint,
        "physical_page": reference.physical_page,
        "page_classes": list(reference.page_classes),
        "parser_status": parsed.status,
        "elapsed_ms": parsed.elapsed_ms,
        "peak_rss_mb": parsed.peak_rss_mb,
        "cpu_seconds": parsed.cpu_seconds,
        "output_bytes": parsed.output_bytes,
        "metrics": metrics,
    }


def aggregate_page_scores(rows: list[dict]) -> dict:
    if not rows:
        raise ValueError("BENCHMARK_INPUT_MISSING: no human-referenced pages were scored.")
    metric_names = sorted({name for row in rows for name in row["metrics"]})
    overall = {}
    by_stratum = {}
    for metric in metric_names:
        values = [row["metrics"].get(metric) for row in rows]
        present = [value for value in values if isinstance(value, (int, float))]
        overall[metric] = {"mean": sum(present) / len(present) if present else None,
                           "numerator": len(present), "denominator": len(rows),
                           "unavailable": len(rows) - len(present)}
        for stratum in sorted({value for row in rows for value in row["page_classes"]}):
            selected = [row["metrics"].get(metric) for row in rows if stratum in row["page_classes"]]
            measured = [value for value in selected if isinstance(value, (int, float))]
            by_stratum.setdefault(stratum, {})[metric] = {
                "mean": sum(measured) / len(measured) if measured else None,
                "numerator": len(measured), "denominator": len(selected),
                "unavailable": len(selected) - len(measured),
            }
    statuses = {name: sum(row["parser_status"] == name for row in rows)
                for name in ("success", "partial", "failed")}
    return {"pages": len(rows), "statuses": statuses, "metrics": overall,
            "metrics_by_stratum": by_stratum,
            "elapsed_ms": {"sum": sum(row["elapsed_ms"] or 0 for row in rows),
                           "measured_pages": sum(row["elapsed_ms"] is not None for row in rows)},
            "cpu_seconds": {"sum": sum(row["cpu_seconds"] or 0 for row in rows),
                            "measured_pages": sum(row["cpu_seconds"] is not None for row in rows)},
            "peak_rss_mb": max((row["peak_rss_mb"] for row in rows if row["peak_rss_mb"] is not None),
                               default=None),
            "output_bytes": sum(row["output_bytes"] or 0 for row in rows)}
