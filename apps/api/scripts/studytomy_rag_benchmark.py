"""Offline RAG benchmark orchestration for Studytomy Portal.

The normal path is synthetic and deterministic.  Real-corpus stages are
fail-closed, owner-only, rights-gated and run parser code inside an offline
bubblewrap namespace.  No command in this module activates application RAG.
"""

from __future__ import annotations

import argparse
from collections import defaultdict, deque
from datetime import UTC, datetime
from hashlib import sha256
import ipaddress
import json
import math
import os
from pathlib import Path, PurePosixPath
import re
import shutil
import signal
import stat
from statistics import median
import subprocess
import sys
import tempfile
import time
from typing import Any, Literal
from zipfile import BadZipFile, ZipFile

from pydantic import BaseModel, ConfigDict, Field, ValidationError, model_validator

from scripts.studytomy_rag_benchmark_parsers import (
    PARSER_SCHEMA_REVISION, PageParseResult, ParseRun, validate_page_results,
)
from scripts.studytomy_rag_benchmark_retrieval import (
    BASELINE_OVERLAP, MAX_TOKEN_WINDOW, ChunkRecord, apply_gates, rank_fixture, score_rankings,
)
from scripts.studytomy_rag_benchmark_state import (
    MAX_JSON_BYTES, BenchmarkStateError, RunLock, atomic_write, cache_key, cache_path, canonical_json_bytes, digest_bytes,
    digest_file, digest_json, private_work_dir, read_cache, read_json, redacted_error, write_cache,
)


TARGET_PAGE_COUNT = 600
MAX_SOURCES = 1000
MAX_RIGHTS_BYTES = 4 * 1024 * 1024
MAX_SOURCE_BYTES = 96 * 1024 * 1024
MAX_MODEL_TREE_BYTES = 20 * 1024**3
TARGET_CLASSES = {
    "native_text": 200, "table": 75, "formula": 75, "diagram": 75,
    "unusual_layout": 50, "ocr_text": 100, "review_required": 64,
}
SUBJECTS = {"english", "maths", "science"}
HEAVY_ADAPTERS = {"docling", "liteparse"}
PARSE_TIMEOUT_SECONDS = 7200
NO_PROGRESS_SECONDS = 600
MAX_WORKER_MEMORY_BYTES = 12 * 1024**3


class BenchmarkFailure(RuntimeError):
    def __init__(self, key: str, status: Literal["blocked", "failed"], detail: str):
        super().__init__(detail)
        self.key = key
        self.status = status
        self.detail = detail[:300]


class RightsRecord(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)

    source_sha256: str = Field(pattern=r"^[a-f0-9]{64}$")
    reference: str = Field(min_length=1, max_length=500)
    evidence_file: str = Field(min_length=1, max_length=500)
    evidence_sha256: str = Field(pattern=r"^[a-f0-9]{64}$")
    permitted_uses: list[Literal["local_processing", "retrieval", "external_model", "publication"]] = Field(
        min_length=1, max_length=4,
    )


class RightsManifest(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)

    schema_version: Literal[1]
    sources: list[RightsRecord] = Field(min_length=1, max_length=MAX_SOURCES)

    @model_validator(mode="after")
    def unique_source_digests(self):
        if len({item.source_sha256 for item in self.sources}) != len(self.sources):
            raise ValueError("Rights source digests must be unique.")
        return self


class PageReviewRecord(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)

    source_sha256: str = Field(pattern=r"^[a-f0-9]{64}$")
    physical_page: int = Field(strict=True, ge=1, le=1200)
    page_classes: list[Literal["table", "formula", "diagram", "unusual_layout"]] = Field(max_length=4)
    human_reference_sha256: str = Field(pattern=r"^[a-f0-9]{64}$")

    @model_validator(mode="after")
    def unique_page_classes(self):
        if len(set(self.page_classes)) != len(self.page_classes):
            raise ValueError("Page-review classes must be unique per physical page.")
        return self


class PageReviewManifest(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)

    schema_version: Literal[1]
    records: list[PageReviewRecord] = Field(max_length=100_000)

    @model_validator(mode="after")
    def unique_pages(self):
        if len({(row.source_sha256, row.physical_page) for row in self.records}) != len(self.records):
            raise ValueError("Page review records must be unique by source digest and physical page.")
        return self


class AuditedPackage(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)

    name: str = Field(min_length=1, max_length=200)
    version: str = Field(min_length=1, max_length=120)
    wheel_file: str = Field(min_length=1, max_length=500)
    wheel_sha256: str = Field(pattern=r"^[a-f0-9]{64}$")
    license_spdx: str = Field(min_length=1, max_length=120)
    license_evidence_file: str = Field(min_length=1, max_length=500)
    license_evidence_sha256: str = Field(pattern=r"^[a-f0-9]{64}$")


class AuditedModel(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)

    name: str = Field(min_length=1, max_length=200)
    revision: str = Field(min_length=1, max_length=200)
    license_spdx: str = Field(min_length=1, max_length=120)
    license_evidence_file: str = Field(min_length=1, max_length=500)
    license_evidence_sha256: str = Field(pattern=r"^[a-f0-9]{64}$")


class WorkerDependencyAudit(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)

    schema_version: Literal[2]
    python_version: str = Field(pattern=r"^3\.14\.[0-9]+$")
    requirements_sha256: str = Field(pattern=r"^[a-f0-9]{64}$")
    requirements_lock_sha256: str = Field(pattern=r"^[a-f0-9]{64}$")
    sbom_file: str = Field(min_length=1, max_length=500)
    sbom_sha256: str = Field(pattern=r"^[a-f0-9]{64}$")
    packages: list[AuditedPackage] = Field(min_length=1, max_length=2000)
    models: list[AuditedModel] = Field(default_factory=list, max_length=100)
    model_root_sha256: str | None = Field(default=None, pattern=r"^[a-f0-9]{64}$")


class SampledPage(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)

    source_id: str = Field(min_length=1, max_length=64)
    package_fingerprint: str = Field(pattern=r"^[a-f0-9]{64}$")
    source_sha256: str = Field(pattern=r"^[a-f0-9]{64}$")
    physical_page: int = Field(strict=True, ge=1, le=1200)
    printed_page: str | None = Field(default=None, max_length=200)
    grade: str | None = Field(default=None, max_length=200)
    subject: str | None = Field(default=None, max_length=200)
    language: str | None = Field(default=None, max_length=32)
    edition: str | None = Field(default=None, max_length=200)
    cohort: str | None = Field(default=None, max_length=200)
    page_status: Literal["native_text", "ocr_text", "reviewed_text", "review_required"]
    page_classes: list[str] = Field(default_factory=list, max_length=16)
    human_reference_sha256: str | None = Field(default=None, pattern=r"^[a-f0-9]{64}$")
    figure_ids: list[str] = Field(default_factory=list, max_length=80)


class InventorySource(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)

    source_id: str = Field(min_length=1, max_length=64)
    relative_pdf: str = Field(min_length=1, max_length=500)
    package_file: str = Field(min_length=1, max_length=200)
    source_sha256: str = Field(pattern=r"^[a-f0-9]{64}$")
    package_fingerprint: str = Field(pattern=r"^[a-f0-9]{64}$")
    rights_evidence_sha256: str = Field(pattern=r"^[a-f0-9]{64}$")
    rights_reference: str = Field(min_length=1, max_length=500)
    permitted_uses: list[str] = Field(min_length=1, max_length=4)
    pdf_page_count: int = Field(strict=True, ge=1, le=1200)
    grade: str | None = Field(default=None, max_length=200)
    subject: str | None = Field(default=None, max_length=200)
    language: str | None = Field(default=None, max_length=32)
    edition: str | None = Field(default=None, max_length=200)
    cohort: str | None = Field(default=None, max_length=200)


class BenchmarkManifest(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)

    schema_version: Literal[1]
    run_id: str = Field(min_length=1, max_length=64)
    seed: int = Field(strict=True)
    mode: Literal["synthetic", "real"]
    created_at: str
    source_revision: str = Field(pattern=r"^[a-f0-9]{40}$")
    implementation_sha256: str = Field(pattern=r"^[a-f0-9]{64}$")
    rights_manifest_sha256: str | None = Field(default=None, pattern=r"^[a-f0-9]{64}$")
    page_review_manifest_sha256: str | None = Field(default=None, pattern=r"^[a-f0-9]{64}$")
    sources: list[InventorySource] = Field(max_length=MAX_SOURCES)
    selected_pages: list[SampledPage] = Field(max_length=TARGET_PAGE_COUNT)
    inventory_sha256: str
    selection_report: dict[str, Any]

    @model_validator(mode="after")
    def validate_manifest(self):
        if len({(row.source_id, row.physical_page) for row in self.selected_pages}) != len(self.selected_pages):
            raise ValueError("Selected physical pages must be unique.")
        if len({row.source_id for row in self.sources}) != len(self.sources):
            raise ValueError("Inventory source IDs must be unique.")
        return self


def _private_regular_file(path: Path, *, max_bytes: int) -> Path:
    cursor = Path(path.absolute().anchor)
    for part in path.absolute().parts[1:]:
        cursor = cursor / part
        if cursor.is_symlink():
            raise BenchmarkFailure("BENCHMARK_SCOPE_VIOLATION", "blocked", "Private input paths cannot traverse symlinks.")
    if not path.is_file() or path.stat().st_size > max_bytes:
        raise BenchmarkFailure("BENCHMARK_INPUT_MISSING", "blocked", "Required owner-controlled input is missing or unsafe.")
    mode = stat.S_IMODE(path.stat().st_mode)
    if mode & 0o077:
        raise BenchmarkFailure("BENCHMARK_SCOPE_VIOLATION", "blocked", "Private evidence input must be owner-only.")
    return path.resolve()


def _audit_file(root: Path, relative: str, expected_sha256: str) -> Path:
    item = PurePosixPath(relative)
    if item.is_absolute() or any(part in {"", ".", ".."} for part in item.parts):
        raise BenchmarkFailure("BENCHMARK_SCOPE_VIOLATION", "blocked", "Dependency audit contains an unsafe artifact path.")
    path = root.joinpath(*item.parts)
    cursor = root
    for part in item.parts:
        cursor = cursor / part
        if cursor.is_symlink():
            raise BenchmarkFailure("BENCHMARK_SCOPE_VIOLATION", "blocked", "Dependency audit paths cannot traverse symlinks.")
    if not path.is_file() or path.stat().st_size > MAX_MODEL_TREE_BYTES:
        raise BenchmarkFailure("BENCHMARK_INPUT_MISSING", "blocked", "A dependency, license, or model artifact is unavailable.")
    if digest_file(path, max_bytes=MAX_MODEL_TREE_BYTES) != expected_sha256:
        raise BenchmarkFailure("BENCHMARK_CHECKPOINT_INVALID", "failed", "A dependency audit artifact checksum differs.")
    return path


def _directory_digest(root: Path) -> str:
    if root.is_symlink() or not root.is_dir():
        raise BenchmarkFailure("BENCHMARK_ENV_UNAVAILABLE", "blocked", "Local model artifact directory is unavailable.")
    total = 0
    rows = []
    for path in sorted(root.rglob("*"), key=lambda item: item.relative_to(root).as_posix()):
        if path.is_symlink():
            raise BenchmarkFailure("BENCHMARK_SCOPE_VIOLATION", "blocked", "Model artifact trees cannot contain symlinks.")
        if not path.is_file():
            continue
        total += path.stat().st_size
        if total > MAX_MODEL_TREE_BYTES:
            raise BenchmarkFailure("BENCHMARK_ENV_UNAVAILABLE", "blocked", "Local model tree exceeds its 20 GiB verification bound.")
        rows.append({"path": path.relative_to(root).as_posix(),
                     "sha256": digest_file(path, max_bytes=MAX_MODEL_TREE_BYTES)})
    if not rows:
        raise BenchmarkFailure("BENCHMARK_ENV_UNAVAILABLE", "blocked", "Local model tree contains no files.")
    return digest_json(rows)


def _validate_worker_audit(audit_path: Path, worker_info: dict, *, model_root: Path | None,
                           parser_names: list[str]) -> tuple[WorkerDependencyAudit, str]:
    _reject_repo_path(audit_path)
    audit_path = _private_regular_file(audit_path, max_bytes=8 * 1024 * 1024)
    try:
        audit = WorkerDependencyAudit.model_validate_json(audit_path.read_bytes())
    except (ValidationError, OSError):
        raise BenchmarkFailure("BENCHMARK_ENV_UNAVAILABLE", "blocked", "Worker dependency audit is invalid or incomplete.") from None
    actual_audit_sha = digest_file(audit_path, max_bytes=8 * 1024 * 1024)
    requirement_path = Path(__file__).with_name("requirements-rag-benchmark.txt")
    lock_path = Path(__file__).with_name("requirements-rag-benchmark.lock.txt")
    if digest_file(requirement_path) != audit.requirements_sha256:
        raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Worker audit does not match the pinned benchmark requirements.")
    if not lock_path.is_file() or digest_file(lock_path, max_bytes=8 * 1024 * 1024) != audit.requirements_lock_sha256:
        raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Worker audit does not match the hash-locked transitive closure.")
    if audit.python_version != worker_info.get("python_version"):
        raise BenchmarkFailure("BENCHMARK_ENV_UNAVAILABLE", "blocked", "Worker Python version differs from the audited environment.")
    installed = {item["name"].casefold().replace("_", "-"): item["version"]
                 for item in worker_info.get("packages", [])}
    audited = {item.name.casefold().replace("_", "-"): item for item in audit.packages}
    locked = _parse_hash_locked_requirements(lock_path)
    if len(audited) != len(audit.packages) or set(installed) != set(audited) or set(audited) != set(locked):
        raise BenchmarkFailure("BENCHMARK_ENV_UNAVAILABLE", "blocked", "SBOM package inventory differs from the isolated worker environment.")
    for name, package in audited.items():
        if installed[name] != package.version or locked[name][0] != package.version:
            raise BenchmarkFailure("BENCHMARK_ENV_UNAVAILABLE", "blocked", "An installed worker package differs from the reviewed SBOM.")
        if package.wheel_sha256 not in locked[name][1]:
            raise BenchmarkFailure("BENCHMARK_CHECKPOINT_INVALID", "failed", "A reviewed worker wheel hash is absent from the locked closure.")
        _audit_file(audit_path.parent, package.wheel_file, package.wheel_sha256)
        _audit_file(audit_path.parent, package.license_evidence_file, package.license_evidence_sha256)
    _audit_file(audit_path.parent, audit.sbom_file, audit.sbom_sha256)
    required_versions = {"text_only": ("pypdf", "6.21.4"), "markitdown": ("markitdown", "0.1.10"),
                         "liteparse": ("liteparse", "2.22.0"), "docling": ("docling", "2.156.0")}
    for parser_name in parser_names:
        if parser_name not in required_versions:
            continue
        name, version = required_versions[parser_name]
        if name not in audited or audited[name].version != version:
            raise BenchmarkFailure("BENCHMARK_ENV_UNAVAILABLE", "blocked", "A parser candidate is missing its pinned, licensed worker artifact.")
    if "docling" in parser_names:
        if not audit.models or not model_root or audit.model_root_sha256 is None:
            raise BenchmarkFailure("BENCHMARK_ENV_UNAVAILABLE", "blocked", "Docling requires a separately licensed and hashed local model artifact set.")
        for model in audit.models:
            _audit_file(audit_path.parent, model.license_evidence_file, model.license_evidence_sha256)
        if _directory_digest(model_root) != audit.model_root_sha256:
            raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Local model artifact tree differs from the reviewed model digest.")
    elif audit.models:
        if not model_root or audit.model_root_sha256 is None or _directory_digest(model_root) != audit.model_root_sha256:
            raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Worker model artifact set differs from its reviewed digest.")
    return audit, actual_audit_sha


def _parse_hash_locked_requirements(path: Path) -> dict[str, tuple[str, set[str]]]:
    """Parse the generated platform-specific requirements lock without pip execution."""
    lines = path.read_text(encoding="utf-8").splitlines()
    packages: dict[str, tuple[str, set[str]]] = {}
    index = 0
    while index < len(lines):
        line = lines[index]
        index += 1
        if not line or line.lstrip().startswith("#"):
            continue
        match = re.fullmatch(r"([A-Za-z0-9_.-]+)==([^\s\\;]+)(?:\s*\\)?", line)
        if not match:
            raise BenchmarkFailure("BENCHMARK_CHECKPOINT_INVALID", "failed", "Hash lock contains an unsupported requirement line.")
        name = re.sub(r"[-_.]+", "-", match.group(1).casefold())
        version = match.group(2)
        hashes = set()
        while index < len(lines) and lines[index].startswith("    "):
            hash_match = re.fullmatch(r"\s+--hash=sha256:([a-f0-9]{64})(?:\s+\\)?", lines[index])
            if not hash_match:
                raise BenchmarkFailure("BENCHMARK_CHECKPOINT_INVALID", "failed", "Hash lock contains an unsupported hash line.")
            hashes.add(hash_match.group(1))
            index += 1
        if not hashes or name in packages:
            raise BenchmarkFailure("BENCHMARK_CHECKPOINT_INVALID", "failed", "Hash lock has missing hashes or duplicate distributions.")
        packages[name] = (version, hashes)
    if not packages:
        raise BenchmarkFailure("BENCHMARK_CHECKPOINT_INVALID", "failed", "Hash lock is empty.")
    return packages


def _reject_repo_path(path: Path) -> None:
    root = Path(__file__).resolve().parents[3]
    try:
        path.resolve().relative_to(root)
    except ValueError:
        return
    raise BenchmarkFailure("BENCHMARK_SCOPE_VIOLATION", "blocked", "Private benchmark input must remain outside Git.")


def _source_identity() -> tuple[str, str]:
    repo_root = Path(__file__).resolve().parents[3]
    api_root = repo_root / "apps" / "api"
    relative_files = (
        "scripts/studytomy_rag_benchmark.py",
        "scripts/studytomy_rag_benchmark_parsers.py",
        "scripts/studytomy_rag_benchmark_state.py",
        "scripts/studytomy_rag_benchmark_retrieval.py",
        "scripts/requirements-rag-benchmark.txt",
        "src/services/studytomy/syllabus_packages.py",
        "src/services/studytomy/syllabus_package_import.py",
        "src/services/studytomy/syllabus_library.py",
        "src/services/ai/llm/embeddings.py",
        "src/services/ai/rag/text_chunking.py",
        "src/db/studytomy/syllabus.py",
    )
    try:
        git = shutil.which("git")
        if git is None:
            raise OSError("git unavailable")
        completed = subprocess.run([git, "rev-parse", "HEAD"], cwd=repo_root,
                                   check=True, capture_output=True, text=True, timeout=5,
                                   env={"PATH": os.environ.get("PATH", "")})
        revision = completed.stdout.strip().lower()
        if len(revision) != 40 or any(char not in "0123456789abcdef" for char in revision):
            raise ValueError("invalid source revision")
        content = {}
        for relative in relative_files:
            path = api_root / relative
            if path.is_symlink() or not path.is_file():
                raise OSError("implementation input unavailable")
            content[relative] = digest_file(path, max_bytes=16 * 1024 * 1024)
        return revision, digest_json(content)
    except (OSError, subprocess.SubprocessError, ValueError, BenchmarkStateError):
        raise BenchmarkFailure("BENCHMARK_ENV_UNAVAILABLE", "blocked", "Could not identify the exact benchmark and runtime source inputs.") from None


def _load_rights(path: Path) -> tuple[RightsManifest, str, dict[str, RightsRecord]]:
    _reject_repo_path(path)
    path = _private_regular_file(path, max_bytes=MAX_RIGHTS_BYTES)
    try:
        manifest = RightsManifest.model_validate_json(path.read_bytes())
    except (ValidationError, OSError):
        raise BenchmarkFailure("BENCHMARK_RIGHTS_DENIED", "blocked", "Rights evidence manifest is invalid.") from None
    records = {}
    for record in manifest.sources:
        if "local_processing" not in record.permitted_uses:
            continue
        evidence_rel = PurePosixPath(record.evidence_file)
        if evidence_rel.is_absolute() or any(part in {"", ".", ".."} for part in evidence_rel.parts):
            raise BenchmarkFailure("BENCHMARK_RIGHTS_DENIED", "blocked", "Rights evidence path is unsafe.")
        evidence_path = path.parent.joinpath(*evidence_rel.parts)
        _reject_repo_path(evidence_path)
        evidence_path = _private_regular_file(evidence_path, max_bytes=MAX_RIGHTS_BYTES)
        if digest_file(evidence_path, max_bytes=MAX_RIGHTS_BYTES) != record.evidence_sha256:
            raise BenchmarkFailure("BENCHMARK_RIGHTS_DENIED", "blocked", "Rights evidence checksum does not match.")
        records[record.source_sha256] = record
    return manifest, digest_file(path, max_bytes=MAX_RIGHTS_BYTES), records


