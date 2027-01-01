# The Library Data Desk

Generated from `../../packages/game-engine/library-data-desk.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Library lending puzzle
- **Setting:** A cosy library desk with lending slips, a pictogram board, bar charts and a big returns trolley.
- **Player role:** Library data helper
- **Guide:** Bertie, a badger librarian with round glasses, a bow tie and a date stamp
- **Mission:** Finish Bertie’s lending charts and tables for the library noticeboard.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Good morning. I am Bertie the badger, head librarian. Mind the returns trolley.
>
> Every book we lend gets counted. Then we draw pictograms and bar charts so everyone can see the story.
>
> Help me use the scale on each chart, finish the lending tables, and work out which books are borrowed most.

## Educational mapping

| Skill                                  | Learning objective                                                                                     | Mechanic                                                                      | Evidence                                                                                    |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Build scaled pictograms and bar charts | Build pictograms and bar charts where one picture or square stands for 2, 5 or 10 books.               | Stack book pictures or bar squares using the scale in the key or on the axis. | Stacks the right number of pictures or squares for the scale and chooses the correct scale. |
| Complete lending tables                | Complete tables of lending data, find missing values and work out totals.                              | Fill in the table cells and add rows together to find subtotals and totals.   | Enters correct table values, finds a missing value from a total, and adds accurately.       |
| Interpret charts and tables            | Say which is most and least, find differences between amounts, and find totals from charts and tables. | Read the scaled chart, then build the difference and the total.               | Compares amounts using the scale and works out differences and totals.                      |

## Scene

Book pictures and bar squares stack on the noticeboard chart, lending tables fill in row by row, and Bertie watches from the returns trolley.

## Levels

### Pictures worth two books

Tutorial (stage 2). Skill: Build scaled pictograms and bar charts. ID: `library-data-desk-l1`.

**Bertie says:** Bertie stamps the slips. “On Saturday we lent 12 story books and 8 comics. Our pictogram key says 1 picture = 2 books.”

**Player instruction:** Build the pictogram. Stack the right pictures for story books and comics, and choose the scale.

- **Story books pictures or squares:** 0 to 8 in steps of 1
- **Comics pictures or squares:** 0 to 8 in steps of 1
- **Chart scale (key or axis):** 1 picture or square = 2 books / 1 picture or square = 5 books / 1 picture or square = 10 books

**Starting setup:** Story books pictures or squares: 8; Comics pictures or squares: 8; Chart scale (key or axis): 1 picture or square = 5 books

**A correct setup:** Story books pictures or squares: 6; Comics pictures or squares: 4; Chart scale (key or axis): 1 picture or square = 2 books

**When it works:** “Six and four pictures,” says Bertie. “Standing for 12 and 8 books. Splendid.”

**Hints, one at a time:**

1. Each picture stands for 2 books, so we need fewer pictures than books.
2. Count in twos to 12: 2, 4, 6, 8, 10, 12. That is six pictures.
3. Six story pictures and four comic pictures, with 1 picture = 2 books.

**Another way to picture it:** Always read the key first. It tells you what one picture stands for.

### Monday and Tuesday slips

Guided exploration (stage 3). Skill: Complete lending tables. ID: `library-data-desk-l2`.

**Bertie says:** “The lending slips say 10 books on Monday and 15 books on Tuesday,” says Bertie. “Into the table they go.”

**Player instruction:** Fill in the table for Monday and Tuesday, then give the total for the two days.

- **Monday books:** 0 to 40 in steps of 5
- **Tuesday books:** 0 to 40 in steps of 5
- **Total books:** 0 to 50 in steps of 5

**Starting setup:** Monday books: 15; Tuesday books: 10; Total books: 30

**A correct setup:** Monday books: 10; Tuesday books: 15; Total books: 25

**When it works:** “Ten and fifteen make twenty-five,” says Bertie, stamping the table.

**Hints, one at a time:**

1. Copy each day’s number into its own row of the table.
2. Add Monday and Tuesday together: 10 + 15.
3. Monday 10, Tuesday 15, and 25 books in total.

**Another way to picture it:** A table keeps each day in its own row. The total adds all the rows together.

### Which shelf emptied fastest?

Challenge (stage 4). Skill: Interpret charts and tables. ID: `library-data-desk-l3`.

**Bertie says:** The bar chart shows 30 story books, 20 comics and 10 poem books lent this week. “Which kind was borrowed most?” asks Bertie.

**Player instruction:** Choose the kind borrowed most and least, say how many more story books than poem books were lent, and give the total.

- **Borrowed most:** Story books / Comics / Poem books
- **Borrowed least:** Story books / Comics / Poem books
- **How many more?:** 0 to 40 in steps of 5
- **Total books:** 0 to 100 in steps of 10

**Starting setup:** Borrowed most: Comics; Borrowed least: Story books; How many more?: 10; Total books: 50

**A correct setup:** Borrowed most: Story books; Borrowed least: Poem books; How many more?: 20; Total books: 60

**When it works:** “Story books win,” says Bertie. “Twenty more than poems, and 60 books in all.”

**Hints, one at a time:**

1. The tallest bar was borrowed most. The shortest bar was borrowed least.
2. Count on from 10 to 30 to find how many more story books there were.
3. Story books most, poem books least, 20 more story books, and 60 books in total.

**Another way to picture it:** How many more means take the smaller amount away from the bigger amount.

### Bars that count in fives

Challenge (stage 4). Skill: Build scaled pictograms and bar charts. ID: `library-data-desk-l4`.

**Bertie says:** “Fact books are popular: 25 lent. Poem books: 15 lent,” says Bertie. “This bar chart axis counts in fives.”

**Player instruction:** Build the bar chart. Set the bar squares for fact books and poem books, and choose the scale.

- **Fact books pictures or squares:** 0 to 8 in steps of 1
- **Poem books pictures or squares:** 0 to 8 in steps of 1
- **Chart scale (key or axis):** 1 picture or square = 2 books / 1 picture or square = 5 books / 1 picture or square = 10 books

**Starting setup:** Fact books pictures or squares: 8; Poem books pictures or squares: 8; Chart scale (key or axis): 1 picture or square = 2 books

**A correct setup:** Fact books pictures or squares: 5; Poem books pictures or squares: 3; Chart scale (key or axis): 1 picture or square = 5 books

**When it works:** “Five squares and three squares,” says Bertie. “The axis does the counting in fives.”

**Hints, one at a time:**

1. Each square on the axis stands for 5 books.
2. Count in fives to 25: 5, 10, 15, 20, 25. That is five squares.
3. Five fact squares and three poem squares, with 1 square = 5 books.

**Another way to picture it:** Read the numbers up the side of a bar chart. They tell you what each square is worth.

### The missing Tuesday

Challenge (stage 4). Skill: Complete lending tables. ID: `library-data-desk-l5`.

**Bertie says:** Bertie frowns at the table. “Monday 20 books, Wednesday 10 books, and 45 books in total. Tuesday’s number has smudged!”

**Player instruction:** Work out Tuesday’s missing number, give Monday and Tuesday together, and choose the busiest day.

- **Tuesday books (missing value):** 0 to 40 in steps of 5
- **Two days together:** 0 to 60 in steps of 5
- **Busiest day:** Monday / Tuesday / Wednesday

**Starting setup:** Tuesday books (missing value): 10; Two days together: 30; Busiest day: Tuesday

**A correct setup:** Tuesday books (missing value): 15; Two days together: 35; Busiest day: Monday

**When it works:** “Tuesday was 15,” says Bertie. “The total helped us find the missing number.”

**Hints, one at a time:**

1. Monday and Wednesday together make 30 books.
2. The total is 45, so Tuesday is 45 take away 30.
3. Tuesday is 15, Monday and Tuesday together make 35, and Monday was busiest.

**Another way to picture it:** A missing table value can be found from the total: add the known rows, then take away from the total.

### Ten books in every picture

Problem-solving mission (stage 5). Skill: Interpret charts and tables. ID: `library-data-desk-l6`.

**Bertie says:** The pictogram key says 1 picture = 10 books. Story books have 4 pictures, comics have 3 and poem books have 1.

**Player instruction:** Choose the kind borrowed most and least, say how many more story books than comics were lent, and give the total number of books.

- **Borrowed most:** Story books / Comics / Poem books
- **Borrowed least:** Story books / Comics / Poem books
- **How many more?:** 0 to 40 in steps of 5
- **Total books:** 0 to 100 in steps of 10

**Starting setup:** Borrowed most: Comics; Borrowed least: Poem books; How many more?: 30; Total books: 40

**A correct setup:** Borrowed most: Story books; Borrowed least: Poem books; How many more?: 10; Total books: 80

**When it works:** “Eighty books hiding in eight pictures,” chuckles Bertie. “You read the key.”

**Hints, one at a time:**

1. Use the key first: each picture is 10 books, not 1 book.
2. Story books are 4 pictures, so 40 books. Comics are 3 pictures, so 30 books.
3. Story books most, poem books least, 10 more story books than comics, and 80 books in total.

**Another way to picture it:** Do not just count pictures. Multiply each row by the key: count in tens.

### A whole week in tens

Advanced mission (stage 6). Skill: Build scaled pictograms and bar charts. ID: `library-data-desk-l7`.

**Bertie says:** “A busy week!” says Bertie. “Monday 40 books, Tuesday 70 books and Wednesday 30 books. The key says 1 picture = 10 books.”

**Player instruction:** Build the pictogram for all three days, and choose the scale.

- **Monday pictures or squares:** 0 to 8 in steps of 1
- **Tuesday pictures or squares:** 0 to 8 in steps of 1
- **Wednesday pictures or squares:** 0 to 8 in steps of 1
- **Chart scale (key or axis):** 1 picture or square = 2 books / 1 picture or square = 5 books / 1 picture or square = 10 books

**Starting setup:** Monday pictures or squares: 8; Tuesday pictures or squares: 8; Wednesday pictures or squares: 8; Chart scale (key or axis): 1 picture or square = 5 books

**A correct setup:** Monday pictures or squares: 4; Tuesday pictures or squares: 7; Wednesday pictures or squares: 3; Chart scale (key or axis): 1 picture or square = 10 books

**When it works:** “Four, seven and three pictures,” says Bertie. “A whole busy week on one chart.”

**Hints, one at a time:**

1. Each picture stands for 10 books.
2. Count in tens for Tuesday: 10, 20, 30, 40, 50, 60, 70. That is seven pictures.
3. Four Monday pictures, seven Tuesday pictures and three Wednesday pictures, with 1 picture = 10 books.

**Another way to picture it:** Work one row at a time, counting in tens for each day.

### Two weeks, same story

Final challenge (stage 7). Skill: Complete lending tables. ID: `library-data-desk-l8`.

**Bertie says:** “For the noticeboard I need a week with 60 books in total,” says Bertie. “Monday must lend 20 more books than Wednesday, every day at least 10, and Monday busiest. Predict: is there more than one week that fits?”

**Player instruction:** Build a week in the table: 60 books in total, Monday 20 more than Wednesday, at least 10 books each day. Choose the busiest day.

- **Monday books:** 0 to 40 in steps of 5
- **Tuesday books:** 0 to 40 in steps of 5
- **Wednesday books:** 0 to 40 in steps of 5
- **Busiest day:** Monday / Tuesday / Wednesday

**Starting setup:** Monday books: 20; Tuesday books: 20; Wednesday books: 20; Busiest day: Monday

**A correct setup:** Monday books: 30; Tuesday books: 20; Wednesday books: 10; Busiest day: Monday

**When it works:** A steady week: 30, 20, 10. Sixty books in total.

**Hints, one at a time:**

1. Pick Wednesday first. Monday is always 20 more than Wednesday.
2. Try Wednesday 10. Then Monday is 30, and Tuesday must make the total 60.
3. Monday 30, Tuesday 20 and Wednesday 10 works — and there is another week that fits too.

**Another way to picture it:** Wednesday and Monday move together, 20 apart. Tuesday fills whatever is left of the 60.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Saturday fives

Challenge (stage 4). Skill: Build scaled pictograms and bar charts. ID: `library-data-desk-r1`.

**Bertie says:** “Saturday lending: 20 story books and 10 comics,” says Bertie. “The key says 1 picture = 5 books.”

**Player instruction:** Build the pictogram. Stack the right pictures for story books and comics, and choose the scale.

- **Story books pictures or squares:** 0 to 8 in steps of 1
- **Comics pictures or squares:** 0 to 8 in steps of 1
- **Chart scale (key or axis):** 1 picture or square = 2 books / 1 picture or square = 5 books / 1 picture or square = 10 books

**Starting setup:** Story books pictures or squares: 8; Comics pictures or squares: 8; Chart scale (key or axis): 1 picture or square = 2 books

**A correct setup:** Story books pictures or squares: 4; Comics pictures or squares: 2; Chart scale (key or axis): 1 picture or square = 5 books

**When it works:** “Four and two pictures,” says Bertie. “Saturday, sorted in fives.”

**Hints, one at a time:**

1. Each picture stands for 5 books.
2. Count in fives to 20: 5, 10, 15, 20. That is four pictures.
3. Four story pictures and two comic pictures, with 1 picture = 5 books.

**Another way to picture it:** Read the key before you stack a single picture.

### Smudge on the second row

Challenge (stage 4). Skill: Complete lending tables. ID: `library-data-desk-r2`.

**Bertie says:** “Monday 15 books, Wednesday 25 books, 55 books in total,” says Bertie. “Tuesday has smudged again.”

**Player instruction:** Work out Tuesday’s missing number, give Tuesday and Wednesday together, and choose the busiest day.

- **Tuesday books (missing value):** 0 to 40 in steps of 5
- **Two days together:** 0 to 60 in steps of 5
- **Busiest day:** Monday / Tuesday / Wednesday

**Starting setup:** Tuesday books (missing value): 25; Two days together: 50; Busiest day: Tuesday

**A correct setup:** Tuesday books (missing value): 15; Two days together: 40; Busiest day: Wednesday

**When it works:** “Tuesday was 15, and Wednesday was busiest,” says Bertie, rewriting the row.

**Hints, one at a time:**

1. Monday and Wednesday together make 40 books.
2. Tuesday is 55 take away 40.
3. Tuesday is 15, Tuesday and Wednesday together make 40, and Wednesday was busiest.

**Another way to picture it:** Add the known rows first, then take that away from the total to find the missing row.

### Comics take the lead

Challenge (stage 4). Skill: Interpret charts and tables. ID: `library-data-desk-r3`.

**Bertie says:** The chart shows 25 comics, 15 story books and 5 poem books lent. “A comics week!” laughs Bertie.

**Player instruction:** Choose the kind borrowed most and least, say how many more comics than poem books were lent, and give the total.

- **Borrowed most:** Story books / Comics / Poem books
- **Borrowed least:** Story books / Comics / Poem books
- **How many more?:** 0 to 40 in steps of 5
- **Total books:** 0 to 100 in steps of 5

**Starting setup:** Borrowed most: Story books; Borrowed least: Comics; How many more?: 10; Total books: 35

**A correct setup:** Borrowed most: Comics; Borrowed least: Poem books; How many more?: 20; Total books: 45

**When it works:** “Comics most, poems least,” says Bertie. “Twenty more comics, 45 in all.”

**Hints, one at a time:**

1. The biggest amount was borrowed most. The smallest amount was borrowed least.
2. Count on from 5 to 25 to find how many more comics there were.
3. Comics most, poem books least, 20 more comics, and 45 books in total.

**Another way to picture it:** Most means the biggest number, wherever it sits on the chart.

## Bonus mission

Unlocked when every skill is secure.

### The record-breaking week

Bonus mission (stage 8). Skill: Interpret charts and tables. ID: `library-data-desk-bonus`.

**Bertie says:** Bertie polishes his glasses. “Monday 60 books, Tuesday 30 books and Wednesday 50 books. Our busiest week ever!”

**Player instruction:** Choose the busiest and quietest days, say how many more books Monday lent than Tuesday, and give the total for the three days.

- **Busiest day:** Monday / Tuesday / Wednesday
- **Quietest day:** Monday / Tuesday / Wednesday
- **How many more?:** 0 to 90 in steps of 10
- **Total books:** 0 to 160 in steps of 10

**Starting setup:** Busiest day: Wednesday; Quietest day: Monday; How many more?: 60; Total books: 100

**A correct setup:** Busiest day: Monday; Quietest day: Tuesday; How many more?: 30; Total books: 140

**When it works:** “One hundred and forty books!” cheers Bertie. “A record week, perfectly charted.”

**Hints, one at a time:**

1. The biggest number is the busiest day. The smallest number is the quietest.
2. Count on from 30 to 60 to find how many more books Monday lent.
3. Monday busiest, Tuesday quietest, 30 more books on Monday, and 140 books in total.

**Another way to picture it:** Add in parts: 60 + 50 = 110, then add the 30 from Tuesday.

## Compare endings

**Build the other week** · Predict first: can Tuesday lend fewer books than Wednesday and still fit every rule? Then build that different week.

Both weeks total 60 and Monday beats Wednesday by 20. What changed, and what stayed the same?

## Design your own

This experiment and the ending comparison keep the original result and award no XP.

### Design your own pictogram

Unscored design challenge. Skill: Build scaled pictograms and bar charts. ID: `library-data-desk-design`.

**Bertie says:** “Design a pictogram for the noticeboard,” says Bertie. “Story books and comics, 60 books in total, with 20 more story books than comics. You choose the scale.”

**Player instruction:** Choose a scale and stack pictures so story books and comics total 60 books, with 20 more story books than comics. Both rows need at least one picture.

- **Story books pictures or squares:** 0 to 8 in steps of 1
- **Comics pictures or squares:** 0 to 8 in steps of 1
- **Chart scale (key or axis):** 1 picture or square = 2 books / 1 picture or square = 5 books / 1 picture or square = 10 books

**Starting setup:** Story books pictures or squares: 4; Comics pictures or squares: 4; Chart scale (key or axis): 1 picture or square = 5 books

**A correct setup:** Story books pictures or squares: 8; Comics pictures or squares: 4; Chart scale (key or axis): 1 picture or square = 5 books

**When it works:** “Your own pictogram, and the scale does the heavy lifting,” says Bertie. “Noticeboard ready.”

**Hints, one at a time:**

1. First work out the books: 60 in total and 20 more story books means 40 story books and 20 comics.
2. With 1 picture = 5 books, count in fives to 40 and to 20.
3. Eight story pictures and four comic pictures at 1 picture = 5 books — or try a bigger scale.

**Another way to picture it:** The same 40 and 20 books can be drawn with different scales. Bigger scales need fewer pictures.

## Feedback for each misconception

- `chart-count`: “Count the pictures again, using the key,” says Bertie. “Each picture stands for more than one book.”
- `bar-height`: “Check the bar against the axis numbers,” says Bertie. “Each square is worth more than one book.”
- `scale-key`: “The pictures are right, but the scale is wrong,” says Bertie. “Read the key or the axis numbers again.”
- `table-entry`: “That row of the table is not right,” says Bertie. “Check the lending slips, and use the total to find a missing value.”
- `table-total`: “Add the rows together again,” says Bertie. “Count in fives or tens to help.”
- `most-count`: “Most means the biggest amount,” says Bertie. “Look for the tallest bar or the biggest number.”
- `least-count`: “Least means the smallest amount,” says Bertie. “Look for the shortest bar or the smallest number.”
- `adding-instead`: “You added the two amounts,” says Bertie. “How many more means take the smaller amount away from the bigger amount.”
- `data-difference`: “Count on from the smaller amount to the bigger amount,” says Bertie. “That gap is how many more.”
- `data-total`: “Add every row together,” says Bertie. “Read each amount carefully first, using the key or the scale if there is one.”
- `finale-total`: “The three days must add to exactly 60 books,” says Bertie. “Add Monday, Tuesday and Wednesday again.”
- `finale-difference`: “Monday must lend exactly 20 more books than Wednesday,” says Bertie. “Check those two rows.”
- `finale-each-day`: “Every day must lend at least 10 books,” says Bertie. “No quiet day below ten in this week.”
- `design-empty-row`: “Both rows need at least one picture,” says Bertie. “An empty row tells no story.”
- `design-total`: “Use your scale to turn pictures into books,” says Bertie. “The two rows must total exactly 60 books.”
- `design-difference`: “The total is right,” says Bertie. “Now make story books exactly 20 more than comics.”

## Rewards and recap

- **Data Desk Finisher:** finish the mission.
- **Check-the-Key Star:** solve a level after a test that did not work.
- **Chief Chart Reader:** make every skill secure.
- One golden date stamp is collected for each level.

- Read the key or axis first. One picture or square can stand for 2, 5 or 10 books.
- In a table, a missing value can be found from the total: add the known rows, then take away.
- Most is the biggest amount and least is the smallest. How many more means take the smaller amount from the bigger amount.
