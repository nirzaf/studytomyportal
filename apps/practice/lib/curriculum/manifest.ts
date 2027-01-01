import { buildAssessmentSpecsFor } from './assessments-data';
import type { CurriculumManifest, LessonId, ObjectiveId } from './types';

const strandRecords = [
  {
    id: 'S1',
    title: 'Number and place value',
    officialStrand: 'Number',
    unitIds: ['U01', 'U02'],
  },
  {
    id: 'S2',
    title: 'Addition and subtraction',
    officialStrand: 'Number',
    unitIds: ['U03', 'U04'],
  },
  {
    id: 'S3',
    title: 'Multiplication and division',
    officialStrand: 'Number',
    unitIds: ['U05', 'U06'],
  },
  {
    id: 'S4',
    title: 'Fractions, decimals and percentages',
    officialStrand: 'Number',
    unitIds: ['U07', 'U08'],
  },
  {
    id: 'S5',
    title: 'Measurement',
    officialStrand: 'Geometry and Measure',
    unitIds: ['U09', 'U10'],
  },
  {
    id: 'S6',
    title: 'Properties of shapes',
    officialStrand: 'Geometry and Measure',
    unitIds: ['U11', 'U12'],
  },
  {
    id: 'S7',
    title: 'Position and direction',
    officialStrand: 'Geometry and Measure',
    unitIds: ['U13', 'U14'],
  },
  {
    id: 'S8',
    title: 'Statistics',
    officialStrand: 'Statistics',
    unitIds: ['U15', 'U16'],
  },
] as const;

const unitRecords = [
  {
    id: 'U01',
    strandId: 'S1',
    title: 'Whole numbers',
    lessonIds: ['L01', 'L02', 'L03'],
    prerequisiteUnitIds: [],
    assessmentId: 'assess-U01',
  },
  {
    id: 'U02',
    strandId: 'S1',
    title: 'Number patterns',
    lessonIds: ['L04', 'L05', 'L06'],
    prerequisiteUnitIds: ['U01'],
    assessmentId: 'assess-U02',
  },
  {
    id: 'U03',
    strandId: 'S2',
    title: 'Mental strategies and addition',
    lessonIds: ['L07', 'L08'],
    prerequisiteUnitIds: ['U01', 'U02'],
    assessmentId: 'assess-U03',
  },
  {
    id: 'U04',
    strandId: 'S2',
    title: 'Subtraction and problems',
    lessonIds: ['L09', 'L10'],
    prerequisiteUnitIds: ['U03'],
    assessmentId: 'assess-U04',
  },
  {
    id: 'U05',
    strandId: 'S3',
    title: 'Number properties',
    lessonIds: ['L11', 'L12'],
    prerequisiteUnitIds: ['U04'],
    assessmentId: 'assess-U05',
  },
  {
    id: 'U06',
    strandId: 'S3',
    title: 'Calculation methods',
    lessonIds: ['L13', 'L14', 'L15', 'L16'],
    prerequisiteUnitIds: ['U05'],
    assessmentId: 'assess-U06',
  },
  {
    id: 'U07',
    strandId: 'S4',
    title: 'Fractions',
    lessonIds: ['L17', 'L18', 'L19', 'L20', 'L21', 'L22'],
    prerequisiteUnitIds: ['U05', 'U06'],
    assessmentId: 'assess-U07',
  },
  {
    id: 'U08',
    strandId: 'S4',
    title: 'Decimals and percentages',
    lessonIds: ['L23', 'L24', 'L25', 'L26'],
    prerequisiteUnitIds: ['U06', 'U07'],
    assessmentId: 'assess-U08',
  },
  {
    id: 'U09',
    strandId: 'S5',
    title: 'Units and money',
    lessonIds: ['L27', 'L28', 'L29', 'L30'],
    prerequisiteUnitIds: ['U06', 'U08'],
    assessmentId: 'assess-U09',
  },
  {
    id: 'U10',
    strandId: 'S5',
    title: 'Space and time',
    lessonIds: ['L31', 'L32', 'L33', 'L34'],
    prerequisiteUnitIds: ['U09'],
    assessmentId: 'assess-U10',
  },
  {
    id: 'U11',
    strandId: 'S6',
    title: 'Angles',
    lessonIds: ['L35', 'L36'],
    prerequisiteUnitIds: ['U01', 'U04', 'U10'],
    assessmentId: 'assess-U11',
  },
  {
    id: 'U12',
    strandId: 'S6',
    title: 'Shapes and solids',
    lessonIds: ['L37', 'L38', 'L39', 'L40'],
    prerequisiteUnitIds: ['U11'],
    assessmentId: 'assess-U12',
  },
  {
    id: 'U13',
    strandId: 'S7',
    title: 'Coordinates',
    lessonIds: ['L41', 'L42'],
    prerequisiteUnitIds: ['U01', 'U12'],
    assessmentId: 'assess-U13',
  },
  {
    id: 'U14',
    strandId: 'S7',
    title: 'Transformations',
    lessonIds: ['L43', 'L44'],
    prerequisiteUnitIds: ['U13'],
    assessmentId: 'assess-U14',
  },
  {
    id: 'U15',
    strandId: 'S8',
    title: 'Tables',
    lessonIds: ['L45', 'L46'],
    prerequisiteUnitIds: ['U04', 'U10', 'U13'],
    assessmentId: 'assess-U15',
  },
  {
    id: 'U16',
    strandId: 'S8',
    title: 'Graphs',
    lessonIds: ['L47', 'L48'],
    prerequisiteUnitIds: ['U13', 'U15'],
    assessmentId: 'assess-U16',
  },
] as const;

