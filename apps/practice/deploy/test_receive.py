"""Exercise the archive checks without publishing a build or touching Docker."""
import hashlib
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
