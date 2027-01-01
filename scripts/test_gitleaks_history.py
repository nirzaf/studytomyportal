"""The imported false-positive dispositions never admit a new fingerprint."""
import unittest
from check_gitleaks_history import reviewed

PRACTICE = [
    '91d5ee78dc6177bce3f6360c0f10659371b63255:docs/games/lotus-bend.md:generic-api-key:280',
    '91d5ee78dc6177bce3f6360c0f10659371b63255:docs/games/lotus-bend.md:generic-api-key:306',
    '1a666fe7b46a4f9cf3d203e51877447b720085d4:lib/progress/account.ts:generic-api-key:43',
]

class HistoryDispositionTests(unittest.TestCase):
    def test_exact_practice_fingerprints(self):
        self.assertTrue(reviewed(PRACTICE))
        self.assertTrue(reviewed(PRACTICE[:1]))

    def test_duplicates_empty_unknown_and_changed_locations(self):
        for findings in ([], PRACTICE + PRACTICE[:1], PRACTICE + ['unreviewed'], [PRACTICE[0].replace(':280', ':281')], [PRACTICE[0].replace('generic-api-key', 'other-rule')], [PRACTICE[0].replace('91d5ee78', 'deadbeef')]):
            self.assertFalse(reviewed(findings))

if __name__ == '__main__':
    unittest.main()