const lessonRecords = [
  {
    id: 'L01',
    unitId: 'U01',
    title: 'Read, write and partition whole numbers',
    shortDescription: 'Read, write and partition whole numbers',
    prerequisiteLessonIds: [],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L01-A', 'L01-B', 'L01-C'],
    references: [
      {
        sourceId: 'P3',
        locator: '1.1A/B',
        officialCodes: ['N5.1B', 'N5.1C'],
        status: 'public-topic-reference',
        note: '1.1A/B: N5.1B, N5.1C; `public-topic-reference`; 1,000,000 is the requested product bound',
      },
    ],
  },
  {
    id: 'L02',
    unitId: 'U01',
    title: 'Compare and order whole numbers',
    shortDescription: 'Compare and order whole numbers',
    prerequisiteLessonIds: ['L01'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L02-A', 'L02-B', 'L02-C'],
    references: [
      {
        sourceId: 'P3',
        locator: '1.1E',
        officialCodes: ['N5.1F'],
        status: 'public-topic-reference',
        note: '1.1E: N5.1F; `public-topic-reference`',
      },
    ],
  },
  {
    id: 'L03',
    unitId: 'U01',
    title: 'Round and bound whole numbers',
    shortDescription: 'Round and bound whole numbers',
    prerequisiteLessonIds: ['L01', 'L02'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L03-A', 'L03-B', 'L03-C'],
    references: [
      {
        sourceId: 'P3',
        locator: '1.1G',
        officialCodes: ['N5.1G'],
        status: 'unverified',
        note: '1.1G: N5.1G; `public-topic-reference` for 10/100/1000; 10000/100000 and inverse rounding bounds are `requested-extension` until verified',
      },
    ],
  },
  {
    id: 'L04',
    unitId: 'U02',
    title: 'Negative numbers and zero',
    shortDescription: 'Negative numbers and zero',
    prerequisiteLessonIds: ['L02'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L04-A', 'L04-B', 'L04-C'],
    references: [
      {
        sourceId: 'P3',
        locator: '1.1D/F',
        officialCodes: ['N5.1H', 'N5.1I'],
        status: 'public-topic-reference',
        note: '1.1D/F: N5.1H, N5.1I; `public-topic-reference`; calculation depth is product-defined',
      },
    ],
  },
  {
    id: 'L05',
    unitId: 'U02',
    title: 'Roman numerals',
    shortDescription: 'Roman numerals',
    prerequisiteLessonIds: ['L01'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L05-A', 'L05-B', 'L05-C'],
    references: [
      {
        sourceId: 'REQUEST',
        locator: 'requested product scope',
        officialCodes: [],
        status: 'requested-extension',
        note: 'officialCodes=[]; `requested-extension`; no verified Year 5 code assigned.',
      },
    ],
  },
  {
    id: 'L06',
    unitId: 'U02',
    title: 'Linear sequences',
    shortDescription: 'Linear sequences',
    prerequisiteLessonIds: ['L04', 'L05'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L06-A', 'L06-B', 'L06-C'],
    references: [
      {
        sourceId: 'P3',
        locator: '2.1 gives later-year sequence references',
        officialCodes: [],
        status: 'requested-extension',
        note: '2.1 gives later-year sequence references; `requested-extension`. No symbolic nth-term requirement',
      },
    ],
  },
  {
    id: 'L07',
    unitId: 'U03',
    title: 'Mental calculation and estimation',
    shortDescription: 'Mental calculation and estimation',
    prerequisiteLessonIds: ['L03', 'L06'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L07-A', 'L07-B', 'L07-C'],
    references: [
      {
        sourceId: 'P3',
        locator: '1.2A/C/E',
        officialCodes: ['N5.2A', 'N5.2B', 'N5.2C', 'N5.2D'],
        status: 'public-topic-reference',
        note: '1.2A/C/E: N5.2A, N5.2B, N5.2C, N5.2D; `public-topic-reference`',
      },
    ],
  },
  {
    id: 'L08',
    unitId: 'U03',
    title: 'Formal column addition',
    shortDescription: 'Formal column addition',
    prerequisiteLessonIds: ['L07'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L08-A', 'L08-B', 'L08-C'],
    references: [
      {
        sourceId: 'P3',
        locator: '1.2A',
        officialCodes: ['N5.2A', 'N5.2B'],
        status: 'public-topic-reference',
        note: '1.2A: N5.2A, N5.2B; `public-topic-reference`',
      },
    ],
  },
  {
    id: 'L09',
    unitId: 'U04',
    title: 'Formal column subtraction',
    shortDescription: 'Formal column subtraction',
    prerequisiteLessonIds: ['L08'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L09-A', 'L09-B', 'L09-C'],
    references: [
      {
        sourceId: 'P3',
        locator: '1.2A/E',
        officialCodes: ['N5.2A', 'N5.2B', 'N5.2D'],
        status: 'public-topic-reference',
        note: '1.2A/E: N5.2A, N5.2B, N5.2D; `public-topic-reference`',
      },
    ],
  },
  {
    id: 'L10',
    unitId: 'U04',
    title: 'Multistep addition and subtraction problems',
    shortDescription: 'Multistep addition and subtraction problems',
    prerequisiteLessonIds: ['L09'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L10-A', 'L10-B', 'L10-C'],
    references: [
      {
        sourceId: 'P3',
        locator: '1.2D/E',
        officialCodes: ['N5.2D'],
        status: 'public-topic-reference',
        note: '1.2D/E: N5.2D; `public-topic-reference`',
      },
    ],
  },
  {
    id: 'L11',
    unitId: 'U05',
    title: 'Factors and multiples',
    shortDescription: 'Factors and multiples',
    prerequisiteLessonIds: ['L10'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L11-A', 'L11-B', 'L11-C'],
    references: [
      {
        sourceId: 'P3',
        locator: '1.3A/C',
        officialCodes: ['N5.3A'],
        status: 'public-topic-reference',
        note: '1.3A/C: N5.3A; `public-topic-reference`',
      },
    ],
  },
  {
    id: 'L12',
    unitId: 'U05',
    title: 'Primes, squares and cubes',
    shortDescription: 'Primes, squares and cubes',
    prerequisiteLessonIds: ['L11'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L12-A', 'L12-B', 'L12-C'],
    references: [
      {
        sourceId: 'P3',
        locator: '1.3D',
        officialCodes: ['N5.3K'],
        status: 'public-topic-reference',
        note: '1.3D: N5.3K is `public-topic-reference`; square/cube calculation',
      },
      {
        sourceId: 'P3',
        locator: '1.3F',
        officialCodes: ['N6.3B'],
        status: 'requested-extension',
        note: '1.3F N6.3B is `requested-extension`',
      },
    ],
  },
  {
    id: 'L13',
    unitId: 'U06',
    title: 'Multiply and divide by powers of ten',
    shortDescription: 'Multiply and divide by powers of ten',
    prerequisiteLessonIds: ['L12'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L13-A', 'L13-B', 'L13-C'],
    references: [
      {
        sourceId: 'P3',
        locator: '1.3J',
        officialCodes: ['N5.3G'],
        status: 'unverified',
        note: '1.3J: N5.3G; `public-topic-reference`; three-place decimals are `requested-extension`',
      },
    ],
  },
  {
    id: 'L14',
    unitId: 'U06',
    title: 'Formal multiplication',
    shortDescription: 'Formal multiplication',
    prerequisiteLessonIds: ['L13'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L14-A', 'L14-B', 'L14-C'],
    references: [
      {
        sourceId: 'P3',
        locator: '1.3G',
        officialCodes: ['N5.3D'],
        status: 'public-topic-reference',
        note: '1.3G: N5.3D; `public-topic-reference`; requested maximum is four digits by two digits',
      },
    ],
  },
  {
    id: 'L15',
    unitId: 'U06',
    title: 'Short division and remainders',
    shortDescription: 'Short division and remainders',
    prerequisiteLessonIds: ['L14'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L15-A', 'L15-B', 'L15-C'],
    references: [
      {
        sourceId: 'P3',
        locator: '1.3K',
        officialCodes: ['N5.3E', 'N5.3F'],
        status: 'public-topic-reference',
        note: '1.3K: N5.3E, N5.3F; `public-topic-reference`',
      },
    ],
  },
  {
    id: 'L16',
    unitId: 'U06',
    title: 'Remainders in context and operation order',
    shortDescription: 'Remainders in context and operation order',
    prerequisiteLessonIds: ['L15'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L16-A', 'L16-B', 'L16-C'],
    references: [
      {
        sourceId: 'P3',
        locator: '1.4B/D',
        officialCodes: ['N5.4A'],
        status: 'unverified',
        note: '1.4B/D N5.4A and',
      },
      {
        sourceId: 'P4',
        locator: 'p2',
        officialCodes: ['N5.4B'],
        status: 'public-topic-reference',
        note: 'p2 N5.4B; `public-topic-reference`. Do not invent a corrected code for',
      },
      {
        sourceId: 'P3',
        locator: '’s anomalous',
        officialCodes: ['N5.2I'],
        status: 'unverified',
        note: '’s anomalous N5.2I',
      },
    ],
  },
  {
    id: 'L17',
    unitId: 'U07',
    title: 'Equivalent fractions and simplest form',
    shortDescription: 'Equivalent fractions and simplest form',
    prerequisiteLessonIds: ['L11'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L17-A', 'L17-B', 'L17-C'],
    references: [
      {
        sourceId: 'P3',
        locator: '1.5A',
        officialCodes: ['N5.5D'],
        status: 'public-topic-reference',
        note: '1.5A: N5.5D; `public-topic-reference`; simplest-form enforcement is a product rule when requested',
      },
    ],
  },
  {
    id: 'L18',
    unitId: 'U07',
    title: 'Compare and order fractions',
    shortDescription: 'Compare and order fractions',
    prerequisiteLessonIds: ['L17'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L18-A', 'L18-B', 'L18-C'],
    references: [
      {
        sourceId: 'P3',
        locator: '1.5D',
        officialCodes: ['N5.5C', 'N5.5F'],
        status: 'public-topic-reference',
        note: '1.5D: N5.5C, N5.5F; `public-topic-reference`',
      },
    ],
  },
  {
    id: 'L19',
    unitId: 'U07',
    title: 'Mixed numbers and improper fractions',
    shortDescription: 'Mixed numbers and improper fractions',
    prerequisiteLessonIds: ['L18'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L19-A', 'L19-B', 'L19-C'],
    references: [
      {
        sourceId: 'P3',
        locator: '1.5C',
        officialCodes: ['N5.5G'],
        status: 'public-topic-reference',
        note: '1.5C: N5.5G; `public-topic-reference`',
      },
    ],
  },
  {
    id: 'L20',
    unitId: 'U07',
    title: 'Fractions of quantities',
    shortDescription: 'Fractions of quantities',
    prerequisiteLessonIds: ['L15', 'L19'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L20-A', 'L20-B', 'L20-C'],
    references: [
      {
        sourceId: 'P3',
        locator: '1.5E',
        officialCodes: ['N5.5A', 'N5.5B'],
        status: 'public-topic-reference',
        note: '1.5E: N5.5A, N5.5B; `public-topic-reference`',
      },
    ],
  },
  {
    id: 'L21',
    unitId: 'U07',
    title: 'Add and subtract fractions',
    shortDescription: 'Add and subtract fractions',
    prerequisiteLessonIds: ['L20'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L21-A', 'L21-B', 'L21-C'],
    references: [
      {
        sourceId: 'P3',
        locator: '1.5F',
        officialCodes: ['N5.5G', 'N5.5H'],
        status: 'unverified',
        note: '1.5F: N5.5G, N5.5H',
      },
      {
        sourceId: 'P4',
        locator:
          'p5 directly supports common-denominator mixed/fraction work. Related-denominator depth remains scope-unverified',
        officialCodes: [],
        status: 'unverified',
        note: 'p5 directly supports common-denominator mixed/fraction work. Related-denominator depth remains scope-unverified',
      },
    ],
  },
  {
    id: 'L22',
    unitId: 'U07',
    title: 'Multiply fractions by whole numbers',
    shortDescription: 'Multiply fractions by whole numbers',
    prerequisiteLessonIds: ['L21'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L22-A', 'L22-B', 'L22-C'],
    references: [
      {
        sourceId: 'REQUEST',
        locator: 'requested product scope',
        officialCodes: [],
        status: 'requested-extension',
        note: 'officialCodes=[] for verified Year 5 multiplication scope; `requested-extension`.',
      },
    ],
  },
  {
    id: 'L23',
    unitId: 'U08',
    title: 'Decimals to three places',
    shortDescription: 'Decimals to three places',
    prerequisiteLessonIds: ['L13', 'L22'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L23-A', 'L23-B', 'L23-C'],
    references: [
      {
        sourceId: 'P3',
        locator: '1.1C,1.5G',
        officialCodes: ['N5.1D', 'N5.5L'],
        status: 'requested-extension',
        note: '1.1C,1.5G: N5.1D, N5.5L support related decimal work; third-place scope is `requested-extension`',
      },
    ],
  },
  {
    id: 'L24',
    unitId: 'U08',
    title: 'Decimal calculations and rounding',
    shortDescription: 'Decimal calculations and rounding',
    prerequisiteLessonIds: ['L23'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L24-A', 'L24-B', 'L24-C'],
    references: [
      {
        sourceId: 'P3',
        locator: '1.5H',
        officialCodes: ['N5.5M'],
        status: 'requested-extension',
        note: '1.5H: N5.5M for related addition/subtraction; three-place arithmetic and rounding precision are `requested-extension` where unverified',
      },
    ],
  },
  {
    id: 'L25',
    unitId: 'U08',
    title: 'Percentage equivalents',
    shortDescription: 'Percentage equivalents',
    prerequisiteLessonIds: ['L17', 'L24'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L25-A', 'L25-B', 'L25-C'],
    references: [
      {
        sourceId: 'P2',
        locator: 'percentages Year 6',
        officialCodes: [],
        status: 'unverified',
        note: 'percentages Year 6',
      },
      {
        sourceId: 'P3',
        locator: '1.6A–C',
        officialCodes: ['N6.6A', 'N6.6B', 'N6.6C'],
        status: 'requested-extension',
        note: '1.6A–C: N6.6A, N6.6B, N6.6C; `requested-extension`',
      },
    ],
  },
  {
    id: 'L26',
    unitId: 'U08',
    title: 'Percentages in problems',
    shortDescription: 'Percentages in problems',
    prerequisiteLessonIds: ['L20', 'L25'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L26-A', 'L26-B', 'L26-C'],
    references: [
      {
        sourceId: 'P3',
        locator: '1.6D/E',
        officialCodes: ['N6.6D'],
        status: 'requested-extension',
        note: '1.6D/E: N6.6D; `requested-extension`',
      },
    ],
  },
  {
    id: 'L27',
    unitId: 'U09',
    title: 'Metric length',
    shortDescription: 'Metric length',
    prerequisiteLessonIds: ['L13', 'L24'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L27-A', 'L27-B', 'L27-C'],
    references: [
      {
        sourceId: 'P3',
        locator: '3.1A/E',
        officialCodes: ['G5.1B', 'G5.1C'],
        status: 'public-topic-reference',
        note: '3.1A/E: G5.1B, G5.1C; `public-topic-reference`',
      },
    ],
  },
  {
    id: 'L28',
    unitId: 'U09',
    title: 'Mass, capacity and scales',
    shortDescription: 'Mass, capacity and scales',
    prerequisiteLessonIds: ['L27'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L28-A', 'L28-B', 'L28-C'],
    references: [
      {
        sourceId: 'P3',
        locator: '3.1A/E',
        officialCodes: ['G5.1B', 'G5.1C'],
        status: 'public-topic-reference',
        note: '3.1A/E: G5.1B, G5.1C; `public-topic-reference`',
      },
    ],
  },
  {
    id: 'L29',
    unitId: 'U09',
    title: 'Common imperial equivalences',
    shortDescription: 'Common imperial equivalences',
    prerequisiteLessonIds: ['L28'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L29-A', 'L29-B', 'L29-C'],
    references: [
      {
        sourceId: 'P4',
        locator: 'p3',
        officialCodes: ['G6.3D'],
        status: 'requested-extension',
        note: 'p3 G6.3D supports later-year miles/kilometres; `requested-extension`. Every prompt supplies its conversion factor',
      },
    ],
  },
  {
    id: 'L30',
    unitId: 'U09',
    title: 'Money calculations',
    shortDescription: 'Money calculations',
    prerequisiteLessonIds: ['L24', 'L29'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L30-A', 'L30-B', 'L30-C'],
    references: [
      {
        sourceId: 'P3',
        locator: '1.2B',
        officialCodes: ['G5.1A', 'N5.5M'],
        status: 'public-topic-reference',
        note: '1.2B: G5.1A, N5.5M; `public-topic-reference`; currency is QAR by product choice',
      },
    ],
  },
  {
    id: 'L31',
    unitId: 'U10',
    title: 'Rectilinear perimeter',
    shortDescription: 'Rectilinear perimeter',
    prerequisiteLessonIds: ['L27', 'L30'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L31-A', 'L31-B', 'L31-C'],
    references: [
      {
        sourceId: 'P3',
        locator: '3.2H',
        officialCodes: ['G5.1H', 'G5.1I'],
        status: 'public-topic-reference',
        note: '3.2H: G5.1H, G5.1I; `public-topic-reference`; composite-shape depth remains scope-unverified',
      },
    ],
  },
  {
    id: 'L32',
    unitId: 'U10',
    title: 'Area of rectangles and irregular shapes',
    shortDescription: 'Area of rectangles and irregular shapes',
    prerequisiteLessonIds: ['L31'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L32-A', 'L32-B', 'L32-C'],
    references: [
      {
        sourceId: 'P3',
        locator: '3.2H',
        officialCodes: ['G5.1H', 'G5.1I'],
        status: 'public-topic-reference',
        note: '3.2H: G5.1H, G5.1I; `public-topic-reference`; irregular estimation is a required product extension until verified',
      },
    ],
  },
  {
    id: 'L33',
    unitId: 'U10',
    title: 'Volume and capacity',
    shortDescription: 'Volume and capacity',
    prerequisiteLessonIds: ['L28', 'L32'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L33-A', 'L33-B', 'L33-C'],
    references: [
      {
        sourceId: 'REQUEST',
        locator: 'requested product scope',
        officialCodes: [],
        status: 'requested-extension',
        note: 'G5.1C supports capacity measurement; verified Year 5 volume code=[]; `requested-extension` for cube volume work.',
      },
    ],
  },
  {
    id: 'L34',
    unitId: 'U10',
    title: 'Clocks, time formats and duration',
    shortDescription: 'Clocks, time formats and duration',
    prerequisiteLessonIds: ['L30', 'L33'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L34-A', 'L34-B', 'L34-C'],
    references: [
      {
        sourceId: 'P3',
        locator: '3.1C',
        officialCodes: ['G5.1E'],
        status: 'unverified',
        note: '3.1C G5.1E',
      },
      {
        sourceId: 'P4',
        locator: 'p3',
        officialCodes: ['G5.1F', 'G5.1G'],
        status: 'public-topic-reference',
        note: 'p3 G5.1F, G5.1G; `public-topic-reference` without adopting',
      },
      {
        sourceId: 'P3',
        locator: '’s anomalous',
        officialCodes: ['N5.1G'],
        status: 'unverified',
        note: '’s anomalous N5.1G time code',
      },
    ],
  },
  {
    id: 'L35',
    unitId: 'U11',
    title: 'Angles',
    shortDescription:
      'Identify, compare, measure, and draw acute, right, obtuse, and reflex angles in degrees.',
    prerequisiteLessonIds: ['L01', 'L09', 'L34'],
    instructionalMs: 390000,
    practiceMinutes: 10,
    objectiveIds: ['L35-A', 'L35-B', 'L35-C', 'L35-D', 'L35-E', 'L35-F'],
    references: [
      {
        sourceId: 'P3',
        locator: '3.3A',
        officialCodes: ['G4.2A', 'G6.2B'],
        status: 'requested-extension',
        note: '3.3A G4.2A is revision; measurement and drawing G6.2B are `requested-extension`. Preserve the original nine scene IDs, animations, narration and 390-second timing through the reference adapter; corrections to mathematically incorrect labels or premature answer reveals are required',
      },
    ],
  },
  {
    id: 'L36',
    unitId: 'U11',
    title: 'Angle facts on lines and around points',
    shortDescription: 'Angle facts on lines and around points',
    prerequisiteLessonIds: ['L35'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L36-A', 'L36-B', 'L36-C'],
    references: [
      {
        sourceId: 'P3',
        locator: '3.3 angle-sum reference',
        officialCodes: ['G6.2A'],
        status: 'requested-extension',
        note: '3.3 angle-sum reference G6.2A; `requested-extension`',
      },
    ],
  },
  {
    id: 'L37',
    unitId: 'U12',
    title: 'Triangles, quadrilaterals and line relationships',
    shortDescription: 'Triangles, quadrilaterals and line relationships',
    prerequisiteLessonIds: ['L36'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L37-A', 'L37-B', 'L37-C'],
    references: [
      {
        sourceId: 'P3',
        locator: '3.2A/C/E',
        officialCodes: ['G5.2B', 'G5.2C', 'G5.2G'],
        status: 'public-topic-reference',
        note: '3.2A/C/E: G5.2B, G5.2C, G5.2G; `public-topic-reference`',
      },
    ],
  },
  {
    id: 'L38',
    unitId: 'U12',
    title: 'Polygon names, regularity and symmetry',
    shortDescription: 'Polygon names, regularity and symmetry',
    prerequisiteLessonIds: ['L37'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L38-A', 'L38-B', 'L38-C'],
    references: [
      {
        sourceId: 'P3',
        locator: '3.2A/G',
        officialCodes: ['G5.2C', 'G5.2F'],
        status: 'public-topic-reference',
        note: '3.2A/G: G5.2C, G5.2F are `public-topic-reference`; regularity',
      },
      {
        sourceId: 'P3',
        locator: '3.2D',
        officialCodes: ['G6.2E'],
        status: 'requested-extension',
        note: '3.2D G6.2E is `requested-extension`',
      },
    ],
  },
  {
    id: 'L39',
    unitId: 'U12',
    title: 'Properties of three-dimensional shapes',
    shortDescription: 'Properties of three-dimensional shapes',
    prerequisiteLessonIds: ['L38'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L39-A', 'L39-B', 'L39-C'],
    references: [
      {
        sourceId: 'P3',
        locator: '3.2B/C and',
        officialCodes: [],
        status: 'unverified',
        note: '3.2B/C and',
      },
      {
        sourceId: 'P4',
        locator: 'p5',
        officialCodes: ['G5.2E'],
        status: 'public-topic-reference',
        note: 'p5 G5.2E; `public-topic-reference`',
      },
    ],
  },
  {
    id: 'L40',
    unitId: 'U12',
    title: 'Nets and folding solids',
    shortDescription: 'Nets and folding solids',
    prerequisiteLessonIds: ['L39'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L40-A', 'L40-B', 'L40-C'],
    references: [
      {
        sourceId: 'P3',
        locator: '3.2B',
        officialCodes: ['G5.2D', 'G5.2E'],
        status: 'unverified',
        note: '3.2B: G5.2D, G5.2E give a mixed-year topic reference',
      },
      {
        sourceId: 'P4',
        locator: 'topic reference',
        officialCodes: ['G6.2G'],
        status: 'unverified',
        note: 'G6.2G covers construction. `public-topic-reference` for recognition; folding/constructing is `requested-extension` until verified',
      },
    ],
  },
  {
    id: 'L41',
    unitId: 'U13',
    title: 'Coordinates in the first quadrant',
    shortDescription: 'Coordinates in the first quadrant',
    prerequisiteLessonIds: ['L02', 'L37'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L41-A', 'L41-B', 'L41-C'],
    references: [
      {
        sourceId: 'P3',
        locator: '3.4A',
        officialCodes: ['G5.3A'],
        status: 'public-topic-reference',
        note: '3.4A: G5.3A; `public-topic-reference`, restricted here to the requested first-quadrant scope',
      },
    ],
  },
  {
    id: 'L42',
    unitId: 'U13',
    title: 'Coordinate shapes and missing vertices',
    shortDescription: 'Coordinate shapes and missing vertices',
    prerequisiteLessonIds: ['L41'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L42-A', 'L42-B', 'L42-C'],
    references: [
      {
        sourceId: 'P3',
        locator: '3.4A',
        officialCodes: ['G5.3A'],
        status: 'public-topic-reference',
        note: '3.4A G5.3A; `public-topic-reference`; shape-completion depth is the requested product scope',
      },
    ],
  },
  {
    id: 'L43',
    unitId: 'U14',
    title: 'Reflection with and without grids',
    shortDescription: 'Reflection with and without grids',
    prerequisiteLessonIds: ['L42'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L43-A', 'L43-B', 'L43-C'],
    references: [
      {
        sourceId: 'P2',
        locator: 'Year6 position/direction',
        officialCodes: [],
        status: 'unverified',
        note: 'Year6 position/direction',
      },
      {
        sourceId: 'P3',
        locator: '3.4',
        officialCodes: ['G6.3B', 'G6.3C'],
        status: 'requested-extension',
        note: '3.4 G6.3B, G6.3C grouped transformation references; `requested-extension`',
      },
    ],
  },
  {
    id: 'L44',
    unitId: 'U14',
    title: 'Translation with and without grids',
    shortDescription: 'Translation with and without grids',
    prerequisiteLessonIds: ['L43'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L44-A', 'L44-B', 'L44-C'],
    references: [
      {
        sourceId: 'P2',
        locator: 'Year6 position/direction',
        officialCodes: [],
        status: 'unverified',
        note: 'Year6 position/direction',
      },
      {
        sourceId: 'P3',
        locator: '3.4',
        officialCodes: ['G6.3B', 'G6.3C'],
        status: 'requested-extension',
        note: '3.4 G6.3B, G6.3C grouped transformation references; `requested-extension`',
      },
    ],
  },
  {
    id: 'L45',
    unitId: 'U15',
    title: 'Two-way tables',
    shortDescription: 'Two-way tables',
    prerequisiteLessonIds: ['L10', 'L41'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L45-A', 'L45-B', 'L45-C'],
    references: [
      {
        sourceId: 'P3',
        locator: '4.1C/D',
        officialCodes: ['S5.1A', 'S5.1B', 'S5.1C'],
        status: 'public-topic-reference',
        note: '4.1C/D: S5.1A, S5.1B, S5.1C; `public-topic-reference` with exact two-way-table scope unverified',
      },
    ],
  },
  {
    id: 'L46',
    unitId: 'U15',
    title: 'Timetables and journey planning',
    shortDescription: 'Timetables and journey planning',
    prerequisiteLessonIds: ['L34', 'L45'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L46-A', 'L46-B', 'L46-C'],
    references: [
      {
        sourceId: 'P3',
        locator: '4.1D',
        officialCodes: ['S5.1B'],
        status: 'unverified',
        note: '4.1D S5.1B',
      },
      {
        sourceId: 'P4',
        locator: 'p3',
        officialCodes: ['G5.1G'],
        status: 'public-topic-reference',
        note: 'p3 G5.1G; `public-topic-reference`',
      },
    ],
  },
  {
    id: 'L47',
    unitId: 'U16',
    title: 'Read and draw line graphs',
    shortDescription: 'Read and draw line graphs',
    prerequisiteLessonIds: ['L41', 'L46'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L47-A', 'L47-B', 'L47-C'],
    references: [
      {
        sourceId: 'P3',
        locator: '4.1B/C',
        officialCodes: ['S5.1A', 'S5.1B', 'S5.1C'],
        status: 'public-topic-reference',
        note: '4.1B/C: S5.1A, S5.1B, S5.1C; `public-topic-reference` with specific graph-type scope unverified',
      },
    ],
  },
  {
    id: 'L48',
    unitId: 'U16',
    title: 'Compare and interpret data',
    shortDescription: 'Compare and interpret data',
    prerequisiteLessonIds: ['L47'],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L48-A', 'L48-B', 'L48-C'],
    references: [
      {
        sourceId: 'P3',
        locator: '4.1B/C',
        officialCodes: ['S5.1A', 'S5.1B', 'S5.1C'],
        status: 'public-topic-reference',
        note: '4.1B/C S5.1A, S5.1B, S5.1C; `public-topic-reference`. Bar charts and pictograms provide prior-learning consolidation; mean and probability are outside this requested product',
      },
    ],
  },
] as const;

const sourceRecords = [
  {
    id: 'P1',
    title: 'Pearson iPrimary Mathematics programme',
    url: 'https://qualifications.pearson.com/en/qualifications/edexcel-international-primary-curriculum/mathematics-2018.html',
    sha256: null,
    edition: 'Mathematics 2018 programme',
    accessedOn: '2026-12-06',
    rights: 'public-reference',
  },
  {
    id: 'P2',
    title: 'Pearson curriculum overview',
    url: 'https://qualifications.pearson.com/content/dam/pdf/International-Primary-Curriculum/Mathematics/2018/SpecificationandSampleAssessments/iPrimary-Mathematics-Curriculum_Overview.pdf',
    sha256: null,
    edition: 'iPrimary Mathematics Curriculum Overview (2018)',
    accessedOn: '2026-12-06',
    rights: 'public-reference',
  },
  {
    id: 'P3',
    title: 'JMA11 achievement-test specification, Issue 2, November 2024',
    url: 'https://qualifications.pearson.com/content/dam/pdf/International-Primary-Curriculum/Mathematics/2018/SpecificationandSampleAssessments/iprimary-awd-maths.pdf',
    sha256: null,
    edition: 'Issue 2, November 2024',
    accessedOn: '2026-12-06',
    rights: 'public-reference',
  },
  {
    id: 'P4',
    title: 'Pearson example scheme of work',
    url: 'https://qualifications.pearson.com/content/dam/pdf/International-Primary-Curriculum/Mathematics/2018/TeachingandLearningMaterials/iPrimary-Maths-Example-SoW.pdf',
    sha256: null,
    edition: 'Example scheme of work (edition not stated)',
    accessedOn: '2026-12-06',
    rights: 'public-reference',
  },
  {
    id: 'REQUEST',
    title: 'User-requested Grade 5 Edexcel product scope',
    url: null,
    sha256: null,
    edition: 'Requested learning platform scope',
    accessedOn: '2026-12-06',
    rights: 'user-scope',
  },
] as const;

const legacyAliases = {
  'place-value': 'L01',
  'negative-numbers': 'L04',
  'addition-subtraction': 'L07',
  'fractions-decimals': 'L17',
  'multiplication-division': 'L11',
  'sequences-and-rules': 'L06',
  'measure-and-time': 'L27',
  angles: 'L35',
  'shapes-and-symmetry': 'L37',
  coordinates: 'L41',
  'data-and-graphs': 'L47',
  'percentages-and-proportion': 'L25',
  'perimeter-and-area': 'L31',
} as const satisfies Readonly<Record<string, LessonId>>;

export const curriculumManifest: CurriculumManifest = {
  schemaVersion: 1,
  curriculumVersion: '2026.12.06.1',
  id: 'pearson-iprimary-grade5',
  displayName: 'Studytomy Grade 5 Edexcel Mathematics',
  locale: 'en-GB',
  grade: 5,
  officialCoverage: 'unverified',
  coverageProof: null,
  sources: sourceRecords,
  strands: strandRecords,
  units: unitRecords,
  lessons: lessonRecords,
  assessments: buildAssessmentSpecsFor(unitRecords, lessonRecords),
  legacyAliases,
};

export const requiredObjectiveIds: readonly ObjectiveId[] =
  curriculumManifest.lessons.flatMap((lesson) => lesson.objectiveIds);

const lessonIdSet = new Set<string>(
  curriculumManifest.lessons.map((lesson) => lesson.id),
);
const objectiveIdSet = new Set<string>(requiredObjectiveIds);

export function isLessonId(value: unknown): value is LessonId {
  return typeof value === 'string' && lessonIdSet.has(value);
}

export function isRegisteredObjectiveId(value: unknown): value is ObjectiveId {
  return typeof value === 'string' && objectiveIdSet.has(value);
}

export function validateCurriculumManifest(
  manifest: CurriculumManifest,
): { path: string; code: string; message: string }[] {
  const issues: { path: string; code: string; message: string }[] = [];
  const lessonsById = new Map(
    manifest.lessons.map((lesson) => [lesson.id, lesson]),
  );
  const objectives = manifest.lessons.flatMap((lesson) => lesson.objectiveIds);
  const objectiveSet = new Set(objectives);

  if (manifest.lessons.length !== 48 || lessonsById.size !== 48) {
    issues.push({
      path: 'lessons',
      code: 'lesson-inventory',
      message:
        'The manifest must contain each of the 48 registered lessons exactly once.',
    });
  }
  if (objectives.length !== 147 || objectiveSet.size !== 147) {
    issues.push({
      path: 'lessons.objectiveIds',
      code: 'objective-inventory',
      message: 'The manifest must register 147 distinct required objectives.',
    });
  }
  for (const objectiveId of requiredObjectiveIds) {
    if (!objectiveSet.has(objectiveId)) {
      issues.push({
        path: 'lessons.objectiveIds',
        code: 'required-objective-missing',
        message: `Required objective ${objectiveId} is missing.`,
      });
    }
  }

  if (manifest.officialCoverage === 'verified') {
    const proof = manifest.coverageProof;
    if (
      !proof ||
      proof.sourceId !== 'AUTHORISED_YEAR5' ||
      !proof.edition.trim() ||
      proof.inventoryCodes.length === 0
    ) {
      issues.push({
        path: 'coverageProof',
        code: 'coverage-proof-required',
        message:
          'Verified coverage requires an authorised, edition-specific, nonempty Year 5 inventory.',
      });
    } else {
      const inventory = new Set(proof.inventoryCodes);
      if (inventory.size !== proof.inventoryCodes.length) {
        issues.push({
          path: 'coverageProof.inventoryCodes',
          code: 'duplicate-inventory-code',
          message: 'Each authorised inventory code must appear exactly once.',
        });
      }
      if (!proof.reviewedOn.trim()) {
        issues.push({
          path: 'coverageProof.reviewedOn',
          code: 'review-date-required',
          message: 'Verified coverage requires a review date.',
        });
      }
      const mappings = new Map<string, (typeof proof.mappings)[number]>();
      for (const mapping of proof.mappings) {
        if (mappings.has(mapping.officialCode)) {
          issues.push({
            path: 'coverageProof.mappings',
            code: 'duplicate-coverage-mapping',
            message: `Official code ${mapping.officialCode} is mapped more than once.`,
          });
        }
        mappings.set(mapping.officialCode, mapping);
        if (!inventory.has(mapping.officialCode)) {
          issues.push({
            path: 'coverageProof.mappings',
            code: 'unexpected-coverage-mapping',
            message: `Official code ${mapping.officialCode} is not in the authorised inventory.`,
          });
        }
        if (!mapping.locator.trim()) {
          issues.push({
            path: 'coverageProof.mappings',
            code: 'mapping-locator-required',
            message: `Official code ${mapping.officialCode} requires a source locator.`,
          });
        }
        if (
          mapping.objectiveIds.length === 0 ||
          mapping.objectiveIds.some((id) => !objectiveSet.has(id))
        ) {
          issues.push({
            path: 'coverageProof.mappings',
            code: 'invalid-coverage-objective',
            message: `Official code ${mapping.officialCode} must map to registered objectives.`,
          });
        }
      }
      for (const code of inventory) {
        if (!mappings.has(code)) {
          issues.push({
            path: 'coverageProof.inventoryCodes',
            code: 'unmapped-inventory-code',
            message: `Authorised Year 5 code ${code} has no objective mapping.`,
          });
        }
      }
      if (mappings.size !== inventory.size) {
        issues.push({
          path: 'coverageProof.mappings',
          code: 'coverage-inventory-mismatch',
          message:
            'Coverage mappings must correspond one-to-one with inventory codes.',
        });
      }
    }
  } else if (manifest.coverageProof !== null) {
    issues.push({
      path: 'coverageProof',
      code: 'unexpected-coverage-proof',
      message: 'Unverified coverage must not carry a verification proof.',
    });
  }

  return issues;
}
