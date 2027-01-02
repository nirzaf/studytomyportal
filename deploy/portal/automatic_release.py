"""Fail-closed routine-only Portal release policy.

The same reviewed source classifies Git changes in CI and independently checks
GitHub evidence from a root-owned forced SSH command. The automatic key never
invokes shell, diagnostics, manual rollback or arbitrary receiver arguments.
Install this file separately; preserve the existing four-file manual receiver.
"""
from __future__ import annotations

import base64
import hashlib
import io
import json
import os
from pathlib import Path, PurePosixPath
import re
import stat
import subprocess
import sys
import time
import zipfile
from urllib.error import HTTPError
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, ProxyHandler, Request, build_opener

REPOSITORY = "nirzaf/studytomyportal"
IMAGE_REPO = "ghcr.io/" + REPOSITORY
API = "https://api.github.com/repos/" + REPOSITORY
RULESET_ID = 27919587
ACTIONS_APP = 15368
SHA = r"[0-9a-f]{40}"
HASH = r"[0-9a-f]{64}"
NUMBER = r"[1-9][0-9]{0,15}"
MAX_FILES = 300  # GitHub compare reports at most 300 files; refuse at the cap.
MAX_API_BYTES = 8 * 1024 * 1024
MAX_TEXT_BYTES = 256 * 1024
MAX_RECEIPT_BYTES = 4096
WORKFLOW = ".github/workflows/deploy-portal.yml"
CHECKS = {
    ".github/workflows/ci-build.yml": ("Full regression",),
    ".github/workflows/practice.yml": ("Practice regression",),
    ".github/workflows/website.yml": ("website",),
    ".github/workflows/repository-security.yml": (
        "Secret history and source scan", "Dependency vulnerability scan",
    ),
}
# Exact tree/blob identities of release infrastructure. Owner must explicitly
# refresh the root-owned manifest after reviewing any change to these paths.
TRUSTED_PATHS = (
    ".github/workflows", "scripts", "deploy/portal", "apps/api", "Dockerfile",
    ".bun-version", "bun.lock", "package.json", "packages/bun.lock",
    "packages/package.json", "apps/web/bun.lock", "apps/web/package.json",
    "apps/web/next.config.js", "apps/web/proxy.ts",
    "apps/web/instrumentation.ts", "apps/web/instrumentation-client.ts",
    "apps/web/tsconfig.json",
)
SAFE_PREFIXES = (
    "apps/web/components/Studytomy/", "apps/web/components/Playground/",
    "apps/web/components/ui/", "apps/web/components/Skeletons/",
    "apps/web/components/Footer/", "apps/web/components/Footers/",
    "apps/web/components/Landings/", "apps/web/locales/",
    "apps/web/public/", "apps/website/components/", "apps/website/tests/e2e/",
    "apps/practice/components/guide/", "apps/practice/components/learning/",
    "apps/practice/tests/e2e/", "packages/tomy/", "packages/ui/",
    "packages/game-player/", "packages/game-engine/", "packages/learning-types/",
)
SOURCE_SUFFIXES = {
    ".ts", ".tsx", ".css", ".scss", ".json", ".md", ".svg", ".png", ".jpg",
    ".jpeg", ".webp", ".gif", ".avif", ".woff", ".woff2", ".mp3", ".ogg",
    ".wav", ".glb", ".gltf",
}
PUBLIC_SUFFIXES = SOURCE_SUFFIXES - {".ts", ".tsx", ".json", ".md", ".css", ".scss"}
TEXT_SUFFIXES = {".ts", ".tsx", ".css", ".scss", ".json", ".md", ".svg", ".gltf"}
# Deliberately conservative: an ambiguous path is a manual release, not an
# exception to be guessed by the agent. All backend and server-route code is
# outside the allowlist. A sensitive name even inside a UI tree is manual.
SENSITIVE = re.compile(
    r"auth|credential|token|session|password|security|permission|billing|payment|"
    r"oauth|sso|admin|migration|schema|database|postgres|sqlite|sql|secret|"
    r"workflow|deploy|rollback|backup|config|middleware|proxy|policy|"
    r"(?:^|[/_.-])(?:package|lock|license|server|api)(?:$|[/_.-])|service[-_]?worker|"
    r"(?:^|[/_.-])roles?(?:$|[/_.-])", re.IGNORECASE,
)
# Even within an allowed presentation path, authentication/permission logic,
# network or server execution, credentials, HTML injection and security-bearing
# dependencies are not routine. This is a high-signal lexical check of both
# exact complete blobs, not a claim that arbitrary program semantics can be
# proved by a path or regular expression.
RISKY_TEXT = re.compile(
    r"\b(?:authenticate|authenticated|authentication|authorization|authorize|authorized|"
    r"isAuthenticated|isAuthorized|getSession|useSession|requireSession|signIn|signOut|useAuth|getAuth|"
    r"requireAuth|requirePermission|hasPermission|checkPermission|isAdmin|hasRole|requireRole|"
    r"currentUser|currentAccount|userId|accountId|useCurrentUser|requireUser|requireLogin|isOwner|isStaff|isTeacher|canEdit|canManage|"
    r"access[_-]?token|refresh[_-]?token|api[_-]?key|password|credential|clientSecret|"
    r"jwt|csrf|cors|oauth|bearer|LH_access|LH_refresh|"
    r"fetch|axios|XMLHttpRequest|WebSocket|sendBeacon|eval|dangerouslySetInnerHTML|"
    r"innerHTML|outerHTML|insertAdjacentHTML)\b|"
    r"\b(?:user|account|profile)\s*\?*\.\s*(?:role|roles|permissions?)\b|"
    r"\b(?:permission|role)\s*(?:===|==|!==|!=)|"
    r"\b(?:process|import\.meta)\s*\.\s*env\b|"
    r"\bdocument\s*\.\s*cookie\b|\bnavigator\s*\.\s*credentials\b|\bnew\s+Function\b|"
    r"""['"]use server['"]|javascript\s*:|data\s*:\s*text/html|"""
    r"\b(?:localStorage|sessionStorage)\s*\.\s*(?:getItem|setItem|removeItem)\s*"
    r"""\(\s*['"][^'"]*(?:token|auth|session|password|credential|account|profile|record|permission|role)|"""
    r"<\s*(?:script|foreignObject)\b",
    re.IGNORECASE,
)
IMPORT_PATH = re.compile(r"""(?:\bfrom\s*|\bimport\s*(?:\(\s*)?|\brequire\s*\(\s*)['"]([^'"]+)['"]""")
RISKY_IMPORT = re.compile(
    r"auth|token|session|permission|credential|security|billing|payment|migration|"
    r"schema|middleware|server-only|next/(?:server|headers)|node:|child_process|"
    r"^(?:fs|http|https|net|tls)$|(?:^|[/_.-])(?:api|roles?|server)(?:$|[/_.-])",
    re.IGNORECASE,
)
SAFE_ENV = {
    "PATH": "/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin",
    "HOME": "/root", "LANG": "C.UTF-8", "LC_ALL": "C.UTF-8",
}
TOOLING = Path(__file__).resolve().parent
MANIFEST_NAME = "automatic-release-trust.json"


