import type { TopicId } from './conversations';
import type { LabId, PlaygroundActivityId } from './learningActivities';
import type { TourId } from '@/components/tour/TourProvider';

export interface Walkthrough {
  title: string;
  steps: [string, string, string];
  check: string;
}

export const assistantGuides = {
  welcome: {
    title: 'AI Assistant',
    steps: [
      'Choose “How does a plant cell work?” from the five sample questions. The guide will change with your topic.',
      'Read the prepared reply. Open “From the sample lesson” below it to compare the explanation with the lesson points.',
      'Choose “Explain more simply” or “Give me a question”. On a phone, swipe the row above the question box for more options.',
    ],
    check: 'Type “What is the capital of France?” and press Enter. You should see the five topics again. Answers are prewritten. Use the circular arrow at the top to clear the conversation and start again.',
  },
  'plant-cell': {
    title: 'Inside a plant cell',
    steps: [
      'Open “From the sample lesson” beneath the diagram. Select a chloroplast and then the nucleus to compare their jobs.',
      'Choose “Show another example” to compare a leaf with an onion bulb. Then choose “Work through it in steps” and reveal all four steps.',
      'Choose “Give me a question”. Try a wrong answer, then retry. Choose “Create flashcards”, turn a card over and select Next.',
    ],
    check: 'Chloroplasts absorb light for photosynthesis. The nucleus holds most of the DNA. The second flashcard reads “Card 2 of 4”. Use “Open in Playground” to explore the cell.',
  },
  bonding: {
    title: 'Why atoms bond',
    steps: [
      'Count the outer electrons shown for sodium and chlorine. Choose “Move the electron”.',
      'Compare the charges and count the outer electrons again. Use “Move it back” to repeat.',
      'Choose “Show another example” to compare electron transfer with the shared pairs in a water molecule.',
    ],
    check: 'Na⁺ and Cl⁻ each have eight outer electrons. Opposite charges attract in the salt lattice. In H₂O the oxygen shares one pair with each hydrogen.',
  },
  collisions: {
    title: 'Momentum and collisions',
    steps: [
      'Take right as positive. Multiply each 2 kg mass by its velocity, +5 m/s or −3 m/s.',
      'Choose “Run the collision”. Watch the two cart momenta and the red total.',
      'Choose “Run a Virtual Experiment” for these settings, or “Try it in the Playground” to experiment with a different pair.',
    ],
    check: 'The cart momenta are +10 and −6 kg m/s before contact. They swap in this elastic collision and the total stays +4 kg m/s until an end stop acts.',
  },
  fractions: {
    title: 'Why fractions match',
    steps: [
      'Watch the bar split. Use “Join the parts again”, then “Cut each part in two”.',
      'Compare the end of the shaded part before and after the cut.',
      'Choose “Work through it in steps” and find the missing numerator in 3/4 = ?/12. Reveal the steps to check.',
    ],
    check: 'Two thirds covers the same length as four sixths. For the second example, multiplying both numbers by 3 gives 9/12.',
  },
  'be-verbs': {
    title: 'Choosing am, is or are',
    steps: [
      'Choose I, The bus and You in turn. Read the highlighted word each time.',
      'Choose “Give me a question” and complete the sentence about my brother and me.',
      'Choose it again. This time find the main noun in “the box of pencils” before answering.',
    ],
    check: 'I am, the bus is, you are. “My brother and I” takes are. “The box of pencils” takes is because there is one box.',
  },
} satisfies Record<TopicId | 'welcome', Walkthrough>;

