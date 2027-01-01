import { Label, ink, list, wasTested, type SceneProps } from '../scene-kit';
import { Lawn } from './backdrops';

function Mouse({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx="24" ry="16" fill="#b8a89a" />
      <circle cx="18" cy="-8" r="13" fill="#cbbcab" />
      <circle cx="12" cy="-20" r="8" fill="#cbbcab" />
      <circle cx="12" cy="-20" r="4" fill="#f2b8c6" />
      <circle cx="22" cy="-10" r="3" fill={ink} />
      <circle cx="31" cy="-5" r="3" fill="#e2574c" />
      <path
        d="M-22 4q-28 10-38-6"
        fill="none"
        stroke="#d99aab"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <Label x={0} y={36} size={15}>
        Mabel
      </Label>
    </g>
  );
}

function Plate({ x, y, count }: { x: number; y: number; count: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="30" fill="#fff" stroke="#8aa5b5" strokeWidth="3" />
      <circle r="21" fill="none" stroke="#d4dde3" strokeWidth="2" />
      <g data-count="berry">
        {list(Math.min(count, 15)).map((i) => (
          <circle
            key={i}
            cx={-16 + (i % 5) * 8}
            cy={-10 + Math.floor(i / 5) * 10}
            r="3.4"
            fill="#7b2d8b"
            stroke="#4a145a"
            strokeWidth="1"
          />
        ))}
      </g>
      <Label x={0} y={48} size={15}>
        {String(count)}
      </Label>
    </g>
  );
}

function Bag({ x, y, count }: { x: number; y: number; count: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d="M-26-24h52l8 58H-34z"
        fill="#f7e3b0"
        stroke="#a9743f"
        strokeWidth="3"
      />
      <g data-count="roll">
        {list(Math.min(count, 10)).map((i) => (
          <ellipse
            key={i}
            cx={-18 + (i % 4) * 12}
            cy={-8 + Math.floor(i / 4) * 14}
            rx="5"
            ry="4.4"
            fill="#d99a4e"
            stroke="#8a5a1e"
            strokeWidth="1.5"
          />
        ))}
      </g>
      <Label x={0} y={52} size={15}>
        {String(count)}
      </Label>
    </g>
  );
}

export function Scene({ level, setup, outcome }: SceneProps) {
  const tested = wasTested(outcome);
  const blanket = (
    <>
      <Lawn />
      {list(6).map((r) =>
        list(8).map((c) => (
          <rect
            key={`${r}-${c}`}
            x={40 + c * 50}
            y={36 + r * 34}
            width="50"
            height="34"
            fill={(r + c) % 2 ? '#f6d7d7' : '#fff'}
            opacity="0.85"
          />
        )),
      )}
      <rect
        x="40"
        y="36"
        width="400"
        height="204"
        fill="none"
        stroke="#e2574c"
        strokeWidth="4"
      />
    </>
  );
  if (level.mode === 'statement') {
    const groups = Number(setup.groups);
    const perGroup = Number(setup.perGroup);
    return (
      <>
        {blanket}
        <rect
          x="110"
          y="42"
          width="260"
          height="44"
          rx="8"
          fill="#fff"
          stroke={ink}
          strokeWidth="3"
        />
        <Label x={240} y={72} size={22}>
          {String(setup.statement)}
        </Label>
        <g data-count="plate">
          {list(Math.min(groups, 10)).map((i) => (
            <g
              key={i}
              transform={`translate(${76 + (i % 5) * 70} ${(groups > 5 ? 120 : 142) + Math.floor(i / 5) * 68}) scale(${groups > 5 ? 0.8 : 1})`}
            >
              <Plate x={0} y={0} count={perGroup} />
            </g>
          ))}
        </g>
        {groups === 0 && (
          <Label x={240} y={160} size={17}>
            Build the checking groups
          </Label>
        )}
        <Mouse x={446} y={222} />
      </>
    );
  }
  const isShare = level.mode === 'share';
  const count = isShare ? Number(setup.plates) : Number(setup.bags);
  const each = isShare ? Number(setup.perPlate) : Number(setup.bagSize);
  const total = isShare ? setup.shared : setup.packed;
  return (
    <>
      {blanket}
      <Label x={240} y={28} size={17}>
        {isShare
          ? `${level.goal.total} berries to share`
          : `${level.goal.total} rolls to pack`}
      </Label>
      <g data-count="group">
        {list(count).map((i) =>
          isShare ? (
            <Plate
              key={i}
              x={76 + (i % 5) * 70}
              y={92 + Math.floor(i / 5) * 88}
              count={each}
            />
          ) : (
            <g
              key={i}
              transform={`translate(${76 + (i % 5) * 70} ${count > 10 ? 72 + Math.floor(i / 5) * 58 : 80 + Math.floor(i / 5) * 84}) scale(${count > 10 ? 0.7 : 1})`}
            >
              <Bag x={0} y={0} count={each} />
            </g>
          ),
        )}
      </g>
      {count === 0 && (
        <Label x={240} y={140} size={17}>
          {isShare ? 'Put out some plates' : 'Put out some bags'}
        </Label>
      )}
      <Mouse x={446} y={222} />
      <Label x={330} y={256} size={16}>
        {tested ? `Your total: ${total}` : 'Make it fair and equal'}
      </Label>
    </>
  );
}
