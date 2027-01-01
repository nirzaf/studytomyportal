# The Word Garden

Generated from `../../packages/game-engine/word-garden.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Vocabulary planting puzzle
- **Setting:** A sunny walled garden where word-seeds grow in labelled beds, with a watering can, seed packets and a potting bench.
- **Player role:** Word gardener
- **Guide:** Hazel, a hedgehog gardener with a leaf hat, a watering can and seed packets in her apron
- **Mission:** Plant Hazel’s word beds for the garden show, using clues, word families and affixes.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Hello. I am Hazel the hedgehog, and I grow words in this garden.
>
> Every seed label has a sentence. The words around a new word are clues to its meaning.
>
> Help me plant synonyms and antonyms, and build new words with prefixes and suffixes.

## Educational mapping

| Skill                                  | Learning objective                                                                                                          | Mechanic                                                                                        | Evidence                                                                                             |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Work out word meanings from clues      | Work out the meaning of an unfamiliar word from the words around it in a sentence.                                          | Read the sentence on the seed label, choose the meaning, and pick the clue words that prove it. | Chooses a meaning that fits the sentence and identifies the clue words.                              |
| Use synonyms, antonyms and shades      | Choose synonyms and antonyms and order words by shade of meaning, such as small, large, huge and enormous.                  | Plant word family members in a bed: same meaning, opposite meaning, weaker and stronger shades. | Distinguishes synonyms from antonyms and picks the right shade for the sentence.                     |
| Build words with prefixes and suffixes | Build words with prefixes un-, dis-, re- and pre- and suffixes -ful, -less, -ness and -ly, and say how the meaning changes. | Join a prefix or suffix seed to a root word to build a word with the target meaning.            | Chooses the affix that gives the target meaning and rejects affixes that reverse it or make no word. |

## Scene

Word-seeds sprout in labelled beds as choices are planted, Hazel watches with her watering can, and the garden sign shows the sentence.

## Levels

### A very tired puppy

Tutorial (stage 2). Skill: Work out word meanings from clues. ID: `word-garden-l1`.

**Hazel says:** Hazel the hedgehog opens the gate. “Read my seed label: The puppy was exhausted after running all day, so it curled up and slept. The other words are clues.”

**Player instruction:** Plant three seeds. Choose what exhausted means, the clue words that tell you, and a word that could replace exhausted.

- **What exhausted means:** very tired / wide awake / very hungry / very noisy
- **Clue words in the sentence:** the puppy / running all day, then slept / was / curled
- **A word to replace exhausted:** energetic / thirsty / worn out / exhaled

**Starting setup:** What exhausted means: wide awake; Clue words in the sentence: the puppy; A word to replace exhausted: energetic

**A correct setup:** What exhausted means: very tired; Clue words in the sentence: running all day, then slept; A word to replace exhausted: worn out

**When it works:** “Exhausted means very tired,” says Hazel. “The clues told you.”

**Hints, one at a time:**

1. Look at what the puppy did before and after: running, then sleeping.
2. A puppy that sleeps after running all day needs rest, not food.
3. Exhausted means very tired. Worn out can replace it.

**Another way to picture it:** Clue words sit around a new word. Running all day and then sleeping both point to tired.

### How big is enormous?

Guided exploration (stage 3). Skill: Use synonyms, antonyms and shades. ID: `word-garden-l2`.

**Hazel says:** “Words for size grow in a row, from small to huge,” says Hazel. “The enormous elephant cannot fit through my little gate.”

**Player instruction:** Plant a synonym for enormous, its antonym (opposite), and a word that means big, but is weaker than enormous.

- **Synonym for enormous:** big / huge / grey / sleepy
- **Antonym of enormous:** gigantic / massive / tiny / wide
- **Means big, but weaker than enormous:** small / enormous / large / vast

**Starting setup:** Synonym for enormous: big; Antonym of enormous: gigantic; Means big, but weaker than enormous: enormous

**A correct setup:** Synonym for enormous: huge; Antonym of enormous: tiny; Means big, but weaker than enormous: large

**When it works:** “Huge, tiny and large,” says Hazel. “Same family, different sizes.”

**Hints, one at a time:**

1. A synonym means nearly the same. An antonym means the opposite.
2. Enormous is much stronger than big. Its opposite is very, very small.
3. Huge is the synonym, tiny is the antonym, and large means big but is weaker than enormous.

**Another way to picture it:** Shades of meaning are like steps: small, large, huge, enormous. Big and large sit on the same step.

### Prefixes at the front gate

Challenge (stage 4). Skill: Build words with prefixes and suffixes. ID: `word-garden-l3`.

**Hazel says:** “A prefix grows at the front of a word and changes its meaning,” says Hazel. “Un- can mean not, and re- can mean again.”

**Player instruction:** Build three words: one meaning not happy, one meaning full of care, and one meaning do again.

- **Word meaning not happy:** re- + happy / un- + happy / pre- + happy / dis- + happy
- **Word meaning full of care:** care + -less / care + -ness / care + -ful / care + -ly
- **Word meaning do again:** un- + do / pre- + do / dis- + do / re- + do

**Starting setup:** Word meaning not happy: re- + happy; Word meaning full of care: care + -less; Word meaning do again: un- + do

**A correct setup:** Word meaning not happy: un- + happy; Word meaning full of care: care + -ful; Word meaning do again: re- + do

**When it works:** “Unhappy, careful, redo,” says Hazel. “Three new words from old roots.”

**Hints, one at a time:**

1. Un- means not. Re- means again. The suffix -ful means full of.
2. Careless means without care, so it is the opposite of full of care.
3. Unhappy, careful and redo are the three built words.

**Another way to picture it:** A prefix goes before the root word. A suffix goes after it. Both change the meaning.

### The vase that cracked

Challenge (stage 4). Skill: Work out word meanings from clues. ID: `word-garden-l4`.

**Hazel says:** Hazel points to a label: “The fragile vase cracked when it fell, so we wrapped it in soft cloth. Which clue tells you most clearly?”

**Player instruction:** Choose what fragile means, the clearest clue words, and an antonym of fragile.

- **What fragile means:** very strong / easily broken / very heavy / made of glass
- **Clearest clue words:** the vase / so we / in soft cloth / cracked when it fell
- **Antonym of fragile:** delicate / sturdy / breakable / fragment

**Starting setup:** What fragile means: very strong; Clearest clue words: the vase; Antonym of fragile: delicate

**A correct setup:** What fragile means: easily broken; Clearest clue words: cracked when it fell; Antonym of fragile: sturdy

**When it works:** “Fragile means easily broken,” says Hazel. “Handle with care.”

**Hints, one at a time:**

1. Something that cracks when it falls is not strong.
2. Fragile things break easily, so people wrap them to protect them.
3. Fragile means easily broken. Sturdy is its opposite.

**Another way to picture it:** Delicate and breakable mean nearly the same as fragile. An antonym must mean the opposite: sturdy.

### Cross, angry, furious

Problem-solving mission (stage 5). Skill: Use synonyms, antonyms and shades. ID: `word-garden-l5`.

**Hazel says:** “Feelings have shades too,” says Hazel. “Tom was furious when his tower fell — much more than a bit cross.”

**Player instruction:** Plant a synonym for furious, its antonym, and the weakest word for feeling angry.

- **Synonym for furious:** cross / very angry / pleased / tired
- **Antonym of furious:** angry / shouting / calm / furry
- **Weakest angry word:** enraged / livid / fuming / slightly annoyed

**Starting setup:** Synonym for furious: cross; Antonym of furious: angry; Weakest angry word: enraged

**A correct setup:** Synonym for furious: very angry; Antonym of furious: calm; Weakest angry word: slightly annoyed

**When it works:** “Furious is the top of the angry steps,” says Hazel. “Calm is far below.”

**Hints, one at a time:**

1. Furious is a very strong angry word, stronger than cross.
2. The opposite of furious is a quiet, peaceful feeling.
3. Very angry, calm, and slightly annoyed as the weakest shade.

**Another way to picture it:** Enraged, livid and fuming are all strong shades. Slightly annoyed is only a little bit angry.

### Dislike, preview, kindness

Problem-solving mission (stage 5). Skill: Build words with prefixes and suffixes. ID: `word-garden-l6`.

**Hazel says:** “Dis- can mean not, pre- means before, and -ness makes a word for a state or quality,” says Hazel, watering the roots.

**Player instruction:** Build three words: one meaning do not like, one meaning see before, and one meaning the quality of being kind.

- **Word meaning do not like:** un- + like / dis- + like / re- + like / pre- + like
- **Word meaning see before:** re- + view / un- + view / pre- + view / dis- + view
- **Word for the quality of being kind:** kind + -ly / kind + -less / kind + -ful / kind + -ness

**Starting setup:** Word meaning do not like: un- + like; Word meaning see before: re- + view; Word for the quality of being kind: kind + -ly

**A correct setup:** Word meaning do not like: dis- + like; Word meaning see before: pre- + view; Word for the quality of being kind: kind + -ness

**When it works:** “Dislike, preview, kindness,” says Hazel. “Each affix did its job.”

**Hints, one at a time:**

1. Unlike means different from. The word for do not like needs another prefix.
2. Review means look again. Preview means see something early, before the main event.
3. Dislike, preview and kindness are the three built words.

**Another way to picture it:** Kindly tells how someone acts. Kindness names the quality itself, because -ness makes a naming word.

### Ice on the narrow path

Advanced mission (stage 6). Skill: Work out word meanings from clues. ID: `word-garden-l7`.

**Hazel says:** Hazel reads the last label slowly: “Although the path was treacherous with ice, Ana walked slowly and held the rail.”

**Player instruction:** Choose what treacherous means, the clue words, and a synonym for treacherous.

- **What treacherous means:** safe / long / dangerous / icy
- **Clue words in the sentence:** the path / ice, walked slowly, held the rail / Ana walked / although
- **Synonym for treacherous:** treasure / steady / slippery / risky

**Starting setup:** What treacherous means: safe; Clue words in the sentence: the path; Synonym for treacherous: treasure

**A correct setup:** What treacherous means: dangerous; Clue words in the sentence: ice, walked slowly, held the rail; Synonym for treacherous: risky

**When it works:** “Treacherous means dangerous,” says Hazel. “You used every clue.”

**Hints, one at a time:**

1. Ana walked slowly and held the rail. Why would she do that?
2. Ice on a path can make you fall. The word describes danger, not just ice.
3. Treacherous means dangerous. Risky is a synonym.

**Another way to picture it:** Treasure looks a little like treacherous, but it means something precious. Similar spelling is not similar meaning.

### Two story beds for the show

Final challenge (stage 7). Skill: Use synonyms, antonyms and shades. ID: `word-garden-l8`.

**Hazel says:** “For the garden show, plant a pair of words that tells one story,” says Hazel. “Either not happy with full of care, or do not like with without hope. Predict: can both stories grow?”

**Player instruction:** Build a matching pair: a prefix and root for the first word, and a root and suffix for the second. The pair must tell one of Hazel’s two stories.

- **First word prefix:** un- / dis- / re- / pre-
- **First word root:** happy / like / do / view
- **Second word root:** care / hope / help / joy
- **Second word suffix:** -ful / -less / -ness / -ly

**Starting setup:** First word prefix: re-; First word root: do; Second word root: help; Second word suffix: -ful

**A correct setup:** First word prefix: un-; First word root: happy; Second word root: care; Second word suffix: -ful

**When it works:** A sad but caring bed: unhappy beside careful, both in bloom.

**Hints, one at a time:**

1. Choose one story first, then build both of its words.
2. Not happy needs un-. Full of care needs -ful. The other story uses dis- and -less.
3. Unhappy with careful works — and dislike with hopeless tells the other story.

**Another way to picture it:** The two words must match as a pair. Real words from different stories do not fit the show rules.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### The two-hundred-year tree

Challenge (stage 4). Skill: Work out word meanings from clues. ID: `word-garden-r1`.

**Hazel says:** “One more label,” says Hazel. “The ancient tree was planted two hundred years ago, and birds sang in its branches.”

**Player instruction:** Choose what ancient means, the clue words, and an antonym of ancient.

- **What ancient means:** brand new / very old / very tall / green
- **Clue words in the sentence:** the tree / in its branches / planted two hundred years ago / birds sang
- **Antonym of ancient:** old / antique / ancestor / modern

**Starting setup:** What ancient means: brand new; Clue words in the sentence: the tree; Antonym of ancient: old

**A correct setup:** What ancient means: very old; Clue words in the sentence: planted two hundred years ago; Antonym of ancient: modern

**When it works:** “Ancient means very old,” says Hazel. “Older than my gate.”

**Hints, one at a time:**

1. Two hundred years is a very long time.
2. Ancient is stronger than just old.
3. Ancient means very old. Modern is its opposite.

**Another way to picture it:** An ancestor is a person from long ago in your family. It looks like ancient but is not its opposite.

### Brave words in a row

Challenge (stage 4). Skill: Use synonyms, antonyms and shades. ID: `word-garden-r2`.

**Hazel says:** “The brave mouse crossed the dark garden,” says Hazel. “Let us grow its word family.”

**Player instruction:** Plant a synonym for brave, its antonym, and a stronger word than brave.

- **Synonym for brave:** frightened / courageous / strong / kind
- **Antonym of brave:** bold / fearless / timid / bravely
- **Stronger than brave:** a little brave / careful / quiet / heroic

**Starting setup:** Synonym for brave: frightened; Antonym of brave: bold; Stronger than brave: a little brave

**A correct setup:** Synonym for brave: courageous; Antonym of brave: timid; Stronger than brave: heroic

**When it works:** “Courageous mouse, heroic heart,” says Hazel proudly.

**Hints, one at a time:**

1. A brave person does something even when it is frightening.
2. Timid means shy and easily frightened.
3. Courageous, timid, and heroic as the stronger shade.

**Another way to picture it:** Bravely tells how someone acts. It is in the family, but it is not the opposite of brave.

### Without hope, quickly, not kind

Challenge (stage 4). Skill: Build words with prefixes and suffixes. ID: `word-garden-r3`.

**Hazel says:** “Three more seeds,” says Hazel. “Remember: -less means without, and -ly often tells how something is done.”

**Player instruction:** Build three words: one meaning without hope, one meaning in a quick way, and one meaning not kind.

- **Word meaning without hope:** hope + -ful / hope + -less / hope + -ness / hope + -ly
- **Word meaning in a quick way:** quick + -ness / quick + -ful / quick + -ly / quick + -less
- **Word meaning not kind:** dis- + kind / re- + kind / pre- + kind / un- + kind

**Starting setup:** Word meaning without hope: hope + -ful; Word meaning in a quick way: quick + -ness; Word meaning not kind: dis- + kind

**A correct setup:** Word meaning without hope: hope + -less; Word meaning in a quick way: quick + -ly; Word meaning not kind: un- + kind

**When it works:** “Hopeless, quickly, unkind,” says Hazel. “Neatly built.”

**Hints, one at a time:**

1. -Less means without. -Ly tells how. Un- can mean not.
2. Hopeful is the opposite of without hope.
3. Hopeless, quickly and unkind are the three built words.

**Another way to picture it:** Not every prefix fits every root. Diskind is not an English word, but unkind is.

## Bonus mission

Unlocked when every skill is secure.

### Ben and the lost map

Bonus mission (stage 8). Skill: Build words with prefixes and suffixes. ID: `word-garden-bonus`.

**Hazel says:** Hazel whispers, “A bonus label: After losing the map, Ben felt hopeless and sat down.”

**Player instruction:** Choose what hopeless means, build the word hopeless from its parts, and plant its antonym.

- **What hopeless means:** full of hope / without hope / very tired / lost
- **Parts that build hopeless:** hope + -ful / hope + -ness / hope + -less / hope + -ly
- **Antonym of hopeless:** sad / hopelessly / helpful / hopeful

**Starting setup:** What hopeless means: full of hope; Parts that build hopeless: hope + -ful; Antonym of hopeless: sad

**A correct setup:** What hopeless means: without hope; Parts that build hopeless: hope + -less; Antonym of hopeless: hopeful

**When it works:** “Hopeless and hopeful, opposites from one root,” says Hazel. “Bonus bloom.”

**Hints, one at a time:**

1. Ben lost the map and sat down. He did not feel full of hope.
2. -Less means without, and -ful means full of.
3. Hopeless means without hope, built from hope + -less. Hopeful is its opposite.

**Another way to picture it:** Helpful looks a little like hopeful, but it means giving help. Check the root and suffix.

## Compare endings

**Grow the other story bed** · Predict first: if your pair told the sad-but-caring story, can the story of do not like and without hope also fit every rule? Then grow that different pair.

Both pairs use a prefix meaning not and a suffix. What changed between the stories, and what stayed the same?

## Design your own

This experiment and the ending comparison keep the original result and award no XP.

### Grow your own word family

Unscored design challenge. Skill: Build words with prefixes and suffixes. ID: `word-garden-design`.

**Hazel says:** “This bed is yours,” says Hazel. “Grow one word with exactly one affix — a prefix or a suffix, not both — and label what it means.”

**Player instruction:** Choose a prefix or no prefix, a root, a suffix or no suffix, and the meaning. Use exactly one affix, and make the meaning match your word.

- **Prefix (or none):** no prefix / un- / dis- / re- / pre-
- **Root word:** happy / care / hope / kind / help
- **Suffix (or none):** no suffix / -ful / -less / -ness / -ly
- **Meaning label:** not happy / full of care / without hope / not kind / giving help

**Starting setup:** Prefix (or none): un-; Root word: care; Suffix (or none): -ful; Meaning label: not happy

**A correct setup:** Prefix (or none): un-; Root word: happy; Suffix (or none): no suffix; Meaning label: not happy

**When it works:** “Your own word, grown from a root and one affix,” says Hazel. “Label it proudly.”

**Hints, one at a time:**

1. Pick a meaning label first, then build the word that means it.
2. Unhappy uses one prefix and no suffix. Careful uses one suffix and no prefix.
3. Unhappy meaning not happy works — so do careful, hopeless, unkind and helpful with their labels.

**Another way to picture it:** Check the affix meaning: un- can mean not, -ful means full of, and -less means without.

## Feedback for each misconception

- `clue-missed`: “That does not fit the clue words,” says Hazel. “Read the whole sentence again and look for words that point to the meaning.”
- `opposite-meaning`: “That is the opposite meaning,” says Hazel. “Check whether you need a synonym, an antonym, or the meaning itself.”
- `not-opposite`: “That word is not the opposite,” says Hazel. “An antonym means the opposite. Say what the first word means, then turn that meaning round.”
- `similar-looking`: “That word only looks similar,” says Hazel. “Similar spelling does not mean similar meaning. Check the root.”
- `shade-of-meaning`: “Right family, wrong shade,” says Hazel. “Is the word too weak or too strong for this sentence?”
- `prefix-meaning`: “That prefix changes the meaning the wrong way,” says Hazel. “Un- and dis- can mean not, re- means again, and pre- means before.”
- `unlike`: “Unlike is a real word, but it means different from,” says Hazel. “Which other prefix makes the word for do not like?”
- `suffix-meaning`: “That suffix does not give the meaning you need,” says Hazel. “-Ful means full of, -less means without, -ness names a quality, and -ly tells how.”
- `not-a-word`: “That seed did not grow — it is not an English word,” says Hazel. “Not every prefix or suffix fits every root.”
- `pair-mismatch`: “Both words are real, but they tell different stories,” says Hazel. “Plant one matching pair: not happy with full of care, or do not like with without hope.”
- `design-no-affix`: “Your word needs one affix to grow,” says Hazel. “Add a prefix or a suffix to the root.”
- `design-two-affixes`: “One affix only in this bed,” says Hazel. “Keep the prefix or the suffix, not both.”
- `design-not-a-word`: “That combination is not an English word,” says Hazel. “Try a different affix with your root.”
- `design-meaning`: “Your word grew, but the label does not match it,” says Hazel. “Read the affix: un- not, -ful full of, -less without.”

## Rewards and recap

- **Word Garden Finisher:** finish the mission.
- **Clue-Spotting Star:** solve a level after a test that did not work.
- **Chief Word Gardener:** make every skill secure.
- One golden seed packet is collected for each level.

- Clue words around a new word tell you its meaning. Check that your meaning fits the whole sentence.
- Synonyms mean nearly the same and antonyms mean the opposite. Shades go from weak to strong, like large, huge, enormous.
- Prefixes grow at the front (un- not, dis- not, re- again, pre- before) and suffixes at the end (-ful full of, -less without, -ness a quality, -ly how).
