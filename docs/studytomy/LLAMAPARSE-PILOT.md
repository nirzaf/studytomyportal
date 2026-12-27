# Studytomy Portal: LlamaParse review pilot

This is a staff-operated, offline comparison, not a portal upload feature or an
ingestion path. It compares the benchmark's text-only pypdf control with an
existing LlamaParse v2 export on up to 12 physical pages. There is no new runtime
dependency, network call, application write, embedding, database change or
learner access. The existing retrieval stack and structured import remain unchanged.

## Prepare approved inputs

1. Pick a small number of difficult Chemistry 0620 syllabus and public assessment
   pages. Confirm the exact edition and explicit permission for third-party
   processing before anyone submits a public document to an external service.
   Public access alone does not establish rights. Never submit student work,
   names, restricted papers, answer keys or staff-only files.
2. An authorized operator separately saves a completed [LlamaParse v2 result](https://developers.llamaindex.ai/llamaparse/parse/guides/response-format/)
   expanded with `markdown` for those exact physical pages. Leave the PDF page
   numbering intact and keep the export outside version control. Record the
   tier, parser revision and elapsed time in the review notes.
3. Verify objectives, Core/Supplement labels, item IDs and marks against the
   original PDF before looking at the parser output. In a local JSON review
   manifest, record `source_kind` (`public_syllabus` or `public_assessment`),
   `rights_reference`, `pdf_sha256`, `llamaparse_export_sha256`, and
   `pages` (for example, `[{"physical_page": 5, "anchors": ["1.2", "Core"]}]`).
   Compute hashes from the exact files with `sha256sum`. Hashes bind the chosen
   files to this review; the operator must still confirm their provenance.

## Run and review

From `apps/api`, using the existing API environment with pypdf installed:

```bash
.venv/bin/python -m scripts.studytomy_llamaparse_pilot \
  --pdf /private-path/source.pdf --export /private-path/parse.json \
  --review /private-path/review.json --html /private-path/new-report.html
```

The command prints counts and writes a local side-by-side HTML report with
owner-only permissions. Open the original PDF beside the report. Compare
omissions, misassigned pages, cell-to-row alignment and teacher correction
time. Anchor matches do not validate table structure, objective pairing or
content correctness. A reviewer must check those against the original and record
the outcome separately. Do not choose a default parser until this comparison has
been run on rights-cleared material. Keep the current parser as the fallback.

Do not re-parse the already structured Chemistry v3 pack. Keep its intended
structured import separate, and continue to keep educator marking materials and
unseen assessments out of learner search. This pilot does not grant publication or
alter any staff/learner permissions.

---

[Home](../../README.md) · [Documentation](README.md) · [Project status](12-project-status/README.md)
