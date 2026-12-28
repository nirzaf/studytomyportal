import type { KeyboardEvent, ReactNode } from 'react';
import { CELL_PARTS, cellPart } from '@/content/demos/cell';
import type { CellPart } from '@/lib/demos/demoState';

const INK = '#01304c';

/* Where each label sits and the point it leads to. */
const LABELS: Record<CellPart, { side: 'left' | 'right'; y: number; to: [number, number] }> = {
  wall: { side: 'left', y: 78, to: [203, 92] },
  nucleus: { side: 'left', y: 162, to: [262, 165] },
  ribosome: { side: 'left', y: 246, to: [322, 256] },
  chloroplast: { side: 'left', y: 330, to: [262, 336] },
  cytoplasm: { side: 'left', y: 414, to: [312, 414] },
  membrane: { side: 'left', y: 498, to: [213, 498] },
  er: { side: 'right', y: 84, to: [439, 116] },
  golgi: { side: 'right', y: 165, to: [578, 165] },
  mitochondrion: { side: 'right', y: 326, to: [662, 330] },
  vacuole: { side: 'right', y: 408, to: [574, 392] },
};

const RIBOSOMES = [[322, 256], [346, 246], [470, 206], [486, 192], [604, 224], [586, 214], [330, 384], [316, 372], [560, 502], [576, 512], [596, 500], [238, 246], [518, 96], [502, 84], [686, 392]] as const;

function Chloroplast({ x, y, turn }: { x: number; y: number; turn: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <ellipse rx="49" ry="25" fill="#4e9a51" stroke="#256b34" strokeWidth="3" />
      {[-26, -7, 12, 30].map((stack, index) => (
        <g key={stack}>
          {[-9, -3, 3, 9].map((disc) => <rect key={disc} x={stack - 7} y={disc - 2 + (index % 2 ? 1 : -1)} width="14" height="4" rx="2" fill="#256b34" />)}
        </g>
      ))}
    </g>
  );
}

function Mitochondrion({ x, y, turn }: { x: number; y: number; turn: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <rect x="-32" y="-17" width="64" height="34" rx="17" fill="#e58a5e" stroke="#a64b22" strokeWidth="3" />
      <path d="M-21 -11V5M-11 13V-4M-1 -13V5M9 13V-4M19 -11V5" stroke="#a64b22" strokeWidth="3" strokeLinecap="round" />
    </g>
  );
}

const DRAWINGS: Record<CellPart, ReactNode> = {
  wall: <path fillRule="evenodd" d="M244 40H656Q710 40 710 94V506Q710 560 656 560H244Q190 560 190 506V94Q190 40 244 40ZM250 58Q208 58 208 100V500Q208 542 250 542H650Q692 542 692 500V100Q692 58 650 58Z" fill="#8dbb6f" stroke="#527d38" strokeWidth="2.5" />,
  cytoplasm: <rect x="218" y="68" width="464" height="464" rx="36" fill="#e9f3df" />,
  membrane: <rect x="213" y="63" width="474" height="474" rx="39" fill="none" stroke="#d39a45" strokeWidth="7" />,
  vacuole: <path d="M392 262C440 236 540 240 582 272C622 304 616 408 586 444C552 482 424 484 384 450C344 414 342 292 392 262Z" fill="#a9d3e6" stroke="#4f8daa" strokeWidth="4" />,
  nucleus: (
    <>
      <circle cx="300" cy="165" r="62" fill="#a48bbd" stroke="#614678" strokeWidth="4" />
      <circle cx="314" cy="156" r="20" fill="#614678" />
      <path d="M262 180q10 -12 20 0t20 0M274 202q10 -10 20 0t18 -2" fill="none" stroke="#614678" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  er: (
    <>
      {[0, 1, 2, 3].map((fold) => (
        <path key={fold} d={`M${374 + fold * 21} ${104 + fold * 3}q${17 + fold} ${28} 0 56t0 ${52 - fold * 9}`} fill="none" stroke="#c9718b" strokeWidth="11" strokeLinecap="round" />
      ))}
      {[[388, 118], [391, 146], [376, 178], [409, 128], [412, 152], [430, 134], [433, 158], [398, 186], [452, 146]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="4" fill={INK} />)}
    </>
  ),
  golgi: (
    <>
      {[0, 1, 2, 3].map((sac) => <path key={sac} d={`M${524 + sac * 7} ${122 + sac * 17}q${44 - sac * 7} ${22 - sac} ${88 - sac * 14} 0`} fill="none" stroke="#d9a21b" strokeWidth="11" strokeLinecap="round" />)}
      {[[628, 118], [634, 150], [512, 156], [604, 192]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="7" fill="#d9a21b" stroke="#94690a" strokeWidth="2" />)}
    </>
  ),
  chloroplast: (
    <>
      <Chloroplast x={262} y={330} turn={84} />
      <Chloroplast x={292} y={490} turn={8} />
      <Chloroplast x={474} y={508} turn={-4} />
      <Chloroplast x={650} y={474} turn={88} />
      <Chloroplast x={648} y={240} turn={76} />
    </>
  ),
  mitochondrion: (
    <>
      <Mitochondrion x={384} y={507} turn={-6} />
      <Mitochondrion x={654} y={346} turn={86} />
      <Mitochondrion x={470} y={92} turn={8} />
    </>
  ),
  ribosome: <>{RIBOSOMES.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="5" fill={INK} />)}</>,
};

