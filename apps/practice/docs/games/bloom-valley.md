# Bloom Valley

Generated from `../../packages/game-engine/bloom-valley.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Nature simulation
- **Setting:** A wide green valley with a meadow, a river and a windy hilltop.
- **Player role:** Valley ranger
- **Guide:** Tilda, a busy bumblebee dusted with pollen
- **Mission:** Follow the life cycle of flowering plants and fill the valley with flowers.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Hello! I’m Tilda. I’ve been visiting flowers all morning, and I’m covered in pollen.
>
> Bloom Valley used to be full of flowers. We can fill it again, from pollen to seed to sprout.
>
> Let’s start inside a flower and finish with a brand-new plant.

## Educational mapping

| Skill                               | Learning objective                                                                          | Mechanic                                                                       | Evidence                                                |
| ----------------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------- |
| Use the parts of a flower           | Identify petals, sepals, stamen (anther and filament) and carpel (stigma, style and ovary). | Carry pollen between flower parts and follow the pollen tube.                  | Picks the right part for each step without help.        |
| Compare insect and wind pollination | Compare insect and wind pollination.                                                        | Design a flower, then see how pollen travels to it.                            | Every feature suits the way the pollen travels.         |
| Spread and grow seeds               | Explain fertilisation, seed dispersal and germination.                                      | Match a seed to a way of travelling, then set the conditions for it to sprout. | The seed lands away from its parent, and it germinates. |

## Scene

A cut-away flower shows every part, and tapping a part can choose it. Designed flowers change to match each feature. The seed scenes show a hillside, a fox, a river island or a dish of seeds.

## Levels

### The first delivery

Tutorial (stage 2). Skill: Use the parts of a flower. ID: `bv-tutorial`.

**Tilda says:** I carry pollen from one flower to another. But where do I pick it up, and where do I drop it?

**Player instruction:** Choose the part that makes pollen and the part the pollen must land on.

- **Collect pollen from:** Petal / Sepal / Anther / Filament / Stigma / Style / Ovary
- **Drop pollen on:** Petal / Sepal / Anther / Filament / Stigma / Style / Ovary

**Starting setup:** Collect pollen from: Petal; Drop pollen on: Sepal

**A correct setup:** Collect pollen from: Anther; Drop pollen on: Stigma

**When it works:** Special delivery! Pollen went from an anther to a stigma. That’s pollination.

**Hints, one at a time:**

1. Look for the dusty yellow tips around the middle of the flower.
2. The landing place is sticky, so pollen stays there.
3. Pick up from an anther. Drop off on the stigma.

**Another way to picture it:** Think of a post office and a letterbox. One sends the pollen and the other receives it.

### A flower for a bee

Guided exploration (stage 3). Skill: Compare insect and wind pollination. ID: `bv-guided`.

**Tilda says:** Design a flower I’d love to visit! What would make me fly over and land?

**Player instruction:** Design a flower that suits pollination by insects.

- **Petals:** Large and bright / Small and green
- **Scent and nectar:** Sweet scent and nectar / No scent or nectar
- **Stamens:** Tucked inside / Dangling outside
- **Stigma:** Small and sticky / Large and feathery

**Starting setup:** Petals: Small and green; Scent and nectar: No scent or nectar; Stamens: Dangling outside; Stigma: Large and feathery

**A correct setup:** Petals: Large and bright; Scent and nectar: Sweet scent and nectar; Stamens: Tucked inside; Stigma: Small and sticky

**When it works:** Delicious! Bright petals and nectar bring me in, and pollen brushes onto my fur.

**Hints, one at a time:**

1. I look for colour from far away.
2. I also follow my nose to something sweet.
3. Inside, a sticky stigma and tucked-in stamens brush against me.

**Another way to picture it:** Imagine opening a café for bees. You’d need a bright sign and a good menu.

### Who does what?

Challenge (stage 4). Skill: Use the parts of a flower. ID: `bv-jobs`.

**Tilda says:** Every part of a flower has a job. Three of these parts have lost their name badges.

**Player instruction:** Choose the flower part that does each job.

- **Protects the bud:** Sepal / Anther / Ovary / Petal
- **Makes pollen:** Sepal / Anther / Ovary / Petal
- **Holds the ovules:** Sepal / Anther / Ovary / Petal

**Starting setup:** Protects the bud: Petal; Makes pollen: Petal; Holds the ovules: Petal

**A correct setup:** Protects the bud: Sepal; Makes pollen: Anther; Holds the ovules: Ovary

**When it works:** Badges on! Sepals protect, anthers make pollen and the ovary holds ovules.

**Hints, one at a time:**

1. One part wraps around the bud before it opens.
2. The ovules are hidden deep inside, at the bottom.
3. Pollen is made at the top of the stamen.

**Another way to picture it:** Think of a coat, a powder factory and a safe. Which part is most like each?

### The windy hilltop

Challenge (stage 4). Skill: Compare insect and wind pollination. ID: `bv-design-2`.

**Tilda says:** Brr! It’s too windy for me up here. This grass has to manage without insects.

**Player instruction:** Design a flower that suits pollination by wind.

- **Petals:** Large and bright / Small and green
- **Scent and nectar:** Sweet scent and nectar / No scent or nectar
- **Stamens:** Tucked inside / Dangling outside
- **Stigma:** Small and sticky / Large and feathery

**Starting setup:** Petals: Large and bright; Scent and nectar: Sweet scent and nectar; Stamens: Tucked inside; Stigma: Small and sticky

**A correct setup:** Petals: Small and green; Scent and nectar: No scent or nectar; Stamens: Dangling outside; Stigma: Large and feathery

**When it works:** Whoosh! Dangling stamens let pollen go, and a feathery stigma catches it.

**Hints, one at a time:**

1. The wind cannot see colours or smell nectar.
2. Pollen needs to blow away easily, so where should the stamens be?
3. A feathery stigma can catch pollen, like a net.

**Another way to picture it:** Think of shaking flour in the wind, then trying to catch it. Would you use a spoon or a net?

### Seeds on the move

Challenge (stage 4). Skill: Spread and grow seeds. ID: `bv-spread`.

**Tilda says:** These seeds need to leave their parent plant, or they’ll be crowded. A fox trots past every evening.

**Player instruction:** Choose a seed that can travel with the fox, and what will carry it.

- **Seed:** Fluffy parachute / Tiny hooks / Light husk that floats / Springy pod that bursts
- **Carried by:** The wind / A passing animal / A river / The pod itself

**Starting setup:** Seed: Light husk that floats; Carried by: The pod itself

**A correct setup:** Seed: Tiny hooks; Carried by: A passing animal

**When it works:** What a ride! The hooks held on to the fox’s fur, and the seed fell off far away.

**Hints, one at a time:**

1. The seed needs a way to hold on.
2. Foxes have thick fur.
3. Tiny hooks can catch in an animal’s fur.

**Another way to picture it:** Have you ever found little burrs stuck to your socks after a walk?

### The hidden tunnel

Problem-solving mission (stage 5). Skill: Use the parts of a flower. ID: `bv-tube`.

**Tilda says:** Pollen has landed. Now a tiny tube grows from it, so fertilisation can happen.

**Player instruction:** Put the parts in order, from where the pollen lands to where seeds form.

- **First:** Ovary / Petal / Stigma / Style
- **Next:** Ovary / Petal / Stigma / Style
- **Last:** Ovary / Petal / Stigma / Style

**Starting setup:** First: Petal; Next: Ovary; Last: Stigma

**A correct setup:** First: Stigma; Next: Style; Last: Ovary

**When it works:** You found the way: stigma, style, ovary. After fertilisation, seeds form there.

**Hints, one at a time:**

1. The pollen lands on the sticky top.
2. The tube grows down through a stalk.
3. Seeds form where the ovules are.

**Another way to picture it:** Think of a lift going down: top floor, lift shaft, ground floor.

### The mystery flower

Advanced mission (stage 6). Skill: Compare insect and wind pollination. ID: `bv-record`.

**Tilda says:** I found a plain green flower with stamens hanging outside. Pollen is blowing off it. Let’s write its record.

**Player instruction:** Choose how it is pollinated, the best clue, and what the wind is doing right now.

- **Pollinated by:** Insects / Wind
- **Best clue:** It has green leaves / Its stamens dangle in the breeze / It has bright petals and a sweet scent
- **What is happening now:** Pollination / Seed dispersal

**Starting setup:** Pollinated by: Insects; Best clue: It has green leaves; What is happening now: Seed dispersal

**A correct setup:** Pollinated by: Wind; Best clue: Its stamens dangle in the breeze; What is happening now: Pollination

**When it works:** A careful record. Moving pollen to a stigma is pollination. Moving seeds is dispersal.

**Hints, one at a time:**

1. Would an insect notice a plain green flower?
2. Many plants are green. Which clue is about moving pollen?
3. Pollen is moving here, not seeds. What do we call that?

**Another way to picture it:** Ask, “What is moving?” If it’s pollen, it is one word. If it’s seeds, it is the other.

### Wake up, little seeds

Final challenge (stage 7). Skill: Spread and grow seeds. ID: `bv-final`.

**Tilda says:** The seeds have landed. Now give them just what they need to germinate!

**Player instruction:** Set the conditions so the cress seeds germinate.

- **Water:** Dry cotton wool / Damp cotton wool
- **Temperature:** 2 °C / 20 °C / 80 °C
- **Air:** Sealed with no oxygen / Open to the air
- **Light:** Dark cupboard / Sunny shelf

**Starting setup:** Water: Dry cotton wool; Temperature: 2 °C; Air: Sealed with no oxygen; Light: Dark cupboard

**A correct setup:** Water: Damp cotton wool; Temperature: 20 °C; Air: Open to the air; Light: Dark cupboard

**When it works:** They’re sprouting! Water, oxygen and warmth did it. Bloom Valley is alive again!

**Hints, one at a time:**

1. A dry seed stays asleep.
2. Think of a mild spring day, not a fridge or an oven.
3. Seeds need oxygen from the air as well.

**Another way to picture it:** A seed has its own packed lunch inside. What else does it need to wake up?

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Three more badges

Challenge (stage 4). Skill: Use the parts of a flower. ID: `bv-flower-review`.

**Tilda says:** Let’s look inside the flower again. Three parts need badges.

**Player instruction:** Choose the flower part that does each job.

- **Attracts insects:** Stigma / Petal / Sepal / Anther
- **Makes pollen:** Stigma / Petal / Sepal / Anther
- **Catches pollen:** Stigma / Petal / Sepal / Anther

**Starting setup:** Attracts insects: Sepal; Makes pollen: Sepal; Catches pollen: Sepal

**A correct setup:** Attracts insects: Petal; Makes pollen: Anther; Catches pollen: Stigma

**When it works:** All matched. Petals attract, anthers make pollen and the stigma catches it.

**Hints, one at a time:**

1. Which part would a bee notice first?
2. Pollen is made at the tip of a stamen.
3. Pollen sticks to the top of the carpel.

**Another way to picture it:** Pretend to be the bee. What do you see first? What do you touch next?

### The purple visitor

Challenge (stage 4). Skill: Compare insect and wind pollination. ID: `bv-pollination-review`.

**Tilda says:** This flower is bright purple and smells sweet. I’m taking its pollen to another flower.

**Player instruction:** Choose how it is pollinated, the best clue, and what I am doing right now.

- **Pollinated by:** Insects / Wind
- **Best clue:** It has green leaves / Its stamens dangle in the breeze / It has bright petals and a sweet scent
- **What is happening now:** Pollination / Seed dispersal

**Starting setup:** Pollinated by: Wind; Best clue: It has green leaves; What is happening now: Seed dispersal

**A correct setup:** Pollinated by: Insects; Best clue: It has bright petals and a sweet scent; What is happening now: Pollination

**When it works:** Yes! It attracts insects, and we pollinate it.

**Hints, one at a time:**

1. Who is carrying the pollen?
2. Which clue would bring an insect closer?
3. Moving pollen to a stigma has its own name.

**Another way to picture it:** Bright and sweet is an invitation. Who is it for?

### Over the hill

Challenge (stage 4). Skill: Spread and grow seeds. ID: `bv-seeds-review`.

**Tilda says:** There’s nothing on this hill but a steady breeze. How could a seed cross it?

**Player instruction:** Choose a seed that can travel across the windy hill, and what will carry it.

- **Seed:** Fluffy parachute / Tiny hooks / Light husk that floats / Springy pod that bursts
- **Carried by:** The wind / A passing animal / A river / The pod itself

**Starting setup:** Seed: Tiny hooks; Carried by: A river

**A correct setup:** Seed: Fluffy parachute; Carried by: The wind

**When it works:** Off it floats! A fluffy parachute catches the wind.

**Hints, one at a time:**

1. The seed must be light and catch the breeze.
2. Think of a dandelion clock.
3. Choose the parachute, and let the wind carry it.

**Another way to picture it:** Blow on a feather, then on a pebble. Which would you choose for this trip?

## Bonus mission

Unlocked when every skill is secure.

### The river island

Bonus mission (stage 8). Skill: Spread and grow seeds. ID: `bv-bonus`.

**Tilda says:** There’s an empty island down the river. No animals go there, and the air is very still.

**Player instruction:** Choose a seed that can reach the island, and what will carry it.

- **Seed:** Fluffy parachute / Tiny hooks / Light husk that floats / Springy pod that bursts
- **Carried by:** The wind / A passing animal / A river / The pod itself

**Starting setup:** Seed: Springy pod that bursts; Carried by: The wind

**A correct setup:** Seed: Light husk that floats; Carried by: A river

**When it works:** Land ahoy! The husk floated all the way to the island.

**Hints, one at a time:**

1. What moves past the plant and towards the island?
2. The seed must not sink.
3. A coconut travels like this.

**Another way to picture it:** Would you send a letter to an island by fox, by parachute or in a bottle?

## Feedback for each misconception

- `not-pollen`: There is no pollen to collect there. Which part of the stamen makes pollen?
- `not-stigma`: The pollen did not stick there. Which part is at the top of the carpel, ready to catch it?
- `attract`: Think about who or what moves the pollen. Would it notice bright petals or sweet nectar?
- `stamens`: The pollen did not get moving. Should the stamens hang out in the breeze, or brush against a visitor inside?
- `stigma`: The pollen went past. Which kind of stigma would catch it best this time?
- `job`: One part has the wrong job. Look at where each part is in the flower.
- `route`: The tube could not grow that way. Start where pollen lands, and end where the ovules are.
- `cannot-travel`: That seed cannot travel that way. Does its shape suit what is carrying it?
- `not-here`: That would work somewhere else, but not here. What is moving in this place?
- `pollinator`: Look at the flower again. Is it bright and sweet, or plain and open to the breeze?
- `weak-clue`: That is true of many plants, so it does not tell us how this flower is pollinated.
- `pollen-or-seeds`: Pollination moves pollen to a stigma. Seed dispersal moves seeds away from the parent plant. Which one is moving here?
- `dry`: Nothing happened. A seed needs water before it can start to grow.
- `temperature`: That temperature does not suit the seeds. They need gentle warmth.
- `no-air`: The seeds need oxygen from the air, even while they are sprouting.

## Rewards and recap

- **Valley Ranger:** finish the mission.
- **Bloom-again Badge:** solve a level after a test that did not work.
- **Flower Expert:** make every skill secure.
- One petal is collected for each level.

- Pollination moves pollen from an anther to a stigma, often with help from insects or wind.
- After fertilisation, seeds form in the ovary. Then they are spread away from the parent plant.
- Seeds need water, oxygen and warmth to germinate. Most do not need light.
