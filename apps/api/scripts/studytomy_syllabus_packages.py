"""Prepare and verify private syllabus packages on a local workstation."""

from argparse import ArgumentParser
from concurrent.futures import ProcessPoolExecutor
from contextlib import nullcontext
from hashlib import file_digest, sha256
import json
import os
from pathlib import Path
import re
from shutil import copyfileobj
import tempfile
from time import monotonic, sleep
from urllib.parse import urlsplit
from zipfile import ZIP_DEFLATED, ZIP_STORED, ZipFile

import httpx

from src.services.studytomy.syllabus_packages import (
    BLOCKS, COVERAGE, FIGURES, ISSUES, MAPPINGS, MAX_PAGES, MAX_SOURCE_BYTES, ORIGINAL, PAGES,
    Block, Chapter, Figure, PackageFile, PageMap, SyllabusPackageManifest, ValidatedSyllabusPackage, _checksums,
    chapter_markdown, manifest_json, package_review_blockers, validate_syllabus_package,
)

METADATA_EVIDENCE_PAGES = 5
METADATA_EVIDENCE_PATTERNS = {
    "grade_or_exam_level": re.compile(
        r"\b(?:grades?\s+\d{1,2}|advanced\s+level|ordinary\s+level|G\s*\.?\s*C\s*\.?\s*E)\b", re.I,
    ),
    "institution": re.compile(
        r"\b(?:national\s+institute\s+of\s+education|educational\s+publications?\s+department"
        r"|ministry\s+of\s+education|published\s+by)\b", re.I,
    ),
    "syllabus_timing": re.compile(
        r"\b(?:effective\s+from|implemented\s+(?:from|in)|examination\s+year)\b", re.I,
    ),
    "printing_or_isbn": re.compile(
        r"\b(?:(?:first|second|third|fourth|fifth|\d+(?:st|nd|rd|th))\s+print(?:ing)?|ISBN)\b", re.I,
    ),
}


def _already_prepared(path: Path, source_digest: str) -> dict | None:
    if not path.exists():
        return None
    with path.open("rb") as handle:
        prepared = validate_syllabus_package(handle, validate_assets=False)
    if prepared.manifest.source_sha256 != source_digest:
        raise ValueError("Source bytes changed. Select a new package revision.")
    return _receipt(path, prepared)


def _receipt(path, prepared):
    return {
        "package": path.name, "fingerprint": prepared.fingerprint, "pages": len(prepared.pages),
        "text_blocks": len(prepared.blocks), "images": len(prepared.figures),
        "pages_for_review": sum(row.status == "review_required" for row in prepared.pages),
        "ocr_pages": sum(row.status == "ocr_text" for row in prepared.pages),
    }


def _pdf_inventory(root: Path) -> list[Path]:
    return sorted(
        path for path in root.rglob("*")
        if path.suffix.casefold() == ".pdf" and not path.is_symlink() and path.is_file()
    )


def _metadata_evidence(name: str, archive: Path, package: ValidatedSyllabusPackage) -> dict:
    manifest = package.manifest
    metadata = manifest.model_dump(exclude={"chapters", "files", "extraction_provenance"})
    originals = {figure.page: figure.id for figure in package.figures if figure.kind == "page_evidence"}
    available = {page.page: page for page in package.pages[:METADATA_EVIDENCE_PAGES]
                 if page.status not in {"excluded", "restricted"}}
    excerpts = []
    counts = dict.fromkeys(METADATA_EVIDENCE_PATTERNS, 0)
    for block in package.blocks:
        if block.page not in available:
            continue
        for category, pattern in METADATA_EVIDENCE_PATTERNS.items():
            if counts[category] >= 8 or not (match := pattern.search(block.text)):
                continue
            excerpts.append({
                "category": category, "physical_page": block.page, "printed_page": available[block.page].label,
                "block_id": block.id, "original_figure_id": originals[block.page], "provenance": block.provenance,
                "text": block.text[max(0, match.start() - 60):match.end() + 120].strip(),
            })
            counts[category] += 1
    blockers = package_review_blockers(
        metadata, pages_for_review=sum(page.status == "review_required" for page in package.pages),
        unresolved_issues=sum(issue.status == "unresolved" for issue in package.issues),
    )
    return {
        "source": name, "package": archive.name, "package_fingerprint": package.fingerprint,
        "source_sha256": manifest.source_sha256, "package_revision": manifest.package_revision,
        "title": manifest.title, "subject": manifest.subject, "source_type": manifest.source_type,
        "manifest_fields": {field: metadata[field] for field in (
            "grade", "exam_board", "syllabus_edition", "effective_cohort", "publisher",
        )},
        "review_blockers": blockers.model_dump(), "excerpts": excerpts,
    }


