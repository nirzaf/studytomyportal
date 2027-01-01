# The Field Guide at Lotus Bend

Generated from `../../packages/game-engine/lotus-bend.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Exhibition-building investigation
- **Setting:** The Lotus Bend nature centre, whose field guide is a walk-through display. Several signs have been moved, so one path now ends at both a bat and a bird.
- **Player role:** Curator
- **Guide:** Ari, the exhibition illustrator, with a stack of observation cards and a brass sign kit
- **Mission:** Repair the walk-through field guide so every animal reaches its own display case.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> At Lotus Bend, visitors follow the field guide by choosing a path at each fork. Someone has moved the signs, and an egret and a bat have ended up in one narrow case.
>
> Both have wings. That sign gets us started. What would separate them?
>
> Inspect the cards, walk the paths, then make a working guide of your own.

## Educational mapping

| Skill                    | Learning objective                                                              | Mechanic                                                               | Evidence                                                                       |
| ------------------------ | ------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Classify by backbone     | Use backbone evidence to classify an animal as a vertebrate or an invertebrate. | Lift each anatomy flap and route the card to the V or I drawer.        | Every card reaches the right drawer, even when two animals look alike outside. |
| Follow a dichotomous key | Follow a key one feature at a time to identify an animal.                       | Walk an observer token through two forks and attach the animal’s name. | Both yes-or-no answers and the name agree with the drawing.                    |
| Design and test a key    | Choose questions so that every animal in a group ends at its own case.          | Choose a feature for each of three signposts, then run every card.     | Four occupied cases, one card in each. Any working design counts.              |

## Scene

Eight original, simplified drawings. Spots are outlined discs with a central dot, feathers show individual shafts, a bat’s wing is a plain membrane and a shell has a thick outline, so each feature reads without colour. Anatomy flaps always show a labelled spine or a diagram saying there is no backbone.

## Levels

### Under the wings

Tutorial (stage 2). Skill: Classify by backbone. ID: `lotus-bend-l1`.

**Ari says:** Three visitors fly. Look under the pictures before deciding where they belong.

**Player instruction:** Inspect each card. Send the animals with a backbone to V and the others to I.

- **Fruit bat:** Vertebrate (V) / Invertebrate (I)
- **Moth:** Vertebrate (V) / Invertebrate (I)
- **Spider:** Vertebrate (V) / Invertebrate (I)
- **Egret:** Vertebrate (V) / Invertebrate (I)

**Starting setup:** Fruit bat: Vertebrate (V); Moth: Vertebrate (V); Spider: Vertebrate (V); Egret: Vertebrate (V)

**A correct setup:** Fruit bat: Vertebrate (V); Moth: Invertebrate (I); Spider: Invertebrate (I); Egret: Vertebrate (V)

**When it works:** The bat and egret have backbones. Wing shape alone could have fooled us.

**Hints, one at a time:**

1. Lift the four flaps.
2. Compare the bat with the moth.
3. Keep the bat and egret in V. Move the other two to I.

**Another way to picture it:** All four flaps line up in a row, with the spine position drawn underneath each picture.

### A fork above the pond

Guided exploration (stage 3). Skill: Follow a dichotomous key.

ID: `lotus-bend-l2`.

**Ari says:** Each turn tells you which question to read next.

**Player instruction:** Follow this drawing through both signs. Put its name on the case.

- **Entrance: Does it have wings?:** Yes / No
- **Next sign: Does it have a visible shell?:** Yes / No
- **Name on the case:** Egret / Fruit bat / Tortoise / Skink

**Starting setup:** Entrance: Does it have wings?: No; Next sign: Does it have a visible shell?: Yes; Name on the case: Tortoise

**A correct setup:** Entrance: Does it have wings?: Yes; Next sign: Does it have feathers?: No; Name on the case: Fruit bat

**When it works:** Wings brought us here. The membrane settled it.

**Hints, one at a time:**

1. Read the entrance first.
2. Answer Yes for wings, then inspect feathers.
3. Choose Yes, No and bat.

**Another way to picture it:** The unused half of the drawing folds away, and the two wing surfaces are magnified side by side.

### Shells beside the stairs

Challenge (stage 4). Skill: Classify by backbone. ID: `lotus-bend-l3`.

**Ari says:** Two shells arrived in the same box. Shall we keep their owners together?

**Player instruction:** File all four animals using evidence inside their anatomy flaps.

- **Snail:** Vertebrate (V) / Invertebrate (I)
- **Tortoise:** Vertebrate (V) / Invertebrate (I)
- **Egret:** Vertebrate (V) / Invertebrate (I)
- **Spider:** Vertebrate (V) / Invertebrate (I)

**Starting setup:** Snail: Vertebrate (V); Tortoise: Vertebrate (V); Egret: Invertebrate (I); Spider: Invertebrate (I)

**A correct setup:** Snail: Invertebrate (I); Tortoise: Vertebrate (V); Egret: Vertebrate (V); Spider: Invertebrate (I)

**When it works:** A shell can protect an animal in either group.

**Hints, one at a time:**

1. Find the two shell owners.
2. The tortoise has a spine under its shell.
3. File tortoise and egret in V. The other two go in I.

**Another way to picture it:** Both shell outlines turn see-through, leaving the anatomy labels visible underneath.

### The spotted visitor

Challenge (stage 4). Skill: Follow a dichotomous key.

ID: `lotus-bend-l4`.

**Ari says:** A visitor followed the spots and ended up at a moth. Was that sign on our route?

**Player instruction:** Walk from the entrance and identify the eight-legged visitor.

- **Entrance: Does it have wings?:** Yes / No
- **Next sign: Does it have round spots?:** Yes / No
- **Name on the case:** Moth / Fruit bat / Snail / Spider

**Starting setup:** Entrance: Does it have wings?: Yes; Next sign: Does it have round spots?: Yes; Name on the case: Moth

**A correct setup:** Entrance: Does it have wings?: No; Next sign: Does it have a visible shell?: No; Name on the case: Spider

**When it works:** The spots were real, but this path asked about wings and shell.

**Hints, one at a time:**

1. Read W before D.
2. No wings takes you to H.
3. Answer No twice and label the spider.

**Another way to picture it:** The spots are covered for a moment, and the route from the wings sign to the shell sign is traced in raised lines.

### Four empty cases

Problem-solving mission (stage 5). Skill: Design and test a key.

ID: `lotus-bend-l5`.

**Ari says:** I copied the first sign twice. I think I’ve asked the same question three times!

**Player instruction:** Choose three signs so each animal reaches its own case. Keep two animals on each side of the entrance.

- **Entrance sign:** Wings / Round spots / Feathers / Visible shell
- **Sign on the Yes path:** Wings / Round spots / Feathers / Visible shell
- **Sign on the No path:** Wings / Round spots / Feathers / Visible shell

**Starting setup:** Entrance sign: Wings; Sign on the Yes path: Wings; Sign on the No path: Wings

**A correct setup:** Entrance sign: Wings; Sign on the Yes path: Feathers; Sign on the No path: Visible shell

**When it works:** A good second sign tells us something new.

**Hints, one at a time:**

1. Look for a pair with wings.
2. Compare the two wing surfaces, then the two animals on the ground.
3. Use wings, feathers, shell.

**Another way to picture it:** Each pair is parked beside two enlarged feature cards, with their differences outlined.

### The mixed delivery

Problem-solving mission (stage 5). Skill: Classify by backbone. ID: `lotus-bend-l6`.

**Ari says:** Someone sorted these by how they move. Our science drawers need another rule.

**Player instruction:** Keep the walking symbols on the cards. Sort the animals by backbone.

- **Skink:** Vertebrate (V) / Invertebrate (I)
- **Spider:** Vertebrate (V) / Invertebrate (I)
- **Snail:** Vertebrate (V) / Invertebrate (I)
- **Fruit bat:** Vertebrate (V) / Invertebrate (I)

**Starting setup:** Skink: Invertebrate (I); Spider: Vertebrate (V); Snail: Vertebrate (V); Fruit bat: Invertebrate (I)

**A correct setup:** Skink: Vertebrate (V); Spider: Invertebrate (I); Snail: Invertebrate (I); Fruit bat: Vertebrate (V)

**When it works:** Movement gave us a clue about behaviour. The anatomy flaps answered this question.

**Hints, one at a time:**

1. Ignore the movement strip for this task.
2. Compare the first two flaps.
3. Send skink and bat to V, spider and snail to I.

**Another way to picture it:** The anatomy strip moves above the movement strip, and the labels being tested are highlighted.

### A different entrance

Advanced mission (stage 6). Skill: Follow a dichotomous key.

ID: `lotus-bend-l7`.

**Ari says:** Yesterday’s entrance is now a side sign. Which feature comes first today?

**Player instruction:** Use the new entrance and identify the bird without spots.

- **Entrance: Does it have round spots?:** Yes / No
- **Next sign: Does it have wings?:** Yes / No
- **Name on the case:** Pigeon / Spider / Egret / Fruit bat

**Starting setup:** Entrance: Does it have round spots?: Yes; Next sign: Does it have wings?: Yes; Name on the case: Pigeon

**A correct setup:** Entrance: Does it have round spots?: No; Next sign: Does it have feathers?: Yes; Name on the case: Egret

**When it works:** The questions changed. Our observations still worked.

**Hints, one at a time:**

1. Read the highest sign.
2. No spots leads to the feather sign.
3. Choose No, Yes and egret.

**Another way to picture it:** The two remaining unspotted drawings are shown side by side.

### Opening day

Final challenge (stage 7). Skill: Design and test a key.

ID: `lotus-bend-l8`.

**Ari says:** Two teams drew different guides. Could both teams be right?

**Player instruction:** Make all four cases work. You may use the same second question in two different places.

- **Entrance sign:** Wings / Round spots / Feathers / Visible shell
- **Sign on the Yes path:** Wings / Round spots / Feathers / Visible shell
- **Sign on the No path:** Wings / Round spots / Feathers / Visible shell

**Starting setup:** Entrance sign: Feathers; Sign on the Yes path: Wings; Sign on the No path: Visible shell

**A correct setup:** Entrance sign: Wings; Sign on the Yes path: Round spots; Sign on the No path: Round spots

**When it works:** Two different first questions. Four unmistakable endings.

**Hints, one at a time:**

1. Find two animals with spots.
2. Does each of those have wings? Check the other pair as well.
3. Try spots first and wings at both forks.

**Another way to picture it:** A two-by-two sorting mat is labelled wings present or absent across the top, and spots present or absent down the side.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Balcony

Challenge (stage 4). Skill: Classify by backbone. ID: `lotus-bend-r1`.

**Ari says:** The winged visitors have arrived.

**Player instruction:** Sort moth, pigeon, spider and skink by the anatomy flaps.

- **Moth:** Vertebrate (V) / Invertebrate (I)
- **Pigeon:** Vertebrate (V) / Invertebrate (I)
- **Spider:** Vertebrate (V) / Invertebrate (I)
- **Skink:** Vertebrate (V) / Invertebrate (I)

**Starting setup:** Moth: Vertebrate (V); Pigeon: Invertebrate (I); Spider: Invertebrate (I); Skink: Vertebrate (V)

**A correct setup:** Moth: Invertebrate (I); Pigeon: Vertebrate (V); Spider: Invertebrate (I); Skink: Vertebrate (V)

**When it works:** A wing can belong to either group.

**Hints, one at a time:**

1. Inspect the backs.
2. Compare pigeon with moth.
3. Put pigeon and skink in V.

**Another way to picture it:** The back outlines of the moth and the pigeon are laid over each other.

### Garden roof

Challenge (stage 4). Skill: Follow a dichotomous key.

ID: `lotus-bend-r2`.

**Ari says:** The new guest left a spiral print.

**Player instruction:** Trace the spotted drawing with a spiral shell.

- **Entrance: Does it have round spots?:** Yes / No
- **Next sign: Does it have wings?:** Yes / No
- **Name on the case:** Snail / Moth / Fruit bat / Skink

**Starting setup:** Entrance: Does it have round spots?: No; Next sign: Does it have wings?: No; Name on the case: Skink

**A correct setup:** Entrance: Does it have round spots?: Yes; Next sign: Does it have a visible shell?: Yes; Name on the case: Snail

**When it works:** The shell separated them.

**Hints, one at a time:**

1. Look for the discs.
2. Now inspect the spiral.
3. Take Yes twice and choose snail.

**Another way to picture it:** The two spotted cards are zoomed in side by side.

### The bird table

Challenge (stage 4). Skill: Design and test a key.

ID: `lotus-bend-r3`.

**Ari says:** More than one question may work.

**Player instruction:** Separate egret, pigeon, skink and spider.

- **Entrance sign:** Wings / Round spots / Feathers / Visible shell
- **Sign on the Yes path:** Wings / Round spots / Feathers / Visible shell
- **Sign on the No path:** Wings / Round spots / Feathers / Visible shell

**Starting setup:** Entrance sign: Visible shell; Sign on the Yes path: Visible shell; Sign on the No path: Visible shell

**A correct setup:** Entrance sign: Feathers; Sign on the Yes path: Round spots; Sign on the No path: Round spots

**When it works:** Different signs can separate the same pair.

**Hints, one at a time:**

1. Look at the bird pair.
2. One bird has spots.
3. Use feathers, spots, spots.

**Another way to picture it:** The sets of winged and feathered cards are compared side by side.

## Bonus mission

Unlocked when every skill is secure.

### The veranda

Bonus mission (stage 8). Skill: Design and test a key.

ID: `lotus-bend-bonus`.

**Ari says:** Try a different pair of tests.

**Player instruction:** Separate moth, pigeon, tortoise and snail.

- **Entrance sign:** Wings / Round spots / Feathers / Visible shell
- **Sign on the Yes path:** Wings / Round spots / Feathers / Visible shell
- **Sign on the No path:** Wings / Round spots / Feathers / Visible shell

**Starting setup:** Entrance sign: Wings; Sign on the Yes path: Round spots; Sign on the No path: Round spots

**A correct setup:** Entrance sign: Visible shell; Sign on the Yes path: Round spots; Sign on the No path: Feathers

**When it works:** Every visitor has a route.

**Hints, one at a time:**

1. Look for two shells.
2. Only one shell has spots.
3. Use shell, spots, feathers.

**Another way to picture it:** The two wing surfaces and the two shells are enlarged.

## Feedback for each misconception

- `drawer-flap`: Open this flap. Is a backbone shown?
- `walk-fork`: Read the feature at this fork, and answer only that question.
- `walk-name`: Check the picture in the case you reached.
- `signs-split`: The entrance must send two animals down each path. Count how many went each way.
- `signs-pair`: Two animals still share a case. Find a difference between these two.
- `lotus-l1-moth`: Its body has a firm outer covering. Can you see a chain of vertebrae?
- `lotus-l1-bat`: Follow the highlighted line from the head along the back.
- `lotus-l2-path`: The shell sign belongs to the other path.
- `lotus-l2-feathers`: Look for a feather shaft on the wing. A membrane stretches between the fingers.
- `lotus-l3-shells`: Open the first two flaps side by side. Only one shows a backbone.
- `lotus-l3-egret`: Look past its long legs and trace the neck into the body.
- `lotus-l4-entrance`: The first sign asks about wings. Count only the feature it names.
- `lotus-l4-snail`: The snail shares the spots. Compare the shell outlines.
- `lotus-l5-spots`: None of these drawings has spots. All four went one way.
- `lotus-l5-repeat`: They have already answered that question together. Find one feature they don’t share.
- `lotus-l6-walkers`: They both walk. Compare the structures along their backs.
- `lotus-l6-snail`: A spiral shell is outside. Inspect the diagram inside.
- `lotus-l7-spots`: The wings are visible. The entrance is asking about round spots today.
- `lotus-l7-bat`: The wing surface shows individual feathers.
- `lotus-l8-absent`: No card here shows that feature. Inspect the group before choosing a sign.
- `lotus-r1-wings`: Two wing types, two different diagrams.
- `lotus-r2-moth`: Both have spots. Which has a shell?
- `lotus-r3-birds`: Look for the two feathered cards.
- `lotus-bonus-wings`: Compare their wing coverings.

## Rewards and recap

- **Exhibition Curator:** finish the mission.
- **Sign Repairer:** solve a level after a test that did not work.
- **Key Designer:** make every skill secure.
- One stamp is collected for each level.

- Use backbone evidence for the two animal groups. Wings or a shell alone cannot decide.
- Follow one feature at a time: each answer tells you which question to read next.
- Test every ending with every card. More than one key can work.
