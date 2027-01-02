"""Hermetic policy tests. No real SSH, API token, registry or production DB."""
import base64
import copy
import hashlib
import io
import json
import os
from pathlib import Path
import subprocess
import tempfile
import unittest
import zipfile
from urllib.error import HTTPError
from unittest.mock import patch

import automatic_release as policy

OLD = "a" * 40
NEW = "b" * 40
IMAGE = "c" * 64
TOOL = "d" * 64
RUN = 12345
ATTEMPT = 1
SAFE = "packages/tomy/panel/Tomy.tsx"
TOKEN = "fixture-token-not-a-real-secret"
COMMAND = f"publish-auto {RUN} {ATTEMPT} {policy.IMAGE_REPO}@sha256:{IMAGE} {NEW} {OLD} {OLD} {TOOL}"
PUBLISH = f"publish {policy.IMAGE_REPO}@sha256:{IMAGE} {NEW} {OLD} {OLD} {TOOL}"


def ident(value):
    return hashlib.sha1(value.encode()).hexdigest()


def job(name, conclusion="success", status="completed", **kwargs):
    return dict(name=name, status=status, conclusion=conclusion, **kwargs)


class Fixture:
    def __init__(self):
        self.rows = {}
        self.calls = []
        self.manifest = {"schema": 1, "revision": OLD, "paths": {}}
        for path in policy.TRUSTED_PATHS:
            tree = path in {".github/workflows", "scripts", "deploy/portal", "apps/api"}
            self.manifest["paths"][path] = {
                "mode": "040000" if tree else "100644", "type": "tree" if tree else "blob",
                "sha": ident("trusted:" + path),
            }
        for rev in (OLD, NEW):
            source = f"export const size = {1 if rev == OLD else 2};".encode()
            self.set_source(rev, source)
        self.rows["/branches/main"] = {"name": "main", "protected": True, "commit": {"sha": NEW}}
        self.rows["/rules/branches/main"] = [
            {"type": kind, "ruleset_id": policy.RULESET_ID, "ruleset_source": policy.REPOSITORY,
             "parameters": params} for kind, params in (
                ("pull_request", {"required_approving_review_count": 0}), ("non_fast_forward", None),
                ("deletion", None), ("required_status_checks", {
                    "strict_required_status_checks_policy": True, "do_not_enforce_on_create": False,
                    "required_status_checks": [
                        {"context": name, "integration_id": policy.ACTIONS_APP}
                        for names in policy.CHECKS.values() for name in names
                    ],
                }),
            )]
        self.rule = f"/rulesets/{policy.RULESET_ID}"
        self.rows[self.rule] = {
            "id": policy.RULESET_ID, "target": "branch", "enforcement": "active",
            "conditions": {"ref_name": {"include": ["refs/heads/main"], "exclude": []}},
        }
        self.comparison = f"/compare/{OLD}...{NEW}?per_page=1"
        self.rows[self.comparison] = {
            "status": "ahead", "behind_by": 0, "base_commit": {"sha": OLD},
            "merge_base_commit": {"sha": OLD},
            "files": [{"filename": SAFE, "status": "modified"}],
        }
        runs = []
        for i, (path, names) in enumerate(policy.CHECKS.items(), 1):
            row = {"id": i, "run_number": 5, "run_attempt": 1, "path": path,
                   "event": "push", "head_branch": "main", "head_sha": NEW,
                   "repository": {"full_name": policy.REPOSITORY}}
            runs.append(row)
            self.rows[f"/actions/runs/{i}/attempts/1/jobs?per_page=100"] = {
                "jobs": [job(name) for name in names], "total_count": len(names),
            }
        self.runs = f"/actions/runs?head_sha={NEW}&event=push&branch=main&per_page=100"
        self.rows[self.runs] = {"workflow_runs": runs, "total_count": len(runs)}
        self.run = f"/actions/runs/{RUN}"
        self.rows[self.run] = {
            "id": RUN, "run_attempt": ATTEMPT, "path": policy.WORKFLOW,
            "head_sha": NEW, "head_branch": "main", "event": "push",
            "status": "in_progress", "repository": {"full_name": policy.REPOSITORY},
        }
        self.jobs = f"/actions/runs/{RUN}/attempts/{ATTEMPT}/jobs?per_page=100"
        self.rows[self.jobs] = {"total_count": 3, "jobs": [
            job("Check that main passed its checks"), job("Build and publish the Portal image",
                steps=[job(name) for name in ("Build the combined image", "Smoke-test the image",
                    "Push to GitHub Container Registry", "Retain immutable automatic image receipt")]),
            job("Deploy to lms.studytomy.com", conclusion=None, status="in_progress"),
        ]}
        name = f"portal-image-{RUN}-{ATTEMPT}-{IMAGE}"
        self.artifacts = f"/actions/runs/{RUN}/artifacts?name={name}"
        self.make_receipt()

    def set_source(self, rev, content):
        sha = policy.blob_hash(content)
        self.rows["/git/blobs/" + sha] = {
            "sha": sha, "encoding": "base64", "size": len(content),
            "content": base64.b64encode(content).decode(),
        }
        self.add_tree(rev, {**self.manifest["paths"], SAFE: {
            "mode": "100644", "type": "blob", "sha": sha,
        }})

    def make_receipt(self, receipt=None, filename="portal-image-receipt.json"):
        expected = {"source": NEW, "image": f"{policy.IMAGE_REPO}@sha256:{IMAGE}",
                    "run": str(RUN), "attempt": str(ATTEMPT)}
        output = io.BytesIO()
        with zipfile.ZipFile(output, "w") as archive:
            archive.writestr(filename, json.dumps(expected if receipt is None else receipt))
        self.receipt = output.getvalue()
        name = f"portal-image-{RUN}-{ATTEMPT}-{IMAGE}"
        self.rows[self.artifacts] = {"total_count": 1, "artifacts": [{
            "id": 123, "name": name, "expired": False, "size_in_bytes": len(self.receipt),
            "digest": "sha256:" + hashlib.sha256(self.receipt).hexdigest(),
            "workflow_run": {"id": RUN, "head_sha": NEW},
        }]}

    def make_plan(self, document=None):
        run = next(row for row in self.rows[self.runs]["workflow_runs"]
                   if row["path"] == ".github/workflows/practice.yml")
        name = f"affected-plan-{run['id']}-{run['run_attempt']}"
        output = io.BytesIO()
        with zipfile.ZipFile(output, "w") as archive:
            archive.writestr("studytomy-affected-plan.json",
                             json.dumps({"reliable": True} if document is None else document))
        self.plan = output.getvalue()
        self.plan_endpoint = f"/actions/runs/{run['id']}/artifacts?name={name}"
        self.rows[self.plan_endpoint] = {"total_count": 1, "artifacts": [{
            "id": 124, "name": name, "expired": False, "size_in_bytes": len(self.plan),
            "digest": "sha256:" + hashlib.sha256(self.plan).hexdigest(),
            "workflow_run": {"id": run["id"], "head_sha": NEW},
        }]}

    def download_artifact(self, artifact_id):
        if artifact_id == 123:
            self.calls.append("download immutable proof")
            return self.receipt
        if artifact_id == 124:
            self.calls.append("download plan proof")
            return self.plan
        raise policy.Refused("Unconfigured fake artifact")

    def add_tree(self, rev, files):
        root = {}
        for path, entry in files.items():
            node = root
            parts = Path(path).parts
            for part in parts[:-1]:
                node = node.setdefault(part, {})
            node[parts[-1]] = entry

        def visit(node, prefix):
            digest = ident(rev + prefix)
            rows = []
            for name, value in node.items():
                if set(value) == {"mode", "type", "sha"}:
                    rows.append({"path": name, **value})
                else:
                    rows.append({"path": name, "mode": "040000", "type": "tree",
                                 "sha": visit(value, prefix + "/" + name)})
            self.rows["/git/trees/" + digest] = {"sha": digest, "tree": rows, "truncated": False}
            return digest
        self.rows["/git/commits/" + rev] = {"sha": rev, "tree": {"sha": visit(root, "")}}

    def get(self, endpoint):
        self.calls.append(endpoint)
        if endpoint not in self.rows:
            raise policy.Refused("Unconfigured fake GitHub response")
        return copy.deepcopy(self.rows[endpoint])

    def verify(self, command=COMMAND):
        return policy.verify_evidence(self, command, self.manifest)


