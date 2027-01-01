# Tomy · shared learning companion

This private TypeScript workspace is the single shared Tomy source for Website, LMS and Practice. The latest Practice runtime was imported with complete history at `65b20b32e52732688c3027d31166df0cd77f2edf`; the existing Portal runtime protections are retained. Each host builds from the same workspace package, with its own scope adapter and origin-local settings. Nothing is fetched from another app at runtime.

## Using the package

- `@studytomy/tomy` exposes the framework-free coach, preferences, poses, geometry, context, interaction types, expression selector and topic map. It is safe to import at server render time.
- `@studytomy/tomy/react` exposes React 19 hooks and figures. The host supplies an accessible button, the panel, CSS and local recording lookup. Use TS-aware bundlers. In this source checkout the aliases point directly to these files. The existing guide and library paths are compatibility exports.
- Register a finite set of callbacks for the current screen. Recreate them with the task or session and call `revoke()` if retaining a registry past a render. No storage, network access, evaluation of commands or automatic dispatch is performed by the registry. A capability is a UI restriction. Each host and its server remain responsible for authorisation.
- Use only the literal topics in `practiceLink`. Apply `referrerPolicy="no-referrer"` on cross-site links. Pass no account data. Mute, hide, quiet mode and tab position use the existing settings. Playback rate and volume persist on the current origin when storage is available. Word following and the optional neural voice stay in memory.
- Mark additional critical interactive regions with `data-tomy-avoid`. The unpinned resting figure tries to find clear space at the viewport edges. A learner can drag, use the arrow keys or reset with Home. Panels can be dismissed with Escape. A manually pinned position, dense layout or expanded dialog can overlap page content. Check each new host at small widths.

```ts
const help = register(
  {
    platform: 'practice',
    page: 'question',
    role: 'visitor',
    assessment: false,
  },
  [{ capability: 'hint', label: 'Next clue', run: revealNextPermittedClue }],
);
const clue = help.actions[0];
// Only from the learner's button handler
if (clue) help.select(clue);
```

## Travel

Since 1.1.0 Tomy never teleports. `useTomyTravel` (React) watches where the dock lands after each render. The layout box moves at once, so clearance, hit testing and tests read the real spot, and a Web Animations journey carries him there visibly: a crouch with a small wind-up, running strides, a leap (with a forward roll on long trips), a squash on landing and a settle. `planTravel`, `travelFrame`, `travelKeyframes` and `travelPose` (framework-free) describe the same timeline, so the 3D feet and arms follow the animation's clock, including when a grab pauses it. Duration grows with distance. A new spot mid-journey starts from where he is drawn, without a new crouch. Drags, the end of a drag and viewport changes never animate. With reduced motion he fades out and back in at the new spot, with no movement. Every travel animation has the id `tg-travel`. Normal travel uses one bounded presentation clock for dock, body, shadow and feet. A delayed frame resumes the sequence rather than fast-forwarding across the screen; idle frames need no extra loop. A held pointer pauses the journey through the accepted native click belonging to its released grab, so touch compatibility-click delivery cannot advance the tap target after pointerup or let a second pointing device activate the held avatar. A drag or cancellation releases it immediately; a missing click is cancelled by the bounded cleanup. Reduced-motion fading is unchanged, and browsers without constructible timing effects retain native playback. The host supplies the dock, a body layer (`.tg-body`, transform origin at the feet) and the avatar button, whose `::before` is the shadow.

## Antics and visits

Since 1.2.0 Tomy keeps busy between jobs. `nextBeat` (framework-free) plans a routine of short antics (looking around, stretching, a dance, tapping a foot, scratching his head, peeking, waving, a spin, a hop, a yawn), never repeating one of the last four, with the odd nap and, where the host allows, a trip to a useful part of the page every second to fourth beat. `anticPose`, `gazePose` and `napPose` layer these over the current mood, so the 3D figure's arms, eyes and feet follow; the flat figure gets simpler CSS versions. `findPerch` chooses where he stands for a trip: level with the target where possible, close enough that the point is clear, and with his speech bubble covering no control, no line of text and no more than a corner of a picture. Without a clear perch he does an antic instead.

The Practice host (`components/guide/tomy-lively.ts`) runs the routine only when no activity has registered a task, no message is open and nobody is dragging him. Trips happen on the home page, on screens at least 1024 by 620 pixels, when he isn't pinned and "Only help when I tap" is off. Pages mark places with `data-tomy-stop` (and `data-tomy-do="focus"` or `"click"` where the bubble's button should focus or press the element rather than follow its link); the lines are in `lib/guide/stops.ts`. Each bubble has one button and a "Not now". Scrolling, typing or tapping elsewhere sends him home and holds the routine for a few seconds. One "Not now" stops trips for three minutes and slows him down; a second stops trips for the rest of the visit. With reduced motion he does none of this. His eyes follow a nearby mouse pointer. A nap ends with a start when the pointer reaches him.

Automated browsers (`navigator.webdriver`) get the still Tomy, so other browser tests stay predictable. A test opts in with `sessionStorage['studytomy:tomy-lively'] = '{"speed": 8}'`, which also shortens the gaps.

## Practice adapter

