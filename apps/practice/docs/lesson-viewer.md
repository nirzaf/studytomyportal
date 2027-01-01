# Studytomy lesson viewer

Existing Grade 5 Maths lessons still use the original Lesson Studio. Available lessons in the new library show their objectives and four modes:

- **Read** opens first. Written blocks follow the authored order. Worked examples reveal one step at a time; vocabulary has definitions, optional pronunciation notes, and a tap-to-hear control when an on-device English voice exists.
- **Play** takes the place of Watch in lessons that have a [learning game](games/README.md): all 16 Edexcel Science lessons and the two Maths samples. The game loads only when it is opened. Its best score and badges are saved in this browser, separately from lesson progress.
- **Watch** is for lessons with a video block. The Cambridge Science lessons use an animated storyboard, with captions, narration and questions that ask what happens next. A recorded video loads only when opened, with no autoplay, and its player has play/pause, volume and full screen, with large controls for rewinding 10 seconds, captions and playback speed. The transcript stays available when playback or captions cannot load. A video marked as a placeholder is always labelled as such.
- **Listen** prefers recorded narration. Sections highlight while the recording plays, and learners can jump to or replay a section at their chosen speed. Without a recording, or if it fails, the optional browser voice runs only when started by the learner and only when the browser identifies the English voice as on-device. On-device narration pauses by stopping the current utterance and restarts that section on demand. If no suitable voice is installed, readable narration is always available.

- **Practise** gives instant feedback on multiple choice, true/false, typed answers, matching and ordering. Matching uses selects and ordering uses buttons, so neither requires drag and drop. The first incorrect check shows a hint; subsequent incorrect checks show a worked solution. Incomplete responses do not count as attempts. Learners can retry without a timer.

Switching modes pauses the previous source. The selected mode and media positions are restored on this device without autoplay. Revealed examples and unsubmitted responses remain in the open lesson only.

## Completion and privacy

Opening a lesson marks it In progress. It becomes Completed when every authored required check has been answered correctly at least once. Later retries do not erase completion. Games, playback, narration and reading are not required for completion, and this is practice progress, not a formal grade.

The library shows the most recently opened lesson under Continue learning, a status on each lesson, and completion totals for each unit and subject. Progress and feedback counts stay in browser storage by default. Signing into the LMS and enabling online saving in My Progress sends existing and future progress records to Studytomy for the learner’s LMS account summary. Typed answers, drafts and question content stay local. The deletion control removes the online copy and stops further uploads. If storage is denied or full, progress works in memory and the viewer warns that it will not survive a reload. The browser receives authored explanations and answer keys for published practice only so feedback can work locally. Do not reuse this model for formal examinations.

Use stable lesson and question IDs. A content version change resets the old media positions and mode; an assessment version change resets earned checks and attempts. Existing Grade 5 Maths progress is kept separate.

## Authored media and local verification

Follow the content schema in the README. Keep media same-origin, synchronise each VTT cue and narration timecode to the matching recording, and use the same words in the transcripts. Firefox, Safari, iOS and browser voice availability should be tested on the intended devices before shipping real lessons.

The synthetic media fixture and its browser suites were removed with the old learning library on 29 December 2026, because a lesson without a game no longer has a page. `tests/e2e/sample-lessons.pw.ts` checks Read, Play, Listen and Practise on five game pages.
