# Studytomy release notes

Find the latest deployments in [GitHub Releases](https://github.com/nirzaf/studytomyportal/releases). Match the application and commit with the [live revision checks](DEPLOYMENT.md). Practice Ground and its narration Worker publish separately.

## 1 January 2027 — Tomy challenge feedback and playback controls

- On the website and Studytomy Portal, **Quick challenge → Read to me** plays feedback for the current answer, followed by the explanation. One recording contains 38 short reactions, clues and endings. The browser picks the right segment without sending the learner’s choice. If the extra recording fails to load, the original explanation can still play.
- Practice Ground starts with automatic speech off for new visitors. **Read to me** plays one message. **Unmute Tomy** enables automatic readings on that site. Games inside a lesson can suggest its published grade band for study tips.
- Learners can tab from **Study tips** to the grade selector and playback button. Closing the tips stops the recording. Moving to a new question, changing accounts or signing out cancels obsolete Portal speech and pending downloads.
- The [recording guide](../../scripts/tomy-voice/README.md) explains how to disable the added responses and restore the prior recordings. This change requires no database migration.

## 1 January 2027 — Shared Tomy study tips

Learners can choose a grade band, read a tip silently or play a recording. Playback speed and volume stay on the current site when browser storage is available. The [shared package](../../packages/tomy/README.md) includes 204 recorded tips. See the [migration record](MONOREPO-MIGRATION.md) for the rollout by application.

## Earlier Studytomy Portal updates

> Historical evidence. See the [implementation dashboard](12-project-status/README.md) for the current review and remaining acceptance checks.

## 28 December 2026 — Security and reliability fixes from LearnHouse

Twelve selected Community Edition fixes from the LearnHouse `dev` branch, adapted to Studytomy. Details, upstream commits and rollback are in the [28 December review record](LEARNHOUSE-DEV-REVIEW-2026-12-28.md#implementation-record).

- **Removing a member:** removing someone through the admin API now also ends their groups, authorship, board seats, API tokens, connected AI apps, pending invitations and Studytomy governance roles, as removal from the dashboard already did. Their submissions, grades and certificates are kept.
- **Sign-ins made with an organisation's API token** stay in that organisation and can no longer change the member's password, two-step sign-in or email address, or delete the account. Email changes through the admin API now need the same permission as signing in as the member and end the member's other sessions.
- **Files:** organisation files are private unless they are branding or listing pictures (logos, landing images, favicons, previews, and thumbnails of courses, paths, boards, folders, communities, playgrounds and podcasts).
- **Copying a course** no longer copies learners' uploaded work into the copy, and a copied assignment now works on its own, with its tasks and answer keys but no submissions.
- **Certificates:** an unpublished draft assignment no longer stops a learner from getting a certificate or finishing a path.
- **Assignments** can show maths ($x^2$), code and links in questions, answers, prompts, explanations, descriptions and hints. Prices such as $5 stay as typed.
- **Reliability:** slow DNS servers no longer hold up other requests; compressed answers from outside sites are unpacked a little at a time within the existing size limits; PATCH request bodies are sent; a malformed byte-range request serves the whole file.
- **Behind a proxy:** with `STUDYTOMY_CLIENT_ADDRESS_KEY` set to the same value on the web server and the API, sign-in, signup and sign-out limits count each visitor separately. Without it nothing changes.
- **Images** no longer contain test tools, keys or test folders.

These source changes require no database migration and change no API contract; the SDK snapshots are unchanged. Course imports now drop Studytomy's server-owned exam-paper, rendered-media and PDF-creator markers from packages. The public Studytomy website is unchanged, and this entry does not deploy the Portal.

## 27 December 2026 — A new Maths question on the home page

- The sample Maths lesson now asks how many blocks are in a staircase, such as 1 + 2 + 3 + 4 + 5 + 6. It replaces the question about making 2/3 another way.
- A copy of the staircase lifts off, turns upside down and fits on top. The two make a rectangle, so the answer can be seen: half of 6 × 7. Each wrong answer is explained with the same picture, and the staircase can have from 3 to 8 steps.
- The flat version, shown without 3D or with reduced motion, has the same question, answers and pictures.

This source change requires no database migration or API change. The public Studytomy website is unchanged, and this entry does not deploy the Portal.

## 27 December 2026 — AI study cards in the lesson playground

- Questions a learner types in the study space now go to the organisation's configured text AI model, which builds one interactive card for the lesson: an explanation, a method revealed step by step, a short multiple-choice quiz, or one of the playground explorers. The browser draws every card with its own components; the model only fills in an allowlisted card shape, and the browser checks quiz answers and does all arithmetic itself.
- The model reads the lesson exactly as that learner may see it, as lesson Ask AI does, and must quote the lesson sentences it used. Quotes that are not in the lesson are dropped. Cards with a surviving quote show it with a link to its section; cards without one say that the answer could not be matched to the lesson.
- Suggestion chips stay instant and lesson-based. If the model is unavailable, slow or not configured, the learner gets the lesson-based card with a short note instead of an error.
- New endpoint `POST /api/v1/ai/activity/study_card`. It uses the same access checks, learner AI policy, rate limit and credit reservation as lesson Ask AI, refunds the credit on failure, and stores nothing. The SDK snapshots and clients are regenerated.
- To use OpenAI, set `LEARNHOUSE_AI_PROVIDER=openai`, `LEARNHOUSE_AI_API_KEY` and `LEARNHOUSE_AI_MODEL_STANDARD=gpt-6-luna` in the API environment. The existing GPT-6 Luna setting turns reasoning off for structured output on the official OpenAI endpoint.

This source change requires no database migration. The study cards appear only where lesson Ask AI is enabled for the organisation and the learner's account passes the existing learner AI policy. The public Studytomy website is unchanged, and this entry does not deploy the Portal.

## 27 December 2026 — A study space in every lesson playground

- The lesson playground now opens on a study space. Learners ask about the lesson in their own words, or tap a suggestion, and get an interactive card back in a conversation-style feed: the key points, a worked example revealed one step at a time, a quick quiz with a score, practice questions, key words to fill in, a hands-on explorer, or an explain-it-back exercise. Each card offers the next steps as one-tap suggestions.
- Answers come only from the lesson itself. Each explanation shows the sentences it used, with the words asked about highlighted, and a chip that scrolls the lesson to the section they came from. When the lesson does not cover a question, the study space says so instead of guessing.
- Where lesson Ask AI is available, "Ask the study assistant" opens it with the question typed in, so the reply keeps the assistant's lesson sources. Nothing is sent until the learner presses send.
- In Mathematics courses, asking to see a topic ("show me fractions") opens its explorer, and the explorer and challenge tabs stay beside the study space. Outside Mathematics only the lesson's own content is used.
- The study space works for any lesson in any course, including lessons with no text, and runs in the browser with no model. Keyboard focus moves to each new card, screen readers hear what was added, and the motion is skipped for visitors who ask for less.

This source change requires no database migration or API change. Existing courses need no content changes, the public Studytomy website is unchanged, and this entry does not deploy the Portal.

## 27 December 2026 — A playground under every lesson

- Every lesson page, video and PDF lesson now ends with a lesson playground. Assignments, SCORM packages and live sessions are left as they are.
- Lessons in a Mathematics course open a hands-on explorer matched to the lesson title, with graded challenges at three levels and hints: a pattern machine, perimeter builder, angle maker, number line, expression builder, solid viewer, factor finder, square and root finder, mass scales, index explorer, symmetry mirror, polygon angle lab and fraction workshop. The explorer starts on the part the lesson teaches, such as vertically opposite angles or dividing fractions. All 46 lessons of Grade 8 Mathematics Part I are matched, and a test keeps them matched.
- Every lesson also gets practice from its own page: its worked examples with the solution hidden until the learner is ready, its practice questions checked against the lesson's self-check answers, fill-in key words from its explanations, and an explain-it-back step. Answers that are one clear number are checked exactly, so 1/2, 2/4 and 0.5 agree and a fraction not in lowest terms gets a nudge. Worded answers are shown for the learner to compare.
- Topic explorers appear only in Mathematics courses, so titles such as "Factors affecting the rate of reaction" in Science get the lesson practice instead. Lessons in other subjects, and lessons with no text, still get the explain-it-back step.
- Everything runs in the browser with exact arithmetic. Nothing is saved, sent or generated by a model, and the playground loads separately from the lesson. These are practice tools, not validated laboratories or assessments, and the topic matching still needs a qualified educator's review.

This source change requires no database migration or API change. Existing courses need no content changes, the public Studytomy website is unchanged, and this entry does not deploy the Portal.

## 26 December 2026 — A livelier first screen on the home page

- The first screen of the public home page is now in full brand colour. The circuit lines of the Studytomy mark become three page-wide stripes in orange, red and navy that carry what the Portal is for, run into the brain and come out on the other side.
- One signal at a time travels along a stripe, lights the logo's own circuit line and leaves on the right. Pointing at, tapping or tabbing to a stripe sends its signal, and choosing it still opens the matching section. The mark also leans slightly towards the mouse.
- A pause button stops the movement. It also stops when the first screen is out of view, and visitors who ask for less motion see the finished picture straight away.

This source change requires no database migration or API change. The public Studytomy website is unchanged, and this entry does not deploy the Portal.

## 26 December 2026 — Studytomy logo on the home page

- The top of the public home page now shows the real Studytomy mark, traced from the logo artwork with its own shapes and colours, in place of the simplified brain.
- The mark's circuit lines lead to what the Portal is for: teachers lead, you learn by doing, and parents can follow along. Pointing at, tapping or tabbing to one lights its path, and choosing it opens the matching section.
- The page now ends with a small footer: the Studytomy wordmark, the year, and links to courses, About, contact and the terms. It includes the owner's own footer text when there is any, and replaces the default footer on this page only.
- The mark grows once when the page opens and then stays still. Visitors who ask for less motion see it complete straight away. Progress reports are mentioned only when the organisation's settings have them on.

This source change requires no database migration or API change. The public Studytomy website is unchanged, and this entry does not deploy the Portal.

## 26 December 2026 — Clearer sample lessons

- English: the full-screen rain and bouncing ball are replaced by one calm run of dominoes between a rain cloud and a football. The chosen word sets the direction: with "because" the rain sets off the match, with "so" the match sets off the rain, and with "although" the run stops short, so the match carries on. Visitors can tip the dominoes themselves.
- Maths: the floor dots are now larger, lighter and in straight rows, like dotty paper.
- Science: the trolley run follows the laws of motion. A spring launches the trolley, a buffer gives way in the crash, the loads rock, and the pair rolls to a stop. The floor keeps the record: a dot every tenth of a second, and momentum before and after as rectangles of mass by speed. The flat version uses the same motion.

This source change requires no database migration or API change. The public Studytomy website is unchanged, and this entry does not deploy the Portal.

## 26 December 2026 — Interactive 3D sample lessons

- "Have a go before you log in" on the public home page is now a 3D scene. Thousands of blocks form the Studytomy brain, then fly apart to build whichever lesson the visitor picks.
- Maths: visitors drag along a bar to shade it, and a right answer lands on top of 2/3 so they can see the edges line up. English: the scene acts out what the chosen joining word makes the sentence say. Science: visitors pull a trolley back and let go, and the momentum is shown as blocks that are shared out in the crash.
- Every action also works from the buttons beside the scene. Visitors without WebGL2, on a slow device, or who ask for less motion get the flat pictures with the same controls, answers and feedback.
- The scene uses no new package and loads separately from the rest of the page. Answers are still calculated in the browser, and nothing is saved or sent.

This source change requires no database migration or API change. The public Studytomy website is unchanged, and this entry does not deploy the Portal.

## 26 December 2026 — Public home page

- Signed-out visitors now see a Studytomy page for students and parents instead of an empty course list. It explains how learning on the Portal works and answers common questions from parents.
- Visitors can try three small activities without an account: an English joining word, an equivalent fraction in Maths, and a trolley collision in Science. Answers are calculated in the browser. Nothing is saved or sent.
- The study assistant, family progress reports and invitation wording appear only when the organisation's settings have them on. Public courses are listed when there are any.
- Signed-in learners and staff keep the course list. A custom landing page set up in organisation settings still takes priority, and multi-organisation and white-label installs are unchanged.

This source change requires no database migration or API change. The public Studytomy website is unchanged, and this entry does not deploy the Portal.

## 26 December 2026 — Studytomy sign-in pages

- The login page now uses the Studytomy identity: the full-colour wordmark on a cream panel, artwork drawn from the logo, and brand colours for buttons, links, fields and keyboard focus. Signup, forgot password, reset password and email verification share the same look. Phones get a compact version.
- Learners can show the characters they typed in the login password field. Login errors and icon-only buttons now have names and announcements for screen readers, and secondary text has stronger contrast.
- Organisations with their own logo, welcome message or background photo keep them. The default background replaces the previous black gradient, and the text colour setting now applies only over a photo. The branding preview in organisation settings matches.

Sign-in methods, validation, redirects and session handling are unchanged. This source change requires no database migration, the public Studytomy website is unchanged, and this entry does not deploy the Portal.

## 25 December 2026 — Study assistant redesign and answer sources

- The lesson Ask AI panel (side panel and floating window) uses the Studytomy colour tokens with a calmer layout: a clear header, learner questions as primary-colour bubbles, answers as readable plain text, a friendlier first screen with suggested questions, and a clearer question box. Keyboard focus, larger touch targets and reduced-motion preferences are respected.
- Every answer now shows which lesson it was based on, and says when a long lesson was only partly used. When an answer names a PDF page or a video or audio time that the lesson provided, the mention gets a numbered marker that opens the lesson at that place. Mentions the lesson did not provide get no marker. The model's instructions and the lesson material it may read are unchanged.
- Guided lesson help keeps its reviewed syllabus citations, shown as a source card.
- The activity chat stream sends a `sources` event before the answer. The SDK snapshots record the updated event list; no request or response model changed.

This source change requires no database migration. The public Studytomy website is unchanged, and this entry does not deploy the Portal. Answers were not exercised against a live AI provider, so how often answers name pages or times in a form that gets a marker is unmeasured.

## 24 December 2026 — API contracts and developer tooling

- The family eligibility form now submits the server's accepted decision and review values. Existing eligibility and access checks still run on the server.
- The web app uses generated FastAPI operations and models across learning, assessment, reports, content, account and administration workflows. The existing public LearnHouse SDK keeps its own release and filtering rules.
- Owner and staff directory lookups batch identities within the selected organisation. API startup defers loading installation commands until bootstrap needs them.
- The [developer commands](DEVELOPER-WORKFLOW.md) regenerate contracts offline, select affected tests and run verification. CI checks client drift, compatibility and the full regression suite.

This source change requires no database migration. The public Studytomy website is unchanged. See the [migration report](PORTAL-SDK-MIGRATION.md) for scope, measurements, limitations and recovery.

## 22 December 2026 — Course, AI, and media reliability

This entry describes a selective update for [Studytomy Portal](https://github.com/nirzaf/studytomyportal) based on [LearnHouse Community Edition 2.0.1](https://github.com/learnhouse/learnhouse/releases/tag/2.0.1). It is not a full LearnHouse upgrade. This source update does not itself deploy the Portal or change the public Studytomy website.

### For learners and educators

- **More reliable course images.** Course cards and the course header use the existing placeholder while the organisation or item details are still loading. Folder and learning-path thumbnails also wait for valid identifiers instead of requesting an incomplete URL. Existing thumbnails and private lesson posters still follow their existing routes. [Upstream #1448](https://github.com/learnhouse/learnhouse/pull/1448)
- **Less friction when two educators edit a course.** If one educator removes a chapter while another still has the course open, the second editor can refresh the course structure without a false deletion error. Permission failures and other genuine errors remain visible. The server still applies the same permissions and managed-content retention rules. [Upstream #1453](https://github.com/learnhouse/learnhouse/pull/1453)
- **More room for complete AI follow-ups.** The existing suggestion generator has a larger output budget, but still shows at most three short questions. The approved material available to AI, learner consent, educator review, and rules for revealing assessment answers and feedback are unchanged. [Upstream #1458](https://github.com/learnhouse/learnhouse/pull/1458)
- **Clearer caption handling.** A video confirmed to have no audio track is marked as having nothing to transcribe; it uses no AI credits and produces no transcript. An audio track with unclear speech, a decode failure, or an empty provider response is not treated as confirmed video-only media. [Upstream #1470](https://github.com/learnhouse/learnhouse/pull/1470)

### For operators

- The automatic video worker and scheduled backfill leave timed-out conversions alone rather than repeatedly queuing them. Other retryable failures and explicit operator retries retain their existing behaviour. [Operations: video reliability](OPERATIONS.md#hosted-video-caption-and-transcode-reliability).
- Native search indexing rechecks the source after embedding work. A regression test confirmed that deleting a source during that work does not publish stale vectors. This tests an existing local safeguard rather than importing another implementation. [Upstream #1452](https://github.com/learnhouse/learnhouse/pull/1452)
- No database migration, API schema change, new service, or upstream instance telemetry was introduced. The only dependency change is the React packages development tool Vite: 8.3.5 to the fixed 8.3.7 version for [GHSA-p4f5-76q4-ffq7](https://github.com/advisories/GHSA-p4f5-76q4-ffq7). Community licensing and the adopted upstream baseline remain unchanged. Learner reporting and blocking, multilingual course publication, multi-organisation MCP changes, and paid-plan feature grants remain outside this update.
- The GitHub dependency scan also flagged [Pillow 13.0.0](https://github.com/advisories/GHSA-rr9w-vmjp-9cg9) in the API and RAG benchmark lockfiles. Pillow has no patched release listed as of this review. Those pins are unchanged, and the dependency gate must pass before merge. Reassess both lockfiles when a compatible fix is released.

### Verification and rollout

- **Web:** 933 tests passed, production build and TypeScript passed, 10 bundle budgets passed, and lint reported zero errors. Synthetic Chromium checks passed at 390 and 1280 pixels for the thumbnail placeholder, stale deletion, and blocked deletion.
- **API:** 324 focused tests passed on Python 3.14.7, including private media, assessment answer visibility, telemetry exclusion, and stale search sources. Real local FFmpeg confirmed the no-audio classification and ordinary audio extraction. API lints and syntax compilation passed.
- **Broader API regression:** 9,202 passed, 34 failed, and 15 were skipped in the offline selection. All 34 failures reproduced on the unchanged baseline. A proxy-free rerun passed 48 model-client tests; four remaining cases need socket capability not available in the isolated run. Mail/provider integration, live object storage, authenticated production journeys, and PostgreSQL restore rehearsal were not exercised.
- **Vite follow-up:** SDK, React, and Vue builds, 156 package tests, generated-contract checks, and the React demo build passed with Vite 8.3.7. The packages advisory scan reported no findings across 631 packages. This does not clear the Pillow finding in the separate Python locks.
- **Rollout:** validate repository check results for the exact candidate before merging. Use a signed-in staging journey and configured storage before any separate production release decision. No schema rollback is needed: the independent web and API changes can be reverted without deleting retained content or changing permissions. See the [technical change record and rollback](LEARNHOUSE-2.0.1-SELECTIVE.md#verification-and-rollback).