def _verify_corpus_package(job) -> dict:
    name, source, archive, fingerprint, include_metadata, include_catalog_evidence = job
    if archive.is_symlink() or not archive.is_file():
        raise ValueError(f"Missing local package archive for {name}.")
    try:
        with archive.open("rb") as handle:
            package = validate_syllabus_package(handle)
    except (OSError, ValueError) as error:
        raise ValueError(f"Package validation failed for {name}: {error}") from error
    with source.open("rb") as handle:
        if file_digest(handle, "sha256").hexdigest() != package.manifest.source_sha256:
            raise ValueError(f"The source bytes differ from the prepared package for {name}.")
    if package.fingerprint != fingerprint:
        raise ValueError(f"The package fingerprint differs from the preparation report for {name}.")
    receipt = _receipt(archive, package)
    if include_metadata:
        receipt["metadata_evidence"] = _metadata_evidence(name, archive, package)
    if include_catalog_evidence:
        from scripts.studytomy_syllabus_catalog import page_digest

        private_files = [(item.path, item.size_bytes, item.sha256) for item in package.manifest.files]
        with ZipFile(archive) as sealed:
            for member in ("manifest.json", "checksums.sha256"):
                raw = sealed.read(member)
                private_files.append((member, len(raw), sha256(raw).hexdigest()))
        receipt.update(
            source_sha256=package.manifest.source_sha256,
            extracted_pages_sha256=page_digest(package.extracted_pages()),
            excluded_pages={page.page for page in package.pages if page.status in {"excluded", "restricted"}},
            private_files=private_files,
        )
    return receipt


def _verified_corpus(root: Path, packages: Path, *, workers: int, include_metadata: bool = False,
                     include_catalog_evidence: bool = False) -> list[dict]:
    sources = {path.relative_to(root).as_posix(): path for path in _pdf_inventory(root)}
    report = json.loads((packages / "preparation-report.json").read_text(encoding="utf-8"))
    if not sources or not isinstance(report, list) or len(report) != len(sources):
        raise ValueError("The full preparation report differs from the current PDF inventory.")

    reported_sources = set()
    archive_names = set()
    jobs = []
    for receipt in report:
        if not isinstance(receipt, dict) or "error" in receipt:
            raise ValueError("The preparation report contains an unsuccessful entry.")
        source_name = receipt.get("source")
        archive_name = receipt.get("package")
        if (not isinstance(source_name, str) or source_name not in sources or source_name in reported_sources
                or not isinstance(archive_name, str) or archive_name != Path(archive_name).name
                or not archive_name.endswith(".zip") or archive_name in archive_names):
            raise ValueError("The preparation report differs from the current PDF or package inventory.")
        reported_sources.add(source_name)
        archive_names.add(archive_name)
        jobs.append((source_name, sources[source_name], packages / archive_name, receipt.get("fingerprint"),
                     include_metadata, include_catalog_evidence))

    if workers == 1:
        return list(map(_verify_corpus_package, jobs))
    with ProcessPoolExecutor(max_workers=workers) as pool:
        return list(pool.map(_verify_corpus_package, jobs, chunksize=1))


def _verify_corpus(root: Path, packages: Path, *, workers: int = 1, metadata_output: Path | None = None) -> dict[str, int]:
    if metadata_output is not None and (metadata_output.exists() or metadata_output.is_symlink()):
        raise FileExistsError(f"Metadata evidence output already exists: {metadata_output}")
    verified = _verified_corpus(root, packages, workers=workers, include_metadata=metadata_output is not None)
    if metadata_output is not None:
        report = {"schema_version": 1, "front_matter_pages": METADATA_EVIDENCE_PAGES,
                  "packages": [row["metadata_evidence"] for row in verified]}
        with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=metadata_output.parent, delete=False) as handle:
            temporary = Path(handle.name)
            try:
                json.dump(report, handle, indent=2, ensure_ascii=False)
                handle.write("\n")
                handle.close()
                os.link(temporary, metadata_output)
            finally:
                temporary.unlink(missing_ok=True)
    return {
        "documents": len(verified),
        "physical_pages": sum(row["pages"] for row in verified),
        "ocr_pages": sum(row["ocr_pages"] for row in verified),
        "pages_for_review": sum(row["pages_for_review"] for row in verified),
    }


def _chapters(doc) -> list[Chapter]:
    names = {1: "Front matter and source pages"}
    for level, title, start in doc.get_toc():
        if level == 1 and 1 <= start <= len(doc) and title.strip():
            names[start] = title.strip()[:200]
    boundaries = sorted(names) + [len(doc) + 1]
    return [
        Chapter(id=f"ch-{start:04}", title=names[start], first_page=start, last_page=end - 1,
                path=f"chapters/ch-{start:04}.md")
        for start, end in zip(boundaries, boundaries[1:])
    ]


def _json_lines(rows) -> bytes:
    return b"".join(row.model_dump_json().encode() + b"\n" for row in rows)


