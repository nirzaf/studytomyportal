# Homepage demo walkthrough

A step-by-step guide to testing every demo on the public home page, with what you should see at each step. It also records how the subject content was checked against Cambridge's published syllabuses.

The demos run entirely in the browser. They make no Portal requests and save nothing, so a page refresh resets everything. For how they are built, see [INTERACTIVE_PREVIEWS.md](INTERACTIVE_PREVIEWS.md).

## Before you start

- **Live site:** open https://www.studytomy.com/ in a desktop browser, then again on a phone, or in the browser's phone view.
- **Local copy:** from the repository root, run `bun install --frozen-lockfile`, then `bun run dev:website`, and open the address it prints.
- Try each demo once with a mouse and once with touch. Every drag also works with a tap or the keyboard.
- To see the 2D diagrams instead of 3D, turn on "reduce motion" in your operating system, or choose **Show the diagram** under any 3D picture.

## Part 1. The preview window at the top

The window under "Learning comes alive." has three previews in its menu: **AI Assistant**, **Playground** and **Virtual Labs**. **Try It Now** opens Virtual Labs with the momentum carts already running.

### 1.1 AI Assistant

The answers are written in advance for five topics. No AI service is called, and the window says so: "Sample answers written for this page, not a live AI."

| Step | Do this | You should see |
|---|---|---|
| 1 | Open **AI Assistant** | A greeting, five suggested questions, and a box to type in |
| 2 | Choose "How does a plant cell work?" | A three-paragraph answer, a labelled cell diagram, and the sample lesson lines it came from |
| 3 | Choose **Explain more simply** | The workshop comparison: wall as building, membrane as door, nucleus as office |
| 4 | Choose **Show another example** | The onion skin example: walls and nuclei, no chloroplasts |
| 5 | Choose **Work through it in steps**, then **Show the next step** until the end | Four steps, one at a time, from chlorophyll to glucose |
| 6 | Choose **Give me a question** and pick a wrong answer first | The wrong answer is marked red. The right answer turns green, with its reason |
| 7 | Choose **Create flashcards**, tap a card, then **Next** | The card turns over to show the answer. The counter reads "Card 2 of 4" |
| 8 | Ask "Why do atoms form bonds?" | Sodium gives its electron to chlorine. The animation ends with a sodium ion and a chloride ion |
| 9 | Ask "What happens when two objects collide?" | Two equal carts at 5 m/s and 3 m/s. The total momentum stays the same |
| 10 | Ask "Why are 2/3 and 4/6 equal?" | A bar cut into thirds, then sixths, with the same length shaded |
| 11 | Ask "What is the difference between is, am and are?" | Choose a subject and the right verb lights up |
| 12 | Type "What is the capital of France?" | The preview says the question isn't in its sample lessons, and lists what you can ask |

### 1.2 Playground

Open **Playground**, then each activity in its menu.

| Activity | Do this | You should see |
|---|---|---|
| Equivalent fractions | Raise **Cut each part into** to 2, 3 and 4 | 2/3 becomes 4/6, 6/9 and 8/12, and the shaded length never changes |
| | **Try a challenge**, shade the bottom bar until it matches, then **Check** | Four rounds: 3/4 = 9/12, 2/3 = 6/9, 3/5 = 6/10, 1/2 = 4/8 |
| Area and perimeter | Drag a corner of the rectangle, or tab to it and use the arrow keys | Area and perimeter update together |
| | **Try a challenge** and make area 24 cm² with perimeter 20 cm | It is solved by a 6 × 4 rectangle. A wrong shape gets a hint, not the answer |
| Graph explorer | Move **a, the bend**, **b, the slant** and **c, the height at x = 0** | The curve, its **Turning point** and its **Line of symmetry** update |
| | **Try a challenge** and do all three | Opens downwards through (0, 4), then touches the x-axis once, then becomes a straight line that slopes down |
| Plant cell | Read the orange tip above the picture, then tap any part, its label or its number | The part lights up and its name, job and detail appear beside it. On a phone, the numbers match the list of parts |
| | Turn on **Pull the parts apart**. Drag the picture to turn it | The cell separates into layers and turns |
| | **Start the quiz** and answer all five | Chloroplast, mitochondrion, vacuole, nucleus, then cell membrane |
| Mass and velocity | Change the two carts' mass and velocity | The blocks' areas show each momentum, and their total. A block below the line counts as negative |
| | Choose **Run a Virtual Experiment** | Virtual Labs opens with the same two carts |

### 1.3 Virtual Labs