def _load_page_reviews(path: Path | None) -> tuple[str | None, dict[tuple[str, int], PageReviewRecord]]:
    if path is None:
        return None, {}
    _reject_repo_path(path)
    path = _private_regular_file(path, max_bytes=MAX_RIGHTS_BYTES)
    try:
        manifest = PageReviewManifest.model_validate(read_json(path, max_bytes=MAX_RIGHTS_BYTES))
    except ValidationError:
        raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Page-review evidence does not match its strict schema.") from None
    rows = {(row.source_sha256, row.physical_page): row for row in manifest.records}
    return digest_file(path, max_bytes=MAX_RIGHTS_BYTES), rows


def _safe_relative_file(root: Path, relative: str) -> Path:
    candidate = PurePosixPath(relative.replace("\\", "/"))
    if candidate.is_absolute() or any(part in {"", ".", ".."} for part in candidate.parts):
        raise BenchmarkFailure("BENCHMARK_SCOPE_VIOLATION", "blocked", "Input path is not a safe relative path.")
    path = root.joinpath(*candidate.parts)
    cursor = root
    for part in candidate.parts:
        cursor = cursor / part
        if cursor.is_symlink():
            raise BenchmarkFailure("BENCHMARK_SCOPE_VIOLATION", "blocked", "Input inventory traverses a symlink.")
    try:
        path.resolve(strict=True).relative_to(root.resolve(strict=True))
    except (ValueError, OSError):
        raise BenchmarkFailure("BENCHMARK_SCOPE_VIOLATION", "blocked", "Input inventory escapes its source root.") from None
    if not path.is_file() or path.stat().st_size > MAX_SOURCE_BYTES:
        raise BenchmarkFailure("BENCHMARK_INPUT_MISSING", "blocked", "Authorized source file is unavailable or oversized.")
    return path


def _read_manifest_member(package_path: Path):
    from src.services.studytomy.syllabus_packages import SyllabusPackageManifest

    if package_path.is_symlink() or not package_path.is_file() or package_path.stat().st_size > 512 * 1024 * 1024:
        raise BenchmarkFailure("BENCHMARK_INPUT_MISSING", "blocked", "Sealed package path is unavailable.")
    try:
        with ZipFile(package_path) as archive:
            info = archive.getinfo("manifest.json")
            if info.file_size > 2 * 1024 * 1024:
                raise ValueError("manifest bound")
            return SyllabusPackageManifest.model_validate_json(archive.read(info))
    except (BadZipFile, KeyError, ValueError, OSError, ValidationError):
        raise BenchmarkFailure("BENCHMARK_CHECKPOINT_INVALID", "failed", "Sealed package manifest is invalid.") from None


def _validated_package(path: Path, source: InventorySource):
    from src.services.studytomy.syllabus_packages import validate_syllabus_package

    if path.is_symlink() or not path.is_file() or path.stat().st_size > 512 * 1024 * 1024:
        raise BenchmarkFailure("BENCHMARK_INPUT_MISSING", "blocked", "Sealed package path is unavailable or unsafe.")
    try:
        with path.open("rb") as stream:
            package = validate_syllabus_package(stream, validate_assets=False)
    except (OSError, ValueError, ValidationError):
        raise BenchmarkFailure("BENCHMARK_CHECKPOINT_INVALID", "failed", "Sealed package failed current validation.") from None
    if (package.fingerprint != source.package_fingerprint
            or package.manifest.source_sha256 != source.source_sha256
            or package.manifest.pdf_page_count != source.pdf_page_count):
        raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Sealed package no longer matches the frozen source identity.")
    return package


def _selection_sort_key(seed: int, source_sha: str, page: int) -> str:
    return sha256(f"{seed}|{source_sha}|{page}".encode()).hexdigest()


def _stratified_sample(candidates: list[dict], limit: int, seed: int) -> list[dict]:
    flagged = [row for row in candidates if row["page_status"] == "review_required"]
    selected = sorted(flagged, key=lambda row: _selection_sort_key(seed, row["source_sha256"], row["physical_page"]))[:limit]
    selected_keys = {(row["source_id"], row["physical_page"]) for row in selected}
    if len(selected) == limit:
        return selected
    for class_name in ("native_text", "ocr_text", "table", "formula", "diagram", "unusual_layout"):
        target = TARGET_CLASSES.get(class_name, 0)
        current = sum(
            row["page_status"] == class_name or class_name in row.get("page_classes", [])
            for row in selected
        )
        if current >= target:
            continue
        matching = [row for row in candidates
                    if row["page_status"] == class_name or class_name in row.get("page_classes", [])]
        matching.sort(key=lambda row: _selection_sort_key(seed, row["source_sha256"], row["physical_page"]))
        for row in matching:
            key = (row["source_id"], row["physical_page"])
            if key in selected_keys:
                continue
            selected.append(row)
            selected_keys.add(key)
            current += 1
            if current >= target or len(selected) >= limit:
                break
        if len(selected) >= limit:
            return selected[:limit]
    groups: dict[tuple[str, str, str], dict[str, deque[dict]]] = defaultdict(dict)
    for row in candidates:
        key = (row["source_id"], row["physical_page"])
        if key in selected_keys:
            continue
        stratum = (row.get("grade") or "unknown", row.get("subject") or "unknown",
                   row.get("edition") or "unknown")
        groups[stratum].setdefault(row["source_id"], deque()).append(row)
    for source_groups in groups.values():
        for queue in source_groups.values():
            ordered = sorted(queue, key=lambda row: _selection_sort_key(seed, row["source_sha256"], row["physical_page"]))
            queue.clear()
            queue.extend(ordered)
    while len(selected) < limit:
        made_progress = False
        for stratum in sorted(groups):
            sources = groups[stratum]
            for source_id in sorted(sources, key=lambda value: sha256(f"{seed}|{value}".encode()).hexdigest()):
                queue = sources[source_id]
                if queue:
                    row = queue.popleft()
                    selected.append(row)
                    made_progress = True
                    if len(selected) == limit:
                        break
            if len(selected) == limit:
                break
        if not made_progress:
            break
    return selected


def _selection_report(pages: list[dict], eligible_count: int, limit: int, source_count: int) -> dict:
    counts = {key: sum(row["page_status"] == key for row in pages) for key in ("native_text", "ocr_text", "review_required")}
    human_class_counts = {
        key: sum(key in row.get("page_classes", []) for row in pages)
        for key in ("table", "formula", "diagram", "unusual_layout")
    }
    counts.update(human_class_counts)
    return {
        "status": "passed" if len(pages) == limit else "blocked",
        "requested_pages": limit, "selected_pages": len(pages), "eligible_pages": eligible_count,
        "source_count": source_count, "counts_by_page_status": counts,
        "counts_by_human_class": human_class_counts,
        "target_shortages": {key: max(0, target - counts.get(key, 0)) for key, target in TARGET_CLASSES.items()},
        "metadata_missing": {
            field: sum(row.get(field) is None for row in pages)
            for field in ("grade", "subject", "language", "edition", "cohort")
        },
        "human_reference_pages": sum(row.get("human_reference_sha256") is not None for row in pages),
    }


def _synthetic_inventory(lock: RunLock) -> BenchmarkManifest:
    source_revision, implementation_sha256 = _source_identity()
    source_sha = sha256(b"Studytomy synthetic fixture PDF identity; no PDF file exists.").hexdigest()
    fingerprint = sha256(b"Studytomy synthetic package fingerprint").hexdigest()
    source_id = "synthetic-source-01"
    page_texts = [
        {"physical_page": 1, "text": "Synthetic control: photosynthesis uses light energy and chlorophyll.", "figure_ids": [], "page_status": "native_text"},
        {"physical_page": 2, "text": "Synthetic control: gravity is a force between objects with mass.", "figure_ids": [], "page_status": "native_text"},
        {"physical_page": 3, "text": "Synthetic control: triangle area equals one half times base times height.", "figure_ids": ["synthetic-figure-3"], "page_status": "review_required"},
        {"physical_page": 4, "text": "Synthetic control: a table with rows 2 and 4 and values 6 and 8.", "figure_ids": [], "page_status": "ocr_text"},
    ]
    candidates = [{
        "source_id": source_id, "package_fingerprint": fingerprint, "source_sha256": source_sha,
        "physical_page": item["physical_page"], "printed_page": None, "grade": "Grade 8",
        "subject": "Science", "language": "en", "edition": None, "cohort": None,
        "page_status": item["page_status"], "page_classes": [], "human_reference_sha256": None,
        "figure_ids": item["figure_ids"],
    } for item in page_texts]
    selected = [SampledPage.model_validate(row) for row in candidates]
    report = _selection_report(candidates, 4, 4, 1)
    base = {
        "schema_version": 1, "run_id": lock.run_id, "seed": 20261207, "mode": "synthetic",
        "source_revision": source_revision, "implementation_sha256": implementation_sha256,
        "created_at": "2026-12-07T00:00:00+00:00", "rights_manifest_sha256": None,
        "page_review_manifest_sha256": None,
        "sources": [{
            "source_id": source_id, "relative_pdf": "synthetic/source.pdf", "package_file": "synthetic.zip",
            "source_sha256": source_sha, "package_fingerprint": fingerprint,
            "rights_evidence_sha256": source_sha, "rights_reference": "synthetic_fixture_only",
            "permitted_uses": ["local_processing", "retrieval"], "pdf_page_count": 4,
            "grade": "Grade 8", "subject": "Science", "language": "en", "edition": None, "cohort": None,
        }],
        "selected_pages": [row.model_dump(mode="json") for row in selected], "selection_report": report,
    }
    manifest = BenchmarkManifest.model_validate(base | {"inventory_sha256": digest_json(base)})
    lock.bind_inputs("inventory", {
        "manifest_sha256": manifest.inventory_sha256, "mode": manifest.mode,
        "seed": manifest.seed, "source_revision": manifest.source_revision,
        "implementation_sha256": manifest.implementation_sha256,
    })
    lock.save_artifact("manifest.json", canonical_json_bytes(manifest.model_dump(mode="json")))
    lock.save_artifact("synthetic/pages.json", canonical_json_bytes({"schema_version": 1, "pages": page_texts}))
    lock.update(phase="inventory", status="passed", manifest_sha256=manifest.inventory_sha256,
                selection_report=report)
    return manifest


def _real_inventory(lock: RunLock, source_root: Path, packages: Path, rights_path: Path, limit: int, seed: int,
                    page_review_path: Path | None = None) -> BenchmarkManifest:
    source_revision, implementation_sha256 = _source_identity()
    _reject_repo_path(source_root)
    _reject_repo_path(packages)
    if source_root.is_symlink() or packages.is_symlink() or not source_root.is_dir() or not packages.is_dir():
        raise BenchmarkFailure("BENCHMARK_INPUT_MISSING", "blocked", "Authorized source or package directory is unavailable.")
    rights_manifest, rights_digest, rights = _load_rights(rights_path)
    page_review_digest, page_reviews = _load_page_reviews(page_review_path)
    report_path = packages / "preparation-report.json"
    if report_path.is_symlink() or not report_path.is_file() or report_path.stat().st_size > MAX_JSON_BYTES:
        raise BenchmarkFailure("BENCHMARK_INPUT_MISSING", "blocked", "Existing preparation report is unavailable.")
    report = read_json(report_path)
    if not isinstance(report, list) or not report or len(report) > MAX_SOURCES:
        raise BenchmarkFailure("BENCHMARK_CHECKPOINT_INVALID", "failed", "Preparation report inventory is invalid.")
    from src.services.studytomy.syllabus_packages import validate_syllabus_package

    sources: list[dict] = []
    candidates: list[dict] = []
    seen_relative: set[str] = set()
    seen_package: set[str] = set()
    for receipt in report:
        if not isinstance(receipt, dict) or "error" in receipt:
            continue
        relative = receipt.get("source")
        package_name = receipt.get("package")
        if (not isinstance(relative, str) or relative in seen_relative or not isinstance(package_name, str)
                or Path(package_name).name != package_name or not package_name.endswith(".zip")
                or package_name in seen_package):
            raise BenchmarkFailure("BENCHMARK_CHECKPOINT_INVALID", "failed", "Preparation report has unsafe or duplicate paths.")
        seen_relative.add(relative)
        seen_package.add(package_name)
        package_path = packages / package_name
        package_manifest = _read_manifest_member(package_path)
        right = rights.get(package_manifest.source_sha256)
        if right is None or "local_processing" not in right.permitted_uses:
            continue  # No source bytes are opened without exact local-processing rights.
        source_path = _safe_relative_file(source_root, relative)
        if digest_file(source_path, max_bytes=MAX_SOURCE_BYTES) != package_manifest.source_sha256:
            raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Authorized PDF bytes differ from the sealed package.")
        with package_path.open("rb") as stream:
            package = validate_syllabus_package(stream, validate_assets=False)
        if package.fingerprint != receipt.get("fingerprint"):
            raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Package fingerprint differs from the prior preparation report.")
        source_id = sha256(f"{relative}|{package.manifest.source_sha256}".encode()).hexdigest()[:24]
        manifest = package.manifest
        source = {
            "source_id": source_id, "relative_pdf": relative, "package_file": package_name,
            "source_sha256": manifest.source_sha256, "package_fingerprint": package.fingerprint,
            "rights_evidence_sha256": right.evidence_sha256, "rights_reference": right.reference,
            "permitted_uses": right.permitted_uses, "pdf_page_count": manifest.pdf_page_count,
            "grade": manifest.grade, "subject": manifest.subject, "language": manifest.language,
            "edition": manifest.syllabus_edition, "cohort": manifest.effective_cohort,
        }
        sources.append(source)
        for page in package.pages:
            if page.status not in {"native_text", "ocr_text", "reviewed_text", "review_required"}:
                continue
            page_review = page_reviews.get((manifest.source_sha256, page.page))
            candidates.append({
                "source_id": source_id, "package_fingerprint": package.fingerprint,
                "source_sha256": manifest.source_sha256, "physical_page": page.page,
                "printed_page": page.label, "grade": manifest.grade, "subject": manifest.subject,
                "language": manifest.language, "edition": manifest.syllabus_edition,
                "cohort": manifest.effective_cohort,
                "page_status": "native_text" if page.status == "reviewed_text" else page.status,
                "page_classes": page_review.page_classes if page_review else [],
                "human_reference_sha256": page_review.human_reference_sha256 if page_review else None,
                "figure_ids": page.figure_ids,
            })
    if not sources:
        raise BenchmarkFailure("BENCHMARK_RIGHTS_DENIED", "blocked", "No sealed sources have exact local-processing rights evidence.")
    candidate_keys = {(row["source_sha256"], row["physical_page"]) for row in candidates}
    if set(page_reviews) - candidate_keys:
        raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Page-review evidence references an unrecognized or unauthorized source page.")
    if sum(row["page_status"] == "review_required" for row in candidates) > limit:
        raise BenchmarkFailure("BENCHMARK_GATE_FAILED", "blocked", "All flagged pages cannot fit within the fixed 600-page sample.")
    selected = _stratified_sample(candidates, limit, seed)
    report = _selection_report(selected, len(candidates), limit, len(sources))
    base = {
        "schema_version": 1, "run_id": lock.run_id, "seed": seed, "mode": "real",
        "source_revision": source_revision, "implementation_sha256": implementation_sha256,
        "created_at": lock.journal().get("created_at", datetime.now(UTC).isoformat()),
        "rights_manifest_sha256": rights_digest,
        "page_review_manifest_sha256": page_review_digest,
        "sources": sources, "selected_pages": selected, "selection_report": report,
    }
    manifest = BenchmarkManifest.model_validate(base | {"inventory_sha256": digest_json(base)})
    lock.bind_inputs("inventory", {
        "manifest_sha256": manifest.inventory_sha256, "mode": manifest.mode,
        "seed": manifest.seed, "source_revision": manifest.source_revision,
        "implementation_sha256": manifest.implementation_sha256,
    })
    lock.save_artifact("manifest.json", canonical_json_bytes(manifest.model_dump(mode="json")))
    lock.update(phase="inventory", status="passed" if len(selected) == limit else "blocked",
                manifest_sha256=manifest.inventory_sha256, selection_report=report)
    return manifest


def _load_manifest(lock: RunLock) -> BenchmarkManifest:
    raw = lock.load_artifact("manifest.json")
    if raw is None:
        raise BenchmarkFailure("BENCHMARK_INPUT_MISSING", "blocked", "Run inventory has not completed.")
    try:
        value = BenchmarkManifest.model_validate_json(raw)
    except ValidationError:
        raise BenchmarkFailure("BENCHMARK_CHECKPOINT_INVALID", "failed", "Inventory checkpoint is invalid.") from None
    without_digest = value.model_dump(mode="json", exclude={"inventory_sha256"})
    if digest_json(without_digest) != value.inventory_sha256:
        raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Inventory identity digest changed.")
    if value.run_id != lock.run_id:
        raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Inventory belongs to a different run ID.")
    current_revision, current_implementation = _source_identity()
    if (value.source_revision != current_revision
            or value.implementation_sha256 != current_implementation):
        raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Benchmark source inputs changed; start a new run ID.")
    return value


def _synthetic_parse(lock: RunLock, manifest: BenchmarkManifest) -> None:
    lock.bind_inputs("parse", {"manifest_sha256": manifest.inventory_sha256,
                                "parser": "synthetic_fixture", "implementation_sha256": manifest.implementation_sha256})
    fixture_raw = lock.load_artifact("synthetic/pages.json")
    if fixture_raw is None:
        raise BenchmarkFailure("BENCHMARK_CHECKPOINT_INVALID", "failed", "Synthetic fixture checkpoint is missing.")
    fixture = json.loads(fixture_raw)
    pages_by_id = {row["physical_page"]: row for row in fixture["pages"]}
    source = manifest.sources[0]
    config = {"synthetic": True, "page_selection": [row.physical_page for row in manifest.selected_pages]}
    parser_signature = digest_json({"fixture": 1, "config": config})
    page_rows = []
    for sampled in manifest.selected_pages:
        fixture_page = pages_by_id[sampled.physical_page]
        page_rows.append(PageParseResult(
            parser_name="synthetic_fixture", parser_version="1", parser_signature=parser_signature,
            physical_page=sampled.physical_page, text_markdown=fixture_page["text"],
            figures=[{"id": figure, "kind": "synthetic_original_fixture_reference"}
                     for figure in fixture_page.get("figure_ids", [])],
            reading_order=[0], status="success", warnings=[],
        ))
    cache_identity = cache_key(
        org_scope="studytomy-synthetic-fixture", source_sha256=source.source_sha256,
        parser="synthetic_fixture", parser_version="1", parser_signature=parser_signature,
        config_sha256=digest_json(config), page_selection=[row.physical_page for row in manifest.selected_pages],
    )
    cached_path = cache_path(lock.work_dir, "studytomy-synthetic-fixture", source.source_id, cache_identity)
    cached = read_cache(cached_path)
    cache_hit = cached is not None
    if cache_hit:
        try:
            cached_run = ParseRun.model_validate(cached)
            validate_page_results(cached_run.page_results, cached_run.pages_requested, source.pdf_page_count)
            if cached_run.source_sha256 != source.source_sha256 or cached_run.parser_signature != parser_signature:
                raise ValueError("synthetic parse identity mismatch")
            page_rows = cached_run.page_results
        except (ValidationError, ValueError):
            raise BenchmarkFailure("BENCHMARK_CHECKPOINT_INVALID", "failed", "Synthetic parse cache failed validation.") from None
    run = ParseRun(
        schema_version=1, source_id=source.source_id, source_sha256=source.source_sha256,
        parser_name="synthetic_fixture", parser_version="1", parser_signature=parser_signature,
        pages_requested=[row.physical_page for row in manifest.selected_pages],
        pages_processed=[row.physical_page for row in manifest.selected_pages],
        page_results=page_rows, status="success", config_sha256=digest_json(config),
        cache_hit=False,
    )
    validate_page_results(page_rows, run.pages_requested, source.pdf_page_count)
    if not cache_hit:
        write_cache(cached_path, run.model_dump(mode="json"))
    lock.save_artifact("parse/synthetic_fixture/synthetic-source-01.json", canonical_json_bytes(run.model_dump(mode="json")))
    lock.update(phase="normalize", status="passed", parsed_sources=1, parsed_pages=len(page_rows),
                parse_cache_hits=int(cache_hit), synthetic=True)


