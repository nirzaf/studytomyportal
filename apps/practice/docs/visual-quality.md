# Visual quality of the games

The goal set on 31 December 2026: every game has a premium 3D scene with rich lighting, smooth animation, expressive moments from Tomy and artwork of its own, while the science stays accurate and phones stay fast. This page records where the games started, the bar each game is checked against, the phone budget and the order of work.

## Where the games started

Audit of `main` at 4adbabb (31 December 2026), with phone screenshots at 390 CSS pixels of every game's flat picture and 3D view:

- **110 games.** 73 offer a 3D view; 37 offer none.
- **No 3D view, plainest flat art (37):** the Year 5 and Year 1 Edexcel science games from the first release (Plank Bridge, Droplet Journey, Beam Keeper, Greenhouse Rescue, Sliding Lab, Key Keepers, Bone Workshop, Sunny Patch, Meadow Web, Weather Workshop, Circuit Town, Sound Studio, Bloom Valley, Life Nursery, Salvage Lab, Undo Machine, Sky Sea Rescue, Orbit Station) and the Year 2 maths and science games (Tens Harbour, Market Change, Array Orchard, Picnic Sharing, Quilt Quarters, Workshop Measures, Turning Tile Yard, Birdwatch Chart, Rainbow Lunchbox, Healthy Habits, Growing-Up Hollow, Pulse Courier, Digit Lift Depot, Twin Sample Studio, Texture Trail, Raincoat Workshop, Hedgerow Homes, Sprout Station, Season Wheel). Most are a few labelled shapes on a plain backdrop.
- **Thin 3D views:** Skykeepers (3 to 13 solids), Tomorrow Has Two Doors (23), Verb Foundry (29), Moonlit Puppet Post (28 to 34, plain day light), City in a Drop (38), Meridian Relay (37), Mosaic Ferry (22 to 61, no sky), Brass Menagerie (5 colours) and Hundreds Observatory.
- **Renderer:** a change of setting jumped straight to the new picture, nothing moved while the learner looked, only studio, stage and night scenes had reflections, and a model on a plain sky floated with no shadow under it.

## The bar for every game

A game meets the target when all of these hold. Each batch is checked against this list before its pull request is opened.

1. **A 3D view of its own.** The game offers the 3D view, built for its story: its own setting, props and palette, not another game's scene with new labels. Every quantity the learner sets is visible in the model, at a size that reads on a phone.
2. **Rich lighting.** A lighting preset chosen for the story, a sky with a horizon colour, and at least one lamp or glowing solid where the setting has a light source. Shadows ground every object.
3. **Smooth animation.** The scene builds up when it opens, things glide or pop to their new state when a setting changes, and props that would move in life (flags, flames, leaves, wheels) idle gently for a few seconds. No animation shows a path or direction that the science says is wrong.
4. **Expressive Tomy moments.** Tomy reacts to the game's own events: the first test, a near miss, a solve and a comeback after mistakes.
5. **Its own flat artwork.** The flat picture, which every learner sees first, has a full backdrop and props drawn for this game.
6. **Accurate.** Sizes, counts, directions and colours match the game's script and rules. Where a model is not to scale, the game says so.
7. **Fast on phones.** Within the budget below.

## Phone budget

Measured in Chromium with software WebGL (SwiftShader), the CPU slowed 4 times, a 390 × 844 screen at 2 device pixels per CSS pixel. Software rendering is far slower than a phone's GPU, so these numbers compare one build with another; they are not frame rates a learner sees.

- Turning the model (30 drag steps) takes no more than 25% longer than on `main` before the batch.
- The 3D view is ready no more than 1 second later than on `main` before the batch.
- A still scene draws nothing: every animation ends, and the view goes back to drawing only on change.
- Idle motion plays for at most 10 seconds after a change (5 on the lighter tier), never with reduced motion and never while the page is hidden.
- A scene stays under about 260 solids.
- Words a learner needs read at least 10 px high on a 390 px phone at the start view, as large as the flat picture's labels. As a rule of thumb, letters need to be at least 0.035 times the camera distance.

The lighter tier (`lib/three-d/quality.ts`) is chosen for phones and machines with few cores or little memory, and when the browser asks to save data. It draws at most 1.5 device pixels per CSS pixel, uses 1024-pixel shadow maps and keeps idle motion to 5 seconds. Both tiers show the same scene in the same colours.

### Batch 1 measurements (shared renderer)

| Game                | Drag on `main` | Drag after | Ready on `main` | Ready after |
| ------------------- | -------------: | ---------: | --------------: | ----------: |
| Enthalpy Hotel      |         14.6 s |     13.4 s |           2.8 s |       3.5 s |
| Kites of Wind Point |          7.1 s |      4.9 s |           2.4 s |       3.1 s |
| Mixture Mission     |          7.7 s |      9.3 s |           2.9 s |       3.5 s |
| Skykeepers          |          2.3 s |      1.6 s |           3.0 s |       3.6 s |

The 21% slower drag in Mixture Mission comes from the new shadow-catching floor under a model that has no floor of its own. Repeated runs vary by about 15%.

For a game that had no 3D view before, the budget is the slowest existing view on `main` (Enthalpy Hotel, 13.4 s to turn and 3.5 s to be ready).

### Batch 2 measurements (new 3D views)