class Refused(ValueError):
    """Fixed, non-secret reason for refusing an automated publication."""


class Pending(Refused):
    """A required main check has not completed yet."""


def require(condition, reason):
    if not condition:
        raise Refused(reason)


def routine_path(value):
    if not isinstance(value, str) or not re.fullmatch(r"[A-Za-z0-9_./()@+ -]{1,500}", value):
        return False
    p = PurePosixPath(value)
    if p.is_absolute() or str(p) != value or any(x in (".", "..") or x.startswith(".") for x in p.parts):
        return False
    if not any(value.startswith(prefix) for prefix in SAFE_PREFIXES) or SENSITIVE.search(value):
        return False
    extensions = PUBLIC_SUFFIXES if value.startswith("apps/web/public/") else SOURCE_SUFFIXES
    return p.suffix.lower() in extensions


def routine_files(files):
    if not isinstance(files, list) or not (0 < len(files) < MAX_FILES):
        return False
    for file in files:
        if not isinstance(file, dict):
            return False
        status = file.get("status")
        name = file.get("filename")
        if status not in {"added", "modified", "removed", "renamed", "copied"} or not routine_path(name):
            return False
        old = file.get("previous_filename")
        if status in {"renamed", "copied"} and not routine_path(old):
            return False
        if old is not None and not routine_path(old):
            return False
        # An existing test may not be removed, replaced, renamed, copied or
        # modified in the automatic path. Adding a new ordinary test is allowed.
        if status != "added" and any(
            re.search(r"(?:^|/)(?:tests?|__tests__)/|\.(?:test|spec|pw|e2e)\.", p)
            for p in (name, old) if isinstance(p, str)
        ):
            return False
    return True


