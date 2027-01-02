/** Explicit evidence register for Pearson's public Science Award, NOT the full programme. */
import { readFile, writeFile } from 'node:fs/promises';
import { fileLearningRepository } from '../lib/iprimary/files';
const catalogue = await fileLearningRepository(
  'content/iprimary',
  'public',
).load();
const source = 'records/pearson-science-award-scope.csv';
const output = 'records/pearson-science-award-mappings.csv';
const ranges = (await readFile(source, 'utf8')).trim().split('\n').slice(1);
const result: string[][] = [
  [
    'award',
    'issue',
    'official_id',
    'source_year_reference',
    'printed_pages',
    'mapping_state',
    'game_id',
    'evidence_boundary',
  ],
];
const seen = new Set<string>();
const info = (code: string): [string, string, string] => {
  if (code.startsWith('5.')) {
    const boundaries: Record<string, string> = {
      '5.1':
        'Year 6 symbolic exhibits distinguish bacteria, microscopic fungi and viruses; no actual microscopy or cellular-detail claim.',
      '5.2':
        'Year 6 context-specific bread, yoghurt, cheese, cold and mould examples; not every possible microbial role.',
      '5.3':
        'Year 6 fictional food-storage record explains potential bacterial multiplication and invisible risk; no real cultures or growth rates.',
      '5.4':
        'Year 6 virtual hand/surface/storage plan and explanation; no food-safety guarantee or real handling experiment.',
      '5.5':
        'Year 6 build alternative dead-leaf/dead-insect routes through bacteria or fungi to soil nutrients; not a full ecosystem simulation.',
    };
    return [
      'source-linked subset; independent review pending',
      'microbe-commons',
      boundaries[code]!,
    ];
  }
  if (code.startsWith('16.')) {
    const boundaries: Record<string, string> = {
      '16.1':
        'Year 6 payload selection and proposed earthward gravity arrow; explanation of unsupported falling, not a measured drop.',
      '16.2':
        'Read the model spring scale, identify newtons as force units, distinguish mass units.',
      '16.3':
        'Opposed horizontal integer-newton arrows, balanced and unbalanced moving trolley; qualitative acceleration, not calibrated dynamics.',
      '16.4':
        'Matched virtual braking and lubricated bearing contact comparisons; no real-world performance or handling claim.',
      '16.5':
        'Specified model wet-tile groove versus plain sole grip; not a universal tread safety claim.',
      '16.6':
        'Virtual moving body relative to air and water; resistance on the body opposes relative movement.',
      '16.7':
        'Matched model air/water and shape comparisons; resistance can slow a moving object, no real force or speed values.',
      '16.8':
        'Two alternative streamlined body configurations at matched medium, speed and frontal width; qualitative model only.',
    };
    return [
      'source-linked subset; independent review pending',
      'slipstream-station',
      boundaries[code]!,
    ];
  }
  if (code.startsWith('14.'))
    return [
      'source-linked subset; independent review pending',
      'aurora-switchworks',
      code === '14.1'
        ? 'Original physical components and six standard symbol pairings, plus interpretable series diagrams; no freehand drawing claim.'
        : 'Controlled virtual series-circuit comparisons of cell count/voltage, identical loads and switch; qualitative equal-load model, not calibrated real device output.',
    ];
  if (code.startsWith('12.'))
    return [
      'source-linked subset; independent review pending',
      'circuit-town',
      'Series-loop, power, appliance, safety and specimen tests; guidance breadth incomplete.',
    ];
  if (code.startsWith('15.'))
    return [
      'source-linked subset; independent review pending',
      'skykeepers',
      'Solar-system, rotation, shadows and model-history tasks; guidance breadth incomplete.',
    ];
  if (code.startsWith('7.'))
    return [
      'source-linked subset; independent review pending',
      'pulse-courier',
      code === '7.2'
        ? 'Water transport explained/assessed in lesson; only oxygen/nutrients in dispatch game.'
        : code === '7.6'
          ? 'Breath-lab body map places breathing in the chest lungs; simplified diagram, not anatomical.'
          : code === '7.7'
            ? 'Breath scope: 100 particles in rounded approximate proportions for air breathed in and out; water vapour left out.'
            : code === '7.9'
              ? 'Body map separates breathing (air in and out of the lungs) from respiration (cells using oxygen, shown in a working muscle).'
              : 'Original circulation route and pulse-evidence lesson and tests.',
    ];
  // Inspected existing game and lesson evidence for Year 6 topics which
  // already have some content in an earlier catalogue year. Preserve those
  // lessons, IDs, assessment versions and progress; this is not native coverage.
  const crossYear: Record<string, [string, string]> = {
    '6.1': [
      'bloom-valley',
      'Year 5: seed formation and sprouting; full development from germination to adult flowering not simulated.',
    ],
    '6.2': [
      'bloom-valley',
      'Year 5: pollination, fertilisation, dispersal and sprouting tasks; the lesson explains the sequence.',
    ],
    '6.3': [
      'bloom-valley',
      'Year 5: crowded seeds story and the lesson question about competition for resources.',
    ],
    '6.4': [
      'bloom-valley',
      'Year 5: choose dampness, temperature and oxygen for cress; not all seed varieties.',
    ],
    '6.5': [
      'bloom-valley',
      'Year 5: direct anther-to-stigma transfer task; lesson explains pollination.',
    ],
    '6.6': [
      'bloom-valley',
      'Year 5: insect- and wind-pollinated flower design tasks and corresponding explanations.',
    ],
    '6.7': [
      'bloom-valley',
      'Year 5: flower-parts lesson and jobs/route tasks; review sepals and every named part explicitly.',
    ],
    '6.8': [
      'bloom-valley',
      'Year 5: flower-part functions and pollen-tube path; not every part assessed individually.',
    ],
    '6.9': [
      'bloom-valley',
      'Year 5: pollen transfer and tube route; cell union explained in lesson rather than simulated in detail.',
    ],
    '6.10': [
      'bloom-valley',
      'Year 5: animal dispersal and other examples in lesson; game subset, not all mechanisms independently assessed.',
    ],
    '10.1': [
      'salvage-lab',
      'Year 5: use sieve, magnet or filter based on a mixture property.',
    ],
    '10.2': [
      'salvage-lab',
      'Year 5: vocabulary in linked lesson and dissolution/mass tasks; no complete terminology assessment.',
    ],
    '10.3': [
      'salvage-lab',
      'Year 5: remove solvent by evaporation to recover dissolved salt.',
    ],
    '10.4': [
      'droplet-journey',
      'Year 4: name four state changes in water; no broader material claim.',
    ],
    '10.5': [
      'droplet-journey',
      'Year 4: choose warming/cooling and explain evaporation can occur without boiling; example-dependent.',
    ],
    '10.6': [
      'weather-workshop',
      'Year 4: arrange evaporation, condensation, rain and surface flow in water-cycle tasks.',
    ],
    '10.7': [
      'undo-machine',
      'Year 5: classify reversible changes and recover original material; mixture separation is supported by Salvage Lab.',
    ],
    '10.8': [
      'undo-machine',
      'Year 5: spot gas, soot/ash and rust as evidence of new substances.',
    ],
    '10.9': [
      'undo-machine',
      'Year 5: rusting, burning and baking examples; not every source example separately assessed.',
    ],
    '10.10': [
      'undo-machine',
      'Year 5: virtual vinegar/bicarbonate trial showing gas production; tested accessible observation.',
    ],
    '16.1': [
      'sky-sea-rescue',
      'Year 5: falling parachute and gravity lesson; model drag also acts when air is present.',
    ],
    '16.2': [
      'sky-sea-rescue',
      'Year 5: choose newton-meter readings and distinguish weight from mass.',
    ],
    '16.3': [
      'sky-sea-rescue',
      'Year 5: balance upthrust/weight arrows and predict change in motion.',
    ],
    '16.4': [
      'sliding-lab',
      'Year 5: slide in different directions, fair surface comparison and stopping distances; useful friction/lubrication breadth remains partial.',
    ],
    '16.5': [
      'sky-sea-rescue',
      'Year 5: linked lesson practice includes shoe grip and brakes; no dedicated interactive grip experiment.',
    ],
    '16.6': [
      'sky-sea-rescue',
      'Year 5: parachute and boat drag tasks; air/water resistance uses simplified apparatus.',
    ],
    '16.7': [
      'sky-sea-rescue',
      'Year 5: timed drop and boat speed choices show resistance opposing motion.',
    ],
    '16.8': [
      'sky-sea-rescue',
      'Year 5: choose a streamlined hull and parachute shape; broader real-world examples not exhaustive.',
    ],
  };
  const reviewed = crossYear[code];
  if (reviewed)
    return [
      'reviewed cross-year subset; independent review pending',
      ...reviewed,
    ];
  const other: Record<string, string> = { '1': 'meadow-web' };
  const candidate = other[code.split('.')[0]];
  return candidate
    ? [
        'unreviewed cross-year candidate',
        candidate,
        'Topic overlap at a different catalogue year is not a verified grade or objective match.',
      ]
    : [
        'unreviewed',
        '',
        'No claim of game coverage; exact objective and any candidate require review.',
      ];
};
for (const row of ranges) {
  const fields = row.match(/"([^"]*)"/g)?.map((s) => s.slice(1, -1));
  if (!fields || fields.length !== 6)
    throw Error('Invalid assessment scope row');
  const [award, issue, range, grade, pages, count] = fields;
  const bounds = /^(\d+)\.(\d+)–(\d+)\.(\d+)$/.exec(range);
  if (
    !bounds ||
    bounds[1] !== bounds[3] ||
    Number(bounds[4]) - Number(bounds[2]) + 1 !== Number(count)
  )
    throw Error('Invalid identifier range: ' + range);
  for (let i = Number(bounds[2]); i <= Number(bounds[4]); i++) {
    const key = bounds[1] + '.' + i;
    if (seen.has(key)) throw Error('Duplicate objective ' + key);
    seen.add(key);
    const mapping = info(key);
    if (mapping[1]) {
      const lesson = catalogue
        .allLessons()
        .find(
          (e) =>
            e.board === 'edexcel-iprimary' &&
            e.lesson.blocks.some(
              (b) => b.kind === 'game' && b.gameId === mapping[1],
            ),
        );
      if (!lesson) throw Error('Missing candidate game: ' + mapping[1]);
      if (
        mapping[0].startsWith('source-linked') &&
        String(lesson.gradeLevel) !== grade
      )
        throw Error('Reviewed source year no longer matches: ' + mapping[1]);
      if (
        mapping[0].startsWith('reviewed cross-year') &&
        String(lesson.gradeLevel) === grade
      )
        throw Error(
          'Cross-year candidate now has native year: ' +
            mapping[1] +
            '; reassess its evidence.',
        );
    }
    result.push([award, issue, key, grade, pages, ...mapping]);
  }
}
if (seen.size !== 110)
  throw Error(
    'Science Award Issue 2 expects exactly 110 unique numbered entries.',
  );
const csv =
  result
    .map((row) => row.map((s) => '"' + s.replaceAll('"', '""') + '"').join(','))
    .join('\n') + '\n';
if (process.argv.includes('--check')) {
  if ((await readFile(output, 'utf8')).replaceAll('\r\n', '\n') !== csv)
    throw Error(
      'Stale Science Award mapping inventory. Run bun scripts/build-pearson-science-award-map.ts.',
    );
} else await writeFile(output, csv);
console.log(
  '110 unique award-assessable identifiers; ' +
    result.filter((r) => r[5].startsWith('source-linked')).length +
    ' source-linked subset mappings; ' +
    result.filter((r) => r[5].startsWith('reviewed cross-year')).length +
    ' reviewed cross-year subset mappings; none independently verified.',
);
