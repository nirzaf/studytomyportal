import { Label, ink, list, type SceneProps } from '../scene-kit';

const TILE = '#e88ca0';

/** A flat tile with the chosen number of sides and corner dots. */
function Polygon({
  sides,
  cx,
  cy,
  r,
}: {
  sides: number;
  cx: number;
  cy: number;
  r: number;
}) {
  const points = list(Math.max(3, sides)).map((i) => {
    const angle = (i / Math.max(3, sides)) * Math.PI * 2 - Math.PI / 2;
    return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r] as const;
  });
  return (
    <g>
      <polygon
        points={points.map(([x, y]) => `${x},${y}`).join(' ')}
        fill={TILE}
        stroke={ink}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      {points.map(([x, y], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r="7"
          fill="#fff"
          stroke={ink}
          strokeWidth="2"
        />
      ))}
    </g>
  );
}

/** Simple drawings of the five solids. */
function Solid({ kind }: { kind: string }) {
  if (kind === 'sphere')
    return (
      <g>
        <circle
          cx="205"
          cy="130"
          r="72"
          fill="#7fb5b5"
          stroke={ink}
          strokeWidth="4"
        />
        <ellipse
          cx="178"
          cy="102"
          rx="24"
          ry="14"
          fill="#cde8e8"
          transform="rotate(-30 178 102)"
        />
        <path
          d="M133 130a72 72 0 0 0 144 0"
          fill="none"
          stroke={ink}
          strokeWidth="2"
          strokeDasharray="6 6"
        />
      </g>
    );
  if (kind === 'cylinder')
    return (
      <g>
        <path
          d="M145 78v104a60 20 0 0 0 120 0V78"
          fill="#a3c585"
          stroke={ink}
          strokeWidth="4"
        />
        <ellipse
          cx="205"
          cy="78"
          rx="60"
          ry="20"
          fill="#cde3b8"
          stroke={ink}
          strokeWidth="4"
        />
      </g>
    );
  if (kind === 'cone')
    return (
      <g>
        <path
          d="M205 48l62 134a62 20 0 0 1 -124 0z"
          fill="#f6c453"
          stroke={ink}
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <ellipse
          cx="205"
          cy="182"
          rx="62"
          ry="20"
          fill="#fbe3a1"
          stroke={ink}
          strokeWidth="4"
        />
      </g>
    );
  // The front of a cube is a square.
  const wide = kind === 'cuboid' ? 150 : 96;
  const x = 205 - wide / 2;
  return (
    <g>
      <path
        d={`M${x} 92l34 -34h${wide}l-34 34z`}
        fill="#c3a6d9"
        stroke={ink}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <rect
        x={x}
        y={92}
        width={wide}
        height="96"
        fill="#a985c9"
        stroke={ink}
        strokeWidth="4"
      />
      <path
        d={`M${x + wide} 92l34 -34v96l-34 34z`}
        fill="#8e6bb5"
        stroke={ink}
        strokeWidth="4"
        strokeLinejoin="round"
      />
    </g>
  );
}

/** Tilly the tortoise, drawn facing up and rotated by the turn. */
function Tilly({
  x,
  y,
  rotate,
  scale = 1,
}: {
  x: number;
  y: number;
  rotate: number;
  scale?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      <circle
        cx="-34"
        cy="-26"
        r="11"
        fill="#7fae62"
        stroke={ink}
        strokeWidth="2"
      />
      <circle
        cx="34"
        cy="-26"
        r="11"
        fill="#7fae62"
        stroke={ink}
        strokeWidth="2"
      />
      <circle
        cx="-34"
        cy="30"
        r="11"
        fill="#7fae62"
        stroke={ink}
        strokeWidth="2"
      />
      <circle
        cx="34"
        cy="30"
        r="11"
        fill="#7fae62"
        stroke={ink}
        strokeWidth="2"
      />
      <ellipse
        cx="0"
        cy="0"
        rx="42"
        ry="48"
        fill="#4b7a43"
        stroke={ink}
        strokeWidth="3"
      />
      <ellipse
        cx="0"
        cy="0"
        rx="28"
        ry="34"
        fill="#7fae62"
        stroke={ink}
        strokeWidth="2"
      />
      <path
        d="M0 -34v68M-28 0h56M-20 -24l40 48M20 -24l-40 48"
        stroke="#4b7a43"
        strokeWidth="3"
      />
      <circle
        cx="0"
        cy="-58"
        r="16"
        fill="#9cc184"
        stroke={ink}
        strokeWidth="2"
      />
      <circle cx="-6" cy="-62" r="3" fill={ink} />
      <circle cx="6" cy="-62" r="3" fill={ink} />
      <path d="M-6 -50q6 5 12 0" stroke={ink} strokeWidth="2" fill="none" />
    </g>
  );
}

