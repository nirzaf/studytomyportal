import type {
  AssessmentSlot,
  AssessmentSpec,
  Difficulty,
  GeneratorId,
  LessonSummary,
  ObjectiveId,
  Unit,
  UnitId,
} from './types';

const DEMAND_CYCLE = ['fluency', 'application', 'reasoning'] as const;

const DIAGNOSTIC_OBJECTIVES: readonly ObjectiveId[] = [
  'L01-A',
  'L04-A',
  'L07-A',
  'L09-A',
  'L11-A',
  'L13-A',
  'L17-A',
  'L23-A',
  'L27-A',
  'L31-A',
  'L35-A',
  'L37-A',
  'L41-A',
  'L43-A',
  'L45-A',
  'L47-A',
];

const TERM_1_OBJECTIVES: readonly ObjectiveId[] = [
  'L02-B',
  'L03-B',
  'L04-C',
  'L06-C',
  'L07-C',
  'L08-B',
  'L09-B',
  'L10-C',
  'L11-C',
  'L12-A',
  'L14-B',
  'L16-C',
];

const TERM_2_OBJECTIVES: readonly ObjectiveId[] = [
  'L17-B',
  'L20-B',
  'L21-C',
  'L23-C',
  'L24-C',
  'L26-C',
  'L27-C',
  'L28-C',
  'L30-B',
  'L31-B',
  'L32-C',
  'L34-C',
];

const TERM_3_OBJECTIVES: readonly ObjectiveId[] = [
  'L35-D',
  'L36-B',
  'L38-C',
  'L40-B',
  'L41-B',
  'L42-A',
  'L43-C',
  'L44-C',
  'L45-B',
  'L46-C',
  'L47-C',
  'L48-C',
];

const YEAR_OBJECTIVES: readonly ObjectiveId[] = [
  'L01-C',
  'L03-B',
  'L04-C',
  'L06-C',
  'L07-C',
  'L08-B',
  'L09-B',
  'L10-C',
  'L11-C',
  'L12-A',
  'L14-B',
  'L15-B',
  'L19-B',
  'L21-C',
  'L24-C',
  'L26-C',
  'L28-C',
  'L30-B',
  'L31-B',
  'L34-C',
  'L35-E',
  'L36-B',
  'L39-B',
  'L40-C',
  'L41-B',
  'L42-A',
  'L43-C',
  'L44-C',
  'L45-B',
  'L46-C',
  'L47-B',
  'L48-C',
];

function slotsFromObjectives(
  objectives: readonly ObjectiveId[],
  difficulty: Difficulty,
): AssessmentSlot[] {
  return objectives.map((objectiveId, idx) => ({
    objectiveId,
    generatorId: `${objectiveId}.v1` as GeneratorId,
    demand: DEMAND_CYCLE[idx % 3],
    difficulty,
    marks: 1,
  }));
}

export function buildAssessmentSpecsFor(
  units: readonly Unit[],
  lessons: readonly LessonSummary[],
): readonly AssessmentSpec[] {
  const unitSpecs: AssessmentSpec[] = units.map((unit) => {
    const unitObjectives = unit.lessonIds.flatMap(
      (lid) => lessons.find((l) => l.id === lid)?.objectiveIds ?? [],
    );
    return {
      id: `assess-${unit.id}`,
      routeKey: unit.id,
      title: `${unit.id}: ${unit.title} assessment`,
      kind: 'unit',
      unitIds: [unit.id],
      slots: slotsFromObjectives(unitObjectives, 'standard'),
      seedVersion: 1,
      shuffleSlots: false,
      timeLimitSeconds: null,
      hintsAllowed: false,
      revealPolicy: 'after-submit',
    };
  });

  const allUnits = units.map((u) => u.id) as UnitId[];
  const extraSpecs: AssessmentSpec[] = [
    {
      id: 'assess-diagnostic',
      routeKey: 'diagnostic',
      title: 'Grade 5 Diagnostic Assessment',
      kind: 'diagnostic',
      unitIds: allUnits,
      slots: slotsFromObjectives(DIAGNOSTIC_OBJECTIVES, 'foundation'),
      seedVersion: 1,
      shuffleSlots: false,
      timeLimitSeconds: null,
      hintsAllowed: false,
      revealPolicy: 'after-submit',
    },
    {
      id: 'assess-term-1',
      routeKey: 'term-1',
      title: 'Term 1 Assessment (Units U01–U06)',
      kind: 'term',
      unitIds: ['U01', 'U02', 'U03', 'U04', 'U05', 'U06'],
      slots: slotsFromObjectives(TERM_1_OBJECTIVES, 'standard'),
      seedVersion: 1,
      shuffleSlots: false,
      timeLimitSeconds: null,
      hintsAllowed: false,
      revealPolicy: 'after-submit',
    },
    {
      id: 'assess-term-2',
      routeKey: 'term-2',
      title: 'Term 2 Assessment (Units U07–U10)',
      kind: 'term',
      unitIds: ['U07', 'U08', 'U09', 'U10'],
      slots: slotsFromObjectives(TERM_2_OBJECTIVES, 'standard'),
      seedVersion: 1,
      shuffleSlots: false,
      timeLimitSeconds: null,
      hintsAllowed: false,
      revealPolicy: 'after-submit',
    },
    {
      id: 'assess-term-3',
      routeKey: 'term-3',
      title: 'Term 3 Assessment (Units U11–U16)',
      kind: 'term',
      unitIds: ['U11', 'U12', 'U13', 'U14', 'U15', 'U16'],
      slots: slotsFromObjectives(TERM_3_OBJECTIVES, 'standard'),
      seedVersion: 1,
      shuffleSlots: false,
      timeLimitSeconds: null,
      hintsAllowed: false,
      revealPolicy: 'after-submit',
    },
    {
      id: 'assess-year',
      routeKey: 'year',
      title: 'Full Year 5 Assessment (Units U01–U16)',
      kind: 'year',
      unitIds: allUnits,
      slots: slotsFromObjectives(YEAR_OBJECTIVES, 'standard'),
      seedVersion: 1,
      shuffleSlots: false,
      timeLimitSeconds: null,
      hintsAllowed: false,
      revealPolicy: 'after-submit',
    },
  ];

  return [...unitSpecs, ...extraSpecs];
}
