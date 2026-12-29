import json
import unittest
from pathlib import Path
from unittest.mock import patch

from doc_links import anchors, check, clean

from docs import SPEC, STATUS, checklist, dashboard, files, hygiene


class DocumentationTests(unittest.TestCase):
    def setUp(self):
        self.rows = json.loads((STATUS / "implementation-register.json").read_text())
        self.paths = files()
        self.entries = checklist(SPEC.read_text())
        self.addCleanup(clean.cache_clear)
        self.addCleanup(anchors.cache_clear)

    def render(self):
        return dashboard(self.rows, self.paths, self.entries)

    def test_duplicate_and_unmapped(self):
        self.rows.append(self.rows[0])
        with self.assertRaisesRegex(ValueError, "Duplicate"):
            self.render()
        self.rows.pop()
        self.entries["TASK-999"] = (False, "New task")
        with self.assertRaisesRegex(ValueError, "Unmapped"):
            self.render()

    def test_completion_requires_acceptance(self):
        row = self.rows[0]
        row["status"] = "Completed"
        row["verification"] = "Source reviewed"
        with self.assertRaisesRegex(ValueError, "receipt"):
            self.render()

    def test_reject_bad_status_and_missing_evidence(self):
        for field, value in (
            ("status", "Ready"),
            ("tests", ["missing.test"]),
            ("acceptanceCriteria", ""),
        ):
            original = self.rows[0][field]
            self.rows[0][field] = value
            with self.assertRaises(ValueError):
                self.render()
            self.rows[0][field] = original

    def test_mdx_heading_keeps_its_explicit_fragment(self):
        with patch.object(Path, "read_text", return_value="## Organisation [#organization]"):
            self.assertEqual(anchors("guide.mdx"), {"organization"})
            self.assertNotIn("organization", anchors("guide.md"))

    def test_internal_links(self):
        with patch.object(
            Path,
            "read_text",
            return_value="# Start\n[ok](#start) [broken](#end) [lost](missing.md)",
        ):
            errors = check({"README.md", "alone.md"}, verbose=False)
            self.assertIn("README.md -> #end (anchor)", errors)
            self.assertIn("README.md -> missing.md (missing)", errors)
            self.assertIn("Orphan: alone.md", errors)
            self.assertFalse(any("#start" in error for error in errors))

    def test_hygiene(self):
        bad = {
            "apps/web/.next/cache/file",
            "apps/website/.env.local",
            "x.sql.gz",
            "apps/collab/dist/x.js",
            "e2e/test-results/trace.zip",
        }
        good = {
            "apps/collab/.env.example",
            "apps/api/content/__init__.py",
            "apps/labs/momentum-pilot/dist/index.html",
            "packages/api-sdk/openapi.json",
        }
        self.assertEqual(set(hygiene(bad | good)), bad)


if __name__ == "__main__":
    unittest.main()
