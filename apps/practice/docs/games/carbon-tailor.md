# Carbon Tailor

Generated from `../../packages/game-engine/carbon-tailor.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Kinetic fabric studio
- **Setting:** Devi’s cutting floor and an opening-night gallery
- **Player role:** Banner designer
- **Guide:** Devi, A textile artist with a pinwheel ribbon and a measuring tape over her shoulder.
- **Mission:** Pull the longest seam, name each branch and recut a seven-square banner into a swallowtail or a side sail.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> I thought I had two designs. I had one design and a different way of hanging it.
>
> Follow the carbon connections and change where the branch belongs.

## Educational mapping

| Skill                     | Learning objective                                                                                | Mechanic                                                                     | Evidence                                                                  |
| ------------------------- | ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Find a parent chain       | A longest path may bend. A carbon cannot be counted twice.                                        | Pull two endpoint tabs and mark the number of squares on the taut seam.      | The endpoints span a longest simple path and the carbon count is exact.   |
| Form a name               | The parent length gives the stem. With one methyl group, use the lowest possible locant.          | Roll a numbered tape, set the methyl tag and choose the parent stem.         | Correct orientation, number and stem appear together.                     |
| Distinguish chain isomers | Different connectivity can preserve a molecular formula. End-for-end reversal preserves identity. | Detach a terminal square and snap it to another point. Set the tape and tag. | A valid branched structure matches the commission and its generated name. |

## Scene

Each fabric square is a carbon. Each stitch represents one carbon–carbon bond. Only the connections matter. The editor models structural diagrams of acyclic alkanes.

## Levels

### The long seam

Tutorial (stage 2). Skill: Find a parent chain. ID: `carbon-tailor-l1`.

**Devi says:** You’ve pulled a real seam. Is it the longest?

**Player instruction:** Pull two tabs to straighten a longest carbon chain. Mark its carbon count.

- **Endpoint tabs:** XY / XZ / YZ
- **Parent carbon count:** 3 to 8 in steps of 1

**Starting setup:** Endpoint tabs: XZ; Parent carbon count: 4

**A correct setup:** Endpoint tabs: XY; Parent carbon count: 5

**When it works:** Two plus one plus two makes five.

**Hints, one at a time:**

1. Compare the three arms.
2. Use both arms with two carbons.
3. Pull XY and mark five.

**Another way to picture it:** Lay out two squares on X, two on Y and one on Z. Count the junction just once.

### The reversed tag

Guided exploration (stage 3). Skill: Form a name. ID: `carbon-tailor-l2`.

**Devi says:** The printer numbered the whole run from the loading door.

**Player instruction:** Name this chain using the lower branch number.

- **Start numbering from:** Left / Right
- **Methyl locant:** 1 to 7 in steps of 1
- **Parent name:** butane / pentane / hexane / heptane / octane

**Starting setup:** Start numbering from: Left; Methyl locant: 4; Parent name: pentane

**A correct setup:** Start numbering from: Right; Methyl locant: 2; Parent name: pentane

**When it works:** Four from the left is two from the right.

**Hints, one at a time:**

1. Count the five parent carbons.
2. The branch is next to the right end.
3. Choose Right, two, pentane.

**Another way to picture it:** Run a tape from each end of the same strip. Both point to one attachment.

### Round the corner

Challenge (stage 4). Skill: Find a parent chain. ID: `carbon-tailor-l3`.

**Devi says:** The wall is straight. The longest seam can turn.

**Player instruction:** Pull a longest path and mark the number of carbons it contains.

- **Endpoint tabs:** XY / XZ / YZ
- **Parent carbon count:** 3 to 8 in steps of 1

**Starting setup:** Endpoint tabs: XY; Parent carbon count: 5

**A correct setup:** Endpoint tabs: YZ; Parent carbon count: 6

**When it works:** The parent turns at the junction.

**Hints, one at a time:**

1. Compare the lengths beyond J.
2. Follow three through the centre to two.
3. Pull YZ and mark six.

**Another way to picture it:** Compare the three seams side by side. Every route passes through J just once.

### Seven squares on the table

Challenge (stage 4). Skill: Form a name. ID: `carbon-tailor-l4`.

**Devi says:** I ordered seven squares. Does that settle the parent name?

**Player instruction:** Roll the tape and label the parent with its single methyl branch.

- **Start numbering from:** Left / Right
- **Methyl locant:** 1 to 7 in steps of 1
- **Parent name:** butane / pentane / hexane / heptane / octane

**Starting setup:** Start numbering from: Left; Methyl locant: 3; Parent name: heptane

**A correct setup:** Start numbering from: Left; Methyl locant: 3; Parent name: hexane

**When it works:** Six in the parent and one in the branch.

**Hints, one at a time:**

1. Count only the parent.
2. The two branch readings are three and four.
3. Use Left, three, hexane.

**Another way to picture it:** Separate the six parent squares from the single suspended square.

### The first genuine change

Problem-solving mission (stage 5). Skill: Distinguish chain isomers. ID: `carbon-tailor-l5`.

**Devi says:** The end tab is loose. Put it somewhere that changes the connections.

**Player instruction:** Make 2-methylpentane. Use every square.

- **Attachment socket:** 1 to 5 in steps of 1
- **Start numbering from:** Left / Right
- **Methyl locant:** 1 to 7 in steps of 1

**Starting setup:** Attachment socket: 5; Start numbering from: Left; Methyl locant: 5

**A correct setup:** Attachment socket: 2; Start numbering from: Left; Methyl locant: 2

**When it works:** These two placements give the same name.

**Hints, one at a time:**

1. Use an internal socket.
2. Choose the second square from either end.
3. Use socket two, Left, two.

**Another way to picture it:** Compare the original chain with the new fork. A fork has three stitched neighbours.

### Either short arm

Problem-solving mission (stage 5). Skill: Find a parent chain. ID: `carbon-tailor-l6`.

**Devi says:** The two short tabs are twins.

**Player instruction:** Choose any longest seam and mark its length.

- **Endpoint tabs:** XY / XZ / YZ
- **Parent carbon count:** 3 to 8 in steps of 1

**Starting setup:** Endpoint tabs: YZ; Parent carbon count: 3

**A correct setup:** Endpoint tabs: XY; Parent carbon count: 4

**When it works:** Either twin extends the long arm by the same amount.

**Hints, one at a time:**

1. Include X.
2. The other two arms tie.
3. Pull XY or XZ and set four.

**Another way to picture it:** Hold XY next to XZ. Both share the long arm and include one short arm.

### An exact middle

Advanced mission (stage 6). Skill: Form a name. ID: `carbon-tailor-l7`.

**Devi says:** Do the two ends disagree this time?

**Player instruction:** Name the chain from an end that gives the minimum branch number.

- **Start numbering from:** Left / Right
- **Methyl locant:** 1 to 7 in steps of 1
- **Parent name:** butane / pentane / hexane / heptane / octane

**Starting setup:** Start numbering from: Right; Methyl locant: 3; Parent name: heptane

**A correct setup:** Start numbering from: Left; Methyl locant: 4; Parent name: heptane

**When it works:** Same locant either way.

**Hints, one at a time:**

1. The first square is number one.
2. Three squares sit on each side.
3. Either end gives four, heptane.

**Another way to picture it:** Pair the two outside squares, then the next two and keep going. One square remains in the middle.

### The seven-square show

Final challenge (stage 7). Skill: Distinguish chain isomers. ID: `carbon-tailor-l8`.

**Devi says:** I need one real alternative to heptane. Show me what these seven squares can become.

**Player instruction:** Keep a six-carbon parent. Build and label either single-methyl design. Preserve C₇H₁₆.

- **Attachment socket:** 1 to 6 in steps of 1
- **Start numbering from:** Left / Right
- **Methyl locant:** 1 to 7 in steps of 1

**Starting setup:** Attachment socket: 1; Start numbering from: Left; Methyl locant: 1

**A correct setup:** Attachment socket: 2; Start numbering from: Left; Methyl locant: 2

**When it works:** The branch sits beside the end.

**Hints, one at a time:**

1. Leave both ends available to the parent.
2. Compare the second and third sockets.
3. Use two, Left, two or three, Left, three.

**Another way to picture it:** Line up the nearer ends of both drawings. Compare the second and third sockets.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### The high tab

Challenge (stage 4). Skill: Find a parent chain. ID: `carbon-tailor-r1`.

**Devi says:** The shortest arm points straight.

**Player instruction:** Pull any longest seam and count.

- **Endpoint tabs:** XY / XZ / YZ
- **Parent carbon count:** 3 to 8 in steps of 1

**Starting setup:** Endpoint tabs: YZ; Parent carbon count: 5

**A correct setup:** Endpoint tabs: XZ; Parent carbon count: 6

**When it works:** Six together.

**Hints, one at a time:**

1. Keep Z.
2. Add X and the junction.
3. Use XZ, six.

**Another way to picture it:** Lay out all three arms with their junctions together. Z and X reach furthest.

### The tall hem

Challenge (stage 4). Skill: Form a name. ID: `carbon-tailor-r2`.

**Devi says:** Try the far end.

**Player instruction:** Label the single methyl group and parent.

- **Start numbering from:** Left / Right
- **Methyl locant:** 1 to 7 in steps of 1
- **Parent name:** butane / pentane / hexane / heptane / octane

**Starting setup:** Start numbering from: Left; Methyl locant: 6; Parent name: octane

**A correct setup:** Start numbering from: Right; Methyl locant: 3; Parent name: octane

**When it works:** 3-methyloctane.

**Hints, one at a time:**

1. Keep eight.
2. Count backwards from the right.
3. Use Right, three, octane.

**Another way to picture it:** Read the dotted tape backwards from the right end.

### Spare cloth

Challenge (stage 4). Skill: Distinguish chain isomers. ID: `carbon-tailor-r3`.

**Devi says:** Hang it one step further in.

**Player instruction:** Make 3-methylheptane.

- **Attachment socket:** 1 to 7 in steps of 1
- **Start numbering from:** Left / Right
- **Methyl locant:** 1 to 7 in steps of 1

**Starting setup:** Attachment socket: 2; Start numbering from: Left; Methyl locant: 2

**A correct setup:** Attachment socket: 3; Start numbering from: Left; Methyl locant: 3

**When it works:** Ready.

**Hints, one at a time:**

1. Keep seven in line.
2. Count to the third square.
3. Try three, Left, three.

**Another way to picture it:** Highlight square three from each end. Sockets three and five are a matching pair.

## Bonus mission

Unlocked when every skill is secure.

### The long gallery

Bonus mission (stage 8). Skill: Distinguish chain isomers. ID: `carbon-tailor-bonus`.

**Devi says:** The first two positions are reserved at both ends.

**Player instruction:** Use a branch locant of three or four on an octane parent.

- **Attachment socket:** 1 to 8 in steps of 1
- **Start numbering from:** Left / Right
- **Methyl locant:** 1 to 7 in steps of 1

**Starting setup:** Attachment socket: 6; Start numbering from: Left; Methyl locant: 6

**A correct setup:** Attachment socket: 3; Start numbering from: Left; Methyl locant: 3

**When it works:** Two names for two designs.

**Hints, one at a time:**

1. Keep clear of both ends.
2. Choose between sockets three and six inclusive.
3. Try three, Left, three or four, Left, four.

**Another way to picture it:** Pair each socket with the same position from the opposite end. Ignore the first two pairs.

## Compare endings

**Hang the second banner** · Make the other chemical name. How can you change which carbons are neighbours while keeping the formula?

Which change gives the branch a different neighbourhood and which simply turns the chain round?

## Design your own

This experiment and the ending comparison keep the original result and award no XP.

### Two drawings of one idea

Unscored design challenge. Skill: Distinguish chain isomers. ID: `carbon-tailor-design`.

**Devi says:** Can one name fit two hangers?

**Player instruction:** Make different drawings of the same branched compound. Choose two different sockets, then label both designs.

- **First banner · Attachment socket:** 1 to 6 in steps of 1
- **First banner · Start numbering from:** Left / Right
- **First banner · Methyl locant:** 1 to 7 in steps of 1
- **Second banner · Attachment socket:** 1 to 6 in steps of 1
- **Second banner · Start numbering from:** Left / Right
- **Second banner · Methyl locant:** 1 to 7 in steps of 1

**Starting setup:** First banner · Attachment socket: 2; First banner · Start numbering from: Left; First banner · Methyl locant: 2; Second banner · Attachment socket: 3; Second banner · Start numbering from: Left; Second banner · Methyl locant: 3

**A correct setup:** First banner · Attachment socket: 2; First banner · Start numbering from: Left; First banner · Methyl locant: 2; Second banner · Attachment socket: 5; Second banner · Start numbering from: Right; Second banner · Methyl locant: 2

**When it works:** The second drawing turns to match the first. All the same neighbours meet.

**Hints, one at a time:**

1. Try turning the second design round.
2. Compare each branch from its nearer end.
3. Try Left at socket two and Right at socket five, both labelled two.

**Another way to picture it:** Match the two closer ends and compare the attachment points.

## Feedback for each misconception

- `arms`: Compare the two arms you kept.
- `junction`: Count the junction once.
- `reverse`: Try the other end.
- `count`: Count the attachment square.
- `stem`: Read the parent length.
- `end`: An end socket makes one long unbranched chain. Choose an internal socket.
- `position`: Check the commission’s allowed locants.
- `seam`: The hanging Y arm has one more carbon than Z.
- `tag`: The tag matches your tape. Check the other end.
- `seven`: To collect X too you would have to revisit the junction.
- `loose`: Your stem includes the loose pennant.
- `straight`: That makes an uninterrupted six-carbon chain again.
- `twin`: You have left the longest arm hanging.
- `attachment`: You counted the three squares before the branch. Count the attachment square too.
- `heptane`: The six-carbon parent vanished. We made heptane again.
- `high`: Include the longer of X and Y.
- `hem`: Six is the longer reading.
- `spare`: Compare the attachment with the nearer end.
- `tape`: The tape must give the lower reading.
- `repeat`: Turn one design round. Its branch must occupy a different physical socket.
- `different`: Align the nearer ends. The branches meet different carbon neighbours.

## Rewards and recap

- **Pattern Maker:** finish the mission.
- **Restitched:** solve a level after a test that did not work.
- **Carbon Tailor:** make every skill secure.
- One Embroidered card is collected for each level.

- Trace the longest chain.
- Use the lower branch number.
- Compare connections before declaring a new isomer.