def text_safe(path, content):
    if PurePosixPath(path).suffix.lower() not in TEXT_SUFFIXES:
        return True
    if len(content) > MAX_TEXT_BYTES:
        return False
    try:
        text = content.decode("utf-8")
    except UnicodeError:
        return False
    if "\0" in text or RISKY_TEXT.search(text):
        return False
    if any(RISKY_IMPORT.search(value) for value in IMPORT_PATH.findall(text)):
        return False
    if path.lower().endswith(".svg") and (
        re.search(r"""\son[a-z]+\s*=|(?:xlink:)?href\s*=\s*['"](?:https?:|//)""", text, re.IGNORECASE)
    ):
        return False
    return True


def blob_hash(content):
    return hashlib.sha1(b"blob " + str(len(content)).encode("ascii") + b"\0" + content).hexdigest()


def git(*args):
    return subprocess.check_output(
        ["git", *args], stderr=subprocess.DEVNULL, timeout=20,
    )


def local_manifest(revision):
    require(re.fullmatch(SHA, revision), "Invalid trusted revision")
    require(git("rev-parse", revision + "^{commit}").decode().strip() == revision,
            "Trusted source is not a commit")
    result = {}
    for path in TRUSTED_PATHS:
        line = git("ls-tree", revision, "--", path).decode().rstrip("\n")
        fields, returned = line.split("\t")
        mode, kind, digest = fields.split()
        require(returned == path and mode in {"040000", "100644", "100755"}
                and kind in {"blob", "tree"} and re.fullmatch(SHA, digest),
                "Trusted path absent or changed type")
        result[path] = {"mode": mode, "type": kind, "sha": digest}
    return {"schema": 1, "revision": revision, "paths": result}


def classify_local(previous, revision, trusted):
    if not all(re.fullmatch(SHA, value) for value in (previous, revision, trusted)):
        return False
    try:
        if subprocess.run(["git", "merge-base", "--is-ancestor", previous, revision],
                          stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=20).returncode:
            return False
        if subprocess.run(["git", "merge-base", "--is-ancestor", trusted, revision],
                          stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=20).returncode:
            return False
        if local_manifest(revision)["paths"] != local_manifest(trusted)["paths"]:
            return False
        records = git("diff", "--raw", "-z", "--no-abbrev", "--find-renames", previous, revision).decode().split("\0")
        require(records.pop() == "", "Incomplete Git diff")
        files = []
        while records:
            header, name = records.pop(0), records.pop(0)
            oldmode, newmode, oldsha, newsha, code = header.removeprefix(":").split()
            if oldmode not in {"000000", "100644"} or newmode not in {"000000", "100644"}:
                return False
            if re.fullmatch(r"[RC][0-9]{1,3}", code):
                candidate = records.pop(0)
                file = {"status": "renamed" if code[0] == "R" else "copied",
                        "filename": candidate, "previous_filename": name}
            else:
                candidate = name
                file = {"status": {"A": "added", "M": "modified", "D": "removed"}.get(code),
                        "filename": candidate}
            if not routine_files([file]):
                return False
            for mode, digest, path in [(oldmode, oldsha, name), (newmode, newsha, candidate)]:
                if mode == "000000" or PurePosixPath(path).suffix.lower() not in TEXT_SUFFIXES:
                    continue
                require(re.fullmatch(SHA, digest), "Invalid changed Git blob")
                if int(git("cat-file", "-s", digest)) > MAX_TEXT_BYTES:
                    return False
                content = git("cat-file", "blob", digest)
                if blob_hash(content) != digest or not text_safe(path, content):
                    return False
            files.append(file)
        return routine_files(files)
    except (Refused, OSError, subprocess.SubprocessError, ValueError, IndexError, UnicodeError):
        return False


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        # The runner token must never be forwarded to a new destination.
        return None


