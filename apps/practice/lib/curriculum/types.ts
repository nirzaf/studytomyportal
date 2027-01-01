export type StrandId = 'S1' | 'S2' | 'S3' | 'S4' | 'S5' | 'S6' | 'S7' | 'S8';
export type UnitId =
  | 'U01'
  | 'U02'
  | 'U03'
  | 'U04'
  | 'U05'
  | 'U06'
  | 'U07'
  | 'U08'
  | 'U09'
  | 'U10'
  | 'U11'
  | 'U12'
  | 'U13'
  | 'U14'
  | 'U15'
  | 'U16';
export type LessonId =
  | 'L01'
  | 'L02'
  | 'L03'
  | 'L04'
  | 'L05'
  | 'L06'
  | 'L07'
  | 'L08'
  | 'L09'
  | 'L10'
  | 'L11'
  | 'L12'
  | 'L13'
  | 'L14'
  | 'L15'
  | 'L16'
  | 'L17'
  | 'L18'
  | 'L19'
  | 'L20'
  | 'L21'
  | 'L22'
  | 'L23'
  | 'L24'
  | 'L25'
  | 'L26'
  | 'L27'
  | 'L28'
  | 'L29'
  | 'L30'
  | 'L31'
  | 'L32'
  | 'L33'
  | 'L34'
  | 'L35'
  | 'L36'
  | 'L37'
  | 'L38'
  | 'L39'
  | 'L40'
  | 'L41'
  | 'L42'
  | 'L43'
  | 'L44'
  | 'L45'
  | 'L46'
  | 'L47'
  | 'L48';
export type ObjectiveId = `${LessonId}-${'A' | 'B' | 'C' | 'D' | 'E' | 'F'}`;
export type GeneratorId = `${ObjectiveId}.v1`;
export type OfficialStrand = 'Number' | 'Geometry and Measure' | 'Statistics';
export type MappingStatus =
  | 'verified-year5'
  | 'public-topic-reference'
  | 'requested-extension'
  | 'unverified';
export type SourceId =
  'P1' | 'P2' | 'P3' | 'P4' | 'REQUEST' | 'AUTHORISED_YEAR5';
export interface SourceRecord {
  id: SourceId;
  title: string;
  url: string | null;
  sha256: string | null;
  edition: string;
  accessedOn: string;
  rights: 'public-reference' | 'authorised-local' | 'user-scope';
}
export interface CurriculumReference {
  sourceId: SourceId;
  locator: string;
  officialCodes: readonly string[];
  status: MappingStatus;
  note: string;
}
export interface Rational {
  n: number;
  d: number;
}
export interface Point {
  x: number;
  y: number;
}
export interface NetFace {
  id: string;
  vertices: readonly Point[];
}
export interface NetHinge {
  aFaceId: string;
  aEdge: number;
  bFaceId: string;
  bEdge: number;
}
export interface NetTemplate {
  id: string;
  shape:
    'cube' | 'cuboid' | 'tetrahedron' | 'triangular-prism' | 'square-pyramid';
  faces: readonly NetFace[];
  hinges: readonly NetHinge[];
}
export type UnitCode =
  | 'none'
  | 'mm'
  | 'cm'
  | 'm'
  | 'km'
  | 'g'
  | 'kg'
  | 'ml'
  | 'l'
  | 's'
  | 'min'
  | 'h'
  | 'day'
  | 'cm2'
  | 'm2'
  | 'cm3'
  | 'in'
  | 'ft'
  | 'mi'
  | 'lb'
  | 'uk-pint'
  | 'QAR'
  | 'degree'
  | 'degC'
  | 'percent';
export type Operation = 'add' | 'subtract' | 'multiply' | 'divide';
export type Relation = '<' | '=' | '>';
export type Difficulty = 'foundation' | 'standard' | 'challenge';
export type LearningMode = 'guided' | 'independent' | 'mastery' | 'assessment';
export type SolidName =
  | 'cube'
  | 'cuboid'
  | 'tetrahedron'
  | 'triangular-prism'
  | 'square-pyramid'
  | 'cylinder'
  | 'cone'
  | 'sphere';
