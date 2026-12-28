"""Export a bounded, allowlisted subset of Studytomy staging Docker logs."""
import collections
import json
import os
import re
import subprocess
import time
import urllib.error
import urllib.request
from pathlib import Path

STATE = Path("/var/lib/studytomy-loglane")
TOKEN = Path("/opt/studytomy/.env.loglane-token")
ENDPOINT = "https://events.logs.studytomy.com/v1/staging/"
SERVICES = ("portal", "caddy", "db", "redis")
MAX_BUFFER_BYTES = 20 * 1024 * 1024
HTTP = re.compile(r'"(GET|POST|PUT|PATCH|DELETE|OPTIONS|HEAD) ([^ ]+) HTTP/[\d.]+" ([1-5]\d\d)\b')
ROUTES = {"auth", "courses", "orgs", "users", "activities", "chapters", "boards",
          "assignments", "quizzes", "search", "studytomy", "content", "health"}
SIGNALS = (
    ("application startup complete", "API started"),
    ("ready to accept connections", "Ready for connections"),
    ("certificate obtained successfully", "TLS certificate issued"),
    ("too many unstable restarts", "Process restart limit reached"),
    ("connection refused", "Connection refused"),
    ("permission denied", "Permission denied"),
    ("traceback (most recent call last)", "Application exception"),
    ("timed out", "Request timed out"),
    ("out of memory", "Memory exhausted"),
)


def event(line):
    # No raw text, identifiers, arbitrary URLs, query strings or headers leave the VM.
    match = HTTP.search(line)
    if match:
        method, url, code = match.groups()
        code = int(code)
        path = url.partition("?")[0]
        if path in ("/api/v1/health", "/api/health") and code < 400:
            return None
        group = path.removeprefix("/api/v1/").partition("/")[0]
        route = "/api/v1/" + group if path.startswith("/api/v1/") and group in ROUTES else "other"
        level = "error" if code >= 500 else "warn" if code >= 400 else "info"
        return dict(message=f"{method} {route} {code}", level=level, statusCode=code,
                    method=method, route_group=route)
    lower = line.lower()
    if "last 15 lines:" in lower:
        return None
    for fragment, message in SIGNALS:
        if fragment in lower:
            return dict(level="info" if message in ("API started", "Ready for connections",
                        "TLS certificate issued") else "error", message=message)
    if re.search(r"\b(error|critical|fatal|panic|failed|exception)\b", lower):
        return dict(level="error", message="Service error")
    if re.search(r"\b(warn|warning)\b", lower):
        return dict(level="warn", message="Service warning")
    return None


def save(path, data):
    tmp = path.with_suffix(".tmp")
    tmp.write_text(data, encoding="utf-8")
    tmp.replace(path)


def collect(now):
    cursor = STATE / "cursor"
    since = max(int(cursor.read_text()) if cursor.exists() else now - 60, now - 600)
    if since >= now:
        return
    for service in SERVICES:
        result = subprocess.run(
            ["docker", "logs", "--tail", "2000", "--since", str(since), "--until",
             str(now), "--timestamps", f"studytomy-{service}-1"],
            stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=12,
            text=True, errors="replace",
        )
        if result.returncode:
            print(f"Cannot read {service} logs", flush=True)
            continue
        rows = []
        for line in result.stdout.splitlines():
            timestamp, _, body = line.partition(" ")
            if not re.fullmatch(r"\d{4}-\d\d-\d\dT[\d:.]+Z", timestamp):
                continue
            fields = event(body)
            if fields:
                rows.append(dict(timestamp=timestamp, environment="staging", **fields))
        if rows:
            for i in range(0, len(rows), 200):
                save(STATE / f"{now}-{service}-{i:04}.json", json.dumps(rows[i:i+200]))
    save(cursor, str(now))


class RejectRedirects(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def deliver(path, token, opener):
    service = path.name.split("-")[1]
    if service not in SERVICES:
        raise ValueError("Unknown service")
    req = urllib.request.Request(ENDPOINT + "studytomy-" + service, path.read_bytes(),
                                 headers={"Content-Type": "application/json", "X-Loglane-Token": token})
    with opener.open(req, timeout=8) as response:
        if response.status != 202:
            return False
        data = response.read(8192)
        return not data or not json.loads(data).get("rejected", 0)


def flush(now):
    queued = collections.deque(sorted(STATE.glob("*.json")))
    size = sum(p.stat().st_size for p in queued)
    dropped = 0
    while queued and (size > MAX_BUFFER_BYTES or int(queued[0].name.split("-")[0]) < now-86400):
        item = queued.popleft()
        size -= item.stat().st_size
        item.unlink()
        dropped += 1
    if dropped:
        print(f"Expired {dropped} buffered batches")
    if not TOKEN.exists():
        print(f"Local buffering only, {len(queued)} batches waiting for Loglane")
        return
    token = TOKEN.read_text().strip()
    if not token.startswith("lli_") or not token.isascii() or not token.isprintable():
        raise SystemExit("Invalid Loglane ingest credential")
    opener = urllib.request.build_opener(RejectRedirects())
    sent = 0
    for path in list(queued)[:12]:
        try:
            if not deliver(path, token, opener):
                raise SystemExit("Loglane rejected a batch. Keeping it for retry.")
        except urllib.error.HTTPError as exc:
            raise SystemExit(f"Ingest failed (HTTP {exc.code}). Batch retained.") from None
        except (OSError, ValueError) as exc:
            raise SystemExit(f"Ingest failed ({type(exc).__name__}). Batch retained.") from None
        path.unlink()
        sent += 1
    print(f"Delivered {sent} batches, {len(queued)-sent} remaining")


if __name__ == "__main__":
    os.umask(0o077)
    now = int(time.time()) - 2
    collect(now)
    flush(now)
