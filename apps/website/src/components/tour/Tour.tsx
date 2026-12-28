import DemoWalkthrough from '@/components/demos/DemoWalkthrough';
import { tourGuides } from '@/content/demos/walkthroughs';
import { InPortal, Opening, Stage, WRAP } from './parts';
import Progress from './Progress';

const askLesson = () => import('./AskLesson');
const commaMoves = () => import('./CommaMoves');
const equationBalance = () => import('./EquationBalance');
const floatTank = () => import('./FloatTank');
const practice = () => import('./Practice');
const assignment = () => import('./Assignment');
const learningPath = () => import('./LearningPath');

/** One working demo for each part of Studytomy Portal. */
export default function Tour() {
  return (
    <>
      <section id="assistant" aria-labelledby="tour-assistant" className="bg-white py-16 lg:py-24">
        <div className={WRAP}>
          <Opening id="tour-assistant" title="Meet your personal study assistant.">
            Tap or click the line you don’t get. The answer stays tied to the lesson, so you can always check where it came from.
          </Opening>
          <DemoWalkthrough guide={tourGuides.assistant} className="mt-6 rounded-xl ring-1 ring-navy/10" />
          <Stage load={askLesson} label="Lesson with a study assistant" height="min-h-[1650px] sm:min-h-[1390px] lg:min-h-[735px]" className="mt-5 lg:mt-7" />
          <div className="mt-10"><InPortal>study tools depend on the lesson and your access. Live AI questions can use plan credits. This sample uses explanations written for this page, not a live AI.</InPortal></div>
        </div>
      </section>

      <section id="activities" aria-labelledby="tour-activities" className="bg-cream py-16 lg:py-24">
        <div className={WRAP}>
          <Opening id="tour-activities" title="Don’t just read it. Play with it.">
            Some ideas only make sense once you’ve moved them around yourself. Here are two, one from English and one from Maths.
          </Opening>
          <DemoWalkthrough guide={tourGuides.sentence} className="mt-6 rounded-xl ring-1 ring-navy/10" />
          <Stage load={commaMoves} label="Move the comma" height="min-h-[640px] sm:min-h-[818px] lg:min-h-[480px]" className="mt-5 lg:mt-7" />
          <div id="balance" className="mt-16 lg:mt-24">
            <DemoWalkthrough guide={tourGuides.equation} className="mt-6 rounded-xl ring-1 ring-navy/10" />
            <Stage className="mt-5 lg:mt-7" load={equationBalance} label="Equation balance" height="min-h-[825px] sm:min-h-[956px] lg:min-h-[496px]" />
          </div>
          <div className="mt-12"><InPortal>Playground activities depend on the course, publication and your plan. These two were made for this page.</InPortal></div>
        </div>
      </section>

      <section id="labs" aria-labelledby="tour-labs" className="bg-[linear-gradient(#e6f2f8_0_60%,var(--color-navy)_60%)]">
        <div className="bg-[#e6f2f8] pt-16 lg:pt-24">
          <div className={WRAP}>
            <Opening id="tour-labs" title="A science laboratory at your fingertips.">
              Drag anything into the water, or tap it to drop it in. Then add salt, and watch what happens to the egg.
            </Opening>
            <DemoWalkthrough guide={tourGuides.tank} className="mt-6 rounded-xl ring-1 ring-navy/10" />
          </div>
        </div>
        <Stage load={floatTank} label="Floating and sinking tank" height="min-h-[880px] sm:min-h-[1010px] lg:min-h-[564px]" className="bg-[#e6f2f8]" />
        <div className="bg-navy pb-16 pt-10 lg:pb-20">
          <div className={WRAP}><InPortal className="border-white/20 text-[#c3d5df]">Virtual Labs require publication and separate access. This tank was made for this page.</InPortal></div>
        </div>
      </section>

      <section id="practice" aria-labelledby="tour-practice" className="bg-white py-16 lg:py-24">
        <div className={WRAP}>
          <Opening id="tour-practice" title="Get it wrong. See why.">
            A red cross doesn’t teach you much. Here, every answer is drawn, so you can see where a wrong one goes off course.
          </Opening>
          <DemoWalkthrough guide={tourGuides.practice} className="mt-6 rounded-xl ring-1 ring-navy/10" />
          <Stage load={practice} label="Practice questions" height="min-h-[710px] sm:min-h-[867px] lg:min-h-[495px]" className="mt-5 lg:mt-7" />
          <div className="mt-10"><InPortal>a lesson can include quizzes. Feedback and retries depend on the activity. These questions and drawings were made for this page.</InPortal></div>
        </div>
      </section>

      <section id="assignments" aria-labelledby="tour-assignments" className="bg-cream py-16 lg:py-24">
        <div className={WRAP}>
          <Opening id="tour-assignments" title="Hand it in. See what comes back.">
            Some answers are marked the moment you’re done. For the drawing, you get a model answer and a red pen.
          </Opening>
          <DemoWalkthrough guide={tourGuides.assignment} className="mt-6 rounded-xl ring-1 ring-navy/10" />
          <Stage load={assignment} label="Sample assignment" height="min-h-[1420px] sm:min-h-[943px] lg:min-h-[810px]" className="mt-5 lg:mt-7" />
          <div className="mt-10"><InPortal>marking and the release of model answers depend on the assignment settings. The drawing pad was made for this page. Nothing you write or draw here leaves it.</InPortal></div>
        </div>
      </section>

      <section id="paths" aria-labelledby="tour-paths" className="bg-[#e9f4f3]">
        <div className={`${WRAP} pt-16 lg:pt-24`}>
          <Opening id="tour-paths" title="See the whole route before you start.">
            Finish a course and the signal ahead turns green. Where the line splits, you choose which way to go.
          </Opening>
          <DemoWalkthrough guide={tourGuides.path} className="mt-6 rounded-xl ring-1 ring-navy/10" />
        </div>
        <Stage load={learningPath} label="Sample learning path" height="min-h-[922px] sm:min-h-[770px] lg:min-h-[625px]" className="mt-6 lg:mt-2" />
        <div className="relative -mt-px bg-[#1d5a3a] pb-14 lg:pb-16">
          <div className={WRAP}><InPortal className="border-white/25 text-[#d3e6da]">a learning path can ask you to finish one course before the next one opens, let you pick from a set of courses, and give a certificate at the end. This route is an example, not a published path.</InPortal></div>
        </div>
      </section>

      <Progress />
    </>
  );
}