def _worker_python_info(worker_python: Path) -> dict:
    if not worker_python.is_file() or worker_python.is_symlink():
        raise BenchmarkFailure("BENCHMARK_ENV_UNAVAILABLE", "blocked", "Configured worker interpreter is unavailable.")
    code = (
        "import importlib.metadata as m,json,platform,sys,sysconfig; "
        "packages=sorted([{'name':d.metadata['Name'],'version':d.version} for d in m.distributions() "
        "if d.metadata.get('Name')]); "
        "print(json.dumps({'base_prefix':sys.base_prefix,'version':sys.version_info[:2],"
        "'python_version':platform.python_version(),'purelib':sysconfig.get_paths()['purelib'],"
        "'platform':platform.platform(),'machine':platform.machine(),'packages':packages}))"
    )
    try:
        completed = subprocess.run([str(worker_python), "-c", code], check=True, capture_output=True,
                                   text=True, timeout=10, env={"PATH": os.environ.get("PATH", "")})
        return json.loads(completed.stdout)
    except (OSError, subprocess.SubprocessError, json.JSONDecodeError):
        raise BenchmarkFailure("BENCHMARK_ENV_UNAVAILABLE", "blocked", "Could not inspect the isolated worker interpreter.") from None


def _worker_sandbox_args(worker_python: Path, info: dict, input_pdf: Path, input_package: Path | None,
                          output_dir: Path, adapter: str, source: InventorySource,
                          pages: list[int], model_root: Path | None,
                          dependency_audit_sha256: str, model_root_sha256: str | None) -> list[str]:
    bwrap = shutil.which("bwrap")
    if not bwrap:
        raise BenchmarkFailure("BENCHMARK_ENV_UNAVAILABLE", "blocked", "bubblewrap is required for offline parser workers.")
    repo_api = Path(__file__).resolve().parents[1]
    base_prefix = Path(info["base_prefix"]).resolve()
    purelib = Path(info["purelib"]).resolve()
    if not base_prefix.is_dir() or not purelib.is_dir():
        raise BenchmarkFailure("BENCHMARK_ENV_UNAVAILABLE", "blocked", "Worker runtime or packages are unavailable.")
    py_version = info["version"]
    python_in_sandbox = f"/runtime/python/bin/python{py_version[0]}.{py_version[1]}"
    args = [bwrap, "--die-with-parent", "--new-session", "--unshare-net", "--unshare-pid",
            "--ro-bind", "/usr", "/usr", "--ro-bind", "/lib", "/lib"]
    if Path("/lib64").exists():
        args += ["--ro-bind", "/lib64", "/lib64"]
    if Path("/etc/ld.so.cache").is_file():
        args += ["--ro-bind", "/etc/ld.so.cache", "/etc/ld.so.cache"]
    args += ["--dev", "/dev", "--proc", "/proc", "--tmpfs", "/tmp",
             "--dir", "/runtime", "--ro-bind", str(base_prefix), "/runtime/python",
             "--ro-bind", str(purelib), "/runtime/site-packages",
             "--dir", "/workspace", "--dir", "/workspace/apps", "--dir", "/workspace/apps/api",
             "--ro-bind", str(repo_api / "scripts"), "/workspace/apps/api/scripts",
             "--ro-bind", str(repo_api / "src"), "/workspace/apps/api/src"]
    if (repo_api / "config").is_dir():
        args += ["--ro-bind", str(repo_api / "config"), "/workspace/apps/api/config"]
    args += ["--dir", "/input", "--ro-bind", str(input_pdf), "/input/source.pdf"]
    if input_package is not None:
        args += ["--ro-bind", str(input_package), "/input/source.zip"]
    if model_root is not None:
        if model_root.is_symlink() or not model_root.is_dir():
            raise BenchmarkFailure("BENCHMARK_ENV_UNAVAILABLE", "blocked", "Audited offline model directory is unavailable.")
        args += ["--dir", "/models", "--ro-bind", str(model_root.resolve()), "/models"]
    args += ["--dir", "/output", "--bind", str(output_dir), "/output",
             "--chdir", "/tmp", "--clearenv", "--setenv", "PATH", "/runtime/python/bin:/usr/bin:/bin",
             "--setenv", "PYTHONPATH", "/runtime/site-packages:/workspace/apps/api",
             "--setenv", "PYTHONHOME", "/runtime/python", "--setenv", "HOME", "/tmp",
             "--setenv", "STUDYTOMY_RAG_SANDBOXED", "1",
             "--setenv", "HF_HUB_OFFLINE", "1", "--setenv", "TRANSFORMERS_OFFLINE", "1",
             "--setenv", "TOKENIZERS_PARALLELISM", "false"]
    if model_root is not None:
        args += ["--setenv", "HF_HOME", "/models", "--setenv", "HF_HUB_CACHE", "/models/hub"]
    args += [python_in_sandbox, "-m", "scripts.studytomy_rag_benchmark_parsers", "--worker",
             "--adapter", adapter, "--pdf", "/input/source.pdf", "--source-id", source.source_id,
             "--page-count", str(source.pdf_page_count), "--pages", ",".join(map(str, pages)),
             "--dependency-audit-sha256", dependency_audit_sha256,
             "--output", "/output/result.json", "--progress", "/output/progress.json"]
    if model_root_sha256 is not None:
        args += ["--model-root-sha256", model_root_sha256]
    if input_package is not None:
        args += ["--package", "/input/source.zip"]
    return args


def _limit_worker() -> None:
    import resource

    resource.setrlimit(resource.RLIMIT_AS, (MAX_WORKER_MEMORY_BYTES, MAX_WORKER_MEMORY_BYTES))
    resource.setrlimit(resource.RLIMIT_CPU, (PARSE_TIMEOUT_SECONDS + 10, PARSE_TIMEOUT_SECONDS + 10))
    if hasattr(os, "sched_getaffinity") and hasattr(os, "sched_setaffinity"):
        available = sorted(os.sched_getaffinity(0))
        os.sched_setaffinity(0, available[:4])


def _run_worker(command: list[str], output_dir: Path) -> bytes:
    if len(command) < 3 or Path(command[0]).name != "bwrap" or "--unshare-net" not in command:
        raise BenchmarkFailure("BENCHMARK_SCOPE_VIOLATION", "blocked", "Parser worker is not network-isolated.")
    last_progress_at = time.monotonic()
    last_progress_signature = None
    started = time.monotonic()
    progress = output_dir / "progress.json"
    process = subprocess.Popen(command, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL,
                               stderr=subprocess.DEVNULL, start_new_session=True, preexec_fn=_limit_worker,
                               env={"PATH": os.environ.get("PATH", "")})
    try:
        while process.poll() is None:
            now = time.monotonic()
            if progress.exists() and not progress.is_symlink():
                stat_result = progress.stat()
                signature = (stat_result.st_mtime_ns, stat_result.st_size)
                if signature != last_progress_signature:
                    last_progress_signature = signature
                    last_progress_at = now
            if now - last_progress_at > NO_PROGRESS_SECONDS or now - started > PARSE_TIMEOUT_SECONDS:
                os.killpg(process.pid, signal.SIGTERM)
                try:
                    process.wait(timeout=5)
                except subprocess.TimeoutExpired:
                    os.killpg(process.pid, signal.SIGKILL)
                    process.wait()
                raise BenchmarkFailure("BENCHMARK_PARSER_FAILED", "failed", "Parser worker exceeded its bounded time limit.")
            time.sleep(0.25)
        if process.returncode != 0:
            raise BenchmarkFailure("BENCHMARK_PARSER_FAILED", "failed", "Isolated parser worker returned a failure.")
        result = output_dir / "result.json"
        if result.is_symlink() or not result.is_file() or result.stat().st_size > MAX_JSON_BYTES:
            raise BenchmarkFailure("BENCHMARK_CHECKPOINT_INVALID", "failed", "Parser worker result is missing or oversized.")
        return result.read_bytes()
    except KeyboardInterrupt:
        os.killpg(process.pid, signal.SIGTERM)
        try:
            process.wait(timeout=5)
        except subprocess.TimeoutExpired:
            os.killpg(process.pid, signal.SIGKILL)
            process.wait()
        raise BenchmarkFailure("BENCHMARK_PARSER_FAILED", "failed", "Parser work was cancelled at a safe source boundary.") from None
    finally:
        if process.poll() is None:
            os.killpg(process.pid, signal.SIGKILL)
            process.wait()


def _source_path(source_root: Path, relative: str) -> Path:
    return _safe_relative_file(source_root, relative)


def _revalidate_rights(manifest: BenchmarkManifest, rights_path: Path) -> dict[str, RightsRecord]:
    rights_manifest, rights_digest, rights = _load_rights(rights_path)
    if rights_digest != manifest.rights_manifest_sha256:
        raise BenchmarkFailure("BENCHMARK_RIGHTS_DENIED", "blocked", "Rights manifest changed after inventory.")
    for source in manifest.sources:
        current = rights.get(source.source_sha256)
        if (current is None or current.evidence_sha256 != source.rights_evidence_sha256
                or "local_processing" not in current.permitted_uses):
            raise BenchmarkFailure("BENCHMARK_RIGHTS_DENIED", "blocked", "Source local-processing rights were removed or changed.")
    return rights


def _revalidate_inventory_inputs(manifest: BenchmarkManifest, source_root: Path, packages: Path,
                                 rights_path: Path, page_review_path: Path | None) -> None:
    _reject_repo_path(source_root)
    _reject_repo_path(packages)
    if source_root.is_symlink() or packages.is_symlink() or not source_root.is_dir() or not packages.is_dir():
        raise BenchmarkFailure("BENCHMARK_INPUT_MISSING", "blocked", "Inventory source or package directory is unavailable.")
    rights = _revalidate_rights(manifest, rights_path)
    page_review_digest, _ = _load_page_reviews(page_review_path)
    if page_review_digest != manifest.page_review_manifest_sha256:
        raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Page-review evidence changed after inventory.")
    for source in manifest.sources:
        record = rights[source.source_sha256]
        if "local_processing" not in record.permitted_uses:
            raise BenchmarkFailure("BENCHMARK_RIGHTS_DENIED", "blocked", "Exact source rights no longer permit local processing.")
        pdf_path = _source_path(source_root, source.relative_pdf)
        if digest_file(pdf_path, max_bytes=MAX_SOURCE_BYTES) != source.source_sha256:
            raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Original PDF bytes changed after inventory.")
        _validated_package(packages / source.package_file, source)


def _real_parse(lock: RunLock, manifest: BenchmarkManifest, source_root: Path, packages: Path,
                rights_path: Path, parser_names: list[str], org_scope: str, worker_python: Path,
                dependency_audit_path: Path, model_root: Path | None) -> None:
    from scripts.studytomy_rag_benchmark_parsers import adapter_config, execution_config

    if len(manifest.selected_pages) != TARGET_PAGE_COUNT:
        raise BenchmarkFailure("BENCHMARK_GATE_FAILED", "blocked", "Real parsing requires the frozen 600-page sample gate.")
    rights = _revalidate_rights(manifest, rights_path)
    lock.update(phase="parse", status="running", parser_candidates=parser_names)
    info = _worker_python_info(worker_python)
    if info["version"][0:2] != [3, 14]:
        raise BenchmarkFailure("BENCHMARK_ENV_UNAVAILABLE", "blocked", "Pinned benchmark workers require Python 3.14.")
    audit, audit_sha = _validate_worker_audit(dependency_audit_path, info, model_root=model_root,
                                              parser_names=parser_names)
    lock.bind_inputs("parse", {
        "manifest_sha256": manifest.inventory_sha256, "parser_candidates": parser_names,
        "org_scope_sha256": digest_bytes(org_scope.encode()), "dependency_audit_sha256": audit_sha,
        "worker_python_version": info["python_version"], "worker_platform": info["platform"],
        "model_root_sha256": audit.model_root_sha256,
        "implementation_sha256": manifest.implementation_sha256,
    })
    page_groups: dict[str, list[int]] = defaultdict(list)
    for page in manifest.selected_pages:
        page_groups[page.source_id].append(page.physical_page)
    source_lookup = {source.source_id: source for source in manifest.sources}
    outcomes = []
    for parser_name in parser_names:
        if parser_name not in {"native_selective_ocr_baseline", "text_only", "markitdown", "liteparse", "docling"}:
            raise BenchmarkFailure("BENCHMARK_INPUT_MISSING", "blocked", "Unknown parser candidate.")
        for source_id, selected_pages in sorted(page_groups.items()):
            source = source_lookup[source_id]
            if ("local_processing" not in source.permitted_uses or source.source_sha256 not in rights
                    or "local_processing" not in rights[source.source_sha256].permitted_uses):
                raise BenchmarkFailure("BENCHMARK_RIGHTS_DENIED", "blocked", "Source rights no longer permit local parsing.")
            pdf_path = _source_path(source_root, source.relative_pdf)
            if digest_file(pdf_path, max_bytes=MAX_SOURCE_BYTES) != source.source_sha256:
                raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Source bytes changed after inventory.")
            package_path = packages / source.package_file
            current_package = _validated_package(package_path, source)
            config = adapter_config(parser_name, sorted(selected_pages),
                                    package_fingerprint=source.package_fingerprint
                                    if parser_name == "native_selective_ocr_baseline" else None)
            config = execution_config(config, dependency_audit_sha256=audit_sha,
                                      model_root_sha256=audit.model_root_sha256)
            if parser_name == "native_selective_ocr_baseline":
                version = current_package.manifest.extraction_provenance.get("parser", "sealed-package-v1")
            else:
                version = {"text_only": "6.21.4", "markitdown": "0.1.10",
                           "liteparse": "2.22.0", "docling": "2.156.0"}[parser_name]
            parser_signature = digest_json({"adapter_schema_revision": PARSER_SCHEMA_REVISION, "config": config,
                                            "name": parser_name, "version": version})
            key = cache_key(org_scope=org_scope, source_sha256=source.source_sha256, parser=parser_name,
                            parser_version=version, parser_signature=parser_signature,
                            config_sha256=digest_json(config), page_selection=selected_pages)
            cached_path = cache_path(lock.work_dir, org_scope, source_id, key)
            cached = read_cache(cached_path)
            if cached is not None:
                try:
                    cached_run = ParseRun.model_validate(cached)
                    validate_page_results(cached_run.page_results, sorted(selected_pages), source.pdf_page_count)
                    if (cached_run.source_id != source_id or cached_run.source_sha256 != source.source_sha256
                            or cached_run.parser_name != parser_name or cached_run.parser_version != version
                            or cached_run.parser_signature != parser_signature
                            or cached_run.config_sha256 != digest_json(config)
                            or cached_run.pages_requested != sorted(selected_pages)
                            or cached_run.network_isolated is not True):
                        raise ValueError("parse cache identity mismatch")
                    outcomes.append({"source_id": source_id, "parser": parser_name, "cache": "hit",
                                     "artifact_sha256": digest_json(cached), "network_isolated": True})
                    lock.save_artifact(f"parse/{parser_name}/{source_id}.json", canonical_json_bytes(cached_run.model_dump(mode="json")))
                    continue
                except (ValidationError, ValueError):
                    raise BenchmarkFailure("BENCHMARK_CHECKPOINT_INVALID", "failed", "Cached parser output failed validation.") from None
            with tempfile.TemporaryDirectory(prefix="studytomy-rag-worker-", dir=lock.run_dir) as directory:
                stage = Path(directory)
                os.chmod(stage, 0o700)
                input_pdf = stage / "source.pdf"
                shutil.copyfile(pdf_path, input_pdf)
                os.chmod(input_pdf, 0o600)
                input_package = None
                if parser_name == "native_selective_ocr_baseline":
                    input_package = stage / "source.zip"
                    shutil.copyfile(package_path, input_package)
                    os.chmod(input_package, 0o600)
                output_dir = stage / "output"
                output_dir.mkdir(mode=0o700)
                command = _worker_sandbox_args(worker_python, info, input_pdf, input_package,
                                               output_dir, parser_name, source, sorted(selected_pages), model_root,
                                               audit_sha, audit.model_root_sha256)
                # At most two retries, only for a time-bounded worker failure.
                attempts = 0
                while True:
                    attempts += 1
                    try:
                        raw = _run_worker(command, output_dir)
                        break
                    except BenchmarkFailure as failure:
                        if failure.key == "BENCHMARK_PARSER_FAILED" and "time limit" in failure.detail and attempts < 3:
                            continue
                        raise
                try:
                    run = ParseRun.model_validate_json(raw)
                except ValidationError:
                    raise BenchmarkFailure("BENCHMARK_PARSER_FAILED", "failed", "Parser output did not match the normalized page contract.") from None
                if (run.source_id != source_id or run.source_sha256 != source.source_sha256
                        or run.parser_name != parser_name or run.parser_version != version):
                    raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Parser result identity does not match the selected source.")
                if run.config_sha256 != digest_json(config) or run.parser_signature != parser_signature:
                    raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Parser configuration signature differs from the frozen candidate.")
                validate_page_results(run.page_results, sorted(selected_pages), source.pdf_page_count)
                # _run_worker accepts only bwrap commands that disable network access.
                run = run.model_copy(update={"network_isolated": True})
                lock.update(phase="normalize", status="running", current_source_id=source_id,
                            current_parser=parser_name, pages_normalized=len(run.page_results))
                # Source bytes, rights and ownership are checked immediately before caching/publishing.
                _revalidate_rights(manifest, rights_path)
                if digest_file(pdf_path, max_bytes=MAX_SOURCE_BYTES) != source.source_sha256:
                    raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Source changed before parser result publication.")
                _validated_package(package_path, source)
                lock.journal()
                value = run.model_dump(mode="json")
                write_cache(cached_path, value)
                lock.save_artifact(f"parse/{parser_name}/{source_id}.json", canonical_json_bytes(value))
                outcomes.append({"source_id": source_id, "parser": parser_name, "cache": "miss",
                                 "attempts": attempts, "status": run.status,
                                 "pages_requested": len(selected_pages), "pages_processed": len(run.pages_processed),
                                 "elapsed_ms": run.elapsed_ms, "peak_rss_mb": run.peak_rss_mb,
                                 "cpu_seconds": run.cpu_seconds, "output_bytes": run.output_bytes,
                                 "network_isolated": run.network_isolated})
            lock.update(phase="parse", status="running", outcomes=outcomes)
    _revalidate_rights(manifest, rights_path)
    lock.update(phase="normalize", status="passed", parsed_sources=len(page_groups), parser_candidates=parser_names,
                outcomes=outcomes,
                worker_environment={"python_version": audit.python_version, "platform": info["platform"],
                                    "machine": info["machine"], "requirements_sha256": audit.requirements_sha256,
                                    "dependency_audit_sha256": audit_sha,
                                    "sbom_sha256": audit.sbom_sha256,
                                    "model_root_sha256": audit.model_root_sha256,
                                    "packages": [{"name": item.name, "version": item.version,
                                                  "license_spdx": item.license_spdx,
                                                  "wheel_sha256": item.wheel_sha256}
                                                 for item in audit.packages],
                                    "models": [{"name": item.name, "revision": item.revision,
                                                "license_spdx": item.license_spdx}
                                               for item in audit.models]})


def _simple_sections(text: str) -> list[tuple[str | None, str]]:
    import re

    matches = list(re.finditer(r"(?m)^#{1,6}[ \t]+[^\r\n]+(?:\r?\n|$)", text))
    if not matches:
        return [(None, text)]
    result = []
    if matches[0].start() > 0:
        result.append((None, text[:matches[0].start()]))
    for index, match in enumerate(matches):
        end = matches[index + 1].start() if index + 1 < len(matches) else len(text)
        section = match.group(0).strip()
        result.append((section.lstrip("# ").strip(), text[match.start():end]))
    return result


