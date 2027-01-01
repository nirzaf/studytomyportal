# The Courtyard Press

Generated from `../../packages/game-engine/courtyard-press.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Newsroom planning
- **Setting:** A school newspaper newsroom opening onto a sunny courtyard, with a magnetic diary, a message tray and four printing stations.
- **Player role:** Production editor
- **Guide:** Tara, the pupil editor, whose front page is blank and whose illustrator has been promised to two desks
- **Mission:** Read the notes, resolve the double booking and put the school newspaper into print.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> The press works beautifully. We just haven’t given it anything to print! Can you get our people and pages together?
>
> Read the notes. Move the jobs. Then see what your plan makes.
>
> A photograph has arrived without a caption, and the front page is still blank.

## Educational mapping

| Skill                      | Learning objective                                                                                                     | Mechanic                                                               | Evidence                                                                                               |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Interpret time expressions | Pin named jobs to a weekly board, resolving day names, parts of the day and expressions such as the following morning. | Move magnetic job cards around a Monday-to-Wednesday diary.            | Every named activity starts in the period its note describes.                                          |
| Negotiate a meeting        | Agree when free or decline politely, give the correct reason and propose a shared opening.                             | Build a three-sentence reply and watch both diaries update.            | The opening, explanation, closing phrase and meeting time all match the invitation and both schedules. |
| Interpret dependencies     | Read before, after, until and only once, even when a later job is mentioned first.                                     | Move production jobs to numbered printing stations, then run the line. | Every input is ready when its job starts.                                                              |

## Scene

A warm school newsroom opening onto a courtyard: a magnetic diary with Monday-to-Wednesday morning and afternoon rows, pinned notes, a message tray with two chairs, and four roller printing stations feeding a front page. Job cards carry small original drawings and short labels, and every note stays visible beside the board it belongs to.

## Levels

### The first two appointments

Tutorial (stage 2). Skill: Interpret time expressions. ID: `courtyard-press-l1`.

**Tara says:** The sketch needs afternoon shadows.

**Player instruction:** Put both jobs into the diary. Follow the artist’s note.

- **Sketch the courtyard:** Monday morning / Monday afternoon / Tuesday morning / Tuesday afternoon / Wednesday morning / Wednesday afternoon
- **Choose a headline:** Monday morning / Monday afternoon / Tuesday morning / Tuesday afternoon / Wednesday morning / Wednesday afternoon

**Starting setup:** Sketch the courtyard: Monday morning; Choose a headline: Wednesday morning

**A correct setup:** Sketch the courtyard: Monday afternoon; Choose a headline: Wednesday morning

**When it works:** Both appointments are in the right part of the day.

**Hints, one at a time:**

1. Find Monday.
2. The sketch comes after lunch.
3. Use Monday afternoon and Wednesday morning.

**Another way to picture it:** Two enlarged day cards are split by a lunch line, so morning sits above it and afternoon below.

### A chair for the illustrator

Guided exploration (stage 3). Skill: Negotiate a meeting. ID: `courtyard-press-l2`.

**Tara says:** Our illustrator wants to know whether to keep a seat.

**Player instruction:** Keep the original meeting if you can. Explain your answer and confirm the time.

- **Opening:** Yes, I’d love to. / I’m sorry, I can’t.
- **Reason:** I’m free then. / I’m due to check the ink then. / I’m due to file the sketches then.
- **Closing:** See you on Wednesday morning. / Could we meet on Wednesday morning instead?
- **Meeting time:** Monday morning / Monday afternoon / Tuesday morning / Tuesday afternoon / Wednesday morning / Wednesday afternoon

**Starting setup:** Opening: I’m sorry, I can’t.; Reason: I’m due to file the sketches then.; Closing: Could we meet on Wednesday morning instead?; Meeting time: Wednesday morning

**A correct setup:** Opening: Yes, I’d love to.; Reason: I’m free then.; Closing: See you on Tuesday morning.; Meeting time: Tuesday morning

**When it works:** Tuesday morning is booked. The sketches can wait until the afternoon.

**Hints, one at a time:**

1. Find the invited square.
2. It has no job in it.
3. Accept, say you’re free and confirm Tuesday morning.

**Another way to picture it:** The invitation sits directly over the empty Tuesday morning square in your diary.

### The following morning

Challenge (stage 4). Skill: Interpret time expressions. ID: `courtyard-press-l3`.

**Tara says:** The caption writer needs to see the photograph first.

**Player instruction:** Book the photograph and its caption using the two time clues.

- **Take the team photograph:** Monday morning / Monday afternoon / Tuesday morning / Tuesday afternoon / Wednesday morning / Wednesday afternoon
- **Write its caption:** Monday morning / Monday afternoon / Tuesday morning / Tuesday afternoon / Wednesday morning / Wednesday afternoon

**Starting setup:** Take the team photograph: Tuesday morning; Write its caption: Tuesday afternoon

**A correct setup:** Take the team photograph: Tuesday afternoon; Write its caption: Wednesday morning

**When it works:** Tuesday afternoon leads into Wednesday morning.

**Hints, one at a time:**

1. What does then refer to?
2. Start with Tuesday afternoon.
3. The caption belongs on Wednesday morning.

**Another way to picture it:** An overnight arrow links Tuesday afternoon to the morning of the next day.

### A double booking

Challenge (stage 4). Skill: Negotiate a meeting. ID: `courtyard-press-l4`.

**Tara says:** The writer has offered three other times.

**Player instruction:** Protect your existing bookings. Explain the clash and suggest the first later time you both have free.

- **Opening:** Yes, I’d love to. / I’m sorry, I can’t.
- **Reason:** I’m free then. / I’m due to draw the map then. / I’m due to check the names then.
- **Closing:** See you on Monday afternoon. / Could we meet on Monday afternoon instead?
- **Meeting time:** Monday morning / Monday afternoon / Tuesday morning / Tuesday afternoon / Wednesday morning / Wednesday afternoon

**Starting setup:** Opening: Yes, I’d love to.; Reason: I’m free then.; Closing: See you on Monday afternoon.; Meeting time: Monday afternoon

**A correct setup:** Opening: I’m sorry, I can’t.; Reason: I’m due to draw the map then.; Closing: Could we meet on Tuesday afternoon instead?; Meeting time: Tuesday afternoon

**When it works:** The map keeps its slot and the interview has a new home.

**Hints, one at a time:**

1. Check Monday afternoon.
2. Cross out your two bookings.
3. Decline because of the map. Suggest Tuesday afternoon.

**Another way to picture it:** The two paper diaries overlap, with solid blocks on every occupied period.

### The missing title

Problem-solving mission (stage 5). Skill: Interpret dependencies. ID: `courtyard-press-l5`.

**Tara says:** Someone printed a very nice empty box.

**Player instruction:** Give every job its own station. Make a proof with a checked title.

- **Print the proof:** Station 1 / Station 2 / Station 3 / Station 4
- **Choose the story:** Station 1 / Station 2 / Station 3 / Station 4
- **Add its title:** Station 1 / Station 2 / Station 3 / Station 4
- **Check the title:** Station 1 / Station 2 / Station 3 / Station 4

**Starting setup:** Print the proof: Station 1; Choose the story: Station 2; Add its title: Station 3; Check the title: Station 4

**A correct setup:** Print the proof: Station 4; Choose the story: Station 1; Add its title: Station 2; Check the title: Station 3

**When it works:** Now the title has made it all the way to print.

**Hints, one at a time:**

1. Find the job that needs no earlier work.
2. Choose, add, check.
3. Choose the story, add its title, check it, then print.

**Another way to picture it:** Each card’s input is drawn as a matching outline on the card before it.

### A change in the margin

Problem-solving mission (stage 5). Skill: Interpret time expressions. ID: `courtyard-press-l6`.

**Tara says:** The artist changed just one appointment.

**Player instruction:** Make the revised diary. Keep every booking the artist left untouched.

- **Collect drawings:** Monday morning / Monday afternoon / Tuesday morning / Tuesday afternoon / Wednesday morning / Wednesday afternoon
- **Select the portrait:** Monday morning / Monday afternoon / Tuesday morning / Tuesday afternoon / Wednesday morning / Wednesday afternoon
- **Return the folder:** Monday morning / Monday afternoon / Tuesday morning / Tuesday afternoon / Wednesday morning / Wednesday afternoon

**Starting setup:** Collect drawings: Monday morning; Select the portrait: Monday afternoon; Return the folder: Tuesday morning

**A correct setup:** Collect drawings: Monday morning; Select the portrait: Tuesday morning; Return the folder: Wednesday afternoon

**When it works:** The ink note changed the selection. The folder still goes back on Wednesday afternoon.

**Hints, one at a time:**

1. Keep collection on Monday morning.
2. The next morning is Tuesday.
3. Use Monday morning, Tuesday morning and Wednesday afternoon.

**Another way to picture it:** Each card is paired with its latest valid instruction, pencil or ink.

### Before the handover

Advanced mission (stage 6). Skill: Negotiate a meeting. ID: `courtyard-press-l7`.

**Tara says:** The handover starts on Wednesday afternoon.

**Player instruction:** Explain the real clash. Propose the earliest later time you can both attend before handover.

- **Opening:** Yes, I’d love to. / I’m sorry, I can’t.
- **Reason:** I’m free then. / I’m due to finish the index then. / I’m due to check the quotations then.
- **Closing:** See you on Wednesday afternoon. / Could we meet on Wednesday afternoon instead?
- **Meeting time:** Monday morning / Monday afternoon / Tuesday morning / Tuesday afternoon / Wednesday morning / Wednesday afternoon

**Starting setup:** Opening: I’m sorry, I can’t.; Reason: I’m due to finish the index then.; Closing: Could we meet on Wednesday afternoon instead?; Meeting time: Wednesday afternoon

**A correct setup:** Opening: I’m sorry, I can’t.; Reason: I’m due to check the quotations then.; Closing: Could we meet on Wednesday morning instead?; Meeting time: Wednesday morning

**When it works:** Wednesday morning leaves the handover clear.

**Hints, one at a time:**

1. Check the quotation appointment.
2. Tuesday afternoon is taken too.
3. Decline because of quotations. Suggest Wednesday morning.

**Another way to picture it:** Every slot at or after the handover is masked, so only earlier openings show.

### Stop the presses

Final challenge (stage 7). Skill: Interpret dependencies. ID: `courtyard-press-l8`.

**Tara says:** Two editors disagree about which job comes first.

**Player instruction:** Build any working line. Follow only the restrictions in the note.

- **Fit the photograph:** Station 1 / Station 2 / Station 3 / Station 4
- **Print the issue:** Station 1 / Station 2 / Station 3 / Station 4
- **Attach the caption:** Station 1 / Station 2 / Station 3 / Station 4
- **Approve the page:** Station 1 / Station 2 / Station 3 / Station 4

**Starting setup:** Fit the photograph: Station 1; Print the issue: Station 2; Attach the caption: Station 3; Approve the page: Station 4

**A correct setup:** Fit the photograph: Station 1; Print the issue: Station 4; Attach the caption: Station 2; Approve the page: Station 3

**When it works:** Either item could go first. Both had to arrive before approval.

**Hints, one at a time:**

1. Find the word both.
2. Save the last two stations for approval and printing.
3. Try photograph, caption, approval, print.

**Another way to picture it:** Two parallel inputs feed one approval stamp, and either can arrive first.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### The puzzle desk

Challenge (stage 4). Skill: Interpret time expressions. ID: `courtyard-press-r1`.

**Tara says:** Only the last booking moved.

**Player instruction:** Update the setter’s plan.

- **Draft clues:** Monday morning / Monday afternoon / Tuesday morning / Tuesday afternoon / Wednesday morning / Wednesday afternoon
- **Test clues:** Monday morning / Monday afternoon / Tuesday morning / Tuesday afternoon / Wednesday morning / Wednesday afternoon
- **Share answers:** Monday morning / Monday afternoon / Tuesday morning / Tuesday afternoon / Wednesday morning / Wednesday afternoon

**Starting setup:** Draft clues: Monday afternoon; Test clues: Tuesday morning; Share answers: Wednesday morning

**A correct setup:** Draft clues: Monday afternoon; Test clues: Tuesday morning; Share answers: Tuesday afternoon

**When it works:** The puzzle is ready.

**Hints, one at a time:**

1. Keep the first two.
2. Test on Tuesday.
3. Share Tuesday afternoon.

**Another way to picture it:** The repeated day is highlighted: the test and the sharing share one day.

### The cartoon desk

Challenge (stage 4). Skill: Negotiate a meeting. ID: `courtyard-press-r2`.

**Tara says:** A chair is available again.

**Player instruction:** Reply to the cartoonist’s Wednesday morning invitation.

- **Opening:** Yes, I’d love to. / I’m sorry, I can’t.
- **Reason:** I’m free then. / I’m due to collect paper then. / I’m due to deliver copies then.
- **Closing:** See you on Wednesday afternoon. / Could we meet on Wednesday afternoon instead?
- **Meeting time:** Monday morning / Monday afternoon / Tuesday morning / Tuesday afternoon / Wednesday morning / Wednesday afternoon

**Starting setup:** Opening: I’m sorry, I can’t.; Reason: I’m due to deliver copies then.; Closing: Could we meet on Wednesday afternoon instead?; Meeting time: Wednesday afternoon

**A correct setup:** Opening: Yes, I’d love to.; Reason: I’m free then.; Closing: See you on Wednesday morning.; Meeting time: Wednesday morning

**When it works:** The cartoonist has your confirmation.

**Hints, one at a time:**

1. Read the morning row.
2. The slot is clear.
3. Accept, say you’re free and confirm Wednesday morning.

**Another way to picture it:** The invitation aligns with its Wednesday morning slot.

### The sports desk

Challenge (stage 4). Skill: Interpret dependencies. ID: `courtyard-press-r3`.

**Tara says:** Check the scores!

**Player instruction:** Arrange the jobs: check figures, publish, collect figures and draw chart.

- **Check figures:** Station 1 / Station 2 / Station 3 / Station 4
- **Publish:** Station 1 / Station 2 / Station 3 / Station 4
- **Collect figures:** Station 1 / Station 2 / Station 3 / Station 4
- **Draw chart:** Station 1 / Station 2 / Station 3 / Station 4

**Starting setup:** Check figures: Station 1; Publish: Station 2; Collect figures: Station 3; Draw chart: Station 4

**A correct setup:** Check figures: Station 2; Publish: Station 4; Collect figures: Station 1; Draw chart: Station 3

**When it works:** The chart is ready.

**Hints, one at a time:**

1. Collect first.
2. Check before drawing.
3. Collect, check, draw, publish.

**Another way to picture it:** The four successive states are shown, from raw figures to the finished chart.

## Bonus mission

Unlocked when every skill is secure.

### The book supplement

Bonus mission (stage 8). Skill: Interpret dependencies. ID: `courtyard-press-bonus`.

**Tara says:** Our readers want book reviews.

**Player instruction:** Order the jobs: post, add review, preview and fit cover.

- **Post:** Station 1 / Station 2 / Station 3 / Station 4
- **Add review:** Station 1 / Station 2 / Station 3 / Station 4
- **Preview:** Station 1 / Station 2 / Station 3 / Station 4
- **Fit cover:** Station 1 / Station 2 / Station 3 / Station 4

**Starting setup:** Post: Station 1; Add review: Station 2; Preview: Station 3; Fit cover: Station 4

**A correct setup:** Post: Station 4; Add review: Station 1; Preview: Station 3; Fit cover: Station 2

**When it works:** The supplement is out!

**Hints, one at a time:**

1. Post last.
2. Preview third.
3. Try cover, review, preview, post.

**Another way to picture it:** Both inputs, cover and review, join before the preview.

## Feedback for each misconception

- `press-double`: Two jobs occupy this slot. Give each job its own period.
- `press-opening`: Check your availability at the invited time before you answer.
- `press-reason`: Find your actual booking at the invited time.
- `press-closing`: Confirm or propose a change — which does this reply need?
- `press-confirm-time`: You said yes to the invitation. Confirm the day and time it asked for.
- `press-period`: Compare both diaries and choose the first later time you can both attend.
- `press-collision`: Give each station one job.
- `press-l1-job-1`: Read the note again for “sketch the courtyard”. Which day does it name, and is it morning or afternoon?
- `press-l1-job-2`: Read the note again for “choose a headline”. Which day does it name, and is it morning or afternoon?
- `press-l3-job-1`: Read the note again for “take the team photograph”. Which day does it name, and is it morning or afternoon?
- `press-l3-job-2`: Read the note again for “write its caption”. Which day does it name, and is it morning or afternoon?
- `press-l5-rule-1`: “Add its title” needs “choose the story” first. Move “choose the story” to an earlier station.
- `press-l5-rule-2`: “Check the title” needs “add its title” first. Move “add its title” to an earlier station.
- `press-l6-job-1`: Read the note again for “collect drawings”. Which day does it name, and is it morning or afternoon?
- `press-l6-job-2`: Read the note again for “select the portrait”. Which day does it name, and is it morning or afternoon?
- `press-l6-job-3`: Read the note again for “return the folder”. Which day does it name, and is it morning or afternoon?
- `press-l8-rule-3`: “Print the issue” needs “approve the page” first. Move “approve the page” to an earlier station.
- `press-r1-job-1`: Read the note again for “draft clues”. Which day does it name, and is it morning or afternoon?
- `press-r1-job-2`: Read the note again for “test clues”. Which day does it name, and is it morning or afternoon?
- `press-r1-job-3`: Read the note again for “share answers”. Which day does it name, and is it morning or afternoon?
- `press-r3-rule-1`: “Check figures” needs “collect figures” first. Move “collect figures” to an earlier station.
- `press-r3-rule-3`: “Publish” needs “draw chart” first. Move “draw chart” to an earlier station.
- `press-bonus-rule-3`: “Post” needs “preview” first. Move “preview” to an earlier station.
- `press-l1-morning`: Monday is right. Look below the morning row.
- `press-l2-filing`: Filing is on Tuesday too. Which half of Tuesday?
- `press-l3-early`: That morning comes before the photograph. Move to the next day.
- `press-l4-checking`: The writer is free then. You are checking names.
- `press-l4-late`: That works for both of you. The writer asked for the first opening.
- `press-l5-unchecked`: The proof reached the rollers with no check mark.
- `press-l6-pencil`: That matches the first note. Read the signed change.
- `press-l6-folder`: The new note names only one job.
- `press-l7-index`: The index is later that day. Which job occupies the invited morning?
- `press-l7-handover`: Before the handover excludes the handover itself.
- `press-l8-early`: The editor needs both items before signing.
- `press-r1-afternoon`: That afternoon belongs to the test day.
- `press-r2-delivery`: Delivery is in the afternoon.
- `press-r3-chart`: A chart needs checked figures.
- `press-bonus-preview`: The preview needs both items.

## Rewards and recap

- **Issue Editor:** finish the mission.
- **Proofreader:** solve a level after a test that did not work.
- **Newsroom Director:** make every skill secure.
- One newspaper clipping is collected for each level.

- Anchor each time phrase to its day, then check whether it is morning or afternoon.
- Match the reply to both diaries: keep the invitation when you are free, and otherwise give the real reason and the first shared opening.
- Check what each job needs first, and only run a job once its inputs are ready.
