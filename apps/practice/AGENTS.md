<!-- intent-skills:start -->
## Skill Loading

Use the repository’s installed Intent. If it is unavailable, report the missing dependency instead of downloading a replacement.
Before editing files for a substantial task:
- Run `bunx --no-install --package @tanstack/intent intent list` from the workspace root to see available local skills.
- If a listed skill matches the task, run `bunx --no-install --package @tanstack/intent intent load <package>#<skill>` before changing files.
- Use the loaded `SKILL.md` guidance while making the change.
- Monorepos: when working across packages, run the skill check from the workspace root and prefer the local skill for the package being changed.
- Multiple matches: prefer the most specific local skill for the package or concern you are changing; load additional skills only when the task spans multiple packages or concerns.
<!-- intent-skills:end -->

## Before pushing to main

Every push to `main` runs the Practice CI/CD workflow, and only a green run deploys to practice.studytomy.com. Most red runs so far came from code that changed what the browser tests expect without updating them.

- Run `bun run check` (curriculum, unit tests, types, lint and formatting).
- When a change touches a page, a game or the navigation, run the browser specs that cover it, for example `bunx playwright test tests/e2e/games.pw.ts`, and update tests in the same commit as the code they cover. `bun run test:e2e:built` runs the whole suite against the built site, as CI does.
- Push with `git pull --rebase` first. A newer push makes CI cancel the older run, so a run shown as cancelled is not a failure.

## 3D game views

The game 3D views use Three.js through React Three Fiber, on WebGL2. The code is in `components/learning/games/stage-3d.tsx`, and each game describes its scene as plain solids in `lib/three-d/model.ts`.

Keep these rules:

- **The flat picture comes first.** Every game must play fully without 3D. The 3D view is an extra that the learner turns on, and it loads only then, as its own chunk.
- **Fall back, never block.** Offer 3D only when `canShow3D()` finds WebGL2. If the 3D view fails, show the flat picture again. Do not require WebGPU; WebGL2 is what children's school tablets and older phones have.
- **Draw only on change.** Keep `frameloop="demand"`, so a still scene uses no battery.
- **Visual quality comes first.** There is no fixed build or 3D chunk size limit. Use detailed models, textures, lighting and animation where they improve the scene. Load optional assets on demand and check the result on phones and desktops for clarity, responsiveness and rendering performance.
- **Colour.** Keep `NeutralToneMapping` and give colours as sRGB hex values in the model, so the 3D view matches the flat picture.
- **Lighting and shapes.** A model can choose a lighting preset (`day`, `studio`, `stage` or `night`), add up to four lamps and a sky gradient, and use rings, pills, tapered and faceted solids (`lib/three-d/geometry.ts`). Every preset has a warm key sun with soft shadows, a cool rim light from behind and soft reflections from Three.js's built-in room, so nothing downloads. Each solid is one draw call: keep a scene under about 260 solids.
- **Grounding and haze.** An invisible floor under the lowest solid catches the sun's shadow and a soft contact shade, so a model never floats (`ground: false` turns it off; scenes with stars have none). Models with a horizon get haze toward it for far parts (`haze`).
- **Movement.** The scene builds up when it opens. When a setting changes, solids glide to their new place, size and colour in half a second; moves longer than 0.6 m and turns over 90 degrees pop into place instead, because a straight slide or the short way round could show a path the real thing never takes. Give a solid a stable `id` so it is matched between pictures, and `glide: false` where any glide would mislead (an orbit, for example). `motion` (`bob`, `spin`, `sway`, `pulse`, `flicker`) adds idle movement for a few seconds after each change, for things that move in life. All movement runs on the view's own clock (`lib/three-d/motion.ts`), ends exactly on the model's numbers, and is off with reduced motion.
- **Phones.** `lib/three-d/quality.ts` picks a lighter tier for phones and small machines: fewer pixels, smaller shadow maps, shorter idle motion. Check every batch against the phone budget in `docs/visual-quality.md`.

Why Three.js and not Filament (measured on 29 December 2026, software rendering, CPU slowed 4 times, 390 px phone screen):

- Download: 248 KB gzipped, against 2.02 MB for Filament's WebAssembly engine.
- Time until the 3D view is ready: about 0.9 s, against 1.7 to 2.1 s.
- Night and sky colours matched the flat pictures; Filament washed them out.
- Dragging the largest scene redrew more slowly in software rendering (about 1.7 to 2.2 s for 30 steps, against 1.1 s). Smaller scenes were the same. Real phone GPUs hide this difference.

### Vitrine skills

`.agents/skills/` holds five agent skills from Vitrine (see `.agents/skills/VITRINE-UPSTREAM.md`). Load one by reading its `SKILL.md` before the matching work:

| Skill                    | Use it when                                                                                                                              |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `vitrine-director`       | Planning the look of a new 3D scene, or reviewing one against the game's story, before writing code.                                     |
| `vitrine-threejs-webgpu` | Changing lights, materials, shadows or cameras in `stage-3d.tsx`. Use its WebGL2 guidance; this site does not ship WebGPU-only features. |
| `vitrine-visual-qa`      | Checking a 3D view in a real browser: screenshots at phone and desktop sizes, motion, colour and missing frames.                         |
| `vitrine-blender`        | Use when a modelled asset would improve the silhouette, detail or character of a scene.                              |
| `vitrine-soundscape`     | Adding or changing game sounds in `components/learning/games/sound.ts`.                                                                  |

These skills are guidance written for photographic 3D sites. Where they conflict with the rules above, the rules above win, because the games are for children on ordinary devices.
