"""Host-side entry point for the restricted website release key. Run with python3 -I."""
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tarfile
import tempfile

BASE = Path('/opt/studytomy-public')
LIMIT = 128 * 1024 * 1024
BUILD = r'[a-zA-Z0-9_-]{10,64}'


def require(condition, message):
    if not condition:
        raise ValueError(message)


def files(stream):
    """Read regular files only. Never extract uploaded metadata or run uploaded code."""
    remaining = LIMIT
    result = {}
    with tarfile.open(fileobj=stream, mode='r|gz') as archive:
        for item in archive:
            name = item.name.removeprefix('./')
            require(item.isfile() and 0 <= item.size <= remaining, 'Invalid file or size')
            require(re.fullmatch(r'[a-zA-Z0-9_./-]+', name)
                    and all(p and not p.startswith('.') for p in name.split('/'))
                    and name.split('/')[0] not in {'admin', 'staff', 'tutor', 'supabase'}
                    and name not in result and len(result) < 5000, 'Invalid website path')
            remaining -= item.size
            result[name] = archive.extractfile(item).read()
    require({'index.html', '404.html', 'sitemap.xml'} <= result.keys(), 'Incomplete website')
    return result


def publish():
    import fcntl

    os.umask(0o077)
    request = re.fullmatch(r'publish ([a-f0-9]{40}) (' + BUILD + ')', os.environ.get('SSH_ORIGINAL_COMMAND', ''))
    require(request, 'Expected a website release')
    sha, build = request.groups()
    upload = files(sys.stdin.buffer)
    require(f'"buildId":"{build}"'.encode() in upload['index.html'], 'Build ID mismatch')

    with (BASE / 'upload.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        config = Path('/opt/studytomy/Caddyfile').read_bytes()
        old, = re.findall(r'root \* /config/studytomy-public/(' + BUILD + r')\n', config.decode())
        previous = BASE / 'releases' / old
        info = json.loads((previous / 'release.json').read_text())
        require(info['build'] == old, 'Unknown previous build')
        release = BASE / 'releases' / build
        release.mkdir()
        # Keep chunks for open tabs from the previous export, without accumulating older ones.
        fresh = sorted(upload)
        chunks = info.get('static')
        if chunks is None:
            chunks = [f.relative_to(previous / 'site').as_posix()
                      for f in (previous / 'site/_next/static').rglob('*') if f.is_file()]
        for name in chunks:
            if name not in upload:
                upload[name] = (previous / 'site' / name).read_bytes()
        with tempfile.TemporaryDirectory(dir=release) as temp:
            with tarfile.open(release / 'export.tar.gz', 'w:gz') as archive:
                for name, data in upload.items():
                    path = Path(temp) / name
                    path.parent.mkdir(parents=True, exist_ok=True)
                    path.write_bytes(data)
                    archive.add(path, arcname=name)
        def digest(data):
            return hashlib.sha256(data).hexdigest()

        (release / 'SHA256SUMS').write_text(''.join(f'{digest(data)}  {name}\n' for name, data in upload.items()))
        info.update(build=build, source=sha, previousRoot=old, previousBuild=old,
                    files=len(upload), newFiles=len(fresh), keptStaticFilesFromPreviousBuild=len(upload)-len(fresh),
                    static=[name for name in fresh if name.startswith('_next/static/')],
                    archive=digest((release / 'export.tar.gz').read_bytes()), caddyfile=digest(config))
        (release / 'release.json').write_text(json.dumps(info, indent=2))
        helper = release / 'promote.py'
        shutil.copyfile(BASE / 'promote.py', helper)
        for step in ('stage', 'activate'):
            subprocess.run(['/usr/bin/python3', '-I', str(helper), step], check=True)


if __name__ == '__main__':
    publish()