class PolicyTests(unittest.TestCase):
    def test_routine_only_allowlist_and_complete_renames(self):
        for name in [
            SAFE, "packages/tomy/README.md", "apps/practice/tests/e2e/tomy-move.pw.ts",
            "apps/web/components/Studytomy/Canvas.tsx", "apps/web/public/mascot.webp",
            "apps/website/components/GuideOverlay.tsx",
        ]:
            with self.subTest(name=name):
                self.assertTrue(policy.routine_path(name))
        for name in [
            ".github/workflows/deploy-portal.yml", "deploy/portal/approved-migrations.txt",
            "apps/api/src/routers/courses.py", "apps/web/app/api/auth/route.ts",
            "apps/web/components/ui/AuthToken.tsx", "apps/web/components/ui/DatabaseSchema.ts",
            "apps/web/components/ui/Permission.tsx", "apps/web/services/auth/refresh.ts",
            "apps/web/public/script.js", "packages/tomy/package.json", "packages/tomy/bun.lock",
            "packages/ui/../sdk/file.ts", "packages/tomy/.env", "packages/tomy/.config/file.ts",
            "/packages/ui/file.ts", "packages//tomy/file.ts", "packages/tomy/file.ts\nfoo",
            "unknown/source.ts", "packages/tomy/config.ts", "packages/tomy/service-worker.ts",
        ]:
            with self.subTest(name=name):
                self.assertFalse(policy.routine_path(name))
        self.assertTrue(policy.routine_files([{"filename": SAFE, "status": "renamed",
                                               "previous_filename": "packages/tomy/Old.tsx"}]))
        self.assertFalse(policy.routine_files([{"filename": SAFE, "status": "renamed",
                                                "previous_filename": "apps/api/migrations/evil.py"}]))
        self.assertFalse(policy.routine_files([{"filename": SAFE, "status": "renamed"}]))
        self.assertFalse(policy.routine_files([{"filename": SAFE, "status": "changed"}]))
        for status in ("removed", "modified", "renamed", "copied"):
            self.assertFalse(policy.routine_files([{
                "filename": "apps/website/tests/e2e/guide.e2e.ts", "status": status,
                "previous_filename": "apps/website/tests/e2e/old.e2e.ts",
            }]))
        self.assertTrue(policy.routine_files([{
            "filename": "apps/website/tests/e2e/new.e2e.ts", "status": "added",
        }]))
        self.assertFalse(policy.routine_files([{"filename": SAFE, "status": "modified"}] * 300))

    def test_full_trusted_gate_returns_only_existing_receive_command(self):
        fixture = Fixture()
        self.assertEqual(fixture.verify(), PUBLISH)
        self.assertEqual(fixture.calls[-1], "/branches/main")
        self.assertEqual(fixture.calls.count("/branches/main"), 2)
        self.assertIn(fixture.artifacts, fixture.calls)
        self.assertIn("download immutable proof", fixture.calls)

    def test_reject_nonpublish_or_malformed_inputs_before_credential_access(self):
        for text in ("", "whoami", f"rollback previous {TOOL}", PUBLISH, "check",
                     COMMAND.replace("publish-auto", "publish"), COMMAND + "\nwhoami",
                     COMMAND.replace(policy.IMAGE_REPO, "ghcr.io/another/repo"),
                     COMMAND.replace(str(RUN), "0", 1), COMMAND.replace(NEW, "0" * 40)):
            fixture = Fixture()
            with self.subTest(text=text), self.assertRaises(policy.Refused):
                fixture.verify(text)
            self.assertEqual(fixture.calls, [])

    def test_governance_changes_deny(self):
        changes = [
            lambda f: f.rows["/branches/main"].update(protected=False),
            lambda f: f.rows["/branches/main"]["commit"].update(sha=OLD),
            lambda f: f.rows["/rules/branches/main"].pop(1),
            lambda f: f.rows["/rules/branches/main"][3]["parameters"].update(strict_required_status_checks_policy=False),
            lambda f: f.rows["/rules/branches/main"][3]["parameters"]["required_status_checks"][0].update(integration_id=7),
            lambda f: f.rows[f.rule].update(enforcement="disabled"),
            lambda f: f.rows[f.rule].update(bypass_actors=[{"actor_id": 1}]),
            lambda f: f.rows[f.rule]["conditions"]["ref_name"].update(include=["~ALL"]),
        ]
        self.refuses_each(changes)

    def test_trust_ancestry_regular_file_and_compare_fail_closed(self):
        def changed_workflow(f):
            row = next(row for row in f.rows["/git/trees/" + ident(NEW + "/.github")]["tree"]
                       if row["path"] == "workflows")
            row["sha"] = "0" * 40

        def symlink(f):
            row = next(row for row in f.rows["/git/trees/" + ident(NEW + "/packages/tomy/panel")]["tree"]
                       if row["path"] == "Tomy.tsx")
            row["mode"] = "120000"

        self.refuses_each([
            changed_workflow, symlink,
            lambda f: f.rows[f.comparison].update(status="diverged"),
            lambda f: f.rows[f.comparison].update(behind_by=1),
            lambda f: f.rows[f.comparison]["merge_base_commit"].update(sha=NEW),
            lambda f: f.rows[f.comparison].update(files=[{"filename": SAFE, "status": "modified"}] * 300),
            lambda f: f.rows[f.comparison].update(files=[{"filename": SAFE, "status": "renamed", "previous_filename": "deploy/portal/receive.py"}]),
            lambda f: f.rows[f.comparison].update(files=[]),
            lambda f: f.rows["/git/trees/" + ident(NEW)].update(truncated=True),
            lambda f: f.manifest["paths"].pop("scripts"),
        ])

    def test_required_exact_real_aggregate_jobs_only(self):
        def newer_failed(f):
            run = {**f.rows[f.runs]["workflow_runs"][0], "id": 999, "run_number": 6}
            f.rows[f.runs]["workflow_runs"].append(run)
            f.rows[f.runs]["total_count"] += 1
            f.rows["/actions/runs/999/attempts/1/jobs?per_page=100"] = {
                "total_count": 1, "jobs": [job("Full regression", "failure")],
            }

        first = "/actions/runs/1/attempts/1/jobs?per_page=100"
        self.refuses_each([
            newer_failed,
            lambda f: f.rows[f.runs]["workflow_runs"][0].update(head_sha=OLD),
            lambda f: f.rows[f.runs]["workflow_runs"][0].update(event="pull_request"),
            lambda f: f.rows[f.runs]["workflow_runs"][0].update(path=".github/workflows/fake.yml"),
            lambda f: f.rows[f.runs].update(total_count=500),
            lambda f: f.rows[first]["jobs"][0].update(conclusion="skipped"),
            lambda f: f.rows[first]["jobs"][0].update(conclusion="failure"),
            lambda f: f.rows[first]["jobs"][0].update(status="queued", conclusion=None),
            lambda f: f.rows[first].update(total_count=2),
        ])
        fixture = Fixture()
        # The required stable aggregate certifies intentional unaffected skips.
        # Requiring every conditional child would break affected-only CI.
        fixture.rows[first]["jobs"].append(job("Build API", "skipped"))
        fixture.rows[first]["total_count"] += 1
        self.assertEqual(fixture.verify(), PUBLISH)

    def test_build_receipt_attempt_and_active_publish_binding(self):
        self.refuses_each([
            lambda f: f.rows[f.run].update(run_attempt=2),
            lambda f: f.rows[f.run].update(event="workflow_dispatch"),
            lambda f: f.rows[f.run].update(head_sha=OLD),
            lambda f: f.rows[f.run].update(path=".github/workflows/rollback-portal.yml"),
            lambda f: f.rows[f.run].update(status="completed"),
            lambda f: f.rows[f.jobs]["jobs"][1].update(conclusion="failure"),
            lambda f: f.rows[f.jobs]["jobs"][1]["steps"][-1].update(conclusion="skipped"),
            lambda f: f.rows[f.jobs]["jobs"][2].update(status="waiting"),
            lambda f: f.rows[f.artifacts].update(total_count=2),
            lambda f: f.rows[f.artifacts]["artifacts"][0].update(expired=True),
            lambda f: f.rows[f.artifacts]["artifacts"][0].update(size_in_bytes=1000000),
            lambda f: f.rows[f.artifacts]["artifacts"][0].update(digest="invalid"),
            lambda f: f.rows[f.artifacts]["artifacts"][0].update(digest="sha256:" + "e" * 64),
            lambda f: setattr(f, "receipt", f.receipt[:-1] + b"X"),
            lambda f: f.make_receipt(receipt={"source": OLD, "image": "different", "run": str(RUN), "attempt": "1"}),
            lambda f: f.make_receipt(filename="../portal-image-receipt.json"),
            lambda f: f.rows[f.artifacts]["artifacts"][0].update(name="other-image"),
            lambda f: f.rows[f.artifacts]["artifacts"][0]["workflow_run"].update(head_sha=OLD),
        ])
        with self.assertRaises(policy.Refused):
            Fixture().verify(COMMAND.replace(IMAGE, "f" * 64))
        fixture = Fixture()
        fixture.rows[fixture.jobs]["jobs"][2]["name"] = "Reconnect to lms.studytomy.com on a fresh runner"
        self.assertEqual(fixture.verify(), PUBLISH)

    def test_innocuous_filename_cannot_hide_high_signal_sensitive_source(self):
        examples = [
            b'import { useAuth } from "../../lib/auth"; export const Avatar = () => useAuth();',
            b'export const allowed = user.role === "admin";',
            b'export const access = hasPermission(user, "read");',
            b'export const Avatar = () => fetch("/api/auth/refresh");',
            b'export function draw() { document.cookie = "session=evil"; }',
            b'export const x = sessionStorage.getItem("access-token");',
            b'export const x = process.env.SECRET;', b'"use server"; export const x = 1;',
            b'export const y = useSession();', b'export const html = eval("source");',
            b'import fs from "node:fs";', b'export const html = {dangerouslySetInnerHTML: {}};',
        ]
        for content in examples:
            with self.subTest(source=content), self.assertRaises(policy.Refused):
                fixture = Fixture()
                fixture.set_source(NEW, content)
                fixture.verify()
        # Removing high-signal behavior is still a sensitive source change,
        # because the old complete blob is also inspected.
        fixture = Fixture()
        fixture.set_source(OLD, b'export const old = requirePermission("read");')
        with self.assertRaises(policy.Refused):
            fixture.verify()
        fixture = Fixture()
        self.assertTrue(policy.text_safe(SAFE, b'const x = sessionStorage.getItem("tomy-position");'))
        self.assertTrue(policy.text_safe("apps/web/public/mascot.svg", b'<svg xmlns="http://www.w3.org/2000/svg"/>'))
        self.assertFalse(policy.text_safe("apps/web/public/mascot.svg", b'<svg onload="evil()"/>'))

    def test_changed_text_blob_hash_size_and_encoding_must_verify(self):
        def tamper(f):
            sha = policy.blob_hash(b"export const size = 2;")
            f.rows["/git/blobs/" + sha]["content"] = base64.b64encode(b"untrusted data").decode()

        self.refuses_each([
            tamper,
            lambda f: f.set_source(NEW, b"x" * (policy.MAX_TEXT_BYTES + 1)),
            lambda f: f.set_source(NEW, b"\xff"),
        ])

    def test_artifact_storage_redirect_never_forwards_runner_token(self):
        class RedirectFixture:
            def __init__(self, location):
                self.location = location
                self.requests = []

            def open(self, request, timeout):
                self.requests.append(request)
                if len(self.requests) == 1:
                    raise HTTPError(request.full_url, 302, "redirect",
                                    {"Location": self.location}, io.BytesIO())
                return io.BytesIO(b"archive bytes")

        # Only the GitHub REST API receives authorization. The documented
        # artifact storage HTTPS redirect gets a fresh request without it.
        provider = RedirectFixture("https://resultsstore.blob.core.windows.net/signed?secret=fake")
        with patch.object(policy, "build_opener", return_value=provider):
            self.assertEqual(policy.GitHub(TOKEN).download_artifact(123), b"archive bytes")
        self.assertTrue(provider.requests[0].full_url.startswith(policy.API))
        self.assertEqual(provider.requests[0].get_header("Authorization"), "Bearer " + TOKEN)
        self.assertIsNone(provider.requests[1].get_header("Authorization"))
        for location in ["https://example.invalid/artifact", "http://resultsstore.blob.core.windows.net/receipt",
                         "https://resultsstore.blob.core.windows.net.evil.invalid/receipt",
                         "https://credentials@resultsstore.blob.core.windows.net/receipt"]:
            provider = RedirectFixture(location)
            with patch.object(policy, "build_opener", return_value=provider), self.assertRaises(policy.Refused):
                policy.GitHub(TOKEN).download_artifact(123)
            self.assertEqual(len(provider.requests), 1)

    def test_diagnostic_uses_same_exact_readonly_policy_and_plan_only(self):
        fixture = Fixture()
        fixture.make_plan()
        with patch.object(policy.subprocess, "run") as execute:
            policy.check_policy(fixture, NEW, fixture.manifest)
            execute.assert_not_called()
        self.assertIn("download plan proof", fixture.calls)
        self.assertNotIn("download immutable proof", fixture.calls)
        self.assertNotIn(fixture.run, fixture.calls)
        for invalid in ({"reliable": False}, []):
            fixture = Fixture()
            fixture.make_plan(invalid)
            with self.assertRaises(policy.Refused):
                policy.check_policy(fixture, NEW, fixture.manifest)
        fixture = Fixture()
        fixture.make_plan()
        fixture.rows[fixture.plan_endpoint]["artifacts"][0]["digest"] = "sha256:" + "f" * 64
        with self.assertRaises(policy.Refused):
            policy.check_policy(fixture, NEW, fixture.manifest)

    def test_main_rechecked_after_evidence(self):
        fixture = Fixture()
        normal = fixture.get
        def stale(path):
            if path == "/branches/main" and fixture.calls.count(path) == 1:
                return {"name": "main", "protected": True, "commit": {"sha": OLD}}
            return normal(path)
        fixture.get = stale
        with self.assertRaises(policy.Refused):
            fixture.verify()

    def test_existing_receiver_only_after_guard_and_without_secret_environment(self):
        fixture = Fixture()
        sink = type("Stdin", (), {"buffer": io.BytesIO(TOKEN.encode())})()
        with patch.object(policy, "installed_manifest", return_value=fixture.manifest),                 patch.object(policy, "GitHub", return_value=fixture),                 patch.object(policy.sys, "stdin", sink), patch.dict(os.environ, {"UNRELATED_SECRET": "private"}),                 patch.object(policy.subprocess, "run", return_value=subprocess.CompletedProcess([], 0)) as invoke:
            self.assertEqual(policy.forced_release(COMMAND), 0)
            invoke.assert_called_once_with(
                ["/usr/bin/python3", "-I", str(policy.TOOLING / "receive.py")],
                env={**policy.SAFE_ENV, "SSH_ORIGINAL_COMMAND": PUBLISH},
                input=TOKEN.encode(), check=False,
            )

        for command in ("rollback previous " + TOOL, COMMAND):
            fixture = Fixture()
            fixture.rows[fixture.rule]["enforcement"] = "disabled"
            sink = type("Stdin", (), {"buffer": io.BytesIO(TOKEN.encode())})()
            with patch.object(policy, "installed_manifest", return_value=fixture.manifest),                     patch.object(policy, "GitHub", return_value=fixture),                     patch.object(policy.sys, "stdin", sink), patch.dict(os.environ, {}, clear=True),                     patch.object(policy.subprocess, "run") as invoke:
                with self.assertRaises(policy.Refused):
                    policy.forced_release(command)
                invoke.assert_not_called()

    def test_any_approved_migration_blocks_automatic_receiver(self):
        with tempfile.TemporaryDirectory() as d:
            tooling = Path(d)
            (tooling / policy.MANIFEST_NAME).write_text(json.dumps(Fixture().manifest))
            (tooling / "approved-migrations.txt").write_text("# Comments only\n")
            with patch.object(policy, "TOOLING", tooling), patch.object(policy.os, "geteuid", return_value=0),                     patch.object(policy, "root_owned"):
                self.assertEqual(policy.installed_manifest(), Fixture().manifest)
                (tooling / "approved-migrations.txt").write_text("# approved\na12b34  # explicit owner review\n")
                with self.assertRaises(policy.Refused):
                    policy.installed_manifest()

    def test_local_classifier_on_real_git_history(self):
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            def git(*args):
                return subprocess.check_output(["git", "-C", d, *args], stderr=subprocess.DEVNULL).decode().strip()
            def write(path, value):
                target = root / path
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_text(value)
            def commit():
                git("add", "-A")
                git("-c", "user.name=Fixture", "-c", "user.email=fixture@example.invalid", "commit", "-m", "fixture")
                return git("rev-parse", "HEAD")
            git("init")
            for path, entry in Fixture().manifest["paths"].items():
                write(path + "/fixture" if entry["type"] == "tree" else path, "trusted")
            write(SAFE, "prior")
            baseline = commit()
            here = os.getcwd()
            try:
                os.chdir(root)
                write(SAFE, "routine")
                routine = commit()
                self.assertTrue(policy.classify_local(baseline, routine, baseline))
                write("apps/website/tests/e2e/new.e2e.ts", "test ordinary new assertion")
                new_test = commit()
                self.assertTrue(policy.classify_local(routine, new_test, baseline))
                write("apps/website/tests/e2e/new.e2e.ts", "changed existing assertion")
                replacement = commit()
                self.assertFalse(policy.classify_local(new_test, replacement, baseline))
                write(SAFE, 'const x = fetch("/api/auth/refresh")')
                hidden = commit()
                self.assertFalse(policy.classify_local(replacement, hidden, baseline))
                write("apps/web/app/api/auth/route.ts", "sensitive")
                sensitive = commit()
                self.assertFalse(policy.classify_local(hidden, sensitive, baseline))
                write("scripts/fixture", "unreviewed trust change")
                trust = commit()
                self.assertFalse(policy.classify_local(sensitive, trust, baseline))
                git("checkout", "--detach", routine)
                (root / SAFE).unlink()
                (root / SAFE).symlink_to("untrusted")
                symlink = commit()
                self.assertFalse(policy.classify_local(routine, symlink, baseline))
            finally:
                os.chdir(here)

    def refuses_each(self, changes):
        for i, change in enumerate(changes):
            with self.subTest(case=i):
                fixture = Fixture()
                change(fixture)
                with self.assertRaises(policy.Refused):
                    fixture.verify()


if __name__ == "__main__":
    unittest.main()