export type ScalarAnswer =
  | { kind: 'rational'; value: Rational; unit: UnitCode }
  | { kind: 'text'; value: string }
  | { kind: 'relation'; value: Relation }
  | { kind: 'boolean'; value: boolean }
  | { kind: 'angle'; degrees: number };
export type AnswerValue =
  | ScalarAnswer
  | { kind: 'list'; values: readonly Rational[]; ordered: boolean }
  | { kind: 'pairs'; values: readonly (readonly [Rational, Rational])[] }
  | { kind: 'tuple'; values: readonly ScalarAnswer[] }
  | { kind: 'points'; values: readonly Point[]; ordered: boolean }
  | { kind: 'choice'; ids: readonly string[] }
  | { kind: 'table'; cells: readonly (readonly Rational[])[] };
export interface TableData {
  rowLabels: readonly string[];
  columnLabels: readonly string[];
  cells: readonly (readonly (Rational | null)[])[];
  rowTotals: readonly (Rational | null)[];
  columnTotals: readonly (Rational | null)[];
}
export interface TimetableData {
  stops: readonly string[];
  services: readonly { id: string; minutes: readonly (number | null)[] }[];
}
export interface ChartSeries {
  id: string;
  label: string;
  points: readonly Point[];
}
export interface ProblemArguments {
  numberWords: { value: number; direction: 'words' | 'digits' };
  placeValue: {
    value: Rational;
    exponent: number;
    query: 'digit' | 'contribution' | 'partition';
  };
  compare: { a: Rational; b: Rational };
  order: { values: readonly Rational[]; direction: 'ascending' | 'descending' };
  digitInequality: {
    prefix: number;
    boundDigit: number;
    relation: '>' | '<';
    query: 'smallest' | 'largest';
  };
  round: { value: Rational; step: Rational };
  roundBounds: { rounded: number; step: number };
  shift: { start: number; delta: number };
  romanEncode: { value: number };
  romanDecode: { text: string };
  romanValid: { text: string };
  sequence: {
    start: number;
    step: number;
    count: number;
    query: 'step' | 'term' | 'terms';
    index: number;
  };
  arithmetic: { op: Operation; a: Rational; b: Rational };
  inverse: {
    op: Operation;
    a: Rational;
    b: Rational;
    result: Rational;
    missing: 'a' | 'b';
  };
  subtractionCheck: { minuend: number; subtrahend: number; difference: number };
  groupComparison: { first: readonly Rational[]; second: readonly Rational[] };
  estimate: { op: Operation; a: Rational; b: Rational; roundStep: Rational };
  factors: { value: number; query: 'list' | 'pairs' };
  multiples: { value: number; startIndex: number; count: number };
  commonFactors: { a: number; b: number };
  commonMultiple: { a: number; b: number; ceiling: number };
  prime: { value: number };
  power: { base: number; exponent: 2 | 3 };
  division: {
    dividend: number;
    divisor: number;
    interpretation:
      'quotient' | 'remainder' | 'pair' | 'round-up' | 'round-down' | 'exact';
  };
  precedence: {
    operands: readonly Rational[];
    operators: readonly Operation[];
  };
  equivalentFraction: {
    value: Rational;
    multiplier: number;
    query: 'scale' | 'simplify' | 'missing-numerator' | 'missing-denominator';
  };
  mixedNumber: { value: Rational; query: 'mixed' | 'improper' };
  fractionQuantity: { fraction: Rational; total: Rational };
  decimal: {
    value: Rational;
    places: 0 | 1 | 2 | 3;
    query: 'format' | 'scaled-integer';
  };
  percentEquivalent: {
    value: Rational;
    from: 'fraction' | 'decimal' | 'percent';
    to: 'fraction' | 'decimal' | 'percent' | 'fraction-and-decimal';
  };
  percentQuantity: {
    percent: Rational;
    whole: Rational;
    query: 'part' | 'remainder' | 'increase' | 'decrease';
  };
  convert: {
    value: Rational;
    from: UnitCode;
    to: UnitCode;
    suppliedFactor: Rational | null;
    approximate: boolean;
  };
  money: {
    pricesMinor: readonly number[];
    quantities: readonly number[];
    tenderMinor: number;
    query: 'total' | 'change';
  };
  time: {
    startMinutes: number;
    endMinutes: number;
    durationMinutes: number;
    query: 'elapsed' | 'end' | 'start' | 'clock-read' | '12-hour' | '24-hour';
  };
  perimeter: { vertices: readonly Point[]; unit: 'cm' | 'm' };
  area: { vertices: readonly Point[]; unit: 'cm2' | 'm2' };
  estimatedArea: {
    wholeCells: number;
    halfCells: number;
    cellArea: Rational;
    unit: 'cm2' | 'm2';
  };
  volume: {
    width: number;
    depth: number;
    height: number;
    unitCubeCm: number;
    query: 'count' | 'volume' | 'estimate-count';
  };
  angle: {
    query:
      | 'classify'
      | 'measure'
      | 'draw'
      | 'reflex'
      | 'right-missing'
      | 'straight-missing'
      | 'point-missing'
      | 'scale'
      | 'vertex';
    baseDeg: number;
    sweepDeg: number;
    knownAngles: readonly number[];
    vertexLabel: string;
  };
  lineRelation: { a: Point; b: Point };
  polygon: {
    vertices: readonly Point[];
    query:
      | 'name'
      | 'triangle-by-sides'
      | 'triangle-by-angles'
      | 'quadrilateral-type'
      | 'regular'
      | 'parallel-pairs'
      | 'perpendicular-pairs'
      | 'symmetry-lines';
  };
  solid: {
    name: SolidName;
    query:
      | 'name'
      | 'faces'
      | 'edges'
      | 'vertices'
      | 'flat-surfaces'
      | 'curved-surfaces';
  };
  net: {
    shape:
      'cube' | 'cuboid' | 'tetrahedron' | 'triangular-prism' | 'square-pyramid';
    templateId: string;
    cells: readonly Point[];
    query: 'valid' | 'solid' | 'faces' | 'opposite-face';
    targetFaceId: string;
  };
  coordinates: {
    points: readonly Point[];
    query:
      | 'read'
      | 'plot'
      | 'missing-rectangle'
      | 'rectangle'
      | 'side-length'
      | 'axis-category'
      | 'translate'
      | 'reflect'
      | 'reflect-distance';
    vector: Point;
    mirror: { axis: 'x' | 'y'; at: number };
  };
  table: {
    data: TableData;
    row: number;
    column: number;
    query:
      | 'cell'
      | 'row-total'
      | 'column-total'
      | 'grand-total'
      | 'missing'
      | 'difference';
    otherRow: number;
    otherColumn: number;
  };
  timetable: {
    data: TimetableData;
    serviceId: string;
    fromStop: number;
    toStop: number;
    query:
      | 'departure'
      | 'arrival'
      | 'elapsed'
      | 'earliest-service'
      | 'latest-before-arrival';
    earliestDeparture: number;
    latestArrival: number;
  };
  chart: {
    series: readonly ChartSeries[];
    query: 'read' | 'change' | 'maximum-x' | 'sum' | 'plot' | 'difference';
    seriesId: string;
    otherSeriesId: string;
    x: number;
    otherX: number;
    symbolValue: Rational;
  };
}
export type SolverId = keyof ProblemArguments;
export type MathProblem = {
  [K in SolverId]: { solver: K; args: ProblemArguments[K] };
}[SolverId];
export interface SolutionStep {
  text: string;
  equation: string | null;
}
export interface GradingSpec {
  form:
    | 'equivalent'
    | 'simplest-fraction'
    | 'improper-fraction'
    | 'mixed-number'
    | 'decimal'
    | 'integer'
    | 'construction'
    | 'canonical-text';
  decimalPlaces: 0 | 1 | 2 | 3 | null;
  requiredNumerator: number | null;
  requiredDenominator: number | null;
  requiredUnit: UnitCode | null;
  absoluteTolerance: Rational;
  parts: readonly GradingSpec[];
  marks: 1;
}
export interface ParsedResponse {
  value: AnswerValue | null;
  raw: string;
  error: string | null;
  parts: readonly ParsedResponse[];
  surface: {
    numerator: number | null;
    denominator: number | null;
    mixedWhole: number | null;
    decimalPlaces: number | null;
    explicitUnit: UnitCode | null;
  };
}
export interface ChoiceOption {
  id: string;
  label: string;
  mathematicalValue: AnswerValue;
}
export interface QuestionItem {
  id: string;
  generatorId: GeneratorId;
  generatorVersion: 1;
  contentVersion: string;
  lessonId: LessonId;
  objectiveId: ObjectiveId;
  seed: number;
  index: number;
  mode: LearningMode;
  difficulty: Difficulty;
  demand: 'fluency' | 'application' | 'reasoning';
  prompt: string;
  model: MathProblem;
  stimulus: InteractiveManipulativeSpec | null;
  answerKind: AnswerValue['kind'];
  choices: readonly ChoiceOption[];
  expected: AnswerValue;
  grading: GradingSpec;
  hints: readonly [string, string];
  solution: readonly SolutionStep[];
  misconceptionIds: readonly string[];
  fingerprint: string;
  bankKey: string | null;
}
export interface GeneratorContext {
  seed: number;
  index: number;
  contentVersion: string;
  mode: LearningMode;
  difficulty: Difficulty;
  demand: 'fluency' | 'application' | 'reasoning';
}
export interface ValidationIssue {
  path: string;
  code: string;
  message: string;
}
export interface PracticeGenerator {
  id: GeneratorId;
  version: 1;
  objectiveId: ObjectiveId;
  generate(context: GeneratorContext): QuestionItem;
  validate(item: QuestionItem): readonly ValidationIssue[];
  fixtures: readonly { model: MathProblem; expected: AnswerValue }[];
}
export interface ManipulativeBase {
  id: string;
  label: string;
  instructions: string;
  mode: 'explore' | 'guided' | 'assessment';
  showAnswer: boolean;
}
export type ManipulativeData =
  | {
      kind: 'place-value';
      value: Rational;
      columns: readonly number[];
      highlightedExponent: number | null;
    }
  | {
      kind: 'number-line';
      min: Rational;
      max: Rational;
      step: Rational;
      points: readonly { id: string; value: Rational; label: string }[];
    }
  | {
      kind: 'base-ten';
      value: number;
      largestPower: number;
      regroupedPowers: readonly number[];
    }
  | {
      kind: 'column';
      op: Operation;
      operands: readonly Rational[];
      visibleStep: number;
    }
  | {
      kind: 'arrays';
      rows: number;
      columns: number;
      rowPartitions: readonly number[];
      columnPartitions: readonly number[];
      remainder: number;
    }
  | {
      kind: 'factor-grid';
      max: number;
      selected: readonly number[];
      modeOfGrid: 'factors' | 'multiples' | 'prime' | 'square' | 'cube';
    }
  | {
      kind: 'fraction-bars';
      bars: readonly { id: string; value: Rational; partitions: number }[];
      wholeWidth: number;
    }
  | { kind: 'hundred-grid'; rows: 10; columns: 10; shaded: readonly number[] }
  | {
      kind: 'measurement';
      instrument: 'ruler' | 'scale' | 'vessel' | 'thermometer';
      min: Rational;
      max: Rational;
      step: Rational;
      start: Rational;
      value: Rational;
      unit: UnitCode;
    }
  | {
      kind: 'money';
      currency: 'QAR';
      pricesMinor: readonly number[];
      quantities: readonly number[];
      tenderMinor: number;
    }
  | {
      kind: 'clock';
      totalMinutes: number;
      showDigital: boolean;
      format: '12-hour' | '24-hour';
    }
  | {
      kind: 'timetable';
      data: TimetableData;
      highlightedServiceId: string | null;
    }
  | {
      kind: 'rectilinear';
      vertices: readonly Point[];
      unit: 'cm' | 'm';
      gridVisible: boolean;
      fullCells: readonly Point[];
      halfCells: readonly Point[];
    }
  | {
      kind: 'solid';
      name: SolidName;
      view: 'solid' | 'net' | 'unit-cubes';
      dimensions: { width: number; depth: number; height: number };
      netTemplateId: string | null;
      netCells: readonly Point[];
    }
  | {
      kind: 'polygon';
      vertices: readonly Point[];
      viewBounds?: { minX: number; maxX: number; minY: number; maxY: number };
      labels: readonly string[];
      showSideLengths: boolean;
      showAngleMarks: boolean;
    }
  | {
      kind: 'protractor';
      purpose: 'explore' | 'measure' | 'draw';
      vertex: Point;
      baseDeg: number;
      sweepDeg: number;
      radius: number;
      showInstrument: boolean;
      showNumericAngle: boolean;
    }
  | {
      kind: 'coordinates';
      xMin: number;
      xMax: number;
      yMin: number;
      yMax: number;
      gridVisible: boolean;
      points: readonly { id: string; point: Point }[];
      mirror: { axis: 'x' | 'y'; at: number } | null;
    }
  | {
      kind: 'chart';
      chartType: 'bar' | 'line' | 'pictogram';
      series: readonly ChartSeries[];
      xLabel: string;
      yLabel: string;
      xDomain: readonly [number, number];
      yDomain: readonly [number, number];
      xStep: number;
      yStep: number;
      symbolValue: Rational;
    }
  | { kind: 'table'; data: TableData; editableCells: readonly Point[] }
  | { kind: 'sequence'; terms: readonly (number | null)[]; showJumps: boolean }
  | { kind: 'roman'; text: string; selectedTokenIndex: number | null };
