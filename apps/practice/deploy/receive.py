"""Forced SSH command installed by an administrator outside the app mount."""
import fcntl
import hashlib
import datetime
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tarfile
import tempfile
import time

ROOT = Path("/opt/studytomy-practice")
RELEASES = ROOT / "releases"
HOST = "practice.studytomy.com"
MAX_UPLOAD_BYTES = 96 * 1024**2  # Includes both cover sizes and recorded speech.


def unpack(stream, destination, checksum):
    with tempfile.TemporaryFile() as archive:
        digest = hashlib.sha256()
        while chunk := stream.read(1024 * 1024):
            if archive.tell() + len(chunk) > MAX_UPLOAD_BYTES:
                raise ValueError("Upload too large")
            archive.write(chunk)
            digest.update(chunk)
        if digest.hexdigest() != checksum:
            raise ValueError("Invalid upload digest")
        archive.seek(0)
        with tarfile.open(fileobj=archive, mode="r:gz") as bundle:
            total = 0
            for index, member in enumerate(bundle):
                path = Path(member.name)
                total += member.size
                if (not (member.isfile() or member.isdir())
                        or ".." in path.parts
                        or not (path == Path("hostinger.mjs") or path.is_relative_to("dist"))
                        or total > 256 * 1024**2 or index >= 10000):
                    raise ValueError("Invalid release archive")
                bundle.extract(member, destination, filter="data")
    for name in ("hostinger.mjs", "dist/server/server.js", "dist/client/robots.txt"):
        if not (destination / name).is_file():
            raise ValueError(f"Missing {name}")


def switch(release):
    link = ROOT / ".next"
    link.unlink(missing_ok=True)
    link.symlink_to(release)
    link.replace(ROOT / "current")
    subprocess.run(["docker", "compose", "-f", "compose.hostinger.yaml",
                    "up", "-d", "--force-recreate", "--no-deps", "practice"],
                   cwd=ROOT, check=True, timeout=90, stdin=subprocess.DEVNULL)


def healthy(revision):
    for _ in range(15):
        for path, marker in [("/healthz", revision), ("/", "Studytomy"),
                             ("/learn", "Learning Library"),
                             ("/games", "Science, maths and English games")]:
            result = subprocess.run(
                ["curl", "-kfs", "--max-time", "5", "--resolve", f"{HOST}:443:127.0.0.1",
                 f"https://{HOST}{path}"], capture_output=True)
            matches = (result.stdout.strip() == revision.encode() if path == "/healthz"
                       else marker.encode() in result.stdout)
            if result.returncode or not matches:
                break
        else:
            return True
        time.sleep(2)
    return False


def publish(revision, checksum):
    old = (ROOT / "current").resolve(strict=True)
    previous = (old / "REVISION").read_text().strip()
    if not re.fullmatch(r"[0-9a-f]{40}", previous) or not healthy(previous):
        raise RuntimeError("Current release must be verified before switching")
    release = Path(tempfile.mkdtemp(dir=RELEASES, prefix=revision + "-"))
    try:
        unpack(sys.stdin.buffer, release, checksum)
        (release / "REVISION").write_text(revision)
        release.chmod(0o755)
        try:
            switch(release)
            if not healthy(revision):
                raise RuntimeError("Practice health checks failed")
        except Exception:
            switch(old)
            if not healthy(previous):
                raise RuntimeError("Rollback health check failed")
            raise
    finally:
        if (ROOT / "current").resolve() != release:
            shutil.rmtree(release)
    # Never automatically delete older rollback points. The operator must first
    # verify the two most recent previous releases and durable recovery copies.
    receipt = {"revision": revision, "archive_sha256": checksum,
               "previous_revision": previous, "previous_release": old.name,
               "verified": True,
               "verified_at": datetime.datetime.now(datetime.timezone.utc).isoformat()}
    (release / "release.json").write_text(json.dumps(receipt, indent=2) + "\n")
    print("Serving", revision, "previous release", old.name)


if __name__ == "__main__":
    command = re.fullmatch(r"publish ([0-9a-f]{40}) ([0-9a-f]{64})",
                           os.environ.get("SSH_ORIGINAL_COMMAND", ""))
    if not command:
        sys.exit("Only Practice release uploads are allowed")
    with (ROOT / "deploy.lock").open("w") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        publish(*command.groups())