def _source_type(relative: Path) -> str:
    categories = {piece.casefold() for piece in relative.parts[:-1]}
    if "teacher guides" in categories or "teacher guide" in categories:
        return "teacher_guide"
    if "textbooks" in categories:
        return "textbook"
    if "resource books" in categories:
        return "resource_book"
    if "syllabus" in categories or "syllabuses" in categories:
        return "syllabus"
    return "supplementary"


def _native_blocks(page, pymupdf):
    return [
        row[4].replace("\x00", "").strip()
        for row in page.get_text("blocks", flags=pymupdf.TEXTFLAGS_BLOCKS, sort=True)
        if row[6] == 0 and row[4].replace("\x00", "").strip()
    ]


def _prepare_one(job):
    source, relative, output, revision, dpi, tessdata = job
    import pymupdf

    if not 0 < source.stat().st_size <= MAX_SOURCE_BYTES:
        raise ValueError("Original PDF exceeds the source size limit.")
    data = source.read_bytes()
    digest = sha256(data).hexdigest()
    relative_id = sha256(relative.as_posix().encode()).hexdigest()[:24]
    package_id = f"lk-{relative_id}"
    final = output / f"{package_id}-v{revision:03}.zip"
    if existing := _already_prepared(final, digest):
        return {"source": relative.as_posix(), "reused": True, **existing}

    with pymupdf.open(stream=data, filetype="pdf") as doc:
        if doc.needs_pass or not 0 < len(doc) <= MAX_PAGES:
            raise ValueError("PDF is protected or exceeds the physical page limit.")
        chapters = _chapters(doc)
        chapter_by_page = {page: chapter.id for chapter in chapters
                           for page in range(chapter.first_page, chapter.last_page + 1)}
        pages, blocks, figures, issues, files = [], [], [], [], []
        has_labels = bool(doc.get_page_labels())
        with tempfile.NamedTemporaryFile(prefix=".prepare-", suffix=".zip", dir=output, delete=False) as temp:
            temporary = Path(temp.name)
        try:
            with ZipFile(temporary, "w", compression=ZIP_DEFLATED, compresslevel=3) as archive:
                def add(name: str, raw: bytes) -> None:
                    files.append(PackageFile(path=name, sha256=sha256(raw).hexdigest(), size_bytes=len(raw)))
                    archive.writestr(name, raw, compress_type=ZIP_STORED if name.endswith((".pdf", ".jpg")) else ZIP_DEFLATED)

                add(ORIGINAL, data)
                for number, page in enumerate(doc, 1):
                    image_path = f"pages/pdf-{number:04}.jpg"
                    region = page.rect
                    if region.is_empty or max(region.width, region.height) > 10_000:
                        raise ValueError("Unsupported PDF page geometry.")
                    render_dpi = min(dpi, int(72 * (17_000_000 / region.get_area()) ** 0.5))
                    add(image_path, page.get_pixmap(dpi=render_dpi, alpha=False, annots=False).tobytes("jpeg", jpg_quality=88))
                    visual_id = f"page-{number:04}"
                    extracted = _native_blocks(page, pymupdf)
                    method = "native_pdf"
                    alphanumeric = sum(c.isalnum() for paragraph in extracted for c in paragraph)
                    if tessdata and (alphanumeric < 15 or any("\ufffd" in text for text in extracted)):
                        try:
                            ocr = page.get_textpage_ocr(language="eng", dpi=min(dpi, 200), full=True, tessdata=tessdata)
                            candidate = [
                                block[4].strip() for block in ocr.extractBLOCKS()
                                if block[6] == 0 and block[4].strip()
                            ]
                            if sum(c.isalnum() for paragraph in candidate for c in paragraph) > alphanumeric:
                                extracted, method = candidate, "local_ocr"
                        except (RuntimeError, ValueError):
                            issues.append({"page": number, "code": "ocr_failed", "status": "unresolved"})
                    reason = ""
                    if sum(c.isalnum() for text in extracted for c in text) < 15 or any("\ufffd" in text or "\x00" in text for text in extracted):
                        reason = "Low-confidence or absent text. Inspect the retained source page."
                        issues.append({"page": number, "code": "page_text_review", "status": "unresolved"})
                    status = "review_required" if reason else "ocr_text" if method == "local_ocr" else "native_text"
                    page_figures = [visual_id]
                    crop_bounds = []
                    if page.rotation == 0:
                        for raw_image in page.get_image_info():
                            box = pymupdf.Rect(raw_image["bbox"]) & region
                            ratio = box.get_area() / region.get_area()
                            if 0.025 <= ratio <= 0.9 and tuple(box) not in crop_bounds:
                                crop_bounds.append(tuple(box))
                            if len(crop_bounds) == 4:
                                break
                    for index, box in enumerate(crop_bounds, 1):
                        field = f"figure-{number:04}-{index:02}"
                        asset = f"assets/pdf-{number:04}-fig-{index:02}.jpg"
                        add(asset, page.get_pixmap(dpi=render_dpi, clip=pymupdf.Rect(box), alpha=False,
                                                  annots=False).tobytes("jpeg", jpg_quality=90))
                        page_figures.append(field)
                        figures.append(Figure(id=field, page=number, path=asset, kind="figure", bounds=box,
                                              coordinate_space="pdf_points_top_left", rotation=0,
                                              alt_text=f"Image region on physical PDF page {number}. Description awaits review.",
                                              block_ids=[]))
                    page_blocks = []
                    for order, content in enumerate(extracted):
                        for start in range(0, len(content), 60_000):
                            ident = f"p{number:04}-b{len(page_blocks):04}"
                            page_blocks.append(ident)
                            blocks.append(Block(id=ident, chapter_id=chapter_by_page[number], page=number, order=order,
                                                text=content[start:start + 60_000], figure_ids=[visual_id], provenance=method))
                    figures.append(Figure(id=visual_id, page=number, path=image_path, kind="page_evidence",
                                          bounds=tuple(region), coordinate_space="pdf_points_top_left", rotation=page.rotation,
                                          alt_text=f"Original rendering of physical PDF page {number}.", block_ids=page_blocks))
                    pages.append(PageMap(page=number, label=(page.get_label() or None) if has_labels else None,
                                         chapter_id=chapter_by_page[number], status=status, reason=reason,
                                         block_ids=page_blocks, figure_ids=page_figures))

                add(PAGES, _json_lines(pages))
                add(BLOCKS, _json_lines(blocks))
                add(FIGURES, _json_lines(figures))
                add(MAPPINGS, b"")
                add(ISSUES, b"".join((json.dumps(issue) + "\n").encode() for issue in issues))
                add(COVERAGE, (json.dumps({"physical_pages": len(pages), "pages_for_review": sum(
                    row.status == "review_required" for row in pages), "images": len(figures)}, sort_keys=True) + "\n").encode())
                block_lookup = {block.id: block for block in blocks}
                for chapter in chapters:
                    add(chapter.path, chapter_markdown(chapter, pages, block_lookup).encode())
                grade = re.search(r"\bgrade\s+(\d{1,2})\b", relative.as_posix(), flags=re.I)
                manifest = SyllabusPackageManifest(
                    schema_version=1, package_id=package_id, package_revision=revision,
                    title=source.stem[:200], subject=relative.parts[0] if len(relative.parts) > 1 else "Unclassified",
                    jurisdiction="Sri Lanka", grade=f"Grade {grade[1]}" if grade else None, language="en",
                    source_type=_source_type(relative), source_revision=f"sha256:{digest}",
                    source_sha256=digest, pdf_page_count=len(doc), original_path=ORIGINAL,
                    allowed_uses=["private_storage"], chapters=chapters, files=files,
                    extraction_provenance={
                        "parser": f"PyMuPDF {pymupdf.VersionBind}", "renderer": f"MuPDF {dpi} DPI target",
                        "ocr": "English Tesseract trained data" if tessdata else "unavailable",
                        "classification": "Local directory labels. Confirm curriculum metadata in independent review.",
                    },
                )
                archive.writestr("manifest.json", manifest_json(manifest))
                archive.writestr("checksums.sha256", _checksums(files))
            with temporary.open("rb") as handle:
                prepared = validate_syllabus_package(handle, validate_assets=False)
            os.link(temporary, final)
            return {"source": relative.as_posix(), "reused": False, **_receipt(final, prepared)}
        finally:
            temporary.unlink(missing_ok=True)


