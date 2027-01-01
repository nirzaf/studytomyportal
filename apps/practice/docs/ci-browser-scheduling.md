# CI browser scheduling improvement

## Release notes

- The four existing Playwright jobs now divide the discovered tests using measured test runtime rather than equal test counts. No runners or worker slots were added.
- New tests join automatically. Ordinary files stay together; the currently independent game, catalogue and manipulative files may be split, but are grouped if they introduce serial mode or shared lifecycle hooks.
- Each job verifies its actual JSON-reported test IDs against its assigned list. The complete partition must contain every live discovered ID exactly once, and duplicate or ambiguous selectors fail closed. All shards report counts and digests.
- Chromium, three workers per shard, one retry in CI, existing timeouts, trace upload, unit/curriculum/format/build/records jobs and all deployment checks remain unchanged. The local unsharded command is unchanged.
- No learning content, game, mascot, or published assets change.

## Measurement

Frozen source: `660b44efaa1dd08b2f56969c93aaea0841200e9c`. Existing [successful main run](https://github.com/nirzaf/practice.studytomy.com/actions/runs/53076997739) discovered and passed 305 browser tests with no retries; shard job lengths were 177, 271, 338, and 160 seconds. The planner's hints come from those browser logs (file mean durations plus explicit outliers for the manipulative and catalogue accessibility suites). They affect scheduling only, not what is executed. New files use eight seconds per test until the timing estimates are refreshed.

The separate [preceding PR run](https://github.com/nirzaf/practice.studytomy.com/actions/runs/53034915337) had browser job lengths of 262, 227, 531, and 144 seconds. That difference underlines why one successful run is not sufficient to establish a reliable speedup. Compare job critical-path duration, the sum of executed job durations as a compute-cost proxy, queues, test inventory and retries. Compare exact-source verification jobs rather than mixing deployment time into CI measurements.

## Verify

- With pinned dependencies installed, use `CI=true bun run scripts/ci-browser-shards.ts 1 --list-only` through shard 4 to compare real Playwright discovery to each scheduled partition without browser execution.
- The regular CI entry point invokes the script without the list-only flag, builds the same site, executes all four browser jobs and compares the actual reported test IDs.
- Review the job summaries and all required checks; confirm no skipped or unexpected tests and investigate any retry.
- If Playwright changes identity/selector semantics, the partition audit fails instead of silently bypassing tests. Keep the old native sharding command available as a clear rollback: `bunx --no-install playwright test --shard=1/4 --workers=3` (through shard 4).

## First measured pilot and refinement

[First hosted pilot](https://github.com/nirzaf/practice.studytomy.com/actions/runs/53111269174) passed all seven verification jobs and all 305 browser identities with zero skips/retries. Its browser jobs took 460/224/348/220 seconds. It beat the slower prior exact-source PR but not the faster main run, and consumed more combined runner time, so it did not establish useful savings. The single exhaustive manipulative test lasted 5.2 minutes after nearly 98 seconds of prior work. All five independent catalogue accessibility viewport checks also ran on the same runner, competing for CPU and taking 51–78 seconds each.

This refinement updates those measured outlier estimates, distributes the independent catalogue checks across shards, and assigns groups based on a three-worker completion estimate in Playwright discovery order, with an additional total-work penalty. This aims to let the long test start sooner rather than simply equalising sum of durations. The full inventory and all gates remain unchanged. A second hosted run will test this refinement; estimated gains are not measured gains.
