"""Compare approved PDF pages with an already-exported LlamaParse result, offline."""
from __future__ import annotations

import argparse
import hashlib
from html import escape
import json
import os
from pathlib import Path
import re
import sys
import unicodedata

from pypdf import PdfReader
from pypdf.errors import PyPdfError

MAX_PDF_BYTES = 24 * 1024 * 1024
MAX_JSON_BYTES = 2 * 1024 * 1024
MAX_PAGE_CHARS = 60_000
MAX_SELECTED_PAGES = 12
ALLOWED_KINDS = ("public_syllabus", "public_assessment")


def _bytes(path: Path, limit: int) -> bytes:
    if not path.is_file():
        raise ValueError("Expected a local regular file.")
    with path.open("rb") as handle:
        value = handle.read(limit + 1)
    if not value or len(value) > limit:
        raise ValueError("Input is empty or exceeds the pilot size limit.")
    return value


def _unique_dict(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError("Duplicate JSON property.")
        result[key] = value
    return result


def _object(data: bytes) -> dict:
    result = json.loads(data, object_pairs_hook=_unique_dict)
    if not isinstance(result, dict):
        raise ValueError("Expected a JSON object.")
    return result


def _sha(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def _normalized(value: str) -> str:
    value = unicodedata.normalize("NFC", value).casefold()
    value = value.replace("**", "").replace("__", "").replace("`", "")
    return " ".join(value.split())


def _has_anchor(text: str, anchor: str) -> bool:
    # Word/dot boundaries avoid crediting 1.2 from 1.20 or 11.2.
    return bool(re.search(r"(?<![\w.])" + re.escape(_normalized(anchor)) + r"(?!\w|\.\w)", text))


def _review_pages(manifest: dict, pdf_sha: str, export_sha: str) -> dict[int, list[str]]:
    if manifest.get("source_kind") not in ALLOWED_KINDS:
        raise ValueError("Only authorized public syllabus or assessment sources are allowed.")
    if manifest.get("pdf_sha256") != pdf_sha or manifest.get("llamaparse_export_sha256") != export_sha:
        raise ValueError("Review manifest does not bind the exact PDF and LlamaParse export.")
    if not isinstance(manifest.get("rights_reference"), str) or not manifest["rights_reference"].strip():
        raise ValueError("Record the source rights reference before running the pilot.")
    raw = manifest.get("pages")
    if not isinstance(raw, list) or not 1 <= len(raw) <= MAX_SELECTED_PAGES:
        raise ValueError("Select between 1 and 12 physical pages.")
    selected = {}
    for row in raw:
        if not isinstance(row, dict) or set(row) != {"physical_page", "anchors"}:
            raise ValueError("Each review page needs physical_page and anchors.")
        page, anchors = row["physical_page"], row["anchors"]
        if type(page) is not int or page < 1 or page in selected:
            raise ValueError("Physical pages must be unique positive integers.")
        if not isinstance(anchors, list) or not 1 <= len(anchors) <= 32 or any(
            not isinstance(a, str) or not a.strip() or len(a) > 200 or not _normalized(a)
            for a in anchors
        ) or len({_normalized(a) for a in anchors}) != len(anchors):
            raise ValueError("Supply 1–32 distinct human-verified anchors per page.")
        selected[page] = anchors
    return dict(sorted(selected.items()))


def _export_pages(export: dict, selected: set[int]) -> dict[int, str | None]:
    job = export.get("job")
    markdown = export.get("markdown")
    if not isinstance(job, dict) or job.get("status") != "COMPLETED" or not isinstance(markdown, dict):
        raise ValueError("Use a completed LlamaParse v2 result expanded with markdown.")
    rows = markdown.get("pages")
    if not isinstance(rows, list) or len(rows) != len(selected):
        raise ValueError("LlamaParse export must contain exactly the selected physical pages.")
    results = {}
    for row in rows:
        if not isinstance(row, dict):
            raise ValueError("Invalid LlamaParse page.")
        page = row.get("page_number")
        success = row.get("success")
        if type(page) is not int or page not in selected or page in results or type(success) is not bool:
            raise ValueError("LlamaParse page numbers/status do not match the review manifest.")
        text = row.get("markdown")
        if success and (not isinstance(text, str) or len(text) > MAX_PAGE_CHARS):
            raise ValueError("Successful LlamaParse page is missing Markdown or exceeds the page bound.")
        results[page] = text if success and text.strip() else None
    return results


def compare(pdf: Path, export: Path, review: Path) -> dict:
    from io import BytesIO

    pdf_bytes = _bytes(pdf, MAX_PDF_BYTES)
    parsed_bytes = _bytes(export, MAX_JSON_BYTES)
    pdf_sha, export_sha = _sha(pdf_bytes), _sha(parsed_bytes)
    manifest = _object(_bytes(review, MAX_JSON_BYTES))
    selected = _review_pages(manifest, pdf_sha, export_sha)
    candidate = _export_pages(_object(parsed_bytes), set(selected))
    reader = PdfReader(BytesIO(pdf_bytes), strict=True)
    if reader.is_encrypted or max(selected) > len(reader.pages):
        raise ValueError("Encrypted PDF or selected page outside the PDF.")
    results = []
    for page, anchors in selected.items():
        baseline = reader.pages[page - 1].extract_text() or ""
        if len(baseline) > MAX_PAGE_CHARS:
            raise ValueError("Local extraction exceeds the page bound.")
        sources = {}
        for key, text in (("local_text_only", baseline), ("llamaparse", candidate[page])):
            normalized = _normalized(text or "")
            missing = [a for a in anchors if not _has_anchor(normalized, a)]
            sources[key] = {
                "text": text,
                "matched": len(anchors) - len(missing),
                "missing": missing,
                "status": "review_required" if missing or not normalized else "anchors_matched",
            }
        results.append({"physical_page": page, "expected": len(anchors), **sources})
    return {"pdf_sha256": pdf_sha, "llamaparse_export_sha256": export_sha, "pages": results}


def _render(report: dict) -> str:
    # Treat provider output and manual anchors as inert text; never render their Markdown or HTML.
    parts = ['<!doctype html><html lang="en"><meta charset="utf-8">',
             '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'">',
             '<title>Studytomy Portal PDF review</title>',
             '<style>body{font:1rem system-ui;margin:2rem} article{display:grid;gap:1rem;'
             'grid-template-columns:repeat(auto-fit,minmax(min(100%,24rem),1fr))}'
             'section{border:1px solid #aaa;padding:1rem} pre{white-space:pre-wrap;overflow-wrap:anywhere}</style>',
             '<h1>Studytomy Portal PDF review</h1>',
             '<p>Open the original PDF beside this report and check the indicated physical pages. '
             'Anchor matches are not approval or proof that table rows stayed intact.</p>']
    for row in report["pages"]:
        parts.append(f'<h2>Physical page {row["physical_page"]}</h2><article>')
        for label, key in (("Local text-only control", "local_text_only"), ("LlamaParse", "llamaparse")):
            result = row[key]
            missing = ", ".join(result["missing"]) or "none"
            parts.append(f'<section><h3>{label}</h3><p>{result["matched"]}/{row["expected"]} anchors; '
                         f'{escape(result["status"])}. Missing: {escape(missing)}</p>'
                         f'<pre>{escape(result["text"] or "No usable text")}</pre></section>')
        parts.append("</article>")
    return "\n".join(parts) + "\n</html>\n"


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ("pdf", "export", "review", "html"):
        parser.add_argument("--" + name, type=Path, required=True)
    args = parser.parse_args(argv)
    try:
        report = compare(args.pdf, args.export, args.review)
        # Exclusive owner-only output. Refuse existing paths, including symlinks.
        html = _render(report)
        with os.fdopen(os.open(args.html, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600), "w",
                       encoding="utf-8") as handle:
            handle.write(html)
    except (OSError, ValueError, PyPdfError, RecursionError):
        print("PDF pilot failed. Check local input files, rights manifest, and exact physical pages.",
              file=sys.stderr)
        return 2
    for key in ("local_text_only", "llamaparse"):
        print(f"{key}: {sum(p[key]['matched'] for p in report['pages'])}/"
              f"{sum(p['expected'] for p in report['pages'])} anchors; "
              f"{sum(p[key]['status'] == 'review_required' for p in report['pages'])} flagged pages")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
