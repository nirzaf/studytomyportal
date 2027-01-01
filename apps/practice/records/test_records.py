"""Run with python -m unittest test_records against the dedicated service DB."""
import json
import unittest
from unittest.mock import patch
import uuid

from app import app, ORIGIN, LMS


class RecordTests(unittest.TestCase):
    @patch("app.psycopg.connect")
    @patch("app.HTTPConnection")
    def test_display_name(self, connection, connect):
        client = app.test_client()
        client.set_cookie("LH_access", "x" * 24, domain=LMS)
        headers = {"Origin": ORIGIN, "X-Practice": str(uuid.uuid4())}
        connect.return_value.__enter__.return_value.execute.return_value.fetchone.return_value = None
        response = connection.return_value.getresponse.return_value
        response.status = 200
        identity = b'{"user_uuid":"one","is_api_token":false}'
        for owner, name, username, expected in [
            ("one", "  Ana María ", "learner", "Ana María"),
            ("one", "", "learner", "learner"),
            ("one", " ", " learner ", "learner"),
            ("two", "Someone", "other", None),
            ("one", " ", "", None),
            ("one", "person@example.org", "person@example.org", None),
            ("one", None, "learner", None),
        ]:
            profile = json.dumps(dict(user_uuid=owner, first_name=name, username=username)).encode()
            response.read.side_effect = [identity, profile if name is not None else TimeoutError()]
            result = client.get("/api/practice/records?v=2", base_url="https://" + LMS, headers=headers)
            self.assertEqual(result.status_code, 200)
            self.assertEqual(result.json["displayName"], expected)
            self.assertNotIn("user_uuid", result.json)
            self.assertNotIn("username", result.json)
            self.assertIn("no-store", result.headers["Cache-Control"])

    def test_lms_required_and_isolated(self):
        client = app.test_client()
        path = "/api/practice/records"
        device = str(uuid.uuid4())
        headers = {"Origin": ORIGIN, "X-Practice": device}
        kw = dict(base_url="https://" + LMS, headers=headers)
        for method in (client.get, client.put, client.delete):
            self.assertEqual(method(path, **kw).status_code, 401)
        self.assertEqual(client.options(path, **kw).status_code, 204)
        headers["Origin"] = "https://example.com"
        self.assertEqual(client.get(path, **kw).status_code, 403)
        headers["Origin"] = ORIGIN
        user = "test_" + str(uuid.uuid4())
        with patch("app.lms_user", return_value=user) as login:
            initial = client.get(path, **kw).json
            headers["X-Practice-Account"] = initial["account"]
            payload = dict(revision=0, enable=True, rows=[
                dict(kind="attempt", id="one", data=dict(outcome="correct")),
                dict(kind="library", id="light", data=dict(state="completed")),
            ])
            try:
                saved = client.put(path, json=payload, **kw)
                self.assertEqual(saved.json["summary"]["correct"], 1)
                self.assertEqual(saved.json["summary"]["completed"], 1)
                login.return_value = "other_" + str(uuid.uuid4())
                self.assertFalse(client.get(path, **kw).json["enabled"])
                self.assertEqual(client.put(path, json=payload, **kw).status_code, 403)
                self.assertEqual(client.delete(path, **kw).status_code, 403)
                login.return_value = user
                self.assertEqual(client.put(path, json=payload, **kw).status_code, 409)
                payload["revision"] = 1
                payload["rows"][0]["data"]["rawResponse"] = "reject"
                self.assertEqual(client.put(path, json=payload, **kw).status_code, 400)
                headers["X-Practice"] = str(uuid.uuid4())
                second = client.get(path, **kw).json
                self.assertFalse(second["enabled"])
                self.assertEqual(second["summary"]["records"], 2)
                headers["X-Practice-Account"] = second["account"]
                payload["rows"] = [dict(kind="assessment", id="exam", data=dict(state="submitted"))]
                self.assertEqual(client.put(path, json=payload, **kw).json["summary"]["records"], 3)
            finally:
                login.return_value = user
                self.assertEqual(client.delete(path, **kw).status_code, 200)
                self.assertFalse(client.get(path, **kw).json["enabled"])

    def test_history_replay_and_verified_daily_awards(self):
        from datetime import datetime, timezone
        from history import catalogue, points
        now=datetime.now(timezone.utc)
        start=int(now.timestamp())//86400*5 % len(catalogue)
        day=now.date().isoformat()
        choices=[catalogue[(start+i)%len(catalogue)]["answer"] for i in range(5)]
        row=dict(kind="daily",id=day,data=dict(day=day,choices=choices))
        attempt=dict(kind="attempt",id="a1",data={"outcome":"correct"})
        path="/api/practice/records?v=2"
        client=app.test_client()
        headers={"Origin":ORIGIN,"X-Practice":str(uuid.uuid4())}
        kw=dict(base_url="https://"+LMS,headers=headers)
        with patch("app.lms_user", return_value="test_"+str(uuid.uuid4())), patch("app.display_name", return_value="Ana"):
            headers["X-Practice-Account"]=client.get(path,**kw).json["account"]
            def put(revision,rows,enable=False):
                return client.put(path,json=dict(revision=revision,enable=enable,rows=rows),**kw)
            try:
                self.assertEqual(put(0,[dict(kind="daily",id=day,data=dict(day=day,choices=choices,xp=500))],True).status_code,400)
                self.assertEqual(put(0,[dict(kind="game",id="test",data=dict(finishes="7",bestXp=8))],True).status_code,400)
                first=put(0,[row,attempt],True).json
                self.assertEqual(first["xp"],5*points["guided"]+points["daily"]+points["complete"])
                self.assertNotIn("choices",str(first["rows"]))
                replay=put(1,[row,attempt]).json
                self.assertEqual(replay["xp"],first["xp"])
                self.assertEqual(len(replay["rows"]),2)
                self.assertEqual(put(2,[dict(kind="attempt",id="a1",data=dict(outcome="incorrect"))]).status_code,409)
                self.assertEqual(put(2,[dict(kind="bookmark",id="game-test",data=dict(active=True))]).status_code,200)
                headers["X-Practice"]=str(uuid.uuid4())
                other=client.get(path,**kw).json
                self.assertFalse(other["enabled"])
                self.assertEqual(len(other["rows"]),3)
                self.assertEqual(other["xp"],first["xp"])
                headers["X-Practice-Account"]=other["account"]
                self.assertEqual(client.delete(path,**kw).status_code,200)
                self.assertEqual(put(3,[attempt]).status_code,409)
                self.assertNotIn("rows",client.get(path,**kw).json)
            finally:
                client.delete(path,**kw)