const ORDER: CellPart[] = ['wall', 'cytoplasm', 'membrane', 'vacuole', 'nucleus', 'er', 'golgi', 'chloroplast', 'mitochondrion', 'ribosome'];

interface Props {
  selected: CellPart | null;
  labels: boolean;
  onSelect: (part: CellPart) => void;
  /** Adds the chosen part's name and job underneath. */
  describe?: boolean;
}

/** The plant cell as a flat, labelled drawing. Every part can be chosen by mouse, touch or keyboard. */
export default function CellDiagram({ selected, labels, onSelect, describe }: Props) {
  const onKey = (part: CellPart) => (event: KeyboardEvent) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    onSelect(part);
  };
  const drawing = (
    <div className="h-full overflow-hidden">
      <svg viewBox="0 20 900 560" className="mx-auto h-full max-w-none max-sm:ml-[-34%] max-sm:w-[168%] sm:w-full" role="group" aria-label={labels ? 'Labelled diagram of a plant cell' : 'Plant cell diagram without labels'}>
        {ORDER.map((part) => (
          <g
            key={part}
            role="button"
            tabIndex={0}
            aria-label={labels ? cellPart(part).name : `Part ${CELL_PARTS.findIndex(({ id }) => id === part) + 1}`}
            aria-pressed={selected === part}
            onClick={() => onSelect(part)}
            onKeyDown={onKey(part)}
            className="cursor-pointer outline-none [&:focus-visible]:[filter:drop-shadow(0_0_4px_#f27b1f)_drop-shadow(0_0_2px_#f27b1f)]"
            style={selected === part ? { filter: 'drop-shadow(0 0 1px #d52927) drop-shadow(0 0 5px #d52927)' } : undefined}
          >
            {DRAWINGS[part]}
          </g>
        ))}
        {labels && (
          // The parts and the list are the keyboard route, so a label only takes a pointer.
          <g aria-hidden="true">
            {CELL_PARTS.map(({ id, name }, index) => {
              const { side, y, to } = LABELS[id];
              const edge = side === 'left' ? 178 : 722;
              const words = name === 'Endoplasmic reticulum' ? ['Endoplasmic', 'reticulum'] : name === 'Large central vacuole' ? ['Large central', 'vacuole'] : [name];
              const on = selected === id;
              return (
                <g key={id} onClick={() => onSelect(id)} className="cursor-pointer">
                  <g className="max-sm:hidden">
                    <path d={`M${edge} ${y}L${to[0]} ${to[1]}`} stroke={INK} strokeWidth={on ? 3 : 1.75} />
                    <circle cx={to[0]} cy={to[1]} r="4.5" fill={INK} stroke="#fff" strokeWidth="1.5" />
                    {words.map((word, line) => (
                      <text key={word} x={side === 'left' ? edge - 8 : edge + 8} y={y + 7 + (line - (words.length - 1) / 2) * 24} textAnchor={side === 'left' ? 'end' : 'start'} fontSize="21" fontWeight={on ? 800 : 600} fill={INK}>{word}</text>
                    ))}
                  </g>
                  <g className="sm:hidden" transform={`translate(${to[0]} ${to[1]})`}>
                    <circle r="17" fill={on ? '#f27b1f' : '#fff'} stroke={INK} strokeWidth="2.5" />
                    <text y="7.5" textAnchor="middle" fontSize="21" fontWeight="700" fill={INK}>{index + 1}</text>
                  </g>
                </g>
              );
            })}
          </g>
        )}
      </svg>
    </div>
  );
  if (!describe) return drawing;
  const info = selected && cellPart(selected);
  return (
    <div>
      <div className="aspect-[4/3] sm:aspect-[900/560]">{drawing}</div>
      <p className="mt-2 text-[15px] text-navy" aria-live="polite">{info ? <><strong>{info.name}.</strong> {info.job}</> : 'Choose a part to see what it does.'}</p>
    </div>
  );
}
