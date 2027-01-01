# Studytomy games pages

The science, maths and English games live at `/games`.

- `/games`: every game, grouped by year and subject (for example Year 1 Science, Cambridge · Stage 4 Maths, Year 6 Science and Sri Lanka · Grade 13 Maths). Each group has an anchor, such as `/games#year-1-science`.
- `/games/<game-id>`: one game with its short lesson, such as `/games/toy-parade`. The page has Read, Play, Listen and Practise, breadcrumbs back to its group, and links to the previous and next game in that group.

A lesson in `content/iprimary` appears here only when it has a `kind: game` block. `lib/iprimary/game-pages.ts` builds the list from the validated catalogue.

## The old library

The old non-game learning library at `/learn` and its 21 former Cambridge Primary lessons were removed on 29 December 2026. The new source-linked Cambridge Stage 4 game lives at `/games/digit-lift-depot`, and native Pearson Year 6 Science games at `/games/pulse-courier` `/games/microbe-commons` and `/games/aurora-switchworks`. None depends on restoring old library content. The last commit with the library is kept on the branch `backup/pre-library-removal-2026-12-29`.

Old addresses send a 301:

- An address that ended in a game lesson, such as `/learn/year-1/science/pushes-pulls/y1-toy-parade`, goes to that game's page.
- Any other address under `/learn/` goes to `/games`.

`/learn` itself answers with a short page that says the library has moved and links to `/games`. It is marked noindex. It stays because the server's release health check, in `/opt/studytomy-practice/receive.py`, still asks `/learn` for the words "Learning Library". The copy in `deploy/receive.py` now checks `/games` instead. Once an administrator installs that copy on the server, `/learn` can redirect like the rest.

Learner progress is still stored against the lesson's content address, so progress saved on the old library pages for a game lesson still shows on its game page.

## Public discovery

The sitemap, `llms.txt`, `catalogue.json` and on-site search list `/games` and every game page, and no `/learn` address. Run `tests/e2e/games-index.pw.ts` and `tests/e2e/public-discovery.pw.ts` to check this.
