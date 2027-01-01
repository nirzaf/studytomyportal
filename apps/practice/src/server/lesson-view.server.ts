import {
  buildLearningNavigation,
  resolveLessonAddress,
} from '@/lib/iprimary/navigation';
import type { LearningCatalogue } from '@/lib/iprimary/catalogue';
import { projectLessonViewer } from '@/lib/iprimary/viewer';

/** Builds a lesson's view, with the lesson viewer's data, for a game page. */
export function navigationForPath(
  catalogue: LearningCatalogue,
  data: { readonly path: string },
) {
  const navigation = buildLearningNavigation(catalogue, data.path);
  if (!navigation) return null;
  if (!navigation.objectives)
    return { ...navigation, indexable: true, viewer: undefined };

  const address = resolveLessonAddress(catalogue, data.path);
  const lesson = address ? catalogue.findLesson(address) : undefined;
  return {
    ...navigation,
    indexable: true,
    viewer: lesson
      ? projectLessonViewer(lesson, {
          board: address?.board,
          frameworkVersion:
            address?.subject?.frameworkVersion ??
            address?.year?.frameworkVersion,
          gradeLevel: navigation.metadata?.gradeLevel,
          subjectId: address?.subjectId,
          strand: navigation.metadata?.strand,
        })
      : undefined,
  };
}