def _chunk_figure_ids(block, source_page_figure_ids: list[str]) -> list[str]:
    """Keep a figure association only when the parser block names a source figure ID."""
    figure_id = getattr(block, "figure_id", None)
    if not isinstance(figure_id, str) or figure_id not in source_page_figure_ids:
        return []
    return [figure_id]


def _chunk_parse_run(run: ParseRun, manifest: BenchmarkManifest, chunker: str) -> list[dict]:
    from src.services.ai.rag.text_chunking import split_text

    source = next(item for item in manifest.sources if item.source_id == run.source_id)
    selected = {(row.physical_page): row for row in manifest.selected_pages if row.source_id == run.source_id}
    output = []
    if chunker == "baseline" and manifest.mode == "real":
        from src.services.studytomy.syllabus_library import _indexable_chunks

        package_pages = []
        for page in run.page_results:
            sample = selected[page.physical_page]
            package_pages.append({"page": page.physical_page,
                                  "text": "" if page.status == "failed" else page.text_markdown or "",
                                  "status": "failed" if page.status == "failed" else sample.page_status,
                                  "figure_ids": sample.figure_ids})
        for page_number, chunk_index, text in _indexable_chunks(package_pages):
            sample = selected[page_number]
            output.append({
                "chunk_id": f"{source.source_id}:{page_number}:{chunk_index}", "source_id": source.source_id,
                "version_uuid": None, "fingerprint": source.package_fingerprint,
                "physical_page": page_number, "chunk_index": chunk_index, "text": text, "section": None,
                "figure_ids": [], "embedding_space": None, "embedding": None,
                "authorized": True, "relevance_grade": 0, "oversize_atomic_block": False,
            })
        return output
    if chunker == "semantic_section":
        import re

        for page in run.page_results:
            if page.status == "failed":
                continue
            sample = selected[page.physical_page]
            units: list[tuple[str | None, str, bool, list[str]]] = []
            if page.blocks:
                section_name = None
                for block in page.blocks:
                    if block.heading_level is not None:
                        section_name = block.text
                        continue
                    text = block.text or ""
                    if not text.strip():
                        continue
                    atomic = (block.kind.casefold() in {"table", "formula"}
                              or block.table_cells is not None or block.formula_tokens is not None)
                    units.append((section_name, text, atomic,
                                  _chunk_figure_ids(block, sample.figure_ids)))
            else:
                for section_name, section_text in _simple_sections(page.text_markdown or ""):
                    for paragraph in re.split(r"\n[ \t]*\n+", section_text):
                        if paragraph.strip():
                            units.append((section_name, paragraph, False, []))
            next_index = 0
            for section_name, text, atomic, figure_ids in units:
                spans = [text] if atomic else split_text(text, MAX_TOKEN_WINDOW, 0, native_boundaries=True)
                token_count = len(__import__("tiktoken").get_encoding("cl100k_base").encode_ordinary(text))
                for span in spans:
                    output.append({
                        "chunk_id": f"{source.source_id}:{page.physical_page}:{next_index}",
                        "source_id": source.source_id, "version_uuid": None,
                        "fingerprint": source.package_fingerprint, "physical_page": page.physical_page,
                        "chunk_index": next_index, "text": span, "section": section_name,
                        "figure_ids": figure_ids, "embedding_space": None, "embedding": None,
                        "authorized": True, "relevance_grade": 0,
                        "oversize_atomic_block": atomic and token_count > MAX_TOKEN_WINDOW,
                    })
                    next_index += 1
        return output
    overlap = 64 if chunker == "heading_overlap64" else BASELINE_OVERLAP
    for page in run.page_results:
        if page.status == "failed":
            continue
        sample = selected[page.physical_page]
        next_index = 0
        if page.blocks and chunker in {"heading_aware", "heading_overlap64"}:
            section_name = None
            for block in page.blocks:
                if block.heading_level is not None:
                    section_name = block.text
                    continue
                text = block.text or ""
                if not text.strip():
                    continue
                figure_ids = _chunk_figure_ids(block, sample.figure_ids)
                if block.kind.casefold() in {"table", "formula"} or block.table_cells is not None or block.formula_tokens is not None:
                    tokens = len(__import__("tiktoken").get_encoding("cl100k_base").encode_ordinary(text))
                    output.append({
                        "chunk_id": f"{source.source_id}:{page.physical_page}:{next_index}",
                        "source_id": source.source_id, "version_uuid": None,
                        "fingerprint": source.package_fingerprint, "physical_page": page.physical_page,
                        "chunk_index": next_index, "text": text, "section": section_name,
                        "figure_ids": figure_ids, "embedding_space": None, "embedding": None,
                        "authorized": True, "relevance_grade": 0,
                        "oversize_atomic_block": tokens > MAX_TOKEN_WINDOW,
                    })
                    next_index += 1
                    continue
                spans = split_text(text, MAX_TOKEN_WINDOW, overlap, native_boundaries=True)
                for span in spans:
                    output.append({
                        "chunk_id": f"{source.source_id}:{page.physical_page}:{next_index}",
                        "source_id": source.source_id, "version_uuid": None,
                        "fingerprint": source.package_fingerprint, "physical_page": page.physical_page,
                        "chunk_index": next_index, "text": span, "section": section_name,
                        "figure_ids": figure_ids, "embedding_space": None, "embedding": None,
                        "authorized": True, "relevance_grade": 0, "oversize_atomic_block": False,
                    })
                    next_index += 1
        else:
            raw_text = page.text_markdown or ""
            sections = _simple_sections(raw_text) if chunker in {"heading_aware", "semantic_section", "heading_overlap64"} else [(None, raw_text)]
            for section, section_text in sections:
                size = 512 if chunker == "baseline" else MAX_TOKEN_WINDOW
                selected_overlap = 50 if chunker == "baseline" else overlap
                spans = split_text(section_text, size, selected_overlap,
                                   native_boundaries=chunker != "baseline")
                for span in spans:
                    output.append({
                        "chunk_id": f"{source.source_id}:{page.physical_page}:{next_index}",
                        "source_id": source.source_id, "version_uuid": None,
                        "fingerprint": source.package_fingerprint, "physical_page": page.physical_page,
                        "chunk_index": next_index, "text": span, "section": section,
                        "figure_ids": [], "embedding_space": None, "embedding": None,
                        "authorized": True, "relevance_grade": 0, "oversize_atomic_block": False,
                    })
                    next_index += 1
    return output


def _chunk_stage(lock: RunLock, manifest: BenchmarkManifest, parser: str, chunkers: list[str]) -> None:
    allowed = {"baseline", "heading_aware", "semantic_section", "heading_overlap64"}
    if set(chunkers) - allowed:
        raise BenchmarkFailure("BENCHMARK_INPUT_MISSING", "blocked", "Unsupported benchmark chunker requested.")
    lock.bind_inputs("chunk", {"manifest_sha256": manifest.inventory_sha256, "parser": parser,
                                "chunkers": chunkers,
                                "implementation_sha256": manifest.implementation_sha256})
    lock.update(phase="chunk", status="running", parser=parser, chunkers=chunkers)
    all_outcomes = []
    expected_pages = {(page.source_id, page.physical_page) for page in manifest.selected_pages}
    for chunker in chunkers:
        rows = []
        mapped_pages: set[tuple[str, int]] = set()
        chunked_pages: set[tuple[str, int]] = set()
        for source in manifest.sources:
            expected_for_source = sorted(page.physical_page for page in manifest.selected_pages
                                         if page.source_id == source.source_id)
            if not expected_for_source:
                continue
            artifact = lock.load_artifact(f"parse/{parser}/{source.source_id}.json")
            if artifact is None:
                if manifest.mode == "synthetic" and parser == "synthetic_fixture":
                    artifact = lock.load_artifact("parse/synthetic_fixture/synthetic-source-01.json")
                if artifact is None:
                    raise BenchmarkFailure("BENCHMARK_INPUT_MISSING", "blocked", "Required parser checkpoint is incomplete.")
            run = ParseRun.model_validate_json(artifact)
            if run.status == "failed":
                raise BenchmarkFailure("BENCHMARK_PARSER_FAILED", "failed", "A required parser source checkpoint is marked failed.")
            validate_page_results(run.page_results, expected_for_source, source.pdf_page_count)
            if run.source_id != source.source_id or run.source_sha256 != source.source_sha256:
                raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Parser checkpoint belongs to another source revision.")
            source_rows = _chunk_parse_run(run, manifest, chunker)
            rows.extend(source_rows)
            mapped_pages.update((source.source_id, page.physical_page) for page in run.page_results)
            chunked_pages.update((source.source_id, row["physical_page"]) for row in source_rows)
        if mapped_pages != expected_pages:
            raise BenchmarkFailure("BENCHMARK_PARSER_FAILED", "failed", "Parser results do not cover every selected source page.")
        if not rows:
            raise BenchmarkFailure("BENCHMARK_PARSER_FAILED", "failed", "Chunk stage produced no readable content.")
        # Pydantic validation protects locator and source fields before sealing.
        validated = [ChunkRecord.model_validate(row).model_dump(mode="json") for row in rows]
        payload = {"schema_version": 1, "manifest_sha256": manifest.inventory_sha256,
                   "parser": parser, "chunker": chunker, "chunks": validated,
                   "expected_page_count": len(expected_pages), "pages_with_chunks": len(chunked_pages),
                   "pages_without_chunks": sorted([{"source_id": source_id, "physical_page": page}
                                                    for source_id, page in expected_pages - chunked_pages],
                                                   key=lambda item: (item["source_id"], item["physical_page"])),
                   "oversize_atomic_blocks": sum(row["oversize_atomic_block"] for row in validated)}
        path = f"chunk/{parser}/{chunker}.json"
        lock.save_artifact(path, canonical_json_bytes(payload))
        all_outcomes.append({"chunker": chunker, "chunks": len(validated),
                             "oversize_atomic_blocks": payload["oversize_atomic_blocks"],
                             "sha256": digest_json(payload)})
    lock.update(phase="chunk", status="passed", chunk_candidates=all_outcomes)


def _fidelity_stage(lock: RunLock, manifest: BenchmarkManifest, parser: str,
                    reference_manifest_path: Path, reference_root: Path, *,
                    source_root: Path | None = None, packages: Path | None = None,
                    rights_manifest_path: Path | None = None,
                    page_review_manifest_path: Path | None = None) -> dict:
    from scripts.studytomy_rag_benchmark_fidelity import aggregate_page_scores, load_reference_manifest, score_page

    _reject_repo_path(reference_manifest_path)
    _reject_repo_path(reference_root)
    try:
        references, reference_pages = load_reference_manifest(reference_manifest_path, reference_root)
    except ValueError as error:
        message = str(error)
        key = next((item for item in ("BENCHMARK_SCOPE_VIOLATION", "BENCHMARK_INPUT_MISSING",
                                      "BENCHMARK_CHECKPOINT_INVALID", "BENCHMARK_MANIFEST_MISMATCH")
                    if item in message), "BENCHMARK_MANIFEST_MISMATCH")
        raise BenchmarkFailure(key, "blocked" if key == "BENCHMARK_INPUT_MISSING" else "failed",
                               "Human reference input failed validation.") from None
    if manifest.mode == "real":
        if references.reference_origin != "independent_educator":
            raise BenchmarkFailure("BENCHMARK_GATE_FAILED", "blocked", "Real parser fidelity requires independently supplied educator references.")
        if not source_root or not packages or not rights_manifest_path:
            raise BenchmarkFailure("BENCHMARK_INPUT_MISSING", "blocked", "Real fidelity requires source, package and rights revalidation inputs.")
        _revalidate_inventory_inputs(manifest, source_root, packages, rights_manifest_path,
                                     page_review_manifest_path)
    elif references.reference_origin != "synthetic_fixture":
        raise BenchmarkFailure("BENCHMARK_SCOPE_VIOLATION", "blocked", "Synthetic inventories cannot consume educational references.")

    source_by_id = {source.source_id: source for source in manifest.sources}
    expected = set()
    for sample in manifest.selected_pages:
        source = source_by_id.get(sample.source_id)
        if source is None:
            raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Sample refers to an unknown source.")
        key = (source.source_sha256, source.package_fingerprint, sample.physical_page)
        expected.add(key)
        if key not in reference_pages:
            raise BenchmarkFailure("BENCHMARK_INPUT_MISSING", "blocked", "A sampled page lacks its human reference bytes.")
        if set(reference_pages[key].page_classes) != set(sample.page_classes) | {sample.page_status}:
            raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Reference page classes differ from the frozen sample.")
    if set(reference_pages) != expected:
        raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Reference manifest contains pages outside the frozen sample.")

    pages_by_source: dict[str, list[SampledPage]] = defaultdict(list)
    for sample in manifest.selected_pages:
        pages_by_source[sample.source_id].append(sample)

    def score_parser(parser_name: str) -> tuple[list[dict], dict]:
        rows, isolated = [], []
        for source_id, samples in sorted(pages_by_source.items()):
            source = source_by_id[source_id]
            raw = lock.load_artifact(f"parse/{parser_name}/{source_id}.json")
            if raw is None:
                raise BenchmarkFailure("BENCHMARK_INPUT_MISSING", "blocked", "Parser checkpoint is missing.")
            try:
                run = ParseRun.model_validate_json(raw)
                selected = sorted(item.physical_page for item in samples)
                validate_page_results(run.page_results, selected, source.pdf_page_count)
            except (ValidationError, ValueError):
                raise BenchmarkFailure("BENCHMARK_CHECKPOINT_INVALID", "failed", "Parser checkpoint failed normalized validation.") from None
            if (run.source_id != source_id or run.source_sha256 != source.source_sha256
                    or run.parser_name != parser_name or run.pages_requested != selected):
                raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Parser checkpoint source or page identity differs.")
            isolated.append(run.network_isolated is True)
            by_page = {page.physical_page: page for page in run.page_results}
            for sample in samples:
                key = (source.source_sha256, source.package_fingerprint, sample.physical_page)
                rows.append(score_page(reference_pages[key], by_page[sample.physical_page]))
        return rows, {"sources": len(isolated), "isolated_sources": sum(isolated),
                      "all_network_isolated": bool(isolated) and all(isolated)}

    candidate_rows, candidate_network = score_parser(parser)
    candidate = aggregate_page_scores(candidate_rows)
    baseline_name = "native_selective_ocr_baseline"
    baseline = None
    baseline_network = None
    gates = {}
    blockers = []
    if parser == baseline_name:
        decision = "ADOPT FOR OFFLINE PREPARATION"
        rationale = "Retain the existing sealed-package parser as the measured comparison baseline."
    else:
        try:
            baseline_rows, baseline_network = score_parser(baseline_name)
            baseline = aggregate_page_scores(baseline_rows)
        except BenchmarkFailure:
            blockers.append("native_baseline_not_measured")
        gates["source_page_mapping"] = {"status": "passed", "observed": len(candidate_rows),
                                        "denominator": len(manifest.selected_pages)}
        gates["silent_missing_pages"] = {"status": "passed", "observed": 0,
                                         "threshold": 0}
        network_ok = manifest.mode == "real" and candidate_network["all_network_isolated"]
        gates["network_isolation"] = {"status": "passed" if network_ok else "blocked",
                                       **candidate_network}
        if not network_ok:
            blockers.append("network_isolation_or_real_run_receipt_missing")
        if baseline:
            cand_native = candidate["metrics_by_stratum"].get("native_text", {}).get("native_text_fidelity", {})
            base_native = baseline["metrics_by_stratum"].get("native_text", {}).get("native_text_fidelity", {})
            cand, base = cand_native.get("mean"), base_native.get("mean")
            native_delta = cand - base if isinstance(cand, (int, float)) and isinstance(base, (int, float)) else None
            gates["native_text_regression"] = {"status": "passed" if native_delta is not None and native_delta >= -0.02 else "failed" if native_delta is not None else "blocked",
                                                "observed_delta": native_delta, "minimum": -0.02}
            metrics = {"table": "table_cell_accuracy", "formula": "formula_exact_accuracy",
                       "diagram": "figure_caption_association_accuracy", "unusual_layout": "reading_order_accuracy",
                       "ocr_text": "native_text_fidelity"}
            deltas = {}
            for stratum, metric in metrics.items():
                cand_row = candidate["metrics_by_stratum"].get(stratum, {}).get(metric, {})
                base_row = baseline["metrics_by_stratum"].get(stratum, {}).get(metric, {})
                if not cand_row.get("denominator") or not base_row.get("denominator"):
                    continue
                cvalue, bvalue = cand_row.get("mean"), base_row.get("mean")
                deltas[stratum] = cvalue - bvalue if isinstance(cvalue, (int, float)) and isinstance(bvalue, (int, float)) else None
            measured = [value for value in deltas.values() if value is not None]
            improvement = max(measured, default=None)
            regression_ok = bool(measured) and all(value >= -0.02 for value in measured)
            improvement_ok = improvement is not None and improvement >= 0.05
            gates["difficult_strata"] = {"status": "passed" if improvement_ok and regression_ok else "failed" if measured and (not improvement_ok or not regression_ok) else "blocked",
                                          "delta_by_stratum": deltas,
                                          "improvement_minimum": 0.05, "regression_minimum": -0.02}
            if not measured or any(value is None for value in deltas.values()):
                blockers.append("difficult_stratum_human_reference_or_parser_capability_unavailable")
            if not improvement_ok and measured:
                blockers.append("difficult_page_improvement_gate_not_met")
            if not regression_ok and measured:
                blockers.append("difficult_stratum_regression_gate_not_met")
            if native_delta is None:
                blockers.append("native_text_reference_unavailable")
        else:
            gates["baseline_comparison"] = {"status": "blocked"}
        if manifest.mode == "synthetic":
            blockers.append("synthetic_fidelity_is_not_educational_evidence")
        failed = any(value["status"] == "failed" for value in gates.values())
        blocked = bool(blockers) or any(value["status"] == "blocked" for value in gates.values())
        decision = "REJECT" if failed else "BLOCKED" if blocked else "ADOPT FOR OFFLINE PREPARATION"
        rationale = "Parser decision applies to offline preparation only; runtime activation remains disabled."

    if manifest.mode == "real":
        _revalidate_inventory_inputs(manifest, source_root, packages, rights_manifest_path,
                                     page_review_manifest_path)
    identity = {"manifest_sha256": manifest.inventory_sha256,
                "reference_manifest_sha256": references.manifest_sha256,
                "reference_origin": references.reference_origin, "parser": parser,
                "baseline_parser": baseline_name, "implementation_sha256": manifest.implementation_sha256,
                "candidate_page_metrics_sha256": digest_json(candidate_rows),
                "baseline_aggregate_sha256": digest_json(baseline) if baseline else None}
    variant = digest_json(identity)
    lock.bind_inputs("validate", {"stage": "fidelity", **identity}, variant=variant)
    report = {"schema_version": 1, "status": "complete", "mode": manifest.mode,
              "input_identity": identity, "candidate": {"parser": parser, "aggregate": candidate},
              "baseline": {"parser": baseline_name, "aggregate": baseline,
                           "network_isolation": baseline_network},
              "network_isolation": candidate_network, "gates": gates,
              "candidate_decision": decision, "activation": "disabled", "rationale": rationale,
              "blockers": sorted(set(blockers))}
    lock.save_artifact(f"fidelity/{parser}/{variant}.json", canonical_json_bytes(report))
    lock.update(phase="validate", status="passed", fidelity_variant=variant,
                fidelity_decision=decision, fidelity_gates=gates)
    return report


def _synthetic_vector(text: str, dimensions: int = 16) -> list[float]:
    """Deterministic test-only hash projection; never a curriculum embedding."""
    import re

    vector = [0.0] * dimensions
    for token in re.findall(r"[^\W_]+(?:[.-][^\W_]+)*", text.casefold(), flags=re.UNICODE):
        digest = sha256(token.encode()).digest()
        slot = int.from_bytes(digest[:4], "big") % dimensions
        vector[slot] += 1.0 if digest[4] % 2 else -1.0
    return vector if any(vector) else [1.0] + [0.0] * (dimensions - 1)


