# Studytomy sample lessons

These five lessons were the first in the old learning library, and the only ones with recorded narration. Each now lives on its game page under `/games`; the library itself was removed on 29 December 2026. See the [Science coverage matrix](science-curriculum-coverage.md) for the rest.

| Year | Subject       | Original sample                                                                                  |
| ---- | ------------- | ------------------------------------------------------------------------------------------------ |
| 4    | Maths         | [Compare fractions with the same denominator](https://practice.studytomy.com/games/plank-bridge) |
| 4    | Science       | [How water changes state](https://practice.studytomy.com/games/droplet-journey)                  |
| 5    | Maths         | [Measure and draw acute angles](https://practice.studytomy.com/games/beam-keeper)                |
| 5    | Science       | [How plants suit their habitats](https://practice.studytomy.com/games/greenhouse-rescue)         |
| 5    | Science recap | [Friction: test two surfaces](https://practice.studytomy.com/games/sliding-lab)                  |

Each sample includes an [interactive learning game](games/README.md), same-origin audio narration with a matching transcript, an explanation, two worked examples, vocabulary and five practice formats. These are independent materials written in British English for Years 4 and 5. The media use a local synthetic demonstration voice and no external streaming dependencies.

The public [Pearson iPrimary Maths overview](https://qualifications.pearson.com/en/qualifications/edexcel-international-primary-curriculum/mathematics-2018.html) and [Science overview](https://qualifications.pearson.com/en/qualifications/edexcel-international-primary-curriculum/science-2018.html) are background references, not verification of exact year-level objectives. Leave the lesson mappings as `needs_review` until an educator can match them to an authorised curriculum edition. Nothing is presented as endorsed by Pearson.

Pearson’s [published science specification](https://middleeast.pearson.com/content/dam/region-core/middle-east/pearson-middle-east/media-campaign/iPrimary-Science-Spec-Iss1.pdf#page=13) places plant adaptations in Year 5; the [Science Bug catalogue](https://www.pearson.com/international-schools/british-curriculum/primary-curriculum/science-bug-international.html) lists friction in Year 3. The friction lesson remains at its original address as a prior-learning recap, using the same content and assessment versions. No formal objective code or endorsement is claimed. Plant examples were checked against [Royal Botanic Gardens, Kew](https://www.kew.org/plants/giant-waterlily) and the [Denver Botanic Gardens collection strategy](https://www.botanicgardens.org/sites/default/files/file/2022-12/2021LivingCollectionsStrategy100521.pdf#page=22).

## Change a sample lesson

The games are defined in `lib/games` and drawn in `components/learning/games`. After changing a game’s content, run `bun run games:specs` to update its specification.

The narration recordings under `public/learning/` are finished files. If a lesson’s narration changes, replace its recording and update the section times in the lesson JSON.

Run `bun run learning:check` and `bun run test:e2e -- --output=test-results/sample-lessons tests/e2e/sample-lessons.pw.ts` to verify integration.
