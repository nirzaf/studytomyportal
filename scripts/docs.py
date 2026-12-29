"""Generate and verify the Studytomy engineering index and implementation dashboard."""

import json
import os
import re
import subprocess
import sys
from collections import Counter
from datetime import date
from pathlib import Path

from doc_links import MDX_HEADING_ID, check, clean, files

HUB = Path("docs/studytomy")
STATUS = HUB / "12-project-status"
SPEC = Path("Studytomy-FAMILY-LEARNING-ATOMIC-IMPLEMENTATION-SPEC.md")
LABELS = {
    "Completed": "Acceptance criteria verified",
    "Implemented": "Code present, acceptance incomplete",
    "Partial": "Only part of the workflow exists",
    "In Progress": "Active work with evidence",
    "Pending": "Work outstanding",
    "Blocked": "Dependency prevents completion",
    "Decision Required": "Requires an owner decision",
    "Deferred": "Explicitly postponed",
    "Unverified": "Insufficient evidence",
}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def checklist(text):
    entries = {}
    for mark, key, description in re.findall(
        r"^- \[([ x])\] .*?\*\*((?:TASK|AC|D)-\d+)\*\* (.+)$", text, re.MULTILINE
    ):
        require(key not in entries, f"Duplicate checklist ID {key}")
        entries[key] = (mark == "x", description)
    return entries


def link(path, label):
    return f"[{label}]({os.path.relpath(path, STATUS)})"


