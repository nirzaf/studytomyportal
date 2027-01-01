import { LABELS, NAMES } from '@studytomy/game-engine/quilt-quarters';
import { Label, ink, list, wasTested, type SceneProps } from '../scene-kit';
import { Room } from './backdrops';

// Uncoloured patches stay plain, so only the coloured ones can be counted.
const PLAIN = '#fffdf6';

/** Rosa the tailor bird, watching from her sewing table. */
function Rosa({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="0" rx="26" ry="20" fill="#5b8e7d" />
      <circle cx="20" cy="-16" r="14" fill="#5b8e7d" />
      <path d="M32 -18l16 5-16 6z" fill="#f2b01e" />
      <circle cx="24" cy="-19" r="3" fill={ink} />
      <path d="M-6 -6q20 -14 26 4q-16 10-26-4z" fill="#3f6d5e" />
      <path d="M-24 2l-20 -8 4 16z" fill="#3f6d5e" />
      <path d="M-4 18v12M10 18v12" stroke="#b9770e" strokeWidth="4" />
      <path d="M14 6l26 -20" stroke="#8a8d93" strokeWidth="3" />
      <circle
        cx="40"
        cy="-14"
        r="4"
        fill="none"
        stroke="#8a8d93"
        strokeWidth="2"
      />
      <Label x={0} y={52} size={15}>
        Rosa
      </Label>
    </g>
  );
}

/** Each cloth, with a number colour that can be read on it. */
const CLOTH: Readonly<Record<string, readonly [string, string]>> = {
  red: ['#c0392b', '#fff'],
  blue: ['#2f6fb2', '#fff'],
  gold: ['#f2b01e', ink],
};

/** A quilt split into pieces; one wide piece shows unequal sharing. */
function Quilt({
  pieces,
  even,
  shaded,
  cloth = 'red',
}: {
  pieces: number;
  even: boolean;
  shaded: number;
  /** The colour the story asks for. */
  cloth?: string;
}) {
  const [fabric, thread] = CLOTH[cloth] ?? CLOTH.red;
  const x = 70;
  const y = 45;
  const w = 280;
  const h = 165;
  // The big piece must look bigger, also when there are only two pieces.
  const big = pieces === 2 ? 0.68 : 0.52;
  const widths = list(pieces).map((i) =>
    even
      ? w / pieces
      : i === 0
        ? w * big
        : (w * (1 - big)) / Math.max(1, pieces - 1),
  );
  let left = x;
  return (
    <g>
      <rect
        x={x - 8}
        y={y - 8}
        width={w + 16}
        height={h + 16}
        rx="8"
        fill="#fff8ec"
        stroke="#b9770e"
        strokeWidth="3"
      />
      {widths.map((width, i) => {
        const pieceX = left;
        left += width;
        const coloured = i < shaded;
        return (
          <g key={i}>
            <rect
              x={pieceX}
              y={y}
              width={width}
              height={h}
              fill={coloured ? fabric : PLAIN}
              stroke={ink}
              strokeWidth="3"
              strokeDasharray="7 5"
            />
            {coloured &&
              list(3).map((row) => (
                <circle
                  key={row}
                  cx={pieceX + width / 2}
                  cy={y + 24 + row * 46}
                  r="8"
                  fill="#fff"
                  opacity="0.85"
                />
              ))}
            <Label
              x={pieceX + width / 2}
              y={y + h - 12}
              size={15}
              fill={coloured ? thread : ink}
            >
              {`${i + 1}`}
            </Label>
          </g>
        );
      })}
    </g>
  );
}

