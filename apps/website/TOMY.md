# Tomy across Studytomy

## Source and deployment boundaries

These local changes start from Studytomy Portal `da1c0a7c35b15e1f20a48d2a0c5f1fd1e07f697b` and Practice `eb7c4e58e15b67de1e7eafe0d056b0d61a392c22`. Both matched their respective main branches at inspection. The LearnHouse CE upstream baseline is `144c843b`. Tomy is a Studytomy addition. The integrations retain the existing server, APIs, grade book, authentication and course controls.

The versioned TypeScript package lives in Practice under `packages/tomy`. It exposes a framework-free core and React 19 bindings. The [pinned source](../web/components/Studytomy/Tomy/runtime) includes the same implementation and a digest. Both Next.js apps compile against this one pin. It resides inside the existing Portal Docker build context. There is no production dependency on the Practice server, a local sibling checkout, an npm token or a new service.

```mermaid
flowchart LR
  A["Practice · @studytomy/tomy 1.0.0"] --> B["TanStack Start adapter"]
  A -->|"reviewed source + digest"| C["Portal source pin"]
  C --> D["Static website adapter"]
  C --> E["Portal adapter"]
  B --> F["Local task and hint state"]
  D --> G["Existing preview and guide"]
  E --> H["Authorised lesson and account views"]
  H --> I["Existing LMS services"]
```

Arrows above represent imports and host responsibilities. The website has no access to authenticated learner state. Practice and the LMS keep their existing login and saving arrangements. Links use constant paths and suppress referrers. No answer, enrolment, session or identifier travels in a link.

## Portal and website runtime changes

The Portal and website carry behavioural fixes on top of the 1.0.0 pin, starting at `06f644424`. Reconcile these changes before importing a newer Practice distribution. The receipt covers the local source with LF line endings on all platforms. The artwork, CSS, character poses, animation timing and audio assets stay unchanged.

- Idle obstacle checks wait for scrolling to settle. A grab or open panel holds the clear spot. Drag previews commit on release, and cancellation keeps the old pin. Navigation between authorised learner pages preserves the pin within the mounted layout and clears conversation and speech. A change of learner or organisation resets the companion.
- Challenge responses depend on the current subject, attempts, clue use and review. Short reactions are written. Voice reads the educational line and remains opt-in. Inactivity changes expression without unsolicited speech. No new answer, position or activity data is stored.
- Run `node scripts/sync-tomy.mjs` to verify the receipt. After `bun run build:website`, run `bun run test:e2e guide.e2e.ts tomy.e2e.ts tomy-movement.e2e.ts --project=chromium` from `apps/website`. The touch test uses Chromium device emulation with fourfold CPU throttling.

## Interaction and permission checks

```mermaid
sequenceDiagram
  participant L as Learner
  participant T as Tomy
  participant H as Host screen
  participant S as Existing tutor service
  H->>S: Get options in current learner and release scope
  S-->>H: Mode, restrictions and allowed actions
  H->>T: Register permitted controls
  L->>T: Select a control
  alt Guided
    T->>H: Show authorised guidance panel
    L->>H: Start or choose an available turn
    H->>S: Existing server validates the request
  else Eligible legacy lesson
    T->>H: Local card or editable draft
    L->>H: Decide whether to send
  else Missing or restricted policy
    H->>H: Withhold Tomy lesson tools
  end
```

The diagram describes the LMS path. Opening Tomy cannot start a paid turn. Only the native panel can submit a tutor request. The server checks access, consent, allowance and content policy. Navigation never comes from model output. The host registers callbacks for its current render. An unknown, altered, disabled or unregistered action is rejected.

- [Website](src/components/guide/WebsiteTomy.tsx) uses GuideProvider, the real activity IDs and the existing plan and subject records. The panel yields to consent, dialogs and fullscreen. A guided launch waits for its own controls to mount. Clicking a choice opens a guide, a sample or an approved link. Compare plans reads the website’s own prices. Curriculum suggestions are catalogue search guidance, with no promise that a particular course exists.
- Practice uses its own question, game and daily-challenge state. A supported wrong equivalent-fraction response can suggest a scaling error. A separate example shows why splitting preserves the shaded length. Difficulty suggestions use actual attempts. Hints use the activity's own reveal action. A worked solution needs submission and reveal on that same question. Assessments suppress the dock. See the package README in Practice for the integration contract.
- [Portal navigation](../web/components/Studytomy/Tomy/PortalTomy.tsx) is limited to learning routes and the existing menu. The ordinary signed-out landing offers three mini lessons. Embedded, multi-organisation and white-label surfaces retain their existing branding rules.
- [Lesson policy](../web/components/Studytomy/Tomy/policy.ts) fails closed on absent or unusable options. Guided practice offers the reviewed hint route only. Reviewed-only mode excludes deepening. Lesson reading is withheld during a bound practice attempt. Legacy AI drafts appear only with the existing handoff. Study space cards, evidence highlights and Maths explorers keep their original actions. Existing local cards preserve a learner's unsent draft.
- [Managed learning](../web/components/Studytomy/Tomy/ManagedCoach.tsx) uses the current release index, availability, completion flags, first permitted sequence step and released deadlines. Revision reasons are those supplied by the service. Completion and suggested study time do not imply mastery. Upcoming work is shown inside the panel in Sri Lanka time. There are no push notifications. Only published, graded comments get a local reflection prompt. The isolated momentum experiment has a short experiment guide. Tomy never reads inside the lab frame or starts an access window.
- The existing tutor options key and invalidation now use the same learner, organisation, activity, course and release dimensions, including after recovery of an active attempt. Changing account, lesson or scope tears down the old panel. No new database writes, grades, mastery updates or analytics payloads were added. Keep real multi-role, entitlement, assessment and quota checks in an authorised staging environment before rollout.

