# Interactive Portal previews

The home page opens with a working miniature of Studytomy Portal. Visitors can use three previews without an account: a study assistant, a playground and virtual science labs.

Below it is a tour of seven demos, one for each main kind of thing the Portal does.

| Section | What a visitor does | Portal feature it stands for |
|---|---|---|
| `#assistant` | Asks a short lesson why things float, and sees which line answers | The study space in a lesson |
| `#activities` | Moves a comma and changes what a sentence means | Playground activities |
| `#balance` | Takes weights off a pair of scales until x is alone | Playground activities |
| `#labs` | Drops five objects in water and salts it until an egg floats | Virtual Labs |
| `#practice` | Picks an answer and sees what it means in a diagram | Playgrounds → Practice studio → Visual practice |
| `#assignments` | Hands in a worksheet, then marks their own drawing against a model answer | Assignments and model answers |
| `#paths` | Finishes courses to turn signals green for a train, and chooses a branch | Learning paths and certificates |

`#progress` then lists what the visitor did. It counts completed demos. It does not award marks or assess mastery. Each section ends with a note on what the real feature does.

Everything runs in the visitor's browser. The previews and demos make no Portal requests, store no questions or answers, and hold their state in memory only, so a refresh starts again.

These are public website examples. They do not establish availability in any Portal course, plan or deployment.

## Shared visual practice

The [question bank](../web/components/Playground/visual-practice/questions.ts), [session logic](../web/components/Playground/visual-practice/useVisualPractice.ts) and [drawings](../web/components/Playground/visual-practice/AnswerDrawing.tsx) are shared at build time. This Studytomy addition extends the Playgrounds screen on the LearnHouse Community Edition baseline `144c843b`. The code lives in the Portal build context so its standalone image still builds without the website. It imports no Portal services. The website owns its tour and progress summary. The [Portal view](../web/components/Playground/VisualPractice.tsx) stays behind the existing sign-in, plan and feature checks.

To add a question, append it to the subject list with a prompt, a zero-based correct option index and a distinct explanation and drawing for every option. For a different set, pass a `QuestionBank` to `VisualPractice` and change the React key when replacing the set. Keep these client-visible answers for ungraded practice only. Check the content with `bun run test:website` and the interactions with `bun test --isolate ./tests/visual-practice.test.mjs` from `apps/web`.

## Tomy

See [Tomy across Studytomy](TOMY.md) for the package boundary, diagrams, permissions, speech benchmarks and rollout.

[Tomy](../web/components/Studytomy/Tomy/Tomy.tsx) is a Studytomy addition to the LearnHouse Community Edition baseline `144c843b`. The artwork, WebGL and SVG figures, poses, tap reactions and drag controls are adapted from the owner's Practice guide at `eb7c4e58e15b67de1e7eafe0d056b0d61a392c22`. The two apps compile the client components separately. Both builds use the pinned shared package. Each host keeps its own session and data.

- On the [homepage](src/components/guide/WebsiteTomy.tsx), Tomy offers a clue for the current activity, starts or stops the actual guide, opens the sample assistant or fractions and suggests an unfinished activity. Find my curriculum, Compare plans and Start free practice use local catalogue choices and approved destinations. About, Contact and Terms link back to the previews and plans.
- On the standard signed-out Portal landing, Tomy selects the real English, Maths and Science activities. On signed-in learning pages, Tomy links to progress and enabled internal menu items. The route list excludes assessments and staff tools. Embedded, white-label and multi-organisation views keep their existing interfaces.
- In eligible lesson playgrounds, Tomy uses the existing Study space prompts. AI drafts require a separate learner submission. Guided lessons hand off to their existing authorised actions. Maths explorers link to their controls and challenges. The challenge shows its own hint on request. Tomy never checks in a response, assigns a mark or sends lesson text to a voice service.
- **Quick challenge** uses the shared visual practice bank. It revisits first-attempt misses once. This practice has no effect on grades or saved progress. Position, answers and audio choices stay in component memory. Hiding Tomy for the tab stores one preference in session storage. Use arrow keys or drag to move Tomy, Home to restore the position and Escape to dismiss the panel. The SVG remains usable with reduced motion, data saving or loss of a WebGL context.

**Voice** starts off. Read to me plays a single line and Auto voice reads new prompts while the panel is open. The local audio is grouped by purpose to keep answer choices out of request URLs. If a clip fails, Tomy can use an English device voice marked local. Lesson-specific hints stay as text. Only fixed public prompts belong in [the recordings](../web/components/Studytomy/Tomy/recordings.ts).