export function Scene({ level, setup, outcome, onSet }: SceneProps) {
  const tested = wasTested(outcome);
  const background = (
    <>
      <Room look="sewing" floor={222} />
      <Rosa x={418} y={92} />
    </>
  );
  if (level.mode === 'equal') {
    const pieces = Math.max(1, Math.min(6, Number(setup.pieces) || 1));
    return (
      <>
        {background}
        <Quilt pieces={pieces} even={setup.sizes === 'even'} shaded={1} />
        <Label x={210} y={30} size={17}>
          {`${pieces} pieces, ${setup.sizes === 'even' ? 'all the same size' : 'not the same size'}`}
        </Label>
        <Label x={210} y={242} size={17}>
          {`One piece is: ${NAMES[String(setup.name)] ?? ''}`}
        </Label>
        {tested && outcome === 'solved' && (
          <Label x={418} y={170} size={16} fill="#2e7d32">
            Fair shares!
          </Label>
        )}
        <rect
          className="ls-game-touch"
          x="60"
          y="35"
          width="300"
          height="185"
          fill="transparent"
          onClick={() =>
            onSet('sizes', setup.sizes === 'even' ? 'uneven' : 'even')
          }
        />
      </>
    );
  }
  if (level.mode === 'shape') {
    const parts = Math.max(1, Math.min(6, Number(setup.parts) || 1));
    const shaded = Math.max(0, Math.min(parts, Number(setup.shaded) || 0));
    return (
      <>
        {background}
        <Quilt
          pieces={parts}
          even
          shaded={shaded}
          cloth={String(level.goal.cloth ?? 'red')}
        />
        <Label x={210} y={30} size={17}>
          {`${shaded} coloured of ${parts} equal patches`}
        </Label>
        <Label x={210} y={242} size={19}>
          {`Fraction: ${LABELS[String(setup.label)] ?? ''}`}
        </Label>
        <rect
          className="ls-game-touch"
          x="60"
          y="35"
          width="300"
          height="185"
          fill="transparent"
          onClick={() => onSet('shaded', shaded >= parts ? 0 : shaded + 1)}
        />
      </>
    );
  }
  const groups = Math.max(1, Math.min(5, Number(setup.groups) || 1));
  const each = Math.max(0, Math.min(12, Number(setup.each) || 0));
  const total = Number(level.goal.total) || 0;
  return (
    <>
      {background}
      <Label x={205} y={32} size={18}>
        {`${total} buttons to share fairly`}
      </Label>
      {list(groups).map((pile) => {
        // Five baskets are a little smaller, so they stand side by side.
        const scale = groups === 5 ? 0.84 : 1;
        const centreX =
          groups === 1
            ? 205
            : groups === 5
              ? 46 + pile * 75
              : 70 + (pile * 270) / (groups - 1);
        return (
          <g key={pile}>
            <g transform={`translate(${centreX} 205) scale(${scale})`}>
              <ellipse
                cx={0}
                cy={0}
                rx="42"
                ry="14"
                fill="#e8dcc3"
                stroke="#b9770e"
                strokeWidth="3"
              />
              {list(each).map((button) => (
                <g key={button}>
                  <circle
                    cx={-24 + (button % 4) * 16}
                    cy={-9 - Math.floor(button / 4) * 17}
                    r="8"
                    fill={
                      ['#c0392b', '#2f6fb2', '#2e7d32', '#f2b01e'][button % 4]
                    }
                    stroke={ink}
                    strokeWidth="2"
                  />
                  <circle
                    cx={-24 + (button % 4) * 16}
                    cy={-9 - Math.floor(button / 4) * 17}
                    r="2"
                    fill="#fff"
                  />
                </g>
              ))}
            </g>
            <Label x={centreX} y={238} size={15}>
              {`Pile ${pile + 1}: ${each}`}
            </Label>
          </g>
        );
      })}
      <Label x={205} y={62} size={16}>
        {`${groups} equal piles`}
      </Label>
      {'left' in setup && (
        <Label x={418} y={205} size={15}>
          {`Tin: ${setup.left}`}
        </Label>
      )}
      <rect
        className="ls-game-touch"
        x="30"
        y="70"
        width="350"
        height="150"
        fill="transparent"
        onClick={() => onSet('each', each >= 12 ? 0 : each + 1)}
      />
    </>
  );
}
