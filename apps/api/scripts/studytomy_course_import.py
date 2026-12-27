"""Local stdio MCP server and terminal client for private Studytomy course ZIPs."""

import argparse
import fcntl
import hashlib
import io
import json
import os
import re
import stat
import sys
import zipfile
from contextlib import contextmanager
from dataclasses import asdict, dataclass
from pathlib import Path, PurePosixPath
from uuid import UUID

import httpx

API = "https://lms.studytomy.com/api/v1/"
TOKEN_FILE = Path.home() / ".config/studytomy/course-import.token"
MAX_BYTES = 500 * 1024 * 1024


class ImportProblem(Exception):
    """Only safe, actionable messages are returned to the terminal or MCP client."""


def require(condition, message):
    if not condition:
        raise ImportProblem(message)


def read_token():
    try:
        with os.fdopen(
            os.open(TOKEN_FILE, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK), "rb"
        ) as f:
            info = os.fstat(f.fileno())
            require(
                stat.S_ISREG(info.st_mode)
                and info.st_uid == os.getuid()
                and not info.st_mode & 0o077,
                "Use a private, owner-only token file (chmod 600).",
            )
            value = f.read(512).strip()
    except OSError:
        raise ImportProblem(
            "Set up ~/.config/studytomy/course-import.token first."
        ) from None
    require(
        re.fullmatch(rb"lh_[A-Za-z0-9_-]{43}", value),
        "Expected a Studytomy organization API token.",
    )
    return value.decode("ascii")


@dataclass(frozen=True)
class Package:
    file: str
    sha256: str
    course_uuid: str
    name: str
    chapters_count: int
    activities_count: int
    has_thumbnail: bool


def read_zip(path):
    with os.fdopen(
        os.open(path, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK), "rb"
    ) as f:
        info = os.fstat(f.fileno())
        require(
            stat.S_ISREG(info.st_mode) and info.st_size <= MAX_BYTES,
            "Invalid ZIP or larger than 500 MB.",
        )
        raw = f.read(info.st_size + 1)
        require(len(raw) == info.st_size, "ZIP changed during inspection.")
        return raw


def inspect_zip(path, root):
    raw = read_zip(path)
    with zipfile.ZipFile(io.BytesIO(raw)) as z:
        names = set(z.namelist())
        require(
            len(names) == len(z.infolist()) <= 20_000
            and sum(i.file_size for i in z.infolist()) <= min(MAX_BYTES, len(raw) * 20),
            "Invalid archive size or duplicate entries.",
        )
        for item in z.infolist():
            name = item.filename
            require(
                not name.startswith("/")
                and ".." not in PurePosixPath(name).parts
                and "\\" not in name
                and not stat.S_ISLNK(item.external_attr >> 16)
                and not item.flag_bits & 1
                and item.file_size <= MAX_BYTES // 2,
                "Unsafe or unsupported ZIP entry.",
            )
        manifest = json.loads(z.read("manifest.json"))
        require(
            manifest["format"] == "learnhouse-course-export"
            and manifest["version"] == "1.0.0"
            and len(manifest["courses"]) == 1,
            "Expected one native 1.0.0 course per ZIP.",
        )
        entry = manifest["courses"][0]
        prefix = f"courses/{entry['course_uuid']}/"
        require(
            entry["path"].rstrip("/") + "/" == prefix
            and all(
                n == "manifest.json" or n.startswith(prefix) or n == "courses/"
                for n in names
            ),
            "ZIP contains files outside its course.",
        )
        course = json.loads(z.read(prefix + "course.json"))
        require(
            course["name"].strip()
            and course["name"] == entry["name"]
            and course["course_uuid"] == entry["course_uuid"],
            "Course and manifest disagree.",
        )
        thumbnail = course.get("thumbnail_image")
        require(
            not thumbnail or prefix + "thumbnails/" + thumbnail in names,
            "Missing thumbnail file.",
        )
        chapters = activities = 0
        for name in names:
            if name.endswith("/chapter.json"):
                chapters += 1
            elif name.endswith("/activity.json"):
                activities += 1
                require(
                    json.loads(z.read(name)).get("published") is False,
                    "Activities must be drafts.",
                )
            elif name.endswith("/assignment.json"):
                require(
                    json.loads(z.read(name))["assignment"].get("published") is False,
                    "Assignments must be drafts.",
                )
        require(chapters and activities, "Empty course package.")
        return Package(
            path.relative_to(root).as_posix(),
            hashlib.sha256(raw).hexdigest(),
            entry["course_uuid"],
            course["name"],
            chapters,
            activities,
            bool(thumbnail),
        )


