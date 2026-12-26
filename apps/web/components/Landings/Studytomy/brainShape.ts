import type { Subject } from './miniLessons'

/** The brain the 3D lessons start from, as circles in a 660 by 600 box: one lobe for each subject. */
export const BRAIN_LOBES: Record<Subject, [cx: number, cy: number, r: number][]> = {
  english: [[122, 292, 104], [168, 172, 98], [282, 128, 108], [262, 270, 120], [216, 372, 92], [318, 356, 74]],
  maths: [[428, 146, 106], [530, 196, 92], [566, 290, 70], [436, 254, 84], [500, 290, 74]],
  science: [[418, 408, 80], [504, 424, 78], [570, 398, 58]],
}