def _safe_prepare(job):
    try:
        return _prepare_one(job)
    except (ValueError, RuntimeError, OSError, TypeError) as error:
        return {"source": job[1].as_posix(), "error": str(error)[:200]}


def _local_api(value: str) -> str:
    try:
        url = urlsplit(value)
        if (url.scheme == "http" and url.hostname in {"127.0.0.1", "::1"} and url.port
                and not any((url.username, url.password, url.query, url.fragment)) and url.path in {"", "/"}):
            return f"http://{url.netloc}"
    except ValueError:
        pass
    raise ValueError("Select an explicit loopback API origin, for example http://127.0.0.1:1352.")


def _sign_in(client: httpx.Client, args, *, capability: str | None = "can_author") -> None:
    account = "LEARNER" if capability is None else "IMPORTER"
    email = os.environ.get(f"STUDYTOMY_LOCAL_{account}_EMAIL")
    password = os.environ.get(f"STUDYTOMY_LOCAL_{account}_PASSWORD")
    if not email or not password:
        raise ValueError(f"Supply the local {account.lower()}'s email and password via the environment.")
    response = client.post("/api/v1/auth/login", data={"username": email, "password": password, "org_slug": args.org_slug})
    if response.status_code != 200:
        raise ValueError(f"The local {account.lower()}'s sign-in returned HTTP {response.status_code}.")
    token = response.json().get("tokens", {}).get("access_token")
    if not token:
        raise ValueError("Sign-in did not return a direct session.")
    client.headers["Authorization"] = f"Bearer {token}"
    if capability is None:
        return
    response = client.get(f"/api/v1/studytomy/orgs/{args.org_uuid}/syllabus-library/access")
    if response.status_code != 200 or not response.json().get(capability):
        required_scope = "author" if capability == "can_author" else "view"
        raise ValueError(f"The signed-in account lacks the syllabus library {required_scope} scope in the selected organisation.")