| Game              |   Drag | Ready | Most solids |
| ----------------- | -----: | ----: | ----------: |
| Plank Bridge      |  6.1 s | 2.9 s |          82 |
| Droplet Journey   | 12.7 s | 4.1 s |         194 |
| Beam Keeper       |  7.7 s | 3.3 s |         199 |
| Greenhouse Rescue |  7.5 s | 3.1 s |         170 |
| Sliding Lab       |  8.6 s | 2.8 s |         111 |

Over three repeated runs Droplet Journey was ready in 3.2 to 3.8 s (median 3.7 s) against 3.3 to 4.5 s (median 3.4 s) for Enthalpy Hotel, so the gap is inside the run-to-run spread.

### Batch 3 measurements (new 3D views, and one-sided drawing for every view)

Closed solids (spheres, cylinders, cones, rings, pills and boxes) are now drawn from the outside only, as boxes already were. That halves the faces drawn and the shader variants a phone compiles, and screenshots of 68 existing 3D views were unchanged (at most 0.02% of pixels differed). Flat panels, paper-thin boxes and see-through solids still draw both faces. Measured on the same build:

| Game             |   Drag | Ready | Most solids |
| ---------------- | -----: | ----: | ----------: |
| Enthalpy Hotel   | 10.7 s | 3.4 s |         208 |
| Mixture Mission  |  7.5 s | 3.7 s |         157 |
| Key Keepers      | 12.4 s | 4.0 s |         199 |
| Bone Workshop    |  9.3 s | 3.6 s |         184 |
| Sunny Patch      |  9.8 s | 3.4 s |         167 |
| Meadow Web       |  8.5 s | 3.5 s |         188 |
| Weather Workshop | 10.7 s | 3.2 s |         125 |

Enthalpy Hotel turned in 12.7 to 13.4 s before one-sided drawing and Mixture Mission in 9.3 s. Key Keepers is ready about 0.6 s after Enthalpy Hotel: most of the opening time is spent compiling shaders, and its museum mixes printed signs, glass and faceted shapes, which need more variants.

### Batch 4 measurements

Measured on one build, with Enthalpy Hotel as the reference:

| Game           |   Drag | Ready | Most solids |
| -------------- | -----: | ----: | ----------: |
| Enthalpy Hotel | 10.4 s | 2.8 s |         208 |
| Sound Studio   |  7.0 s | 2.6 s |         164 |
| Bloom Valley   |  6.8 s | 2.5 s |         138 |
| Life Nursery   |  6.6 s | 2.8 s |         198 |
| Salvage Lab    |  7.0 s | 2.9 s |         140 |
| Undo Machine   |  7.9 s | 3.2 s |         158 |

### Batch 5 measurements

| Game              |  Drag | Ready | Most solids |
| ----------------- | ----: | ----: | ----------: |
| Enthalpy Hotel    | 9.9 s | 3.1 s |         208 |
| Sky Sea Rescue    | 4.6 s | 2.4 s |          83 |
| Orbit Station     | 7.7 s | 3.4 s |         122 |
| Circuit Town      | 6.9 s | 3.0 s |         165 |
| Growing-Up Hollow | 8.4 s | 2.9 s |         203 |
| Microbe Commons   | 7.7 s | 3.3 s |         123 |

### Batch 6 measurements

| Game           |  Drag | Ready | Most solids |
| -------------- | ----: | ----: | ----------: |
| Enthalpy Hotel | 9.9 s | 2.7 s |         208 |
| Tens Harbour   | 5.9 s | 3.0 s |         119 |
| Market Change  | 6.2 s | 2.6 s |         189 |
| Array Orchard  | 5.7 s | 2.8 s |         203 |
| Picnic Sharing | 5.2 s | 2.5 s |         247 |
| Quilt Quarters | 5.4 s | 3.0 s |         162 |

Picnic Sharing reaches 247 solids only at the controls' far end (10 plates of 15 berries, every berry drawn so it can be counted); the levels' own answers use at most 162.

## Order of work

1. **Shared renderer (batch 1).** Every one of the 73 3D views gets the opening build-up, gliding and popping changes, idle motion where a model asks for it, a short shower of sparks on a solve, a cool rim light, soft reflections in every preset, haze toward the horizon, a shadow-catching floor and the lighter tier.
2. **3D views and new flat art for the games without one** (37 at the audit, plus Microbe Commons, added on 31 December), about five games a batch, each with its own setting. Batch 2: Plank Bridge, Droplet Journey, Beam Keeper, Greenhouse Rescue and Sliding Lab. Batch 3: Key Keepers, Bone Workshop, Sunny Patch, Meadow Web and Weather Workshop. Batch 4: Sound Studio, Bloom Valley, Life Nursery, Salvage Lab and Undo Machine. Batch 5: Sky Sea Rescue, Orbit Station, Circuit Town, Growing-Up Hollow and Microbe Commons. Batch 6: Tens Harbour, Market Change, Array Orchard, Picnic Sharing and Quilt Quarters.
3. **Thin 3D views** from the list above.
4. **Tomy's in-game moments,** alongside each batch.

## How to check a batch

- `bun run check`, and the browser specs for the games touched.
- Screenshots of the flat picture and the 3D view of each game at 390 and 1280 CSS pixels, before and after.
- A screen recording, or frames stepped by hand, of the build-up and of a change of setting, to see that every movement ends on the game's numbers.
- The science of each model read against the game's script and specification in `docs/games/`.
- The phone budget measurements above, against `main` before the batch.