const COMPASS: Record<string, readonly [number, number, string]> = {
  north: [205, 44, 'N'],
  east: [301, 140, 'E'],
  south: [205, 236, 'S'],
  west: [109, 140, 'W'],
};

export function Scene({ level, setup, onSet }: SceneProps) {
  const background = (
    <>
      <rect width="480" height="260" fill="#e8f3e2" />
      {list(6).map((col) =>
        list(4).map((row) => (
          <rect
            key={`${col}-${row}`}
            x={col * 80}
            y={row * 65}
            width="80"
            height="65"
            fill={(col + row) % 2 ? '#dceccf' : '#eef7e6'}
            stroke="#b9d3a4"
            strokeWidth="2"
          />
        )),
      )}
    </>
  );
  if (level.mode === 'build') {
    const sides = Math.max(3, Math.min(8, Number(setup.sides) || 3));
    return (
      <>
        {background}
        <Polygon sides={sides} cx={205} cy={128} r={82} />
        <Label x={205} y={32} size={18}>
          {`Tile: ${sides} sides, ${setup.vertices} corners`}
        </Label>
        <Label x={205} y={244} size={18}>
          {`Name: ${String(setup.name)}`}
        </Label>
        <Tilly x={425} y={150} rotate={0} scale={0.62} />
        <Label x={425} y={222} size={15}>
          Tilly
        </Label>
        <rect
          className="ls-game-touch"
          x="110"
          y="40"
          width="190"
          height="180"
          fill="transparent"
          onClick={() => onSet('sides', sides >= 8 ? 3 : sides + 1)}
        />
      </>
    );
  }
  if (level.mode === 'solid') {
    return (
      <>
        {background}
        <Solid kind={String(setup.solid)} />
        <Label x={205} y={34} size={19}>
          {String(setup.solid)}
        </Label>
        <Label x={205} y={244} size={17}>
          {'edges' in setup
            ? `${setup.faces} faces · ${setup.edges} edges`
            : `${setup.faces} flat faces`}
        </Label>
        <Tilly x={425} y={150} rotate={0} scale={0.62} />
        <Label x={425} y={222} size={15}>
          Tilly
        </Label>
      </>
    );
  }
  if (level.mode === 'sort') {
    const counts = [Number(setup.groupA) || 0, Number(setup.groupB) || 0];
    const labels = [String(level.goal.labelA), String(level.goal.labelB)];
    return (
      <>
        {background}
        <Label x={205} y={34} size={17}>
          Sort the tiles into the hoops
        </Label>
        {[120, 300].map((cx, hoop) => (
          <g key={hoop}>
            <ellipse
              cx={cx}
              cy={140}
              rx="82"
              ry="78"
              fill="#fff"
              opacity="0.75"
              stroke={hoop ? '#2f6fb2' : '#c0392b'}
              strokeWidth="6"
            />
            {list(Math.min(8, Math.max(0, counts[hoop]))).map((i) => {
              const x = cx - 42 + (i % 3) * 42;
              const y = 102 + Math.floor(i / 3) * 42;
              if (labels[0] === '3 sides')
                return hoop === 0 ? (
                  <path
                    key={i}
                    d={`M${x} ${y - 17}l16 30h-32z`}
                    fill="#f6c453"
                    stroke={ink}
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                ) : (
                  <rect
                    key={i}
                    x={x - 15}
                    y={y - 15}
                    width="30"
                    height="30"
                    fill="#7fb5b5"
                    stroke={ink}
                    strokeWidth="2"
                  />
                );
              return hoop === 0 ? (
                <rect
                  key={i}
                  x={x - 15}
                  y={y - 15}
                  width="30"
                  height="30"
                  fill="#f6c453"
                  stroke={ink}
                  strokeWidth="2"
                  transform={`rotate(${i * 12} ${x} ${y})`}
                />
              ) : (
                <circle
                  key={i}
                  cx={x}
                  cy={y}
                  r="16"
                  fill="#7fb5b5"
                  stroke={ink}
                  strokeWidth="2"
                />
              );
            })}
            <Label x={cx} y={240} size={16}>
              {`${labels[hoop]}: ${counts[hoop]}`}
            </Label>
          </g>
        ))}
        <rect
          className="ls-game-touch"
          x="35"
          y="60"
          width="170"
          height="160"
          fill="transparent"
          onClick={() => onSet('groupA', counts[0] >= 8 ? 0 : counts[0] + 1)}
        />
        <rect
          className="ls-game-touch"
          x="215"
          y="60"
          width="170"
          height="160"
          fill="transparent"
          onClick={() => onSet('groupB', counts[1] >= 8 ? 0 : counts[1] + 1)}
        />
      </>
    );
  }
  if (level.mode === 'fold') {
    const foldLine =
      setup.fold === 'vertical' ? (
        <line
          x1="205"
          y1="42"
          x2="205"
          y2="218"
          stroke="#c0392b"
          strokeWidth="5"
          strokeDasharray="10 7"
        />
      ) : setup.fold === 'horizontal' ? (
        <line
          x1="82"
          y1="130"
          x2="328"
          y2="130"
          stroke="#c0392b"
          strokeWidth="5"
          strokeDasharray="10 7"
        />
      ) : setup.fold === 'diagonal' ? (
        <line
          x1="92"
          y1="52"
          x2="318"
          y2="208"
          stroke="#c0392b"
          strokeWidth="5"
          strokeDasharray="10 7"
        />
      ) : null;
    return (
      <>
        {background}
        <g>
          <ellipse
            cx="140"
            cy="98"
            rx="62"
            ry="44"
            fill="#c3a6d9"
            stroke={ink}
            strokeWidth="3"
            transform="rotate(-28 140 98)"
          />
          <ellipse
            cx="270"
            cy="98"
            rx="62"
            ry="44"
            fill="#c3a6d9"
            stroke={ink}
            strokeWidth="3"
            transform="rotate(28 270 98)"
          />
          <ellipse
            cx="150"
            cy="172"
            rx="48"
            ry="34"
            fill="#e88ca0"
            stroke={ink}
            strokeWidth="3"
            transform="rotate(24 150 172)"
          />
          <ellipse
            cx="260"
            cy="172"
            rx="48"
            ry="34"
            fill="#e88ca0"
            stroke={ink}
            strokeWidth="3"
            transform="rotate(-24 260 172)"
          />
          {list(3).map((i) => (
            <g key={i}>
              <circle
                cx={128 + i * 18}
                cy={86 + i * 34}
                r="10"
                fill="#fff"
                stroke={ink}
                strokeWidth="2"
              />
              <circle
                cx={282 - i * 18}
                cy={86 + i * 34}
                r="10"
                fill="#fff"
                stroke={ink}
                strokeWidth="2"
              />
            </g>
          ))}
          <ellipse cx="205" cy="132" rx="14" ry="62" fill="#4b3566" />
          <circle cx="205" cy="62" r="16" fill="#4b3566" />
          <path
            d="M196 50q-12 -14 -25 -12M214 50q12 -14 25 -12"
            stroke={ink}
            strokeWidth="3"
            fill="none"
          />
        </g>
        {foldLine}
        <Label x={205} y={24} size={17}>
          {`${setup.fold === 'none' ? 'No fold line' : 'Fold line'} · ${setup.pairs} pairs of spots`}
        </Label>
        <Tilly x={425} y={160} rotate={0} scale={0.55} />
      </>
    );
  }
  if (level.mode === 'place') {
    const column = Math.max(1, Math.min(3, Number(setup.column) || 1));
    const row = Math.max(1, Math.min(3, Number(setup.row) || 1));
    return (
      <>
        {background}
        <Label x={190} y={34} size={17}>
          Tilly faces you — her left is your right
        </Label>
        {list(3).map((r) =>
          list(3).map((c) => (
            <rect
              key={`${r}-${c}`}
              x={70 + c * 82}
              y={52 + r * 58}
              width="78"
              height="54"
              fill="#fff"
              opacity="0.8"
              stroke={ink}
              strokeWidth="2"
            />
          )),
        )}
        <text
          x={70 + (column - 1) * 82 + 39}
          y={52 + (row - 1) * 58 + 42}
          textAnchor="middle"
          fontSize="42"
          fill="#f2b01e"
          stroke={ink}
          strokeWidth="1"
        >
          ★
        </text>
        <Tilly x={425} y={128} rotate={180} scale={0.72} />
        <Label x={425} y={205} size={15}>
          Tilly
        </Label>
        <Label x={190} y={244} size={16}>
          {`Star: column ${column}, row ${row}`}
        </Label>
        {list(3).map((r) =>
          list(3).map((c) => (
            <rect
              key={`touch-${r}-${c}`}
              className="ls-game-touch"
              x={70 + c * 82}
              y={52 + r * 58}
              width="78"
              height="54"
              fill="transparent"
              onClick={() => {
                onSet('column', c + 1);
                onSet('row', r + 1);
              }}
            />
          )),
        )}
      </>
    );
  }
  const amount =
    setup.amount === 'quarter' ? 90 : setup.amount === 'half' ? 180 : 360;
  const rotate = (setup.direction === 'clockwise' ? 1 : -1) * amount;
  const [tx, ty] = COMPASS[String(level.goal.target)] ?? COMPASS.east;
  return (
    <>
      {background}
      <circle
        cx="205"
        cy="140"
        r="96"
        fill="#fff"
        opacity="0.85"
        stroke="#7fae62"
        strokeWidth="5"
      />
      {Object.entries(COMPASS).map(([name, [x, y, letter]]) => (
        <g key={name}>
          <circle
            cx={x}
            cy={y}
            r="17"
            fill={name === level.goal.target ? '#2e7d32' : '#dceccf'}
            stroke={ink}
            strokeWidth="2"
          />
          <text
            x={x}
            y={y + 6}
            textAnchor="middle"
            fontSize="17"
            fontWeight="700"
            fill={name === level.goal.target ? '#fff' : ink}
          >
            {letter}
          </text>
        </g>
      ))}
      <g
        transform={`translate(${tx + (tx === 205 ? 34 : 0)} ${ty + (ty === 140 ? -34 : 0)})`}
      >
        <circle r="13" fill="#a3c585" stroke="#2e7d32" strokeWidth="3" />
        <path d="M-10 4q10 -14 20 0q-10 8-20 0z" fill="#7fae62" />
      </g>
      <Tilly x={205} y={140} rotate={rotate} scale={0.9} />
      <Label x={205} y={15} size={16}>
        {`${String(setup.direction)} ${String(setup.amount)} turn`}
      </Label>
      <rect
        className="ls-game-touch"
        x="100"
        y="45"
        width="210"
        height="190"
        fill="transparent"
        onClick={() =>
          onSet(
            'amount',
            setup.amount === 'quarter'
              ? 'half'
              : setup.amount === 'half'
                ? 'full'
                : 'quarter',
          )
        }
      />
    </>
  );
}