export type InteractiveManipulativeSpec = ManipulativeBase & ManipulativeData;
export type SceneRole =
  | 'hook'
  | 'prerequisite'
  | 'model'
  | 'worked-a'
  | 'worked-b'
  | 'explore'
  | 'misconception'
  | 'check'
  | 'summary';
export type LessonBlock =
  | { kind: 'paragraph'; text: string }
  | { kind: 'equation'; text: string }
  | { kind: 'list'; items: readonly string[] }
  | { kind: 'table'; data: TableData };
export type Nine<T> = readonly [T, T, T, T, T, T, T, T, T];
export interface VisualKeyframe {
  atMs: number;
  spec: InteractiveManipulativeSpec;
  emphasisIds: readonly string[];
}
export type SceneVisual =
  | { renderer: 'manipulative'; frames: readonly VisualKeyframe[] }
  | {
      renderer: 'legacy-angles';
      sceneNumber: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
    };
export interface SceneSpec {
  id: string;
  number: number;
  role: SceneRole;
  title: string;
  startMs: number;
  endMs: number;
  objectiveIds: readonly ObjectiveId[];
  blocks: readonly LessonBlock[];
  visual: SceneVisual;
  cueIds: readonly string[];
  gateIds: readonly string[];
}
export type SfxName =
  'chime' | 'pencil' | 'ruler' | 'protractor' | 'error' | 'tick' | 'complete';
