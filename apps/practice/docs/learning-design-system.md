# Studytomy learning design system

The legacy Maths and Years 4–5 learning surfaces share the official
Studytomy colour tokens in `src/styles/globals.css`. The existing logo is
unchanged; colours inside educational diagrams retain their meaning.
Use `LearningSurface` for new learning components, not a second theme.
Learning games use the same tokens and controls for everything around the
picture. Colours inside a game scene belong to its setting.

| Role                           | Colour                                                                                |
| ------------------------------ | ------------------------------------------------------------------------------------- |
| Primary navigation and actions | Prussian Blue `#01304C`, Deep Navy `#002F49`                                          |
| Warm accents                   | Burnt Orange `#E85E23`, Crimson `#D52927`, Burgundy `#8F2B33`                         |
| Reading surfaces               | White `#FFFFFF`, cool grey `#F5F8FA`, secondary `#E5EDF2`                             |
| Text and controls              | Ink `#172B3A`, muted `#526778`, control border `#667C8B`                              |
| Accessible warm text and hints | Dark Orange `#B54708` and soft orange `#FFF0E8`                                       |
| Meaning                        | Green `#15803D` for success, red `#B91C1C` for errors, blue `#1D4ED8` for information |

Use white text on navy. Raw orange denotes an accent, not a background for
small white text. Dark orange is available for readable text on light surfaces.
Never use colour alone to signal selection, correctness, completion or errors.

- Use Outfit for headings, Plus Jakarta Sans for reading and controls, and IBM Plex Mono when aligned numbers help.
- Learning text starts at 18 CSS pixels and typical reading width is 60–75 characters. Essential controls are at least 48 CSS pixels wherever supported.
- Use the 4, 8, 12, 16, 24, 32, 48 and 64px spacing rhythm; controls use 12px corners and card surfaces use 16–20px.
- Use buttons for actions and real links for navigation. Keep visible focus, native semantics and browser zoom. Do not add automatic motion; any control transitions respect reduced-motion preferences.
- Use `LearningCallout` for tips and feedback. Set `announce` for changing feedback and keep its live-region container mounted before updating its contents. Do not announce static tips.
- Use `LearningState` for loading, empty, error and offline-media messages. Offer retry only when it can work. If a retry replaces the focused control, the consuming screen must move focus to a stable heading or next action. Keep the text route to the material available when media cannot load.
- Put a text description under every game scene that gives the same information as the picture. Dragging or tapping a scene is an optional shortcut, so every action also needs a button or slider. Show results only after the learner tests a setup.
- Use `LearningProgress` with a unique ID and descriptive label. The primitive shows a count and does not decide which activities complete a lesson. A zero total is shown as “No lessons yet,” not indeterminate progress.

The component gallery is a test fixture, not a production route. Run `bun run test:design` after installing Playwright Chromium with `bunx --no-install playwright install chromium`. To view it locally, run `bunx --no-install vite --config tests/fixtures/design-system/vite.config.ts --host 127.0.0.1 --port 4182` and open `http://127.0.0.1:4182/tests/fixtures/design-system/`. The fixture has no production service bindings and includes no curriculum content.
