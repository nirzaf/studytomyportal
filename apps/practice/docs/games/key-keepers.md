# The Key Keepers

Generated from `../../packages/game-engine/key-keepers.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Sorting puzzle and simulation
- **Setting:** A small nature museum on the night before it opens, with every display mixed up.
- **Player role:** Junior museum keeper
- **Guide:** Quill, a careful porcupine who looks after the museum
- **Mission:** Sort every display using features you can observe.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Hello, I’m Quill. The museum opens tomorrow, and somebody has mixed up all our displays!
>
> Scientists sort living things by features that anyone can see and check.
>
> Help me set the sorting net, write the labels and build keys that never get stuck.

## Educational mapping

| Skill                   | Learning objective                                              | Mechanic                                                               | Evidence                                           |
| ----------------------- | --------------------------------------------------------------- | ---------------------------------------------------------------------- | -------------------------------------------------- |
| Group by features       | Group living things using shared observable features.           | Set the features on a sorting net, then see which animals it collects. | The net collects the whole group and nothing else. |
| Recognise animal groups | Distinguish vertebrate classes and common invertebrates.        | Complete a museum label with a backbone check, a clue and a group.     | Chooses a clue that really decides the group.      |
| Build a key             | Use and construct simple branching keys for plants and animals. | Put yes-or-no questions at each branch and send the exhibits through.  | Every living thing reaches a tray of its own.      |

## Scene

Each animal is drawn from its real features, such as its legs, wings and body covering, so the picture always matches the rules. The net highlights what it collects. The key shows each path ending in a tray.

## Levels

### The insect case

Tutorial (stage 2). Skill: Group by features. ID: `kk-tutorial`.

**Quill says:** This case is for the bee and the ant. My net picks up any animal that matches its settings.

**Player instruction:** Set the net so it collects only the bee and the ant.

- **Backbone inside:** Yes / No
- **Number of legs:** None / Two / Four / Six / Eight / Any number
- **Wings:** With or without / Has wings / No wings

**Starting setup:** Backbone inside: Yes; Number of legs: Any number; Wings: With or without

**A correct setup:** Backbone inside: No; Number of legs: Six; Wings: With or without

**When it works:** Just the insects! They share six legs and no backbone.

**Hints, one at a time:**

1. What do a bee and an ant have in common? Count their legs.
2. Insects do not have a backbone inside.
3. One has wings and one does not, so wings cannot be your rule.

**Another way to picture it:** Think of a club with rules on the door. Both insects must pass every rule.

### The first key

Guided exploration (stage 3). Skill: Build a key.

ID: `kk-guided`.

**Quill says:** A key asks one question at a time. Each question splits the group into Yes and No.

**Player instruction:** Choose two questions so the robin, frog and bee each get their own tray. The second question is for the No group.

- **First question:** Is it pretty? / Does it have feathers? / Does it have a backbone? / Does it have a hard outer shell?
- **Question for the No group:** Is it pretty? / Does it have feathers? / Does it have a backbone? / Does it have a hard outer shell?

**Starting setup:** First question: Is it pretty?; Question for the No group: Does it have a hard outer shell?

**A correct setup:** First question: Does it have feathers?; Question for the No group: Does it have a backbone?

**When it works:** Three animals, three trays. Each one followed a single path.

**Hints, one at a time:**

1. Your first question should send just one animal down the Yes path.
2. If the robin leaves first, you still need to split the frog and the bee.
3. Only one of the frog and the bee has a backbone.

**Another way to picture it:** Picture a path that forks. At each fork, everyone must know which way to walk.

### A damp visitor

Challenge (stage 4). Skill: Recognise animal groups. ID: `kk-label-1`.

**Quill says:** This frog hopped in from the pond. Its label is blank.

**Player instruction:** Complete the frog’s label. Choose the clue that best decides its group.

- **Backbone inside:** Yes / No
- **Best clue:** Feathers / Fur / Dry scales, and it breathes air / Smooth, moist skin / Six legs / A hard outer shell / It can move
- **Group:** Bird / Mammal / Reptile / Amphibian / Insect / Another invertebrate

**Starting setup:** Backbone inside: No; Best clue: It can move; Group: Reptile

**A correct setup:** Backbone inside: Yes; Best clue: Smooth, moist skin; Group: Amphibian

**When it works:** Correct! A backbone and smooth, moist skin tell us the frog is an amphibian.

**Hints, one at a time:**

1. A frog has bones inside its body.
2. Look at its skin. Is it dry and scaly, or smooth and moist?
3. Animals with a backbone and moist skin that start life in water are amphibians.

**Another way to picture it:** Imagine touching it gently. A snake feels dry. A frog feels damp.

### The flying backbones

Challenge (stage 4). Skill: Group by features. ID: `kk-net-2`.

**Quill says:** I want one display of animals that have wings and a backbone.

**Player instruction:** Set the net to collect only the robin and the bat.

- **Backbone inside:** Yes / No
- **Number of legs:** None / Two / Four / Six / Eight / Any number
- **Wings:** With or without / Has wings / No wings

**Starting setup:** Backbone inside: No; Number of legs: Any number; Wings: With or without

**A correct setup:** Backbone inside: Yes; Number of legs: Any number; Wings: Has wings

**When it works:** You used features together. Wings alone would have caught the bee as well.

**Hints, one at a time:**

1. The bee has wings too. What makes it different from the robin and the bat?
2. Birds and bats both have bones inside.
3. You need two rules at once: one for the backbone and one for the wings.

**Another way to picture it:** Use two sieves, one after the other. The first keeps backbones. The second keeps wings.

### Four in a box

Challenge (stage 4). Skill: Build a key.

ID: `kk-key-2`.

**Quill says:** Four animals arrived in one box. This key has a second question on both sides.

**Player instruction:** Choose three questions so all four animals get their own tray.

- **First question:** Does it have a backbone? / Does it have a hard outer shell? / Is it pretty? / Does it have feathers? / Does it make its own food in green leaves?
- **Question for the Yes group:** Does it have a backbone? / Does it have a hard outer shell? / Is it pretty? / Does it have feathers? / Does it make its own food in green leaves?
- **Question for the No group:** Does it have a backbone? / Does it have a hard outer shell? / Is it pretty? / Does it have feathers? / Does it make its own food in green leaves?

**Starting setup:** First question: Is it pretty?; Question for the Yes group: Does it make its own food in green leaves?; Question for the No group: Does it make its own food in green leaves?

**A correct setup:** First question: Does it have a backbone?; Question for the Yes group: Does it have feathers?; Question for the No group: Does it have a hard outer shell?

**When it works:** A tidy key! Pairs first, then one question for each pair.

**Hints, one at a time:**

1. Try to split the four into two pairs first.
2. Two of them have a backbone and two do not.
3. Now find one question that splits each pair.

**Another way to picture it:** It’s like halving. Four becomes two and two, then each two becomes one and one.

### No legs, no backbone

Problem-solving mission (stage 5). Skill: Group by features. ID: `kk-net-3`.

**Quill says:** A visitor asked for “animals with no legs”. My net keeps catching a snake as well!

**Player instruction:** Collect only the snail and the worm.

- **Backbone inside:** Yes / No
- **Number of legs:** None / Two / Four / Six / Eight / Any number
- **Wings:** With or without / Has wings / No wings

**Starting setup:** Backbone inside: Yes; Number of legs: Any number; Wings: With or without

**A correct setup:** Backbone inside: No; Number of legs: None; Wings: With or without

**When it works:** You left out the snake because it has a backbone. Hundreds of tiny bones, in fact!

**Hints, one at a time:**

1. The snake, snail and worm all have no legs.
2. Which of those three has a backbone inside?
3. The ant has no backbone either, so you need the leg rule too.

**Another way to picture it:** A snake is bendy, but it is bendy like a chain. It has lots of small bones joined together.

### The night flyer

Advanced mission (stage 6). Skill: Recognise animal groups. ID: `kk-label-2`.

**Quill says:** An old label says this bat is a bird, because it flies. Hmm. Let’s look closer.

**Player instruction:** Complete the bat’s label using the best clue.

- **Backbone inside:** Yes / No
- **Best clue:** Feathers / Fur / Dry scales, and it breathes air / Smooth, moist skin / Six legs / A hard outer shell / It can move
- **Group:** Bird / Mammal / Reptile / Amphibian / Insect / Another invertebrate

**Starting setup:** Backbone inside: No; Best clue: It can move; Group: Bird

**A correct setup:** Backbone inside: Yes; Best clue: Fur; Group: Mammal

**When it works:** The bat is a mammal. It has fur, and it feeds its young on milk.

**Hints, one at a time:**

1. Lots of animals fly: bees, birds and bats. Flying does not decide the group.
2. What covers the bat’s body?
3. Animals with a backbone and fur are mammals.

**Another way to picture it:** A plane flies too, but it isn’t a bird. Look at the body, not at what it does.

### The grand entrance

Final challenge (stage 7). Skill: Build a key.

ID: `kk-final`.

**Quill says:** The last display has a plant in it as well as animals. Build the key for the front door!

**Player instruction:** Choose three questions so the robin, frog, bee and fern all get their own tray.

- **First question:** Is it pretty? / Does it have a backbone? / Does it have a hard outer shell? / Does it make its own food in green leaves? / Does it have smooth, moist skin?
- **Question for the Yes group:** Is it pretty? / Does it have a backbone? / Does it have a hard outer shell? / Does it make its own food in green leaves? / Does it have smooth, moist skin?
- **Question for the No group:** Is it pretty? / Does it have a backbone? / Does it have a hard outer shell? / Does it make its own food in green leaves? / Does it have smooth, moist skin?

**Starting setup:** First question: Is it pretty?; Question for the Yes group: Does it have a hard outer shell?; Question for the No group: Does it have a hard outer shell?

**A correct setup:** First question: Does it have a backbone?; Question for the Yes group: Does it have smooth, moist skin?; Question for the No group: Does it make its own food in green leaves?

**When it works:** Every living thing has its own place. The museum is ready to open!

**Hints, one at a time:**

1. You could split them into two pairs, with a backbone and without.
2. The bee and the fern have no backbone. Which one makes its own food?
3. For the robin and the frog, look at what covers the body.

**Another way to picture it:** Follow one animal at a time with your finger. Does its path end with nobody else in the tray?

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Four-legged backbones

Challenge (stage 4). Skill: Group by features. ID: `kk-observe-review`.

**Quill says:** Let’s practise with the net again. This case is for the frog and the lizard.

**Player instruction:** Collect only the frog and the lizard.

- **Backbone inside:** Yes / No
- **Number of legs:** None / Two / Four / Six / Eight / Any number
- **Wings:** With or without / Has wings / No wings

**Starting setup:** Backbone inside: No; Number of legs: Any number; Wings: With or without

**A correct setup:** Backbone inside: Yes; Number of legs: Four; Wings: With or without

**When it works:** Both have a backbone and four legs. That’s a shared feature.

**Hints, one at a time:**

1. Count the legs on the frog and on the lizard.
2. The robin has a backbone, but a different number of legs.
3. Set the backbone rule and the leg rule.

**Another way to picture it:** Say the rule out loud: “It must have… and it must have…”.

### The armoured walker

Challenge (stage 4). Skill: Recognise animal groups. ID: `kk-groups-review`.

**Quill says:** Tap tap! This crab feels hard, but where is the hard part?

**Player instruction:** Complete the crab’s label.

- **Backbone inside:** Yes / No
- **Best clue:** Feathers / Fur / Dry scales, and it breathes air / Smooth, moist skin / Six legs / A hard outer shell / It can move
- **Group:** Bird / Mammal / Reptile / Amphibian / Insect / Another invertebrate

**Starting setup:** Backbone inside: Yes; Best clue: It can move; Group: Reptile

**A correct setup:** Backbone inside: No; Best clue: A hard outer shell; Group: Another invertebrate

**When it works:** Yes! The crab is an invertebrate. Its shell is outside, and it has no backbone.

**Hints, one at a time:**

1. The hard part is on the outside of a crab.
2. A shell is not a backbone. A backbone is inside the body.
3. It has ten legs, so it is not an insect.

**Another way to picture it:** A shell is like a suit of armour. A backbone is like a tent pole inside.

### A small key

Challenge (stage 4). Skill: Build a key.

ID: `kk-keys-review`.

**Quill says:** Let’s build one more small key together. The second question is for the No group.

**Player instruction:** Choose two questions so the fern, penguin and spider get their own trays.

- **First question:** Is it pretty? / Does it make its own food in green leaves? / Does it have feathers? / Does it have a hard outer shell? / Does it have smooth, moist skin?
- **Question for the No group:** Is it pretty? / Does it make its own food in green leaves? / Does it have feathers? / Does it have a hard outer shell? / Does it have smooth, moist skin?

**Starting setup:** First question: Is it pretty?; Question for the No group: Does it have a hard outer shell?

**A correct setup:** First question: Does it make its own food in green leaves?; Question for the No group: Does it have feathers?

**When it works:** Every path ends with one living thing. That’s a good key.

**Hints, one at a time:**

1. One of these three is a plant.
2. Pick a first question that only one of them answers Yes to.
3. Then split the two that are left.

**Another way to picture it:** Take one out, then compare the two that are left.

## Bonus mission

Unlocked when every skill is secure.

### The greenhouse door

Bonus mission (stage 8). Skill: Build a key.

ID: `kk-bonus`.

**Quill says:** A bonus key with two plants! A daisy makes flowers. A fern makes spores instead.

**Player instruction:** Choose three questions so the daisy, fern, snail and trout all get their own tray.

- **First question:** Is it pretty? / Does it make its own food in green leaves? / Does it grow flowers? / Does it have a backbone? / Does it have fur?
- **Question for the Yes group:** Is it pretty? / Does it make its own food in green leaves? / Does it grow flowers? / Does it have a backbone? / Does it have fur?
- **Question for the No group:** Is it pretty? / Does it make its own food in green leaves? / Does it grow flowers? / Does it have a backbone? / Does it have fur?

**Starting setup:** First question: Is it pretty?; Question for the Yes group: Does it have fur?; Question for the No group: Does it have fur?

**A correct setup:** First question: Does it make its own food in green leaves?; Question for the Yes group: Does it grow flowers?; Question for the No group: Does it have a backbone?

**When it works:** Superb! Plants can go through a key just like animals.

**Hints, one at a time:**

1. Split plants from animals first, or look for another way to make pairs.
2. Only one of the two plants grows flowers.
3. Only one of the two animals has a backbone.

**Another way to picture it:** Make two teams of two. Then find one difference inside each team.

## Feedback for each misconception

- `opinion`: “Is it pretty?” is an opinion, so people could answer it differently. A key needs questions that anyone can check by looking.
- `no-split`: Everything gave the same answer to your first question, so the group did not split. Try a feature that some of them have and some do not.
- `still-together`: Two living things ended up in the same tray. Find a question that gives them different answers.
- `net-empty`: The net is empty. No animal here matches all your rules at once. Check each rule against the animals you want.
- `net-extra`: The net caught an extra animal. Which feature does it not share with the others?
- `net-missed`: The net missed an animal that belongs in this case. One of your rules may be too strict.
- `backbone`: Check the backbone again. A backbone is a row of bones inside the body. A hard shell on the outside is something different.
- `clue`: That clue does not decide the group for this animal. Look at what covers its body or how many legs it has.
- `class`: Your clue is a good one, but it points to a different group. Which group has that feature?

## Rewards and recap

- **Museum Keeper:** finish the mission.
- **Look-again Detective:** solve a level after a test that did not work.
- **Master of Keys:** make every skill secure.
- One brass key is collected for each level.

- Scientists group living things by features that anyone can observe.
- Vertebrates have a backbone inside. Invertebrates, such as crabs and snails, do not.
- A good key asks clear yes-or-no questions until each living thing has its own path.
