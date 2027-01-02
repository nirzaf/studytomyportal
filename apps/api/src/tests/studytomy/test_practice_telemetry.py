"""Tests for unified Practice Ground telemetry ingest, guest claim, mastery rollup, and RBAC."""

from __future__ import annotations

from datetime import UTC, datetime, timedelta
from typing import Any
from uuid import uuid4

import pytest
import pytest_asyncio
from fastapi import FastAPI
from httpx import ASGITransport, AsyncClient
from sqlalchemy import select
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine
from sqlalchemy.ext.compiler import compiles
from sqlalchemy.pool import StaticPool
from sqlmodel import SQLModel
from sqlmodel.ext.asyncio.session import AsyncSession


@compiles(JSONB, "sqlite")
def _compile_jsonb_sqlite(_element, _compiler, **_kw):
    return "JSON"

from src.core.events.database import get_db_session
from src.db.organizations import Organization
from src.db.roles import Role
from src.db.studytomy.family import StudyLearnerProfile
from src.db.studytomy.practice_telemetry import (
    PracticeAttempt,
    PracticeSession,
    StudentObjectiveMastery,
)
from src.db.user_organizations import UserOrganization
from src.db.users import AnonymousUser, PublicUser, User
from src.routers.studytomy.practice_telemetry import router as practice_router
from src.security.api_token_utils import get_authenticated_non_api_token_user
from src.security.auth import get_current_user
from src.services.studytomy.practice_telemetry import (
    issue_guest_session_token,
    verify_guest_session_token,
)


def _make_event(
    *,
    event_id: str | None = None,
    session_id: str = "sess-001",
    actor: dict[str, Any] | None = None,
    objective_id: str = "L01-A",
    game_id: str = "plank-bridge",
    score: float = 9.0,
    max_score: float = 10.0,
    accuracy: float = 0.9,
    duration_ms: int = 30_000,
    hints_used: int = 0,
    attempts_count: int = 1,
    completed: bool = True,
    occurred_at: datetime | None = None,
    metadata: dict[str, Any] | None = None,
) -> dict[str, Any]:
    ts = (occurred_at or datetime.now(UTC) - timedelta(seconds=10)).isoformat().replace(
        "+00:00", "Z"
    )
    return {
        "schemaVersion": 1,
        "eventId": event_id or str(uuid4()),
        "sessionId": session_id,
        "actor": actor or {"kind": "user"},
        "curriculumId": "cambridge-primary-maths",
        "syllabusCode": "0096",
        "chapterId": "U01",
        "objectiveId": objective_id,
        "gameId": game_id,
        "score": score,
        "maxScore": max_score,
        "accuracy": accuracy,
        "durationMs": duration_ms,
        "hintsUsed": hints_used,
        "attemptsCount": attempts_count,
        "completed": completed,
        "clientOccurredAt": ts,
        "metadata": metadata or {"mode": "guided", "outcome": "correct"},
    }


def _public_user(user: User) -> PublicUser:
    return PublicUser(
        id=int(user.id or 0),
        username=user.username,
        first_name=user.first_name,
        last_name=user.last_name,
        email=user.email,
        user_uuid=user.user_uuid,
        is_superadmin=bool(user.is_superadmin),
    )


@pytest_asyncio.fixture
async def telemetry_env():
    engine = create_async_engine(
        "sqlite+aiosqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    tables = [
        User.__table__,
        Organization.__table__,
        Role.__table__,
        UserOrganization.__table__,
        StudyLearnerProfile.__table__,
        PracticeSession.__table__,
        PracticeAttempt.__table__,
        StudentObjectiveMastery.__table__,
    ]
    async with engine.begin() as conn:
        await conn.run_sync(
            lambda sync_conn: SQLModel.metadata.create_all(
                sync_conn, tables=tables
            )
        )

    session_factory = async_sessionmaker(
        engine, class_=AsyncSession, expire_on_commit=False
    )

    async with session_factory() as db:
        learner = User(
            id=1,
            username="learner_one",
            first_name="Amina",
            last_name="Test",
            email="learner1@example.test",
            password="hashed-password",
            user_uuid="user-uuid-1",
            is_superadmin=False,
        )
        stranger = User(
            id=2,
            username="stranger_user",
            first_name="Other",
            last_name="User",
            email="stranger@example.test",
            password="hashed-password",
            user_uuid="user-uuid-2",
            is_superadmin=False,
        )
        org = Organization(
            id=10,
            name="Studytomy School",
            slug="studytomy-school",
            email="school@example.test",
            org_uuid="org-uuid-10",
            about="Test org",
        )
        db.add_all([learner, stranger, org])
        await db.commit()

    current_principal: dict[str, Any] = {"user": AnonymousUser()}

    app = FastAPI()
    app.include_router(practice_router, prefix="/api/v1/practice")

    async def override_db():
        async with session_factory() as session:
            yield session

    async def override_current_user():
        return current_principal["user"]

    async def override_auth_user():
        u = current_principal["user"]
        if isinstance(u, AnonymousUser):
            from fastapi import HTTPException

            raise HTTPException(status_code=401, detail="Not authenticated")
        return u

    app.dependency_overrides[get_db_session] = override_db
    app.dependency_overrides[get_current_user] = override_current_user
    app.dependency_overrides[get_authenticated_non_api_token_user] = (
        override_auth_user
    )

    async with AsyncClient(
        transport=ASGITransport(app=app), base_url="http://testserver"
    ) as client:
        yield {
            "client": client,
            "session_factory": session_factory,
            "set_user": lambda u: current_principal.__setitem__("user", u),
            "learner": _public_user(learner),
            "stranger": _public_user(stranger),
            "org_uuid": "org-uuid-10",
        }

    await engine.dispose()