def _import_one(client: httpx.Client, args, path: Path, *, fingerprint: str | None = None) -> dict:
    endpoint = f"/api/v1/studytomy/orgs/{args.org_uuid}/syllabus-packages"
    if args.preflight:
        endpoint += "/preflight"
    params = {"expected_fingerprint": fingerprint} if fingerprint and not args.preflight else None
    for attempt in range(3):
        try:
            with path.open("rb") as handle:
                response = client.post(endpoint, params=params, files={"file": (path.name, handle, "application/zip")})
        except httpx.TransportError as error:
            if attempt == 2:
                return {"error": type(error).__name__}
            sleep(2 ** attempt)
            continue
        if response.status_code == 401 and attempt == 0:
            _sign_in(client, args)
            continue
        if response.status_code in {429, 502, 503, 504} and attempt < 2:
            sleep(2 ** attempt)
            continue
        if response.status_code != (200 if args.preflight else 201):
            return {"error": f"HTTP {response.status_code}"}
        receipt = response.json()
        fingerprint_key = "fingerprint" if args.preflight else "package_fingerprint"
        if fingerprint is not None and receipt.get(fingerprint_key) != fingerprint:
            return {"error": "The server receipt does not match the verified package fingerprint."}
        if args.preflight:
            return receipt
        return {key: receipt[key] for key in (
            "source_uuid", "version_uuid", "package_fingerprint", "page_count", "ingestion_status",
            "review_status", "rights_status", "duplicate",
        )}
    raise RuntimeError("Import did not return a receipt.")


def _import_packages(args) -> bool:
    location = args.input.resolve(strict=True)
    if args.follow_preparation and not location.is_dir():
        raise ValueError("Following preparation requires the private package directory.")
    verified = None
    if args.verified_pdf_root is not None:
        if not location.is_dir() or args.follow_preparation:
            raise ValueError("Verified bulk import requires a completed package directory.")
        verified = {
            row["package"]: row["fingerprint"] for row in _verified_corpus(
                args.verified_pdf_root.resolve(strict=True), location, workers=4,
            )
        }
    deadline = monotonic() + args.wait_seconds
    results = {}
    failed = False
    with httpx.Client(base_url=_local_api(args.api), trust_env=False, follow_redirects=False,
                      timeout=httpx.Timeout(600, connect=5)) as client:
        _sign_in(client, args)
        while True:
            if verified is not None:
                paths = [location / name for name in verified]
            else:
                paths = sorted(location.glob("*.zip")) if location.is_dir() else [location]
            for path in paths:
                if path.name.startswith(".") or path.name in results or path.is_symlink() or not path.is_file():
                    if verified is not None:
                        results[path.name] = {"error": "A verified archive is no longer available."}
                        print(json.dumps({"package": path.name, **results[path.name]}), flush=True)
                    continue
                fingerprint = verified[path.name] if verified is not None else None
                result = {"package": path.name, **_import_one(client, args, path, fingerprint=fingerprint)}
                results[path.name] = result
                print(json.dumps(result), flush=True)
            if not args.follow_preparation:
                break
            report = location / "preparation-report.json"
            if report.is_file():
                preparation = json.loads(report.read_text(encoding="utf-8"))
                expected = {entry["package"] for entry in preparation if "package" in entry}
                failed = any("error" in entry for entry in preparation)
                if expected <= results.keys():
                    break
            if monotonic() >= deadline:
                print(json.dumps({"error": "Preparation did not finish before the wait limit."}), flush=True)
                failed = True
                break
            sleep(3)
    return bool(results) and not failed and all("error" not in result for result in results.values())


def _unpack(package_path: Path, destination: Path) -> ValidatedSyllabusPackage:
    with package_path.open("rb") as handle:
        package = validate_syllabus_package(handle)
        destination.mkdir(mode=0o700, parents=False, exist_ok=False)
        handle.seek(0)
        with ZipFile(handle) as archive:
            for name in [item.path for item in package.manifest.files] + ["manifest.json", "checksums.sha256"]:
                target = destination / name
                target.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
                with target.open("xb") as output, archive.open(name) as source:
                    copyfileobj(source, output, length=1024 * 1024)
    return package


def _seal_revision(previous_path: Path, directory: Path, destination: Path) -> dict:
    with previous_path.open("rb") as handle:
        previous = validate_syllabus_package(handle).manifest
    if directory.is_symlink() or directory.stat().st_mode & 0o077 or not directory.is_dir():
        raise ValueError("Use an owner-only package working directory.")
    if any(path.is_symlink() for path in directory.rglob("*")):
        raise ValueError("The working package cannot contain symbolic links.")
    manifest = SyllabusPackageManifest.model_validate_json((directory / "manifest.json").read_bytes())
    if (manifest.package_id != previous.package_id or manifest.source_sha256 != previous.source_sha256
            or manifest.pdf_page_count != previous.pdf_page_count or manifest.package_revision != previous.package_revision + 1):
        raise ValueError("Keep the original source identity and increment the package revision by one.")
    return _seal_package(manifest, directory, destination)