export interface TimelineCue {
  id: string;
  lessonId: LessonId;
  sceneId: string;
  startMs: number;
  endMs: number;
  text: string;
  style: 'warm' | 'precise' | 'reflective';
  sfx: SfxName | null;
  spokenTextHash: string;
}
export interface PauseGate {
  id: string;
  atMs: number;
  kind: 'explore' | 'knowledge-check';
  questions: readonly {
    objectiveId: ObjectiveId;
    generatorId: GeneratorId;
    seed: number;
    index: number;
  }[];
  allowReveal: boolean;
}
export type MasteryRule =
  | {
      kind: 'rolling';
      windowSize: 5;
      requiredCorrect: 4;
      minimumSessions: 2;
      requiresAppliedSuccess: true;
    }
  | {
      kind: 'finite-bank';
      requiredBankKeys: readonly string[];
      minimumSessions: 2;
      requiresAppliedSuccess: true;
    };
export interface LearningObjective {
  id: ObjectiveId;
  text: string;
  references: readonly CurriculumReference[];
  prerequisiteIds: readonly ObjectiveId[];
  generatorId: GeneratorId;
  masteryRule: MasteryRule;
  misconceptionIds: readonly string[];
  releaseRequired: true;
}
export interface LessonSummary {
  id: LessonId;
  unitId: UnitId;
  title: string;
  shortDescription: string;
  prerequisiteLessonIds: readonly LessonId[];
  instructionalMs: number;
  practiceMinutes: number;
  objectiveIds: readonly ObjectiveId[];
  references: readonly CurriculumReference[];
}
export interface LessonDefinition extends LessonSummary {
  contentVersion: string;
  objectives: readonly LearningObjective[];
  vocabulary: readonly { term: string; definition: string }[];
  scenes: Nine<SceneSpec>;
  cues: readonly TimelineCue[];
  gates: readonly PauseGate[];
  workedExamples: readonly {
    id: string;
    objectiveId: ObjectiveId;
    question: QuestionItem;
  }[];
  practiceGeneratorIds: readonly GeneratorId[];
  manipulatives: readonly InteractiveManipulativeSpec[];
  misconceptions: readonly {
    id: string;
    objectiveId: ObjectiveId;
    wrongReasoning: string;
    correction: string;
  }[];
  transcript: readonly LessonBlock[];
  extensionNotes: readonly LessonBlock[];
}
export interface Strand {
  id: StrandId;
  title: string;
  officialStrand: OfficialStrand;
  unitIds: readonly UnitId[];
}
export interface Unit {
  id: UnitId;
  strandId: StrandId;
  title: string;
  lessonIds: readonly LessonId[];
  prerequisiteUnitIds: readonly UnitId[];
  assessmentId: string;
}
export interface CoverageProof {
  sourceId: 'AUTHORISED_YEAR5';
  edition: string;
  inventoryCodes: readonly string[];
  mappings: readonly {
    officialCode: string;
    objectiveIds: readonly ObjectiveId[];
    locator: string;
  }[];
  reviewedOn: string;
}
export interface CurriculumManifest {
  schemaVersion: 1;
  curriculumVersion: string;
  id: 'pearson-iprimary-grade5';
  displayName: string;
  locale: 'en-GB';
  grade: 5;
  officialCoverage: 'unverified' | 'verified';
  coverageProof: CoverageProof | null;
  sources: readonly SourceRecord[];
  strands: readonly Strand[];
  units: readonly Unit[];
  lessons: readonly LessonSummary[];
  assessments: readonly AssessmentSpec[];
  legacyAliases: Readonly<Record<string, LessonId>>;
}
export interface AssessmentSlot {
  objectiveId: ObjectiveId;
  generatorId: GeneratorId;
  demand: 'fluency' | 'application' | 'reasoning';
  difficulty: Difficulty;
  marks: 1;
}
export interface AssessmentSpec {
  id: string;
  routeKey: UnitId | 'diagnostic' | 'term-1' | 'term-2' | 'term-3' | 'year';
  title: string;
  kind: 'unit' | 'diagnostic' | 'term' | 'year';
  unitIds: readonly UnitId[];
  slots: readonly AssessmentSlot[];
  seedVersion: 1;
  shuffleSlots: false;
  timeLimitSeconds: null;
  hintsAllowed: false;
  revealPolicy: 'after-submit';
}
export type AttemptOutcome = 'correct' | 'incorrect' | 'invalid';
export interface AttemptRecord {
  id: string;
  sessionId: string;
  recordedAt: string;
  question: QuestionItem;
  response: AnswerValue | null;
  rawResponse: string;
  outcome: AttemptOutcome;
  earnedMarks: number;
  hintsUsed: number;
  solutionViewed: boolean;
  firstSubmission: boolean;
  /** True when the learner changed the model and saw recalculated results. */
  exploredModel?: boolean;
}
export type MasteryStatus =
  'not-started' | 'learning' | 'practising' | 'mastered' | 'review';
