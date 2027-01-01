import type { CatalogLessonEntry, LearningCatalogue } from './catalogue';
import type { Lesson } from './schema';

const FORBIDDEN_NON_METRIC_PATTERNS: readonly {
  readonly label: string;
  readonly pattern: RegExp;
}[] = [
  { label: 'Fahrenheit / °F', pattern: /(?:°\s*F\b|\bfahrenheit\b)/i },
  { label: 'inch / inches', pattern: /\binch(?:es)?\b/i },
  { label: 'pound / pounds (lb)', pattern: /\b(?:pounds?|lbs?)\b/i },
  { label: 'ounce / ounces (oz)', pattern: /\b(?:ounces?|oz)\b/i },
  { label: 'mile / miles', pattern: /\bmiles?\b/i },
];

export const REGISTERED_SCIENCE_MANIPULATIVE_IDS = new Set([
  'particle-model-lab',
  'circuit-builder',
  'force-arrow-canvas',
  'dichotomous-key-explorer',
  'ray-and-shadow-lab',
  'earth-orbit-and-layers',
  'mixture-separator-lab',
  'food-web-builder',
  'sound-wave-bench',
  'anatomy-diagram-labeler',
  // Reused measurement/enquiry manipulatives
  'measurement',
  'table',
  'chart',
  'clock',
]);

export interface ScienceValidationOptions {
  readonly strictCoverage?: boolean;
  readonly minQuestionsPerLesson?: number;
  readonly knownManipulatives?: ReadonlySet<string>;
}

export interface ScienceValidationIssue {
  readonly lessonId: string;
  readonly field: string;
  readonly message: string;
}

function collectLessonStrings(
  lesson: Lesson,
): { field: string; text: string }[] {
  const out: { field: string; text: string }[] = [
    { field: 'title', text: lesson.title },
  ];
  lesson.objectives.forEach((obj, i) =>
    out.push({ field: `objectives[${i}].text`, text: obj.text }),
  );
  lesson.narration.sections.forEach((sec, i) =>
    out.push({ field: `narration.sections[${i}].text`, text: sec.text }),
  );
  lesson.blocks.forEach((block, bi) => {
    out.push({ field: `blocks[${bi}].title`, text: block.title });
    switch (block.kind) {
      case 'video':
        block.transcript.forEach((cue, ci) =>
          out.push({
            field: `blocks[${bi}].transcript[${ci}].text`,
            text: cue.text,
          }),
        );
        if (block.source.kind === 'storyboard') {
          block.source.scenes.forEach((scene, si) => {
            out.push({
              field: `blocks[${bi}].source.scenes[${si}].title`,
              text: scene.title,
            });
            out.push({
              field: `blocks[${bi}].source.scenes[${si}].caption`,
              text: scene.caption,
            });
            if (scene.visualCaption) {
              out.push({
                field: `blocks[${bi}].source.scenes[${si}].visualCaption`,
                text: scene.visualCaption,
              });
            }
            if (scene.checkpoint) {
              out.push({
                field: `blocks[${bi}].source.scenes[${si}].checkpoint.prompt`,
                text: scene.checkpoint.prompt,
              });
              out.push({
                field: `blocks[${bi}].source.scenes[${si}].checkpoint.explanation`,
                text: scene.checkpoint.explanation,
              });
            }
          });
        }
        break;
      case 'game':
        out.push({ field: `blocks[${bi}].summary`, text: block.summary });
        break;
      case 'text':
        block.paragraphs.forEach((p, pi) =>
          out.push({ field: `blocks[${bi}].paragraphs[${pi}]`, text: p }),
        );
        break;
      case 'callout':
        out.push({ field: `blocks[${bi}].text`, text: block.text });
        break;
      case 'worked_example':
        out.push({ field: `blocks[${bi}].prompt`, text: block.prompt });
        block.steps.forEach((step, si) => {
          out.push({
            field: `blocks[${bi}].steps[${si}].title`,
            text: step.title,
          });
          out.push({
            field: `blocks[${bi}].steps[${si}].explanation`,
            text: step.explanation,
          });
        });
        break;
      case 'vocabulary':
        block.terms.forEach((term, ti) => {
          out.push({
            field: `blocks[${bi}].terms[${ti}].term`,
            text: term.term,
          });
          out.push({
            field: `blocks[${bi}].terms[${ti}].definition`,
            text: term.definition,
          });
        });
        break;
      case 'practice':
        block.questions.forEach((q, qi) => {
          out.push({
            field: `blocks[${bi}].questions[${qi}].prompt`,
            text: q.prompt,
          });
          out.push({
            field: `blocks[${bi}].questions[${qi}].hint`,
            text: q.hint,
          });
          out.push({
            field: `blocks[${bi}].questions[${qi}].workedSolution`,
            text: q.workedSolution,
          });
          out.push({
            field: `blocks[${bi}].questions[${qi}].correctFeedback`,
            text: q.correctFeedback,
          });
          if (q.kind === 'fair_test_designer') {
            out.push({
              field: `blocks[${bi}].questions[${qi}].scenario`,
              text: q.scenario,
            });
            q.variables.forEach((v, vi) =>
              out.push({
                field: `blocks[${bi}].questions[${qi}].variables[${vi}].label`,
                text: v.label,
              }),
            );
          } else if (q.kind === 'classify_sort') {
            q.items.forEach((item, ii) =>
              out.push({
                field: `blocks[${bi}].questions[${qi}].items[${ii}].label`,
                text: item.label,
              }),
            );
          } else if (q.kind === 'data_interpretation') {
            out.push({
              field: `blocks[${bi}].questions[${qi}].title`,
              text: q.title,
            });
            out.push({
              field: `blocks[${bi}].questions[${qi}].unit`,
              text: q.unit,
            });
            q.options.forEach((opt, oi) =>
              out.push({
                field: `blocks[${bi}].questions[${qi}].options[${oi}].label`,
                text: opt.label,
              }),
            );
          }
        });
        break;
    }
  });
  return out;
}