class GitHub:
    def __init__(self, token):
        require(isinstance(token, str) and re.fullmatch(r"[A-Za-z0-9_.-]{20,2048}", token),
                "Missing or malformed limited runner credential")
        self.token = token

    def get(self, endpoint):
        require(endpoint.startswith("/") and not endpoint.startswith("//"), "Invalid GitHub request")
        request = self.request(endpoint)
        try:
            with build_opener(ProxyHandler({}), NoRedirect()).open(request, timeout=15) as response:
                data = response.read(MAX_API_BYTES + 1)
            require(len(data) <= MAX_API_BYTES, "GitHub evidence too large")
            return json.loads(data)
        except (OSError, ValueError):
            # Do not include exception strings, response bodies or request headers.
            raise Refused("GitHub evidence unavailable or invalid") from None

    def request(self, endpoint):
        require(endpoint.startswith("/") and not endpoint.startswith("//"), "Invalid GitHub request")
        return Request(API + endpoint, headers={
            "Authorization": "Bearer " + self.token,
            "Accept": "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28",
            "User-Agent": "studytomy-automatic-release",
        })

    def download_artifact(self, artifact_id):
        require(id_number(artifact_id), "Invalid artifact identifier")
        opener = build_opener(ProxyHandler({}), NoRedirect())
        request = self.request(f"/actions/artifacts/{artifact_id}/zip")
        try:
            with opener.open(request, timeout=15):
                raise Refused("Expected GitHub artifact storage redirect")
        except HTTPError as error:
            # Documented GitHub artifact redirect response. Never follow it
            # with the authorization header or log the signed storage URL.
            location = error.headers.get("Location", "")
            code = error.code
            error.close()
            require(code == 302, "GitHub artifact download unavailable")
        except OSError:
            raise Refused("GitHub artifact download unavailable") from None
        target = urlsplit(location)
        host = target.hostname or ""
        require(target.scheme == "https" and not target.username and not target.password
                and target.port in (None, 443) and not target.fragment
                and (host == "results-receiver.actions.githubusercontent.com"
                     or host.endswith(".blob.core.windows.net")),
                "Artifact storage destination is not an official HTTPS host")
        unsigned = Request(location, headers={"User-Agent": "studytomy-automatic-release",
                                              "Accept": "application/zip"})
        try:
            with opener.open(unsigned, timeout=15) as response:
                data = response.read(MAX_RECEIPT_BYTES + 1)
        except OSError:
            raise Refused("Artifact bytes unavailable") from None
        require(len(data) <= MAX_RECEIPT_BYTES, "Artifact receipt is oversized")
        return data


def current_main(api, revision):
    branch = api.get("/branches/main")
    require(branch.get("name") == "main" and branch.get("protected") is True
            and branch.get("commit", {}).get("sha") == revision,
            "Current protected main is not the requested revision")


def verify_governance(api):
    rules = api.get("/rules/branches/main")
    require(isinstance(rules, list), "Branch rules unavailable")
    own = {}
    for row in rules:
        if row.get("ruleset_id") == RULESET_ID and row.get("ruleset_source") == REPOSITORY:
            require(row.get("type") not in own, "Duplicate protected rule")
            own[row.get("type")] = row.get("parameters") or {}
    require(set(own) == {"required_status_checks", "pull_request", "non_fast_forward", "deletion"},
            "Required main protection rules changed")
    context = own["required_status_checks"]
    expected = {(name, ACTIONS_APP) for names in CHECKS.values() for name in names}
    require(context.get("strict_required_status_checks_policy") is True
            and context.get("do_not_enforce_on_create") is False
            and {(x.get("context"), x.get("integration_id")) for x in context.get("required_status_checks", [])} == expected,
            "Required exact CI/security rule changed")
    rule = api.get(f"/rulesets/{RULESET_ID}")
    require(rule.get("id") == RULESET_ID and rule.get("enforcement") == "active"
            and rule.get("target") == "branch"
            and rule.get("conditions", {}).get("ref_name") == {"include": ["refs/heads/main"], "exclude": []}
            and not rule.get("bypass_actors"),
            "Main ruleset is not the reviewed rule")
    # A read-only GitHub token cannot inspect bypass_actors (GitHub omits it).
    # During installation an administrator verifies the empty actor list. This
    # independent gate still requires the real checks even if rules later drift.


