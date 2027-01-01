"""Exercise the archive checks without publishing a build or touching Docker."""
import hashlib
import json
import io
import tarfile
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from deploy import receive


def archive(*extra):
    data = io.BytesIO()
    with tarfile.open(fileobj=data, mode="w:gz") as bundle:
        for path in ("hostinger.mjs", "dist/client/robots.txt",
                     "dist/server/server.js", *extra):
            bundle.addfile(tarfile.TarInfo(path))
    return data.getvalue()


class ReceiverTests(unittest.TestCase):
    def test_compressed_limit_is_inclusive(self):
        data = archive("dist/client/game-covers/orbit-station.webp")
        digest = hashlib.sha256(data).hexdigest()
        with tempfile.TemporaryDirectory() as folder:
            target = Path(folder)
            with patch.object(receive, "MAX_UPLOAD_BYTES", len(data)):
                with self.assertRaisesRegex(ValueError, "Upload too large"):
                    receive.unpack(io.BytesIO(data + b"x"), target, digest)
                self.assertFalse(any(target.iterdir()))
                receive.unpack(io.BytesIO(data), target, digest)
                self.assertTrue((target / "dist/server/server.js").is_file())

    def test_bad_digest_and_invalid_paths_still_fail(self):
        with tempfile.TemporaryDirectory() as folder:
            target = Path(folder)
            with self.assertRaisesRegex(ValueError, "Invalid upload digest"):
                receive.unpack(io.BytesIO(archive()), target, "0" * 64)
            for path in ("dist/../other", "receive.py"):
                data = archive(path)
                with self.assertRaisesRegex(ValueError, "Invalid release archive"):
                    receive.unpack(io.BytesIO(data), target, hashlib.sha256(data).hexdigest())


class ReceiverRetention(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        self.releases = self.root / 'releases'
        self.releases.mkdir()
        self.old, self.prior, self.prior2 = [self.releases / (c * 40 + '-fixture') for c in 'abc']
        for entry, letter in zip((self.old, self.prior, self.prior2), 'abc'):
            entry.mkdir()
            (entry / 'REVISION').write_text(letter * 40)
        (self.root / 'current').symlink_to(self.old)

    def tearDown(self):
        self.tmp.cleanup()

    def switch(self, release):
        (self.root / 'current').unlink()
        (self.root / 'current').symlink_to(release)

    def run_publish(self, valid):
        healthy = lambda revision: revision != 'd' * 40 or valid
        with patch.multiple(receive, ROOT=self.root, RELEASES=self.releases), \
                patch.object(receive, 'unpack'), patch.object(receive, 'switch', self.switch), \
                patch.object(receive, 'healthy', healthy), patch('sys.stdin', io.TextIOWrapper(io.BytesIO())):
            receive.publish('d' * 40, 'e' * 64)

    def test_success_keeps_all_previous_releases_and_writes_receipt(self):
        self.run_publish(True)
        active = (self.root / 'current').resolve()
        self.assertEqual((active / 'REVISION').read_text(), 'd' * 40)
        self.assertTrue(all(path.is_dir() for path in (self.old, self.prior, self.prior2)))
        receipt = json.loads((active / 'release.json').read_text())
        self.assertEqual(receipt['previous_revision'], 'a' * 40)
        self.assertEqual(receipt['archive_sha256'], 'e' * 64)
        self.assertIs(receipt['verified'], True)

    def test_failed_candidate_restores_the_exact_prior_and_preserves_history(self):
        with self.assertRaisesRegex(RuntimeError, 'Practice health checks failed'):
            self.run_publish(False)
        self.assertEqual((self.root / 'current').resolve(), self.old)
        self.assertTrue(all(path.is_dir() for path in (self.old, self.prior, self.prior2)))
        self.assertFalse(list(self.releases.glob('d' * 40 + '-*')))
