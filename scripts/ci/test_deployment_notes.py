import unittest
from unittest.mock import patch

import deployment_notes as notes

ENV = dict(TARGET="website", REVISION="a"*40, PREVIOUS="b"*40, VERIFIED_AT="2027-01-01T01:02:03Z",
           GITHUB_SHA="a"*40, GITHUB_REPOSITORY=notes.REPO, GITHUB_REF="refs/heads/main",
           GITHUB_EVENT_NAME="push", GITHUB_RUN_ID="123")


class DeploymentNotes(unittest.TestCase):
    def test_verified_targets_are_independent(self):
        for target in notes.TARGETS:
            with patch.object(notes, "run", side_effect=["packages/tomy/voice.ts", "2 files changed", "c"*40 + " Fix audio ` @everyone", "", "published"]) as run:
                self.assertEqual(notes.publish(dict(ENV, TARGET=target)), "published")
                args, kwargs = run.call_args
                self.assertEqual(args[3], target + "-123-20270101010203-" + "a"*12)
                self.assertEqual(args[args.index("--target")+1], ENV["REVISION"])
                body = kwargs["input"]
                for expected in ("Tomy dialogue", "Fix audio", ENV["PREVIOUS"], "2 files changed", "actions/runs/123", "Recovery"):
                    self.assertIn(expected, body)
                self.assertNotIn("@everyone", body)

    def test_shared_games_appear_in_both_players_release_notes(self):
        for target in ("portal", "practice"):
            with self.subTest(target=target), patch.object(notes, "run", side_effect=[
                "packages/game-engine/plank-bridge.ts", "1 file changed", "",
            ]) as run:
                _, _, body = notes.prepare(dict(ENV, TARGET=target))
                self.assertIn("Shared game engine and learning types", body)
                for call in run.call_args_list:
                    self.assertIn("packages/game-engine", call.args)
                    self.assertIn("packages/game-player", call.args)
                    self.assertIn("packages/learning-types", call.args)
        for target in ("website", "practice-worker"):
            self.assertTrue(set(notes.GAMES).isdisjoint(notes.TARGETS[target][2]))

    def test_unverified_never_publishes(self):
        for invalid in [dict(GITHUB_REF="refs/heads/preview"), dict(GITHUB_EVENT_NAME="pull_request"),
                        dict(GITHUB_REPOSITORY="other/fork"), dict(REVISION=""), dict(VERIFIED_AT=""),
                        dict(REVISION="d"*40), dict(PREVIOUS="--help"), dict(GITHUB_RUN_ID="")]:
            with patch.object(notes, "run") as run, self.assertRaises(ValueError):
                notes.publish({**ENV, **invalid})
            run.assert_not_called()

    def test_recovery_can_restore_a_different_sha_even_when_previous_site_was_down(self):
        tag, _, body = notes.prepare(dict(ENV, TARGET="portal-rollback", PREVIOUS="", REVISION="d"*40,
                                         GITHUB_EVENT_NAME="workflow_dispatch"))
        self.assertEqual(tag, "portal-rollback-123-20270101010203-" + "d"*12)
        self.assertIn("could not be independently identified", body)

    def test_rerun_preserves_published_notes_and_rejects_tag_drift(self):
        with patch.object(notes, "run", side_effect=["", "", "", "existing", ENV["REVISION"], '{"isDraft":false,"url":"published"}']):
            self.assertEqual(notes.publish(ENV), "published")
        with patch.object(notes, "run", side_effect=["", "", "", "existing", "c"*40]), self.assertRaises(ValueError):
            notes.publish(ENV)


if __name__ == "__main__":
    unittest.main()
