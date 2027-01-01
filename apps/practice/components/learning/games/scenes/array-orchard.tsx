import { Label, ink, list, wasTested, type SceneProps } from '../scene-kit';
import { Outdoor } from './backdrops';

function Tree({
  x,
  y,
  s = 1,
  trunk = true,
}: {
  x: number;
  y: number;
  s?: number;
  trunk?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {trunk && <rect x="-3" y="6" width="6" height="14" fill="#7a4a16" />}
      <circle cy="-6" r="15" fill="#4b9a4f" stroke="#2f6b34" strokeWidth="2" />
      <circle cx="-6" cy="-10" r="4" fill="#e2574c" />
      <circle cx="7" cy="-3" r="4" fill="#e2574c" />
    </g>
  );
}

function Robin({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx="22" ry="16" fill="#8a6a4a" />
      <circle cx="16" cy="-10" r="12" fill="#a07a52" />
      <ellipse cx="12" cy="-4" rx="9" ry="10" fill="#e2574c" />
      <circle cx="20" cy="-13" r="3" fill={ink} />
      <path d="M27-10l12 3-12 4z" fill="#f2b01e" />
      <path d="M-20 2l-20 8 18 6z" fill="#6b4f33" />
      <Label x={0} y={-28} size={15}>
        Wren
      </Label>
    </g>
  );
}

/** A basket with its apples in rows of five, so they can be counted. */
function Basket({
  x,
  name,
  apples,
}: {
  x: number;
  name: string;
  apples: number;
}) {
  return (
    <g>
      <Label x={x} y={62} size={16}>
        {`${name}: ${apples}`}
      </Label>
      <path
        d={`M${x - 88} 90h176l-16 100h-144z`}
        fill="#e7c48d"
        stroke="#7a4a16"
        strokeWidth="3"
      />
      <path
        d={`M${x - 80} 182h160M${x - 82} 172h164`}
        stroke="#7a4a16"
        strokeWidth="2"
        opacity=".5"
      />
      <g data-count="apple">
        {list(apples).map((i) => (
          <g
            key={i}
            transform={`translate(${x + ((i % 5) - 2) * 28} ${106 + Math.floor(i / 5) * 20})`}
          >
            <path d="M0-7q1-3 4-4" stroke="#7a4a16" strokeWidth="2" />
            <circle r="8" fill="#d8403a" stroke="#7a1f1b" strokeWidth="1.5" />
          </g>
        ))}
      </g>
    </g>
  );
}

export function Scene({ level, setup, outcome }: SceneProps) {
  const tested = wasTested(outcome);
  if (level.goal.kind === 'half') {
    // The apples in one basket are taken from the same 18 as the other.
    const picked = Number(level.goal.given);
    const yours = Math.min(picked, Math.max(0, Number(setup.mirror)));
    return (
      <>
        <Outdoor look="orchard" horizon={54} clouds={false} sun={[438, 34]} />
        <Label x={240} y={28} size={17}>
          {`${picked} apples to share`}
        </Label>
        <Basket x={118} name="My basket" apples={picked - yours} />
        <Basket x={332} name="Your basket" apples={yours} />
        <Robin x={226} y={226} />
        <Label x={392} y={238} size={16}>
          {tested ? `Your total: ${setup.total}` : 'Set the total'}
        </Label>
      </>
    );
  }
  if (level.mode === 'doubles') {
    const given = Number(level.goal.given);
    const mirror = Number(setup.mirror);
    const draw = (count: number, x0: number) => (
      <g data-count="tree">
        {list(Math.min(count, 20)).map((i) => (
          <Tree
            key={i}
            x={x0 + (i % 5) * 34}
            y={66 + Math.floor(i / 5) * 42}
            s={0.92}
          />
        ))}
      </g>
    );
    return (
      <>
        <Outdoor look="orchard" horizon={54} clouds={false} sun={[438, 34]} />
        <ellipse
          cx="240"
          cy="226"
          rx="96"
          ry="26"
          fill="#9fd4e8"
          stroke="#3d8fb5"
          strokeWidth="3"
        />
        <Label x={240} y={232} size={15}>
          Mirror pond
        </Label>
        <Label x={120} y={34} size={16}>
          {`Given: ${given}`}
        </Label>
        {draw(given, 52)}
        <Label x={360} y={34} size={16}>
          {`Mirror: ${mirror}`}
        </Label>
        {draw(mirror, 292)}
        <path
          d="M240 52v150"
          stroke="#3d8fb5"
          strokeWidth="3"
          strokeDasharray="8 7"
        />
        <Robin x={240} y={196} />
        <Label x={408} y={238} size={16}>
          {tested ? `Your total: ${setup.total}` : 'Set the total'}
        </Label>
      </>
    );
  }
  const rows = Number(setup.rows);
  const perRow = Number(setup.perRow);
  const cellX = perRow > 0 ? Math.min(52, 340 / Math.max(perRow, 1)) : 52;
  const cellY = rows > 0 ? Math.min(46, 150 / Math.max(rows, 1)) : 46;
  return (
    <>
      <Outdoor look="orchard" horizon={54} clouds={false} sun={[438, 34]} />
      <rect
        x="36"
        y="42"
        width="368"
        height="176"
        rx="10"
        fill="#cfe8c0"
        stroke="#7fae62"
        strokeWidth="3"
      />
      <g data-count="tree">
        {list(rows).map((r) =>
          list(perRow).map((c) => (
            <Tree
              key={`${r}-${c}`}
              x={220 + (c - (perRow - 1) / 2) * cellX}
              y={142 + (r - (rows - 1) / 2) * cellY}
              // Many rows are seen from above, so each tree stays big enough to count.
              trunk={rows < 5}
              s={Math.min(1, cellX / 36, cellY / (rows < 5 ? 44 : 34))}
            />
          )),
        )}
      </g>
      {rows === 0 && (
        <Label x={220} y={140} size={17}>
          Plant some rows
        </Label>
      )}
      <Label x={220} y={30} size={17}>
        {`${rows} rows of ${perRow}`}
      </Label>
      {level.mode === 'turn' && (
        <path
          d="M424 70a42 42 0 1 1-30 72"
          fill="none"
          stroke="#b54708"
          strokeWidth="5"
          markerEnd="url(#ao-arrow)"
        />
      )}
      <defs>
        <marker
          id="ao-arrow"
          markerWidth="8"
          markerHeight="8"
          refX="4"
          refY="4"
          orient="auto"
        >
          <path d="M0 0L8 4L0 8z" fill="#b54708" />
        </marker>
      </defs>
      <Robin x={438} y={196} />
      <Label x={220} y={242} size={16}>
        {tested ? `Your total: ${setup.total} trees` : 'Count in equal rows'}
      </Label>
    </>
  );
}
