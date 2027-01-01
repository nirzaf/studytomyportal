# Tomy 1.2.0

Practice owns this private TypeScript source package. Its initial character, recording names, sound effects, poses, coach, settings and position rules come from Practice revision `eb7c4e58e15b67de1e7eafe0d056b0d61a392c22`. The independent Studytomy Portal build uses a reviewed source distribution with a SHA-256 receipt. Nothing is fetched from another app at runtime.

## Using the package

- `@studytomy/tomy` exposes the framework-free coach, preferences, poses, geometry, context, interaction types, expression selector and topic map. It is safe to import at server render time.
- `@studytomy/tomy/react` exposes React 19 hooks and figures. The host supplies an accessible button, the panel, CSS and local recording lookup. Use TS-aware bundlers. In this source checkout the aliases point directly to these files. The existing guide and library paths are compatibility exports.
- Register a finite set of callbacks for the current screen. Recreate them with the task or session and call `revoke()` if retaining a registry past a render. No storage, network access, evaluation of commands or automatic dispatch is performed by the registry. A capability is a UI restriction. Each host and its server remain responsible for authorisation.
- Use only the literal topics in `practiceLink`. Apply `referrerPolicy="no-referrer"` on cross-site links. Pass no account data. Mute, hide, quiet mode and tab position use the existing settings. The narrator's rate, follow mode and neural opt-in stay in memory.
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

Since 1.1.0 Tomy never teleports. `useTomyTravel` (React) watches where the dock lands after each render. The layout box moves at once, so clearance, hit testing and tests read the real spot, and a Web Animations journey carries him there visibly: a crouch with a small wind-up, running strides, a leap (with a forward roll on long trips), a squash on landing and a settle. `planTravel`, `travelFrame`, `travelKeyframes` and `travelPose` (framework-free) describe the same timeline, so the 3D feet and arms follow the animation's clock, including when a grab pauses it. Duration grows with distance. A new spot mid-journey starts from where he is drawn, without a new crouch. Drags, the end of a drag and viewport changes never animate. With reduced motion he fades out and back in at the new spot, with no movement. Every travel animation has the id `tg-travel`. Normal travel uses one bounded presentation clock for dock, body, shadow and feet. A delayed frame resumes the sequence rather than fast-forwarding across the screen; idle frames need no extra loop. A held pointer still pauses the journey, reduced-motion fading is unchanged, and browsers without constructible timing effects retain native playback. The host supplies the dock, a body layer (`.tg-body`, transform origin at the feet) and the avatar button, whose `::before` is the shadow.

## Antics and visits

Since 1.2.0 Tomy keeps busy between jobs. `nextBeat` (framework-free) plans a routine of short antics (looking around, stretching, a dance, tapping a foot, scratching his head, peeking, waving, a spin, a hop, a yawn), never repeating one of the last four, with the odd nap and, where the host allows, a trip to a useful part of the page every second to fourth beat. `anticPose`, `gazePose` and `napPose` layer these over the current mood, so the 3D figure's arms, eyes and feet follow; the flat figure gets simpler CSS versions. `findPerch` chooses where he stands for a trip: level with the target where possible, close enough that the point is clear, and with his speech bubble covering no control, no line of text and no more than a corner of a picture. Without a clear perch he does an antic instead.

The Practice host (`components/guide/tomy-lively.ts`) runs the routine only when no activity has registered a task, no message is open and nobody is dragging him. Trips happen on the home page, on screens at least 1024 by 620 pixels, when he isn't pinned and "Only help when I tap" is off. Pages mark places with `data-tomy-stop` (and `data-tomy-do="focus"` or `"click"` where the bubble's button should focus or press the element rather than follow its link); the lines are in `lib/guide/stops.ts`. Each bubble has one button and a "Not now". Scrolling, typing or tapping elsewhere sends him home and holds the routine for a few seconds. One "Not now" stops trips for three minutes and slows him down; a second stops trips for the rest of the visit. With reduced motion he does none of this. His eyes follow a nearby mouse pointer. A nap ends with a start when the pointer reaches him.