def validate_manifest(manifest):
    require(isinstance(manifest, dict) and set(manifest) == {"schema", "revision", "paths"}
            and manifest.get("schema") == 1 and re.fullmatch(SHA, manifest.get("revision", ""))
            and set(manifest.get("paths", {})) == set(TRUSTED_PATHS),
            "Installed trust manifest is invalid")
    for item in manifest["paths"].values():
        require(isinstance(item, dict) and set(item) == {"mode", "type", "sha"}
                and item["mode"] in {"040000", "100644", "100755"}
                and item["type"] in {"tree", "blob"} and re.fullmatch(SHA, item["sha"]),
                "Installed trust manifest entry is invalid")


class GitTrees:
    """Read exact Git tree IDs/modes and bounded source blobs without execution."""
    def __init__(self, api):
        self.api = api
        self.cache = {}
        self.roots = {}
        self.blobs = {}

    def root(self, revision):
        if revision not in self.roots:
            commit = self.api.get("/git/commits/" + revision)
            require(commit.get("sha") == revision and re.fullmatch(SHA, commit.get("tree", {}).get("sha", "")),
                    "Candidate Git tree unavailable")
            self.roots[revision] = commit["tree"]["sha"]
        return self.roots[revision]

    def entries(self, digest):
        if digest not in self.cache:
            require(len(self.cache) < 128, "Too many independent Git trees to classify safely")
            data = self.api.get("/git/trees/" + digest)
            require(data.get("sha") == digest and data.get("truncated") is False
                    and isinstance(data.get("tree"), list), "Trusted Git tree is incomplete")
            self.cache[digest] = data["tree"]
        return self.cache[digest]

    def lookup(self, revision, path):
        digest = self.root(revision)
        parts = PurePosixPath(path).parts
        for index, part in enumerate(parts):
            matches = [row for row in self.entries(digest) if row.get("path") == part]
            require(len(matches) == 1, "Git path missing or ambiguous")
            item = matches[0]
            if index == len(parts) - 1:
                return {key: item.get(key) for key in ("mode", "type", "sha")}
            require(item.get("type") == "tree" and item.get("mode") == "040000"
                    and re.fullmatch(SHA, item.get("sha", "")), "Git path is not a tree")
            digest = item["sha"]
        raise Refused("Invalid Git path")

    def text_blob(self, digest):
        if digest not in self.blobs:
            require(len(self.blobs) < MAX_FILES * 2, "Too many changed text blobs")
            item = self.api.get("/git/blobs/" + digest)
            require(item.get("sha") == digest and item.get("encoding") == "base64"
                    and isinstance(item.get("size"), int) and 0 <= item["size"] <= MAX_TEXT_BYTES
                    and isinstance(item.get("content"), str), "Changed Git blob is unavailable or oversized")
            data = base64.b64decode("".join(item["content"].split()), validate=True)
            require(len(data) == item["size"] and blob_hash(data) == digest,
                    "Changed Git blob bytes do not match their identity")
            self.blobs[digest] = data
        return self.blobs[digest]


def ancestor_comparison(api, previous, revision):
    require(previous != revision, "Requested source is already the live revision")
    data = api.get(f"/compare/{previous}...{revision}?per_page=1")
    require(data.get("status") == "ahead" and data.get("behind_by") == 0
            and data.get("base_commit", {}).get("sha") == previous
            and data.get("merge_base_commit", {}).get("sha") == previous,
            "Source is not a verified ancestor")
    return data