@pytest.mark.asyncio
async def test_authenticated_batch_ingest_and_idempotency(telemetry_env):
    client = telemetry_env["client"]
    telemetry_env["set_user"](telemetry_env["learner"])

    t0 = datetime.now(UTC) - timedelta(minutes=10)
    ev1_id = str(uuid4())
    ev2_id = str(uuid4())
    ev3_id = str(uuid4())

    batch = {
        "schemaVersion": 1,
        "events": [
            _make_event(
                event_id=ev1_id,
                score=8,
                max_score=10,
                accuracy=0.8,
                occurred_at=t0,
            ),
            _make_event(
                event_id=ev2_id,
                score=9,
                max_score=10,
                accuracy=0.9,
                occurred_at=t0 + timedelta(minutes=1),
            ),
            _make_event(
                event_id=ev3_id,
                score=10,
                max_score=10,
                accuracy=1.0,
                occurred_at=t0 + timedelta(minutes=2),
            ),
        ],
    }

    res = await client.post("/api/v1/practice/events:batch", json=batch)
    assert res.status_code == 200
    body = res.json()
    assert body["acceptedCount"] == 3
    assert body["duplicateCount"] == 0
    assert body["rejectedCount"] == 0

    # Replay the exact same batch: must report duplicate and NOT double-count mastery/totals.
    replay = await client.post("/api/v1/practice/events:batch", json=batch)
    assert replay.status_code == 200
    replay_body = replay.json()
    assert replay_body["acceptedCount"] == 0
    assert replay_body["duplicateCount"] == 3
    assert replay_body["rejectedCount"] == 0
    assert all(r["status"] == "duplicate" for r in replay_body["results"])

    summary_res = await client.get("/api/v1/practice/me/summary")
    assert summary_res.status_code == 200
    summary = summary_res.json()
    assert summary["totalAttempts"] == 3
    assert summary["completedAttempts"] == 3
    assert summary["totalDurationMs"] == 90_000
    assert summary["averageAccuracy"] == pytest.approx(0.9, abs=1e-4)
    assert len(summary["objectives"]) == 1
    obj = summary["objectives"][0]
    assert obj["objectiveId"] == "L01-A"
    assert obj["attemptsCount"] == 3
    assert obj["bestScore"] == 10.0
    assert obj["rollingAccuracy"] == pytest.approx(0.9, abs=1e-4)
    assert obj["streak"] == 3
    assert obj["masteryLevel"] == "mastered"

    history_res = await client.get("/api/v1/practice/me/history?limit=2")
    assert history_res.status_code == 200
    history = history_res.json()
    assert history["total"] == 3
    assert len(history["items"]) == 2
    assert history["items"][0]["eventId"] == ev3_id


@pytest.mark.asyncio
async def test_partial_batch_validation_errors_do_not_corrupt_valid_items(
    telemetry_env,
):
    client = telemetry_env["client"]
    telemetry_env["set_user"](telemetry_env["learner"])

    good_id = str(uuid4())
    bad_score_id = str(uuid4())
    future_id = str(uuid4())
    neg_dur_id = str(uuid4())

    batch = {
        "schemaVersion": 1,
        "events": [
            _make_event(event_id=good_id, score=7, max_score=10, accuracy=0.7),
            _make_event(event_id=bad_score_id, score=15, max_score=10),
            _make_event(
                event_id=future_id,
                occurred_at=datetime.now(UTC) + timedelta(hours=2),
            ),
            _make_event(event_id=neg_dur_id, duration_ms=-500),
        ],
    }

    res = await client.post("/api/v1/practice/events:batch", json=batch)
    assert res.status_code == 200
    body = res.json()
    assert body["acceptedCount"] == 1
    assert body["rejectedCount"] == 3

    by_id = {r["eventId"]: r for r in body["results"]}
    assert by_id[good_id]["status"] == "accepted"
    assert by_id[bad_score_id]["errorCode"] == "INVALID_SCORE"
    assert by_id[future_id]["errorCode"] == "FUTURE_TIMESTAMP"
    assert by_id[neg_dur_id]["errorCode"] == "INVALID_DURATION"

    summary = (await client.get("/api/v1/practice/me/summary")).json()
    assert summary["totalAttempts"] == 1