export interface ObjectiveProgress {
  objectiveId: ObjectiveId;
  status: MasteryStatus;
  evidenceAttemptIds: readonly string[];
  correct: number;
  eligible: number;
  lastAttemptAt: string | null;
}
export interface LessonProgress {
  lessonId: LessonId;
  contentVersion: string;
  lastBaseTimeMs: number;
  visitedSceneIds: readonly string[];
  completedGateIds: readonly string[];
  lastVisitedAt: string;
}
export interface PracticeSession {
  id: string;
  lessonId: LessonId;
  seed: number;
  mode: Exclude<LearningMode, 'assessment'>;
  state: 'answering' | 'feedback' | 'completed';
  questions: readonly QuestionItem[];
  currentIndex: number;
  drafts: Readonly<Record<string, string>>;
  responses: Readonly<Record<string, AnswerValue>>;
  attemptIds: readonly string[];
  submittedQuestionIds: readonly string[];
  hintsUsed: Readonly<Record<string, number>>;
  revealedQuestionIds: readonly string[];
  /** Optional for compatibility with sessions saved before Explore tracking. */
  exploredQuestionIds?: readonly string[];
  /** The question currently in ungraded Explore mode, if any. */
  activeExploreQuestionId?: string | null;
  startedAt: string;
  completedAt: string | null;
}
export interface AssessmentSession {
  id: string;
  assessmentId: string;
  seed: number;
  state: 'in-progress' | 'submitted';
  questions: readonly QuestionItem[];
  responses: Readonly<Record<string, AnswerValue>>;
  drafts: Readonly<Record<string, string>>;
  currentIndex: number;
  startedAt: string;
  submittedAt: string | null;
  earnedMarks: number | null;
}
export type VoiceName =
  | 'alloy'
  | 'ash'
  | 'ballad'
  | 'coral'
  | 'echo'
  | 'fable'
  | 'nova'
  | 'onyx'
  | 'sage'
  | 'shimmer'
  | 'verse'
  | 'marin'
  | 'cedar';
