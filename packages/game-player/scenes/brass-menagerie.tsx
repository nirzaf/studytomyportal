import { intervalsToMetres, momentNm } from '@studytomy/game-engine/brass-menagerie';
import type { Model3D, Solid } from '../three-d/model';
import type { ModelProps, SceneProps } from '../scene-kit';
import { Shadow, Tab, ball3, box3, useSvgId } from './grade7-kit';
import { place, stick, type V3 } from './grade7-props';

const torus3 = (
  at: readonly [number, number, number],
  d: number,
  tube: number,
  color: string,
  extra: Partial<Solid> = {},
): Solid => ({ shape: 'torus', at, size: [d, tube, d], color, ...extra });

function AnimalBadge({
  creature,
  x,
  y,
  weight,
}: {
  creature: string;
  x: number;
  y: number;
  weight: number;
}) {
  const isDefault = ![
    'elephant',
    'hornbill',
    'civet',
    'duck',
    'buffalo',
  ].includes(creature);
  return (
    <g transform={`translate(${x} ${y})`}>
      {isDefault && (
        <Shadow dy={2.5} opacity={0.18}>
          <circle r="17" />
        </Shadow>
      )}
      {creature === 'elephant' && (
        <path
          d="M-16 -12 C-24 -2 -20 18 -4 18 C10 18 18 6 14 -12 Z"
          fill="#c9a875"
          stroke="#5b3e12"
          strokeWidth="1.8"
        />
      )}
      {creature === 'hornbill' && (
        <path
          d="M-16 -6 L18 -12 Q6 2 -14 10 Z"
          fill="#d99f4c"
          stroke="#5b3e12"
          strokeWidth="1.8"
        />
      )}
      {creature === 'civet' && (
        <g>
          <path
            d="M0 -18 C16 -18 20 -2 12 10 C4 20 -16 18 -16 0 C-16 -12 -6 -16 4 -12"
            fill="#e5bf78"
            stroke="#5b3e12"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M-2 -14 C10 -14 13 -2 7 7"
            fill="none"
            stroke="#8a5e1e"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.65"
          />
        </g>
      )}
      {creature === 'duck' && (
        <ellipse
          cx="0"
          cy="2"
          rx="18"
          ry="12"
          fill="#e5b35d"
          stroke="#5b3e12"
          strokeWidth="1.8"
        />
      )}
      {creature === 'buffalo' && (
        <path
          d="M-20 -10 Q0 20 20 -10 Q10 -4 0 4 Q-10 -4 -20 -10 Z"
          fill="#b88d48"
          stroke="#472d0b"
          strokeWidth="1.8"
        />
      )}
      {isDefault && (
        <circle r="17" fill="#d4a353" stroke="#5b3e12" strokeWidth="1.8" />
      )}
      <text
        // Horns and beaks are too thin to write on, so the weight goes below.
        y={creature === 'buffalo' || creature === 'hornbill' ? 22 : 4}
        textAnchor="middle"
        fontSize="10.5"
        fontWeight="800"
        fill="#291a06"
      >
        {weight} N
      </text>
    </g>
  );
}

