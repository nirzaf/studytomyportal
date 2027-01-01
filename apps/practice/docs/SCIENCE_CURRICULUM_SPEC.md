# Primary Science Curriculum Specification (Grades 1, 4 and 5)

**Boards:** Pearson Edexcel iPrimary Science (2018) & Cambridge Primary Science (0097)  
**Target Age Group:** Ages 5–7 for Year 1 (Grade 1), and ages 8–10 for Year 4 / Stage 4 (Grade 4) and Year 5 / Stage 5 (Grade 5)  
**Language & Measurement Standard:** British English (`en-GB`), **International Metric (SI) units only** (`°C`, `mm`, `cm`, `m`, `g`, `kg`, `ml`, `L`, `s`, `min`, `N`).

---

## 1. Platform Architecture & Content Conventions

### 1.1 Curriculum Boards

- `edexcel-iprimary` — **Pearson Edexcel iPrimary Science (2018)** (`Year 4`, `Year 5`) and **Pearson International Primary Science Year 1 (2023)** (`Year 1`)
- `cambridge-primary` — **Cambridge Primary Science (0097)** (`Stage 4`, `Stage 5`)

### 1.2 Science Strands (`ScienceStrand`)

- `biology` — Biology
- `chemistry` — Chemistry
- `physics` — Physics
- `earth-and-space` — Earth and Space
- `scientific-enquiry` — Scientific Enquiry / Thinking and Working Scientifically
- `science-in-context` — Science in Context

### 1.3 Content Layout

- Edexcel lessons are under `content/iprimary/` (`year-4.json`, `year-5.json`, `year-4-maths.json`, `year-5-maths.json`, `year-4-science.json`, `year-5-science.json`).
- Cambridge lessons are under `content/boards/cambridge-primary/`. Any other board gets its own folder under `content/boards/`.
- There are 37 Science lessons: 16 for Edexcel and 21 for Cambridge. The [coverage matrix](science-curriculum-coverage.md) lists them all.
- Every lesson includes:
  - `board`, `frameworkVersion`, `gradeLevel` (`4 | 5`), `strand`, `canonicalTopicId`, `objectiveCodes`, `manipulativeIds`
  - One main activity, with no video file:
    - Edexcel lessons have a `game` block. The learner sets up apparatus, tests it and gets feedback on specific misconceptions. See [learning games](games/README.md).
    - Cambridge lessons have a `storyboard` video block, with inline SVG scenes, synchronised captions, narration and `"Predict what happens next"` checkpoints.
  - Readable blocks (`text`, `callout`, `worked_example`, `vocabulary`)
  - Practice bank with 5 or 6 varied items across recall, concept application, misconception busting, and scientific enquiry.

---

## 2. Canonical Topic Map (Cross-Board Mastery Linking)

Completing a lesson in either board records mastery against its `canonicalTopicId` (shared concept mastery) and its board-specific `objectiveCodes`. Switching boards keeps shared concept mastery while highlighting any board-specific objective codes still pending.