def verify_trust(api, revision, manifest, trees):
    validate_manifest(manifest)
    if manifest["revision"] != revision:
        ancestor_comparison(api, manifest["revision"], revision)
    for path, expected in manifest["paths"].items():
        require(trees.lookup(revision, path) == expected,
                "Release infrastructure changed; explicit review required")


def verify_comparison(api, previous, revision, trees):
    data = ancestor_comparison(api, previous, revision)
    files = data.get("files")
    require(routine_files(files), "Sensitive, unknown or incomplete source change requires manual review")
    for file in files:
        status, name = file["status"], file["filename"]
        checks = []
        if status != "added":
            checks.append((previous, (file.get("previous_filename") or name)))
        if status != "removed":
            checks.append((revision, name))
        for source, path in checks:
            item = trees.lookup(source, path)
            require(item["mode"] == "100644" and item["type"] == "blob"
                    and re.fullmatch(SHA, item["sha"]),
                    "Routine change is not a regular nonexecutable source file")
            if PurePosixPath(path).suffix.lower() in TEXT_SUFFIXES:
                require(text_safe(path, trees.text_blob(item["sha"])),
                        "Source contains sensitive behavior or unverifiable text; manual review required")


def id_number(value):
    return isinstance(value, int) and not isinstance(value, bool) and value > 0


def jobs_for(api, run, attempt):
    data = api.get(f"/actions/runs/{run}/attempts/{attempt}/jobs?per_page=100")
    jobs = data.get("jobs")
    require(isinstance(jobs, list) and data.get("total_count") == len(jobs) <= 100,
            "Workflow job evidence incomplete")
    return jobs


def succeeded(jobs, name):
    found = [job for job in jobs if job.get("name") == name]
    if len(found) > 1:
        raise Refused("Ambiguous required workflow job")
    if not found or found[0].get("status") != "completed":
        raise Pending("Required workflow job not complete")
    require(found[0].get("conclusion") == "success", "Required CI or security job failed")


def verify_checks(api, revision):
    data = api.get(f"/actions/runs?head_sha={revision}&event=push&branch=main&per_page=100")
    runs = data.get("workflow_runs")
    require(isinstance(runs, list) and data.get("total_count") == len(runs) <= 100,
            "Current validation evidence incomplete")
    selected = {}
    for path, names in CHECKS.items():
        matches = [run for run in runs if run.get("path") == path]
        if not matches:
            raise Pending("Required exact main workflow not available")
        require(all(id_number(run.get("run_number")) and id_number(run.get("run_attempt"))
                    and id_number(run.get("id")) for run in matches),
                "Invalid workflow run identity")
        run = max(matches, key=lambda row: (row["run_number"], row["run_attempt"]))
        require(run.get("event") == "push" and run.get("head_branch") == "main"
                and run.get("head_sha") == revision
                and run.get("repository", {}).get("full_name") == REPOSITORY,
                "Required workflow belongs to another source")
        jobs = jobs_for(api, run["id"], run["run_attempt"])
        for name in names:
            succeeded(jobs, name)
        selected[path] = run
    return selected


def verified_artifact_json(api, run_id, revision, name, filename, max_file_bytes):
    data = api.get(f"/actions/runs/{run_id}/artifacts?name={name}")
    artifacts = data.get("artifacts")
    require(data.get("total_count") == 1 and isinstance(artifacts, list) and len(artifacts) == 1,
            "Exact immutable receipt is missing or ambiguous")
    artifact = artifacts[0]
    require(artifact.get("name") == name and artifact.get("expired") is False
            and id_number(artifact.get("id"))
            and 0 < artifact.get("size_in_bytes", 0) <= MAX_RECEIPT_BYTES
            and re.fullmatch("sha256:" + HASH, artifact.get("digest", ""))
            and artifact.get("workflow_run", {}).get("id") == run_id
            and artifact.get("workflow_run", {}).get("head_sha") == revision,
            "Receipt identity is not verified")
    raw = api.download_artifact(artifact["id"])
    require(len(raw) == artifact["size_in_bytes"]
            and "sha256:" + hashlib.sha256(raw).hexdigest() == artifact["digest"],
            "Receipt archive bytes do not match immutable receipt metadata")
    try:
        with zipfile.ZipFile(io.BytesIO(raw)) as archive:
            entries = archive.infolist()
            require(len(entries) == 1 and entries[0].filename == filename
                    and not entries[0].is_dir() and entries[0].file_size <= max_file_bytes
                    and not entries[0].flag_bits & 1
                    and (entries[0].external_attr >> 16) & 0o170000 in {0, stat.S_IFREG},
                    "Receipt archive contains unexpected content")
            return json.loads(archive.read(entries[0]))
    except (zipfile.BadZipFile, OSError, ValueError, RuntimeError):
        raise Refused("Receipt archive cannot be verified") from None