GuideProvider registers the visible task and suspends assistance on assessment routes. GuideDock uses the shared pose and audio runtimes. The coach waits 25 seconds before nudging, respects dragging and typing, and can offer another hint after two misses. It never submits. On the Practice Lab the session owns the hint count and feedback. Only a supported, graded equivalent-fraction response can trigger an additive or one-sided scaling suggestion. Showing steps requires feedback state, a submission and the same question's explicit reveal. Manipulating Tomy's separate example cannot change the answer. First-try results can suggest a higher difficulty. A suggestion is neither a mastery decision nor an award.

Daily challenge advice, lesson links and game links reuse native routes. Browser progress and signed-in online saving remain under the existing Practice controls. Tomy neither signs anyone in nor opts anyone into synchronisation. No new service, account or analytics event is required.

## Speech

Open **Voice settings → Study tips** and choose a grade band or **Teachers and parents**. **Show a tip** displays text. **Read this tip** starts audio. The picker avoids the eight most recent clip paths in that mounted panel. No age or identity is inferred from the choice.

The [voice profile](voice-profile.json) pins British English Kokoro `bf_emma` at 0.9×. The [catalogue](study-tips.tsv) has 34 lines for each of six audiences and 14 delivery labels per audience. The [manifest](assets/tips/manifest.json) ties displayed text and spoken text to immutable filenames and checksums. Use the [offline recording procedure](../../scripts/tomy-voice/README.md) for changes to these assets. Keep the model files out of the repository.

The public quick challenge pairs its [displayed reactions](panel/dialogue.ts) with the recorded explanation for the selected answer. One [grouped recording](assets/replies/manifest.json) contains 38 reactions, endings and follow-up clues. No request identifies the selected answer. Replaying a response reads both parts. A new question cancels the old response. Rapid guesses still show feedback, while automatic spoken responses are spaced at least eight seconds apart.

Automatic speech starts off on all three sites. The [narrator](narration.tsx) keeps up to three decoded recordings in memory for repeated playback. It follows the audio analyser and can sample decoded audio at the current playback position when the analyser reports silence. A manual reading lifts the mute tape only for the duration of the speech. Stop, pause and page transitions return control to the learner. Hosts with microphone capture must signal its start and end as described in the recording procedure.

Prefer the existing British English recordings. Device speech requires a browser voice marked local and English. Missing playback leaves readable text. For unrecorded text the optional neural pack runs entirely on the origin in a disposable worker. Stop, page hide, media playback and activity teardown interrupt playback. Web Audio drives the mouth. Word following uses boundary events where available and approximate timings for rendered audio.

### Optional pack

Leave the flag unset for ordinary builds. If distributing, first review the selected model, voice, ONNX runtime, phonemizer and embedded eSpeak data licences, attribution, corresponding source and platform file size limits. The staging helper copies available runtime licence files only. Supply the remaining notices with the release. No weights, worker dependencies or model binaries are bundled by default.

Use a separate tools directory with `bun add --exact onnxruntime-web@1.31.1 phonemizer@1.2.1` and a Python environment containing NumPy and `kokoro-onnx==0.7.0`. Use the reviewed [Kokoro ONNX v1 files](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0) stored outside Git.

```sh
python apps/practice/scripts/tomy-voice/prepare.py /tools/node_modules /models/kokoro-v1.0.int8.onnx /models/voices-v1.0.bin /staging/tomy
```

Stage the resulting tomy-* files at the same-origin site root, with JavaScript and WebAssembly MIME types. This is an optional separate static asset step for each release. Never point the client at a remote synthesis service. Confirm the origin serves the full model, supports module workers and permits local WASM under the existing content security policy. Keep the feature off on incompatible deployments. Use a new version of the paths when changing assets. The worker verifies the model and selected voice against the staged manifest before use. Cache Storage holds only static bytes. Generation begins only after enabling the build flag, selecting the local voice and requesting unrecorded speech.

Use `VITE_TOMY_NEURAL=1` at Practice build time or `NEXT_PUBLIC_TOMY_NEURAL=1` for either Next.js build. Turn the flag off and rebuild to roll back the feature. Keep previous static assets for open tabs. Clear the origin's tomy-voice-v1 cache on a test device for a cold load. Never clear unrelated learner storage.

## Workspace distribution and verification

All three hosts use the same `@studytomy/tomy` workspace package and its
public exports; the package has no host business logic. There is no copying or
version synchronisation script. The Portal Docker build stages this same
source and the shared UI into its isolated standalone build root.

See [character guidelines](CHARACTER-GUIDELINES.md), [personality](PERSONALITY.md),
[animation](ANIMATION.md) and [host integration](INTEGRATION.md).

Run `bun run test:tomy`, `bun run check:shared`, and the independent application
checks before release. Do not declare global consistency until real browser
runs establish the same character's behaviour in each host.


## Shared grouped recording assets

`assets/recordings/` holds the three existing, byte-identical approved Portal and
Website grouped narration recordings. The independent Next hosts stage the exact
checked bytes through `@studytomy/tomy/stage-recordings` into their own static public
directories, preserving the original `/tomy-check-v1.mp3`, `/tomy-clues-v1.mp3` and
`/tomy-welcome-v1.mp3` URLs. The generated copies are not tracked. Practice-specific
learning and game dialogue remains in its existing content audio catalogue. The 204 study tips use a separate catalogue, leaving grouped offsets unchanged.
`check-tomy-boundaries.mjs` verifies one source and release bytes; `assets.test.mjs`
rehearses offline staging separately for both hosts.
