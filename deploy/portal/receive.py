"""Restricted main-only Portal deployment receiver (run with /usr/bin/python3 -I).

Installed root-owned outside the application directory. Its SSH key must use
restrict,command="/usr/bin/python3 -I /opt/studytomy-deploy/receive.py".
There is no arbitrary shell, repository, directory, service or script upload.
"""
import hashlib
import os
from pathlib import Path
import re
import stat
import subprocess
import sys

TOOLING = Path(__file__).resolve().parent
DEPLOY_DIR = '/opt/studytomy'
SERVICE = 'portal'
REPO = 'ghcr.io/nirzaf/studytomyportal'
FILES = ('approved-migrations.txt', 'deploy.sh', 'migration_guard.py', 'receive.py')
SHA = '[0-9a-f]{40}'
HASH = '[0-9a-f]{64}'
SAFE_ENV = {'PATH': '/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin',
            'HOME': '/root', 'LANG': 'C.UTF-8', 'LC_ALL': 'C.UTF-8'}


def tooling_digest(directory: Path) -> str:
    """Canonical filename, NUL separator and exact byte digest."""
    digest = hashlib.sha256()
    for name in FILES:
        item = directory / name
        if item.is_symlink() or not item.is_file():
            raise ValueError('Missing or linked deployment tooling')
        digest.update(name.encode('ascii') + b'\0')
        digest.update(hashlib.sha256(item.read_bytes()).digest())
    return digest.hexdigest()


def verify_installation(directory: Path) -> None:
    if os.geteuid() != 0:
        raise ValueError('Deployment receiver must run in its installed privileged context')
    for item in (directory, *(directory / name for name in FILES)):
        state = item.lstat()
        if state.st_uid != 0 or state.st_mode & (stat.S_IWGRP | stat.S_IWOTH) or item.is_symlink():
            raise ValueError('Deployment tooling must be root-owned, nonlinked and not group/other writable')


def command_arguments(command: str, directory: Path, installed_digest: str) -> list[str]:
    publish = re.fullmatch(rf'publish ({re.escape(REPO)}@sha256:{HASH}) ({SHA}) ({SHA}) ((?:{SHA}|sha256:{HASH})) ({HASH})', command)
    rollback = re.fullmatch(rf'rollback (previous|previous2) ({HASH})', command)
    base = ['/bin/bash', str(directory / 'deploy.sh')]
    if publish:
        image, revision, previous, identity, expected = publish.groups()
        if expected != installed_digest or revision == '0' * 40 or previous == '0' * 40:
            raise ValueError('Unreviewed deployment tooling or invalid release revision')
        return base + ['deploy', '--dir', DEPLOY_DIR, '--service', SERVICE,
                       '--image', image, '--revision', revision,
                       '--expected-revision', previous, '--expected-identity', identity]
    if rollback and rollback.group(2) == installed_digest:
        return base + ['rollback', '--dir', DEPLOY_DIR, '--service', SERVICE, '--rollback-point', rollback.group(1)]
    raise ValueError('Only exact Portal publish or reviewed rollback commands are allowed')


def main() -> int:
    try:
        installed = tooling_digest(TOOLING)
        if sys.argv[1:] == ['--digest'] and 'SSH_ORIGINAL_COMMAND' not in os.environ:
            print(installed)
            return 0
        if sys.argv[1:]:
            raise ValueError('Unexpected receiver arguments')
        verify_installation(TOOLING)
        args = command_arguments(os.environ.get('SSH_ORIGINAL_COMMAND', ''), TOOLING, installed)
        # Registry credential goes straight into the reviewed publish script's
        # stdin; never printed, persisted or made available to another command.
        return subprocess.run(args, env=SAFE_ENV, check=False).returncode
    except (ValueError, OSError) as error:
        print(f'Portal release refused: {error}', file=sys.stderr)
        return 1


if __name__ == '__main__':
    raise SystemExit(main())