Automated browsers (`navigator.webdriver`) get the still Tomy, so other browser tests stay predictable. A test opts in with `sessionStorage['studytomy:tomy-lively'] = '{"speed": 8}'`, which also shortens the gaps.

## Practice adapter

GuideProvider registers the visible task and suspends assistance on assessment routes. GuideDock uses the shared pose and audio runtimes. The coach waits 25 seconds before nudging, respects dragging and typing, and can offer another hint after two misses. It never submits. On the Practice Lab the session owns the hint count and feedback. Only a supported, graded equivalent-fraction response can trigger an additive or one-sided scaling suggestion. Showing steps requires feedback state, a submission and the same question's explicit reveal. Manipulating Tomy's separate example cannot change the answer. First-try results can suggest a higher difficulty. A suggestion is neither a mastery decision nor an award.

Daily challenge advice, lesson links and game links reuse native routes. Browser progress and signed-in online saving remain under the existing Practice controls. Tomy neither signs anyone in nor opts anyone into synchronisation. No new service, account or analytics event is required.

## Speech

Prefer the existing British English recordings. Device speech requires a browser voice marked local and English. Missing playback leaves readable text. For unrecorded text the optional neural pack runs entirely on the origin in a disposable worker. Stop, page hide, media playback and activity teardown interrupt playback. Web Audio drives the mouth. Word following uses boundary events where available and approximate timings for rendered audio.

### Optional pack

Leave the flag unset for ordinary builds. If distributing, first review the selected model, voice, ONNX runtime, phonemizer and embedded eSpeak data licences, attribution, corresponding source and platform file size limits. The staging helper copies available runtime licence files only. Supply the remaining notices with the release. No weights, worker dependencies or model binaries are bundled by default.

Use a separate tools directory with `bun add --exact onnxruntime-web@1.31.1 phonemizer@1.2.1` and a Python environment containing NumPy and `kokoro-onnx==0.7.0`. Use the reviewed [Kokoro ONNX v1 files](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0) stored outside Git.

```sh
python scripts/tomy-voice/prepare.py /tools/node_modules /models/kokoro-v1.0.int8.onnx /models/voices-v1.0.bin /staging/tomy
```

Stage the resulting tomy-* files at the same-origin site root, with JavaScript and WebAssembly MIME types. This is an optional separate static asset step for each release. Never point the client at a remote synthesis service. Confirm the origin serves the full model, supports module workers and permits local WASM under the existing content security policy. Keep the feature off on incompatible deployments. Use a new version of the paths when changing assets. The worker verifies the model and selected voice against the staged manifest before use. Cache Storage holds only static bytes. Generation begins only after enabling the build flag, selecting the local voice and requesting unrecorded speech.

Use `VITE_TOMY_NEURAL=1` at Practice build time or `NEXT_PUBLIC_TOMY_NEURAL=1` for either Next.js build. Turn the flag off and rebuild to roll back the feature. Keep previous static assets for open tabs. Clear the origin's tomy-voice-v1 cache on a test device for a cold load. Never clear unrelated learner storage.

## Maintaining the source pin

Bump the package version for a new distribution, review the version in the Portal sync script, then run these from the Portal root.

```sh
node scripts/sync-tomy.mjs /path/to/practice.studytomy.com/packages/tomy
node scripts/sync-tomy.mjs
```

Review the files and receipt together. Remove retired files explicitly after checking consumers. The sync is a build-time copy, with no sibling checkout needed in CI. Roll back by restoring the matching source pin and adapter revision in each independent build.

Run `bun run check`, `bun run build` and `PLAYWRIGHT_SERVER=preview bunx --no-install playwright test tests/e2e/guide.pw.ts tests/e2e/tomy-audio.pw.ts tests/e2e/tomy-move.pw.ts tests/e2e/tomy-lively.pw.ts` from Practice. Use a separate browser test output path when retaining any local test-results files.
