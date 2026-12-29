[Home](../../README.md) › [Documentation](README.md) › Maintenance

# Documentation and repository maintenance

Reviewed against [d336f3ef0](https://github.com/nirzaf/studytomyportal/tree/d336f3ef0a79d89827a06a0d8587ababe804d9a8) on 2026-12-27. Use the root Bun toolchain, Git and Python 3.10 or later. Run commands at the repository root.

## Update evidence

1. Confirm scope and any decision changes with the responsible owner. Preserve TASK, AC and D identifiers in the [Family Learning checklist](../../Studytomy-FAMILY-LEARNING-ATOMIC-IMPLEMENTATION-SPEC.md). A tick records the evidence described by that section.
2. Update the [objective register](12-project-status/implementation-register.json). Include the actual source revision, review date, source and test paths, acceptance criteria and remaining work. Record a tracked acceptance receipt before assigning Completed. Record deployment separately. Revisit dependent objectives after policy changes.
3. Stage new source files and documentation so Git can see them. Run `bun run docs:generate`, inspect the generated diff, then run `bun run docs:verify`. Commit both generated pages with their sources.

| Command | Checks |
| --- | --- |
| `bun run docs:links` | Tracked relative Markdown targets and headings, MDX site routes and reachability from the root |
| `bun run docs:status` | Objective IDs, checklist references, evidence paths, acceptance fields and dashboard drift |
| `bun run docs:inventory` | [Tracked documentation inventory](INVENTORY.md) against the working tree |
| `bun run docs:check` | All three documentation checks |
| `bun run repo:hygiene` | Ignored tracked files, suspicious build paths and large files |
| `bun run docs:verify` | Documentation, hygiene and regression tests together |

The checker covers ordinary internal links and explicit anchors. It cannot interpret arbitrary JSX, certify statements or validate external services. Review diagrams in a Mermaid renderer when changing them. Test Fumadocs with `bun run --cwd docs test:snippets` and `bun run --cwd docs build`. Keep MDX URLs, dated evidence and historical citations stable.

## Keep generated files intentional

Use [lockfile verification](../../scripts/lockfiles.sh) for all components. Keep committed SDK contracts, versioned Momentum artefacts, SCORM fixtures, branding, licences and the API content package marker. Collaboration output under `apps/collab/dist` is disposable. Both [image builds](../../apps/collab/Dockerfile) and the [combined build](../../Dockerfile) compile from source. Rebuild locally with `bun run --cwd apps/collab build`.

Review every match before changing the index. Use `git ls-files -ci --exclude-standard` and `git check-ignore -v --no-index` for diagnosis. Use the existing [security workflow](../../.github/workflows/repository-security.yml) for secret and dependency scans. Never commit reports containing sensitive matches.

## Recovery and history

For a normal rollback revert the maintenance commit on a clean checkout and rerun CI. No runtime migration is involved. Before any separately authorised history replacement, verify a private all-ref bundle, review exact paths and renames in a disposable mirror, compare retained blobs and authors, check signatures and validate a fresh build. A rewritten commit changes downstream IDs and can invalidate signature and secret-scanner fingerprints. Never auto-approve changed fingerprints. Preserve access restrictions and protections. Coordinate resynchronization and rollback with maintainers. Remote pull references, cached views, forks and local copies may retain old objects.

---

[← Project status](12-project-status/README.md) · [Documentation](README.md) · [Developer workflow →](DEVELOPER-WORKFLOW.md)