def _seal_package(manifest: SyllabusPackageManifest, directory: Path, destination: Path) -> dict:
    pages = [PageMap.model_validate_json(row) for row in (directory / PAGES).read_bytes().splitlines() if row]
    blocks = [Block.model_validate_json(row) for row in (directory / BLOCKS).read_bytes().splitlines() if row]
    figures = [Figure.model_validate_json(row) for row in (directory / FIGURES).read_bytes().splitlines() if row]
    by_block = {block.id: block for block in blocks}
    try:
        generated = {chapter.path: chapter_markdown(chapter, pages, by_block).encode() for chapter in manifest.chapters}
    except KeyError as error:
        raise ValueError("A page references a missing block.") from error
    generated[COVERAGE] = (json.dumps({"physical_pages": len(pages), "images": len(figures),
        "pages_for_review": sum(page.status == "review_required" for page in pages)}, sort_keys=True) + "\n").encode()
    local_paths = ({ORIGINAL, PAGES, BLOCKS, FIGURES, MAPPINGS, ISSUES}
                   | {figure.path for figure in figures})
    if destination.exists():
        raise ValueError("Choose a new ZIP path for the immutable revision.")
    with tempfile.NamedTemporaryFile(prefix=".seal-", suffix=".zip", dir=destination.parent, delete=False) as temp:
        temporary = Path(temp.name)
    try:
        files = []
        with ZipFile(temporary, "w", compression=ZIP_DEFLATED, compresslevel=3) as archive:
            for name in sorted(local_paths | set(generated)):
                if name in generated:
                    raw = generated[name]
                    archive.writestr(name, raw)
                    files.append(PackageFile(path=name, sha256=sha256(raw).hexdigest(), size_bytes=len(raw)))
                else:
                    path = directory / name
                    with path.open("rb") as source:
                        digest = sha256()
                        size = 0
                        with archive.open(name, "w") as output:
                            while chunk := source.read(1024 * 1024):
                                output.write(chunk)
                                digest.update(chunk)
                                size += len(chunk)
                                if size > MAX_SOURCE_BYTES:
                                    raise ValueError("A working package member exceeds the size limit.")
                    files.append(PackageFile(path=name, sha256=digest.hexdigest(), size_bytes=size))
            archive.writestr("manifest.json", manifest_json(manifest.model_copy(update={"files": files})))
            archive.writestr("checksums.sha256", _checksums(files))
        with temporary.open("rb") as handle:
            packaged = validate_syllabus_package(handle)
        os.link(temporary, destination)
        return _receipt(destination, packaged)
    finally:
        temporary.unlink(missing_ok=True)


def _selected_physical_pages(ranges: str, page_count: int) -> set[int]:
    selected = set()
    for span in ranges.split(","):
        match = re.fullmatch(r"([0-9]{1,4})(?:\s*-\s*([0-9]{1,4}))?", span.strip())
        if match is None:
            raise ValueError("Enter physical page ranges such as 1-5,8.")
        first, last = int(match[1]), int(match[2] or match[1])
        if not 1 <= first <= last <= page_count:
            raise ValueError("A selected physical page range is outside the original PDF.")
        selected.update(range(first, last + 1))
    return selected


def _draft_grade_package(parent: Path, destination: Path, *, grade: int, ranges: str) -> dict:
    if grade not in range(6, 14) or len(ranges) > MAX_PAGES * 10:
        raise ValueError("Enter a grade from 6 to 13 and a bounded list of physical page ranges.")
    if destination.exists() or destination.is_symlink():
        raise ValueError("Choose a new ZIP path for the grade draft.")
    with tempfile.TemporaryDirectory(prefix=".grade-scope-", dir=destination.parent) as staging:
        directory = Path(staging) / "package"
        package = _unpack(parent, directory)
        source = package.manifest
        selected = _selected_physical_pages(ranges, source.pdf_page_count)
        if not any(page.page in selected and page.status in {"native_text", "ocr_text", "reviewed_text"}
                   for page in package.pages):
            raise ValueError("Select at least one readable page eligible for the grade draft.")
        label = f"Grade {grade}"
        scope_id = sha256(f"{source.package_id}:{source.source_sha256}:{grade}".encode()).hexdigest()[:32]
        manifest = source.model_copy(update={
            "package_id": f"grade-{grade}-{scope_id}", "package_revision": 1, "grade": label,
            "title": f"{source.title[:185].rstrip()} · {label}",
            "syllabus_edition": None, "effective_cohort": None, "review_state": "draft",
            "rights_status": "unverified", "rights_reference": "", "allowed_uses": [],
            "extraction_provenance": source.extraction_provenance | {
                "grade_scope_parent_fingerprint": package.fingerprint,
            },
        })
        pages = [
            page if page.page in selected or page.status == "restricted" else page.model_copy(update={
                "status": "restricted", "reason": "Outside the selected physical pages for this grade draft.",
            })
            for page in package.pages
        ]
        (directory / PAGES).write_bytes(_json_lines(pages))
        (directory / MAPPINGS).write_bytes(b"")
        return _seal_package(manifest, directory, destination)