export const playgroundGuides = {
  fractions: {
    title: 'Equivalent fractions',
    steps: [
      'Select Reset (the circular arrow at the top) to begin with two shaded parts out of three.',
      'Set “Cut each part into” to 2. Check whether the shaded edge moves.',
      'Choose “Try a challenge”. Change Shaded parts to 8 and select Check. Adjust it and try again. Use “Try another” for each new bar.',
    ],
    check: 'The first two bars show 2/3 = 4/6. The four challenge answers in order are 9/12, 6/9, 6/10 and 4/8.',
  },
  geometry: {
    title: 'Area and perimeter',
    steps: [
      'Choose “Try a challenge”. Drag a corner or use the Width and Height sliders.',
      'Make a rectangle 6 cm wide and 4 cm high. Compare the area inside with the distance around it.',
      'Switch the measurements to mm. The rectangle stays the same size. The input controls still use cm.',
    ],
    check: '6 × 4 gives 24 cm² and 2 × (6 + 4) gives 20 cm. In millimetres the readings are 2400 mm² and 200 mm.',
  },
  graph: {
    title: 'Graph explorer',
    steps: [
      'Choose “Try a challenge”. Set a = −1, b = 0 and c = 4. Look at the direction of the curve and the y-intercept.',
      'Choose “Next challenge”. Set a = 1, b = 0 and c = 0. Count the points where the curve meets the x-axis.',
      'Choose “Next challenge” again. Set a = 0, b = −1 and c = 0.',
    ],
    check: 'The first curve opens downwards with a maximum at (0, 4). The second touches the x-axis only at (0, 0). The final graph is the straight line y = −x.',
  },
  cell: {
    title: 'Plant cell',
    steps: [
      'Choose a part in the picture or the list. Read its job and compare it with a neighbouring part.',
      'In 3D, turn on “Pull the parts apart” and drag to rotate. In the diagram, turn on “Show labels” to match parts to the list.',
      'Choose “Start the quiz”. Select a part, retry if necessary, then choose “Next question”. After the fifth answer choose “Finish the quiz”.',
    ],
    check: 'In order, find the chloroplast, mitochondrion, large central vacuole, nucleus and cell membrane. The model is enlarged and the parts are not to scale.',
  },
  momentum: {
    title: 'Mass and velocity',
    steps: [
      'Set Cart A to 2 kg at 4 m/s and Cart B to 3 kg at −2 m/s.',
      'Read the areas above and below the line. Change Cart A’s velocity to 3 m/s and compare the areas again.',
      'Choose “Run a Virtual Experiment”. Check the mass and velocity sliders in Virtual Labs, then press Start.',
    ],
    check: 'The first total is 8 − 6 = 2 kg m/s. After the change, 6 − 6 = 0 kg m/s. Both carts can move even when their total momentum is zero.',
  },
} satisfies Record<PlaygroundActivityId, Walkthrough>;

export const labGuides = {
  momentum: {
    title: 'Momentum',
    steps: [
      'If a test is underway, select Reset (the circular arrow at the top). Choose “Predict, then test”. Pick an outcome and select “Test my prediction”. Watch Cart A’s direction.',
      'Choose “Swap the masses”, predict again and run the second test. Compare the final velocities.',
      'Choose “Change the values myself”, then “Stick together” and Start. Compare the latest row with the earlier runs.',
    ],
    check: 'In order, the final velocities of A and B are −1 and +2 m/s, then +1 and +4 m/s. In the final run the joined carts move at 2 m/s. Momentum stays at 10 kg m/s while kinetic energy falls by 15 J.',
  },
  circuit: {
    title: 'Electric circuit',
    steps: [
      'With the switch closed, set Battery voltage to 12 V and Resistor to 0 Ω. Read the ammeter and bulb power.',
      'Open the switch. Under “Voltmeter across”, choose Switch. Follow the graph as you change the voltage.',
      'Close the switch again. Choose “Try a challenge” and set the battery to 9 V. Adjust the resistor until the ammeter reads 0.3 A.',
    ],
    check: 'At 12 V the 10 Ω bulb draws 1.2 A and uses 14.4 W. With the switch open, current stays at 0 A and the gap takes the full battery voltage. The challenge needs 20 Ω in addition to the bulb.',
  },
  refraction: {
    title: 'Light and refraction',
    steps: [
      'Select Air under “Light starts in” and Glass under “and meets”. Set Angle of incidence to 45° from the normal.',
      'Choose “Try a challenge”, then “Swap the materials”. Lower the angle to 41° and raise it to 42°.',
      'Compare the refracted ray on either side of the critical angle. Then choose Glass for both materials.',
    ],
    check: 'Air to glass gives about 28.1°. Glass to air has a critical angle of about 41.8°, so 42° gives total internal reflection. With matching indices there is no reflected ray.',
  },
} satisfies Record<LabId, Walkthrough>;