@pytest.mark.asyncio
async def test_guest_ingest_and_idempotent_claim_merges_mastery(telemetry_env):
    client = telemetry_env["client"]
    telemetry_env["set_user"](AnonymousUser())

    # Unauthenticated request without guest token must return 401.
    unauth = await client.post(
        "/api/v1/practice/events:batch",
        json={"schemaVersion": 1, "events": [_make_event()]},
    )
    assert unauth.status_code == 401

    guest_res = await client.post("/api/v1/practice/guest-session", json={})
    assert guest_res.status_code == 200
    guest = guest_res.json()
    gid = guest["guestSessionId"]
    gtoken = guest["guestToken"]
    assert verify_guest_session_token(gtoken) == gid

    # Forged guest token must fail with 401.
    forged = await client.post(
        "/api/v1/practice/events:batch",
        headers={"X-Practice-Guest-Token": f"{gtoken}x"},
        json={
            "schemaVersion": 1,
            "events": [
                _make_event(actor={"kind": "guest", "guestSessionId": gid})
            ],
        },
    )
    assert forged.status_code == 401

    # Valid guest ingestion succeeds.
    t0 = datetime.now(UTC) - timedelta(minutes=5)
    g_res = await client.post(
        "/api/v1/practice/events:batch",
        headers={"X-Practice-Guest-Token": gtoken},
        json={
            "schemaVersion": 1,
            "events": [
                _make_event(
                    session_id="guest-sess-1",
                    actor={"kind": "guest", "guestSessionId": gid},
                    objective_id="L02-B",
                    score=9,
                    max_score=10,
                    accuracy=0.9,
                    occurred_at=t0,
                ),
                _make_event(
                    session_id="guest-sess-1",
                    actor={"kind": "guest", "guestSessionId": gid},
                    objective_id="L02-B",
                    score=10,
                    max_score=10,
                    accuracy=1.0,
                    occurred_at=t0 + timedelta(minutes=1),
                ),
            ],
        },
    )
    assert g_res.status_code == 200
    assert g_res.json()["acceptedCount"] == 2

    # Sign in as learner and claim guest history.
    telemetry_env["set_user"](telemetry_env["learner"])

    bad_claim = await client.post(
        "/api/v1/practice/claim-guest",
        json={
            "schemaVersion": 1,
            "guestSessionId": gid,
            "guestToken": "forged.token.sig",
        },
    )
    assert bad_claim.status_code == 403

    claim_res = await client.post(
        "/api/v1/practice/claim-guest",
        json={
            "schemaVersion": 1,
            "guestSessionId": gid,
            "guestToken": gtoken,
        },
    )
    assert claim_res.status_code == 200
    claim_body = claim_res.json()
    assert claim_body["claimedSessions"] == 1
    assert claim_body["claimedAttempts"] == 2
    assert claim_body["recomputedObjectives"] == 1

    # Re-claiming is idempotent (no duplicates, zero rows updated).
    claim_again = await client.post(
        "/api/v1/practice/claim-guest",
        json={
            "schemaVersion": 1,
            "guestSessionId": gid,
            "guestToken": gtoken,
        },
    )
    assert claim_again.status_code == 200
    assert claim_again.json()["claimedSessions"] == 0
    assert claim_again.json()["claimedAttempts"] == 0

    summary = (await client.get("/api/v1/practice/me/summary")).json()
    assert summary["totalAttempts"] == 2
    assert summary["objectives"][0]["objectiveId"] == "L02-B"
    assert summary["objectives"][0]["masteryLevel"] == "proficient"

    # Verify DB rows were actually reassigned from guest.
    async with telemetry_env["session_factory"]() as db:
        unclaimed = (
            await db.execute(
                select(PracticeAttempt).where(
                    PracticeAttempt.user_id.is_(None)
                )
            )
        ).scalars().all()
        assert unclaimed == []


@pytest.mark.asyncio
async def test_educator_learner_view_enforces_rbac(telemetry_env):
    client = telemetry_env["client"]
    org_uuid = telemetry_env["org_uuid"]

    # Stranger cannot inspect learner #1.
    telemetry_env["set_user"](telemetry_env["stranger"])
    denied_summary = await client.get(
        f"/api/v1/practice/orgs/{org_uuid}/learners/1/summary"
    )
    assert denied_summary.status_code == 403

    denied_history = await client.get(
        f"/api/v1/practice/orgs/{org_uuid}/learners/1/history"
    )
    assert denied_history.status_code == 403

    # Learner #1 can inspect their own scoped view.
    telemetry_env["set_user"](telemetry_env["learner"])
    self_summary = await client.get(
        f"/api/v1/practice/orgs/{org_uuid}/learners/1/summary"
    )
    assert self_summary.status_code == 200


def test_guest_token_expiry_rejected():
    issued = issue_guest_session_token(
        now=datetime.now(UTC) - timedelta(days=31)
    )
    assert verify_guest_session_token(issued.guest_token) is None