export function validateScienceLesson(
  entry: CatalogLessonEntry,
  options: ScienceValidationOptions = {},
): ScienceValidationIssue[] {
  const issues: ScienceValidationIssue[] = [];
  const { lesson } = entry;
  const knownManipulatives =
    options.knownManipulatives ?? REGISTERED_SCIENCE_MANIPULATIVE_IDS;

  // 1. SI Metric unit enforcement across all Science strings
  for (const { field, text } of collectLessonStrings(lesson)) {
    for (const rule of FORBIDDEN_NON_METRIC_PATTERNS) {
      if (rule.pattern.test(text)) {
        issues.push({
          lessonId: lesson.id,
          field,
          message: `forbidden non-metric unit (${rule.label}) found in Science content`,
        });
      }
    }
  }

  // 2. Registered manipulative references
  for (const [idx, manipId] of (lesson.manipulativeIds ?? []).entries()) {
    if (!knownManipulatives.has(manipId)) {
      issues.push({
        lessonId: lesson.id,
        field: `manipulativeIds[${idx}]`,
        message: `unregistered manipulative ID "${manipId}"`,
      });
    }
  }

  // 3. Strict coverage rules (enabled in full-coverage checks / CI)
  if (options.strictCoverage) {
    const minQuestions = options.minQuestionsPerLesson ?? 6;
    const questionCount = lesson.blocks
      .filter((b) => b.kind === 'practice')
      .reduce((sum, b) => sum + b.questions.length, 0);
    if (questionCount < minQuestions) {
      issues.push({
        lessonId: lesson.id,
        field: 'blocks.practice',
        message: `expected at least ${minQuestions} practice questions, found ${questionCount}`,
      });
    }
    if (!entry.objectiveCodes.length) {
      issues.push({
        lessonId: lesson.id,
        field: 'objectiveCodes',
        message: 'missing syllabus objectiveCodes',
      });
    }
    if (!entry.canonicalTopicId) {
      issues.push({
        lessonId: lesson.id,
        field: 'canonicalTopicId',
        message: 'missing canonicalTopicId',
      });
    }
  }

  return issues;
}

export function validateScienceCatalogue(
  catalogue: LearningCatalogue,
  options: ScienceValidationOptions = {},
): ScienceValidationIssue[] {
  const issues: ScienceValidationIssue[] = [];
  for (const entry of catalogue.allLessons()) {
    if (entry.subjectId !== 'science') continue;
    issues.push(...validateScienceLesson(entry, options));
  }
  return issues;
}