export function Scene({ level, setup, outcome, onSet, supported }: SceneProps) {
  const id = useSvgId('bm');
  const solved = outcome === 'solved';
  const failed = outcome === 'try-again';
  const unit = level.mode === 'branch' ? 17 : level.mode === 'spring' ? 24 : 28;
  const pivotY =
    level.mode === 'spring'
      ? level.goal.bent
        ? 126
        : 84
      : level.mode === 'frame'
        ? 104
        : 62; // 0.25 m per space
  const creature = String(level.goal.creature ?? 'brass');

  return (
    <g>
      <defs>
        <pattern
          id={`${id}-grid`}
          width={unit}
          height={unit}
          x={240}
          y={pivotY}
          patternUnits="userSpaceOnUse"
        >
          <path
            d={`M ${unit} 0 L 0 0 0 ${unit}`}
            fill="none"
            stroke="#c8d2cc"
            strokeWidth="0.8"
          />
        </pattern>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e6ece8" />
          <stop offset="100%" stopColor="#f6f7f2" />
        </linearGradient>
      </defs>

      {/* Sunlit museum rooftop loft */}
      <rect x="0" y="0" width="480" height="260" fill={`url(#${id}-sky)`} />
      <rect x="0" y="0" width="480" height="260" fill={`url(#${id}-grid)`} />
      {/* Skylight beam */}
      <path d="M310 0 h120 l-90 260 h-120z" fill="#ffffff" opacity="0.28" />
      {/* Riveted overhead steel gantry */}
      <rect x="0" y="0" width="480" height="14" fill="#334155" />
      <Tab
        x={68}
        y={28}
        text="1 space = 0.25 m"
        fill="#334155"
        color="#fff"
        size={9.5}
        padding={4}
      />

      {level.mode === 'spring' &&
        (() => {
          const px = 240;
          const py = pivotY;
          const side = level.goal.side === 'left' ? -1 : 1;
          const w = Number(level.goal.weight);
          const trueG = Number(level.goal.gauge);
          const drop = Number(level.goal.drop ?? 0);
          const bent = Number(level.goal.bent ?? 0) === 1;
          const gauge = Number(setup.gauge);
          const loadX = px + side * trueG * unit;
          const loadY = py + (bent ? 0 : Math.max(2, drop)) * unit;
          const net =
            Number(setup.torque) * (setup.dir === 'cw' ? 1 : -1) +
            (side === 1 ? (w * trueG) / 4 : -(w * trueG) / 4);

          return (
            <g>
              <line
                x1={px}
                y1="14"
                x2={px}
                y2={py}
                stroke="#475569"
                strokeWidth="3.5"
              />
              {/* Pivoting arm */}
              <g transform={`translate(${px} ${py})`}>
                {bent ? (
                  /* Crooked heron neck: 2 right, 2 up, 3 right */
                  <path
                    d={`M 0 0 L ${2 * unit} 0 L ${2 * unit} ${-2 * unit} L ${5 * unit} ${-2 * unit}`}
                    fill="none"
                    stroke="#9b6f2a"
                    strokeWidth="7"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                ) : (
                  <line
                    x1="0"
                    y1="0"
                    x2={side * trueG * unit}
                    y2="0"
                    stroke="#9b6f2a"
                    strokeWidth="7.5"
                    strokeLinecap="round"
                  />
                )}
                {/* L3 5-space diagonal seam illustration */}
                {drop > 0 && (
                  <line
                    x1="0"
                    y1="0"
                    x2={side * trueG * unit}
                    y2={loadY - py}
                    stroke="#94a3b8"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                  />
                )}
                <line
                  x1={side * trueG * unit}
                  y1={bent ? -2 * unit : 0}
                  x2={side * trueG * unit}
                  y2={loadY - py}
                  stroke="#334155"
                  strokeWidth="2"
                />
                <AnimalBadge
                  creature={creature}
                  x={side * trueG * unit}
                  y={loadY - py}
                  weight={w}
                />
              </g>

              {net !== 0 && (
                <g
                  transform={`translate(${px} ${py}) scale(${net > 0 ? 1 : -1} 1)`}
                >
                  <path
                    d="M22 -6Q28 7 17 18"
                    stroke="#9f472b"
                    strokeWidth="3"
                    fill="none"
                  />
                  <path d="M13 22L16 11 25 18Z" fill="#9f472b" />
                </g>
              )}
              {/* Vertical line of pull */}
              <line
                x1={loadX}
                y1={py - (bent ? 2 * unit : 32)}
                x2={loadX}
                y2={loadY - 19}
                stroke="#475569"
                strokeWidth="1.2"
                strokeDasharray="3 4"
              />
              {/* Clickable perpendicular horizontal gauge */}
              <line
                x1={px}
                y1={py - 20}
                x2={px + side * gauge * unit}
                y2={py - 20}
                stroke={gauge === trueG ? '#1d6b3a' : '#b45309'}
                strokeWidth="4"
              />
              <text
                x={px + (bent ? -80 : side * ((gauge * unit) / 2 + 22))}
                // Above the dashed line of pull, which would cross the words.
                y={py - (bent ? 30 : 38)}
                textAnchor="middle"
                fontSize="10"
                fontWeight="800"
                fill={gauge === trueG ? '#1d6b3a' : '#92400e'}
              >
                Gauge: {gauge} ({intervalsToMetres(gauge)})
              </text>

              {/* Torsion spring coil pivot — click to flip CW/ACW */}
              <g
                className="ls-game-touch"
                onClick={() => onSet('dir', setup.dir === 'cw' ? 'acw' : 'cw')}
              >
                <circle
                  cx={px}
                  cy={py}
                  r="15"
                  fill="#fffaf0"
                  stroke="#5b3e12"
                  strokeWidth="3"
                />
                <path
                  d={
                    setup.dir === 'cw'
                      ? `M ${px - 9} ${py - 6} A 11 11 0 1 1 ${px + 9} ${py - 6}`
                      : `M ${px + 9} ${py - 6} A 11 11 0 1 0 ${px - 9} ${py - 6}`
                  }
                  fill="none"
                  stroke="#9b6f2a"
                  strokeWidth="2"
                />
                <text
                  x={px}
                  y={py + 4}
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="800"
                  fill="#5b3e12"
                >
                  {setup.dir === 'cw' ? 'CW' : 'ACW'}
                </text>
              </g>

              {supported && (
                <Tab
                  x={392}
                  y={28}
                  text={`Moment = ${w} × ${intervalsToMetres(trueG)} = ${momentNm(w, trueG)} N m`}
                  fill="#fef3d6"
                  color="#5b3e12"
                  size={9}
                  padding={3.5}
                />
              )}

              <rect
                x="44"
                y="212"
                width="392"
                height="36"
                rx="10"
                fill="#fffdf8"
                stroke={solved ? '#1d6b3a' : failed ? '#c2410c' : '#9b6f2a'}
                strokeWidth="2"
              />
              <text
                x="240"
                y="234"
                textAnchor="middle"
                fontSize="11.5"
                fontWeight="700"
                fill="#2b2113"
              >
                Spring: {String(setup.torque)} N m{' '}
                {setup.dir === 'cw' ? 'clockwise' : 'anticlockwise'} · Load
                moment: {momentNm(w, trueG)} N m
              </text>
            </g>
          );
        })()}

      {level.mode === 'frame' &&
        (() => {
          const px = 240;
          const py = pivotY;
          const l = Number(setup.left);
          const r = Number(setup.right);
          const lw = Number(level.goal.lw);
          const rw = Number(level.goal.rw);
          const span = Number(level.goal.span);
          const tilt = solved
            ? 0
            : lw * l > rw * r
              ? -7
              : lw * l < rw * r
                ? 7
                : 0;

          return (
            <g>
              <line
                x1={px - (span / 2) * unit}
                y1={py - 40}
                x2={px + (span / 2) * unit}
                y2={py - 40}
                stroke="#475569"
                strokeWidth="2"
                strokeDasharray="5 4"
              />
              <text
                x={px + 10}
                y={py - 48}
                fontSize="10.5"
                fontWeight="800"
                fill="#334155"
              >
                Required span: {span} spaces (currently {l + r})
              </text>
              <line
                x1={px}
                y1="14"
                x2={px}
                y2={py}
                stroke="#334155"
                strokeWidth="3.5"
              />
              <g transform={`translate(${px} ${py}) rotate(${tilt})`}>
                <line
                  x1={-l * unit}
                  y1="0"
                  x2={r * unit}
                  y2="0"
                  stroke="#9b6f2a"
                  strokeWidth="8.5"
                  strokeLinecap="round"
                />
                <g transform={`rotate(${-tilt} ${-l * unit} 0)`}>
                  <line
                    x1={-l * unit}
                    y1="0"
                    x2={-l * unit}
                    y2="48"
                    stroke="#334155"
                    strokeWidth="2"
                  />
                  <AnimalBadge
                    creature={creature}
                    x={-l * unit}
                    y={62}
                    weight={lw}
                  />
                </g>
                <g transform={`rotate(${-tilt} ${r * unit} 0)`}>
                  <line
                    x1={r * unit}
                    y1="0"
                    x2={r * unit}
                    y2="48"
                    stroke="#334155"
                    strokeWidth="2"
                  />
                  <AnimalBadge
                    creature={creature}
                    x={r * unit}
                    y={62}
                    weight={rw}
                  />
                </g>
              </g>
              <polygon
                points={`${px},${py - 10} ${px - 9},${py + 8} ${px + 9},${py + 8}`}
                fill="#475569"
              />

              <rect
                x="34"
                y="212"
                width="412"
                height="36"
                rx="10"
                fill="#fffdf8"
                stroke={solved ? '#1d6b3a' : failed ? '#c2410c' : '#9b6f2a'}
                strokeWidth="2"
              />
              <text
                x="240"
                y="234"
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill="#2b2113"
              >
                Left: {lw} × {intervalsToMetres(l)} = {momentNm(lw, l)} N m ·
                Right: {rw} × {intervalsToMetres(r)} = {momentNm(rw, r)} N m
              </text>
            </g>
          );
        })()}

      {level.mode === 'branch' &&
        (() => {
          const px = 240;
          const uy = pivotY;
          const ll = Number(setup.ll);
          const lr = Number(setup.lr);
          const ur = Number(setup.ur);
          const llw = Number(level.goal.llw);
          const lrw = Number(level.goal.lrw);
          const ulw = Number(level.goal.ulw);
          const uld = Number(level.goal.uld);
          const branchW = llw + lrw;
          const lowerTilt =
            llw * ll === lrw * lr ? 0 : llw * ll > lrw * lr ? -7 : 7;
          const upperTilt =
            ulw * uld === branchW * ur ? 0 : ulw * uld > branchW * ur ? -6 : 6;
          const uScale = unit;
          const lScale = unit;
          const hookX = px + ur * uScale;

          return (
            <g>
              <line
                x1={px}
                y1="14"
                x2={px}
                y2={uy}
                stroke="#334155"
                strokeWidth="3.5"
              />
              <g transform={`translate(${px} ${uy}) rotate(${upperTilt})`}>
                <line
                  x1={-uld * uScale}
                  y1="0"
                  x2={ur * uScale}
                  y2="0"
                  stroke="#7c5620"
                  strokeWidth="7.5"
                  strokeLinecap="round"
                />
                <g transform={`rotate(${-upperTilt} ${-uld * uScale} 0)`}>
                  <line
                    x1={-uld * uScale}
                    y1="0"
                    x2={-uld * uScale}
                    y2="38"
                    stroke="#334155"
                    strokeWidth="2"
                  />
                  <circle
                    cx={-uld * uScale}
                    cy="52"
                    r="18"
                    fill="#5f6d66"
                    stroke="#2f3b35"
                    strokeWidth="2"
                  />
                  <text
                    x={-uld * uScale}
                    y="56"
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="800"
                    fill="#fff"
                  >
                    {ulw} N
                  </text>
                </g>

                <g transform={`rotate(${-upperTilt} ${ur * uScale} 0)`}>
                  <line
                    x1={ur * uScale}
                    y1="0"
                    x2={ur * uScale}
                    y2="57"
                    stroke="#334155"
                    strokeWidth="2.5"
                  />
                  <g
                    transform={`translate(${ur * uScale} 57) rotate(${lowerTilt})`}
                  >
                    <line
                      x1={-ll * lScale}
                      y1="0"
                      x2={lr * lScale}
                      y2="0"
                      stroke="#c9933b"
                      strokeWidth="6.5"
                      strokeLinecap="round"
                    />
                    <g transform={`rotate(${-lowerTilt} ${-ll * lScale} 0)`}>
                      <line
                        x1={-ll * lScale}
                        y1="0"
                        x2={-ll * lScale}
                        y2="34"
                        stroke="#334155"
                        strokeWidth="1.8"
                      />
                      <AnimalBadge
                        creature="brass"
                        x={-ll * lScale}
                        y={46}
                        weight={llw}
                      />
                    </g>
                    <g transform={`rotate(${-lowerTilt} ${lr * lScale} 0)`}>
                      <line
                        x1={lr * lScale}
                        y1="0"
                        x2={lr * lScale}
                        y2="34"
                        stroke="#334155"
                        strokeWidth="1.8"
                      />
                      <AnimalBadge
                        creature="brass"
                        x={lr * lScale}
                        y={46}
                        weight={lrw}
                      />
                    </g>
                  </g>
                </g>
              </g>
              <circle cx={px} cy={uy} r="6.5" fill="#334155" />
              <Tab
                x={hookX}
                y={uy - 18}
                text={`Branch = ${branchW} N`}
                fill="#334155"
                color="#fff"
                size={9}
                padding={3.5}
              />

              <rect
                x="20"
                y="212"
                width="440"
                height="36"
                rx="10"
                fill="#fffdf8"
                stroke={solved ? '#1d6b3a' : failed ? '#c2410c' : '#9b6f2a'}
                strokeWidth="2"
              />
              <text
                x="240"
                y="234"
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="700"
                fill="#2b2113"
              >
                {solved && level.id === 'brass-menagerie-l8'
                  ? Number(setup.ll) === 2
                    ? 'Crab claws balanced! (Lower span 5 spaces · Upper hook 4 spaces)'
                    : 'Fruit bat wings balanced! (Lower span 10 spaces · Upper hook 4 spaces)'
                  : `Lower: ${momentNm(llw, ll)} vs ${momentNm(lrw, lr)} N m · Upper: ${momentNm(ulw, uld)} vs ${momentNm(branchW, ur)} N m`}
              </text>
            </g>
          );
        })()}
    </g>
  );
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const solved = outcome === 'solved';

  // The marked rods start horizontal. A tilt shows which end falls first,
  // while the plumb bobs always follow gravity. Use one unit per rig.
  const u = level.mode === 'branch' ? 0.148 : 0.266;
  const brass = '#be8036',
    ink = '#30465b',
    gold = '#ffd589';
  const solids: Solid[] = [
    box3([0, 0.065, 0], [4.66, 0.13, 1.55], '#234e51'),
    box3([0, 0.144, 0], [4.58, 0.025, 1.46], gold, { metal: true }),
    box3([0, 2.82, 0], [4.48, 0.12, 0.23], ink, { metal: true }),
    stick([0, 2.12, 0], [0, 2.82, 0], 0.035, ink),
  ];
  for (const sign of [-1, 1]) {
    const x = sign * 2.1;
    solids.push(
      stick([x, 0.15, 0], [x, 2.83, 0], 0.116, ink),
      stick([x, 2.38, 0], [x - sign * 0.44, 2.8, 0], 0.063, brass),
      ball3([x, 2.91, 0], 0.188, gold, { metal: true }),
    );
    for (const y of [0.22, 0.34, 2.6, 2.7])
      solids.push(torus3([x, y, 0], 0.18, 0.037, gold, { metal: true }));
  }
  function joint(at: V3) {
    solids.push(
      torus3(at, 0.183, 0.065, brass, { turn: [0, 90], metal: true }),
      ball3(at, 0.085, gold),
    );
  }
  function weight(at: V3, drop: number, n: number) {
    const [x, y, z] = at;
    const r = level.mode === 'branch' ? 0.121 : 0.18;
    const bottom = y - drop;
    solids.push(
      stick(at, [x, bottom, z], 0.018, ink),
      ball3([x, bottom, z], 2 * r, brass, { metal: true, rough: 0.36 }),
      torus3([x, bottom, z], r * 2.14, 0.03, gold, { metal: true }),
    );
    // Engraved divots each represent one four-newton plate.
    for (let k = 0; k < n / 4; k++) {
      const a = (k * Math.PI * 2) / (n / 4);
      solids.push(
        ball3(
          [
            x + r * 0.56 * Math.cos(a),
            bottom + r * 0.56 * Math.sin(a),
            z + 0.83 * r,
          ],
          0.037,
          ink,
        ),
      );
    }
  }
  const centre: V3 = [0, 2.12, 0];
  function beam(origin: V3, left: number, right: number, net: number) {
    const a = (-Math.sign(net) * Math.PI) / 30;
    const peg = (n: number): V3 => [
      origin[0] + u * n * Math.cos(a),
      origin[1] + u * n * Math.sin(a),
      0,
    ];
    solids.push(stick(peg(-left), peg(right), 0.084, brass, { metal: true }));
    for (let k = -left; k <= right; k++)
      solids.push(ball3(peg(k), 0.096, gold, { metal: true }));
    joint(origin);
    return [peg(-left), peg(right)];
  }
  const g = level.goal;
  if (level.mode === 'spring') {
    const side = g.side === 'left' ? -1 : 1;
    const dx = side * Number(g.gauge) * u;
    const drop = Number(g.drop);
    const tip: V3 = [dx, 2.12 + (g.bent ? 2 * u : 0), 0];
    if (g.bent) {
      const bend: V3 = [2 * u, 2.12, 0],
        neck: V3 = [2 * u, tip[1], 0];
      solids.push(
        stick(centre, bend, 0.073, brass),
        stick(bend, neck, 0.073, brass),
        stick(neck, tip, 0.073, brass),
      );
    } else solids.push(stick(centre, tip, 0.073, brass));
    weight(tip, Math.max(2, drop) * u, Number(g.weight));
    const gauge = Number(setup.gauge);
    solids.push(
      stick([0, 1.68, 0.3], [side * u * gauge, 1.68, 0.3], 0.04, '#11746d'),
    );
    for (let k = 0; k <= gauge; k++)
      solids.push(box3([side * k * u, 1.68, 0.3], [0.021, 0.1, 0.027], ink));
    joint(centre);
    const dir = setup.dir === 'cw' ? -1 : 1;
    const coil = (n: number): V3 => [
      Math.cos(n * 0.37) * (0.106 + n * 0.003),
      2.12 + dir * Math.sin(n * 0.37) * (0.106 + n * 0.003),
      0.1 + n * 0.002,
    ];
    for (let k = 0; k < Number(setup.torque); k++)
      solids.push(stick(coil(k), coil(k + 1), 0.024, brass, { metal: true }));
    solids.push(
      ball3(coil(Number(setup.torque)), 0.061, solved ? '#269e85' : gold),
    );
  } else if (level.mode === 'frame') {
    const l = Number(setup.left),
      r = Number(setup.right);
    const [a, b] = beam(centre, l, r, Number(g.rw) * r - Number(g.lw) * l);
    weight(a, 0.72, Number(g.lw));
    weight(b, 0.72, Number(g.rw));
  } else {
    const l = Number(setup.ll),
      r = Number(setup.lr),
      right = Number(setup.ur),
      left = Number(g.uld);
    const lw = Number(g.llw),
      rw = Number(g.lrw),
      uw = Number(g.ulw);
    const lower = rw * r - lw * l;
    const [a, hook] = beam(centre, left, right, (lw + rw) * right - uw * left);
    weight(a, 0.47, uw);
    const middle: V3 = [hook[0], hook[1] - 0.87, 0];
    solids.push(stick(hook, middle, 0.023, ink));
    const [b, c] = beam(middle, l, r, lower);
    weight(b, 0.51, lw);
    weight(c, 0.51, rw);
  }
  return {
    // Face the initial camera squarely so distances are comparable on both sides.
    solids: place(solids, [0, 0, 0], 25),
    focus: [0, 1.39, 0],
    distance: 5.34,
    lighting: 'studio',
    sky: '#edf1ed',
    horizon: '#d8e0d8',
    lamps: [
      { at: [1.4, 2.8, 1.5], color: '#fff7e6', power: 2.1, reach: 7 },
      { at: [-1.4, 2.2, 1.1], color: '#e6f2ff', power: 1.1, reach: 6 },
    ],
  };
}