## Character and speech

Use the avatar, arrow keys, Home, Escape and the panel controls. The idle figure looks for clear space along the viewport edges. Authored regions can opt into protection with `data-tomy-avoid`. A manual pin takes priority. An open panel is dismissible and focus outside hands the screen back. Test dense mobile layouts individually. The SVG remains available with reduced motion or a missing graphics context. The WebGL renderer handles context loss, slow frames and document visibility.

Voice starts off on the Next.js apps. Practice retains its existing mute and quiet settings. Fixed messages use the British Tomy recordings first. A device voice must be English and flagged local by the browser. Text is always available. Word following uses device boundary events or an estimate based on segment duration. Stop cancels queued work and terminates any active worker. No voice input or remote synthesis is enabled.

### Browser comparison

One local cold worker followed by one warm inference per candidate in desktop headless Chromium. All used the same English prompt “Can you split each part in two?”, British phonemisation, a 0.90 speed input, local HTTP and single-threaded WASM. Size is the complete uncompressed inference pack. Latency ends at receipt of the first sentence waveform. RSS is the approximate aggregate renderer increase observed after each run. It is not peak allocation or GPU memory.

| Candidate | Pack | Cold | Warm | Renderer RSS increase | Listening observation |
| --- | ---: | ---: | ---: | ---: | --- |
| [KittenTTS 2 Nano](https://huggingface.co/KittenML/kitten-tts-2-nano) · eleanor | 46.6 MiB | 2106 ms | 453 ms | 761–798 MiB | Fastest. The vowel in “part” was unclear. |
| [KittenTTS Micro 0.8](https://huggingface.co/KittenML/kitten-tts-micro-0.8) · expr-voice-2-f | 69.4 MiB | 2295 ms | 1278 ms | 881–897 MiB | Slow delivery, 5.8 seconds of output. |
| [Kokoro 82M](https://huggingface.co/hexgrad/Kokoro-82M) · int8 bf_emma | 118.1 MiB | 4174 ms | 3090 ms | 1041–1053 MiB | Closest to the recorded character. |

The Kitten trials used experimental vocabulary adapters, not their native Python text front ends. These samples are a compatibility and listening check only. No phone, production network, WebGPU performance or formal speech quality study is represented. Recordings remain the default. Only Kokoro is offered as an optional neural pack for unrecorded text.

### Build flags and optional assets

No credentials or additional packages are needed for default builds. The neural feature has two gates.

1. Prepare the static pack using the Practice `scripts/tomy-voice/prepare.py` instructions in `packages/tomy/README.md`. Review the [model files](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0), [ONNX Runtime Web](https://onnxruntime.ai/docs/tutorials/web/), [phonemizer](https://github.com/xenova/phonemizer.js) and included eSpeak licence and corresponding source obligations before distribution. Serve the staged files on each enabled origin. Verify that file-size limits, module workers, caching and CSP allow them. No binary assets are checked in for the neural option.
2. Set `NEXT_PUBLIC_TOMY_NEURAL=1` for an eligible Next.js build, or `VITE_TOMY_NEURAL=1` for Practice. The browser must have a secure context, Worker, Web Audio, WebAssembly and SubtleCrypto. The learner must also enable the option in Voice settings. The worker tries WebGPU with WASM support and can fall back to CPU WASM. Only model and style data are cached explicitly, with manifest hash validation. Per-sentence text goes to the local worker. No server receives lesson text for speech.

## Update, checks and rollback

1. Review Practice changes first. For a new package version update the expected version in [sync-tomy.mjs](../../scripts/sync-tomy.mjs). From the Portal root, run `node scripts/sync-tomy.mjs /path/to/practice.studytomy.com/packages/tomy`, review the generated files and run `node scripts/sync-tomy.mjs` again to compare with the receipt. Reconcile any retired filenames. Preserve upstream LearnHouse boundaries and the existing recording licences.
2. Run `bun install --frozen-lockfile`, `bun run check:shared`, `bun run docs:verify`, the deployment gate tests and the affected app builds. Use `bun run test` in each Next.js app and `bun run test:e2e` against the website export. Run the Practice checks from the package README. Exercise account changes, guided and legacy policy, denied assistance, a failed voice, and a new lesson on a representative phone before production.
3. Deploy each approved revision independently using its normal pipeline. No schema change, permission change or service rollout is required. For rollback disable the neural flag and rebuild, or restore the previous app build with its matching pin, adapter and recorded assets. Retain assets needed by active tabs. Restore only the affected deployment. Publishing the public website does not release the LMS.