def _synthetic_label_set(manifest: BenchmarkManifest) -> dict:
    source = manifest.sources[0]
    cases = [
        {"id": "synthetic-photosynthesis", "split": "development", "source_group": source.source_sha256,
         "category": "conceptual", "query": "photosynthesis chlorophyll", "subject": "Science", "grade": "Grade 8",
         "fingerprint": source.package_fingerprint, "limit": 5,
         "relevant": [{"fingerprint": source.package_fingerprint, "pdf_page": 1, "relevance_grade": 3}]},
        {"id": "synthetic-gravity", "split": "development", "source_group": source.source_sha256,
         "category": "conceptual", "query": "gravity force mass", "subject": "Science", "grade": "Grade 8",
         "fingerprint": source.package_fingerprint, "limit": 5,
         "relevant": [{"fingerprint": source.package_fingerprint, "pdf_page": 2, "relevance_grade": 3}]},
        {"id": "synthetic-visual", "split": "heldout", "source_group": source.source_sha256,
         "category": "visual", "query": "triangle area base height", "subject": "Science", "grade": "Grade 8",
         "fingerprint": source.package_fingerprint, "limit": 5,
         "relevant": [{"fingerprint": source.package_fingerprint, "pdf_page": 3,
                                      "figure_id": "synthetic-figure-3", "relevance_grade": 3}]},
        {"id": "synthetic-empty", "split": "heldout", "source_group": source.source_sha256,
         "category": "missing_or_wrong_scope", "query": "unseen synthetic concept", "subject": "Science",
         "grade": "Grade 8", "limit": 5, "relevant": []},
    ]
    base = {"schema_version": 1, "benchmark_sha256": manifest.inventory_sha256,
            "label_origin": "synthetic_fixture_not_educator_labels", "critical_strata": [], "cases": cases}
    return base | {"labels_sha256": digest_json(base)}


def _load_label_set(path: Path, manifest: BenchmarkManifest, *, minimum: bool, split: str,
                    unblind_heldout: bool, require_frozen: bool | None = None) -> dict:
    _reject_repo_path(path)
    path = _private_regular_file(path, max_bytes=2 * 1024 * 1024)
    payload = read_json(path, max_bytes=2 * 1024 * 1024)
    if not isinstance(payload, dict) or payload.get("schema_version") != 1 or payload.get("benchmark_sha256") != manifest.inventory_sha256:
        raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Labels do not match the frozen inventory digest.")
    cases = payload.get("cases")
    if not isinstance(cases, list) or not cases:
        raise BenchmarkFailure("BENCHMARK_INPUT_MISSING", "blocked", "Label set contains no cases.")
    envelope_keys = {"labels_sha256", "frozen_at", "input_file_sha256", "run_id"}
    base = {key: value for key, value in payload.items() if key not in envelope_keys}
    if payload.get("labels_sha256") != digest_json(base):
        raise BenchmarkFailure("BENCHMARK_CHECKPOINT_INVALID", "failed", "Frozen label digest is invalid.")
    if minimum and require_frozen is not False:
        if (payload.get("run_id") != manifest.run_id
                or not isinstance(payload.get("input_file_sha256"), str)
                or len(payload["input_file_sha256"]) != 64
                or any(char not in "0123456789abcdef" for char in payload["input_file_sha256"])
                or not isinstance(payload.get("frozen_at"), str)):
            raise BenchmarkFailure("BENCHMARK_CHECKPOINT_INVALID", "failed", "Real evaluation requires the frozen label artifact for this exact run.")
        try:
            datetime.fromisoformat(payload["frozen_at"])
        except ValueError:
            raise BenchmarkFailure("BENCHMARK_CHECKPOINT_INVALID", "failed", "Frozen-label timestamp is invalid.") from None
    case_ids = [case.get("id") for case in cases if isinstance(case, dict)]
    if len(case_ids) != len(cases) or len(case_ids) != len(set(case_ids)):
        raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Label case identities are missing or duplicated.")
    critical_strata = payload.get("critical_strata")
    if minimum and (not isinstance(critical_strata, list) or not critical_strata
                    or len(critical_strata) > 20
                    or any(not isinstance(item, str) or not item for item in critical_strata)
                    or len(set(critical_strata)) != len(critical_strata)):
        raise BenchmarkFailure("BENCHMARK_GATE_FAILED", "blocked", "Independent labels must predeclare critical strata before scoring.")
    case_categories = {case.get("category") for case in cases
                       if isinstance(case, dict) and isinstance(case.get("category"), str)}
    if minimum and not set(critical_strata) <= case_categories:
        raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "A declared critical stratum is not represented by the frozen labels.")
    if any(case.get("split") not in {"development", "heldout"} or not isinstance(case.get("source_group"), str)
           or not case.get("source_group") for case in cases):
        raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Every educator case needs a frozen split and source group.")
    if any(not isinstance(label, dict) or type(label.get("relevance_grade", 1)) is not int
           or not 1 <= label.get("relevance_grade", 1) <= 3
           for case in cases for label in case.get("relevant", [])):
        raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Relevance grades must be educator-supplied integers from 1 to 3.")
    for case in cases:
        if "authorization_adversary" in case and type(case["authorization_adversary"]) is not bool:
            raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Authorization-adversary labels must be boolean.")
        if case.get("authorization_adversary") and case.get("relevant"):
            raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Authorization-adversary cases must have expected-empty labels.")
        if case.get("authorization_adversary") and case.get("scope_denial_reason") not in {
            "wrong_subject", "wrong_grade", "outside_launch_subject", "unknown_or_unreleased_version",
        }:
            raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Authorization-adversary cases need an explicit supported scope-denial reason.")
        if not case.get("authorization_adversary") and case.get("scope_denial_reason") is not None:
            raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Scope-denial reasons are reserved for authorization adversaries.")
    source_group_to_digest = {}
    for source in manifest.sources:
        source_group_to_digest[source.source_sha256] = source.source_sha256
        source_group_to_digest[source.package_fingerprint] = source.source_sha256
    if any(case["source_group"] not in source_group_to_digest for case in cases):
        raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed",
                               "Label source groups must resolve to frozen source SHA-256 identities.")
    if minimum:
        dev = [case for case in cases if case.get("split") == "development"]
        held = [case for case in cases if case.get("split") == "heldout"]
        if len(cases) < 200 or len(dev) < 100 or len(held) < 100:
            raise BenchmarkFailure("BENCHMARK_GATE_FAILED", "blocked", "Independent labels require at least 100 development and 100 held-out cases.")
        dev_sources = {source_group_to_digest[case["source_group"]] for case in dev}
        held_sources = {source_group_to_digest[case["source_group"]] for case in held}
        if not dev_sources.isdisjoint(held_sources):
            raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Development and held-out source groups overlap.")
        if payload.get("label_origin") != "independent_educator_review":
            raise BenchmarkFailure("BENCHMARK_GATE_FAILED", "blocked", "Real acceptance requires independently supplied educator labels.")
        for split_name in ("development", "heldout"):
            for stratum in critical_strata:
                count = sum(case.get("split") == split_name and case.get("category") == stratum
                            and bool(case.get("relevant")) for case in cases)
                if count < 10:
                    raise BenchmarkFailure("BENCHMARK_GATE_FAILED", "blocked", "Each declared critical stratum needs at least ten answerable cases in both frozen splits.")
    if split == "heldout" and not unblind_heldout:
        raise BenchmarkFailure("BENCHMARK_GATE_FAILED", "blocked", "Held-out labels remain blinded until explicit unblinding.")
    selected = [case for case in cases if case.get("split") == split]
    if not selected:
        raise BenchmarkFailure("BENCHMARK_INPUT_MISSING", "blocked", "Selected label split is empty.")
    # Real educator labels are validated with the existing evaluator's exact
    # schema. Synthetic fixtures intentionally avoid importing the application
    # graph, which requires runtime authentication configuration.
    if minimum:
        from scripts.studytomy_syllabus_evaluation import Benchmark

        api_cases = []
        for case in selected:
            api_case = {key: value for key, value in case.items()
                        if key in {"id", "category", "query", "subject", "grade", "source_version_uuid", "limit",
                                   "selected_curriculum_uuid", "answer_key"}}
            api_case["relevant"] = [
                {key: label[key] for key in ("fingerprint", "version_uuid", "pdf_page", "figure_id") if key in label}
                for label in case.get("relevant", [])
            ]
            api_cases.append(api_case)
        try:
            Benchmark.model_validate({"schema_version": 1, "cases": api_cases})
        except ValidationError:
            raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Label cases do not satisfy the existing schema-1 evidence contract.") from None
    source_groups = set(source_group_to_digest)
    for case in selected:
        group = case["source_group"]
        matched_sources = [source for source in manifest.sources
                           if group in {source.source_sha256, source.package_fingerprint}]
        if len(matched_sources) != 1:
            raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Label source group is outside the frozen inventory.")
        for label in case.get("relevant", []):
            identity = label.get("fingerprint") or label.get("version_uuid")
            if label.get("fingerprint") and label["fingerprint"] not in source_groups:
                raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Evidence label fingerprint is outside the frozen inventory.")
            if label.get("version_uuid") and case.get("source_version_uuid") != label["version_uuid"]:
                raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Evidence label source version differs from its case scope.")
            if identity is None:
                raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Evidence label lacks an immutable source identity.")
            source_id = matched_sources[0].source_id
            if not any(page.source_id == source_id and page.physical_page == label["pdf_page"]
                       for page in manifest.selected_pages):
                raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Evidence page is outside the frozen physical-page sample.")
    return {"payload": payload, "cases": selected}


def _retrieve_synthetic(lock: RunLock, manifest: BenchmarkManifest, parser: str, chunker: str) -> None:
    lock.bind_inputs("index", {"manifest_sha256": manifest.inventory_sha256,
                                "parser": parser, "chunker": chunker,
                                "embedding": "synthetic-hash-only",
                                "implementation_sha256": manifest.implementation_sha256})
    chunk_bytes = lock.load_artifact(f"chunk/{parser}/{chunker}.json")
    if chunk_bytes is None:
        raise BenchmarkFailure("BENCHMARK_INPUT_MISSING", "blocked", "Chunk candidate is not sealed.")
    chunk_payload = json.loads(chunk_bytes)
    labels = _synthetic_label_set(manifest)
    source = manifest.sources[0]
    rows = []
    for chunk in chunk_payload["chunks"]:
        chunk["embedding_space"] = "synthetic-hash-only"
        chunk["embedding"] = _synthetic_vector(chunk["text"])
        chunk["fingerprint"] = source.package_fingerprint
        rows.append(chunk)
    all_rankings = {}
    for case in labels["cases"]:
        rankings = rank_fixture(rows, case["query"], _synthetic_vector(case["query"]), top_k=10)
        for arm, rows_for_case in rankings.items():
            all_rankings.setdefault(arm, {})[case["id"]] = [
                {"source_id": row["source_id"], "fingerprint": row["fingerprint"],
                 "physical_page": row["physical_page"], "chunk_index": row["chunk_index"],
                 "chunk_id": row["chunk_id"], "figure_ids": row["figure_ids"], "authorized": True}
                for row in rows_for_case
            ]
    payload = {
        "schema_version": 1, "mode": "synthetic_only", "manifest_sha256": manifest.inventory_sha256,
        "labels_sha256": labels["labels_sha256"], "embedding": "deterministic hash fixture; not a model",
        "arms": {"A_current_runtime_baseline": {"status": "not_run", "reason": "no application API/database was used"},
                 "B_exact_cosine": {"status": "synthetic_fixture", "rows": all_rankings.get("B_exact_cosine", {})},
                 "C_filtered_hnsw_off": {"status": "not_run", "reason": "PostgreSQL 19 is required"},
                 "D_filtered_hnsw_strict": {"status": "not_run", "reason": "PostgreSQL 19 is required"},
                 "E_simple_lexical": {"status": "synthetic_fixture", "rows": all_rankings.get("E_simple_lexical", {})},
                 "F_rrf": {"status": "synthetic_fixture", "rows": all_rankings.get("F_rrf", {})},
                 "G_local_cross_encoder": {"status": "blocked", "reason": "No pinned, license-reviewed local model was supplied"}},
    }
    lock.save_artifact(f"retrieve/{parser}/{chunker}.json", canonical_json_bytes(payload))
    lock.save_artifact("synthetic/labels.json", canonical_json_bytes(labels))
    lock.update(phase="validate", status="passed", retrieval_mode="synthetic_only",
                retrieval_artifact_sha256=digest_json(payload))


def _compare(lock: RunLock, manifest: BenchmarkManifest, parser: str, chunker: str,
             labels_path: Path | None, split: str, unblind_heldout: bool,
             variant_id: str | None = None) -> dict:
    if manifest.mode == "synthetic":
        retrieval_name = f"retrieve/{parser}/{chunker}.json"
    else:
        prefix = f"retrieve/{parser}/{chunker}-{split}-"
        available = sorted(name for name in lock.journal().get("artifacts", {})
                           if name.startswith(prefix) and name.endswith(".json"))
        if variant_id is not None:
            if len(variant_id) != 64 or any(char not in "0123456789abcdef" for char in variant_id):
                raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Retrieval variant ID must be a SHA-256 digest.")
            retrieval_name = f"{prefix}{variant_id}.json"
        elif len(available) == 1:
            retrieval_name = available[0]
        elif not available:
            raise BenchmarkFailure("BENCHMARK_INPUT_MISSING", "blocked", "No retrieval candidate exists for this split.")
        else:
            raise BenchmarkFailure("BENCHMARK_INPUT_MISSING", "blocked", "Multiple retrieval candidates exist; provide --variant.")
    ranking_raw = lock.load_artifact(retrieval_name)
    if ranking_raw is None:
        raise BenchmarkFailure("BENCHMARK_INPUT_MISSING", "blocked", "Retrieval stage has not produced a candidate artifact.")
    ranking_payload = json.loads(ranking_raw)
    synthetic = manifest.mode == "synthetic"
    label_path = labels_path or (lock.run_dir / "synthetic" / "labels.json")
    labels = _load_label_set(label_path, manifest, minimum=not synthetic, split=split,
                             unblind_heldout=unblind_heldout)
    if split == "heldout":
        development_paths = [name for name in lock.journal().get("artifacts", {})
                             if name.startswith(f"compare/{parser}/{chunker}-development-") and name.endswith(".json")]
        development_seen = False
        for name in development_paths:
            raw_development = lock.load_artifact(name)
            try:
                development = json.loads(raw_development) if raw_development else {}
            except (TypeError, json.JSONDecodeError):
                continue
            if (development.get("manifest_sha256") == manifest.inventory_sha256
                    and development.get("labels_sha256") == labels["payload"]["labels_sha256"]
                    and development.get("database_snapshot_sha256") == ranking_payload.get("database_snapshot_sha256")
                    and development.get("parser") == parser and development.get("chunker") == chunker):
                development_seen = True
                break
        if not development_seen:
            raise BenchmarkFailure("BENCHMARK_GATE_FAILED", "blocked", "A matching development comparison is required before held-out unblinding.")
    if not synthetic and (ranking_payload.get("labels_sha256") != labels["payload"].get("labels_sha256")
                          or ranking_payload.get("labels_split") != split):
        raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Retrieval results do not match the frozen label split.")
    compare_inputs = {
        "manifest_sha256": manifest.inventory_sha256,
        "retrieval_artifact_sha256": digest_bytes(ranking_raw),
        "database_snapshot_sha256": ranking_payload.get("database_snapshot_sha256"),
        "labels_sha256": labels["payload"]["labels_sha256"], "split": split,
        "heldout_unblinded": bool(split == "heldout" and unblind_heldout),
        "parser": parser, "chunker": chunker,
        "implementation_sha256": manifest.implementation_sha256,
    }
    compare_variant = digest_json(compare_inputs)
    lock.bind_inputs("validate", {"stage": "compare", **compare_inputs}, variant=compare_variant)
    if not synthetic and ranking_payload.get("mode") == "synthetic_only":
        raise BenchmarkFailure("BENCHMARK_SCOPE_VIOLATION", "blocked", "Synthetic rankings cannot be scored as real curriculum evidence.")
    ranking_arms = {}
    for arm, item in ranking_payload.get("arms", {}).items():
        if item.get("status") in {"synthetic_fixture", "complete"}:
            ranking_arms[arm] = item.get("rows", {})
    identity_snapshots = ranking_payload.get("identity_snapshots_by_version", {})
    snapshots_by_fingerprint = ranking_payload.get("identity_snapshots_by_fingerprint", {})
    scoring_cases = []
    for case in labels["cases"]:
        scoped = dict(case)
        category = case.get("category")
        scoped["critical_strata"] = ([category]
                                     if category in labels["payload"].get("critical_strata", []) else [])
        versions = set(case.get("allowed_source_version_uuids", []))
        if case.get("source_version_uuid"):
            versions.add(case["source_version_uuid"])
        versions.update(label["version_uuid"] for label in case.get("relevant", [])
                        if label.get("version_uuid"))
        fingerprints = set(case.get("allowed_fingerprints", []))
        if case.get("fingerprint"):
            fingerprints.add(case["fingerprint"])
        fingerprints.update(label["fingerprint"] for label in case.get("relevant", [])
                            if label.get("fingerprint"))
        scoped["allowed_source_version_uuids"] = sorted(versions)
        scoped["allowed_fingerprints"] = sorted(fingerprints)
        scoped["allowed_identity_snapshot_sha256"] = sorted({
            identity_snapshots.get(version) for version in versions if identity_snapshots.get(version)
        } | {
            snapshots_by_fingerprint.get(fingerprint) for fingerprint in fingerprints
            if snapshots_by_fingerprint.get(fingerprint)
        })
        scoring_cases.append(scoped)
    scored = score_rankings(scoring_cases, ranking_arms)
    baseline_metrics = scored.get("arms", {}).get("A_matched", {}).get("metrics")
    decisions = {}
    gate_evidence = ranking_payload.get("gate_evidence", {})
    if not isinstance(gate_evidence, dict):
        gate_evidence = {}
    # label_origin and critical_strata in the label file are declarations, not
    # independent review receipts. Missing owner-supplied verification must
    # remain a blocker rather than being upgraded to a passing gate here.
    for arm, score in scored.get("arms", {}).items():
        metrics = dict(score.get("metrics", {}))
        latency_rows = ranking_payload.get("arms", {}).get(arm, {}).get("timing_samples_ms", [])
        if latency_rows:
            samples = sorted(float(value) for group in latency_rows for value in group)
            if samples and all(__import__("math").isfinite(value) and value >= 0 for value in samples):
                metrics["ranking_p95_ms"] = samples[min(len(samples) - 1, math.ceil(0.95 * len(samples)) - 1)]
        decisions[arm] = apply_gates(
            metrics, evidence=gate_evidence,
            baseline_metrics=baseline_metrics if arm != "A_matched" else None,
        )
    for candidate in ("B_exact_cosine", "C_filtered_hnsw_off", "D_filtered_hnsw_strict",
                      "E_postgres_simple_fts", "F_rrf", "G_local_cross_encoder"):
        decisions.setdefault(candidate, {"decision": "BLOCKED", "activation": "disabled",
                                          "blockers": ["candidate_arm_not_measured"]})
    if synthetic:
        decisions = {arm: {"decision": "BLOCKED", "activation": "disabled",
                           "blockers": ["synthetic_fixture_is_not_educational_or_security_evidence"]}
                     for arm in decisions}
    summary = {
        "schema_version": 1, "mode": "synthetic_only" if synthetic else "real_corpus",
        "parser": parser, "chunker": chunker, "split": split,
        "compare_variant": compare_variant,
        "database_snapshot_sha256": ranking_payload.get("database_snapshot_sha256"),
        "manifest_sha256": manifest.inventory_sha256, "labels_sha256": labels["payload"]["labels_sha256"],
        "labels_split": split, "heldout_unblinded": split == "heldout" and unblind_heldout,
        "retrieval_artifact_sha256": digest_json(ranking_payload), "scores": scored,
        "candidate_decisions": decisions,
        "decision": {"decision": "BLOCKED", "activation": "disabled",
                     "blockers": ["candidate-specific evidence gates remain incomplete"]},
        "runtime_activation": "disabled; separate authorization required",
    }
    lock.save_artifact(f"compare/{parser}/{chunker}-{split}-{compare_variant}.json", canonical_json_bytes(summary))
    terminal = split == "heldout"
    lock.update(phase="complete" if terminal else "validate",
                status="complete" if terminal else "passed",
                comparison_sha256=digest_json(summary), decision=summary["decision"])
    return summary


