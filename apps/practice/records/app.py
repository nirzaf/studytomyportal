"""LMS account-scoped progress records. No learner names or answer text stored."""
from collections import OrderedDict
from hashlib import sha256
import json
import os
from history import history, persist, valid
from pathlib import Path
import re
from http.client import HTTPConnection, HTTPException
import time

import duckdb
from flask import Flask, abort, jsonify, request
import psycopg
from psycopg.types.json import Jsonb

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 4 * 1024**2
LMS = "lms.studytomy.com"
ORIGIN = "https://practice.studytomy.com"
PASSWORD = Path(os.getenv("PRACTICE_PASSWORD_FILE","/run/secrets/writer")).read_text().strip()
FIELDS = {
    "lesson": "contentVersion lastBaseTimeMs visitedSceneIds completedGateIds lastVisitedAt",
    "objective": "status correct eligible lastAttemptAt evidenceAttemptIds",
    "game":"bestXp finishes badges revise", "daily":"day choices", "bookmark":"active",
    "attempt": "seed index mode difficulty demand contentVersion sessionId recordedAt outcome earnedMarks hintsUsed solutionViewed firstSubmission exploredModel lessonId objectiveId questionId",
    "practice": "lessonIds count seed lessonId mode state currentIndex attemptIds startedAt completedAt submittedQuestionIds revealedQuestionIds exploredQuestionIds",
    "assessment": "assessmentId state currentIndex startedAt submittedAt earnedMarks",
    "preferences": "captions reducedMotion voiceEngine voice speed music soundEffects",
    "library": "contentVersion assessmentVersion state mode correctRequiredCheckIds audioMs videoMs",
    "check": "lessonId questionId wrong last",
    "mastery": "board gradeLevel subjectId strand canonicalTopicId objectiveCodes state updatedAt",
    "continuation": "path",
}
rates = OrderedDict()


def validate(rows):
    if not isinstance(rows, list) or len(rows) > 12000:
        abort(400)
    seen = set()
    for row in rows:
        if not isinstance(row, dict) or set(row) != {"kind", "id", "data"}:
            abort(400)
        kind, key, data = row["kind"], row["id"], row["data"]
        if (not isinstance(kind, str) or kind not in FIELDS
                or not isinstance(key, str) or not 0 < len(key) <= 256
                or (kind, key) in seen or not isinstance(data, dict)
                or not data or data.keys() - set(FIELDS[kind].split())):
            abort(400)
        if not valid(kind,key,data):
            abort(400)
        seen.add((kind, key))
        for value in data.values():
            values = value if isinstance(value, list) else [value]
            if len(values) > 4096 or any(
                v is not None and (not isinstance(v, (str, int, float)) or len(str(v)) > 512)
                for v in values
            ):
                abort(400)
    try:
        if "\\u0000" in json.dumps(rows, allow_nan=False):
            abort(400)
    except ValueError:
        abort(400)


def summary(db):
    # RLS limits the result to this LMS account. Only non-identifying measures enter DuckDB.
    measures = db.execute("""
        SELECT coalesce(json_agg(json_build_object(
          'kind', kind, 'state', coalesce(data->>'state',data->>'status',data->>'outcome')
        )), '[]')::text FROM (SELECT DISTINCT ON (kind,id) kind,id,data FROM records ORDER BY kind,id,updated_at DESC) AS latest
    """).fetchone()[0]
    with duckdb.connect(config={"threads": 1, "memory_limit": "96MB",
                                "enable_external_access": False}) as analytics:
        counts = analytics.execute("""
            SELECT count(*) FILTER(kind='attempt'),
                   count(*) FILTER(kind='attempt' AND state='correct'),
                   count(*) FILTER(kind='library' AND state='completed'),
                   count(*) FILTER(kind='assessment' AND state='submitted'),
                   count(*) FILTER(kind='objective' AND state='mastered'),
                   count(*)
            FROM (SELECT unnest(from_json(?::JSON, '[{"kind":"VARCHAR","state":"VARCHAR"}]'),
                                 recursive := true))
        """, [measures]).fetchone()
    return dict(zip(("attempts", "correct", "completed", "assessments", "mastered", "records"), counts))


def lms_user():
    # Only the LMS host receives this request. Validate the current session
    # on the private network, ignoring bearer tokens and caller-supplied IDs.
    token = request.cookies.get("LH_access", "")
    if not re.fullmatch(r"[A-Za-z0-9_.-]{20,8192}", token):
        abort(401)
    connection = HTTPConnection("portal", 80, timeout=5)
    try:
        connection.request("GET", "/api/v1/auth/me", headers={
            "Host": LMS, "Cookie": "LH_access=" + token,
            "X-Forwarded-Proto": "https",
        })
        response = connection.getresponse()
        if response.status in (401, 403):
            abort(401)
        if response.status != 200:
            abort(503)
        identity = json.loads(response.read(16384))
    except (OSError, ValueError):
        abort(503)
    finally:
        connection.close()
    user = identity.get("user_uuid")
    if not user or identity.get("is_api_token") is not False:
        abort(401)
    return user


