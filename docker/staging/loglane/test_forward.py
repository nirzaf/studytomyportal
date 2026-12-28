import io
import json
import subprocess
import tempfile
import unittest
from pathlib import Path
from unittest.mock import Mock, patch

import forward


class TestForwarder(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.state = Path(tmp.name)
        paths = patch.multiple(forward, STATE=self.state, TOKEN=self.state / "credential")
        paths.start()
        self.addCleanup(paths.stop)

    def test_allowlist(self):
        line = '192.0.2.23 "POST /api/v1/auth/private-id?code=sensitive HTTP/1.1" 403 Forbidden'
        event = forward.event(line)
        self.assertEqual(event["message"], "POST /api/v1/auth 403")
        self.assertEqual(event["level"], "warn")
        raw = 'ERROR: test@example.org Authorization: Bearer sensitive'
        self.assertEqual(forward.event(raw), {"level": "error", "message": "Service error"})
        self.assertIsNone(forward.event('"GET /api/v1/health HTTP/1.1" 200 OK'))
        self.assertEqual(forward.event('"GET /api/v1/health HTTP/1.1" 502 Bad')["level"], "error")
        self.assertEqual(forward.event('"GET /private-id HTTP/1.1" 404')["route_group"], "other")

    def test_pending_retry_and_deliver(self):
        source = '2026-12-24T11:49:55.000123456Z "GET /api/v1/courses/private-id HTTP/1.1" 200 OK'
        with patch.object(subprocess, "run", return_value=subprocess.CompletedProcess([], 0, source)):
            with patch.object(forward, "SERVICES", ("portal",)):
                forward.collect(1000)
        batch, = self.state.glob("*.json")
        self.assertNotIn("private-id", batch.read_text())
        with patch.object(forward.urllib.request, "build_opener") as make:
            forward.flush(1000)
            make.assert_not_called()
            forward.TOKEN.write_text("lli_test_only")
            opener = make.return_value
            opener.open.side_effect = OSError()
            with self.assertRaises(SystemExit):
                forward.flush(1000)
            self.assertTrue(batch.exists())
            opener.open.side_effect = None
            reject = io.BytesIO(b'{"rejected":1}')
            reject.status = 202
            opener.open.return_value = reject
            with self.assertRaises(SystemExit):
                forward.flush(1000)
            self.assertTrue(batch.exists())
            accepted = io.BytesIO(b'{"message":"Request Accepted"}')
            accepted.status = 202
            opener.open.return_value = accepted
            forward.flush(1000)
            request = opener.open.call_args.args[0]
            self.assertEqual(request.full_url, forward.ENDPOINT + "studytomy-portal")
            self.assertEqual(json.loads(request.data)[0]["statusCode"], 200)
            self.assertFalse(batch.exists())

    def test_expire_buffer(self):
        old = self.state / "1000-portal-0000.json"
        old.write_text("[]")
        forward.flush(1000 + 86401)
        self.assertFalse(old.exists())

    def test_drop_oldest_over_limit(self):
        old = self.state / "1000-portal-0000.json"
        new = self.state / "1001-portal-0000.json"
        for file in (old, new):
            file.write_text("[]")
        with patch.object(forward, "MAX_BUFFER_BYTES", 3):
            forward.flush(1002)
        self.assertFalse(old.exists())
        self.assertTrue(new.exists())

    def test_auth_failure_reports_only_status_and_retains_batch(self):
        file = self.state / "1000-db-0000.json"
        file.write_text("[]")
        forward.TOKEN.write_text("lli_test_only")
        with patch.object(forward.urllib.request, "build_opener") as make:
            make.return_value.open.side_effect = forward.urllib.error.HTTPError(
                "https://example.invalid", 401, "secret", {}, None)
            with self.assertRaisesRegex(SystemExit, r"^Ingest failed \(HTTP 401\). Batch retained\.$"):
                forward.flush(1002)
        self.assertTrue(file.exists())

    def test_no_redirect(self):
        self.assertIsNone(forward.RejectRedirects().redirect_request(Mock()))


if __name__ == "__main__":
    unittest.main()
