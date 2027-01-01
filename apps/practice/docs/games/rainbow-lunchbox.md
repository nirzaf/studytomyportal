# The Rainbow Lunchbox

Generated from `../../packages/game-engine/rainbow-lunchbox.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Food-group packing puzzle
- **Setting:** A sunny picnic meadow with a big compartment lunchbox.
- **Player role:** Picnic helper
- **Guide:** Bea, a busy bee who packs picnics for the whole meadow
- **Mission:** Pack balanced lunchboxes for the meadow picnic.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Hello! I’m Bea. I fly from flower to flower all day, so I need lots of energy.
>
> Today we are packing lunchboxes for a meadow picnic. Every box needs a mix of foods, and a bottle of water too.
>
> Help me sort foods into their groups and build meals that help everyone grow, move and feel well.

## Educational mapping

| Skill                     | Learning objective                                                                                               | Mechanic                                                                    | Evidence                                                   |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Sort foods into groups    | Sort foods into fruit and vegetables, starchy foods, protein foods, dairy or alternatives, and oils and spreads. | Put each food in the lunchbox compartment for its group.                    | Places each food in its correct food group.                |
| Build a balanced meal     | Build a balanced meal or day of meals with variety and enough water.                                             | Choose a meal, set fruit and vegetable portions, and fill the water bottle. | Chooses variety, sensible portions and water to drink.     |
| Know why we eat and drink | Explain that food gives energy and helps the body grow and repair, and that the body needs water.                | Match a body need to the food or drink that helps, in a sensible amount.    | Links energy, growth, repair and thirst to the right help. |

## Scene

A compartment lunchbox shows the foods to sort and the group chosen for each. Balanced-meal levels show a plate with fruit and vegetable portions and a water bottle that fills. Need levels show Bea with cards for the need, helper and amount.

## Levels

### Sorting the picnic basket

Tutorial (stage 2). Skill: Sort foods into groups. ID: `rl-sorting-basket`.

**Bea says:** Let’s start with three foods from my basket: an apple, a bread roll and a boiled egg.

**Player instruction:** Choose the food group for each food.

- **Apple group:** Fruit and vegetables / Starchy foods / Protein foods / Dairy or alternatives / Oils and spreads / Sometimes food
- **Bread roll group:** Fruit and vegetables / Starchy foods / Protein foods / Dairy or alternatives / Oils and spreads / Sometimes food
- **Boiled egg group:** Fruit and vegetables / Starchy foods / Protein foods / Dairy or alternatives / Oils and spreads / Sometimes food

**Starting setup:** Apple group: Sometimes food; Bread roll group: Sometimes food; Boiled egg group: Sometimes food

**A correct setup:** Apple group: Fruit and vegetables; Bread roll group: Starchy foods; Boiled egg group: Protein foods

**When it works:** Buzzing! Apple, bread and egg are each in the right group.

**Hints, one at a time:**

1. An apple grows on a tree. Which group is it in?
2. Bread is made from wheat. Starchy foods give us energy.
3. Eggs help our bodies grow. They are protein foods.

**Another way to picture it:** Think of five boxes: fruit and vegetables, starchy foods, protein foods, dairy foods, and oils and spreads.

### Filling Bea’s bottle

Guided exploration (stage 3). Skill: Build a balanced meal. ID: `rl-filling-bottle`.

**Bea says:** Flying makes me thirsty! For lunch I need a mixed meal, 2 or 3 portions of fruit and vegetables, and a bottle with at least 400 millilitres of water.

**Player instruction:** Choose my meal, set the portions, and fill the bottle.

- **Meal:** A mix from different food groups / Just one favourite food / Sweets and crisps only / No meal at all
- **Fruit and vegetable portions:** 0 to 5 in steps of 1
- **Water in the bottle:** 0 to 500 ml in steps of 100

**Starting setup:** Meal: Sweets and crisps only; Fruit and vegetable portions: 0; Water in the bottle: 0 ml

**A correct setup:** Meal: A mix from different food groups; Fruit and vegetable portions: 2; Water in the bottle: 500 ml

**When it works:** Lovely! A mixed meal and plenty of water. I am ready to fly.

**Hints, one at a time:**

1. One food on its own is not a balanced meal.
2. Count the fruit and vegetable portions: 2 or 3 is right here.
3. Fill the bottle to 400 or 500 millilitres of water.

**Another way to picture it:** A balanced lunch has foods from different groups, like a rainbow of colours.

### Fuel for the flower race

Challenge (stage 4). Skill: Know why we eat and drink. ID: `rl-flower-race`.

**Bea says:** The flower race is after lunch. My wings need energy to move and play all afternoon.

**Player instruction:** Choose what my body needs, the food that helps most, and a sensible amount.

- **What the body needs:** Energy to move and play / Help the body grow / Help the body repair itself / Replace water the body uses
- **Food or drink that helps:** Bread, rice or pasta / Egg, beans or lentils / Milk, cheese or yoghurt / A drink of water / A bag of sweets
- **Amount:** Just a tiny taste / A sensible amount / As much as possible / Nothing at all

**Starting setup:** What the body needs: Replace water the body uses; Food or drink that helps: A bag of sweets; Amount: As much as possible

**A correct setup:** What the body needs: Energy to move and play; Food or drink that helps: Bread, rice or pasta; Amount: A sensible amount

**When it works:** Yes! Starchy food gives me energy for the race, in a sensible amount.

**Hints, one at a time:**

1. Moving and playing uses energy.
2. Starchy foods like bread and rice are good for energy.
3. A sensible meal portion is enough. More is not always better.

**Another way to picture it:** Think of starchy food as fuel in a tank. Fill the tank, but do not spill it everywhere.

### Market stall mix-up

Challenge (stage 4). Skill: Sort foods into groups. ID: `rl-market-mixup`.

**Bea says:** Oh no, the market labels fell off! We bought cheese, rice and carrot sticks.

**Player instruction:** Choose the food group for each food.

- **Cheese group:** Fruit and vegetables / Starchy foods / Protein foods / Dairy or alternatives / Oils and spreads / Sometimes food
- **Rice group:** Fruit and vegetables / Starchy foods / Protein foods / Dairy or alternatives / Oils and spreads / Sometimes food
- **Carrot sticks group:** Fruit and vegetables / Starchy foods / Protein foods / Dairy or alternatives / Oils and spreads / Sometimes food

**Starting setup:** Cheese group: Sometimes food; Rice group: Sometimes food; Carrot sticks group: Sometimes food

**A correct setup:** Cheese group: Dairy or alternatives; Rice group: Starchy foods; Carrot sticks group: Fruit and vegetables

**When it works:** Labels fixed! Cheese, rice and carrots are sorted.

**Hints, one at a time:**

1. Cheese is made from milk.
2. Rice is a starchy food, like bread and pasta.
3. Carrots are vegetables.

**Another way to picture it:** Ask where each food comes from: a plant, an animal, or milk?

### A whole day of meals

Challenge (stage 4). Skill: Build a balanced meal. ID: `rl-whole-day`.

**Bea says:** Balance is about the whole day, not just one meal. Today I need mixed meals, at least 5 portions of fruit and vegetables across the day, and at least 400 millilitres of water in my bottle to start.

**Player instruction:** Plan my day: meal mix, fruit and vegetable portions, and water.

- **Meal:** A mix from different food groups / Just one favourite food / Sweets and crisps only / No meal at all
- **Fruit and vegetable portions:** 0 to 5 in steps of 1
- **Water in the bottle:** 0 to 500 ml in steps of 100

**Starting setup:** Meal: Just one favourite food; Fruit and vegetable portions: 1; Water in the bottle: 100 ml

**A correct setup:** Meal: A mix from different food groups; Fruit and vegetable portions: 5; Water in the bottle: 500 ml

**When it works:** A whole rainbow day! Variety, portions and water all sorted.

**Hints, one at a time:**

1. Different foods at different meals give variety.
2. Across a whole day, we aim for at least 5 portions.
3. Water is the best drink for thirst.

**Another way to picture it:** Breakfast, lunch and tea together make the day’s balance.

### Helping a grazed knee

Problem-solving mission (stage 5). Skill: Know why we eat and drink. ID: `rl-grazed-knee`.

**Bea says:** Pip the mouse grazed a knee. A grown-up cleaned it. Now Pip’s body is busy repairing the skin.

**Player instruction:** Choose what the body needs, the food group we link with growth and repair, and a sensible amount.

- **What the body needs:** Energy to move and play / Help the body grow / Help the body repair itself / Replace water the body uses
- **Food or drink that helps:** Bread, rice or pasta / Egg, beans or lentils / Milk, cheese or yoghurt / A drink of water / A bag of sweets
- **Amount:** Just a tiny taste / A sensible amount / As much as possible / Nothing at all

**Starting setup:** What the body needs: Energy to move and play; Food or drink that helps: Milk, cheese or yoghurt; Amount: Just a tiny taste

**A correct setup:** What the body needs: Help the body repair itself; Food or drink that helps: Egg, beans or lentils; Amount: A sensible amount

**When it works:** That’s right. Protein foods help the body repair, as part of balanced meals.

**Hints, one at a time:**

1. The body is mending itself. That is repair.
2. Protein foods help the body grow and repair.
3. Egg, beans and lentils are all protein foods.

**Another way to picture it:** Think of protein foods as building bricks for the body.

### The vegetarian lunch swap

Advanced mission (stage 6). Skill: Sort foods into groups. ID: `rl-vegetarian-swap`.

**Bea says:** My friend does not eat meat. Her lunch is lentil soup, yoghurt and a banana. She still gets protein!

**Player instruction:** Choose the food group for each food.

- **Lentil soup group:** Fruit and vegetables / Starchy foods / Protein foods / Dairy or alternatives / Oils and spreads / Sometimes food
- **Yoghurt group:** Fruit and vegetables / Starchy foods / Protein foods / Dairy or alternatives / Oils and spreads / Sometimes food
- **Banana group:** Fruit and vegetables / Starchy foods / Protein foods / Dairy or alternatives / Oils and spreads / Sometimes food

**Starting setup:** Lentil soup group: Sometimes food; Yoghurt group: Sometimes food; Banana group: Sometimes food

**A correct setup:** Lentil soup group: Protein foods; Yoghurt group: Dairy or alternatives; Banana group: Fruit and vegetables

**When it works:** Brilliant! Plants can give protein too, so vegetarian lunches can be balanced.

**Hints, one at a time:**

1. Lentils are protein foods, even though they come from plants.
2. Yoghurt is made from milk.
3. A banana is a fruit.

**Another way to picture it:** Beans, lentils, eggs and nuts can all be protein foods without meat.

### Rainbow picnic for everyone

Final challenge (stage 7). Skill: Build a balanced meal. ID: `rl-rainbow-picnic`.

**Bea says:** Picnic day! Everyone needs a mixed meal with 2 or 3 portions of fruit and vegetables at lunch, and at least 400 millilitres of water each.

**Player instruction:** Pack the picnic: meal mix, portions and water.

- **Meal:** A mix from different food groups / Just one favourite food / Sweets and crisps only / No meal at all
- **Fruit and vegetable portions:** 0 to 5 in steps of 1
- **Water in the bottle:** 0 to 500 ml in steps of 100

**Starting setup:** Meal: No meal at all; Fruit and vegetable portions: 5; Water in the bottle: 0 ml

**A correct setup:** Meal: A mix from different food groups; Fruit and vegetable portions: 3; Water in the bottle: 400 ml

**When it works:** A rainbow picnic for everyone. Balanced, tasty and full of variety!

**Hints, one at a time:**

1. A mix from different groups makes a balanced meal.
2. Sweets are sometimes foods, not the main meal.
3. Do not forget the water bottles!

**Another way to picture it:** Check three things: variety, portions and water.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Cucumber, spread and pasta

Challenge (stage 4). Skill: Sort foods into groups. ID: `rl-groups-review`.

**Bea says:** Three more foods to sort: cucumber, olive oil spread and pasta.

**Player instruction:** Choose the food group for each food.

- **Cucumber group:** Fruit and vegetables / Starchy foods / Protein foods / Dairy or alternatives / Oils and spreads / Sometimes food
- **Olive oil spread group:** Fruit and vegetables / Starchy foods / Protein foods / Dairy or alternatives / Oils and spreads / Sometimes food
- **Pasta group:** Fruit and vegetables / Starchy foods / Protein foods / Dairy or alternatives / Oils and spreads / Sometimes food

**Starting setup:** Cucumber group: Sometimes food; Olive oil spread group: Sometimes food; Pasta group: Sometimes food

**A correct setup:** Cucumber group: Fruit and vegetables; Olive oil spread group: Oils and spreads; Pasta group: Starchy foods

**When it works:** Sorted! You remembered that spreads made from oils go with oils.

**Hints, one at a time:**

1. Cucumber is a vegetable.
2. The spread is made from olive oil. We use only a little.
3. Pasta is a starchy food.

**Another way to picture it:** Oils and spreads are used in small amounts.

### Water for the walk home

Challenge (stage 4). Skill: Build a balanced meal. ID: `rl-balance-review`.

**Bea says:** For the walk home we need a mixed snack meal, 2 or 3 portions of fruit and vegetables, and at least 400 millilitres of water.

**Player instruction:** Choose the meal, portions and water.

- **Meal:** A mix from different food groups / Just one favourite food / Sweets and crisps only / No meal at all
- **Fruit and vegetable portions:** 0 to 5 in steps of 1
- **Water in the bottle:** 0 to 500 ml in steps of 100

**Starting setup:** Meal: Just one favourite food; Fruit and vegetable portions: 0; Water in the bottle: 200 ml

**A correct setup:** Meal: A mix from different food groups; Fruit and vegetable portions: 2; Water in the bottle: 400 ml

**When it works:** Ready for the walk, with food and water sorted.

**Hints, one at a time:**

1. Walking uses energy, and bodies need water.
2. 2 or 3 portions is right for this meal.
3. Fill the bottle well.

**Another way to picture it:** Variety, portions and water: check all three.

### Why we drink each day

Challenge (stage 4). Skill: Know why we eat and drink. ID: `rl-needs-review`.

**Bea says:** It is a warm day and we have been playing. Our bodies have been using water.

**Player instruction:** Choose what the body needs, the drink that helps, and a sensible amount.

- **What the body needs:** Energy to move and play / Help the body grow / Help the body repair itself / Replace water the body uses
- **Food or drink that helps:** Bread, rice or pasta / Egg, beans or lentils / Milk, cheese or yoghurt / A drink of water / A bag of sweets
- **Amount:** Just a tiny taste / A sensible amount / As much as possible / Nothing at all

**Starting setup:** What the body needs: Help the body grow; Food or drink that helps: Bread, rice or pasta; Amount: Nothing at all

**A correct setup:** What the body needs: Replace water the body uses; Food or drink that helps: A drink of water; Amount: A sensible amount

**When it works:** Yes! We drink water to replace the water our bodies use.

**Hints, one at a time:**

1. Playing and sweating uses up water in the body.
2. Water replaces the water we use.
3. Drink a sensible amount, not nothing at all.

**Another way to picture it:** Thirst is the body’s way of asking for water.

## Bonus mission

Unlocked when every skill is secure.

### The tiny spoon of oil

Bonus mission (stage 8). Skill: Sort foods into groups. ID: `rl-bonus`.

**Bea says:** Last box: jelly sweets, olive oil and fish. Careful — one of these is a sometimes food!

**Player instruction:** Choose the food group for each food.

- **Jelly sweets group:** Fruit and vegetables / Starchy foods / Protein foods / Dairy or alternatives / Oils and spreads / Sometimes food
- **Olive oil group:** Fruit and vegetables / Starchy foods / Protein foods / Dairy or alternatives / Oils and spreads / Sometimes food
- **Fish group:** Fruit and vegetables / Starchy foods / Protein foods / Dairy or alternatives / Oils and spreads / Sometimes food

**Starting setup:** Jelly sweets group: Sometimes food; Olive oil group: Sometimes food; Fish group: Sometimes food

**A correct setup:** Jelly sweets group: Sometimes food; Olive oil group: Oils and spreads; Fish group: Protein foods

**When it works:** Perfect sorting! Sweets are sometimes foods, and oil is used just a little at a time.

**Hints, one at a time:**

1. Sweets are high in sugar. They are sometimes foods.
2. Olive oil is used in small amounts.
3. Fish is a protein food.

**Another way to picture it:** Foods high in sugar, salt or fat sit outside the main groups.

## Feedback for each misconception

- `sweets-energy`: Sweets are sometimes foods, high in sugar. They are not a main food group, and starchy foods are better for lasting energy.
- `group-swap`: That food is in the wrong group. Think about where it comes from and what it does for the body.
- `oils-small`: Oils and spreads are their own group, and we use only small amounts of them.
- `no-meal`: With no meal, the body misses the energy and goodness it needs. Choose a mix from different food groups.
- `one-food-enough`: One food on its own is not balanced, even a healthy one. Bodies need a mix from different groups.
- `missing-variety`: There are not enough fruit and vegetable portions here. Add more variety.
- `bigger-better`: Bigger is not always better. A sensible portion is enough for this meal.
- `save-for-later`: Fruit and vegetables are good for you, but this one meal asks for 2 or 3 portions. Save the rest for your other meals today.
- `water-optional`: Water is not optional. Bodies need water every day, so fill the bottle well.
- `too-little`: That is too little to help the body. Choose a sensible amount.
- `wrong-need`: Think again about what the body is doing here: moving, growing, repairing, or using water.
- `wrong-helper`: That food or drink does not match this body need. Which group helps with this job?

## Rewards and recap

- **Picnic Packer:** finish the mission.
- **Busy Bee Star:** solve a level after a test that did not work.
- **Rainbow Expert:** make every skill secure.
- One picnic sticker is collected for each level.

- Foods fit into groups: fruit and vegetables, starchy foods, protein foods, dairy or alternatives, and oils and spreads.
- A balanced day has variety from different groups, sensible portions and plenty of water.
- Food gives energy and helps the body grow and repair. Sweets are sometimes foods.
