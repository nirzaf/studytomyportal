# Studytomy Practice

The open-access Maths, Science and English practice project serves Pearson Years 1–6, a native Cambridge Stage 4 maths game, and Sri Lanka Grades 6–13. The production site is [practice.studytomy.com](https://practice.studytomy.com). Children learn by doing: they play a game, work with a model, or answer questions that explain mistakes. No account is needed.

## What it teaches

| Area                         | Content                                                                                                                                                                                                |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Year 5 Maths Learning Studio | 8 strands, 16 units and 48 animated lessons, with 147 objectives, a question generator for each objective and 21 assessments                                                                           |
| Learning games               | 113 [learning games](docs/games/README.md) in this checkout at `/games`, each with a short lesson, eight levels, adaptive reviews and a bonus mission; published counts depend on the deployed release |

See the [Grade 11 release notes](docs/grade-11-release.md), [curriculum gap register](docs/curriculum-gap-audit.md) and [public-source board scope](docs/board-scope.md) for the authored-objective inventory, precise assessment-subset denominator and remaining gaps. Board filters are not evidence of full curricular alignment.

The old non-game learning library at `/learn` and its former Cambridge Primary lessons were removed on 29 December 2026. New source-linked games use the normal game catalogue. Old library addresses redirect to the matching game, or to `/games`. The Maths and Science lessons also share 31 interactive SVG models, such as fraction bars, a protractor and a circuit builder.

## How children learn

- **Play or Watch:** a lesson has a game or an animation. The rules of each game model the topic, so solving a level means using the idea.
- **Listen and Read:** game pages have narration text, short explanations, worked examples and vocabulary.
- **Practise:** questions give a hint first, then a worked solution. Children can try again as often as they like.
- **No pressure:** games have no timers, lives, rankings or random rewards, and mistakes never take points away.
- **Private by default:** progress stays in the browser unless the learner signs in and turns on online saving.

## Public search and AI discovery

- [Sitemap](https://practice.studytomy.com/sitemap.xml) lists canonical HTML pages only. The [curriculum](https://practice.studytomy.com/curriculum) and [subject collections](https://practice.studytomy.com/discover/subject-science) link to lessons and activity guides without JavaScript.
- [AI index](https://practice.studytomy.com/llms.txt) and [full index](https://practice.studytomy.com/llms-full.txt) are generated from the public content at runtime.
- [Activity catalogue](https://practice.studytomy.com/catalogue.json) returns JSON with the HTML citation URL, Markdown guide, lesson links, objectives and terms for each activity. [Example guide](https://practice.studytomy.com/resources/game-orbit-station).
- [Markdown search](https://practice.studytomy.com/search.md?q=fractions) uses the same topic matching as the homepage. Supply a URL-encoded topic in `q` (up to 100 characters). Up to 12 results are returned. This route works independently of Cloudflare AI Search.
- The sitemap excludes learner dashboards, question sessions, daily results, API paths and machine-readable copies. The projection in `src/server/resources.server.ts` does not load personal records or publish answer keys. Each Markdown guide points to its HTML canonical URL.

Run `bun test lib/seo/seo.test.ts` and `bun run test:e2e --output=test-results/discovery tests/e2e/public-discovery.pw.ts tests/e2e/seo.pw.ts` to check the catalogue, crawl the sitemap and validate search.

## Documentation

| Document                                                       | Contents                                           |
| -------------------------------------------------------------- | -------------------------------------------------- |
| [Learning games](docs/games/README.md)                         | Rules, scoring and a specification for each game   |
| [Lesson viewer](docs/lesson-viewer.md)                         | Play, Watch, Listen, Read and Practise; completion |
| [Games pages](docs/learning-navigation.md)                     | Game addresses, redirects and public discovery     |
| [Science curriculum](docs/SCIENCE_CURRICULUM_SPEC.md)          | Boards, topics, objectives and content rules       |
| [Science coverage](docs/science-curriculum-coverage.md)        | Historical science table and current audit links   |
| [Practice interactions](docs/practice-interaction-coverage.md) | The model used for each Maths objective            |
| [Sample lessons](docs/sample-lessons.md)                       | The five sample lessons and their sources          |
| [Search engine decisions](SEO_DECISIONS.md)                    | Titles, indexing, crawler rules and redirects      |
| [Design system](docs/learning-design-system.md)                | Colours, type, spacing and components              |

These are records of earlier work and are not updated: the original [Maths specification](GRADE5_EDEXCEL_SPEC.md), the [implementation log](docs/implementation-log.md), the [interface audit](docs/learning-ui-audit.md), and the search engine [audit](SEO_AUDIT.md) and [report](SEO_REPORT.md).

## Coverage honesty

- This is independent material. It is not endorsed by Pearson.
- Maths `officialCoverage` is set to `'unverified'` and `coverageProof` to `null` until an authorised Pearson Edexcel Year 5 inventory is attached and mapped.
- Game lessons keep `mapping: "needs_review"` until an educator checks them against an authorised curriculum edition.
- Lessons are written in British English (`en-GB`). Maths money questions use the Qatari riyal (`QAR`), and Science uses metric units.

## Technology

TanStack Start, React 19, TypeScript, Vite 8 and Tailwind CSS 4, with inline SVG for lessons, models and games. The site runs on Bun on a Hostinger VPS, a Cloudflare Worker provides narration, and an optional records service uses PostgreSQL and DuckDB.

| Folder                      | Contents                                          |
| --------------------------- | ------------------------------------------------- |
| `content/`                  | Game lessons as JSON                              |
| `lib/games/`                | Game adapters, tests and saved results            |
| `components/learning/`      | Game pages, lesson viewer, progress and narration |
| `lib/curriculum/`           | The 48 Year 5 Maths lessons and assessments       |
| `lib/practice/`             | Question generators and marking                   |
| `components/manipulatives/` | Interactive SVG models                            |
| `src/routes/`               | Pages                                             |
| `records/`                  | Online progress service                           |

## Requirements

- Bun (`>= 1.5`) is the package manager, script runner and unit test runner, and runs the typecheck, lint and format tools.
- Node.js (`>= 22.18.0`) must also be installed. `@cloudflare/vite-plugin` and the `cf` CLI load `cloudflare.config.ts` with Node module hooks and refuse to run on Bun, so do not add `--bun` to the `dev`, `build`, `deploy` or `cf-typegen` scripts. Playwright also runs on Node.

## Development

All 113 games use the same rules and interactive scenes as the [Studytomy Portal playground](https://lms.studytomy.com/games). The shared packages live in `packages/game-engine`, `packages/game-player` and `packages/learning-types`. Keep new scenes in the shared player, with a literal lazy import for each game. Run `bun run --cwd apps/practice games:specs` from the root to refresh the game guides and Portal catalogue. Saves and rewards still belong to Practice Ground.

Start from the monorepo root. The root lockfile covers Practice and the shared packages.

```sh
bun install --frozen-lockfile
bun run check:shared
bun run --cwd apps/practice cf-typegen
bun run --cwd apps/practice curriculum:generate
bun run dev:practice
```

Open [localhost on port 3003](http://localhost:3003). Run the remaining Practice-specific commands from `apps/practice` unless stated otherwise.

Tomy’s study tips come from the [shared voice catalogue](../../packages/tomy/README.md). The prepared lesson narration described below uses a separate Worker and cache.

Prepared narration defaults to OpenAI `gpt-audio-1.5` through Chat Completions, using the `marin` voice and British English teacher delivery. Currency shorthand such as `QAR 31.50` is expanded deterministically into spoken numbers and units; every WAV is independently transcribed with `gpt-transcribe` and checked against its authored cue before it can enter the cache. Mismatched narration is rejected. If a Kokoro-compatible endpoint is configured with `KOKORO_TTS_URL`, the server tries `bf_emma` and independently verifies that fallback too. OpenAI credentials and any Kokoro key stay server-side. See the [OpenAI audio Chat Completions guide](https://developers.openai.com/api/docs/guides/audio-chat-completions) and [Chat Completions create reference](https://developers.openai.com/api/reference/resources/chat/subresources/completions/methods/create).

Cues use SHA-256 keys in Cloudflare KV (`TTS_AUDIO_CACHE`). Keep `OPENAI_API_KEY`, `TTS_PREWARM_KEY`, and optional `KOKORO_API_KEY` as Cloudflare Worker secrets. Public requests never trigger paid generation on a cache miss. Narration stays paused with subtitles visible when no verified audio is available; browser speech is used only when the learner explicitly selects Browser Voice.

To prepare and independently verify the complete curriculum, start the app and run:

```sh
TTS_ENDPOINT_URL="https://<worker-host>/api/tts" \
OPENAI_AUDIO_MODEL="gpt-audio-1.5" \
TTS_PREWARM_KEY="<operator-secret>" \
bun run tts:prewarm --execute --max-cues 887 --concurrency 3
```

### Tomy's voice

See the [Tomy package and integration guide](../../packages/tomy/README.md) for the coaching rules, accessibility controls, shared source pin and optional on-device speech.

Tomy plays short, same-origin MP3s in Kokoro's British English `bf_emma` voice at 0.90× speed. The browser fetches only the lines being spoken. A hint with new numbers or an unavailable recording can use a local English device voice. Automatic speech starts off. Select **Unmute Tomy** to enable it on this site. Published game grades suggest a study tip band that the learner can change. **Read to me** still plays the current message.

To update Tomy's recordings, install `uv` and `ffmpeg`. Keep `kokoro-v1.0.int8.onnx` and `voices-v1.0.bin` from the [Kokoro ONNX model release](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0) together outside the repository.

```sh
bun run tomy:record /path/to/model-files
bun test lib/guide
```

The script records missing lines from `scripts/tomy-lines.ts` and updates `lib/guide/clips.generated.ts`. Include the index and matching files in `public/audio/tomy/` with dialogue changes. If only the pronunciation changes, remove the affected MP3 before regenerating it. Building and running the site requires no voice model.

## Build and Verify

```sh
bun run curriculum:generate
bun run curriculum:check
bun test
bun run typecheck
bun run lint
bun run format:check
bun run build
bun run test:e2e
```

## Hostinger production

The public site runs on Hostinger VPS 2304714 in a separate Bun container.
Cloudflare proxies the A record for practice.studytomy.com to 187.53.140.112.
The shared Caddy configuration includes the block in `practice.Caddyfile`.
Keep the origin key on the server. The Cloudflare origin certificate expires
on 25 December 2041.

The [monorepo workflow](../../.github/workflows/practice.yml) owns site and narration Worker releases. The original repository’s deployment workflow is disabled. Keep a single active deployer. Each target uses its own verified base and build receipt. Both require the protected Worker preflight before publication.

Verify the [site revision](https://practice.studytomy.com/healthz) and check the target-specific [deployment notes](https://github.com/nirzaf/studytomyportal/releases). The `practice-cloudflare` environment protects Worker access. The `practice-hostinger` environment holds the site deployment credentials. The corresponding authorized key uses
`restrict,command="/usr/bin/python3 -I /opt/studytomy-practice/receive.py"`.
The receiver accepts a checksummed archive of `dist` and `hostinger.mjs`
up to 96 MiB compressed and 256 MiB extracted, with at most 10,000 entries.
It recreates only the Practice container. Failed origin checks automatically
restore the previous release. The revised receiver retains previous release directories and verification
receipts; it does not automatically delete older rollback points. For a manual rollback, revert the change on
main and let CI publish the revert.

The VPS keeps releases under `/opt/studytomy-practice/releases` and mounts
`current` read-only. The receiver, Compose file and Caddy configuration are
administrator-managed. Review and install changes to these files separately.
The automated release never replaces them.

## Practice records

See the [release review](docs/practice-release.md) for verification, diagrams and outstanding checks.

Guests can practise without signing in. Recovery uses session storage with a rolling 30-minute expiry. Older browser records are imported only on request. A signed-in learner can choose to save a single result or enable future saves for this tab. Pausing clears the active recovery. Delete all online Practice records removes the account profile, history and rewards across devices. This does not sign out of the LMS.

The Hostinger build calls `https://lms.studytomy.com/api/practice/records?v=2` with credentials. Keep `records/lms.caddy` inside the existing LMS site block. The service forwards only the access cookie to the internal portal identity and profile endpoints. When the profile matches the authenticated user, Practice displays the given name, falling back to a non-email username and then “Account”. It does not store the name in progress records or tab storage. Practice never reads LMS tokens. If a protected Records read returns 401, Practice can request a single tokenless renewal from `https://lms.studytomy.com/api/auth/practice-renew`, then repeat that read once. The LMS validates the exact Practice HTTPS origin, its own canonical host and one custom request header; the existing LMS refresh proxy rotates the host-only Secure HttpOnly SameSite=Lax credentials, returning only a status (never either token or profile data). The public marketing site and existing token-bearing same-origin LMS refresh remain independent. This does not replay writes or relax device/account/revision checks; genuinely expired or revoked LMS sessions still require sign-in. PostgreSQL applies account policies. DuckDB summarises the most recent projections. The service also stores immutable attempts and verified daily awards. Free text and draft answers stay in the tab.

Existing databases require a reviewed backup and the transactional `records/002_history.sql` migration as database owner before updating the API. Fresh Compose volumes apply both scripts automatically. Verify the API before shipping the client. Regenerate the daily answer key with `bun scripts/build-daily.ts` after changing eligible content. Validation checks for drift.

The isolated Compose project lives at `/opt/studytomy-practice/records`.
PostgreSQL 19 uses the `practice-records_data19` volume. PostgreSQL has no
published port. The API uses a restricted writer credential. The
administrator credential is mounted only in PostgreSQL. Keep both files
outside the source tree under the server's root-only `credentials` directory.
The SQL bootstrap runs on first creation. Apply future migrations separately
to the existing database. Never remove the volume to apply a migration.

For an existing PostgreSQL 18 deployment, restore a verified backup into
the new volume before starting the API. A fresh volume starts empty.
Keep `practice-records_data` and the previous Compose file for rollback.
After writes resume, reconcile any new records before reverting to 18.

CI tests the records service on a disposable database. Deploy service changes
separately as an administrator by copying the reviewed `records/` files and
running the following in the server's records directory.

```sh
docker compose up -d --build --wait
docker compose exec -T postgres pg_isready -U postgres -d practice
```

Run `python -m unittest test_records` only against a disposable database.
Verify production with a signed-in dashboard refresh.

## Cloudflare narration and CI

The monorepo [Practice CI/CD](../../.github/workflows/practice.yml) runs all affected tests,
validates the VPS and Worker build, and keeps independent serialized deployment gates.
Keep the Worker available at `ai-studio-applet.quadrate-lk.workers.dev`
for the VPS relay at `/api/tts`. Do not attach the public hostname to the Worker.
Pull requests do not receive Cloudflare credentials.

The workflow reads these GitHub Actions repository secrets:

- `CLOUDFLARE_API_TOKEN` — a least-privilege token with the Cloudflare Worker
  deployment permissions required by this account.
- `CLOUDFLARE_ACCOUNT_ID` — the account containing the `ai-studio-applet`
  Worker.

The workflow uses the project's `cf` CLI and committed `cloudflare.config.ts`.
Keep the credential values in GitHub Secrets; never put them in the repository.

## Main routes

- `/`: Year 5 Maths Learning Studio, with search and a mastery overview
- `/games`: [every science and maths game](docs/learning-navigation.md), grouped by year and subject
- `/games/$gameId`: one game with its short lesson, such as `/games/toy-parade`
- `/learn/...`: old library addresses, which redirect with a 301
- `/unit/$unitId`: Maths unit overview and its 3 lessons (`U01`–`U16`)
- `/lesson/$lessonId`: animated 9-scene Maths lesson (`L01`–`L48`), with full screen and WebM export
- `/practice/$lessonId`: Maths Practice Lab (`guided`, `independent`, `mastery`) with interactive models
- `/assessment/$unitId`: Maths assessments (`U01`–`U16`, `diagnostic`, `term-1`, `term-2`, `term-3` and `year`)
- `/progress`: account dashboard, older browser import, signed-in tab backups, online saving and deletion
- `/lessons/$slug`: redirects for older topic addresses

## Add or change a game lesson

Game lessons are JSON files, found automatically in `content/iprimary`. A lesson appears on `/games` only when it has a `kind: game` block.

- **Files:** add a `kind: year` document and a `kind: subject` document that refers to it with `yearId`. Start from the existing files. Subjects contain ordered units, and units contain ordered lessons.
- **Stable IDs:** never change a lesson or question ID. Raise `contentVersion` for changes that learners can see. Raise `assessmentVersion` only when the required checks change in substance. A new content version resets media positions, and a new assessment version resets earned checks.
- **Blocks:** include `text`, `callout`, `worked_example`, `vocabulary` and `practice` blocks, and either a `game` or a `video`. See `lib/iprimary/schema.ts` and the complete example in `lib/iprimary/schema.test.ts`.
- **Narration:** every lesson needs a transcript with timed sections that point to readable blocks. Recorded audio is optional and must be on the same site.
- **Practice:** `requiredChecks` lists the question IDs needed for completion. Questions can be multiple choice, true or false, typed answers, matching or ordering.
- **Curriculum mapping:** to mark a mapping as verified, provide an independently checked `curriculumRef` with the objective code, edition and exact source. Write original content, and cite Pearson or Cambridge material instead of copying it.

Run `bun run learning:check` to find problems by file and field. It also runs in `bun run curriculum:check`, the build and CI.

### Games

A `game` block names a `gameId` from `packages/game-engine/ids.ts`. To add a game from the monorepo root:

1. Define its rules in `packages/game-engine/<id>.ts`, then register it in the engine’s `ids.ts` and `games.ts`.
2. Draw its scene in `packages/game-player/scenes/<id>.tsx` and its Practice guide in `apps/practice/components/learning/games/guides.tsx`.
3. Register its dynamic imports in `packages/game-player/load.ts` and place both WebP sizes in `packages/game-player/covers`.
4. Add the lesson to Practice content and exercise it in `apps/practice/tests/e2e/games.pw.ts`.
5. Run `bun run --cwd apps/practice games:specs` and review the regenerated catalogue and specification.

`lib/games/games.test.ts` tries every setup in every game. It rejects levels that are easy to guess and levels that cannot be solved.

### Videos

A `video` block can be an animated `storyboard`, a `recorded` file or a labelled `placeholder`. No lesson currently uses a recorded file or a placeholder.

- A storyboard is a list of timed scenes and needs no media file.
- A recording goes under `public/learning/`, with a caption track and a matching transcript. Update these together if the timing changes. The validator rejects media from other sites and missing files.

[Monorepo Practice documentation index](docs/README.md).