def verify_build(api, run_id, attempt, revision, digest):
    run = api.get(f"/actions/runs/{run_id}")
    require(run.get("id") == run_id and run.get("run_attempt") == attempt
            and run.get("path") == WORKFLOW and run.get("head_sha") == revision
            and run.get("head_branch") == "main" and run.get("event") == "push"
            and run.get("status") == "in_progress"
            and run.get("repository", {}).get("full_name") == REPOSITORY,
            "Automatic publication is not the current trusted push workflow attempt")
    jobs = jobs_for(api, run_id, attempt)
    succeeded(jobs, "Check that main passed its checks")
    succeeded(jobs, "Build and publish the Portal image")
    build = next(j for j in jobs if j.get("name") == "Build and publish the Portal image")
    for name in ("Build the combined image", "Smoke-test the image",
                 "Push to GitHub Container Registry", "Retain immutable automatic image receipt"):
        steps = [step for step in build.get("steps", []) if step.get("name") == name]
        require(len(steps) == 1 and steps[0].get("status") == "completed"
                and steps[0].get("conclusion") == "success",
                "Trusted image-build or receipt step did not pass")
    active = [j for j in jobs if j.get("name") in {
        "Deploy to lms.studytomy.com", "Reconnect to lms.studytomy.com on a fresh runner",
    } and j.get("status") == "in_progress"]
    require(len(active) == 1, "No unique active Portal publish job")
    receipt = verified_artifact_json(
        api, run_id, revision, f"portal-image-{run_id}-{attempt}-{digest}",
        "portal-image-receipt.json", 1024,
    )
    require(receipt == {"source": revision, "image": f"{IMAGE_REPO}@sha256:{digest}",
                        "run": str(run_id), "attempt": str(attempt)},
            "Image receipt does not bind the exact source, run, attempt and image")


def check_policy(api, revision, manifest):
    """Actual read-only runner diagnostic; never sends a receiver command."""
    current_main(api, revision)
    verify_governance(api)
    verify_trust(api, revision, manifest, GitTrees(api))
    runs = verify_checks(api, revision)
    practice = runs[".github/workflows/practice.yml"]
    plan = verified_artifact_json(
        api, practice["id"], revision,
        f"affected-plan-{practice['id']}-{practice['run_attempt']}",
        "studytomy-affected-plan.json", 128 * 1024,
    )
    require(isinstance(plan, dict) and plan.get("reliable") is True,
            "Current main affected-plan evidence is invalid")
    current_main(api, revision)


def guarded_command(command):
    match = re.fullmatch(
        rf"publish-auto ({NUMBER}) ({NUMBER}) ({re.escape(IMAGE_REPO)}@sha256:({HASH})) "
        rf"({SHA}) ({SHA}) ((?:{SHA}|sha256:{HASH})) ({HASH})", command,
    )
    require(match is not None, "Only a verified automatic Portal publish is allowed")
    run, attempt, image, digest, revision, previous, identity, tooling = match.groups()
    require(revision != "0" * 40 and previous != "0" * 40,
            "Invalid candidate or predecessor")
    return int(run), int(attempt), image, digest, revision, previous, identity, tooling


