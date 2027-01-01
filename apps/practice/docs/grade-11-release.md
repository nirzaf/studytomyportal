# Sri Lanka Grade 11 games — release notes

[Pull request #15](https://github.com/nirzaf/practice.studytomy.com/pull/15) adds nine games to the free practice catalogue, bringing the total to 64.

| Subject     | Game                | Learning topic              |
| ----------- | ------------------- | --------------------------- |
| Mathematics | The Hollow Sea      | Volume of solids            |
| Mathematics | Afterimage Harbour  | Quadratic graphs            |
| Mathematics | The Foldaway Sky    | Matrices                    |
| English     | The Borrowed Minute | Idioms in context           |
| English     | Tandem Drift        | Conjunctions                |
| English     | Parcel Zero         | Evidence and modal language |
| Science     | Neon Ravine         | Waves                       |
| Science     | The Hush Line       | Electromagnetic induction   |
| Science     | The Last Green Roof | Food webs and energy        |

Each game has eight main levels, targeted reviews, a bonus mission, branching endings and an optional modelled 3D view. Grade 11 is available from discovery, search and progress filters; the daily-question key includes the new lessons. The catalogue and [game specifications](games/README.md) reflect these additions.

## Review and regression fixes

- The Hollow Sea's cone mouth and collar now use the same radius-to-diameter scale. The flat drawing accounts for the collar stroke; the optional 3D model accounts for both walls of the ring. A matching cone can visibly fit, and a larger or smaller cone remains distinguishable, including the review level.
- The homepage browser regression checks the latest catalogue entry dynamically and all supported grade levels, and follows the Grade 11 discovery link to its nine games.
- The Grade 11 geometry regression measures both views for every available cone radius across the two collar levels. The existing scripted-domain checks and solid budgets remain in effect.

## Verification

- Bun 1.5.0 frozen dependency install, curriculum and daily-key validation, and 554 unit tests passed locally, including the new 2D/3D fit regression.
- The Cloudflare and Hostinger production builds succeeded. The built Hostinger server returned HTTP 200 for the homepage, Grade 11 discovery (nine play links) and The Hollow Sea. The latest homepage play link points to The Last Green Roof.
- Local Chromium execution was unavailable: the Cloudflare preview could not enumerate network interfaces and downloading the matching Chromium browser returned HTTP 403. The hosted browser suite remains the required release gate.

## Rollout and remaining work

- No login is required for guest practice and no changes to the learner records schema or authentication are required.
- Design-your-own challenges and separately recorded Grade 11 guide narration remain outstanding. Device-voice fallback remains available.
- The site deploys only through the existing Practice CI/CD workflow after the checks pass on main. Review the workflow result and the live revision before claiming deployment. Existing rollback procedures and verified releases remain unchanged.