def dashboard(rows, paths, entries):
    ids = {row["id"] for row in rows}
    require(len(rows) == len(ids), "Duplicate objective ID")
    require(ids == {f"OBJ-{n:02}" for n in range(1, 41)}, "Objective coverage changed")
    mapped = set()
    table, evidence = [], []
    for row in rows:
        key, status = row["id"], row["status"]
        require(status in LABELS and row["priority"] in {"P0", "P1", "P2", "P3"}, key)
        for field in (
            "title",
            "description",
            "remainingWork",
            "acceptanceCriteria",
            "deployment",
        ):
            require(row[field].strip(), f"{key} needs {field}")
        require(
            row["verification"]
            in {
                "Source reviewed",
                "Focused checks passed",
                "Acceptance passed",
                "Failed",
                "Unverified",
            },
            key,
        )
        require(re.fullmatch("[0-9a-f]{40}", row["lastVerifiedRevision"]), key)
        date.fromisoformat(row["lastVerifiedDate"])
        require(set(row["dependencies"]) <= ids - {key}, f"{key} invalid dependency")
        require(row["sources"] and row["tests"], f"{key} missing evidence")
        for path in [row["guide"], *row["sources"], *row["tests"]]:
            require(path in paths and Path(path).is_file(), f"{key} missing {path}")
        refs = []
        for field, prefix in (
            ("specificationIds", "TASK-"),
            ("scenarios", "AC-"),
            ("decisions", "D-"),
        ):
            for ref in row[field]:
                require(
                    ref.startswith(prefix) and ref in entries, f"{key} unknown {ref}"
                )
                mapped.add(ref)
                refs.append(f"[{ref}](../../../{SPEC.name}#{ref.lower()})")
        if status == "Completed":
            require(
                row["verification"] == "Acceptance passed"
                and row.get("receipt") in paths,
                f"{key} needs acceptance receipt",
            )
            require(
                all(
                    entries[x][0]
                    for x in row["scenarios"]
                    + row["decisions"]
                    + row["specificationIds"]
                ),
                key,
            )
        links = " · ".join(link(p, "Source") for p in row["sources"])
        links += " · " + " · ".join(
            link(p, f"Test {i}") for i, p in enumerate(row["tests"], 1)
        )
        title = link(row["guide"], key + " " + row["title"])
        table.append(
            f"| {title} | {status} | {row['description']} | {row['remainingWork']} | {links} | {row['priority']} | {row['acceptanceCriteria']} |"
        )
        evidence.append(
            f"| {key} | {row['verification']} | {row['deployment']} | {', '.join(row['dependencies']) or '—'} | {' '.join(refs) or '—'} |"
        )
    require(
        mapped == set(entries),
        f"Unmapped checklist IDs {sorted(set(entries) - mapped)}",
    )
    counts = Counter(row["status"] for row in rows)
    scope = len(rows) - counts["Deferred"]
    require(scope > 0, "Empty scope")
    verified = counts["Completed"]
    coverage = verified + counts["Implemented"]

    def totals(prefix):
        marks = [v[0] for k, v in entries.items() if k.startswith(prefix)]
        return sum(marks), len(marks)

    tasks, total = totals("TASK-")
    approved, decisions = totals("D-")
    passed, scenarios = totals("AC-")
    task_counts = Counter()
    for key, (marked, note) in entries.items():
        if not key.startswith("TASK-"):
            continue
        if marked:
            state = "Implemented"
        elif "· Later" in note:
            state = "Deferred"
        elif "blocked" in note.lower():
            state = "Blocked"
        elif "not started" in note.lower():
            state = "Pending"
        elif "partial:" in note.lower():
            state = "Partial"
        else:
            state = "Unverified"
        task_counts[state] += 1
    lines = [
        "[Home](../../../README.md) › [Documentation](../README.md) › Project status",
        "",
        "# Studytomy implementation dashboard",
        "",
        "Studytomy helps learners study reviewed lessons, receive guidance and demonstrate understanding. "
        "Start with the [topic contract](../TOPIC-LEARNING-LOOP.md) and the [Family Learning checklist](../../../"
        + SPEC.name
        + ").",
        "",
        "Generated from the [register](implementation-register.json). Each objective counts once. The denominator includes every non-deferred review area. Launch scope depends on the chosen offer and outstanding decisions.",
        "",
        f"**Verified completion** {verified}/{scope} ({100 * verified / scope:.1f}%). **Implementation coverage** {coverage}/{scope} ({100 * coverage / scope:.1f}%) counts Completed and Implemented only.",
        "",
        f"The checklist records {tasks}/{total} implementation checks, {approved} approved decisions, {decisions - approved} open decisions and {passed}/{scenarios} passed acceptance scenarios. These counts come directly from checklist marks. They do not represent a new execution of those journeys.",
        "",
        "Family task annotations · "
        + " · ".join(
            f"{label} {value}" for label, value in sorted(task_counts.items())
        ),
        "",
        "No objective has a production-readiness signoff in this register. The catalog deployment is a scoped observation. A test link identifies coverage to inspect. See the [evidence ledger](../IMPLEMENTATION-STATUS.md) for dated execution results and limitations.",
        "",
        "| Status | Count | Meaning |",
        "| --- | ---: | --- |",
        *(f"| {k} | {counts[k]} | {meaning} |" for k, meaning in LABELS.items()),
        "",
        "## Objectives and next acceptance checks",
        "",
        "Prioritize P0 access, rights, assessment, safeguarding and recovery gates. P1 covers core journeys and P2 covers extensions. Agree scope and owners before treating a category as mandatory.",
        "",
        "| Objective | Status | Present evidence | Remaining work | Evidence | Priority | Next check |",
        "| --- | --- | --- | --- | --- | --- | --- |",
        *table,
        "",
        "## Verification, deployment and dependencies",
        "",
        "Review dates and full source revisions are recorded per objective in the register. TASK links preserve the original conditions and later scope. AC identifies acceptance scenarios and D identifies decisions.",
        "",
        "| Objective | Verification | Deployment | Depends on | Checklist |",
        "| --- | --- | --- | --- | --- |",
        *evidence,
        "",
        "---",
        "",
        "[← Architecture](../ARCHITECTURE.md) · [Documentation](../README.md) · [Maintenance →](../MAINTENANCE.md)",
        "",
    ]
    return "\n".join(lines)


HISTORICAL = {
    "BASELINE",
    "DOCUMENTATION-REVIEW",
    "LOCAL-VERIFICATION",
    "IMPLEMENTATION-STATUS",
    "ARCHITECTURE-IMPLEMENTATION-INVENTORY",
    "AGENT-ARCHITECTURE-GUIDE",
    "LEARNHOUSE-SELECTIVE-INTEGRATION",
    "LEARNHOUSE-2.0.1-SELECTIVE",
    "UPSTREAM-PR-1192-SECURITY-REVIEW",
    "TEST_AUDIT",
    "RELEASE-NOTES",
    "UI-UX-IMPLEMENTATION",
    "PORTAL-SDK-MIGRATION",
}