def verify_evidence(api, command, manifest):
    run, attempt, image, digest, revision, previous, identity, tooling = guarded_command(command)
    current_main(api, revision)
    verify_governance(api)
    trees = GitTrees(api)
    verify_trust(api, revision, manifest, trees)
    verify_comparison(api, previous, revision, trees)
    verify_checks(api, revision)
    verify_build(api, run, attempt, revision, digest)
    current_main(api, revision)
    return f"publish {image} {revision} {previous} {identity} {tooling}"


def root_owned(path, directory=False):
    state = path.lstat()
    require(not path.is_symlink() and state.st_uid == 0
            and not state.st_mode & (stat.S_IWGRP | stat.S_IWOTH)
            and (stat.S_ISDIR(state.st_mode) if directory else stat.S_ISREG(state.st_mode)),
            "Installed automatic release tooling is not trusted")


def installed_manifest():
    require(os.geteuid() == 0, "Automatic receiver must use its installed root-owned context")
    root_owned(TOOLING, directory=True)
    for name in (Path(__file__).name, MANIFEST_NAME, "receive.py", "approved-migrations.txt"):
        root_owned(TOOLING / name)
    # Existing receiver and deploy.sh retain the migration guard: if there is
    # ANY approved migration, it must remain a manual release. An empty list
    # means its normal read-only guard denies every pending revision.
    approved = (TOOLING / "approved-migrations.txt").read_text()
    require(not any(line.split("#", 1)[0].strip() for line in approved.splitlines()),
            "Migration approval exists; automatic publication is disabled")
    path = TOOLING / MANIFEST_NAME
    require(path.stat().st_size <= 16384, "Installed trust manifest is oversized")
    return json.loads(path.read_text())


def forced_release(command):
    # Reject a rollback, check or any arbitrary shell input before reading the
    # credential or connecting to GitHub.
    guarded_command(command)
    manifest = installed_manifest()
    # A restricted key may not supply environment settings or a proxy.
    os.environ.clear()
    os.environ.update(SAFE_ENV)
    token = sys.stdin.buffer.read(2049)
    require(len(token) <= 2048, "Invalid limited runner credential")
    api = GitHub(token.decode("ascii"))
    original = verify_evidence(api, command, manifest)
    return subprocess.run(
        ["/usr/bin/python3", "-I", str(TOOLING / "receive.py")],
        env={**SAFE_ENV, "SSH_ORIGINAL_COMMAND": original}, input=token, check=False,
    ).returncode


def main():
    if "SSH_ORIGINAL_COMMAND" in os.environ:
        require(not sys.argv[1:], "Unexpected automatic receiver arguments")
        return forced_release(os.environ["SSH_ORIGINAL_COMMAND"])
    args = sys.argv[1:]
    if len(args) == 4 and args[0] == "--classify":
        print("true" if classify_local(*args[1:]) else "false")
        return 0
    if len(args) == 2 and args[0] == "--manifest":
        print(json.dumps(local_manifest(args[1]), indent=2))
        return 0
    if len(args) == 2 and args[0] == "--check-policy":
        require(re.fullmatch(SHA, args[1]), "Invalid current revision")
        check_policy(GitHub(os.environ.get("GH_TOKEN")), args[1], local_manifest(args[1]))
        print("Read-only automatic Portal policy evidence verified; no publication attempted.")
        return 0
    if len(args) == 2 and args[0] == "--wait-ci":
        require(re.fullmatch(SHA, args[1]), "Invalid current revision")
        deadline = time.monotonic() + 2700
        api = GitHub(os.environ.get("GH_TOKEN"))
        while True:
            current_main(api, args[1])
            try:
                verify_checks(api, args[1])
                return 0
            except Pending:
                require(time.monotonic() < deadline, "Timed out waiting for exact main validation")
                time.sleep(30)
    raise Refused("Invalid automatic release invocation")


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Refused as exc:
        print(f"Automatic Portal release refused: {exc}", file=sys.stderr)
        sys.exit(1)
    except Exception:
        # Out-of-shape external evidence, invalid manifest or IO failure.
        # Never include external payloads, subprocess stderr or credentials.
        print("Automatic Portal release refused: invalid or unavailable evidence", file=sys.stderr)
        sys.exit(1)