| `canonicalTopicId`                         | Grade | Strand            | Edexcel iPrimary Lesson(s)                                          | Cambridge Primary 0097 Lesson(s)         | Core Manipulative(s)                           |
| ------------------------------------------ | ----- | ----------------- | ------------------------------------------------------------------- | ---------------------------------------- | ---------------------------------------------- |
| `variation-classification-keys`            | 4     | `biology`         | `y4-edexcel-variation-keys`                                         | `s4-cambridge-vertebrates-keys`          | `DichotomousKeyExplorer`                       |
| `skeleton-muscles-movement`                | 4     | `biology`         | `y4-edexcel-skeleton-muscles`                                       | `s4-cambridge-skeleton-muscles`          | `AnatomyDiagramLabeler`                        |
| `growing-plants-water-transport`           | 4     | `biology`         | `y4-edexcel-growing-plants`                                         | — _(bridge/life processes)_              | `AnatomyDiagramLabeler`, `MeasurementScale`    |
| `health-disease-energy-in-organisms`       | 4     | `biology`         | —                                                                   | `s4-cambridge-health-diseases-energy`    | `FoodWebBuilder`                               |
| `habitats-food-chains-webs`                | 4     | `biology`         | `y4-edexcel-food-chains-habitats`                                   | `s4-cambridge-ecosystems-food-webs`      | `FoodWebBuilder`                               |
| `states-of-matter-water-changes`           | 4     | `chemistry`       | `y4-water-states` _(existing)_, `y4-edexcel-solids-liquids-gases`   | `s4-cambridge-particle-model-states`     | `ParticleModelLab`                             |
| `physical-vs-chemical-changes`             | 4     | `chemistry`       | — _(see Y5 reversible/irreversible)_                                | `s4-cambridge-melting-chemical-changes`  | `ParticleModelLab`                             |
| `energy-transfer-dissipation`              | 4     | `physics`         | —                                                                   | `s4-cambridge-energy-transfer`           | `CircuitBuilder`, `SoundWaveBench`             |
| `light-rays-reflection-vision`             | 4     | `physics`         | — _(Y6 in Edexcel; S4 in Cambridge)_                                | `s4-cambridge-light-reflection`          | `RayAndShadowLab`                              |
| `simple-circuits-conductors`               | 4     | `physics`         | `y4-edexcel-electricity-circuits`                                   | `s4-cambridge-circuits-conductors`       | `CircuitBuilder`                               |
| `sound-vibrations-pitch-volume`            | 4/5   | `physics`         | `y4-edexcel-sound-vibrations`                                       | `s5-cambridge-sound-pitch-volume`        | `SoundWaveBench`                               |
| `planet-earth-volcanoes-earthquakes`       | 4     | `earth-and-space` | —                                                                   | `s4-cambridge-earth-layers-volcanoes`    | `EarthOrbitAndLayers`                          |
| `earth-spin-shadows-planetary-system`      | 4     | `earth-and-space` | — _(Y5 in Edexcel)_                                                 | `s4-cambridge-earth-in-space`            | `EarthOrbitAndLayers`, `RayAndShadowLab`       |
| `plant-adaptations-habitats`               | 5     | `biology`         | `y5-plant-adaptations`                                              | `s5-cambridge-adaptations-predator-prey` | `AnatomyDiagramLabeler`                        |
| `flower-structure-life-cycle`              | 5     | `biology`         | `y5-edexcel-flower-reproduction`                                    | `s5-cambridge-flowers-life-cycle`        | `AnatomyDiagramLabeler`                        |
| `human-digestion-balanced-diet`            | 5     | `biology`         | `y5-edexcel-animal-human-lifecycles`                                | `s5-cambridge-digestion-balanced-diet`   | `AnatomyDiagramLabeler`                        |
| `particle-model-gases-boiling-freezing`    | 5     | `chemistry`       | —                                                                   | `s5-cambridge-gases-water-points`        | `ParticleModelLab`, `MeasurementScale`         |
| `dissolving-solutions-separating-mixtures` | 5     | `chemistry`       | `y5-edexcel-mixing-separating`                                      | `s5-cambridge-dissolving-separating`     | `MixtureSeparatorLab`, `ParticleModelLab`      |
| `reversible-irreversible-changes`          | 5     | `chemistry`       | `y5-edexcel-reversible-irreversible`                                | — _(introduced in S4 `4Cc`)_             | `ParticleModelLab`, `MixtureSeparatorLab`      |
| `forces-friction-resistance-upthrust`      | 5     | `physics`         | `y5-friction` _(existing)_, `y5-edexcel-forces-resistance-upthrust` | `s5-cambridge-forces-diagrams`           | `ForceArrowCanvas`, `DataTable`, `ChartCanvas` |
| `magnets-and-magnetic-materials`           | 5     | `physics`         | —                                                                   | `s5-cambridge-magnets-poles`             | `ForceArrowCanvas`                             |
| `earth-atmosphere-water-cycle`             | 5     | `earth-and-space` | — _(water cycle intro Y4)_                                          | `s5-cambridge-atmosphere-water-cycle`    | `AnatomyDiagramLabeler`, `ParticleModelLab`    |
| `earth-orbit-seasons-moon-phases`          | 5     | `earth-and-space` | `y5-edexcel-earth-and-space`                                        | `s5-cambridge-orbit-seasons-satellites`  | `EarthOrbitAndLayers`                          |

---

## 3. Pearson Edexcel iPrimary Science (2018) Objective Matrix

### 3.1 Year 4 (Grade 4)

