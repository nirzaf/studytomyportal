# Meadow Web Keepers

Generated from `../../packages/game-engine/meadow-web.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Ecosystem simulation
- **Setting:** Bramble Meadow, with a pond, an oak tree and a hedge full of berries.
- **Player role:** Meadow keeper
- **Guide:** Bramble, a watchful hedgehog who knows everyone in the meadow
- **Mission:** Rebuild the meadow’s food web and keep it in balance.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Shh, tread softly. I’m Bramble, and this is my meadow.
>
> Everything here is linked by food. Energy starts with the Sun and passes along.
>
> Build the food chains, learn who eats what and work out what happens when something changes.

## Educational mapping

| Skill              | Learning objective                                                            | Mechanic                                                                    | Evidence                                                     |
| ------------------ | ----------------------------------------------------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Build food chains  | Construct and interpret food chains and simple food webs.                     | Place living things in a chain, then send energy along the arrows.          | Every arrow points from the food to the animal that eats it. |
| Name feeding roles | Define producer, consumer, herbivore, carnivore, omnivore, predator and prey. | Read the arrows around an animal and complete its card.                     | Uses the arrows to work out diet and hunting roles.          |
| Predict changes    | Predict how changes in food availability affect population sizes.             | Set whether each population goes up, down or stays the same after a change. | Predicts the effect on food and on eaters.                   |

## Scene

Living things are shown as picture cards joined by arrows. Arrows light up when energy can flow. Population bars grow or shrink to show a prediction.

## Levels

### Breakfast in the clover

Tutorial (stage 2). Skill: Build food chains. ID: `mw-tutorial`.

**Bramble says:** A food chain shows where energy goes. The Sun’s light starts it all.

**Player instruction:** Fill the three places so energy can flow along the arrows.

- **First place:** Clover / Snail / Thrush
- **Second place:** Clover / Snail / Thrush
- **Third place:** Clover / Snail / Thrush

**Starting setup:** First place: Thrush; Second place: Snail; Third place: Clover

**A correct setup:** First place: Clover; Second place: Snail; Third place: Thrush

**When it works:** The energy flowed all the way! Clover, then snail, then thrush.

**Hints, one at a time:**

1. Start with something that makes its own food using light.
2. An arrow means “is eaten by”.
3. Clover is eaten by a snail. What eats the snail?

**Another way to picture it:** Say it aloud: “…is eaten by…, which is eaten by…”. Does it make sense?

### The rabbit’s card

Guided exploration (stage 3). Skill: Name feeding roles. ID: `mw-guided`.

**Bramble says:** Everyone in the meadow gets a card. Follow the arrows into and out of the rabbit.

**Player instruction:** Complete the rabbit’s card.

- **What the rabbit eats:** Only plants (herbivore) / Only animals (carnivore) / Plants and animals (omnivore)
- **The rabbit is:** A predator / Prey / Both predator and prey

**Starting setup:** What the rabbit eats: Plants and animals (omnivore); The rabbit is: A predator

**A correct setup:** What the rabbit eats: Only plants (herbivore); The rabbit is: Prey

**When it works:** The rabbit is a herbivore, because it eats only plants. It is also prey.

**Hints, one at a time:**

1. Arrows going into the rabbit come from its food.
2. Are clover and grass plants or animals?
3. An arrow goes from the rabbit to the hawk. That means the hawk eats it.

**Another way to picture it:** Pretend you are the rabbit. What is on your plate? Who are you hiding from?

### Up in the oak

Challenge (stage 4). Skill: Build food chains. ID: `mw-chain-2`.

**Bramble says:** There’s a busy chain in my oak tree, with four links this time.

**Player instruction:** Fill all four places so energy can flow to the hawk.

- **First place:** Oak leaves / Caterpillar / Blue tit / Hawk
- **Second place:** Oak leaves / Caterpillar / Blue tit / Hawk
- **Third place:** Oak leaves / Caterpillar / Blue tit / Hawk
- **Fourth place:** Oak leaves / Caterpillar / Blue tit / Hawk

**Starting setup:** First place: Hawk; Second place: Blue tit; Third place: Caterpillar; Fourth place: Oak leaves

**A correct setup:** First place: Oak leaves; Second place: Caterpillar; Third place: Blue tit; Fourth place: Hawk

**When it works:** Energy flows from the leaves right up to the hawk.

**Hints, one at a time:**

1. Which one is part of a plant?
2. Something small munches oak leaves.
3. Oak leaves, caterpillar, then a small bird, then a bigger one.

**Another way to picture it:** Think of a queue. Each one is holding hands with its food on one side and its eater on the other.

### The empty pond

Challenge (stage 4). Skill: Predict changes. ID: `mw-predict-1`.

**Bramble says:** Oh dear. An illness has taken all the tadpoles. What will happen next?

**Player instruction:** In this pond, tadpoles are the only animals that eat pondweed, and larvae eat only tadpoles. Predict what happens to each.

- **Pondweed:** Goes up / Stays the same / Goes down
- **Dragonfly larva:** Goes up / Stays the same / Goes down

**Starting setup:** Pondweed: Stays the same; Dragonfly larva: Stays the same

**A correct setup:** Pondweed: Goes up; Dragonfly larva: Goes down

**When it works:** Good thinking. Pondweed can spread, and the larvae go hungry.

**Hints, one at a time:**

1. Who was eating the pondweed?
2. With fewer animals eating it, what can the pondweed do?
3. The dragonfly larvae have lost their food.

**Another way to picture it:** Look both ways from the gap. What used to be eaten by it? What used to eat it?

### The thrush’s card

Challenge (stage 4). Skill: Name feeding roles. ID: `mw-role-2`.

**Bramble says:** The thrush is an interesting bird. Look at all the arrows around it.

**Player instruction:** Complete the thrush’s card.

- **What the thrush eats:** Only plants (herbivore) / Only animals (carnivore) / Plants and animals (omnivore)
- **The thrush is:** A predator / Prey / Both predator and prey

**Starting setup:** What the thrush eats: Only plants (herbivore); The thrush is: Prey

**A correct setup:** What the thrush eats: Plants and animals (omnivore); The thrush is: Both predator and prey

**When it works:** The thrush is an omnivore. It is a predator of snails and prey for hawks.

**Hints, one at a time:**

1. Follow the arrows into the thrush. How many foods does it have?
2. Berries come from a plant. A snail is an animal.
3. It hunts snails, and a hawk hunts it.

**Another way to picture it:** You can have two jobs at once. You might be a pupil at school and a goalkeeper at the park.

### The dry spring

Problem-solving mission (stage 5). Skill: Predict changes. ID: `mw-predict-2`.

**Bramble says:** It hasn’t rained for weeks, and all the clover has died.

**Player instruction:** Here, snails eat only clover, thrushes eat only snails and hawks eat only thrushes. Predict each population.

- **Snail:** Goes up / Stays the same / Goes down
- **Thrush:** Goes up / Stays the same / Goes down
- **Hawk:** Goes up / Stays the same / Goes down

**Starting setup:** Snail: Goes up; Thrush: Stays the same; Hawk: Stays the same

**A correct setup:** Snail: Goes down; Thrush: Goes down; Hawk: Goes down

**When it works:** Yes. Losing the producer affects every animal in this chain.

**Hints, one at a time:**

1. Who loses their food first?
2. If there are fewer snails, what about the thrush?
3. Keep going along the chain. Each eater depends on the one before.

**Another way to picture it:** Think of a tower of blocks. What happens if you take away the bottom one?

### Hawk and fox

Advanced mission (stage 6). Skill: Name feeding roles. ID: `mw-role-3`.

**Bramble says:** Two hunters share this meadow. Their cards are not quite the same.

**Player instruction:** Complete a card for the hawk and a card for the fox.

- **What the hawk eats:** Only plants (herbivore) / Only animals (carnivore) / Plants and animals (omnivore)
- **The hawk is:** A predator / Prey / Both predator and prey
- **What the fox eats:** Only plants (herbivore) / Only animals (carnivore) / Plants and animals (omnivore)
- **The fox is:** A predator / Prey / Both predator and prey

**Starting setup:** What the hawk eats: Plants and animals (omnivore); The hawk is: Prey; What the fox eats: Only animals (carnivore); The fox is: Both predator and prey

**A correct setup:** What the hawk eats: Only animals (carnivore); The hawk is: A predator; What the fox eats: Plants and animals (omnivore); The fox is: A predator

**When it works:** Both are predators. The hawk is a carnivore and the fox is an omnivore.

**Hints, one at a time:**

1. List the foods for one animal at a time.
2. The fox has an arrow from a rabbit and an arrow from berries.
3. Nothing in this web eats the hawk or the fox.

**Another way to picture it:** Make two plates. Put the hawk’s food on one and the fox’s food on the other.

### The meadow pond

Final challenge (stage 7). Skill: Build food chains. ID: `mw-final`.

**Bramble says:** One chain left! Some visitors from the wood have wandered into the list as well.

**Player instruction:** Choose the four living things that make a pond food chain, and put them in order.

- **First place:** Heron / Tadpole / Oak leaves / Pondweed / Dragonfly larva
- **Second place:** Heron / Tadpole / Oak leaves / Pondweed / Dragonfly larva
- **Third place:** Heron / Tadpole / Oak leaves / Pondweed / Dragonfly larva
- **Fourth place:** Heron / Tadpole / Oak leaves / Pondweed / Dragonfly larva

**Starting setup:** First place: Heron; Second place: Oak leaves; Third place: Tadpole; Fourth place: Pondweed

**A correct setup:** First place: Pondweed; Second place: Tadpole; Third place: Dragonfly larva; Fourth place: Heron

**When it works:** The pond is alive again, and the whole meadow is in balance!

**Hints, one at a time:**

1. Start with a plant that grows in water.
2. What nibbles pondweed when it is young?
3. The heron stands at the end of the chain.

**Another way to picture it:** First throw out anyone who does not live in or by the pond. Then line up the rest.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### The rabbit chain

Challenge (stage 4). Skill: Build food chains. ID: `mw-chains-review`.

**Bramble says:** Let’s build one more chain together.

**Player instruction:** Fill the three places so energy can flow.

- **First place:** Hawk / Grass / Rabbit
- **Second place:** Hawk / Grass / Rabbit
- **Third place:** Hawk / Grass / Rabbit

**Starting setup:** First place: Hawk; Second place: Rabbit; Third place: Grass

**A correct setup:** First place: Grass; Second place: Rabbit; Third place: Hawk

**When it works:** Grass is eaten by the rabbit, and the rabbit is eaten by the hawk.

**Hints, one at a time:**

1. Begin with the plant.
2. Who eats grass?
3. Who hunts the rabbit?

**Another way to picture it:** Follow the energy, like passing a parcel. The plant holds it first.

### The blue tit’s card

Challenge (stage 4). Skill: Name feeding roles. ID: `mw-roles-review`.

**Bramble says:** Here’s another card to fill in. Use the arrows to help you.

**Player instruction:** Complete the blue tit’s card for this web.

- **What the blue tit eats:** Only plants (herbivore) / Only animals (carnivore) / Plants and animals (omnivore)
- **The blue tit is:** A predator / Prey / Both predator and prey

**Starting setup:** What the blue tit eats: Only plants (herbivore); The blue tit is: Prey

**A correct setup:** What the blue tit eats: Only animals (carnivore); The blue tit is: Both predator and prey

**When it works:** In this web, the blue tit eats only animals. It is a predator and also prey.

**Hints, one at a time:**

1. Which arrow goes into the blue tit?
2. A caterpillar is an animal.
3. The hawk hunts the blue tit, and the blue tit hunts caterpillars.

**Another way to picture it:** Point to its food with one hand and its hunter with the other.

### No caterpillars

Challenge (stage 4). Skill: Predict changes. ID: `mw-changes-review`.

**Bramble says:** It has been a bad year for caterpillars. There are hardly any left.

**Player instruction:** Here, only caterpillars eat the oak leaves, and blue tits eat only caterpillars. Predict each one.

- **Oak leaves:** Goes up / Stays the same / Goes down
- **Blue tit:** Goes up / Stays the same / Goes down

**Starting setup:** Oak leaves: Goes down; Blue tit: Goes up

**A correct setup:** Oak leaves: Goes up; Blue tit: Goes down

**When it works:** More leaves are left on the tree, and there are fewer blue tits.

**Hints, one at a time:**

1. Who was eating the leaves?
2. What do the blue tits eat now?
3. One goes up and one goes down.

**Another way to picture it:** Think about before and after. Who has more food now? Who has less?

## Bonus mission

Unlocked when every skill is secure.

### The berry feast

Bonus mission (stage 8). Skill: Predict changes. ID: `mw-bonus`.

**Bramble says:** A tricky one. The rabbits have moved away, but the hedge is heavy with berries.

**Player instruction:** Only rabbits eat the grass here. Hawks eat only rabbits. Foxes can eat all the berries they need. Predict each one.

- **Grass:** Goes up / Stays the same / Goes down
- **Hawk:** Goes up / Stays the same / Goes down
- **Fox:** Goes up / Stays the same / Goes down

**Starting setup:** Grass: Stays the same; Hawk: Stays the same; Fox: Goes down

**A correct setup:** Grass: Goes up; Hawk: Goes down; Fox: Stays the same

**When it works:** Brilliant. An animal with another food source can cope better with a change.

**Hints, one at a time:**

1. Nobody is eating the grass now.
2. The hawk has only one food in this web.
3. The fox still has plenty to eat, so its numbers need not change.

**Another way to picture it:** If your favourite sandwich ran out, you’d be fine if there was something else for lunch.

## Feedback for each misconception

- `starts-with-animal`: This chain starts with an animal. Energy comes in from the Sun, so the first link must be a plant that makes its own food.
- `backwards`: One arrow is the wrong way round. It should point from the food to the animal that eats it.
- `not-food`: Two neighbours in your chain do not eat each other here. Read each arrow as “is eaten by” to find the gap.
- `diet`: Look at the arrows going into the animal again. They come from everything it eats. Are those foods plants, animals or both?
- `hunt`: Check both directions. Arrows in show what it eats. Arrows out show who eats it.
- `food-lost`: This animal has lost the food it depends on. Would its numbers really go up or stay the same?
- `less-eaten`: Nothing is eating this plant any more. Would there be less of it, or could it spread?
- `other-food`: This animal still has another food. Losing one food does not have to change its numbers.

## Rewards and recap

- **Meadow Keeper:** finish the mission.
- **Try-again Tracker:** solve a level after a test that did not work.
- **Food Web Expert:** make every skill secure.
- One acorn is collected for each level.

- Food chains start with a producer, which makes its own food using light from the Sun.
- Arrows point from the food to the eater, because they show where the energy goes.
- When one population changes, the living things linked to it can change too.