def main():
    parser = ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    prepare = commands.add_parser("prepare")
    prepare.add_argument("input", type=Path)
    prepare.add_argument("output", type=Path)
    prepare.add_argument("--dpi", type=int, default=200, choices=range(100, 301), metavar="100–300")
    prepare.add_argument("--workers", type=int, choices=range(1, 9), default=4)
    prepare.add_argument("--revision", type=int, default=1)
    prepare.add_argument("--match", help="Process PDF paths containing this text for a pilot.")
    prepare.add_argument("--tessdata", type=Path)
    validate = commands.add_parser("validate")
    validate.add_argument("package", type=Path)
    verify_corpus = commands.add_parser("verify-corpus", help="Verify the full preparation report against current PDF bytes.")
    verify_corpus.add_argument("input", type=Path)
    verify_corpus.add_argument("packages", type=Path)
    verify_corpus.add_argument("--workers", type=int, choices=range(1, 9), default=4)
    verify_corpus.add_argument("--metadata-evidence", type=Path, metavar="NEW_JSON",
                               help="Write private front-matter excerpts for educator metadata review.")
    audit = commands.add_parser("audit-catalog", help="Reconcile sealed packages with a local PostgreSQL catalog.")
    audit.add_argument("input", type=Path)
    audit.add_argument("packages", type=Path)
    audit.add_argument("--org-uuid", required=True)
    audit.add_argument("--workers", type=int, choices=range(1, 9), default=4)
    audit.add_argument("--expected-vector-sha256", help="Require the same vector digest as a prior checkpoint audit.")
    audit.add_argument("--content-root", type=Path, metavar="STORAGE_ROOT",
                       help="Verify private files under this local directory containing content/.")
    unpack = commands.add_parser("unpack", help="Create an owner-only editing copy of a validated ZIP.")
    unpack.add_argument("package", type=Path)
    unpack.add_argument("directory", type=Path)
    seal = commands.add_parser("seal", help="Validate a new revision and regenerate its Markdown and checksums.")
    seal.add_argument("previous", type=Path)
    seal.add_argument("directory", type=Path)
    seal.add_argument("package", type=Path)
    grade_draft = commands.add_parser("draft-grade-package", help="Prepare a grade-specific draft from selected physical pages.")
    grade_draft.add_argument("parent", type=Path)
    grade_draft.add_argument("package", type=Path)
    grade_draft.add_argument("--grade", type=int, choices=range(6, 14), required=True)
    grade_draft.add_argument("--pages", required=True, help="Physical page ranges such as 1-5,8.")
    import_packages = commands.add_parser("import", help="Stage packages via an authenticated local portal API.")
    import_packages.add_argument("input", type=Path)
    import_packages.add_argument("--api", required=True)
    import_packages.add_argument("--org-slug", required=True)
    import_packages.add_argument("--org-uuid", required=True)
    import_mode = import_packages.add_mutually_exclusive_group()
    import_mode.add_argument("--follow-preparation", action="store_true")
    import_mode.add_argument("--verified-pdf-root", type=Path, metavar="PDF_DIRECTORY",
                             help="Verify the completed corpus and stage only its exact package fingerprints.")
    import_packages.add_argument("--wait-seconds", type=int, default=1800)
    import_packages.add_argument("--preflight", action="store_true", help="Validate and estimate indexing with no writes.")
    evaluate = commands.add_parser("evaluate", help="Evaluate held-out page and figure labels against local syllabus search.")
    evaluate.add_argument("benchmark", type=Path)
    evaluate.add_argument("--api", required=True)
    evaluate.add_argument("--org-slug", required=True)
    evaluate.add_argument("--org-uuid", required=True)
    evaluate.add_argument("--as-learner", action="store_true", help="Evaluate the learner's approved-syllabus sources-only search.")
    evaluate.add_argument("--collect-answers", type=Path, metavar="NEW_FILE",
                          help="Request governed learner answers and save a private educator review file.")
    score_answers = commands.add_parser("score-answers", help="Summarize completed educator judgments from a private review file.")
    score_answers.add_argument("review", type=Path)
    args = parser.parse_args()
    if args.command == "validate":
        try:
            with args.package.open("rb") as handle:
                print(json.dumps(_receipt(args.package, validate_syllabus_package(handle))))
        except (OSError, ValueError) as error:
            parser.error(str(error))
        return
    if args.command == "verify-corpus":
        try:
            result = _verify_corpus(args.input.resolve(strict=True), args.packages.resolve(strict=True),
                                    workers=args.workers, metadata_output=args.metadata_evidence)
            print(json.dumps(result))
        except (OSError, ValueError) as error:
            parser.error(str(error))
        return
    if args.command == "audit-catalog":
        from sqlalchemy.exc import SQLAlchemyError
        from scripts.studytomy_syllabus_catalog import audit_catalog, local_catalog_url

        try:
            target = local_catalog_url(os.environ.get("LEARNHOUSE_SQL_CONNECTION_STRING", ""))
            verified = _verified_corpus(args.input.resolve(strict=True), args.packages.resolve(strict=True),
                                        workers=args.workers, include_catalog_evidence=True)
            print(json.dumps(audit_catalog(
                target, args.org_uuid, verified, args.expected_vector_sha256, content_root=args.content_root,
            )))
        except (OSError, ValueError) as error:
            parser.error(str(error))
        except SQLAlchemyError:
            parser.error("The local PostgreSQL audit failed. Check the connection, schema and read grants.")
        return

    os.umask(0o077)
    if args.command == "draft-grade-package":
        try:
            print(json.dumps(_draft_grade_package(args.parent, args.package, grade=args.grade, ranges=args.pages)))
        except (OSError, ValueError) as error:
            parser.error(str(error))
        return
    if args.command in {"unpack", "seal"}:
        try:
            if args.command == "unpack":
                _unpack(args.package, args.directory)
            else:
                print(json.dumps(_seal_revision(args.previous, args.directory, args.package)))
        except (OSError, ValueError) as error:
            parser.error(str(error))
        return
    if args.command == "import":
        try:
            success = _import_packages(args)
        except (OSError, ValueError, httpx.TransportError) as error:
            parser.error(str(error))
        if not success:
            raise SystemExit(1)
        return
    if args.command == "evaluate":
        from scripts.studytomy_syllabus_evaluation import MAX_BENCHMARK_BYTES, evaluate_package_retrieval

        if args.collect_answers and not args.as_learner:
            parser.error("--collect-answers requires --as-learner.")
        try:
            with args.benchmark.open("rb") as handle:
                payload = handle.read(MAX_BENCHMARK_BYTES + 1)
            api = _local_api(args.api)
            output = args.collect_answers.open("x", encoding="utf-8") if args.collect_answers else nullcontext()
            with output as review, httpx.Client(base_url=api, trust_env=False, follow_redirects=False,
                              timeout=httpx.Timeout(120, connect=5)) as client:
                _sign_in(client, args, capability=None if args.as_learner else "can_view")
                report = evaluate_package_retrieval(
                    client, args.org_uuid, payload, as_learner=args.as_learner, collect_answers=review is not None,
                )
                if review is not None:
                    json.dump(report.pop("answer_review"), review, indent=2)
                    review.write("\n")
                    review.flush()
                print(json.dumps(report))
        except (OSError, ValueError, httpx.TransportError) as error:
            parser.error(str(error))
        return
    if args.command == "score-answers":
        from scripts.studytomy_syllabus_evaluation import MAX_REVIEW_BYTES, score_answer_review

        try:
            with args.review.open("rb") as handle:
                print(json.dumps(score_answer_review(handle.read(MAX_REVIEW_BYTES + 1))))
        except (OSError, ValueError) as error:
            parser.error(str(error))
        return

    root = args.input.resolve(strict=True)
    output = args.output.resolve()
    if output == root or root in output.parents or args.revision < 1:
        parser.error("Use a separate output directory and a positive package revision.")
    output.mkdir(mode=0o700, parents=True, exist_ok=True)
    if output.stat().st_mode & 0o077:
        parser.error("The package directory must be owner-only.")
    tessdata = None
    if args.tessdata:
        tessdata = str(args.tessdata.resolve(strict=True))
        if not (Path(tessdata) / "eng.traineddata").is_file():
            parser.error("The Tesseract directory must contain English trained data.")
    jobs = [
        (path, path.relative_to(root), output, args.revision, args.dpi, tessdata)
        for path in _pdf_inventory(root)
        if not args.match or args.match.casefold() in path.relative_to(root).as_posix().casefold()
    ]
    if not jobs:
        parser.error("No matching PDF files were found.")
    with ProcessPoolExecutor(max_workers=args.workers) as pool:
        report = []
        for result in pool.map(_safe_prepare, jobs):
            report.append(result)
            print(json.dumps(result, ensure_ascii=False), flush=True)
    report_path = output / ("pilot-report.json" if args.match else "preparation-report.json")
    with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=output, delete=False) as temporary:
        temporary.write(json.dumps(report, ensure_ascii=False, indent=2) + "\n")
    Path(temporary.name).replace(report_path)
    if any("error" in result for result in report):
        raise SystemExit(1)


if __name__ == "__main__":
    main()