| Unit                             | Objective Code                     | Description                                                                                                                                             | Lesson ID                                            |
| -------------------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| Variation & Classification       | `B4.1A`, `B4.1B`, `B4.1C`, `B4.1D` | Observable grouping; vertebrates (5 classes) vs. invertebrates; flowering vs. non-flowering plants; dichotomous classification keys.                    | `y4-edexcel-variation-keys`                          |
| Skeleton & Muscles               | `B4.2A`, `B4.2B`, `B4.2C`, `B4.2D` | Support, protection (skull, rib cage, spine), blood cell marrow basics; joints; antagonistic muscle pairs (contract/relax); diet & exercise.            | `y4-edexcel-skeleton-muscles`                        |
| Growing Plants                   | `B4.3A`, `B4.3B`, `B4.3C`, `B4.3D` | Plant organs (roots, stem, leaves, flowers); water pathway soil -> roots -> stem -> leaves; water, light, warmth; soil minerals & fertilisers.          | `y4-edexcel-growing-plants`                          |
| Feeding Relationships & Habitats | `B4.4A`, `B4.4B`, `B4.4C`          | Producers, consumers, herbivores, carnivores, omnivores, predators, prey; 3–4 step food chains & webs; population effects.                              | `y4-edexcel-food-chains-habitats`                    |
| Solids, Liquids & Gases          | `C4.1A`, `C4.1B`, `C4.1C`          | Solid/liquid/gas properties; melting, freezing, evaporation, condensation; water cycle & puddle drying.                                                 | `y4-water-states`, `y4-edexcel-solids-liquids-gases` |
| Electricity: Simple Circuits     | `P4.1A`, `P4.1B`, `P4.1C`, `P4.1D` | Appliance energy conversions & safety; complete series circuits (cells, wires, lamps, switches, buzzers); diagnosing breaks; conductors vs. insulators. | `y4-edexcel-electricity-circuits`                    |
| Sound                            | `P4.2A`, `P4.2B`, `P4.2C`          | Vibrating sources; travel through solids, liquids, gases; pitch vs. volume (length, tension, force).                                                    | `y4-edexcel-sound-vibrations`                        |
| Scientific Enquiry (Embedded Y4) | `SE4.1`, `SE4.2`, `SE4.3`, `SE4.4` | Testable questions, predictions with reasons, fair test (1 variable changed), SI metric measurement (`°C`, `cm`, `ml`, `s`), tables & bar charts.       | Embedded across all Y4 units                         |

### 3.2 Year 5 (Grade 5)

| Unit                              | Objective Code                     | Description                                                                                                                                        | Lesson ID                                                            |
| --------------------------------- | ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Plant Adaptations                 | `B5.1A`, `B5.1B`                   | Desert, aquatic, rainforest, cold/windy plant structural adaptations; cross-environment comparisons.                                               | `y5-plant-adaptations`                                               |
| Flowering Plant Life Cycles       | `B5.2A`, `B5.2B`, `B5.2C`          | Flower anatomy (petals, sepals, stamen, carpel); insect/wind pollination & fertilisation; seed dispersal & germination.                            | `y5-edexcel-flower-reproduction`                                     |
| Animal Life Cycles & Human Growth | `B5.3A`, `B5.3B`                   | Life cycles of mammals, birds, amphibians (metamorphosis), insects (complete/incomplete); human development & healthy nutrition.                   | `y5-edexcel-animal-human-lifecycles`                                 |
| Mixing & Separating Materials     | `C5.1A`, `C5.1B`, `C5.1C`, `C5.1D` | Solubility, solute/solvent/solution, dissolving rate; sieving, magnetism, decanting, filtration, evaporation; reversible vs. irreversible changes. | `y5-edexcel-mixing-separating`, `y5-edexcel-reversible-irreversible` |
| Forces                            | `P5.1A`, `P5.1B`, `P5.1C`, `P5.1D` | Gravity, mass (kg/g) vs. weight (N), newton-meter; friction; air & water resistance; upthrust; balanced/unbalanced force arrow diagrams.           | `y5-friction`, `y5-edexcel-forces-resistance-upthrust`               |
| Earth and Space                   | `P5.2A`, `P5.2B`, `P5.2C`, `P5.2D` | Spherical Sun/Earth/Moon; 24 h rotation (day/night, shadows); ~365.25 d Solar System orbit; ~28 d Moon orbit & phases.                             | `y5-edexcel-earth-and-space`                                         |
| Mixture Mission (game lesson)     | `C5.1B`, `SE5.1`, `SE5.2`          | Separating mixtures with magnets, sieves and filters; fair tests; graphs. Game: Mixture Mission.                                                   | `y5-mixture-mission`                                                 |
| Skykeepers (game lesson)          | `P5.2A`, `P5.2B`, `P5.2C`          | Solar System roles, orbits, day and night, shadow length through the day. Game: Skykeepers.                                                        | `y5-skykeepers`                                                      |
| Seeing and Reflecting             | `Y5T6.1`, `Y5T6.2`, `Y5T6.3`       | Light sources, light travelling in straight lines, shadows, mirrors and periscopes. Game: Lightkeepers. Codes are local, pending official mapping. | `y5-lightkeepers`                                                    |
| Scientific Enquiry (Embedded Y5)  | `SE5.1`, `SE5.2`, `SE5.3`, `SE5.4` | Independent, dependent & control variables; repeat readings; bar charts vs. line graphs; anomalous results; evaluating evidence.                   | Embedded across all Y5 units                                         |

