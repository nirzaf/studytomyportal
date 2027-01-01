# TOMY's mute tape

The small light-grey tape strip is a visual cue for TOMY's existing mute preference.
It adheres to his mouth in the 3D renderer and the lightweight flat picture, so
the same art follows his turning, hopping, walking and resizing. Unmute gives
the strip a short 360 ms peel away. With reduced motion it simply disappears.
It stays on after a reload while muted; quickly re-muting restores it at once.

No voice settings, audio permissions, help, progress, navigation or game logic
have changed. Muting still stops automatic speech and trick sounds; the
learner's separately chosen **Read to me** control still permits an explicit
replay, just as before. The tape indicates the saved mute preference, not
whether a requested recording is playing at that instant.

## How to verify

1. Open the Practice Ground as a guest, tap TOMY, and choose **Mute**. The
   small tape should cover just his mouth, leaving both eyes clear.
2. Close the message and scroll, or move TOMY using his existing controls.
   The tape should stay on his face. Tap him again and choose **Unmute**;
   the strip peels away without changing his position or other gestures.
3. Mute again, reload, and confirm the tape remains. Repeat fast toggles.
4. Repeat at a small mobile width, with and without WebGL, and with
   reduced motion enabled. In reduced motion the change is immediate.
5. Confirm help, the explicit replay control, the saved mute preference and
   keyboard/drag controls behave as they did before.