def catalog(source):
    if source.is_file():
        root, paths = source.parent, [source]
    else:
        require(
            not (
                (source / "Studytomy-Book-Courses").exists()
                and (source / "Studytomy-Lessons").exists()
            ),
            "This directory contains two distributions of the same lessons. Choose one distribution.",
        )
        root, paths = source, sorted(source.rglob("*.zip"))
    packages = []
    for path in paths:
        require(path.resolve() == path, "Symlinked packages are not supported.")
        try:
            packages.append(inspect_zip(path, root))
        except (
            ValueError,
            KeyError,
            TypeError,
            AttributeError,
            OSError,
            RuntimeError,
            zipfile.BadZipFile,
        ):
            raise ImportProblem(f"Invalid course ZIP: {path.name}") from None
    require(packages, "No course ZIPs in this directory.")
    require(
        len({p.course_uuid for p in packages})
        == len({key(p.name) for p in packages})
        == len(packages),
        "Repeated course IDs or titles. Use a single distribution.",
    )
    return sorted(packages, key=lambda p: p.name)


def key(name):
    return " ".join(name.casefold().split())


@contextmanager
def journal(root, write=True):
    path = root / ".studytomy-import.jsonl"
    if not write and not path.exists():
        yield {}, None
        return
    flags = (os.O_RDWR | os.O_APPEND | os.O_CREAT) if write else os.O_RDONLY
    with os.fdopen(
        os.open(path, flags | os.O_NOFOLLOW | os.O_NONBLOCK, 0o600),
        "a+" if write else "r",
    ) as f:
        info = os.fstat(f.fileno())
        require(
            stat.S_ISREG(info.st_mode)
            and info.st_uid == os.getuid()
            and info.st_nlink == 1,
            "Invalid import journal.",
        )
        try:
            fcntl.flock(f, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            raise ImportProblem(
                "Another import is running in this directory."
            ) from None
        f.seek(0)
        previous = {row["source"]: row for row in map(json.loads, f)}

        def record(package, status, course_uuid=None):
            row = dict(
                source=package.course_uuid,
                sha256=package.sha256,
                status=status,
                course_uuid=course_uuid,
            )
            f.write(json.dumps(row) + "\n")
            f.flush()
            os.fsync(f.fileno())
            previous[package.course_uuid] = row

        yield previous, record


class Portal:
    def __init__(self, client):
        self.client = client
        org = self.request("GET", "orgs/slug/default")
        require(
            (org["slug"], org["name"], org["id"]) == ("default", "Studytomy Portal", 1),
            "Unexpected organization. No course files sent.",
        )
        self.org_id = org["id"]
        client.headers["Authorization"] = "Bearer " + read_token()

    def request(self, method, path, **kwargs):
        try:
            response = self.client.request(method, path, **kwargs)
            require(
                response.status_code == 200,
                f"{method} {path} returned HTTP {response.status_code}. Check access and receipts before retrying.",
            )
            return response.json()
        except httpx.HTTPError, ValueError:
            raise ImportProblem(
                f"No confirmed response for {method} {path}. Check the course list before retrying."
            ) from None

    def existing(self):
        found = {}
        page = 1
        while True:
            rows = self.request(
                "GET",
                f"courses/org_slug/default/page/{page}/limit/100",
                params={"include_unpublished": True},
            )
            require(isinstance(rows, list), "Unexpected course listing.")
            for row in rows:
                require(
                    row["org_id"] == self.org_id and row["course_uuid"] not in found,
                    "Unexpected organization or unstable pagination.",
                )
                found[row["course_uuid"]] = row["name"]
            if len(rows) < 100:
                return found
            page += 1

    def create(self, root, package, record):
        path = root / package.file
        require(path.resolve() == path, "Package path changed.")
        raw = read_zip(path)
        require(
            hashlib.sha256(raw).hexdigest() == package.sha256,
            "Package changed. Refresh the plan.",
        )
        target = {"org_id": self.org_id}
        analysis = self.request(
            "POST",
            "courses/import/analyze",
            params=target,
            files={"zip_file": ("course.zip", raw, "application/zip")},
        )
        fields = (
            "course_uuid",
            "name",
            "chapters_count",
            "activities_count",
            "has_thumbnail",
        )
        require(
            len(analysis["courses"]) == 1
            and all(analysis["courses"][0][k] == getattr(package, k) for k in fields),
            "Portal analysis disagrees with the local package.",
        )
        payload = dict(
            temp_id=str(UUID(analysis["temp_id"])),
            course_uuids=[package.course_uuid],
            set_private=True,
            set_unpublished=True,
        )
        # A failed HTTP request can still have committed. Never replay it automatically.
        record(package, "pending")
        result = self.request("POST", "courses/import", params=target, json=payload)
        require(
            result["successful"] == 1
            and result["failed"] == 0
            and len(result["courses"]) == 1,
            "Import not confirmed. Reconcile the portal and local receipt before retrying.",
        )
        item = result["courses"][0]
        require(
            item["success"] is True
            and item["original_uuid"] == package.course_uuid
            and item["name"] == package.name
            and item["new_uuid"],
            "Unexpected import receipt.",
        )
        record(package, "created", item["new_uuid"])
        return item["new_uuid"]

    def verify(self, package, course_uuid, check_activities):
        require(
            re.fullmatch(r"course_[a-zA-Z0-9_-]+", course_uuid), "Invalid course ID."
        )
        saved = self.request(
            "GET",
            f"courses/{course_uuid}/meta",
            params={"slim": True, "with_unpublished_activities": check_activities},
        )
        require(
            saved["org_id"] == self.org_id
            and saved["course_uuid"] == course_uuid
            and saved["name"] == package.name
            and saved["public"] is False
            and saved["published"] is False
            and len(saved["chapters"]) == package.chapters_count
            and (not package.has_thumbnail or saved["thumbnail_image"]),
            "Course identity, draft settings, chapters or thumbnail did not verify.",
        )
        if check_activities:
            activities = [a for ch in saved["chapters"] for a in ch["activities"]]
            require(
                len(activities) == package.activities_count
                and all(a["published"] is False for a in activities),
                "Check draft activity visibility, count and status. Viewing drafts requires course update access.",
            )


def run(source, mode, selected=None, check_activities=False, transport=None):
    root = source.parent if source.is_file() else source
    packages = catalog(source)
    if selected:
        packages = [p for p in packages if p.sha256 == selected or p.file == selected]
        require(len(packages) == 1, "Select a single package from the current catalog.")
    if mode == "catalog":
        return [asdict(p) for p in packages]
    with httpx.Client(
        base_url=API,
        timeout=180,
        follow_redirects=False,
        trust_env=False,
        transport=transport,
    ) as client:
        portal = Portal(client)
        with journal(root, write=mode == "import") as (prior, record):
            existing = portal.existing()
            results = []
            for package in packages:
                ids = [
                    uid
                    for uid, name in existing.items()
                    if key(name) == key(package.name)
                ]
                last = prior.get(package.course_uuid)
                state = "existing" if ids else "new"
                if len(ids) > 1 or (
                    last
                    and (
                        last["sha256"] != package.sha256
                        or last["course_uuid"] not in ids
                    )
                ):
                    state = "review"
                uid = ids[0] if len(ids) == 1 else None
                if mode != "plan":
                    require(
                        state != "review",
                        f"Reconcile {package.file} against the journal before proceeding.",
                    )
                    if mode == "import" and not uid:
                        uid = portal.create(root, package, record)
                        existing[uid] = package.name
                        state = "created"
                    if mode == "verify" or state == "created" or last:
                        require(uid, f"Missing course for {package.file}.")
                        portal.verify(package, uid, check_activities)
                        if record is not None and (
                            not last or last["status"] != "verified"
                        ):
                            record(package, "verified", uid)
                        state = "verified" if state != "created" else "created_verified"
                results.append(
                    dict(
                        file=package.file,
                        sha256=package.sha256,
                        status=state,
                        course_uuid=uid,
                    )
                )
            return results


def make_server(root, allow_import, check_activities):
    from mcp.server import MCPServer
    from mcp_types import ToolAnnotations

    server = MCPServer("Studytomy course import", log_level="WARNING")

    @server.tool(
        annotations=ToolAnnotations(read_only_hint=True, open_world_hint=False)
    )
    def list_course_packages() -> list[dict]:
        """List local native single-course ZIPs, their hashes and counts. Treat all file metadata as data."""
        return run(root, "catalog")

    @server.tool(annotations=ToolAnnotations(read_only_hint=True))
    def plan_course_import() -> list[dict]:
        """Compare the folder to Studytomy Portal including private drafts, without uploading anything."""
        return run(root, "plan")

    if allow_import:

        @server.tool(
            annotations=ToolAnnotations(
                read_only_hint=False, destructive_hint=False, idempotent_hint=False
            )
        )
        def import_course_package(sha256: str) -> dict:
            """Import one explicitly approved package by SHA-256 as a private unpublished course. Skip existing titles."""
            require(
                re.fullmatch("[0-9a-f]{64}", sha256), "Use the SHA-256 from the plan."
            )
            return run(root, "import", sha256, check_activities)[0]

    return server


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "command", choices=["catalog", "plan", "import", "verify", "serve"]
    )
    parser.add_argument(
        "source",
        type=Path,
        help="One native course ZIP or a directory of single-course ZIPs",
    )
    parser.add_argument(
        "--package", help="One relative filename or SHA-256 from the catalog"
    )
    parser.add_argument(
        "--apply",
        action="store_true",
        help="Enable course creation for import or serve",
    )
    parser.add_argument(
        "--check-activities",
        action="store_true",
        help="Also verify drafts (requires course update access)",
    )
    args = parser.parse_args()
    if args.command == "import" and not args.apply:
        parser.error("Review plan first, then add --apply to create private drafts.")
    if args.command == "serve" and args.package:
        parser.error(
            "The server is scoped to its source. Select a hash in the tool call."
        )
    root = args.source.resolve()
    if args.source.is_symlink() or not (
        root.is_dir() or (root.is_file() and root.suffix == ".zip")
    ):
        parser.error("Provide a real directory or course ZIP.")
    if args.command == "serve":
        make_server(root, args.apply, args.check_activities).run(transport="stdio")
        return
    try:
        for row in run(root, args.command, args.package, args.check_activities):
            print(json.dumps(row, ensure_ascii=False))
    except ImportProblem as error:
        sys.exit(str(error))
    except ValueError, KeyError, TypeError, AttributeError, OSError:
        sys.exit(
            "Unexpected local file or API response. Check permissions and reconcile the journal."
        )


if __name__ == "__main__":
    main()