def _validated_test_database_url(raw: str):
    try:
        from sqlalchemy.engine import make_url

        url = make_url(raw)
    except Exception:
        raise BenchmarkFailure("BENCHMARK_ENV_UNAVAILABLE", "blocked", "Disposable database URL is invalid.") from None
    host = (url.host or "").rstrip(".").lower()
    loopback = host == "localhost"
    if not loopback:
        try:
            loopback = ipaddress.ip_address(host).is_loopback
        except ValueError:
            loopback = False
    if (url.get_backend_name() != "postgresql" or not loopback or not url.database
            or not url.database.lower().endswith("_test")
            or {key.lower() for key in url.query} & {"host", "hostaddr", "service"}):
        raise BenchmarkFailure("BENCHMARK_SCOPE_VIOLATION", "blocked", "Only loopback PostgreSQL databases ending in _test are accepted.")
    return url.set(drivername="postgresql+asyncpg")


def _result_row(row: dict, *, expected_chunk: dict, version_uuid: str, fingerprint: str,
                identity_snapshot_sha256: str, figure_ids: list[str],
                page_figure_ids: list[str]) -> dict:
    """Normalize a candidate only after matching it to its frozen chunk identity."""
    returned_version = str(row.get("source_version_id") or "")
    returned_chunk_id = str(row.get("chunk_id") or "")
    try:
        page = int(row["physical_page"])
        chunk_index = int(row["chunk_index"])
    except (KeyError, TypeError, ValueError):
        page, chunk_index = -1, -1
    returned_text = row.get("chunk_text")
    expected_text = expected_chunk.get("text")
    text_sha256 = digest_bytes(returned_text.encode("utf-8")) if isinstance(returned_text, str) else None
    expected_text_sha256 = digest_bytes(expected_text.encode("utf-8")) if isinstance(expected_text, str) else None
    figure_lists_valid = (
        isinstance(figure_ids, list) and all(isinstance(item, str) for item in figure_ids)
        and len(figure_ids) == len(set(figure_ids))
        and isinstance(page_figure_ids, list) and all(isinstance(item, str) for item in page_figure_ids)
        and len(page_figure_ids) == len(set(page_figure_ids))
        and set(figure_ids) <= set(page_figure_ids)
    )
    if (returned_version != version_uuid or returned_chunk_id != str(expected_chunk.get("chunk_id"))
            or page != expected_chunk.get("physical_page") or chunk_index != expected_chunk.get("chunk_index")
            or not isinstance(returned_text, str) or returned_text != expected_text
            or text_sha256 != expected_text_sha256 or not _is_sha256(identity_snapshot_sha256)
            or not figure_lists_valid):
        raise BenchmarkFailure("BENCHMARK_SCOPE_VIOLATION", "failed",
                               "A ranked row did not match its frozen source, page, chunk, and text identity.")
    return {
        "source_id": version_uuid, "version_uuid": version_uuid, "fingerprint": fingerprint,
        "physical_page": page, "chunk_index": chunk_index, "chunk_id": returned_chunk_id,
        "figure_ids": list(figure_ids), "page_figure_ids": list(page_figure_ids),
        "figure_association_verified": bool(figure_ids),
        "figure_page_provenance_verified": True, "text_sha256": text_sha256,
        "identity_snapshot_sha256": identity_snapshot_sha256,
        "authorized": True, "authorization_verified": True, "identity_verified": True,
    }


def _is_sha256(value: Any) -> bool:
    return isinstance(value, str) and len(value) == 64 and all(
        character in "0123456789abcdef" for character in value
    )


async def _resolve_benchmark_staff_scope(session, org_uuid: str, actor_uuid: str):
    """Resolve actual mapped identity rows; return no principal for ambiguous IDs."""
    from sqlmodel import select

    from src.db.organizations import Organization
    from src.db.users import PublicUser, User

    orgs = (await session.exec(
        select(Organization).where(Organization.org_uuid == org_uuid).limit(2)
    )).all()
    users = (await session.exec(
        select(User).where(User.user_uuid == actor_uuid).limit(2)
    )).all()
    if (len(orgs) != 1 or len(users) != 1 or users[0].user_uuid != actor_uuid
            or users[0].id is None):
        raise BenchmarkFailure("BENCHMARK_SCOPE_VIOLATION", "blocked",
                               "Authorized local organization or staff identity was not found.")
    try:
        actor = PublicUser.model_validate(users[0], from_attributes=True)
    except (ValidationError, TypeError, ValueError):
        raise BenchmarkFailure("BENCHMARK_SCOPE_VIOLATION", "blocked",
                               "Authorized local staff identity is invalid.") from None
    return orgs[0], actor


def _identity_snapshot_digest(org, version, source, permissions: frozenset[str]) -> str:
    return digest_json({
        "organization_scope_sha256": digest_bytes(org.org_uuid.encode("utf-8")),
        "version_uuid": version.version_uuid,
        "version_id": version.id,
        "package_fingerprint": version.package_fingerprint,
        "source_sha256": source.source_sha256,
        "content_sha256": version.content_sha256,
        "rights_reference_sha256": digest_bytes((version.rights_reference or "").encode("utf-8")),
        "rights_status": version.rights_status,
        "ingestion_status": version.ingestion_status,
        "review_status": version.review_status,
        "jurisdiction": version.jurisdiction,
        "grade": version.grade,
        "subject": version.subject,
        "language": version.language,
        "edition": version.syllabus_edition,
        "cohort": version.effective_cohort,
        "permitted_uses": sorted(permissions),
    })


def _require_local_embedding_identity() -> tuple[str, dict]:
    """Resolve the exact local model space before any baseline or candidate query."""
    if os.environ.get("HF_HUB_OFFLINE") != "1":
        raise BenchmarkFailure("BENCHMARK_ENV_UNAVAILABLE", "blocked",
                               "HF_HUB_OFFLINE=1 is required for private benchmark embeddings.")
    expected_model = os.environ.get("LEARNHOUSE_AI_EMBEDDING_MODEL", "").strip()
    revision = os.environ.get("LEARNHOUSE_AI_EMBEDDING_MODEL_REVISION", "").strip()
    model_path = os.environ.get("LEARNHOUSE_AI_EMBEDDING_LOCAL_MODEL_PATH", "").strip()
    if not expected_model or not revision or not Path(model_path).is_absolute():
        raise BenchmarkFailure("BENCHMARK_ENV_UNAVAILABLE", "blocked",
                               "The pinned local embedding model, revision, and absolute artifact path are required.")
    try:
        from src.services.ai.llm.embeddings import (
            DEFAULT_EMBEDDING_DIMENSIONS, LOCAL_EMBEDDING_PROVIDER, embedding_provenance,
        )

        space, provenance = embedding_provenance()
    except Exception:
        raise BenchmarkFailure("BENCHMARK_ENV_UNAVAILABLE", "blocked",
                               "The configured local embedding artifact could not be verified.") from None
    if (provenance.get("provider") != LOCAL_EMBEDDING_PROVIDER
            or provenance.get("dimensions") != DEFAULT_EMBEDDING_DIMENSIONS
            or provenance.get("dimensions") != 768
            or provenance.get("model") != expected_model
            or provenance.get("model_revision") != revision
            or not _is_sha256(provenance.get("artifacts_sha256"))
            or not _is_sha256(space)):
        raise BenchmarkFailure("BENCHMARK_ENV_UNAVAILABLE", "blocked",
                               "Embedding provider, model revision, artifact digest, or 768-dimensional space is incompatible.")
    return space, provenance


def _validate_chunk_candidate(chunk_bytes: bytes, manifest: BenchmarkManifest, parser: str,
                             chunker: str) -> list[dict]:
    try:
        payload = json.loads(chunk_bytes)
    except (UnicodeDecodeError, json.JSONDecodeError):
        raise BenchmarkFailure("BENCHMARK_CHECKPOINT_INVALID", "failed", "Chunk candidate JSON is malformed.") from None
    if (not isinstance(payload, dict) or payload.get("schema_version") != 1
            or payload.get("manifest_sha256") != manifest.inventory_sha256
            or payload.get("parser") != parser or payload.get("chunker") != chunker
            or not isinstance(payload.get("chunks"), list)):
        raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Chunk candidate identity differs from the frozen run.")
    sources = {item.source_id: item for item in manifest.sources}
    page_ids = {(item.source_id, item.physical_page) for item in manifest.selected_pages}
    page_by_identity = {(item.source_id, item.physical_page): item for item in manifest.selected_pages}
    seen_ids = set()
    rows = []
    try:
        for raw in payload["chunks"]:
            row = ChunkRecord.model_validate(raw).model_dump(mode="json")
            source = sources.get(row["source_id"])
            source_page = page_by_identity.get((row["source_id"], row["physical_page"]))
            if (source is None or row["fingerprint"] != source.package_fingerprint
                    or (row["source_id"], row["physical_page"]) not in page_ids
                    or row["chunk_id"] in seen_ids or row["authorized"] is not True
                    or source_page is None or len(row["figure_ids"]) != len(set(row["figure_ids"]))
                    or not set(row["figure_ids"]) <= set(source_page.figure_ids)):
                raise ValueError("candidate scope")
            seen_ids.add(row["chunk_id"])
            rows.append(row)
    except (ValidationError, ValueError, TypeError):
        raise BenchmarkFailure("BENCHMARK_SCOPE_VIOLATION", "failed", "Chunk candidate has an invalid locator, source, or authorization marker.") from None
    if not rows or len(rows) > 100_000:
        raise BenchmarkFailure("BENCHMARK_INPUT_MISSING", "blocked", "Chunk candidate is empty or exceeds the bounded row count.")
    return rows


