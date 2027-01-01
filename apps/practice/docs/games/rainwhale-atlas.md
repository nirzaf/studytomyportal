# The Rainwhale Atlas

Generated from `../../packages/game-engine/rainwhale-atlas.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Geometric exploration and paper engineering
- **Setting:** A folding weather atlas of translucent sheets above a misty lake, where a cloud-whale surfaces for one breath in the wake of a survey kite.
- **Player role:** Flight cartographer
- **Guide:** Veni, the maker of a folding weather atlas, who flies a survey kite from a brass reel
- **Mission:** Restore all eight sheets of Veni’s weather atlas, and any survey flights, until the whole rainwhale can be drawn.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> A rainwhale is an enormous cloud with a tail, two whiskers and a habit of disappearing whenever anyone approaches. Its outline survives for one breath in the wake of a survey kite.
>
> Everyone points to the last place they saw it. Can you draw every place it could have been?
>
> Unroll the flight paper. A brass cross marks your listening point. You can rewind the kite as often as you like.

## Educational mapping

| Skill                           | Learning objective                                                                                        | Mechanic                                                                              | Evidence                                                                                                         |
| ------------------------------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Construct fixed-distance loci   | Construct the locus of points at a fixed distance from a point or from a straight line.                   | Hook the kite to a point or a straight guide, set its reach and place a sampling pin. | The complete trail has the right reference and reach, and the pin lies on it and obeys the sighting restriction. |
| Find equidistant points         | Construct the perpendicular bisector of two points and the pair of angle bisectors of two crossing lines. | Fold two marks together, or match two crossing streams in both possible ways.         | Chooses the right crease direction, the right number of creases and the exact placement.                         |
| Satisfy simultaneous conditions | Locate the points that satisfy two conditions by intersecting their loci.                                 | Layer two transparent flight sheets and land the pin where both trails meet.          | Both sheets show the given conditions and the chosen peg lies on both, on the stated side.                       |

## Scene

Original translucent atlas sheets on an 11 by 11 peg grid with numbered axes and a compass rose. The kite’s wake is the whole locus; pegs are only samples. A brass cross pin marks the listening point. Sheet one is drawn as a solid dotted trail and sheet two as a dashed double trail, so the two sheets differ by pattern as well as colour. After a test the first mismatch is circled with a dashed ring. The rainwhale cloud gathers in the sky as sheets are restored, and the finale opens either its western rain gardens or its eastern library.

## Levels

### The bell in the mist

Tutorial (stage 2). Skill: Construct fixed-distance loci. ID: `rainwhale-atlas-l1`.

**Veni says:** The bell rang the same distance away all through the flight.

**Player instruction:** Keep the kite exactly two units from the Bell. Put your pin on any peg the kite visits.

- **Hook the cord to:** Bell (5, 5) / Reed (3, 5) / Brook (y = 5) / Canal (x = 5)
- **Reach:** 1 to 5units in steps of 1
- **Pin x (east):** 0 to 10 in steps of 1
- **Pin y (north):** 0 to 10 in steps of 1

**Starting setup:** Hook the cord to: Bell (5, 5); Reach: 1units; Pin x (east): 5; Pin y (north): 5

**A correct setup:** Hook the cord to: Bell (5, 5); Reach: 2units; Pin x (east): 3; Pin y (north): 5

**When it works:** Every point on the circle is two units away.

**Hints, one at a time:**

1. Use the stationary bell.
2. Put two intervals between hook and pin.
3. Try the Bell, two, then (7, 5).

**Another way to picture it:** A cord marked in two equal intervals swings round the Bell through four quarter turns. Its tip draws the whole wake.

### Twin watchtowers

Guided exploration (stage 3). Skill: Find equidistant points. ID: `rainwhale-atlas-l2`.

**Veni says:** Their two bells should sound equally far away anywhere along the crease.

**Player instruction:** Fold one tower exactly onto the other. Keep the whole crease.

- **Crease:** Upright (x = k) / Level (y = k) / Rising through (k, 5) / Falling through (k, 5) / Cross: both diagonals through (k, 5)
- **Index k:** 1 to 9 in steps of 1

**Starting setup:** Crease: Level (y = k); Index k: 3

**A correct setup:** Crease: Upright (x = k); Index k: 5

**When it works:** The crease cuts the thread in half at a right angle.

**Hints, one at a time:**

1. Find the middle of the joining thread.
2. The thread runs east to west.
3. Fold upright through five.

**Another way to picture it:** Three equal intervals are marked on each side of the thread’s midpoint, so the middle stands out.

### The second bank

Challenge (stage 4). Skill: Construct fixed-distance loci. ID: `rainwhale-atlas-l3`.

**Veni says:** Our sketch shows one wake. I can hear another on the other bank.

**Player instruction:** Trace every place two units from the Brook. Sample either trail at column eight.

- **Hook the cord to:** Bell (5, 5) / Reed (3, 5) / Brook (y = 5) / Canal (x = 5)
- **Reach:** 1 to 5units in steps of 1
- **Pin x (east):** 0 to 10 in steps of 1
- **Pin y (north):** 0 to 10 in steps of 1

**Starting setup:** Hook the cord to: Bell (5, 5); Reach: 2units; Pin x (east): 8; Pin y (north): 5

**A correct setup:** Hook the cord to: Brook (y = 5); Reach: 2units; Pin x (east): 8; Pin y (north): 3

**When it works:** Both banks have the same perpendicular gap.

**Hints, one at a time:**

1. Find the horizontal stream.
2. Move two rows above or below five.
3. Try Brook, two, (8, 7).

**Another way to picture it:** A right-angle bracket slides along each side of the Brook, holding the cord square to the water.

### The two chimneys

Challenge (stage 4). Skill: Find equidistant points. ID: `rainwhale-atlas-l4`.

**Veni says:** I turned the page. My old fold leaves both chimneys standing.

**Player instruction:** Make a crease whose points are equally far from the chimneys.

- **Crease:** Upright (x = k) / Level (y = k) / Rising through (k, 5) / Falling through (k, 5) / Cross: both diagonals through (k, 5)
- **Index k:** 1 to 9 in steps of 1

**Starting setup:** Crease: Upright (x = k); Index k: 8

**A correct setup:** Crease: Level (y = k); Index k: 4

**When it works:** The middle row is four. Every point along it works.

**Hints, one at a time:**

1. Join the two bases.
2. Travel three rows up from one.
3. Choose Level at four.

**Another way to picture it:** Two matching slanted strings run from the chimneys to a movable point on the right crease. They always stay the same length.

### The backwards waterfall

Problem-solving mission (stage 5). Skill: Satisfy simultaneous conditions. ID: `rainwhale-atlas-l5`.

**Veni says:** That waterfall rises from the northern listening post.

**Player instruction:** Layer the trail three units from the Bell and the trail equally far from both towers. Land north of the Bell.

- **Sheet one:** Ring: circle, radius 3, round the Bell / Twins: the line x = 5 / Bridge: the line y = 2 / Banks: the lines y = 2 and y = 8
- **Sheet two:** Ring: circle, radius 3, round the Bell / Twins: the line x = 5 / Bridge: the line y = 2 / Banks: the lines y = 2 and y = 8
- **Pin x (east):** 0 to 10 in steps of 1
- **Pin y (north):** 0 to 10 in steps of 1

**Starting setup:** Sheet one: Ring: circle, radius 3, round the Bell; Sheet two: Banks: the lines y = 2 and y = 8; Pin x (east): 5; Pin y (north): 2

**A correct setup:** Sheet one: Ring: circle, radius 3, round the Bell; Sheet two: Twins: the line x = 5; Pin x (east): 5; Pin y (north): 8

**When it works:** Two crossings fit the drawings. North picks one.

**Hints, one at a time:**

1. The bell needs a circle.
2. Bisect the towers’ joining thread.
3. Stack Ring and Twins. Land at (5, 8).

**Another way to picture it:** The two drawings slide apart so each can be read alone, then settle on top of each other again.

### Whiskers off the compass

Problem-solving mission (stage 5). Skill: Construct fixed-distance loci. ID: `rainwhale-atlas-l6`.

**Veni says:** The whisker brushed a peg west of the bell and north of it at the same time.

**Player instruction:** Sweep five units from the Bell. Pin a peg strictly west and strictly north of it.

- **Hook the cord to:** Bell (5, 5) / Reed (3, 5) / Brook (y = 5) / Canal (x = 5)
- **Reach:** 1 to 5units in steps of 1
- **Pin x (east):** 0 to 10 in steps of 1
- **Pin y (north):** 0 to 10 in steps of 1

**Starting setup:** Hook the cord to: Bell (5, 5); Reach: 5units; Pin x (east): 5; Pin y (north): 10

**A correct setup:** Hook the cord to: Bell (5, 5); Reach: 5units; Pin x (east): 1; Pin y (north): 8

**When it works:** Both three across and four up, and four across and three up, reach the circle.

**Hints, one at a time:**

1. Look above and left.
2. Trace the cord between the compass points.
3. Try Bell, five, (2, 9).

**Another way to picture it:** Two right triangles with sides three, four and five are outlined from the Bell to the circle.

### The crossing without a bridge

Advanced mission (stage 6). Skill: Find equidistant points. ID: `rainwhale-atlas-l7`.

**Veni says:** My crease matches both streams, yet half of the whale is missing.

**Player instruction:** Show every position equally far from the two crossing lines. Fold twice if needed.

- **Crease:** Upright (x = k) / Level (y = k) / Rising through (k, 5) / Falling through (k, 5) / Cross: both diagonals through (k, 5)
- **Index k:** 1 to 9 in steps of 1

**Starting setup:** Crease: Rising through (k, 5); Index k: 4

**A correct setup:** Crease: Cross: both diagonals through (k, 5); Index k: 4

**When it works:** Each pair of opposite angles shares a bisector. We need both lines.

**Hints, one at a time:**

1. Find the stream crossing.
2. Test a peg in each quarter.
3. Use Cross through four.

**Another way to picture it:** Equal perpendicular rulers press against both streams in all four regions, showing where the gaps match.

### Two doors in the rain

Final challenge (stage 7). Skill: Satisfy simultaneous conditions. ID: `rainwhale-atlas-l8`.

**Veni says:** It’s swimming above the Brook. Which whisker shall we follow?

**Player instruction:** Use the trail five units from the Bell and the trail three from the Brook. Choose any meeting point north of the Brook.

- **Sheet one:** Halo: circle, radius 5, round the Bell / Shore: the lines y = 2 and y = 8 / Locks: the lines x = 2 and x = 8 / Crown: circle, radius 3, round the Bell
- **Sheet two:** Halo: circle, radius 5, round the Bell / Shore: the lines y = 2 and y = 8 / Locks: the lines x = 2 and x = 8 / Crown: circle, radius 3, round the Bell
- **Pin x (east):** 0 to 10 in steps of 1
- **Pin y (north):** 0 to 10 in steps of 1

**Starting setup:** Sheet one: Halo: circle, radius 5, round the Bell; Sheet two: Locks: the lines x = 2 and x = 8; Pin x (east): 2; Pin y (north): 9

**A correct setup:** Sheet one: Halo: circle, radius 5, round the Bell; Sheet two: Shore: the lines y = 2 and y = 8; Pin x (east): 1; Pin y (north): 8

**When it works:** Two good landings. One whole whale.

**Hints, one at a time:**

1. Seek a circle and two horizontal paths.
2. Follow the path three rows above five.
3. Try Halo and Shore at (1, 8).

**Another way to picture it:** Two right triangles stretch four units either way from column five, up three rows to the Shore.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### The lock survey

Challenge (stage 4). Skill: Construct fixed-distance loci. ID: `rainwhale-atlas-r1`.

**Veni says:** A vertical canal this time.

**Player instruction:** Trace every point four units from the Canal. Pin either trail on row seven.

- **Hook the cord to:** Bell (5, 5) / Reed (3, 5) / Brook (y = 5) / Canal (x = 5)
- **Reach:** 1 to 5units in steps of 1
- **Pin x (east):** 0 to 10 in steps of 1
- **Pin y (north):** 0 to 10 in steps of 1

**Starting setup:** Hook the cord to: Brook (y = 5); Reach: 4units; Pin x (east): 7; Pin y (north): 9

**A correct setup:** Hook the cord to: Canal (x = 5); Reach: 4units; Pin x (east): 1; Pin y (north): 7

**When it works:** Both lock gates work.

**Hints, one at a time:**

1. Find column five.
2. Move four columns.
3. Choose Canal, four, (9, 7).

**Another way to picture it:** A horizontal gauge slides up the Canal, measuring the same gap on both sides.

### The wing towers

Challenge (stage 4). Skill: Find equidistant points. ID: `rainwhale-atlas-r2`.

**Veni says:** A sloping pair!

**Player instruction:** Fold the two towers together.

- **Crease:** Upright (x = k) / Level (y = k) / Rising through (k, 5) / Falling through (k, 5) / Cross: both diagonals through (k, 5)
- **Index k:** 1 to 9 in steps of 1

**Starting setup:** Crease: Rising through (k, 5); Index k: 5

**A correct setup:** Crease: Falling through (k, 5); Index k: 5

**When it works:** The wings meet.

**Hints, one at a time:**

1. Find their midpoint.
2. Cross their joining line squarely.
3. Use Falling at five.

**Another way to picture it:** A set square pivots at the towers’ midpoint, one edge on their joining line and the other square across it.

### The rain drum

Challenge (stage 4). Skill: Satisfy simultaneous conditions. ID: `rainwhale-atlas-r3`.

**Veni says:** Two towers face south.

**Player instruction:** Find a point two units from the Brook and equally far from (3, 6) and (7, 6). Choose the southern crossing.

- **Sheet one:** Banks: the lines y = 3 and y = 7 / Seam: the line x = 5 / Middle: the line y = 6 / Circle: radius 2, round the Bell
- **Sheet two:** Banks: the lines y = 3 and y = 7 / Seam: the line x = 5 / Middle: the line y = 6 / Circle: radius 2, round the Bell
- **Pin x (east):** 0 to 10 in steps of 1
- **Pin y (north):** 0 to 10 in steps of 1

**Starting setup:** Sheet one: Circle: radius 2, round the Bell; Sheet two: Seam: the line x = 5; Pin x (east): 5; Pin y (north): 7

**A correct setup:** Sheet one: Banks: the lines y = 3 and y = 7; Sheet two: Seam: the line x = 5; Pin x (east): 5; Pin y (north): 3

**When it works:** The southern drum answers.

**Hints, one at a time:**

1. Find two parallels.
2. Match the towers.
3. Try Banks and Seam at (5, 3).

**Another way to picture it:** A cord stretches along the whole Brook, two units on each side, so both parallel trails appear.

## Bonus mission

Unlocked when every skill is secure.

### Night sail

Bonus mission (stage 8). Skill: Satisfy simultaneous conditions. ID: `rainwhale-atlas-bonus`.

**Veni says:** The night sky doubled our sail.

**Player instruction:** Layer equal distances from Brook and Canal with a distance of three from the Canal. Land east of the Canal.

- **Sheet one:** Cross: both diagonals through (5, 5) / Reach: the lines x = 2 and x = 8 / Shores: the lines y = 2 and y = 8 / Spine: the line x = 5
- **Sheet two:** Cross: both diagonals through (5, 5) / Reach: the lines x = 2 and x = 8 / Shores: the lines y = 2 and y = 8 / Spine: the line x = 5
- **Pin x (east):** 0 to 10 in steps of 1
- **Pin y (north):** 0 to 10 in steps of 1

**Starting setup:** Sheet one: Cross: both diagonals through (5, 5); Sheet two: Shores: the lines y = 2 and y = 8; Pin x (east): 2; Pin y (north): 8

**A correct setup:** Sheet one: Cross: both diagonals through (5, 5); Sheet two: Reach: the lines x = 2 and x = 8; Pin x (east): 8; Pin y (north): 2

**When it works:** The sail catches the stars.

**Hints, one at a time:**

1. Use both bisectors.
2. Keep the vertical trails.
3. Try Cross and Reach at (8, 2).

**Another way to picture it:** Identical perpendicular rulers are projected from the Brook and the Canal, meeting on both diagonals.

## Feedback for each misconception

- `sweep-hook`: Check what the cord is tied to. A bell or a reed swings the kite in a circle; a stream carries it along both banks.
- `sweep-reach`: Count intervals along the cord. Every point of the trail sits exactly that many units from the hook.
- `sweep-wake`: Your pin misses the wake. Move it to a peg that the trail passes through.
- `sweep-window`: Your pin rides the wake, but outside the observation window. Sample the trail on the line the task names.
- `sweep-side`: Read which side the sound came from. Your pin is on the wake, but in the wrong direction from the Bell.
- `fold-family`: Watch which marks move together. Try a crease that runs in another direction.
- `fold-index`: Slide the correct fold to the middle. Count the gap between the marks and halve it.
- `locate-duplicate`: You have the same clue twice. Each sheet must draw a different clue.
- `locate-pair`: Compare each sheet with one clue. One of your sheets draws a condition that the task never gave.
- `locate-crossing`: Touch both trails at once. Land the pin on a peg where the two drawings cross.
- `locate-side`: Try the other bank. More than one crossing fits the drawings; the task names the side to land on.
- `rainwhale-l1-centre`: The pin is on the hook. How far has the cord stretched?
- `rainwhale-l2-level`: Both towers sit on your crease. Neither moves towards its partner.
- `rainwhale-l3-bell`: The kite must follow the whole stream. Which hook can slide east?
- `rainwhale-l4-three`: Three is half the gap. The lower chimney starts one row above zero.
- `rainwhale-l5-banks`: That sheet measures from a stream. Which crease brings the towers together?
- `rainwhale-l6-north`: North is right. The pin has not moved west yet.
- `rainwhale-l7-single`: One pair of angles is covered. What about the next pair?
- `rainwhale-l8-locks`: Those tracks run beside the Canal. Look for the eastward flow.
- `rainwhale-l8-south`: Both distances fit. The animal surfaced to the north.
- `rainwhale-r1-brook`: Measure across a vertical waterway.
- `rainwhale-r2-rising`: A rising line through the towers leaves them apart.
- `rainwhale-r3-circle`: The entire Brook sets the distance.
- `rainwhale-bonus-shores`: The given gap is measured across the Canal.

## Rewards and recap

- **Weather Cartographer:** finish the mission.
- **Second Flight:** solve a level after a test that did not work.
- **Keeper of the Atlas:** make every skill secure.
- One atlas stamp is collected for each level.

- A fixed distance makes a trail: round a point it is a circle, beside a straight line it is two parallel lines.
- Equal distances invite a fold: two points give their perpendicular bisector, and two crossing lines give both angle bisectors.
- A meeting point must satisfy every clue: it lies on every trail at once, and more than one crossing may fit.