export const tourGuides = {
  assistant: {
    title: 'Why things float',
    steps: [
      'Select line 2 about upthrust. Read “In other words”, then choose Example.',
      'Choose “Check me” and decide when the ball experiences the greatest upthrust.',
      'Ask “How do planes fly?” to test what happens beyond this prepared lesson.',
    ],
    check: 'The fully submerged ball displaces the most water. The check refers to line 2. Asking about flight gives an outside-the-lesson message.',
  },
  sentence: {
    title: 'Move the comma',
    steps: [
      'Read the sentence aloud. Drag the comma or tap the gap after “cook” to address Amma.',
      'Choose “Next sentence”. Put a comma after “No” to turn a statement into a reply.',
      'Advance again. Surround “said the student” with two commas and see who is asleep.',
    ],
    check: 'The new readings are “Let’s cook, Amma!”, “No, more homework!” and “The teacher, said the student, is asleep.” The student is now reporting that the teacher is asleep.',
  },
  equation: {
    title: 'Equation balance',
    steps: [
      'Use “Take off 1” on the left and right. Repeat until all three ones on the left are gone.',
      'Choose “Next equation”. Remove one unit from each side and choose “Share into 2”.',
      'Advance again. Take off one x from each side, then one unit from each side. Share into two equal groups.',
    ],
    check: 'The box values are 4, 3 and 2. Substitute each value into its original equation to check that both sides agree.',
  },
  tank: {
    title: 'Floating and sinking',
    steps: [
      'At 0% salt, tap each object or drag it into the water. Let the objects settle.',
      'Raise “Salt in the water” from 11% to 12% by mass. Watch the egg and compare the densities.',
      'Raise the salt to 20%. Turn on “Show forces” and compare the arrows on a floating object at rest.',
    ],
    check: 'In fresh water, about 24% of the cork, 65% of the teak and 92% of the ice are submerged. This egg first floats at the 12% setting. Granite still sinks at 20%. Weight and upthrust balance on a freely floating object at rest.',
  },
  practice: {
    title: 'Practice questions',
    steps: [
      'Choose 2/5 for the first Maths question. Compare the drawing with the first half and try again.',
      'Use “Try a different question” for the second sum. Switch to English and compare the two timelines.',
      'Switch to Science. Compare the spacing of the puck’s positions and the forces on the lift. Try both questions in each subject.',
    ],
    check: 'Maths gives 5/6 and 3/4. English takes “has lived” and “have been waiting”. The puck keeps its speed and direction. The cable pull equals the weight.',
  },
  assignment: {
    title: 'Floating and sinking worksheet',
    steps: [
      'Choose how to make the egg float. Divide the block’s mass by its volume and enter the density.',
      'Draw the block and its two force arrows, or choose “Answer in words instead”.',
      'Select “Hand it in”. Compare your work with the model and tick only the criteria you met.',
    ],
    check: 'Salt in the water and 0.9 g/cm³ earn four points. Award yourself one for about nine tenths submerged and one for equal, opposite arrows. This sample has six points and stays in this tab.',
  },
  path: {
    title: 'Learning path',
    steps: [
      'Select “Finish this course” for Forces and wait for the train.',
      'Finish Floating and sinking. Choose either Light or Electricity at the fork.',
      'Finish the course you chose. Read the certificate, then use “Start again” to try the other route.',
    ],
    check: 'The sample certificate lists your three courses, including only the branch you chose. It does not award a qualification.',
  },
  progress: {
    title: 'Your visit',
    steps: [
      'Choose a link in the list to revisit a tour demo.',
      'Answer one practice question and return to Progress. Look for your updated activity.',
      'When you have finished testing, refresh the page to clear all examples and check the count again.',
    ],
    check: 'The count covers the seven tour demos only. One practice answer counts even if you retry. The assignment can show its sample score. Refreshing clears the list.',
  },
  lesson: {
    title: 'Fractions at sea',
    steps: [
      'In Learn, count the four equal stretches. Choose Practise and try 1/4 before correcting your answer.',
      'Open Understand to compare the distances sailed and remaining. Track shows your sample progress.',
      'In Explore, move Distance travelled to 2/4. Try both ends of the slider, then choose “Reset lesson”.',
    ],
    check: 'In Practise, the boat has crossed 3/4 and has 1/4 left. In Explore, 2/4 is halfway, with two of the four parts left to sail.',
  },
} satisfies Record<TourId | 'progress' | 'lesson', Walkthrough>;