async def _retrieve_real_async(lock: RunLock, manifest: BenchmarkManifest, parser: str, chunker: str,
                               chunk_bytes: bytes, label_cases: list[dict], rights_path: Path,
                               org_uuid: str, actor_uuid: str, raw_database_url: str,
                               expected_embedding_identity: dict, variant_inputs: dict) -> dict:
    from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine
    from sqlmodel import select
    from sqlmodel.ext.asyncio.session import AsyncSession

    from src.db.studytomy.syllabus import StudySyllabusChunk, StudySyllabusSourceVersion
    from src.services.studytomy.syllabus_library import (
        _current_package_permissions, require_source_manager,
    )
    from src.services.ai.llm.embeddings import embed_documents, embed_query
    from src.services.studytomy.syllabus_package_import import PrivatePackageSearch, search_private_packages
    from scripts.studytomy_rag_benchmark_retrieval import (
        create_temporary_relation, postgres_rank_case, temporary_relation_sizes,
        validate_benchmark_database,
    )

    rights = _revalidate_rights(manifest, rights_path)
    chunks = _validate_chunk_candidate(chunk_bytes, manifest, parser, chunker)
    url = _validated_test_database_url(raw_database_url)
    engine = create_async_engine(url, pool_size=1, max_overflow=0)
    session_factory = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    org_scope = digest_bytes(org_uuid.encode())
    try:
        async with engine.connect() as preflight_connection:
            database_info = await preflight_connection.run_sync(validate_benchmark_database)
            await preflight_connection.rollback()
        async with session_factory() as session:
            org, actor = await _resolve_benchmark_staff_scope(session, org_uuid, actor_uuid)
            await require_source_manager(session, org, actor, mode="view")
            current_permissions = await _current_package_permissions(session, org)
            space, provenance = _require_local_embedding_identity()
            if (space != expected_embedding_identity.get("space_sha256")
                    or digest_json(provenance) != expected_embedding_identity.get("provenance_sha256")):
                raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed",
                                       "Embedding provenance changed after the run inputs were frozen.")
            fingerprints = sorted({row["fingerprint"] for row in chunks})
            versions = (await session.exec(select(StudySyllabusSourceVersion).where(
                StudySyllabusSourceVersion.org_id == org.id,
                StudySyllabusSourceVersion.package_fingerprint.in_(fingerprints),
                StudySyllabusSourceVersion.ingestion_status == "ready",
                StudySyllabusSourceVersion.review_status.in_(("pending_review", "approved")),
            ).order_by(StudySyllabusSourceVersion.version_number.desc(), StudySyllabusSourceVersion.id))).all()
            version_by_fingerprint = {}
            for version in versions:
                if version.package_fingerprint in version_by_fingerprint:
                    continue
                version_by_fingerprint[version.package_fingerprint] = version
            page_sample = {(item.source_id, item.physical_page): item for item in manifest.selected_pages}
            source_by_id = {item.source_id: item for item in manifest.sources}
            source_versions = {}
            identity_snapshots_by_version = {}
            for source in manifest.sources:
                version = version_by_fingerprint.get(source.package_fingerprint)
                if version is None:
                    continue
                version_source_sha = version.package_metadata.get("manifest", {}).get("source_sha256")
                if version_source_sha != source.source_sha256 or source.source_sha256 not in rights:
                    raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Catalog version differs from the rights-verified source snapshot.")
                if (version.subject or "").casefold() != (source.subject or "").casefold() or (
                    version.grade or "").casefold() != (source.grade or "").casefold() or (
                    version.language or "").casefold() != (source.language or "").casefold() or (
                    version.syllabus_edition or "").casefold() != (source.edition or "").casefold() or (
                    version.effective_cohort or "").casefold() != (source.cohort or "").casefold():
                    raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Catalog curriculum metadata differs from the frozen source manifest.")
                permission_key = (version.package_fingerprint or "", version.rights_reference)
                current_uses = current_permissions.get(permission_key, frozenset())
                if (version.rights_status != "verified_permitted" or not version.rights_reference.strip()
                        or not {"local_processing", "retrieval"} <= set(rights[source.source_sha256].permitted_uses)
                        or not {"local_processing", "retrieval"} <= set(current_uses)):
                    continue
                source_versions[source.source_id] = version
                identity_snapshots_by_version[version.version_uuid] = _identity_snapshot_digest(
                    org, version, source, current_uses,
                )
            if not source_versions:
                raise BenchmarkFailure("BENCHMARK_INPUT_MISSING", "blocked", "No selected source package exists in the disposable catalog copy.")

            baselines: dict[str, list[dict]] = {}
            baseline_latencies: dict[str, dict[str, float]] = {}
            baseline_timing_samples: dict[str, list[float]] = {}
            denied_cases: dict[str, str] = {}
            labels_by_case = {}
            all_rows = []
            baseline_catalog_chunks = {}
            version_by_uuid = {version.version_uuid: version for version in source_versions.values()}
            sampled_pages_by_source: dict[str, list[int]] = defaultdict(list)
            for source_id, physical_page in sorted(page_sample):
                sampled_pages_by_source[source_id].append(physical_page)
            catalog_snapshot_rows = []
            for source_id, version in sorted(source_versions.items()):
                sampled_pages = sampled_pages_by_source.get(source_id, [])
                catalog_chunks = (await session.exec(select(StudySyllabusChunk).where(
                    StudySyllabusChunk.org_id == org.id,
                    StudySyllabusChunk.source_version_id == version.id,
                    StudySyllabusChunk.page_number.in_(sampled_pages),
                ).order_by(StudySyllabusChunk.page_number, StudySyllabusChunk.chunk_index))).all() if sampled_pages else []
                locator_map = {}
                for catalog_chunk in catalog_chunks:
                    locator = (version.version_uuid, catalog_chunk.page_number, catalog_chunk.chunk_index)
                    actual_text_sha256 = digest_bytes(catalog_chunk.chunk_text.encode("utf-8"))
                    if actual_text_sha256 != catalog_chunk.text_sha256:
                        raise BenchmarkFailure("BENCHMARK_CHECKPOINT_INVALID", "failed",
                                               "Catalog chunk text does not match its stored checksum.")
                    if locator in locator_map:
                        raise BenchmarkFailure("BENCHMARK_CHECKPOINT_INVALID", "failed",
                                               "Catalog has duplicate source/page/chunk identities.")
                    locator_map[locator] = catalog_chunk
                    catalog_snapshot_rows.append({
                        "version_uuid": version.version_uuid, "chunk_id": str(catalog_chunk.id),
                        "physical_page": catalog_chunk.page_number, "chunk_index": catalog_chunk.chunk_index,
                        "text_sha256": actual_text_sha256, "embedding_space": catalog_chunk.embedding_space,
                    })
                baseline_catalog_chunks[version.version_uuid] = locator_map
            database_snapshot_sha256 = digest_json({
                "database_identity_sha256": variant_inputs["database_identity_sha256"],
                "postgresql": database_info,
                "source_identity_snapshots": identity_snapshots_by_version,
                "selected_pages": sorted({
                    (source_by_id[source_id].source_sha256, source_by_id[source_id].package_fingerprint,
                     physical_page)
                    for source_id, physical_page in page_sample
                }),
                "catalog_chunks": sorted(catalog_snapshot_rows,
                                          key=lambda row: (row["version_uuid"], row["physical_page"],
                                                           row["chunk_index"], row["chunk_id"])),
            })
            bound_variant_inputs = variant_inputs | {"database_snapshot_sha256": database_snapshot_sha256}
            variant = digest_json(bound_variant_inputs)
            common_binding = {
                "manifest_sha256": manifest.inventory_sha256,
                "chunk_artifact_sha256": variant_inputs["chunk_artifact_sha256"],
                "labels_sha256": variant_inputs["labels_sha256"], "split": variant_inputs["split"],
                "rights_manifest_sha256": manifest.rights_manifest_sha256,
                "organization_scope_sha256": digest_bytes(org_uuid.encode()),
                "staff_scope_sha256": digest_bytes(actor_uuid.encode()),
                "database_identity_sha256": variant_inputs["database_identity_sha256"],
                "database_snapshot_sha256": database_snapshot_sha256,
                "embedding_space_sha256": space,
                "embedding_provenance_sha256": digest_json(provenance),
                "variant_inputs": bound_variant_inputs,
                "implementation_sha256": manifest.implementation_sha256,
            }
            lock.bind_inputs("embed", common_binding, variant=variant)
            lock.bind_inputs("index", common_binding, variant=variant)
            if database_info.get("alembic_current_heads") != database_info.get("alembic_expected_heads"):
                raise BenchmarkFailure("BENCHMARK_ENV_UNAVAILABLE", "blocked",
                                       "Disposable database migration heads changed during retrieval preflight.")
            for case in label_cases:
                labels_by_case[case["id"]] = case
                adversary = bool(case.get("authorization_adversary"))
                denial_reason = case.get("scope_denial_reason")
                subject_key = (case.get("subject") or "").casefold().strip()
                normalized_subject = {"mathematics": "maths", "math": "maths"}.get(subject_key, subject_key)
                if normalized_subject not in SUBJECTS:
                    if adversary and denial_reason == "outside_launch_subject":
                        denied_cases[case["id"]] = "outside_launch_subject"
                        baselines[case["id"]] = []
                        continue
                    raise BenchmarkFailure("BENCHMARK_SCOPE_VIOLATION", "blocked", "Benchmark case is outside the three-subject initial scope.")
                version_uuid = case.get("source_version_uuid")
                if not version_uuid:
                    if adversary and denial_reason == "unknown_or_unreleased_version":
                        denied_cases[case["id"]] = "unknown_or_unreleased_version"
                        baselines[case["id"]] = []
                        continue
                    raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Staff case needs one exact source-version scope.")
                version = version_by_uuid.get(version_uuid)
                if version is None:
                    if adversary and denial_reason == "unknown_or_unreleased_version":
                        denied_cases[case["id"]] = "unknown_or_unreleased_version"
                        baselines[case["id"]] = []
                        continue
                    raise BenchmarkFailure("BENCHMARK_SCOPE_VIOLATION", "blocked", "Benchmark case source version is not in the authorized local sample.")
                source = next(item for item in manifest.sources if item.package_fingerprint == version.package_fingerprint)
                if not source.grade or not source.subject or not source.language or not source.edition or not source.cohort:
                    if adversary and denial_reason == "unknown_or_unreleased_version":
                        denied_cases[case["id"]] = "unknown_or_unreleased_version"
                        baselines[case["id"]] = []
                        continue
                    raise BenchmarkFailure("BENCHMARK_GATE_FAILED", "blocked", "Narrow-scope retrieval requires known grade, subject, language, edition, and cohort metadata.")
                subject_mismatch = normalized_subject != source.subject.casefold().strip()
                grade_mismatch = case.get("grade", "").casefold().replace("grade", "").strip() != (source.grade or "").casefold().replace("grade", "").strip()
                if subject_mismatch or grade_mismatch:
                    expected_denial = "wrong_subject" if subject_mismatch else "wrong_grade"
                    if adversary and denial_reason == expected_denial:
                        denied_cases[case["id"]] = expected_denial
                        baselines[case["id"]] = []
                        continue
                    raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Case subject or grade differs from the selected source version.")
                if any((label.get("version_uuid") or version_uuid) != version_uuid for label in case.get("relevant", [])):
                    raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Case labels identify another source version.")
                matching_chunks = [row for row in chunks if row["source_id"] == source.source_id]
                if not matching_chunks:
                    raise BenchmarkFailure("BENCHMARK_INPUT_MISSING", "blocked", "Selected query source has no candidate chunks.")
                # The existing private staff service is the actual current
                # baseline; it checks the same staff capability and RRF path.
                baseline_request = PrivatePackageSearch(
                    query=case["query"], subject=case["subject"], grade=case["grade"],
                    source_version_uuid=version_uuid, limit=10,
                )
                baseline_samples = []
                baseline = []
                for repetition in range(10):
                    started = time.perf_counter()
                    baseline = await search_private_packages(session, org, actor, baseline_request)
                    elapsed_ms = (time.perf_counter() - started) * 1000
                    if repetition >= 5:
                        baseline_samples.append(elapsed_ms)
                normalized_baseline = []
                for result_row in baseline:
                    if (result_row.get("version_uuid") != version_uuid
                            or result_row.get("fingerprint") != source.package_fingerprint):
                        raise BenchmarkFailure("BENCHMARK_SCOPE_VIOLATION", "failed",
                                               "Staff search returned a different source version or package fingerprint.")
                    locator = (version_uuid, int(result_row["pdf_page"]), int(result_row["chunk"]))
                    catalog_chunk = baseline_catalog_chunks[version_uuid].get(locator)
                    sample_page = page_sample.get((source.source_id, locator[1]))
                    if (catalog_chunk is None or sample_page is None
                            or result_row.get("text") != catalog_chunk.chunk_text
                            or result_row.get("figure_ids") != sample_page.figure_ids):
                        raise BenchmarkFailure("BENCHMARK_SCOPE_VIOLATION", "failed",
                                               "Staff result did not match the current sampled catalog chunk and figure provenance.")
                    normalized_baseline.append(_result_row(
                        {"source_version_id": version_uuid, "chunk_id": str(catalog_chunk.id),
                         "physical_page": catalog_chunk.page_number, "chunk_index": catalog_chunk.chunk_index,
                         "chunk_text": result_row["text"]},
                        expected_chunk={"chunk_id": str(catalog_chunk.id), "physical_page": catalog_chunk.page_number,
                                        "chunk_index": catalog_chunk.chunk_index, "text": catalog_chunk.chunk_text},
                        version_uuid=version_uuid, fingerprint=source.package_fingerprint,
                        identity_snapshot_sha256=identity_snapshots_by_version[version_uuid],
                        figure_ids=[], page_figure_ids=sample_page.figure_ids,
                    ))
                baselines[case["id"]] = normalized_baseline
                ordered_baseline_samples = sorted(baseline_samples)
                baseline_timing_samples[case["id"]] = baseline_samples
                baseline_latencies[case["id"]] = {
                    "p50": median(baseline_samples),
                    "p95": ordered_baseline_samples[4], "p99": ordered_baseline_samples[4],
                    "warmup_runs": 5, "timed_runs": 5,
                }

            # Keep only source versions named by cases, and derive page figures
            # from the sealed sample metadata without exposing original bytes.
            eligible_cases = [case for case in label_cases if case["id"] not in denied_cases]
            selected_version_uuids = sorted({case.get("source_version_uuid") for case in eligible_cases})
            if not selected_version_uuids:
                raise BenchmarkFailure("BENCHMARK_GATE_FAILED", "blocked", "Real retrieval has no eligible exact-scope cases.")
            selected_versions = [version_by_uuid[uuid] for uuid in selected_version_uuids]
            page_figures = {}
            candidate_rows_by_id = {}
            for version in selected_versions:
                source = next(item for item in manifest.sources if item.package_fingerprint == version.package_fingerprint)
                for row in chunks:
                    if row["source_id"] != source.source_id:
                        continue
                    sample = page_sample[(source.source_id, row["physical_page"])]
                    candidate_rows_by_id[row["chunk_id"]] = (row, version, source)
                    page_figures[(version.version_uuid, row["physical_page"])] = sample.figure_ids

            input_texts = sorted({row[0]["text"] for row in candidate_rows_by_id.values()})
            vector_by_text = {}
            existing_texts: set[str] = set()
            for version in selected_versions:
                current = (await session.exec(select(StudySyllabusChunk.chunk_text, StudySyllabusChunk.embedding,
                                                     StudySyllabusChunk.embedding_space).where(
                    StudySyllabusChunk.org_id == org.id,
                    StudySyllabusChunk.source_version_id == version.id,
                    StudySyllabusChunk.embedding_space == space,
                ))).all()
                for text_value, vector_value, vector_space in current:
                    candidate_vector = [float(number) for number in vector_value]
                    if (text_value in input_texts and vector_space == space and len(candidate_vector) == 768
                            and all(__import__("math").isfinite(number) for number in candidate_vector)
                            and any(candidate_vector)):
                        vector_by_text[text_value] = candidate_vector
                        existing_texts.add(text_value)
            candidate_metadata = {}
            for chunk_id, (row, version, _source) in candidate_rows_by_id.items():
                candidate_metadata[chunk_id] = {
                    "chunk_id": chunk_id, "org_scope_sha256": org_scope,
                    "source_version_id": version.version_uuid, "physical_page": row["physical_page"],
                    "chunk_index": row["chunk_index"], "text": row["text"],
                    "text_sha256": digest_bytes(row["text"].encode("utf-8")),
                }
            source_version_uuids = {source_id: version.version_uuid
                                    for source_id, version in source_versions.items()}
            missing = [text_value for text_value in input_texts if text_value not in vector_by_text]
            # End all catalog reads before local model work; candidate indexing
            # uses a separate connection and a transaction-local temp relation.
            await session.rollback()
            lock.update(phase="embed", status="running", unique_candidate_texts=len(input_texts),
                        embedding_cache_hits=len(existing_texts), embedding_missing=len(missing))
            embedding_started = time.perf_counter()
            generated = await embed_documents(missing, local_only=True) if missing else []
            embedding_generation_ms = (time.perf_counter() - embedding_started) * 1000
            if len(generated) != len(missing) or any(len(vector) != 768 or not all(__import__("math").isfinite(x) for x in vector) or not any(vector) for vector in generated):
                raise BenchmarkFailure("BENCHMARK_PARSER_FAILED", "failed", "Local embedding result failed finite 768-dimensional validation.")
            vector_by_text.update(zip(missing, generated, strict=True))
            all_rows = [{**candidate_metadata[chunk_id], "embedding_space": space,
                         "authorized_scope": True, "embedding": vector_by_text[row[0]["text"]]}
                        for chunk_id, row in sorted(candidate_rows_by_id.items())]
            query_started = time.perf_counter()
            query_vectors = {}
            for query_text in sorted({case["query"] for case in eligible_cases}):
                query_vector = await embed_query(query_text)
                if len(query_vector) != 768 or not all(__import__("math").isfinite(x) for x in query_vector) or not any(query_vector):
                    raise BenchmarkFailure("BENCHMARK_PARSER_FAILED", "failed", "Local query embedding is incompatible.")
                query_vectors[query_text] = query_vector
            query_embedding_ms = (time.perf_counter() - query_started) * 1000

            # Recheck the staff capability, exact D-16 rights, organization,
            # source revision and review state after local model work and
            # immediately before candidate retrieval.
            await session.rollback()
            async with session_factory() as validation_session:
                current_org, current_actor = await _resolve_benchmark_staff_scope(
                    validation_session, org_uuid, actor_uuid,
                )
                await require_source_manager(validation_session, current_org, current_actor, mode="view")
                latest_permissions = await _current_package_permissions(validation_session, current_org)
                for source in manifest.sources:
                    expected_version_uuid = source_version_uuids.get(source.source_id)
                    if expected_version_uuid is None:
                        continue
                    current_version = (await validation_session.exec(select(StudySyllabusSourceVersion).where(
                        StudySyllabusSourceVersion.org_id == current_org.id,
                        StudySyllabusSourceVersion.version_uuid == expected_version_uuid,
                        StudySyllabusSourceVersion.package_fingerprint == source.package_fingerprint,
                    ))).one_or_none()
                    if current_version is None or current_version.review_status not in {"pending_review", "approved"} or current_version.ingestion_status != "ready":
                        raise BenchmarkFailure("BENCHMARK_SCOPE_VIOLATION", "blocked", "Source version or review state changed during benchmark preparation.")
                    right = rights[source.source_sha256]
                    exact_permissions = latest_permissions.get((source.package_fingerprint, current_version.rights_reference), frozenset())
                    if (current_version.rights_status != "verified_permitted"
                            or not current_version.rights_reference.strip()
                            or not {"local_processing", "retrieval"} <= set(right.permitted_uses)
                            or not {"local_processing", "retrieval"} <= set(exact_permissions)):
                        raise BenchmarkFailure("BENCHMARK_RIGHTS_DENIED", "blocked", "D-16 retrieval permission changed during benchmark preparation.")
                    if (current_version.package_metadata is None
                            or current_version.package_metadata.get("manifest", {}).get("source_sha256") != source.source_sha256
                            or (current_version.subject or "").casefold() != (source.subject or "").casefold()
                            or (current_version.grade or "").casefold() != (source.grade or "").casefold()
                            or (current_version.language or "").casefold() != (source.language or "").casefold()
                            or (current_version.syllabus_edition or "").casefold() != (source.edition or "").casefold()
                            or (current_version.effective_cohort or "").casefold() != (source.cohort or "").casefold()
                            or _identity_snapshot_digest(current_org, current_version, source, exact_permissions)
                            != identity_snapshots_by_version.get(expected_version_uuid)):
                        raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed",
                                               "Source provenance or curriculum metadata changed during local processing.")

            lock.update(phase="index", status="running", candidate_rows=len(all_rows),
                        query_vectors=len(query_vectors), temporary_relation_only=True)
            candidate_results: dict[str, dict[str, list[dict]]] = defaultdict(dict)
            plans: dict[str, list] = defaultdict(list)
            latencies: dict[str, list] = defaultdict(list)
            timing_samples: dict[str, list[list[float]]] = defaultdict(list)
            relation_sizes = {}
            async with engine.connect() as connection:
                transaction = await connection.begin()
                try:
                    database_info = await connection.run_sync(validate_benchmark_database)
                    await connection.run_sync(create_temporary_relation, all_rows, space)
                    relation_sizes = await connection.run_sync(temporary_relation_sizes)
                    for case in eligible_cases:
                        query_vector = query_vectors[case["query"]]
                        ranked = await connection.run_sync(
                            lambda sync_connection, q=query_vector, query=case["query"], version_uuid=case["source_version_uuid"]:
                                postgres_rank_case(sync_connection, q, query, embedding_space=space, top_k=10,
                                                   source_version_id=version_uuid,
                                                   org_scope_sha256=org_scope),
                        )
                        for arm, outcome in ranked.items():
                            if arm in {"A_matched", "B_exact_cosine", "C_filtered_hnsw_off", "D_filtered_hnsw_strict",
                                       "E_postgres_simple_fts", "F_rrf"}:
                                page_rows = outcome.get("rows", [])
                                normalized = []
                                seen_pages = set()
                                for row in page_rows:
                                    expected = candidate_rows_by_id.get(str(row.get("chunk_id")))
                                    if expected is None:
                                        raise BenchmarkFailure("BENCHMARK_SCOPE_VIOLATION", "failed",
                                                               "The ranker returned a chunk outside the frozen candidate relation.")
                                    candidate, expected_version, expected_source = expected
                                    normalized_row = _result_row(
                                        row,
                                        expected_chunk={"chunk_id": candidate["chunk_id"],
                                                        "physical_page": candidate["physical_page"],
                                                        "chunk_index": candidate["chunk_index"],
                                                        "text": candidate["text"]},
                                        version_uuid=expected_version.version_uuid,
                                        fingerprint=expected_source.package_fingerprint,
                                        identity_snapshot_sha256=identity_snapshots_by_version[expected_version.version_uuid],
                                        figure_ids=candidate["figure_ids"],
                                        page_figure_ids=page_figures.get((expected_version.version_uuid,
                                                                          candidate["physical_page"]), []),
                                    )
                                    key = (normalized_row["version_uuid"], normalized_row["physical_page"])
                                    if key in seen_pages:
                                        continue
                                    seen_pages.add(key)
                                    normalized.append(normalized_row)
                                candidate_results[arm][case["id"]] = normalized[:10]
                                if outcome.get("plan") is not None:
                                    plans[arm].append(outcome["plan"])
                                if outcome.get("latency_ms"):
                                    latencies[arm].append(outcome["latency_ms"])
                                if outcome.get("timing_samples_ms") is not None:
                                    timing_samples[arm].append(outcome["timing_samples_ms"])
                finally:
                    await transaction.rollback()

            for arm in ("B_exact_cosine", "C_filtered_hnsw_off", "D_filtered_hnsw_strict",
                        "E_postgres_simple_fts", "F_rrf"):
                for case_id in denied_cases:
                    candidate_results[arm][case_id] = []

            # Revalidate staff access and the exact source retrieval-rights at
            # the output boundary after all candidate ranking work.
            rights_after = _revalidate_rights(manifest, rights_path)
            async with session_factory() as output_session:
                current_org, current_actor = await _resolve_benchmark_staff_scope(
                    output_session, org_uuid, actor_uuid,
                )
                await require_source_manager(output_session, current_org, current_actor, mode="view")
                output_permissions = await _current_package_permissions(output_session, current_org)
                output_connection = await output_session.connection()
                output_database_info = await output_connection.run_sync(validate_benchmark_database)
                output_identity_snapshots = {}
                output_catalog_snapshot_rows = []
                for source_id, version in sorted(source_versions.items()):
                    source = source_by_id[source_id]
                    version_uuid = version.version_uuid
                    current_version = (await output_session.exec(select(StudySyllabusSourceVersion).where(
                        StudySyllabusSourceVersion.org_id == current_org.id,
                        StudySyllabusSourceVersion.version_uuid == version_uuid,
                        StudySyllabusSourceVersion.package_fingerprint == source.package_fingerprint,
                    ))).one_or_none()
                    if (current_version is None or current_version.ingestion_status != "ready"
                            or current_version.review_status not in {"pending_review", "approved"}
                            or current_version.rights_status != "verified_permitted"
                            or not current_version.rights_reference.strip()):
                        raise BenchmarkFailure("BENCHMARK_SCOPE_VIOLATION", "blocked", "Source revision or review state changed before benchmark output.")
                    permission_key = (current_version.package_fingerprint or "", current_version.rights_reference)
                    output_uses = output_permissions.get(permission_key, frozenset())
                    if (not {"retrieval", "local_processing"} <= set(rights_after[source.source_sha256].permitted_uses)
                            or not {"retrieval", "local_processing"} <= set(output_uses)):
                        raise BenchmarkFailure("BENCHMARK_RIGHTS_DENIED", "blocked", "D-16 retrieval permission changed before benchmark output.")
                    output_snapshot = _identity_snapshot_digest(current_org, current_version, source, output_uses)
                    if output_snapshot != identity_snapshots_by_version.get(version_uuid):
                        raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed",
                                               "Catalog source identity changed before benchmark output.")
                    output_identity_snapshots[version_uuid] = output_snapshot
                    sampled_pages = sampled_pages_by_source.get(source_id, [])
                    current_chunks = (await output_session.exec(select(StudySyllabusChunk).where(
                        StudySyllabusChunk.org_id == current_org.id,
                        StudySyllabusChunk.source_version_id == current_version.id,
                        StudySyllabusChunk.page_number.in_(sampled_pages),
                    ).order_by(StudySyllabusChunk.page_number, StudySyllabusChunk.chunk_index))).all() if sampled_pages else []
                    seen_locators = set()
                    for catalog_chunk in current_chunks:
                        locator = (version_uuid, catalog_chunk.page_number, catalog_chunk.chunk_index)
                        actual_text_sha256 = digest_bytes(catalog_chunk.chunk_text.encode("utf-8"))
                        if actual_text_sha256 != catalog_chunk.text_sha256 or locator in seen_locators:
                            raise BenchmarkFailure("BENCHMARK_CHECKPOINT_INVALID", "failed",
                                                   "Catalog chunk identity changed or failed its checksum before publication.")
                        seen_locators.add(locator)
                        output_catalog_snapshot_rows.append({
                            "version_uuid": version_uuid, "chunk_id": str(catalog_chunk.id),
                            "physical_page": catalog_chunk.page_number, "chunk_index": catalog_chunk.chunk_index,
                            "text_sha256": actual_text_sha256, "embedding_space": catalog_chunk.embedding_space,
                        })
                output_database_snapshot_sha256 = digest_json({
                    "database_identity_sha256": variant_inputs["database_identity_sha256"],
                    "postgresql": output_database_info,
                    "source_identity_snapshots": output_identity_snapshots,
                    "selected_pages": sorted({
                        (source_by_id[source_id].source_sha256, source_by_id[source_id].package_fingerprint,
                         physical_page)
                        for source_id, physical_page in page_sample
                    }),
                    "catalog_chunks": sorted(output_catalog_snapshot_rows,
                                              key=lambda row: (row["version_uuid"], row["physical_page"],
                                                               row["chunk_index"], row["chunk_id"])),
                })
                if output_database_snapshot_sha256 != database_snapshot_sha256:
                    raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed",
                                           "Disposable catalog snapshot changed during retrieval.")

            rankings = {"A_service": baselines}
            rankings.update(candidate_results)
            by_arm = {}
            for arm, case_rows in rankings.items():
                normalized_rows = {}
                for case_id, rows_for_case in case_rows.items():
                    normalized_rows[case_id] = rows_for_case
                by_arm[arm] = normalized_rows
            payload = {
                "schema_version": 1, "mode": "staff_private_package_preview",
                "manifest_sha256": manifest.inventory_sha256,
                "variant": variant, "variant_inputs": bound_variant_inputs,
                "database_snapshot_sha256": database_snapshot_sha256,
                "scope": "authorized staff package search; not learner evidence",
                "organization_scope_sha256": org_scope,
                "embedding_provenance": provenance,
                "embedding_space_sha256": space,
                "identity_snapshots_by_version": identity_snapshots_by_version,
                "identity_snapshots_by_fingerprint": {
                    version.package_fingerprint: identity_snapshots_by_version[version.version_uuid]
                    for version in selected_versions
                },
                "embedding_cache_hits": len(existing_texts), "embedding_new_unique_texts": len(missing),
                "embedding_generation_ms": embedding_generation_ms,
                "embed_documents_calls": 1 if missing else 0,
                "local_model_batches": (len(missing) + 11) // 12,
                "embedding_external_calls": 0,
                "query_embedding_unique_queries": len(query_vectors),
                "query_embedding_ms": query_embedding_ms,
                "case_ids": sorted(labels_by_case),
                "scope_denials": {key: denied_cases[key] for key in sorted(denied_cases)},
                "authorization_boundaries": {
                    "initial_staff_check": "passed",
                    "post_embedding_staff_check": "passed",
                    "pre_publication_staff_check": "passed",
                    "ranker_executed_cases": len(eligible_cases),
                    "ranker_isolation_negative_controls": "not_run_for_this_candidate_artifact",
                    "output_identity_validation": "passed",
                    "policy_adversary_controls": "short_circuited_by_benchmark_scope_checks; not runtime isolation evidence",
                },
                "arms": {arm: {"status": "complete", "rows": rows_for_case,
                               "latency": (baseline_latencies if arm == "A_service"
                                           else latencies.get(arm)),
                               "timing_samples_ms": (baseline_timing_samples if arm == "A_service"
                                                     else timing_samples.get(arm, [])),
                               "plans": plans.get(arm, [])}
                         for arm, rows_for_case in by_arm.items()} | {
                    "G_local_cross_encoder": {"status": "blocked",
                        "reason": "No pinned, locally available, license-reviewed cross-encoder was supplied"}
                },
                "limits": {"dense_candidates": 32, "lexical_candidates": 32, "rrf_k": 60,
                           "rerank_candidates": 30, "top_k": [1, 5, 10],
                           "warmups": 5, "timed_repetitions": 5},
                "postgresql": database_info,
                "temporary_relation_sizes": relation_sizes,
                "gate_evidence": {
                    "rights": {"status": "passed", "synthetic": manifest.mode == "synthetic",
                               "evidence_sha256": digest_json({
                                   "rights_manifest_sha256": manifest.rights_manifest_sha256,
                                   "identity_snapshots": identity_snapshots_by_version,
                               }),
                               "denominator": len(identity_snapshots_by_version)},
                    "output_validation": {"status": "passed", "synthetic": manifest.mode == "synthetic",
                                          "evidence_sha256": digest_json({
                                              arm: rows for arm, rows in by_arm.items()
                                          }),
                                          "denominator": sum(len(rows) for cases in by_arm.values()
                                                             for rows in cases.values()),
                                          "boundary": "prepublication",
                                          "validated_rows": sum(len(rows) for cases in by_arm.values()
                                                                for rows in cases.values()),
                                          "unauthorized_rows": 0, "unverified_rows": 0},
                    "target_environment": {"status": "not_run"},
                    "ranker_isolation": {"status": "not_run"},
                    "critical_strata": {"status": "not_run"},
                    "learner_scope": {"status": "not_run"},
                    "answer_grounding": {"status": "not_run"},
                },
                "baseline_method": "existing search_private_packages service-level staff path; not HTTP endpoint or browser acceptance",
            }
            return payload
    finally:
        await engine.dispose()


