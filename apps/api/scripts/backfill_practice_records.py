"""Idempotent backfill from the legacy Practice records Postgres database into FastAPI/PostgreSQL.

Reads `attempt_history` rows from the isolated legacy `practice` database
(`apps/practice/records/`), maps hashed `owner` values via an explicit
JSON user-map file (`sha256("practice:" + user_uuid) -> integer user_id`),
and emits deterministic UUIDv5 idempotency keys so re-runs never duplicate rows.

Safe by default: pass `--apply` to send batches to `--target-url` (or write
directly via `--target-dsn`). Without `--apply`, runs in dry-run mode.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import sys
from pathlib import Path
from typing import Any
from urllib import request as urlrequest
from uuid import NAMESPACE_URL, uuid5

SCHEMA_VERSION = 1
DEFAULT_BATCH_SIZE = 50


def deterministic_legacy_event_id(owner: str, attempt_id: str) -> str:
    """Compute a stable UUIDv5 idempotency key for a legacy attempt row."""
    return str(
        uuid5(NAMESPACE_URL, f"studytomy:legacy-practice:{owner}:{attempt_id}")
    )


def map_legacy_attempt_to_event(
    owner: str,
    attempt_id: str,
    data: dict[str, Any],
    created_at_iso: str,
    user_id: int,
) -> dict[str, Any]:
    """Convert a legacy `attempt_history` row into a canonical PracticeAttemptEvent payload."""
    outcome = data.get("outcome", "incorrect")
    if outcome not in ("correct", "incorrect", "invalid"):
        outcome = "incorrect"
    earned_raw = data.get("earnedMarks")
    if isinstance(earned_raw, (int, float)) and earned_raw >= 0:
        score = float(earned_raw)
    else:
        score = 1.0 if outcome == "correct" else 0.0
    max_score = max(1.0, score)
    accuracy = max(0.0, min(1.0, score / max_score))
    hints = data.get("hintsUsed")
    hints_used = int(hints) if isinstance(hints, int) and hints >= 0 else 0
    lesson_id = str(data.get("lessonId") or "legacy")
    objective_id = str(data.get("objectiveId") or f"lesson:{lesson_id}")
    session_id = str(data.get("sessionId") or f"legacy-{attempt_id}")
    occurred_at = str(data.get("recordedAt") or created_at_iso)
    if occurred_at.endswith("+00:00"):
        occurred_at = occurred_at.replace("+00:00", "Z")
    elif not occurred_at.endswith("Z") and "+" not in occurred_at[-6:]:
        occurred_at = occurred_at + "Z"

    return {
        "schemaVersion": SCHEMA_VERSION,
        "eventId": deterministic_legacy_event_id(owner, attempt_id),
        "sessionId": session_id[:128],
        "actor": {"kind": "user", "userId": str(user_id)},
        "curriculumId": "just-maths-g5",
        "syllabusCode": None,
        "chapterId": lesson_id[:128],
        "objectiveId": objective_id[:128],
        "gameId": f"lesson:{lesson_id}"[:128],
        "score": score,
        "maxScore": max_score,
        "accuracy": accuracy,
        "durationMs": 0,
        "hintsUsed": hints_used,
        "attemptsCount": 1,
        "completed": outcome == "correct",
        "clientOccurredAt": occurred_at,
        "metadata": {
            "source": "legacy-practice-records-backfill",
            "legacyAttemptId": attempt_id[:128],
            "outcome": outcome,
            "mode": str(data.get("mode") or "")[:64] or None,
            "difficulty": str(data.get("difficulty") or "")[:64] or None,
            "demand": str(data.get("demand") or "")[:64] or None,
            "questionId": str(data.get("questionId") or "")[:256] or None,
        },
    }


def owner_hash_for_user_uuid(user_uuid: str) -> str:
    """Matches `apps/practice/records/app.py` owner hash derivation."""
    return hashlib.sha256(f"practice:{user_uuid}".encode("utf-8")).hexdigest()


def load_user_map(path: Path) -> dict[str, int]:
    raw = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(raw, dict):
        raise ValueError("User map JSON must be an object mapping owner -> user_id.")
    out: dict[str, int] = {}
    for k, v in raw.items():
        if not isinstance(k, str) or not isinstance(v, int) or isinstance(v, bool):
            raise ValueError(f"Invalid user map entry for key {k!r}.")
        out[k] = v
    return out


def chunk_events(
    events: list[dict[str, Any]], batch_size: int = DEFAULT_BATCH_SIZE
) -> list[list[dict[str, Any]]]:
    size = max(1, min(batch_size, 100))
    return [events[i : i + size] for i in range(0, len(events), size)]


def post_batch(
    target_url: str,
    events: list[dict[str, Any]],
    *,
    bearer_token: str | None = None,
    timeout: int = 30,
) -> dict[str, Any]:
    url = target_url.rstrip("/") + "/api/v1/practice/events:batch"
    payload = json.dumps({"schemaVersion": SCHEMA_VERSION, "events": events}).encode(
        "utf-8"
    )
    headers = {"Content-Type": "application/json"}
    if bearer_token:
        headers["Authorization"] = f"Bearer {bearer_token}"
    req = urlrequest.Request(url, data=payload, headers=headers, method="POST")
    with urlrequest.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source-dsn", required=True, help="Legacy practice Postgres DSN")
    parser.add_argument("--user-map", required=True, type=Path, help="JSON map: owner hash -> user_id")
    parser.add_argument("--target-url", help="FastAPI base URL for batch ingestion")
    parser.add_argument("--bearer-token", help="Optional bearer token for target API")
    parser.add_argument("--batch-size", type=int, default=DEFAULT_BATCH_SIZE)
    parser.add_argument("--dry-run", action="store_true", default=True, help="Preview without sending (default)")
    parser.add_argument("--apply", action="store_true", help="Actually send batches to target API")
    args = parser.parse_args(argv)

    dry_run = not args.apply
    user_map = load_user_map(args.user_map)

    try:
        import psycopg2
    except ImportError:
        print("psycopg2 is required to read from --source-dsn.", file=sys.stderr)
        return 2

    events: list[dict[str, Any]] = []
    skipped_unmapped = 0
    with psycopg2.connect(args.source_dsn) as conn:
        with conn.cursor() as cur:
            cur.execute(
                "SELECT owner, id, data, created_at FROM attempt_history ORDER BY created_at ASC"
            )
            for owner, attempt_id, data, created_at in cur.fetchall():
                uid = user_map.get(owner)
                if uid is None:
                    skipped_unmapped += 1
                    continue
                if not isinstance(data, dict):
                    continue
                events.append(
                    map_legacy_attempt_to_event(
                        str(owner),
                        str(attempt_id),
                        data,
                        created_at.isoformat(),
                        uid,
                    )
                )

    print(
        json.dumps(
            {
                "mode": "dry-run" if dry_run else "apply",
                "mappedEvents": len(events),
                "skippedUnmappedOwners": skipped_unmapped,
                "batches": len(chunk_events(events, args.batch_size)),
            },
            indent=2,
        )
    )
    if dry_run:
        return 0
    if not args.target_url:
        print("--target-url is required with --apply.", file=sys.stderr)
        return 2

    totals = {"accepted": 0, "duplicate": 0, "rejected": 0}
    for batch in chunk_events(events, args.batch_size):
        res = post_batch(args.target_url, batch, bearer_token=args.bearer_token)
        totals["accepted"] += int(res.get("acceptedCount", 0))
        totals["duplicate"] += int(res.get("duplicateCount", 0))
        totals["rejected"] += int(res.get("rejectedCount", 0))
    print(json.dumps({"results": totals}, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
