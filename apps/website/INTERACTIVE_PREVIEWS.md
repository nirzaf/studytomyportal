# Interactive Portal previews

The home page opens with a working miniature of Studytomy Portal. Visitors can use three previews without an account: a study assistant, a playground and virtual science labs.

Everything runs in the visitor's browser. The previews make no Portal requests, store no questions or answers, and hold their state in memory only, so a refresh starts again.

## Where things are

| Path | What it holds |
|---|---|
| `src/components/demos/` | The window, navigation, full screen, chapters below it, and the three previews |
| `src/components/demos/three/` | The four 3D scenes, loaded only when a visitor starts one |
| `src/content/demos/` | Sample lessons, answers, activities, experiments and quiz questions |
| `src/lib/demos/` | Calculations, the answer matcher, shared state and analytics rules |
| `tests/demos/`, `tests/e2e/` | Unit tests and browser tests |

Paths are relative to `apps/website`.

To change what the assistant says, edit `src/content/demos/conversations.ts`. The answers are written in advance and labelled "Sample responses". No AI service is called.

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

## Calculations

Results come from closed-form equations, not from the animation, so they do not depend on frame rate.

| Case | Result |
|---|---|
| 2 kg at 5 m/s sticks to 3 kg at rest | 2 m/s together, 10 kg m/s kept, 15 J of kinetic energy lost |
| 2 kg at 5 m/s meets 2 kg at −3 m/s, elastic | Velocities swap, 4 kg m/s and all kinetic energy kept |
| 12 V across a 10 Ω bulb, no added resistance | 1.2 A, 14.4 W |
| Air to glass (n = 1.5) at 45° | 28.1° |
| Glass to air, critical angle | 41.8°, with total internal reflection beyond it |

Momentum is reported as conserved only until a cart reaches an end stop, because the stop is an outside force. The bulb is treated as a fixed resistance, which a real filament is not.

## Analytics

Events are sent only after the visitor accepts analytics cookies. They go through the site's own `track` function and carry the event name and which preview it was, never a question, an answer or a setting.

`demo_opened`, `assistant_preview_started`, `playground_started`, `virtual_lab_started`, `experiment_completed`, `demo_completed`, `demo_fullscreen_opened`, `portal_cta_clicked`

The preview window is also masked in session replay.

## Performance

Lighthouse on a local copy of the exported site, before and after the previews were added.

| | Mobile before | Mobile after | Desktop before | Desktop after |
|---|---|---|---|---|
| All four scores | 100 | 100 | 100 | 100 |
| Largest contentful paint | 0.60–0.64 s | 0.79 s | 0.17 s | 0.49 s |
| Layout shift | 0 | 0 | 0 | 0 |
| Page weight | 297 KB | 375 KB | 297 KB | 406 KB |

Mobile is three runs and desktop is one. The first 3D scene adds 253 KB and each later one 7–22 KB. All four scenes ran at 59–60 fps on an M4 Pro, and at 60 fps with the processor slowed four times.

## Limitations

- Not tested on a real phone. Phone figures come from a desktop with a slowed processor.
- The assistant matches wording to five topics and suggests them when a question does not fit.
- The plant cell is a sample made for this page and is not drawn to scale.
- An educator has not reviewed the sample lessons and questions.

## Deployment

The site is a static export. `bun run build:website` writes it to `apps/website/out`, which any static host can serve. The previews need no environment variables. Read the release warning in the [README](README.md) first. To undo a release, serve the previous export.
