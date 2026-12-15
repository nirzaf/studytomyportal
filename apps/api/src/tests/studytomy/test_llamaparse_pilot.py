import hashlib
import json
import subprocess
import sys
from pathlib import Path

import pytest
from pypdf import PdfWriter
from pypdf.generic import DecodedStreamObject, DictionaryObject, NameObject

SCRIPT = Path(__file__).resolve().parents[3] / "scripts" / "studytomy_llamaparse_pilot.py"


def fixture(tmp_path, *, pages=None, kind="public_syllabus", tamper=False):
    pdf, export, review, html = (tmp_path / name for name in ("test.pdf", "parse.json", "review.json", "review.html"))
    writer = PdfWriter()
    page = writer.add_blank_page(width=300, height=300)
    page[NameObject("/Resources")] = DictionaryObject({
        NameObject("/Font"): DictionaryObject({
            NameObject("/F1"): DictionaryObject({
                NameObject("/Type"): NameObject("/Font"),
                NameObject("/Subtype"): NameObject("/Type1"),
                NameObject("/BaseFont"): NameObject("/Helvetica"),
            }),
        }),
    })
    stream = DecodedStreamObject()
    stream.set_data(b"BT /F1 12 Tf 10 30 Td (Core 1.20) Tj ET")
    page[NameObject("/Contents")] = stream
    writer.add_blank_page(width=300, height=300)
    writer.write(pdf)
    rows = pages if pages is not None else [
        {"page_number": 2, "success": False},
        {"page_number": 1, "success": True, "markdown": "Core **1.2** | 4 marks <script>alert(1)</script>"},
    ]
    export.write_text(json.dumps({"job": {"status": "COMPLETED"}, "markdown": {"pages": rows}}))
    review.write_text(json.dumps({
        "source_kind": kind,
        "rights_reference": "Synthetic fixture; no student or educator data",
        "pdf_sha256": hashlib.sha256(pdf.read_bytes()).hexdigest(),
        "llamaparse_export_sha256": hashlib.sha256(export.read_bytes()).hexdigest(),
        "pages": [
            {"physical_page": 1, "anchors": ["Core", "1.2", "4 marks"]},
            {"physical_page": 2, "anchors": ["Supplement"]},
        ],
    }))
    if tamper:
        export.write_text(export.read_text() + "\n")
    return [sys.executable, str(SCRIPT), "--pdf", str(pdf), "--export", str(export),
            "--review", str(review), "--html", str(html)], html


def test_cli_matches_physical_pages_flags_missing_and_escapes_provider_text(tmp_path):
    cmd, html = fixture(tmp_path)
    result = subprocess.run(cmd, capture_output=True, text=True, check=False)
    assert result.returncode == 0, result.stderr
    assert "local_text_only: 1/4 anchors; 2 flagged pages" in result.stdout
    assert "llamaparse: 3/4 anchors; 1 flagged pages" in result.stdout
    content = html.read_text()
    assert content.index("Physical page 1") < content.index("Physical page 2")
    assert "Missing: Supplement" in content
    assert "1.2, 4 marks" in content
    assert "&lt;script&gt;" in content and "<script>" not in content
    assert html.stat().st_mode & 0o777 == 0o600
    assert subprocess.run(cmd, capture_output=True, check=False).returncode == 2


@pytest.mark.parametrize("pages", [
    [{"page_number": 1, "success": True, "markdown": "A"}] * 2,
    [{"page_number": 1, "success": True, "markdown": "A"}, {"page_number": 3, "success": False}],
    [{"page_number": True, "success": True, "markdown": "A"}, {"page_number": 2, "success": False}],
    [{"page_number": 1, "success": True}, {"page_number": 2, "success": False}],
    [{"page_number": 1, "success": False}],
])
def test_rejects_unbound_page_results(tmp_path, pages):
    cmd, output = fixture(tmp_path, pages=pages)
    assert subprocess.run(cmd, capture_output=True, check=False).returncode == 2
    assert not output.exists()


@pytest.mark.parametrize("kwargs", [{"kind": "staff_mark_scheme"}, {"tamper": True}])
def test_rejects_private_source_and_changed_export(tmp_path, kwargs):
    cmd, output = fixture(tmp_path, **kwargs)
    assert subprocess.run(cmd, capture_output=True, check=False).returncode == 2
    assert not output.exists()
