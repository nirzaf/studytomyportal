"""Validate tracked Markdown links, documentation routes and GitHub heading fragments."""

import os
import re
import subprocess
from collections import defaultdict
from functools import cache
from pathlib import Path
from urllib.parse import unquote, urlsplit


def files():
    return set(
        subprocess.check_output(["git", "ls-files", "-z"]).decode().split("\0")[:-1]
    )


@cache
def clean(path):
    raw = Path(path).read_text()
    raw = re.sub(r"(?ms)^ *(?:\x60{3,}|~~~).*?^ *(?:\x60{3,}|~~~) *$", "", raw)
    return re.sub(
        r"<!--.*?-->|\x60[^\x60\n]+\x60",
        lambda m: (
            ""
            if m[0].startswith("<")
            else re.sub(r"[<>\[\]\\]", "", m[0][1:-1]).replace("=", " ")
        ),
        raw,
        flags=re.DOTALL,
    )


MDX_HEADING_ID = re.compile(r"\s*\[#([^\]\s]+)\]\s*$")


@cache
def anchors(path):
    body = clean(path)
    ids = set(re.findall(r'(?:id|name)=["\x27]([^"\x27]+)', body))
    for heading in re.findall(r"^#{1,6}\s+(.+)$", body, re.MULTILINE):
        # Fumadocs uses an explicit ID instead of deriving one from the title.
        if Path(path).suffix == ".mdx" and (marker := MDX_HEADING_ID.search(heading)):
            ids.add(marker[1])
            continue
        heading = re.sub(r"<[^>]+>|\]\([^)]*\)", "", heading)
        base = re.sub(r"[^\w -]", "", heading.lower().strip()).replace(" ", "-")
        slug, n = base, 0
        while slug in ids:
            n += 1
            slug = f"{base}-{n}"
        ids.add(slug)
    return ids


def check(paths, require_reachable=True, *, verbose=True):
    docs = {p for p in paths if p.lower().endswith((".md", ".mdx"))}
    directories = {str(parent) for path in paths for parent in Path(path).parents}
    graph = defaultdict(set)
    errors = []
    groups = re.findall(
        r"slug: '([^']+)'", Path("docs/lib/reference/config.js").read_text()
    )
    for page in sorted(docs):
        body = clean(page)
        links = re.findall(
            r'(?:\]\(\s*<?|(?:src|href)=["\x27]|^\[[^\]]+\]:\s*<?)([^\s)>"\x27]+)',
            body,
            re.MULTILINE,
        )
        for link in links:
            url = urlsplit(link)
            if url.scheme or url.netloc or link.startswith(("//", "{")):
                continue
            dest, anchor = unquote(url.path), unquote(url.fragment)
            if dest.startswith("/") and page.startswith("docs/content/"):
                root = "docs/content" + dest.rstrip("/")
                options = [
                    root + ".mdx",
                    root + "/index.mdx",
                    "docs/public" + dest,
                    "docs/app" + dest + "/page.jsx",
                    "docs/app" + dest + "/route.js",
                ]
                if (
                    dest.startswith("/reference/")
                    and dest.count("/") == 2
                    and dest.split("/")[-1] in groups
                ):
                    options.append("docs/app/reference/[group]/page.jsx")
                target = next((p for p in options if p in paths), root)
            else:
                target = (
                    os.path.normpath(os.path.join(os.path.dirname(page), dest))
                    if dest
                    else page
                )
            if target in directories:
                target = next(
                    (
                        p
                        for p in (target + "/README.md", target + "/index.mdx")
                        if p in paths
                    ),
                    target,
                )
            if target not in paths and target not in directories:
                errors.append(f"{page} -> {link} (missing)")
            elif target in docs:
                graph[page].add(target)
                if anchor and anchor not in anchors(target):
                    errors.append(f"{page} -> {link} (anchor)")
    reached = set()
    queue = ["README.md"]
    while queue:
        item = queue.pop()
        if item not in reached:
            reached.add(item)
            queue.extend(graph[item])
    orphans = docs - reached
    if verbose:
        print(
            f"{len(docs)} documents, {len(errors)} link errors, {len(orphans)} unreachable"
        )
    if require_reachable:
        errors += ["Orphan: " + p for p in sorted(orphans)]
    return errors


if __name__ == "__main__":
    failures = check(files())
    for error in failures:
        print(error)
    raise SystemExit(bool(failures))