def display_name(user):
    """Optional display data only. Never use the profile for authorization."""
    connection = HTTPConnection("portal", 80, timeout=2)
    try:
        connection.request("GET", "/api/v1/users/profile", headers={
            "Host": LMS, "Cookie": "LH_access=" + request.cookies["LH_access"],
            "X-Forwarded-Proto": "https",
        })
        response = connection.getresponse()
        if response.status != 200:
            return None
        profile = json.loads(response.read(65536))
        if isinstance(profile, dict) and profile.get("user_uuid") == user:
            for field in ("first_name", "username"):
                name = profile.get(field)
                if isinstance(name, str) and name.strip() and "@" not in name:
                    return name.strip()
    except (OSError, HTTPException, ValueError):
        return None
    finally:
        connection.close()


@app.after_request
def private(response):
    response.headers["Cache-Control"] = "private, no-store"
    response.headers["Vary"] = "Origin"
    if request.headers.get("Origin") == ORIGIN:
        response.headers["Access-Control-Allow-Origin"] = ORIGIN
        response.headers["Access-Control-Allow-Credentials"] = "true"
        response.headers["Access-Control-Allow-Headers"] = "Content-Type, X-Practice, X-Practice-Account"
        response.headers["Access-Control-Allow-Methods"] = "GET, PUT, DELETE, OPTIONS"
        response.headers["Access-Control-Max-Age"] = "600"
    return response


@app.route("/api/practice/records", methods=["GET", "PUT", "DELETE", "OPTIONS"])
def records():
    if request.host != LMS or request.headers.get("Origin") != ORIGIN:
        abort(403)
    if request.method == "OPTIONS":
        return "", 204
    device = request.headers.get("X-Practice", "")
    if not re.fullmatch("[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}", device):
        abort(400)
    user = lms_user()
    owner = sha256(("practice:" + user).encode()).hexdigest()
    binding = sha256((owner + device).encode()).hexdigest()
    if request.method != "GET" and request.headers.get("X-Practice-Account") != binding:
        abort(403)
    key = (owner, int(time.monotonic() / 60))
    rates[key] = rates.get(key, 0) + 1
    if rates[key] > 120:
        abort(429)
    if len(rates) > 4096:
        rates.popitem(last=False)
    if request.method == "PUT":
        body = request.get_json()
        if not isinstance(body, dict) or type(body.get("revision")) is not int:
            abort(400)
        if body.keys()-{"enable","revision","rows"} or type(body.get("enable", False)) is not bool:
            abort(400)
        rows = body.get("rows")
        validate(rows)
    display = {}
    if request.method == "GET" and request.args.get("v") == "2":
        display["displayName"] = display_name(user)
    with psycopg.connect(host=os.getenv("PRACTICE_DB_HOST","postgres"), dbname="practice", user="practice_writer",
                         password=PASSWORD, connect_timeout=4,
                         options="-c statement_timeout=8000 -c lock_timeout=3000") as db:
        db.execute("SELECT set_config('practice.owner', %s, true)", (owner,))
        if request.method == "DELETE":
            db.execute("DELETE FROM profiles WHERE owner=%s", (owner,))
            return jsonify(enabled=False, account=binding)
        if request.method == "PUT" and body.get("enable") is True:
            db.execute("INSERT INTO profiles(owner) VALUES (%s) ON CONFLICT DO NOTHING", (owner,))
        profile = db.execute("SELECT revision FROM profiles WHERE owner=%s FOR UPDATE",
                             (owner,)).fetchone()
        if not profile:
            if request.method != "GET":
                abort(409)
            return jsonify(enabled=False, account=binding, revision=0, **display)
        revision = profile[0]
        detailed=request.args.get("v")=="2"
        enabled = db.execute("SELECT EXISTS(SELECT FROM records WHERE device=%s)",
                             (device,)).fetchone()[0]
        if request.method == "PUT":
            if not enabled and body.get("enable") is not True:
                abort(409)
            if body["revision"] != revision:
                return jsonify(revision=revision), 409
            persist(db,owner,rows)
            db.execute("""
                WITH incoming AS (
                  SELECT * FROM jsonb_to_recordset(%s) AS r(kind text,id text,data jsonb)
                )
                INSERT INTO records(owner,device,kind,id,data)
                  SELECT %s,%s,kind,id,data FROM incoming
                ON CONFLICT (owner,device,kind,id) DO UPDATE SET data=excluded.data,updated_at=now()
                WHERE records.data IS DISTINCT FROM excluded.data
            """, (Jsonb(rows), owner, device))
            revision += 1
            enabled = bool(rows)
            db.execute("UPDATE profiles SET updated_at=now(),revision=%s WHERE owner=%s",
                       (revision, owner))
        return jsonify(enabled=enabled, account=binding, revision=revision, summary=summary(db), **display, **(history(db) if detailed else {}))