def _retrieve_real(lock: RunLock, manifest: BenchmarkManifest, parser: str, chunker: str,
                   labels_path: Path, split: str, rights_path: Path, org_uuid: str, actor_uuid: str,
                   database_env: str, unblind_heldout: bool) -> str:
    if len(manifest.selected_pages) != TARGET_PAGE_COUNT:
        raise BenchmarkFailure("BENCHMARK_GATE_FAILED", "blocked", "Real retrieval requires the frozen 600-page sample.")
    chunk_bytes = lock.load_artifact(f"chunk/{parser}/{chunker}.json")
    if chunk_bytes is None:
        raise BenchmarkFailure("BENCHMARK_INPUT_MISSING", "blocked", "Candidate chunk artifact is unavailable.")
    labels = _load_label_set(labels_path, manifest, minimum=True, split=split,
                             unblind_heldout=unblind_heldout)
    raw_database_url = os.environ.get(database_env)
    if not raw_database_url:
        raise BenchmarkFailure("BENCHMARK_ENV_UNAVAILABLE", "blocked", f"{database_env} is not configured for a disposable local database.")
    database_url = _validated_test_database_url(raw_database_url)
    embedding_space, embedding_provenance = _require_local_embedding_identity()
    embedding_identity = {"space_sha256": embedding_space,
                          "provenance_sha256": digest_json(embedding_provenance)}
    db_identity = digest_json({"backend": database_url.get_backend_name(), "host": database_url.host,
                               "port": database_url.port, "database": database_url.database})
    chunk_identity = digest_bytes(chunk_bytes)
    variant_inputs = {
        "parser": parser, "chunker": chunker, "split": split,
        "manifest_sha256": manifest.inventory_sha256,
        "chunk_artifact_sha256": chunk_identity,
        "labels_sha256": labels["payload"]["labels_sha256"],
        "embedding_space_sha256": embedding_space,
        "embedding_provenance_sha256": embedding_identity["provenance_sha256"],
        "database_identity_sha256": db_identity,
        "organization_scope_sha256": digest_bytes(org_uuid.encode()),
        "staff_scope_sha256": digest_bytes(actor_uuid.encode()),
        "implementation_sha256": manifest.implementation_sha256,
    }
    import asyncio

    payload = asyncio.run(_retrieve_real_async(
        lock, manifest, parser, chunker, chunk_bytes, labels["cases"], rights_path,
        org_uuid, actor_uuid, raw_database_url, embedding_identity, variant_inputs,
    ))
    payload["labels_sha256"] = labels["payload"]["labels_sha256"]
    payload["labels_split"] = split
    payload["parser"] = parser
    payload["chunker"] = chunker
    variant = payload["variant"]
    lock.save_artifact(f"retrieve/{parser}/{chunker}-{split}-{variant}.json", canonical_json_bytes(payload))
    lock.update(phase="validate", status="passed", retrieval_scope=payload["scope"],
                retrieval_artifact_sha256=digest_json(payload),
                performance_environment="local-disposable-postgresql-not-target-32gb")
    return variant


def _freeze_labels(work_dir: Path, run_id: str, label_path: Path, output: Path,
                   manifest: BenchmarkManifest) -> dict:
    _reject_repo_path(label_path)
    _reject_repo_path(output)
    label_path = _private_regular_file(label_path, max_bytes=2 * 1024 * 1024)
    payload = read_json(label_path, max_bytes=2 * 1024 * 1024)
    if not isinstance(payload, dict) or payload.get("schema_version") != 1:
        raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Independent label set schema is invalid.")
    if payload.get("benchmark_sha256") != manifest.inventory_sha256:
        raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Independent labels do not identify this frozen inventory.")
    _load_label_set(label_path, manifest, minimum=True, split="development", unblind_heldout=True,
                    require_frozen=False)
    base = {key: value for key, value in payload.items() if key != "labels_sha256"}
    frozen = base | {"labels_sha256": digest_json(base), "frozen_at": datetime.now(UTC).isoformat(),
                     "input_file_sha256": digest_file(label_path, max_bytes=2 * 1024 * 1024),
                     "run_id": run_id}
    if output.exists() or output.is_symlink():
        raise BenchmarkFailure("BENCHMARK_SCOPE_VIOLATION", "blocked", "Frozen-label output already exists; choose a new private path.")
    atomic_write(output, canonical_json_bytes(frozen))
    return frozen


def _resume(lock: RunLock, manifest: BenchmarkManifest) -> dict:
    journal = lock.journal()
    artifacts = journal.get("artifacts", {})
    verified = []
    for relative, row in sorted(artifacts.items()):
        data = lock.load_artifact(relative)
        if data is None or digest_bytes(data) != row.get("sha256"):
            raise BenchmarkFailure("BENCHMARK_CHECKPOINT_INVALID", "failed", "Journal references an invalid checkpoint.")
        verified.append({"path": relative, "sha256": row["sha256"], "size_bytes": row["size_bytes"]})
    return {
        "schema_version": 1, "run_id": lock.run_id, "manifest_sha256": manifest.inventory_sha256,
        "phase": journal.get("phase"), "status": journal.get("status"),
        "validated_artifacts": verified, "next_action": _next_action(journal),
    }


def _next_action(journal: dict) -> str:
    status = journal.get("status")
    phase = journal.get("phase", "inventory")
    if phase == "complete" or status == "complete":
        return "complete"
    artifact_names = set(journal.get("artifacts", {}))
    has_retrieval = any(name.startswith("retrieve/") and name.endswith(".json") for name in artifact_names)
    has_development = any(name.startswith("compare/") and "-development-" in name
                          for name in artifact_names)
    has_heldout = any(name.startswith("compare/") and "-heldout-" in name
                      for name in artifact_names)
    if has_retrieval and not has_development:
        return "compare_development"
    if has_development and not has_heldout:
        return "unblind_and_compare_heldout_after_development_review"
    if status in {"failed", "blocked"}:
        return f"resolve_blocker_then_resume_{phase}"
    sequence = ["inventory", "parse", "normalize", "chunk", "embed", "index", "validate", "complete"]
    try:
        index = sequence.index(phase)
    except ValueError:
        index = 0
    return sequence[min(index + (1 if status in {"passed", "complete"} else 0), len(sequence) - 1)]


def _build_cli() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="studytomy_rag_benchmark",
        description="Offline, rights-gated RAG parser and retrieval experiments. No command changes runtime ranking or indexes.",
    )
    commands = parser.add_subparsers(dest="command", required=True)

    def add_run_options(command_parser: argparse.ArgumentParser) -> None:
        command_parser.add_argument("--work-dir", required=True, help="Owner-only benchmark directory outside the Git checkout")
        command_parser.add_argument("--run-id", required=True, help="Immutable experiment identity")

    inventory = commands.add_parser("inventory", help="Freeze an authorized 600-page sample or use the synthetic fixture")
    add_run_options(inventory)
    inventory.add_argument("--synthetic", action="store_true", help="Use deterministic non-educational fixture data")
    inventory.add_argument("--source-root", type=Path)
    inventory.add_argument("--packages", type=Path)
    inventory.add_argument("--rights-manifest", type=Path)
    inventory.add_argument("--page-review-manifest", type=Path,
                           help="Owner-only references with independent page classes and source-page reference hashes")
    inventory.add_argument("--limit", type=int, default=TARGET_PAGE_COUNT)
    inventory.add_argument("--seed", type=int, default=20261207)

    parse = commands.add_parser("parse", help="Run isolated, offline parser adapters")
    add_run_options(parse)
    parse.add_argument("--synthetic", action="store_true")
    parse.add_argument("--source-root", type=Path)
    parse.add_argument("--packages", type=Path)
    parse.add_argument("--rights-manifest", type=Path)
    parse.add_argument("--parser", action="append", dest="parsers")
    parse.add_argument("--org-scope", help="Opaque organization scope used only to namespace private cache entries")
    parse.add_argument("--worker-python", type=Path, help="Isolated Python 3.14 environment with audited benchmark adapters")
    parse.add_argument("--dependency-audit", type=Path,
                       help="Owner-only SBOM, wheel-hash, license-evidence, and model-artifact manifest")
    parse.add_argument("--model-root", type=Path, help="Read-only, pre-provisioned offline model artifact directory")

    chunk = commands.add_parser("chunk", help="Compare current and benchmark-only chunkers")
    add_run_options(chunk)
    chunk.add_argument("--parser", default="synthetic_fixture")
    chunk.add_argument("--chunker", action="append", dest="chunkers")

    retrieve = commands.add_parser("retrieve", help="Run deterministic synthetic ranking or gated local PostgreSQL arms")
    add_run_options(retrieve)
    retrieve.add_argument("--synthetic", action="store_true")
    retrieve.add_argument("--parser", default="synthetic_fixture")
    retrieve.add_argument("--chunker", default="baseline")
    retrieve.add_argument("--label-file", type=Path)
    retrieve.add_argument("--split", choices=("development", "heldout"), default="development")
    retrieve.add_argument("--unblind-heldout", action="store_true")
    retrieve.add_argument("--rights-manifest", type=Path)
    retrieve.add_argument("--org-uuid")
    retrieve.add_argument("--actor-uuid")
    retrieve.add_argument("--database-env", default="STUDYTOMY_TEST_DATABASE_URL")

    compare = commands.add_parser("compare", help="Score a frozen retrieval artifact against supplied labels")
    add_run_options(compare)
    compare.add_argument("--parser", default="synthetic_fixture")
    compare.add_argument("--chunker", default="baseline")
    compare.add_argument("--label-file", type=Path)
    compare.add_argument("--split", choices=("development", "heldout"), default="development")
    compare.add_argument("--unblind-heldout", action="store_true")
    compare.add_argument("--variant", help="Exact retrieval variant SHA-256 when multiple candidates exist")

    resume = commands.add_parser("resume", help="Validate journal ownership and all recorded checkpoint hashes")
    add_run_options(resume)

    freeze = commands.add_parser("freeze-labels", help="Hash an independently reviewed schema-1 label set")
    add_run_options(freeze)
    freeze.add_argument("--label-file", required=True, type=Path)
    freeze.add_argument("--output", required=True, type=Path)

    fidelity = commands.add_parser("fidelity", help="Score parser output against owner-only human page references")
    add_run_options(fidelity)
    fidelity.add_argument("--parser", required=True)
    fidelity.add_argument("--reference-manifest", required=True, type=Path)
    fidelity.add_argument("--reference-root", required=True, type=Path)
    fidelity.add_argument("--source-root", type=Path)
    fidelity.add_argument("--packages", type=Path)
    fidelity.add_argument("--rights-manifest", type=Path)
    fidelity.add_argument("--page-review-manifest", type=Path)

    return parser


def _stdout_summary(command: str, result: Any) -> dict:
    if isinstance(result, BenchmarkManifest):
        return {"manifest_sha256": result.inventory_sha256, "mode": result.mode,
                "sources": len(result.sources), "selected_pages": len(result.selected_pages),
                "selection_report": result.selection_report}
    if command == "compare":
        return {"manifest_sha256": result.get("manifest_sha256"),
                "comparison_sha256": digest_json(result), "mode": result.get("mode"),
                "decision": result.get("decision"), "scores": result.get("scores")}
    if command == "fidelity":
        return {"manifest_sha256": result.get("input_identity", {}).get("manifest_sha256"),
                "reference_manifest_sha256": result.get("input_identity", {}).get("reference_manifest_sha256"),
                "parser": result.get("candidate", {}).get("parser"),
                "pages": result.get("candidate", {}).get("aggregate", {}).get("pages"),
                "candidate_decision": result.get("candidate_decision"),
                "activation": result.get("activation")}
    if command == "resume":
        return result
    if isinstance(result, dict):
        return result
    return {"result": str(result)}


def main(argv: list[str] | None = None) -> int:
    parser = _build_cli()
    args = parser.parse_args(argv)
    stage = args.command
    lock = None
    try:
        work_dir = private_work_dir(args.work_dir)
        with RunLock(work_dir, args.run_id) as lock:
            if stage == "inventory":
                if lock.load_artifact("manifest.json") is not None:
                    manifest = _load_manifest(lock)
                    expected_mode = "synthetic" if args.synthetic else "real"
                    if manifest.mode != expected_mode:
                        raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Run ID is already bound to a different inventory mode.")
                    if not args.synthetic:
                        if args.limit != TARGET_PAGE_COUNT or args.seed != manifest.seed:
                            raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Inventory seed or page count changed; start a new run ID.")
                        if not args.source_root or not args.packages or not args.rights_manifest:
                            raise BenchmarkFailure("BENCHMARK_INPUT_MISSING", "blocked", "Revalidating an existing real inventory requires its original source paths and rights evidence.")
                        _revalidate_inventory_inputs(manifest, args.source_root, args.packages,
                                                     args.rights_manifest, args.page_review_manifest)
                    result = manifest
                elif args.synthetic:
                    result = _synthetic_inventory(lock)
                else:
                    if args.limit != TARGET_PAGE_COUNT:
                        raise BenchmarkFailure("BENCHMARK_GATE_FAILED", "blocked", "Real inventory is fixed at 600 pages; smaller runs must use the synthetic fixture.")
                    if not args.source_root or not args.packages or not args.rights_manifest:
                        raise BenchmarkFailure("BENCHMARK_INPUT_MISSING", "blocked", "Real inventory requires source root, sealed packages, and exact rights evidence.")
                    result = _real_inventory(lock, args.source_root, args.packages, args.rights_manifest,
                                             args.limit, args.seed, args.page_review_manifest)
                lock.bind_inputs("inventory", {
                    "manifest_sha256": result.inventory_sha256, "mode": result.mode,
                    "seed": result.seed, "source_revision": result.source_revision,
                    "implementation_sha256": result.implementation_sha256,
                })
            elif stage == "parse":
                manifest = _load_manifest(lock)
                if args.synthetic:
                    if manifest.mode != "synthetic":
                        raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Synthetic parsing cannot consume a real inventory.")
                    _synthetic_parse(lock, manifest)
                    result = {"parser": "synthetic_fixture", "pages": len(manifest.selected_pages),
                              "cache_hits": lock.journal().get("parse_cache_hits", 0)}
                else:
                    if (manifest.mode != "real" or not args.source_root or not args.packages
                            or not args.rights_manifest or not args.worker_python or not args.org_scope
                            or not args.dependency_audit):
                        raise BenchmarkFailure("BENCHMARK_ENV_UNAVAILABLE", "blocked", "Real parsing requires a real frozen inventory, source paths, rights manifest, organization cache scope, isolated worker, and complete dependency/license audit.")
                    parser_names = args.parsers or ["native_selective_ocr_baseline", "text_only", "markitdown", "liteparse", "docling"]
                    _real_parse(lock, manifest, args.source_root, args.packages, args.rights_manifest,
                                parser_names, args.org_scope, args.worker_python,
                                args.dependency_audit, args.model_root)
                    result = {"parsers": parser_names, "selected_pages": len(manifest.selected_pages),
                              "outcomes": lock.journal().get("outcomes", [])}
            elif stage == "chunk":
                manifest = _load_manifest(lock)
                parser_name = args.parser
                chunkers = args.chunkers or ["baseline", "heading_aware", "semantic_section", "heading_overlap64"]
                _chunk_stage(lock, manifest, parser_name, chunkers)
                result = {"parser": parser_name, "chunkers": lock.journal().get("chunk_candidates", [])}
            elif stage == "retrieve":
                manifest = _load_manifest(lock)
                if args.synthetic:
                    if manifest.mode != "synthetic":
                        raise BenchmarkFailure("BENCHMARK_MANIFEST_MISMATCH", "failed", "Synthetic retrieval cannot consume a real inventory.")
                    _retrieve_synthetic(lock, manifest, args.parser, args.chunker)
                    result = {"mode": "synthetic_only", "arms": ["B_exact_cosine", "E_simple_lexical", "F_rrf"],
                              "runtime_activation": "disabled"}
                else:
                    if manifest.mode != "real" or not args.label_file or not args.rights_manifest or not args.org_uuid or not args.actor_uuid:
                        raise BenchmarkFailure("BENCHMARK_INPUT_MISSING", "blocked", "Real retrieval requires real labels, rights evidence, organization, and authorized staff identity.")
                    variant_id = _retrieve_real(lock, manifest, args.parser, args.chunker, args.label_file, args.split,
                                                args.rights_manifest, args.org_uuid, args.actor_uuid,
                                                args.database_env, args.unblind_heldout)
                    result = {"mode": "staff_private_package_preview", "split": args.split,
                              "variant": variant_id, "runtime_activation": "disabled"}
            elif stage == "compare":
                manifest = _load_manifest(lock)
                result = _compare(lock, manifest, args.parser, args.chunker, args.label_file,
                                  args.split, args.unblind_heldout, args.variant)
            elif stage == "resume":
                manifest = _load_manifest(lock)
                result = _resume(lock, manifest)
            elif stage == "freeze-labels":
                manifest = _load_manifest(lock)
                frozen = _freeze_labels(work_dir, args.run_id, args.label_file, args.output, manifest)
                result = {"labels_sha256": frozen["labels_sha256"], "case_count": len(frozen.get("cases", [])),
                          "heldout_remains_blinded": True}
            elif stage == "fidelity":
                manifest = _load_manifest(lock)
                result = _fidelity_stage(lock, manifest, args.parser, args.reference_manifest,
                                         args.reference_root, source_root=args.source_root,
                                         packages=args.packages, rights_manifest_path=args.rights_manifest,
                                         page_review_manifest_path=args.page_review_manifest)
            else:
                raise BenchmarkFailure("BENCHMARK_INPUT_MISSING", "failed", "Unsupported benchmark stage.")
            print(json.dumps({"stage": stage, "status": "passed", "result": _stdout_summary(stage, result)},
                             sort_keys=True, ensure_ascii=False))
            return 0
    except (BenchmarkFailure, BenchmarkStateError) as error:
        key = getattr(error, "key", "BENCHMARK_CHECKPOINT_INVALID")
        status = getattr(error, "status", "failed")
        print(json.dumps({"stage": stage, "status": status, "key": key,
                          "detail": redacted_error(error)}, sort_keys=True), file=sys.stderr)
        return 2
    except Exception as error:
        print(json.dumps({"stage": stage, "status": "failed", "key": "BENCHMARK_PARSER_FAILED",
                          "detail": redacted_error(error)}, sort_keys=True), file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