export interface LearnerPreferences {
  captions: boolean;
  reducedMotion: 'system' | 'on';
  voiceEngine: 'openai' | 'browser' | 'off';
  voice: VoiceName;
  speed: 0.95 | 1;
  music: 'off' | 'classroom-lofi' | 'acoustic-chimes' | 'calm-piano';
  soundEffects: boolean;
}
export interface StudentProgressState {
  schemaVersion: 2;
  curriculumVersion: string;
  revision: number;
  resetEpoch: string;
  deviceId: string;
  updatedAt: string;
  preferencesUpdatedAt: string;
  preferences: LearnerPreferences;
  lessons: Readonly<Partial<Record<LessonId, LessonProgress>>>;
  objectives: Readonly<Partial<Record<ObjectiveId, ObjectiveProgress>>>;
  attempts: readonly AttemptRecord[];
  practiceSessions: readonly PracticeSession[];
  assessments: readonly AssessmentSession[];
  lastRoute: string;
}
export interface TtsRequest {
  lessonId: LessonId;
  contentVersion: string;
  cueId: string;
  voice: VoiceName;
}
export interface TtsSuccess {
  audioBase64: string;
  mimeType: 'audio/wav';
  voiceName: VoiceName | 'bf_emma' | 'af_heart';
  model: string;
  contentHash: string;
  transcript: string;
  durationMs: number;
  cached: boolean;
}
export interface TtsFailure {
  error: {
    code:
      | 'BAD_REQUEST'
      | 'NOT_FOUND'
      | 'VERSION_MISMATCH'
      | 'NOT_PREPARED'
      | 'RATE_LIMITED'
      | 'UPSTREAM_FAILURE';
    message: string;
    retryAfterSeconds: number | null;
  };
}
export interface TtsRuntimeBindings {
  OPENAI_API_KEY?: string;
  OPENAI_AUDIO_MODEL?: string;
  KOKORO_TTS_URL?: string;
  KOKORO_API_KEY?: string;
  KOKORO_VOICE?: 'bf_emma' | 'af_heart' | string;
  TTS_PREWARM_KEY?: string;
  TTS_AUDIO_CACHE: {
    get(key: string): Promise<string | null>;
    put(
      key: string,
      value: string,
      options: { expirationTtl: number },
    ): Promise<void>;
  };
}
export interface TtsServices {
  bindings: TtsRuntimeBindings;
  fetcher: typeof fetch;
  getLesson: (id: LessonId) => Promise<LessonDefinition>;
  now: () => number;
}
export interface ResolvedSegment {
  baseStartMs: number;
  baseEndMs: number;
  playbackStartMs: number;
  playbackEndMs: number;
  cueId: string | null;
  source: 'prepared-audio' | 'browser-speech' | 'silent';
  durationKind: 'decoded' | 'estimated' | 'none';
  audioDurationMs: number;
}
export interface ResolvedTimeline {
  lessonId: LessonId;
  contentVersion: string;
  timeBasis: 'unscaled-ms';
  segments: readonly ResolvedSegment[];
  playbackDurationMs: number;
}
export interface GradeResult {
  outcome: AttemptOutcome;
  earnedMarks: number;
  maxMarks: number;
  normalized: AnswerValue | null;
  feedback: string;
}
export type PlayerPhase =
  | 'idle'
  | 'loading-audio'
  | 'playing'
  | 'paused'
  | 'awaiting-input'
  | 'ended'
  | 'disposed';
