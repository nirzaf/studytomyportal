"""Unit tests for the idempotent legacy Practice records backfill script."""

from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "scripts"))

from backfill_practice_records import (
    chunk_events,
    deterministic_legacy_event_id,
    map_legacy_attempt_to_event,
    owner_hash_for_user_uuid,
)


def test_deterministic_event_id_is_stable():
    a = deterministic_legacy_event_id("owner-abc", "att-001")
    b = deterministic_legacy_event_id("owner-abc", "att-001")
    c = deterministic_legacy_event_id("owner-abc", "att-002")
    assert a == b
    assert a != c
    assert len(a) == 36


def test_map_legacy_attempt_to_canonical_event():
    owner = owner_hash_for_user_uuid("user-uuid-1")
    ev = map_legacy_attempt_to_event(
        owner,
        "att-42",
        {
            "lessonId": "L05",
            "objectiveId": "L05-B",
            "sessionId": "sess-9",
            "outcome": "correct",
            "earnedMarks": 1,
            "hintsUsed": 2,
            "mode": "guided",
            "difficulty": "standard",
            "demand": "reasoning",
            "questionId": "q1",
            "recordedAt": "2026-12-01T10:00:00+00:00",
        },
        "2026-12-01T10:00:05+00:00",
        user_id=7,
    )
    assert ev["schemaVersion"] == 1
    assert ev["actor"] == {"kind": "user", "userId": "7"}
    assert ev["objectiveId"] == "L05-B"
    assert ev["gameId"] == "lesson:L05"
    assert ev["score"] == 1.0
    assert ev["maxScore"] == 1.0
    assert ev["accuracy"] == 1.0
    assert ev["hintsUsed"] == 2
    assert ev["completed"] is True
    assert ev["clientOccurredAt"] == "2026-12-01T10:00:00Z"
    assert ev["metadata"]["source"] == "legacy-practice-records-backfill"


def test_chunk_events_caps_batch_size():
    items = [{"id": i} for i in range(120)]
    chunks = chunk_events(items, batch_size=50)
    assert [len(c) for c in chunks] == [50, 50, 20]
    capped = chunk_events(items, batch_size=250)
    assert [len(c) for c in capped] == [100, 20]