---

### 3.3 Year 1 (Grade 1)

Pearson International Primary Science Year 1 (2023), Topics 4–7. The `Y1T` codes are local identifiers (topic.objective) until official codes are mapped. Grade 1 lessons are left out of the shared daily challenge, which is pitched at Grades 4 and 5.

| Unit                           | Objective Code               | Description                                                                                 | Lesson ID                |
| ------------------------------ | ---------------------------- | ------------------------------------------------------------------------------------------- | ------------------------ |
| Plants                         | `Y1T4.1`, `Y1T4.2`, `Y1T4.3` | Parts of a plant, leaves and keys, what plants need to grow. Game: The Garden of Discovery. | `y1-garden-of-discovery` |
| Sorting and grouping materials | `Y1T5.1`, `Y1T5.2`, `Y1T5.3` | Naming, describing and sorting materials. Game: The Travelling Workshop.                    | `y1-travelling-workshop` |
| Light and dark                 | `Y1T6.1`, `Y1T6.2`, `Y1T6.3` | Light sources, reflection, bright and dim, day and night. Game: The Lighthouse Letter.      | `y1-lighthouse-letter`   |
| Pushes and pulls               | `Y1T7.1`, `Y1T7.2`, `Y1T7.3` | Ways of moving, pushes and pulls as forces, turning. Game: Pip’s Moving Toy Parade.         | `y1-toy-parade`          |

---

## 4. Cambridge Primary Science (0097) Objective Matrix

### 4.1 Stage 4 (Grade 4)

| Strand        | Sub-strand & Codes                                                          | Coverage Summary                                                                                                                                                            | Lesson ID                                                                     |
| ------------- | --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Biology       | `4Bs.01`, `4Bs.02`, `4Bs.03`, `4Bs.04`, `4Bs.05`                            | Human bones (skull, jaw, rib cage, spine, hip, arm/leg); support/protection/movement; muscle pairs; vertebrates/invertebrates/exoskeletons; keys.                           | `s4-cambridge-skeleton-muscles`, `s4-cambridge-vertebrates-keys`              |
| Biology       | `4Bp.01`, `4Bp.02`, `4Bp.03`, `4Bp.04`                                      | Safe use of medicines; infectious diseases & vaccination; plants get energy from light vs. animals from food; movement & health.                                            | `s4-cambridge-health-diseases-energy`                                         |
| Biology       | `4Be.01`, `4Be.02`, `4Be.03`                                                | Habitat suitability; food chains & webs; Sun -> producers -> consumers energy flow.                                                                                         | `s4-cambridge-ecosystems-food-webs`                                           |
| Chemistry     | `4Cm.01`, `4Cm.02`, `4Cp.01`, `4Cp.02`, `4Cc.01`, `4Cc.02`, `4Cc.03`        | Particle model for solids & liquids (particles in constant motion); granular solids behaving like liquids; melting/freezing particle view; physical vs. chemical reactions. | `s4-cambridge-particle-model-states`, `s4-cambridge-melting-chemical-changes` |
| Physics       | `4Pf.01`, `4Pf.02`, `4Pf.03`, `4Pf.04`                                      | Energy in matter/sound/light/heat; conservation (transferred, not made/destroyed); energy for action; dissipation to surroundings.                                          | `s4-cambridge-energy-transfer`                                                |
| Physics       | `4Ps.01`, `4Ps.02`, `4Ps.03`                                                | Straight-line light rays; reflection off surfaces; seeing non-luminous objects via reflected light entering the eye.                                                        | `s4-cambridge-light-reflection`                                               |
| Physics       | `4Pe.01`, `4Pe.02`, `4Pe.03`, `4Pe.04`                                      | Complete vs. broken circuits; switches; adding/removing lamps or cells; electrical conductors & insulators.                                                                 | `s4-cambridge-circuits-conductors`                                            |
| Earth & Space | `4ESp.01`, `4ESp.02`, `4ESp.03`, `4ESs.01`, `4ESs.02`, `4ESs.03`, `4ESs.04` | Core/mantle/crust; volcanoes at crust breaks; earthquakes from sudden crust movement; Earth spin, shadows, orbit; planetary systems (stars, planets, asteroids, comets).    | `s4-cambridge-earth-layers-volcanoes`, `s4-cambridge-earth-in-space`          |
| TWS & SIC     | `4TWSm.01`, `4TWSp.01–05`, `4TWSc.01–06`, `4TWSa.01–04`, `4SIC.01–05`       | Models, 5 enquiry types, SI measurements, tables/bar charts/dot plots, how scientific understanding evolves & local contexts.                                               | Embedded across Stage 4 lessons                                               |