After changing the question bank or [Tomy's lines](../web/components/Studytomy/Tomy/lines.ts), run `uv run scripts/record-tomy.py /path/to/model-directory` from the repository root with Bun, FFmpeg and the local Kokoro files `kokoro-v1.0.int8.onnx` and `voices-v1.0.bin`. The offline script generates 24 kHz British English narration with `bf_emma` at 0.90 speed, updates the offset table and writes matching MP3 files to each app's public directory. Keep the audio and table together in each build.

Run `bun test --isolate tests/tomy*.test.mjs` in `apps/web` for the component, route, voice and round tests. Run `bun run build` and `bun run test:e2e tests/e2e/tomy.e2e.ts` in `apps/website` for the export. Changes to the shared character are build inputs for both apps. Portal navigation remains a Portal-only input. Each site retains its own release controls.

## The visual guide

Every preview and demo has a guide without written instructions. A hand shows the gesture on the real control, and the guide moves on when the visitor makes it. `#progress` has none, because its list already links to each demo.

- **Hint.** When a demo comes into view, the hand points at its first control, and at the next one each time the visitor uses it. The page never moves or darkens for a hint.
- **Following.** After **Show me**, or once the remote does a step, the page dims for a moment around each new control and scrolls to it if needed.
- **Remote.** A small bar shows the gesture and the steps left. It can do the current step with the real control, or close every guide until the page is reloaded.
- **Stepping aside.** The hand leaves when the visitor does something else. It catches up if they go ahead, and goes back if they reset.
- **Screen readers and keyboards.** Each step has a sentence that is only read out. The remote takes the focus when **Show me** is used from the keyboard.
- **Reduced motion.** The hand, the ring and the target stay still.

A guide records nothing itself. Doing a step does count, the same as doing it without the guide.

To change a guide, edit [its steps](src/content/guide/steps.ts). Each step names a control by its `data-guide` attribute, so keep that attribute when you change the control. Guides end at the challenge and leave its answer to the visitor.

## Content reference check, 28 December 2026

Reviewed the website at Studytomy revision `63d803d8a`. The changes are confined to the static examples and their tests and documentation. The LearnHouse adoption baseline remains `144c843b`. There is no change to Portal courses, curriculum releases, assessment records or access.

The references below establish topic coverage. Cambridge has not endorsed these examples. No stage placement, educator approval, examination equivalence or alignment of a whole course is implied.

| Examples | Cambridge International reference | Scope and assumptions |
|---|---|---|
| Plant cell, photosynthesis, wilting and respiration | [IGCSE Biology 0610, 2026–28](https://www.cambridgeinternational.org/Images/697203-2026-2028-syllabus.pdf), 2.1, 3.2, 6.1, 8.3 and 12.2 | A green leaf cell is one example. The quiz uses the eight-structure list in 2.1.1. The nucleus holds most of the DNA. ER and Golgi are extensions from [AS & A Level Biology 9700, 2025–27](https://www.cambridgeinternational.org/Images/664560-2025-2027-syllabus.pdf), 1.2. |
| Atoms and bonds | [IGCSE Chemistry 0620, 2026–28](https://www.cambridgeinternational.org/Images/697205-2026-2028-syllabus.pdf), 2.4, 2.5 and 3.1 | The outer-shell picture follows one electron. Reaction equations use diatomic chlorine, hydrogen and oxygen. Sodium chloride forms an ionic lattice. |
| Fractions, voyage, practice, balance and rectangle | [IGCSE Mathematics 0580, 2025–27](https://www.cambridgeinternational.org/Images/662466-2025-2027-syllabus.pdf), C1.4, C1.6, C2.5 and C5.2 | Foundational exercises in equivalence, operations, linear equations, area and perimeter. Multipliers in equivalent fractions must be non-zero. |
| Graphs | Same Mathematics syllabus, C2.10–11, C3.3, C3.5 and E2.11 | Distinguish touching from crossing. Quadratic turning points are Extended content. The gradient at zero is an additional interpretation of b. |
| Verb forms, tenses and punctuation | [IGCSE First Language English 0500, 2024–26](https://www.cambridgeinternational.org/Images/635230-2024-2026-syllabus.pdf), writing objective W5 | W5 covers accuracy broadly. The particular items use Cambridge English Grammar Today on [be](https://dictionary.cambridge.org/grammar/british-grammar/verb-be), [since](https://dictionary.cambridge.org/grammar/british-grammar/since), the [present perfect continuous](https://dictionary.cambridge.org/grammar/british-grammar/present-perfect-continuous-i-have-been-doing) and [commas](https://dictionary.cambridge.org/grammar/british-grammar/commas). No unverified Primary or Lower Secondary objective codes are assigned. |
| Puck, lift, floating lesson, tank and worksheet | [IGCSE Physics 0625, 2026–28](https://www.cambridgeinternational.org/Images/697209-2026-2028-syllabus.pdf), 1.4 and 1.5.1 | Constant velocity means zero resultant force. The submerged fraction uses [Archimedes’ principle](https://openstax.org/books/university-physics-volume-1/pages/14-4-archimedes-principle-and-buoyancy). The worksheet specifies 1 g/cm³. The tank uses a separate 20 °C interpolation and fixed example densities. |
| Collisions and signed momentum areas | Same Physics syllabus, 1.6 and 1.7.1 Supplement, plus [AS & A Level Physics 9702, 2025–27](https://www.cambridgeinternational.org/Images/664565-2025-2027-syllabus.pdf), 3.3 | One-dimensional momentum and kinetic energy calculations are Supplement topics. Elastic and inelastic comparisons go further. Restitution is an exploratory model parameter. |
| Circuit and light | Same IGCSE Physics syllabus, 4.2.4–5, 4.3.2 and 3.2.2 | Ideal series circuit and constant-resistance lamp. Refraction angles are measured from the normal. The two-index form of Snell’s law and unpolarised Fresnel percentages extend the syllabus treatment. |
| Path, progress and self-assessment | Website interactions | No course credit, real certificate or mastery decision is issued. |

Recheck these editions and obtain educator review before any school-facing alignment claim. The product’s Sri Lankan curriculum review process remains independent.

## Where things are

| Path | What it holds |
|---|---|
| `src/components/demos/` | The window, navigation, full screen and the three previews |
| `src/components/demos/three/` | The four 3D scenes, loaded only when a visitor starts one |
| `src/content/demos/` | Sample lessons, answers, activities, experiments and quiz questions |
| `src/lib/demos/` | Calculations, the answer matcher, shared state and analytics rules |
| `src/components/tour/` | The tour. `Tour.tsx` holds the sections and `parts.tsx` loads each demo |
| `src/components/guide/`, `src/lib/guide/` | The visual guide and its rules |
| `src/content/guide/steps.ts` | What each guide points at |
| `src/content/tour/` | The tour's lesson, sentences, equations, materials, questions and worksheet |
| `src/lib/tour/` | Floating, balancing, comma reading, marking and the order of courses |
| `tests/demos/`, `tests/tour/`, `tests/guide/`, `tests/e2e/` | Unit tests and browser tests |

Paths are relative to `apps/website`.

To change what the assistant in the window says, edit `src/content/demos/conversations.ts`. For the lesson in the tour, edit `src/content/tour/floating.ts`. The answers are written in advance and described that way on the page. No AI service is called.

## Running and testing

```bash
bun install --frozen-lockfile
bun run dev:website
bun run test:website
bun run build:website
bun run --cwd apps/website test:e2e
```

Run these from the repository root. `test:e2e` tests the exported site, so build first. It needs Playwright's own browsers and is not part of the CI workflow. To run the browsers side by side, give each its own port, for example `E2E_PORT=4331 bunx playwright test --project=webkit` in `apps/website`.

## Library choices

| Library | Used for | Why |
|---|---|---|
| `three` with `@react-three/fiber` | The 3D scenes | Small enough to load on demand, and it fits React's lifecycle |
| Browser MathML | Equations | Nothing to download |
| Hand-written SVG | Graphs and the 2D diagrams | Accessible, and they work without 3D |
| `driver.js/headless` | Keeping track of the guide's steps | Draws nothing itself, so the hand and remote are ours. It works in full screen and leaves the arrow keys to the sliders |

Driver.js is under the MIT licence. Its notice is served at `/third-party-licenses.txt`; update it with the version in `package.json`. React Joyride has the same licence but is built around text pop-ups. Shepherd.js and Intro.js are free only under the AGPL or for non-commercial use.

`@react-three/drei` was tried and removed. The scenes only needed orbit controls and rounded boxes, which `three` already includes.

### Three.js compared with Filament

The same lab bench was built in both. The pictures were nearly identical, although the Filament prototype did not draw the glass beaker.

| | Three.js | Filament |
|---|---|---|
| Download for the scene | 287 KB | 2,101 KB |
| First frame, desktop | 127 ms | 254 ms |
| First frame, simulated phone | 2,117 ms | 11,710 ms |
| Frame rate | about 60 fps | about 60 fps |
| Memory | 6 MB | 5 MB, plus 58 MB for WebAssembly |

Measured on an M4 Pro. The simulated phone had a 4× slower processor and a 1.6 Mbps connection; its graphics were not slowed.

## How the 3D behaves

- No 3D code is downloaded until a visitor starts a 3D view.
- Scenes draw only when something changes, and stop when off screen or in a hidden tab.
- Each scene is disposed of when the visitor leaves it.
- If WebGL 2 is missing, a file fails to load or the graphics context is lost, the 2D diagram takes over with the same settings.
- Reduced motion and data saving start with the diagram.

## How the tour loads and moves

- Each demo is a separate download that starts when the visitor gets within 900 pixels of it. The space for it is reserved, so nothing jumps.
- The tank and the train write to the page directly and draw only while something is moving and in view.
- With reduced motion, everything goes straight to where it would have come to rest.
- Everything that can be dragged also works with a click or the keyboard. The drawing can be answered in words instead.

## Calculations

The window's results come from closed-form equations, not from the animation, so they do not depend on frame rate.

| Case | Result |
|---|---|
| 2 kg at 5 m/s sticks to 3 kg at rest | 2 m/s together, 10 kg m/s kept, 15 J of kinetic energy lost |
| 2 kg at 5 m/s meets 2 kg at −3 m/s, elastic | Velocities swap, 4 kg m/s and all kinetic energy kept |
| 12 V across a 10 Ω bulb, no added resistance | 1.2 A, 14.4 W |
| Air to glass (n = 1.5) at 45° | 28.1° |
| Glass to air, critical angle | 41.8°, with total internal reflection beyond it |

The tank moves its objects step by step from weight, upthrust and drag. Tests check that they come to rest where density says they should.

| Case | Result |
|---|---|
| Ice (0.92 g/cm³) in fresh water | 92% under water |
| Teak (0.65 g/cm³) in fresh water | 65% under water |
| Egg (1.08 g/cm³) in fresh water | Sinks |
| Egg as salt is added | Floats from 12% salt by mass |
| Granite (2.7 g/cm³) at the most salt, 20% | Sinks |

Reference data for the example densities include [salt water at 20 °C](https://www.engineeringtoolbox.com/density-aqueous-solution-inorganic-chlorides-salt-concentration-d_1955.html), [cork, teak and granite](https://engineeringtoolbox.com/density-solids-d_1265.html), [ice](https://gchem.cm.utexas.edu/data/densities.php/1000) and [eggs](https://ask.ifas.ufl.edu/publication/VM044). The slider models 0–20% salt by mass. The first whole-percent setting at which this egg floats is 12%. Actual samples vary.

Momentum is reported as conserved only until a cart reaches an end stop, because the stop is an outside force. The bulb is treated as a fixed resistance, which a real filament is not.

## Analytics

Events are sent only after the visitor opts in to analytics. They go through the site's own `track` function and carry the event name and which preview it was, never a question, an answer or a setting.

`demo_opened`, `assistant_preview_started`, `playground_started`, `virtual_lab_started`, `experiment_completed`, `demo_completed`, `demo_fullscreen_opened`, `portal_cta_clicked`

The tour sends `demo_started` and `demo_completed` with the demo's name, such as `tour-tank`, and nothing else.

The preview window and every demo in the tour are also masked in session replay.

## Performance

Lighthouse on a local copy of the exported site, before and after the previews were added.

| | Mobile before | Mobile after | Desktop before | Desktop after |
|---|---|---|---|---|
| All four scores | 100 | 100 | 100 | 100 |
| Largest contentful paint | 0.60–0.64 s | 0.79 s | 0.17 s | 0.49 s |
| Layout shift | 0 | 0 | 0 | 0 |
| Page weight | 297 KB | 375 KB | 297 KB | 406 KB |

Mobile is three runs and desktop is one. The first 3D scene adds 253 KB and each later one 7–22 KB. All four scenes ran at 59–60 fps on an M4 Pro, and at 60 fps with the processor slowed four times.

The tour adds 42 KB of scripts in total, downloaded in parts as the visitor scrolls. With it in place, all four scores stayed at 100, largest contentful paint was 0.76–0.79 s on mobile and 0.40 s on desktop, and layout shift stayed at 0. The tank and the train ran at 60 fps with the processor slowed four times.

The visual guide is one more download of 12 KB, compressed. It is fetched when the first hint is due. The page works without it.

## Limitations

- Not tested on a real phone. Phone figures come from a desktop with a slowed processor.
- The assistant in the window matches wording to five topics and suggests them when a question does not fit. The lesson in the tour matches wording to its own lines, and says so when a question is about something else.
- No one checks the drawing in the worksheet. Visitors mark it themselves.
- Splashes and waves in the tank are simplified. Where things come to rest is not.
- The plant cell is a sample made for this page and is not drawn to scale.
- An educator has not reviewed the sample lessons and questions.

## Deployment

The site is a static export. `bun run build:website` writes it to `apps/website/out`, which any static host can serve. The previews need no environment variables. Read the release warning in the [README](README.md) first. To undo a release, serve the previous export.
