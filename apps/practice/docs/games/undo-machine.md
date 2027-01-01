# The Undo Machine

Generated from `../../packages/game-engine/undo-machine.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Investigation and simulation
- **Setting:** An inventor’s kitchen, with a huge brass machine that can undo some changes but not others.
- **Player role:** Inventor’s assistant
- **Guide:** Tock, a patient clockwork tortoise
- **Mission:** Teach the Undo Machine which changes are reversible.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Tick, tock. I’m Tock, and this is the Undo Machine.
>
> It can bring back an ice cube or a pile of salt. But some changes make it jam!
>
> Help me find out which changes can be undone, and why the others can’t.

## Educational mapping

| Skill                   | Learning objective                                                                               | Mechanic                                                                     | Evidence                                             |
| ----------------------- | ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------- | ---------------------------------------------------- |
| Undo reversible changes | Identify melting, freezing, evaporating, condensing and dissolving as reversible changes.        | Choose what the machine should do, and whether the change made anything new. | Gets the first material back, or knows when to stop. |
| Spot new substances     | Identify burning, rusting, baking, and vinegar with bicarbonate of soda as irreversible changes. | Mix materials and set conditions to make something new.                      | Makes a new substance and names the evidence for it. |

## Scene

The machine has a window for the material before and after the lever is pulled. New gas fills a balloon, rust appears only when iron, water and oxygen meet, and paired changes are shown side by side.

## Levels

### The puddle that was a cube

Tutorial (stage 2). Skill: Undo reversible changes. ID: `um-tutorial`.

**Tock says:** My ice cube has melted! Can the machine bring it back?

**Player instruction:** Choose what the machine should do, and whether melting made a new substance.

- **Set the machine to:** Cool it down / Warm it gently / Let the water evaporate / Stop: this cannot be undone
- **Did the change make a new substance?:** No, nothing new / Yes, something new

**Starting setup:** Set the machine to: Warm it gently; Did the change make a new substance?: Yes, something new

**A correct setup:** Set the machine to: Cool it down; Did the change make a new substance?: No, nothing new

**When it works:** Ice again! Melting is reversible, because it’s water all the way through.

**Hints, one at a time:**

1. What made the ice melt? Now think of the opposite.
2. The puddle is still water, just in a different state.
3. Cool it down. No new substance was made.

**Another way to picture it:** Think of an ice tray. You can melt and freeze the same water again and again.

### The balloon trick

Guided exploration (stage 3). Skill: Spot new substances. ID: `um-guided`.

**Tock says:** I’d like to blow up this balloon without using my breath. We need to make a gas!

**Player instruction:** Choose a liquid and a powder that make a new gas when they mix.

- **Liquid:** Water / Vinegar / Cooking oil
- **Powder:** Salt / Sugar / Bicarbonate of soda / Sand

**Starting setup:** Liquid: Water; Powder: Salt

**A correct setup:** Liquid: Vinegar; Powder: Bicarbonate of soda

**When it works:** Fizz! They made carbon dioxide, a new gas that blew up the balloon.

**Hints, one at a time:**

1. Salt and sugar just dissolve in water. No new gas is made.
2. You need a sour liquid from the kitchen.
3. Mix vinegar with bicarbonate of soda.

**Another way to picture it:** Look for bubbles that appear out of nowhere. They are a clue that something new is being made.

### Salty soup

Challenge (stage 4). Skill: Undo reversible changes. ID: `um-undo-2`.

**Tock says:** Oops. I tipped salt into a jug of water, and I can’t see it any more.

**Player instruction:** Choose how to get the salt back, and whether dissolving made a new substance.

- **Set the machine to:** Cool it down / Warm it gently / Let the water evaporate / Stop: this cannot be undone
- **Did the change make a new substance?:** No, nothing new / Yes, something new

**Starting setup:** Set the machine to: Cool it down; Did the change make a new substance?: Yes, something new

**A correct setup:** Set the machine to: Let the water evaporate; Did the change make a new substance?: No, nothing new

**When it works:** There’s my salt! The water evaporated and left it behind. Dissolving is reversible.

**Hints, one at a time:**

1. The salt is still in there, in tiny pieces.
2. Cooling would not take the water away.
3. If the water leaves as vapour, what is left behind?

**Another way to picture it:** Think of white marks on a rock after sea water has dried in the sun.

### The rust recipe

Challenge (stage 4). Skill: Spot new substances. ID: `um-rust-1`.

**Tock says:** One of my gears has gone orange and flaky. I want to find out exactly how that happens.

**Player instruction:** Choose the object and the conditions that will make rust.

- **Object:** Iron nail / Copper coin / Plastic peg
- **Water:** Keep it dry / Make it wet
- **Air:** Seal out the air / Leave it open to the air

**Starting setup:** Object: Copper coin; Water: Keep it dry; Air: Seal out the air

**A correct setup:** Object: Iron nail; Water: Make it wet; Air: Leave it open to the air

**When it works:** Rust! Iron, water and oxygen made a new, flaky orange substance.

**Hints, one at a time:**

1. Only one of these objects can rust.
2. Rust needs two more things. One of them falls from the sky.
3. Iron rusts when it has both water and oxygen from the air.

**Another way to picture it:** Think of a bike left out in the rain. Which parts go orange?

### Breakfast disaster

Challenge (stage 4). Skill: Undo reversible changes. ID: `um-undo-3`.

**Tock says:** I left the bread in the toaster for too long. It’s black! Can the machine fix it?

**Player instruction:** Choose what the machine should do, and whether burning made a new substance.

- **Set the machine to:** Cool it down / Warm it gently / Let the water evaporate / Stop: this cannot be undone
- **Did the change make a new substance?:** No, nothing new / Yes, something new

**Starting setup:** Set the machine to: Cool it down; Did the change make a new substance?: No, nothing new

**A correct setup:** Set the machine to: Stop: this cannot be undone; Did the change make a new substance?: Yes, something new

**When it works:** Good call. Burnt toast has new substances in it, so it can’t turn back into bread.

**Hints, one at a time:**

1. Scrape it. Is the black part still bread?
2. Would cooling the toast turn it back into soft, white bread?
3. Burning makes new substances, so the machine must stop.

**Another way to picture it:** Can you un-cook an egg? Some changes only go one way.

### Two changes in one candle

Problem-solving mission (stage 5). Skill: Spot new substances. ID: `um-candle`.

**Tock says:** A grown-up has lit a candle. Look closely, because two different changes are happening.

**Player instruction:** Sort both changes, and choose the best evidence that something new was made.

- **Wax melts:** Can be undone / Cannot be undone
- **Wax burns:** Can be undone / Cannot be undone
- **Best evidence of something new:** It became runny / New gases, and soot or ash / It got hot

**Starting setup:** Wax melts: Cannot be undone; Wax burns: Can be undone; Best evidence of something new: It became runny

**A correct setup:** Wax melts: Can be undone; Wax burns: Cannot be undone; Best evidence of something new: New gases, and soot or ash

**When it works:** Well spotted! Melting wax is reversible. Burning wax makes new gases and soot.

**Hints, one at a time:**

1. Runny wax near the flame sets hard again when it cools.
2. Some of the wax burns in the flame, and that part never comes back.
3. Which clue shows a new substance, not just a new shape?

**Another way to picture it:** Imagine blowing the candle out. Which part would go back to how it was?

### The melted cake topping

Advanced mission (stage 6). Skill: Undo reversible changes. ID: `um-chocolate`.

**Tock says:** I melted chocolate to go on a cake, and I baked the cake in the oven. What can the machine undo?

**Player instruction:** Sort both changes, and choose the best evidence that something new was made.

- **Chocolate melts:** Can be undone / Cannot be undone
- **Cake mixture bakes:** Can be undone / Cannot be undone
- **Best evidence of something new:** It became runny / New gas bubbles and a new, firm crumb / It got hot

**Starting setup:** Chocolate melts: Cannot be undone; Cake mixture bakes: Can be undone; Best evidence of something new: It became runny

**A correct setup:** Chocolate melts: Can be undone; Cake mixture bakes: Cannot be undone; Best evidence of something new: New gas bubbles and a new, firm crumb

**When it works:** Yes! The chocolate sets again, but a baked cake can’t become batter.

**Hints, one at a time:**

1. What happens to melted chocolate when it cools?
2. Could you get the eggs and flour back out of a cake?
3. Being warm is not evidence of a new substance. Look for something that was not there before.

**Another way to picture it:** Try to run each change backwards in your mind, like a film. Which film looks impossible?

### Save the machine

Final challenge (stage 7). Skill: Spot new substances. ID: `um-final`.

**Tock says:** The machine’s iron wheel must not rust! It has to work outside in the rain, so I’ll coat it.

**Player instruction:** The wheel is iron and the weather is wet. Choose a coating and the reason it works, and say if old rust can turn back into iron on its own.

- **Coating:** A layer of paint / A splash of salty water / No coating
- **It works because:** It keeps water and air away / It keeps the iron cold
- **Can old rust turn back into iron on its own?:** Yes / No

**Starting setup:** Coating: A splash of salty water; It works because: It keeps the iron cold; Can old rust turn back into iron on its own?: Yes

**A correct setup:** Coating: A layer of paint; It works because: It keeps water and air away; Can old rust turn back into iron on its own?: No

**When it works:** The Undo Machine is safe! You know what it can undo and what it can’t.

**Hints, one at a time:**

1. Rust needs iron, water and oxygen, all at once.
2. If water and air cannot touch the iron, it cannot rust.
3. Paint makes a barrier. Rust that has already formed is a new substance.

**Another way to picture it:** Think of a raincoat. It works by keeping something out.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Hard butter

Challenge (stage 4). Skill: Undo reversible changes. ID: `um-undo-review`.

**Tock says:** My butter has set hard in the fridge, and I need it soft again.

**Player instruction:** Choose what the machine should do, and whether setting made a new substance.

- **Set the machine to:** Cool it down / Warm it gently / Let the water evaporate / Stop: this cannot be undone
- **Did the change make a new substance?:** No, nothing new / Yes, something new

**Starting setup:** Set the machine to: Stop: this cannot be undone; Did the change make a new substance?: Yes, something new

**A correct setup:** Set the machine to: Warm it gently; Did the change make a new substance?: No, nothing new

**When it works:** Soft and spreadable. Setting and melting undo each other.

**Hints, one at a time:**

1. It went hard because it got cold.
2. It is still butter.
3. Warm it gently. Nothing new was made.

**Another way to picture it:** Say what changed: was it the material, or only how warm it is?

### Another rusty test

Challenge (stage 4). Skill: Spot new substances. ID: `um-new-review`.

**Tock says:** I’ve cleaned the test bench. Can you show me again how rust forms?

**Player instruction:** Choose the object and the conditions that will make rust.

- **Object:** Iron nail / Copper coin / Plastic peg
- **Water:** Keep it dry / Make it wet
- **Air:** Seal out the air / Leave it open to the air

**Starting setup:** Object: Plastic peg; Water: Keep it dry; Air: Leave it open to the air

**A correct setup:** Object: Iron nail; Water: Make it wet; Air: Leave it open to the air

**When it works:** Orange flakes again. Rusting makes a new substance.

**Hints, one at a time:**

1. Which object is made of iron?
2. A dry nail stays shiny.
3. It needs iron, water and air together.

**Another way to picture it:** It takes three things together. If one is missing, there is no rust.

## Bonus mission

Unlocked when every skill is secure.

### The campfire

Bonus mission (stage 8). Skill: Undo reversible changes. ID: `um-bonus`.

**Tock says:** A bonus from the ranger’s campfire. A log is burning, and there’s a steamy kettle above it.

**Player instruction:** Sort both changes, and choose the best evidence that something new was made.

- **Water boils:** Can be undone / Cannot be undone
- **Wood burns:** Can be undone / Cannot be undone
- **Best evidence of something new:** It became runny / New gases, and soot or ash / It got hot

**Starting setup:** Water boils: Cannot be undone; Wood burns: Can be undone; Best evidence of something new: It got hot

**A correct setup:** Water boils: Can be undone; Wood burns: Cannot be undone; Best evidence of something new: New gases, and soot or ash

**When it works:** Wonderful! Boiling water can be undone, but a burnt log can’t.

**Hints, one at a time:**

1. Water vapour from the kettle can condense on a cold plate.
2. What is left when a log has burned?
3. Ash, smoke and new gases were not there before.

**Another way to picture it:** Which one could you catch, cool and pour back into the kettle?

## Feedback for each misconception

- `wrong-undo`: The machine whirred, but it did not get the first material back. What caused the change? Try the opposite.
- `cannot-undo`: The machine jammed. This change made new substances, so there is no way to turn it back.
- `can-undo`: You stopped the machine, but this change can be undone. The first material is still there.
- `says-new`: The right setting! But nothing new was made here. It is the same substance in a different state, or mixed in.
- `says-same`: You were right to stop. Now think about why. Is the black part still the same substance?
- `only-dissolves`: The powder dissolved, but no gas was made. Dissolving can be undone.
- `no-reaction`: Nothing new happened there. One of these does not react with the other.
- `not-iron`: No rust there. Only iron, and steel made from it, can rust.
- `rust-water`: It stayed shiny. Iron needs water as well as air to rust.
- `rust-air`: It stayed shiny. With no oxygen from the air, iron cannot rust.
- `first-change`: Look at the first change again. If you let it cool, would you get the first material back?
- `second-change`: Look at the second change again. Were any new substances made?
- `weak-evidence`: That happens when things melt or warm up too. Look for something that was not there before.
- `coating`: Rust still formed. That coating lets water and air reach the iron.
- `reason`: You chose a coating that works. How does it stop rust? Remember the three things that rust needs.
- `rust-back`: Rust is a new substance, so it does not turn back into iron on its own.

## Rewards and recap

- **Chief Inventor:** finish the mission.
- **Rewind Ribbon:** solve a level after a test that did not work.
- **Changes Expert:** make every skill secure.
- One brass cog is collected for each level.

- Melting, freezing, evaporating, condensing and dissolving can be undone. No new substance is made.
- Burning, rusting and baking make new substances, so they cannot simply be undone.
- New gases, ash or rust are clues that a change is irreversible.
