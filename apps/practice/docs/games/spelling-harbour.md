# The Spelling Harbour

Generated from `../../packages/game-engine/spelling-harbour.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Harbour spelling cargo puzzle
- **Setting:** A busy harbour with word-crates stacked on the dock, fishing boats and a lighthouse.
- **Player role:** Harbour spelling helper
- **Guide:** Sam, a seal harbour master with a sailor hat, a whistle and a favourite clipboard
- **Mission:** Load Sam’s boats with correctly spelled word-crates for every sailing.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Ahoy! I am Sam the seal, harbour master. Every crate that leaves my harbour carries a word.
>
> Some words double a letter, some drop an e, and some sound the same but mean different things.
>
> Help me load each boat with correctly spelled words, following the spelling patterns.

## Educational mapping

| Skill                                 | Learning objective                                                                                                          | Mechanic                                                                                | Evidence                                                                                                          |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Add suffixes with spelling rules      | Add -ing, -ed and -er by doubling the last consonant, dropping a final e, or changing y to i.                               | Choose the correctly spelled word for each crate when a suffix is added to a root word. | Applies the double-letter, drop-the-e and y-to-i rules to the right root words.                                   |
| Choose homophones by meaning          | Choose between homophones such as there, their and they’re, to, too and two, and here and hear, by meaning.                 | Read each harbour sentence and load the homophone whose meaning fits.                   | Uses the sentence meaning, not the sound, to pick the correct homophone.                                          |
| Build words with prefixes and plurals | Spell words with prefixes such as un-, re- and dis-, plurals with -s, -es and -ies, and words with silent letters or -ough. | Build each crate word from its parts and choose the spelling that follows the pattern.  | Keeps the root word whole after a prefix, chooses the right plural ending, and recognises tricky letter patterns. |

## Scene

Word-crates are loaded onto Sam’s boat as spellings are chosen, with the lighthouse and harbour behind the dock.

## Levels

### Double letters at the dock

Tutorial (stage 2). Skill: Add suffixes with spelling rules. ID: `spelling-harbour-l1`.

**Sam says:** Sam claps his flippers. “Three crates to load! Hop and stop end with a short vowel and one consonant, so we double the last letter. Make ends in e, so we drop the e before -ing.”

**Player instruction:** Choose the correct spelling for hop + -ing, make + -ing and stop + -ed.

- **Crate 1: hop + -ing:** hopping / hoping / hoppping / hopeing
- **Crate 2: make + -ing:** making / makeing / makking / macking
- **Crate 3: stop + -ed:** stopped / stoped / stoppd / stoppt

**Starting setup:** Crate 1: hop + -ing: hoping; Crate 2: make + -ing: makeing; Crate 3: stop + -ed: stoped

**A correct setup:** Crate 1: hop + -ing: hopping; Crate 2: make + -ing: making; Crate 3: stop + -ed: stopped

**When it works:** “Hopping, making, stopped!” barks Sam. “Every crate spelled shipshape.”

**Hints, one at a time:**

1. Hop has a short o sound, so double the p: hopping. Hoping comes from hope.
2. Make drops its e: making. Stop doubles its p before -ed.
3. Hopping, making and stopped.

**Another way to picture it:** Short vowel + one consonant: double the consonant. Final e: drop it before -ing.

### Prefixes on the pier

Guided exploration (stage 3). Skill: Build words with prefixes and plurals. ID: `spelling-harbour-l2`.

**Sam says:** “Prefixes go at the front and change the meaning,” says Sam. “Un- means not, re- means again, and dis- means not or opposite. The root word stays whole.”

**Player instruction:** Choose the correct spelling for not happy, write again, and disappear (vanish).

- **Crate 1: un- + happy (not happy):** unhappy / unhapy / anhappy / unhappie
- **Crate 2: re- + write (write again):** rewrite / rewite / rewright / reright
- **Crate 3: dis- + appear (vanish):** disappear / disapear / dissapear / disappeer

**Starting setup:** Crate 1: un- + happy (not happy): unhapy; Crate 2: re- + write (write again): rewite; Crate 3: dis- + appear (vanish): disapear

**A correct setup:** Crate 1: un- + happy (not happy): unhappy; Crate 2: re- + write (write again): rewrite; Crate 3: dis- + appear (vanish): disappear

**When it works:** “Unhappy, rewrite, disappear,” reads Sam. “Prefixes loaded, root words whole.”

**Hints, one at a time:**

1. Keep the root word whole: un + happy, re + write.
2. Disappear is dis + appear, so it has one s. Appear itself has two ps: a-p-p-e-a-r.
3. Unhappy, rewrite and disappear.

**Another way to picture it:** A prefix joins the front of a word without changing the root word’s spelling.

### Their boat, over there

Challenge (stage 4). Skill: Choose homophones by meaning. ID: `spelling-harbour-l3`.

**Sam says:** “There, their and they’re sound the same but mean different things,” says Sam. “Their means belonging to them. There is a place. They’re is short for they are.”

**Player instruction:** Read the harbour sentences and choose the homophone whose meaning fits each gap.

- **The sailors painted ___ boat blue:** their / there / they’re / theirs
- **Look — ___ is a lighthouse:** there / their / they’re / theirs
- **I think ___ going to sail:** they’re / their / there / theirs

**Starting setup:** The sailors painted ___ boat blue: there; Look — ___ is a lighthouse: their; I think ___ going to sail: their

**A correct setup:** The sailors painted ___ boat blue: their; Look — ___ is a lighthouse: there; I think ___ going to sail: they’re

**When it works:** “Their boat, over there, and they’re sailing!” cheers Sam. “Meaning wins.”

**Hints, one at a time:**

1. The boat belongs to the sailors, so it is their boat.
2. They’re means they are. Try saying they are in the sentence.
3. Their boat, there is a lighthouse, and they’re going to sail.

**Another way to picture it:** Homophones sound the same. Use the meaning: their = belonging, there = place, they’re = they are.

### When y changes its coat

Challenge (stage 4). Skill: Add suffixes with spelling rules. ID: `spelling-harbour-l4`.

**Sam says:** “Carry, happy and cry all end with a consonant and y,” says Sam. “Before -ed or -er, the y changes to i. Watch it change its coat!”

**Player instruction:** Choose the correct spelling for carry + -ed, happy + -er and cry + -ed.

- **Crate 1: carry + -ed:** carried / carryed / carriedd / caried
- **Crate 2: happy + -er:** happier / happyer / hapier / happiest
- **Crate 3: cry + -ed:** cried / cryed / criedd / cryied

**Starting setup:** Crate 1: carry + -ed: carryed; Crate 2: happy + -er: happyer; Crate 3: cry + -ed: cryed

**A correct setup:** Crate 1: carry + -ed: carried; Crate 2: happy + -er: happier; Crate 3: cry + -ed: cried

**When it works:** “Carried, happier, cried,” nods Sam. “Every y changed to i.”

**Hints, one at a time:**

1. Change the y to i, then add the suffix: carry → carri + ed.
2. Happy becomes happier, with an i where the y was.
3. Carried, happier and cried.

**Another way to picture it:** Consonant + y at the end: change y to i before adding -ed, -er or -es.

### Boxes, babies and days

Problem-solving mission (stage 5). Skill: Build words with prefixes and plurals. ID: `spelling-harbour-l5`.

**Sam says:** “Plurals mean more than one,” says Sam. “Box ends with x, so it needs -es. Baby ends with consonant + y, so y changes to i and we add -es. Day ends with vowel + y, so just add -s.”

**Player instruction:** Choose the correct plural spelling for box, baby and day.

- **Crate 1: plural of box:** boxes / boxs / boxies / boxses
- **Crate 2: plural of baby:** babies / babys / babeis / babyes
- **Crate 3: plural of day:** days / dayes / daies / day’s

**Starting setup:** Crate 1: plural of box: boxs; Crate 2: plural of baby: babys; Crate 3: plural of day: dayes

**A correct setup:** Crate 1: plural of box: boxes; Crate 2: plural of baby: babies; Crate 3: plural of day: days

**When it works:** “Boxes, babies and days!” calls Sam. “Three plural patterns, all correct.”

**Hints, one at a time:**

1. Words ending in x, s, ch or sh usually add -es: boxes.
2. Baby: change y to i, add -es. Day: the a before y means just add -s.
3. Boxes, babies and days.

**Another way to picture it:** Plural endings: -es after x or s sounds, -ies after consonant + y, and -s after vowel + y.

### Too cold for two seals

Problem-solving mission (stage 5). Skill: Choose homophones by meaning. ID: `spelling-harbour-l6`.

**Sam says:** Sam shivers. “To, too and two all sound alike. Two is the number 2. Too means also, or more than enough. To goes towards a place. And hear is for ears; here is a place.”

**Player instruction:** Read the sentences and choose the homophone whose meaning fits each gap.

- **We sailed ___ the island:** to / too / two / tow
- **The water was ___ cold:** too / to / two / toe
- **I can see ___ seals:** two / to / too / tow
- **Can you ___ the foghorn?:** hear / here / heere / hier

**Starting setup:** We sailed ___ the island: too; The water was ___ cold: to; I can see ___ seals: to; Can you ___ the foghorn?: here

**A correct setup:** We sailed ___ the island: to; The water was ___ cold: too; I can see ___ seals: two; Can you ___ the foghorn?: hear

**When it works:** “To, too, two and hear,” laughs Sam. “Four tricky words, all in place.”

**Hints, one at a time:**

1. Sailed towards the island: to. Colder than we want: too.
2. The number of seals is two. Ears hear the foghorn.
3. To the island, too cold, two seals, and hear the foghorn.

**Another way to picture it:** Two is a number, too means also or more than enough, to shows direction. Hear contains ear; here is a place.

### Four crates before the tide

Advanced mission (stage 6). Skill: Add suffixes with spelling rules. ID: `spelling-harbour-l7`.

**Sam says:** “The tide is turning, so four crates quickly!” cries Sam. “Grab doubles its b, smile drops its e, try changes y to i, and hope drops its e — hoping, not hopping.”

**Player instruction:** Choose the correct spelling for grab + -ed, smile + -ing, try + -ed and hope + -ing.

- **Crate 1: grab + -ed:** grabbed / grabed / grabbedd / grapt
- **Crate 2: smile + -ing:** smiling / smileing / smilling / smilng
- **Crate 3: try + -ed:** tried / tryed / triedd / triied
- **Crate 4: hope + -ing:** hoping / hopping / hopeing / hoppping

**Starting setup:** Crate 1: grab + -ed: grabed; Crate 2: smile + -ing: smileing; Crate 3: try + -ed: tryed; Crate 4: hope + -ing: hopping

**A correct setup:** Crate 1: grab + -ed: grabbed; Crate 2: smile + -ing: smiling; Crate 3: try + -ed: tried; Crate 4: hope + -ing: hoping

**When it works:** “Grabbed, smiling, tried, hoping!” cheers Sam. “Loaded before the tide.”

**Hints, one at a time:**

1. Grab has a short a, so double the b. Smile and hope drop the e.
2. Try ends with consonant + y, so y changes to i before -ed.
3. Grabbed, smiling, tried and hoping.

**Another way to picture it:** Organise the rules: double after a short vowel, drop a final e, and change consonant + y to i.

### Sunrise load or moonlight load

Final challenge (stage 7). Skill: Build words with prefixes and plurals. ID: `spelling-harbour-l8`.

**Sam says:** “Two boats sail tonight,” says Sam. “The Sunrise order is swimming, their, boxes. The Moonlight order is smiling, there, babies. Load one complete order — do not mix the two. Predict: can both orders be correct?”

**Player instruction:** Choose the Sunrise or Moonlight order card, then load its three correctly spelled crates without mixing orders.

- **Choose your order card:** Sunrise load / Moonlight load / Banana load / Invisible load
- **Crate 1: verb + -ing:** swimming / smiling / swiming / smileing
- **Crate 2: homophone:** their / there / they’re / theirs
- **Crate 3: plural:** boxes / babies / boxs / babys

**Starting setup:** Choose your order card: Banana load; Crate 1: verb + -ing: swiming; Crate 2: homophone: they’re; Crate 3: plural: boxs

**A correct setup:** Choose your order card: Sunrise load; Crate 1: verb + -ing: swimming; Crate 2: homophone: their; Crate 3: plural: boxes

**When it works:** “The Sunrise load, swimming, their, boxes,” says Sam. “Ready to sail.”

**Hints, one at a time:**

1. Choose your order first, then check each crate against that order.
2. Sunrise: swimming, their, boxes. Moonlight words belong to the other boat.
3. The Sunrise load works — and so does the Moonlight load, smiling, there, babies.

**Another way to picture it:** Each order is a complete set. Mixing crates from two orders leaves both boats wrong.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Running and dancing crates

Challenge (stage 4). Skill: Add suffixes with spelling rules. ID: `spelling-harbour-r1`.

**Sam says:** “More suffix crates,” says Sam. “Run doubles its n, dance drops its e, and clap doubles its p.”

**Player instruction:** Choose the correct spelling for run + -ing, dance + -ing and clap + -ed.

- **Crate 1: run + -ing:** running / runing / runnning / runeeng
- **Crate 2: dance + -ing:** dancing / danceing / danccing / dansing
- **Crate 3: clap + -ed:** clapped / claped / clappd / clapt

**Starting setup:** Crate 1: run + -ing: runing; Crate 2: dance + -ing: danceing; Crate 3: clap + -ed: claped

**A correct setup:** Crate 1: run + -ing: running; Crate 2: dance + -ing: dancing; Crate 3: clap + -ed: clapped

**When it works:** “Running, dancing, clapped,” reads Sam. “Suffix rules remembered.”

**Hints, one at a time:**

1. Run and clap have short vowels, so double the last consonant.
2. Dance ends in e, so drop the e before -ing.
3. Running, dancing and clapped.

**Another way to picture it:** Double after a short vowel; drop a final e before -ing.

### Come here and listen

Challenge (stage 4). Skill: Choose homophones by meaning. ID: `spelling-harbour-r2`.

**Sam says:** “Here is a place, hear is for ears,” says Sam. “And too means also. Listen carefully and choose by meaning.”

**Player instruction:** Read the sentences and choose the homophone whose meaning fits each gap.

- **Come ___ and stand by me:** here / hear / heere / hier
- **Can you ___ the gulls?:** hear / here / heere / hier
- **I want to come \___!:** too / to / two / toe

**Starting setup:** Come ___ and stand by me: hear; Can you ___ the gulls?: here; I want to come ___!: to

**A correct setup:** Come ___ and stand by me: here; Can you ___ the gulls?: hear; I want to come ___!: too

**When it works:** “Here, hear and too,” nods Sam. “You chose by meaning, not sound.”

**Hints, one at a time:**

1. Stand in this place: here. Ears hear the gulls.
2. Too means also: I want to come also.
3. Come here, hear the gulls, and come too.

**Another way to picture it:** Hear contains ear. Here is a place, like there. Too means also.

### Prefixes and wishes

Challenge (stage 4). Skill: Build words with prefixes and plurals. ID: `spelling-harbour-r3`.

**Sam says:** “Un- means not, re- means again,” says Sam. “And wish ends with sh, so its plural needs -es.”

**Player instruction:** Choose the correct spelling for not kind, do again, and more than one wish.

- **Crate 1: un- + kind (not kind):** unkind / unkined / uncind / unkindd
- **Crate 2: re- + do (do again):** redo / redoo / reedoo / redoe
- **Crate 3: plural of wish:** wishes / wishs / wishies / wishess

**Starting setup:** Crate 1: un- + kind (not kind): unkined; Crate 2: re- + do (do again): redoo; Crate 3: plural of wish: wishs

**A correct setup:** Crate 1: un- + kind (not kind): unkind; Crate 2: re- + do (do again): redo; Crate 3: plural of wish: wishes

**When it works:** “Unkind, redo, wishes,” says Sam. “Word building at its best.”

**Hints, one at a time:**

1. Keep the root whole: un + kind, re + do.
2. Wish ends with an sh sound, so add -es for the plural.
3. Unkind, redo and wishes.

**Another way to picture it:** Prefixes join whole root words. Plurals after sh, ch, s or x add -es.

## Bonus mission

Unlocked when every skill is secure.

### Crates with quiet letters

Bonus mission (stage 8). Skill: Build words with prefixes and plurals. ID: `spelling-harbour-bonus`.

**Sam says:** Sam lowers his voice. “These crates carry tricky words. Knight has a silent k, thought has the -ough pattern, and island hides a silent s.”

**Player instruction:** Choose the correct spelling for a brave knight, thought, and an island.

- **Crate 1: a brave ___ in armour:** knight / night / knite / nigt
- **Crate 2: I ___ about it:** thought / thort / though / thawt
- **Crate 3: land with sea all round:** island / iland / iseland / eyeland

**Starting setup:** Crate 1: a brave ___ in armour: night; Crate 2: I ___ about it: thort; Crate 3: land with sea all round: iland

**A correct setup:** Crate 1: a brave ___ in armour: knight; Crate 2: I ___ about it: thought; Crate 3: land with sea all round: island

**When it works:** “Knight, thought, island,” whispers Sam. “Quiet letters, perfectly loaded.”

**Hints, one at a time:**

1. Knight starts with a silent k: k-n-i-g-h-t. Night is the dark time.
2. Thought is spelled t-h-o-u-g-h-t. Island has a silent s.
3. Knight, thought and island.

**Another way to picture it:** Some letter patterns must be remembered: silent k in knight, -ough in thought, silent s in island.

## Compare endings

**Load the other boat** · Predict first: if you loaded the other order, which three crates would change? Then load that different boat.

Both loads have a suffix word, a homophone and a plural. What changed between the Sunrise and Moonlight orders?

## Design your own

This experiment and the ending comparison keep the original result and award no XP.

### Load a boat your way

Unscored design challenge. Skill: Add suffixes with spelling rules. ID: `spelling-harbour-design`.

**Sam says:** “Design your own load,” says Sam. “Choose a spelling pattern card — double the last letter, drop the e, or change y to i — then load three words that all follow your pattern.”

**Player instruction:** Choose a pattern card, then choose three correctly spelled words that all follow that pattern. Do not mix patterns.

- **Choose your pattern card:** Double the last letter / Drop the e / Change y to i / Add letters anywhere
- **Crate 1: first word:** hopping / hoping / cried / hoppping
- **Crate 2: second word:** stopped / smiling / tried / stoped
- **Crate 3: third word:** running / dancing / happily / runing

**Starting setup:** Choose your pattern card: Double the last letter; Crate 1: first word: hoping; Crate 2: second word: tried; Crate 3: third word: runing

**A correct setup:** Choose your pattern card: Double the last letter; Crate 1: first word: hopping; Crate 2: second word: stopped; Crate 3: third word: running

**When it works:** “Your own boat, loaded by one clear pattern,” says Sam. “Harbour master approved.”

**Hints, one at a time:**

1. Choose your pattern first. Then check every word against it.
2. Hopping, stopped and running all double the last letter.
3. The double-letter load works — and so do the drop-the-e and y-to-i loads.

**Another way to picture it:** Organise words by pattern: doubling words, drop-the-e words and y-to-i words each make one coherent load.

## Feedback for each misconception

- `suffix-double`: “Check the doubled letter,” says Sam. “After a short vowel, write the last consonant twice, then add the ending: hopping, stopped.”
- `suffix-drop-e`: “Drop the final e before -ing,” says Sam. “Making and hoping have no e in the middle.”
- `suffix-y`: “Change the y to i first,” says Sam. “Carried, happier and cried all swap y for i.”
- `suffix-spelling`: “Check the suffix rule for that crate,” says Sam. “Swim doubles its m, and smile drops its e.”
- `homophone-meaning`: “Those words sound the same, so choose by meaning,” says Sam. “Read the sentence and ask what it means.”
- `homophone-other`: “That word does not even sound right here,” says Sam. “Say the sentence aloud, then choose the word that fits the sound and the meaning.”
- `homophone-spelling`: “That spelling is not an English word,” says Sam. “Hear has ear inside it, and here is a place.”
- `suffix-e-letters`: “You dropped the e, and that is right,” says Sam. “Now check the other letters. Each one stays the same, and nothing doubles before -ing.”
- `suffix-y-letters`: “You changed the y to i, and that is right,” says Sam. “Now check the other letters and the ending you were asked to add.”
- `prefix-spelling`: “Keep the root word whole after the prefix,” says Sam. “Un + happy, re + write, dis + appear.”
- `plural-ending`: “Check the plural ending,” says Sam. “Boxes and wishes add -es, babies changes y to i, and days just adds -s.”
- `silent-letter`: “That word hides quiet letters,” says Sam. “Remember the silent k in knight, -ough in thought and silent s in island.”
- `finale-mixed-load`: “You have mixed the two orders,” says Sam. “Load one complete order: Sunrise or Moonlight, with all three of its crates.”
- `design-pattern-card`: “That is not a spelling pattern,” says Sam. “Choose double the last letter, drop the e, or change y to i.”
- `design-spelling`: “One crate is misspelled,” says Sam. “Check each word letter by letter against its pattern.”
- `design-mixed-pattern`: “You have mixed spelling patterns,” says Sam. “Load three words that all follow the pattern on your card.”

## Rewards and recap

- **Cargo Loader:** finish the mission.
- **Check the Pattern Star:** solve a level after a test that did not work.
- **Harbour Spelling Master:** make every skill secure.
- One golden harbour whistle is collected for each level.

- Adding suffixes: double the consonant after a short vowel, drop a final e, and change consonant + y to i.
- Homophones sound the same, so choose by meaning: their, there and they’re; to, too and two; here and hear.
- Prefixes join whole root words, plurals use -s, -es or -ies, and some words hide silent letters.