| Lab | Do this | You should see |
|---|---|---|
| Momentum | Make a prediction in **Predict and test**, then **Test my prediction** | Round 1: the light cart bounces back. Round 2: both carts move on, and the light one leaves faster than 3 m/s |
| | **Change the values myself**. Set A to 2 kg at 5 m/s and B to 3 kg at rest. Set **Bounciness (restitution)** to 0 | They stick and move at 2 m/s. Total momentum 10 kg m/s before and after. 15 J of kinetic energy is lost |
| | Set two equal masses at 5 and −3 m/s, bounciness 1 | The carts swap velocities and nothing is lost |
| Electric circuit | Set 12 V, resistor 0 Ω | 1.2 A, and the bulb at 14.4 W |
| | Open the switch | No current, and the whole battery voltage across the gap |
| | **Try a challenge**: 9 V and 0.3 A | Solved with the resistor at 20 Ω, because the bulb is 10 Ω |
| Light and refraction | Read the tip under the picture, then drag across the picture or use **Angle of incidence** | Air to glass at 45° bends to 28.1°, towards the normal |
| | **Swap the materials** and raise the angle past 41.8° | Total internal reflection, and no refracted ray |
| | **Try a challenge** and trap the light | Solved once the angle is past the critical angle |

Under every 3D picture, check that the line "Drag the picture to turn it." is there. In the refraction lab, it reads "Drag across the picture to aim the light." instead.

## Part 2. The tour of seven demos

Scroll down past the preview window. Each demo loads as you reach it.

| Demo | Do this | You should see |
|---|---|---|
| Study assistant (`#assistant`) | Tap a line of "Why things float", then try **In other words**, **Example** and **Check me** | The answer is joined to its line, with a picture of the forces |
| | Type "How do planes fly?" | "That isn't in this lesson", with links to what it does cover |
| Move the comma (`#activities`) | Drag the comma, or tap a gap, in each of the three sentences | "Let's cook, Amma!", "No, more homework!", then "The teacher, said the student, is asleep." Each correct move changes the picture |
| Equation balance (`#balance`) | Tap weights to lift them off both sides until one box is alone | x + 3 = 7 gives 4, 2x + 1 = 7 gives 3, and 3x + 1 = x + 5 gives 2 |
| Floating tank (`#labs`) | Drag each object into the water, or tap it | Cork, teak and ice float, with 24%, 65% and 92% under water. The egg and the granite sink |
| | Raise **Salt in the water** | The egg rises once the salt passes 12%. The granite still sinks at 20% |
| Practice (`#practice`) | In each subject, pick a wrong answer first | The wrong answer is drawn, so you can see why it doesn't work. Then pick the right one |
| Assignment (`#assignments`) | Answer "Salt in the water" and 0.9, draw the block, then **Hand it in** | Questions 1 and 2 are marked at once. The model drawing appears, and you tick your own two points |
| Learning path (`#paths`) | **Finish this course** for Forces, then Floating, then choose Light or Electricity | Each signal turns green. The train stops at the fork, then reaches the sample certificate |
| Progress (`#progress`) | Look after trying a few demos | A list of what you did, with no scores |

The "Fractions at sea" sample lesson (`#lesson`) is further down. Move the boat and answer "What fraction of the journey is complete?" The answer is 3/4.

## Part 3. Content checked against the Cambridge syllabuses

The website describes Studytomy as teaching Sri Lankan school subjects and makes no claim about Cambridge, so the demos carry no Cambridge stage, grade or code. On 28 December 2026, each fact, worked answer and label was checked against these Cambridge International documents:

- Cambridge Primary Mathematics 0096 and Primary English 0058, curriculum frameworks (2020)
- Cambridge Lower Secondary Mathematics 0862 and Science 0893, curriculum frameworks
- Cambridge IGCSE Biology 0610 (2026–2028), Chemistry 0620 (2026–2028), Mathematics 0580 (2025–2027) and Physics 0625 (2029)
- Cambridge International AS & A Level Biology 9700 (2025–2027), only for the two cell parts that go beyond IGCSE