### 4.2 Stage 5 (Grade 5)

| Strand        | Sub-strand & Codes                                                             | Coverage Summary                                                                                                                                                                                                            | Lesson ID                                                                                                           |
| ------------- | ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Biology       | `5Bs.01`, `5Bs.02`, `5Bs.03`, `5Bp.01`, `5Bp.02`, `5Bp.03`, `5Be.01`, `5Be.02` | Flowering vs. non-flowering; flower parts; human digestive system; plant life cycle; balanced diet & nutrients; hot/cold/wet/dry adaptations; predator/prey adaptations.                                                    | `s5-cambridge-flowers-life-cycle`, `s5-cambridge-digestion-balanced-diet`, `s5-cambridge-adaptations-predator-prey` |
| Chemistry     | `5Cm.01`, `5Cm.02`, `5Cp.01`, `5Cp.02`, `5Cc.01`, `5Cc.02`, `5Cc.03`           | Particle model for solids, liquids, solutions, gases (gases have mass & occupy space); water boiling (100 °C) & melting/freezing (0 °C); evaporation/condensation; reversible dissolving particle view; mixture separation. | `s5-cambridge-gases-water-points`, `s5-cambridge-dissolving-separating`                                             |
| Physics       | `5Pf.01`, `5Pf.02`                                                             | Gravity, applied, normal, upthrust, friction, air & water resistance; multiple forces at rest; labelled force diagrams (balanced vs. unbalanced).                                                                           | `s5-cambridge-forces-diagrams`                                                                                      |
| Physics       | `5Ps.01`, `5Ps.02`, `5Ps.03`, `5Ps.04`                                         | Vibrating sound sources; pitch & volume changes; travel through solids/liquids/gases; sound insulation/muffling.                                                                                                            | `s5-cambridge-sound-pitch-volume`                                                                                   |
| Physics       | `5Pe.01`, `5Pe.02`, `5Pe.03`                                                   | Magnet vs. magnetic material (iron, steel, nickel, cobalt); forces at a distance; pole attraction & repulsion.                                                                                                              | `s5-cambridge-magnets-poles`                                                                                        |
| Earth & Space | `5ESp.01`, `5ESp.02`, `5ESp.03`, `5ESc.01`, `5ESs.01`, `5ESs.02`, `5ESs.03`    | Atmosphere gas mixture; impure natural water & conservation; Sun-driven water cycle; slightly elliptical anticlockwise orbit (~365.25 d); axial tilt & opposite-hemisphere seasons; natural & artificial satellites.        | `s5-cambridge-atmosphere-water-cycle`, `s5-cambridge-orbit-seasons-satellites`                                      |
| TWS & SIC     | `5TWSm.01–02`, `5TWSp.01–05`, `5TWSc.01–06`, `5TWSa.01–05`, `5SIC.01–05`       | Strengths & limitations of models; variables, repeats, scatter/line graphs, anomalous results; environmental sustainability.                                                                                                | Embedded across Stage 5 lessons                                                                                     |

---

## 5. SI Metric Rules, Games & Storyboard Contract

1. **SI Metric Enforcement:** `lib/iprimary/science-validator.ts` rejects any Science content containing non-metric units (`fahrenheit`, `inch`, `inches`, `pound`, `pounds`, `ounce`, `ounces`, `mile`, `miles`, `°F`). Note: `£`/currency or `"pound"` in monetary maths is isolated to Maths only.
2. **Game Blocks** (Edexcel lessons):
   - `kind === "game"`, with a `title`, a `summary` and a `gameId` from `lib/games/ids.ts`. Each game belongs to one lesson.
   - The rules in `lib/games/` decide every result, with no chance involved. `GamePlayer` loads a game only when it is played.
   - Playing a game does not complete a lesson. Completion still depends on the required practice checks.
3. **Declarative Storyboard Video Blocks** (Cambridge lessons):
   - `source.kind === "storyboard"`
   - `scenes`: array of non-overlapping timed scenes (`id`, `startMs`, `endMs`, `title`, `caption`, `visualKind`, optional `visualCaption`, optional `checkpoint`).
   - `WatchPanel` renders inline SVG visuals for each `visualKind`, synchronized captions, TTS/speech playback, and mid-lesson prediction checkpoints without external `.mp4` binaries.