export interface PlayerState {
  phase: PlayerPhase;
  lessonId: LessonId;
  contentVersion: string;
  baseTimeMs: number;
  playbackTimeMs: number;
  speed: LearnerPreferences['speed'];
  requestedEngine: LearnerPreferences['voiceEngine'];
  effectiveEngine: LearnerPreferences['voiceEngine'];
  voice: VoiceName;
  timeline: ResolvedTimeline | null;
  activeGateId: string | null;
  completedGateIds: readonly string[];
  requestGeneration: number;
  error: string | null;
}
export type PlayerEvent =
  | {
      type: 'LOAD_LESSON';
      lessonId: LessonId;
      contentVersion: string;
      resumeBaseTimeMs: number;
      completedGateIds: readonly string[];
    }
  | { type: 'PLAY' }
  | { type: 'PAUSE' }
  | { type: 'TICK'; deltaMs: number }
  | { type: 'SEEK'; baseTimeMs: number }
  | {
      type: 'AUDIO_READY';
      generation: number;
      timeline: ResolvedTimeline;
      effectiveEngine: LearnerPreferences['voiceEngine'];
    }
  | { type: 'AUDIO_FAILED'; generation: number; message: string }
  | {
      type: 'ANSWER_GATE';
      gateId: string;
      completion: 'submitted' | 'revealed';
      attemptIds: readonly string[];
    }
  | { type: 'SET_SPEED'; speed: LearnerPreferences['speed'] }
  | {
      type: 'SET_AUDIO';
      engine: LearnerPreferences['voiceEngine'];
      voice: VoiceName;
    }
  | { type: 'DISPOSE' };