| Demo | Content | Where Cambridge covers it |
|---|---|---|
| Assistant: plant cell, Playground: plant cell | Wall, membrane, cytoplasm, nucleus, chloroplast, mitochondrion, vacuole | Lower Secondary Science 7Bs.02. IGCSE Biology 2.1.1, which adds ribosomes |
| | Photosynthesis in chloroplasts, respiration in mitochondria | Lower Secondary Science 9Bp.06 and 8Bp.04. IGCSE Biology 6.1.1 and 12.2.1 |
| | Water in the vacuole keeps the cell firm, and wilting | IGCSE Biology 3.2.6 (Core), 3.2.8 and 8.3.7 (Supplement) |
| | Endoplasmic reticulum and Golgi apparatus | Not in IGCSE. AS & A Level Biology 1.2. The page now says so |
| Assistant: bonding | Ions, ionic bond, covalent bond, water | Lower Secondary Science 9Cm.03 to 9Cm.05. IGCSE Chemistry 2.4 and 2.5, where H₂O is a Core dot-and-cross molecule |
| Assistant: collisions, Playground: mass and velocity, Lab: momentum | p = mv, and conservation of momentum in one dimension | IGCSE Physics 1.6. Not in Lower Secondary Science |
| | Elastic collisions and kinetic energy | Beyond IGCSE Physics. The physics is correct |
| Assistant and Playground: fractions | Equivalent fractions | Primary Mathematics 4Nf.04 and 6Nf.03 |
| Assistant: is, am, are | The verb "be" and subject-verb agreement | Primary English 4Wg.08 and 2Wg.09 |
| Playground: area and perimeter | Area and perimeter of a rectangle | Primary Mathematics 4Gg.03 |
| Playground: graph explorer | y = mx + c, gradient and intercept | Lower Secondary Mathematics 8As.06 |
| | Quadratic curves, turning points, symmetry, roots | Lower Secondary covers only y = x² ± a (9As.05). IGCSE Mathematics C2.10 and E2.11. Turning points are Extended only |
| Lab: circuit | R = V/I, and current as a flow of electrons | Lower Secondary Science 9Pe.03 and 7Pe.01. IGCSE Physics 4.2.4 |
| | P = IV | IGCSE Physics 4.2.5 |
| Lab: refraction | Bending at a boundary, explained by a change of speed | Lower Secondary Science 8Ps.02 |
| | Critical angle, total internal reflection, refractive index | IGCSE Physics 3.2.2. Snell's law in the form n₁ sin θ₁ = n₂ sin θ₂ is not written that way in the syllabus. It gives the same angles as the syllabus formula n = sin i / sin r |
| Tour: study assistant, tank, assignment | Density as mass per unit volume, and floating by density | Lower Secondary Science 9Cp.02, 9Cp.03 and 9Pf.01. IGCSE Physics 1.4 |
| | Balanced forces on a floating object | Lower Secondary Science 8Pf.03. The word "upthrust" appears in neither syllabus |
| Tour: move the comma | Commas that change meaning, and parenthetic commas | Primary English 4Wg.02, 5Wg.01 and 6Wg.01 |
| Tour: equation balance | Unknowns on one side, then on both sides | Lower Secondary Mathematics 7Ae.06 and 8Ae.06 |
| Tour: practice | 1/4 + 1/2 and 1/2 + 1/3 | Primary Mathematics 5Nf.05 and 6Nf.05 |
| | "Has lived since", "have been waiting since" | Not in the Primary English framework. Lower Secondary English was not checked |
| | A puck with no force on it, and a lift at steady speed | IGCSE Physics 1.5.1. Lower Secondary Science 8Pf.03 |
| Sample lesson: fractions at sea | Quarters of a whole | Primary Mathematics 2Nf.05 |

### What was changed

- The bonding answer and its animation now say "chloride ion". IGCSE Chemistry uses that name, and "chlorine" is the element.
- The density line in the floating lesson now says "mass per unit volume", the definition used by Lower Secondary Science and IGCSE Physics.
- The graph explorer says **Turning point** and **Line of symmetry** in place of "Vertex" and "Axis of symmetry". IGCSE Mathematics uses "turning points" and "symmetry".
- The plant cell quiz asks about the cell membrane in place of the Golgi apparatus, so every question is on a part that IGCSE Biology lists. The endoplasmic reticulum and Golgi apparatus now say they are studied at A Level.
- The onion example no longer says the bulb grows underground. Its layers are kept out of the light.
- "Glucose, the cell's store of energy" now reads "glucose, which the cell uses for energy in respiration". Plants store energy as starch.
- Hidden interactions are now explained on the page. The plant cell has a tip above the picture, and its labels and numbers can be tapped. Every 3D picture says that a drag turns it, the refraction lab says that a drag aims the light, and the tour's openings say to tap a line and to drag or tap objects into the tank.

### What could not be checked

- Nobody has tried these demos on a real phone for this review, and no browser test ran. The browser tests need Playwright's own browsers, which could not be downloaded here.
- An educator has not reviewed the mapping above. The Cambridge documents were read through a summarising web tool, so a code could be wrong even though each one was quoted from the document. Check a code against the PDF before quoting it to a school.
- Lower Secondary English 0861 was not checked, so the present perfect questions have no Cambridge reference yet.
- The salt water, cork, teak, ice, egg and granite densities come from the published tables listed in [INTERACTIVE_PREVIEWS.md](INTERACTIVE_PREVIEWS.md), not from a syllabus.