def inventory(paths):
    lines = [
        "[Home](../../README.md) › [Documentation](README.md) › Inventory",
        "",
        "# Documentation inventory",
        "",
        (
            "Generated from tracked Markdown and MDX. Each link points to its canonical file. "
            "Current means maintained guidance. This structural audit checks paths and links. It does not re-certify every statement, historical result or upstream example."
        ),
        "",
    ]
    docs = sorted(p for p in paths if p.lower().endswith((".md", ".mdx")))
    seen = {}
    for section, prefix in [
        ("Engineering and operations", ""),
        ("Documentation site", "docs/content/"),
        ("Shared agent resources", ".agents/"),
    ]:
        lines += [
            f"## {section}",
            "",
            "| Canonical document | Purpose | Classification | Duplication | Action |",
            "| --- | --- | --- | --- | --- |",
        ]
        for p in docs:
            if not (
                p.startswith(prefix)
                if prefix
                else not p.startswith(("docs/content/", ".agents/"))
            ):
                continue
            name = Path(p)
            kind, action = "Current", "Maintain"
            if prefix:
                kind, action = "Upstream reference", "Check against pinned source"
            if name.stem in HISTORICAL:
                kind, action = "Historical", "Preserve evidence"
            if name.stem in {
                "VIRTUAL_SCIENCE_LAB_PROPOSAL",
                "Studytomy-FAMILY-LEARNING-ATOMIC-IMPLEMENTATION-SPEC",
            }:
                kind, action = "Incomplete", "Review open gates"
            generated = name in [STATUS / "README.md", HUB / "INVENTORY.md"]
            if generated:
                kind, action = "Generated", "Regenerate"
            text = "" if generated else clean(p)
            purpose = re.search(r"^(?:# |title: *|name: *)(.+)$", text, re.MULTILINE)
            label = purpose[1].strip().replace("|", "/") if purpose else name.stem
            if name.suffix == ".mdx":
                label = MDX_HEADING_ID.sub("", label)
            if p == "docs/README.md":
                label = "Documentation site setup"
            if generated:
                label = (
                    "Objective dashboard" if name.parent == STATUS else "Document index"
                )
            duplicate = seen.setdefault(text, p) if text else p
            lines.append(
                f"| [{p}]({os.path.relpath(p, HUB)}) | {label} | {kind} | {duplicate if duplicate != p else '—'} | {action} |"
            )
        lines.append("")
    return "\n".join(lines)


def hygiene(paths):
    errors = (
        subprocess.check_output(["git", "ls-files", "-ci", "--exclude-standard"])
        .decode()
        .splitlines()
    )
    forbidden = re.compile(
        r"(^|/)(node_modules|__pycache__|\.venv|\.next[^/]*|dist|build|out|\.auth|test-results|playwright-report|blob-report|\.cache|\.idea)(/|$)|\.(?:dump|sqlite3?|sql\.gz|tsbuildinfo|log|pem|key|pyc|bak|tmp|p12|pfx)$"
    )
    for p in paths:
        name = Path(p).name
        if (
            forbidden.search(p) and not p.startswith("apps/labs/momentum-pilot/dist/")
        ) or (re.match(r"^\.env($|\.)", name) and not name.endswith(".example")):
            errors.append(p)
        if (
            Path(p).is_file()
            and Path(p).stat().st_size > 5 * 1024**2
            and (
                p != "apps/web/public/auth-default.png"
                or Path(p).stat().st_size > 8063661
            )
        ):
            errors.append("Review file over 5 MiB: " + p)
    return sorted(set(errors))


def main(mode, write=False):
    paths = files()
    errors = []

    def render(dest, content):
        if write:
            dest.write_text(content)
        elif not dest.exists() or dest.read_text() != content:
            errors.append(f"Stale {dest}. Run bun run docs:generate")

    if mode in ("status", "check", "verify"):
        rows = json.loads((STATUS / "implementation-register.json").read_text())
        render(
            STATUS / "README.md", dashboard(rows, paths, checklist(SPEC.read_text()))
        )
    if mode in ("inventory", "check", "verify"):
        render(HUB / "INVENTORY.md", inventory(paths))
    if mode in ("links", "check", "verify"):
        errors += check(paths)
        for p in (
            "README.md",
            "AGENTS.md",
            "docs/studytomy/DEVELOPER-WORKFLOW.md",
            "docs/studytomy/ARCHITECTURE.md",
        ):
            body = Path(p).read_text()
            for stale in (
                "root manifest only dispatches",
                "bun install --cwd apps/web",
                "github.com/nirzaf/studytomy-react.git",
                "bun@1.4.5",
            ):
                if stale in body:
                    errors.append(f"{p} obsolete setup reference {stale}")
            for ref in re.findall(r"`((?:apps|packages)/[a-z-]+)(?:/[^`]*)?`", body):
                if not Path(ref).is_dir():
                    errors.append(f"{p} unknown application {ref}")
    if mode in ("hygiene", "verify"):
        errors += hygiene(paths)
    if errors:
        raise SystemExit("\n".join(errors))
    print(f"{mode} passed")


if __name__ == "__main__":
    main(sys.argv[1], "--write" in sys.argv)