export interface ExportSpec {
  lessonId: LessonId;
  contentVersion: string;
  baseStartMs: number;
  baseEndMs: number;
  fps: 15 | 24 | 30;
  width: 1280;
  height: 720;
  speed: LearnerPreferences['speed'];
  audio: 'cached-openai' | 'silent';
  voice: VoiceName;
  music: LearnerPreferences['music'];
  soundEffects: boolean;
  captions: boolean;
}
export interface ExportState {
  phase:
    | 'idle'
    | 'preparing'
    | 'recording'
    | 'finalising'
    | 'complete'
    | 'cancelled'
    | 'failed';
  completedFrames: number;
  totalFrames: number;
  error: string | null;
}
export type ExportResult =
  | { status: 'complete'; blob: Blob; filename: string; mimeType: string }
  | { status: 'cancelled' }
  | {
      status: 'failed';
      code:
        'UNSUPPORTED' | 'AUDIO_UNAVAILABLE' | 'RENDER_FAILED' | 'RECORD_FAILED';
      message: string;
    };
export interface PreparedAudio {
  buffers: ReadonlyMap<string, AudioBuffer>;
  effectiveEngine: LearnerPreferences['voiceEngine'];
}
export interface AudioEngineOptions {
  lesson: LessonDefinition;
  preferences: LearnerPreferences;
  fetcher: typeof fetch;
  contextFactory: () => AudioContext;
  now: () => number;
  onCueEnded: (cueId: string) => void;
  onFailure: (message: string) => void;
}
export interface AudioEngine {
  prepare(
    cues: readonly TimelineCue[],
    signal: AbortSignal,
  ): Promise<PreparedAudio>;
  playCue(cueId: string, bufferOffsetSeconds: number, rate: number): void;
  setRate(rate: number): void;
  stop(): void;
  clear(): void;
  dispose(): void;
}
