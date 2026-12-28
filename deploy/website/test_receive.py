import io
import tarfile
import unittest
from pathlib import Path

from receive import files


class ExportTests(unittest.TestCase):
    def archive(self, extra):
        out = io.BytesIO()
        with tarfile.open(fileobj=out, mode='w:gz') as bundle:
            for name in ['index.html', '404.html', 'sitemap.xml', extra]:
                bundle.addfile(tarfile.TarInfo(name))
        out.seek(0)
        return out

    def test_regular_files(self):
        self.assertIn('_next/a.js', files(self.archive('./_next/a.js')))

    def test_rejected_paths(self):
        for name in ['../outside', '/etc/config', './.env', 'index.html', 'admin/a', 'staff/a', 'supabase/a', 'tutor/a']:
            with self.subTest(name=name), self.assertRaises(ValueError):
                files(self.archive(name))

    def test_static_export(self):
        root = Path(__file__).resolve().parents[2] / 'apps/website/out'
        if not root.exists():
            self.skipTest('Build the website to exercise the full export')
        out = io.BytesIO()
        with tarfile.open(fileobj=out, mode='w:gz') as bundle:
            for path in root.rglob('*'):
                if path.is_file():
                    bundle.add(path, arcname=path.relative_to(root).as_posix())
        out.seek(0)
        self.assertIn('index.html', files(out))


if __name__ == '__main__':
    unittest.main()
