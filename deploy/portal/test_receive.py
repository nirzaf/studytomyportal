"""Test the exact forced-command parser; never execute an SSH or Docker command."""
from pathlib import Path
import tempfile
import unittest
import receive

A = 'a' * 40
B = 'b' * 40
D = 'd' * 64
E = 'e' * 64
IMAGE = f'{receive.REPO}@sha256:{E}'


class ReceiverTests(unittest.TestCase):
    def test_publish_is_fixed_to_reviewed_service_and_repository(self):
        with tempfile.TemporaryDirectory() as folder:
            args = receive.command_arguments(f'publish {IMAGE} {A} {B} sha256:{E} {D}', Path(folder), D)
            self.assertEqual(args, ['/bin/bash', str(Path(folder) / 'deploy.sh'), 'deploy', '--dir', '/opt/studytomy', '--service', 'portal', '--image', IMAGE, '--revision', A, '--expected-revision', B, '--expected-identity', f'sha256:{E}'])

    def test_rejects_arbitrary_shell_paths_repositories_and_wrong_digest(self):
        with tempfile.TemporaryDirectory() as folder:
            for command in ['bash -i', 'scp /root/.ssh', f'publish ghcr.io/other/repo@sha256:{E} {A} {B} {B} {D}', f'publish {IMAGE} {A} {B} {B} {E}', f'publish {IMAGE} {A} {B} {B} {D}; id', f'publish {IMAGE} {A} {B} {B} {D} --dir /tmp', f'rollback previous {E}', f'rollback previous {D}\nwhoami', f'publish {IMAGE} {"0"*40} {B} {B} {D}']:
                with self.subTest(command=command), self.assertRaises(ValueError):
                    receive.command_arguments(command, Path(folder), D)
            self.assertEqual(receive.command_arguments(f'rollback previous {D}', Path(folder), D)[2:], ['rollback', '--dir', '/opt/studytomy', '--service', 'portal', '--rollback-point', 'previous'])
            self.assertEqual(receive.command_arguments(f'rollback previous2 {D}', Path(folder), D)[-1], 'previous2')
            with self.assertRaises(ValueError): receive.command_arguments(f'rollback arbitrary {D}', Path(folder), D)

    def test_digest_binds_every_tooling_file_and_rejects_symlinks(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder)
            for name in receive.FILES:
                (path / name).write_text(name)
            first = receive.tooling_digest(path)
            for name in receive.FILES:
                original = (path / name).read_text()
                (path / name).write_text('changed')
                self.assertNotEqual(receive.tooling_digest(path), first)
                (path / name).write_text(original)
            (path / 'deploy.sh').unlink()
            (path / 'deploy.sh').symlink_to(path / 'receive.py')
            with self.assertRaises(ValueError):
                receive.tooling_digest(path)

if __name__ == '__main__':
    unittest.main()
