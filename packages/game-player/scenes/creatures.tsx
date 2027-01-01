import type { ReactNode } from 'react';
import { CREATURES } from '@studytomy/game-engine/key-keepers';
import { ink, list } from '../scene-kit';

/*
 * The museum's animals. Each picture shows exactly the features the rules use:
 * the number of legs, any wings, and what covers the body. Every animal stands
 * on y = 24 and faces right.
 */

const line = { fill: 'none', strokeLinecap: 'round' } as const;

/** One leg, so that legs can be counted. */
const Leg = ({
  d,
  colour,
  width = 5,
}: {
  d: string;
  colour: string;
  width?: number;
}) => (
  <path
    data-part="leg"
    d={d}
    stroke={colour}
    strokeWidth={width}
    strokeLinejoin="round"
    {...line}
  />
);
const Eye = ({ x, y, r = 2.4 }: { x: number; y: number; r?: number }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={ink} />
    <circle cx={x + r * 0.35} cy={y - r * 0.35} r={r * 0.32} fill="#fff" />
  </g>
);

const Frog = () => (
  <g>
    <Leg d="M-14 12L-24 21H-10" colour="#3f7434" width={6} />
    <Leg d="M14 10L22 22H29" colour="#3f7434" />
    <path
      d="M-28 15Q-30-4-6-13Q6-19 20-17Q36-13 35-1Q31 12 12 17Q-10 21-28 15z"
      fill="#5c9a4a"
      stroke="#35662b"
      strokeWidth="2"
    />
    <path d="M35 0Q26 5 14 3Q12 14 2 18Q30 16 35 0z" fill="#d9e8b4" />
    <Leg d="M-20 14Q-22-3-7 3Q-1 9-12 18L6 22" colour="#6fb159" width={8} />
    <Leg d="M12 9L10 21L19 23" colour="#6fb159" width={6} />
    <path d="M-16-3q9-7 18-9" stroke="#e6f7d8" strokeWidth="3" {...line} />
    <path d="M35-1Q27 4 17 0" stroke="#35662b" strokeWidth="2" {...line} />
    <circle
      cx="18"
      cy="-18"
      r="8"
      fill="#6fb159"
      stroke="#35662b"
      strokeWidth="2"
    />
    <circle cx="19" cy="-18" r="5" fill="#f2c94c" />
    <ellipse cx="20" cy="-18" rx="3.2" ry="2" fill={ink} />
    <circle cx="31" cy="-9" r="1" fill="#35662b" />
  </g>
);

/** Newts and lizards share a shape. Skin, tail and feet tell them apart. */
const LongBody = ({ scaly }: { scaly: boolean }) => {
  const skin = scaly ? '#6f8f4e' : '#8a7a3c';
  const dark = scaly ? '#46602e' : '#5d5126';
  return (
    <g>
      {[-12, 14].map((x) => (
        <Leg
          key={x}
          d={`M${x} 6L${x + 7} 15L${x + 13} 17`}
          colour={dark}
          width={4}
        />
      ))}
      <path
        d={
          scaly
            ? 'M-18 8Q-34 12-38-2Q-39-12-32-13Q-34-3-18-6Q0-13 16-9Q22-15 32-12Q42-7 38-1Q28 5 18 4Q2 13-18 8z'
            : 'M-16 9Q-32 10-40 2Q-30-12-16-8Q0-12 16-8Q24-13 33-9Q40-3 35 2Q26 7 17 6Q2 13-16 9z'
        }
        fill={skin}
        stroke={dark}
        strokeWidth="1.8"
      />
      {scaly ? (
        <g stroke={dark} strokeWidth="1.5" {...line}>
          {list(6).map((i) => (
            <path
              key={i}
              d={`M${-20 + i * 7}-4q3 3 0 6M${-17 + i * 7} 2q3 3 0 5`}
            />
          ))}
        </g>
      ) : (
        <>
          <path d="M-14 8Q2 12 17 5Q2 7-14 5z" fill="#e58a3a" />
          <path
            d="M-12-6Q0-9 12-7"
            stroke="#e9dfb4"
            strokeWidth="2.6"
            {...line}
          />
          {[-24, -8, 2, 10].map((x) => (
            <circle key={x} cx={x} cy="0" r="1.7" fill={dark} />
          ))}
        </>
      )}
      {[-16, 12].map((x) => (
        <g key={x}>
          <Leg d={`M${x} 6L${x - 6} 14L${x + 2} 22`} colour={skin} />
          <path
            d={
              scaly
                ? `M${x + 2} 22l7-2M${x + 2} 22l8 1M${x + 2} 22l5 3`
                : `M${x + 2} 22h5`
            }
            stroke={scaly ? dark : skin}
            strokeWidth={scaly ? 1.6 : 4.5}
            {...line}
          />
        </g>
      ))}
      <Eye x={28} y={-6} />
      <path d="M38-2Q32 1 26 0" stroke={dark} strokeWidth="1.4" {...line} />
    </g>
  );
};

const Snake = () => {
  const body = 'M-36 16Q-30-14-14 6T10 6Q20-10 26-12';
  return (
    <g>
      <path d={body} stroke="#5c451f" strokeWidth="13" {...line} />
      <path d={body} stroke="#8d6e3f" strokeWidth="10" {...line} />
      <path
        d={body}
        stroke="#5c451f"
        strokeWidth="5"
        strokeDasharray="2 7"
        {...line}
      />
      <path
        d="M39-13l7-2m-4 1l5 3"
        stroke="#a3160f"
        strokeWidth="1.6"
        {...line}
      />
      <path
        d="M20-17Q32-23 40-14Q36-5 22-6z"
        fill="#8d6e3f"
        stroke="#5c451f"
        strokeWidth="1.6"
      />
      <Eye x={32} y={-15} r={2.1} />
    </g>
  );
};

const Fox = () => (
  <g>
    {[-12, 12].map((x) => (
      <Leg key={x} d={`M${x} 4L${x + 1} 23`} colour="#7d3d17" width={5} />
    ))}
    <path
      d="M-18-2Q-30-20-42-10Q-46 6-34 9Q-24 8-16 6z"
      fill="#c8662b"
      stroke="#7d3d17"
      strokeWidth="1.6"
    />
    <path d="M-42-10Q-46 6-34 9Q-39 0-33-6Q-36-6-42-10z" fill="#fff3e2" />
    <path
      d="M-22 6Q-26-10-8-10H12Q24-10 21 2Q18 10 4 9Q-10 7-16 11z"
      fill="#c8662b"
      stroke="#7d3d17"
      strokeWidth="1.6"
    />
    {[-18, 17].map((x) => (
      <g key={x}>
        <Leg d={`M${x} 3V23`} colour="#c8662b" width={7} />
        <path d={`M${x} 16V23`} stroke="#4a2a18" strokeWidth="7" {...line} />
      </g>
    ))}
    <path d="M11-18L12-31L22-23zM24-24L30-32L33-19z" fill="#4a2a18" />
    <path
      d="M10-12Q10-24 22-24Q32-24 35-14L44-6Q38-2 28-3Q12-2 10-12z"
      fill="#c8662b"
      stroke="#7d3d17"
      strokeWidth="1.6"
    />
    <path d="M44-6Q38-2 28-3Q18-3 15-6Q26-6 32-11z" fill="#fff3e2" />
    <circle cx="43" cy="-6" r="2.4" fill={ink} />
    <Eye x={28} y={-15} />
  </g>
);

const Robin = () => (
  <g>
    <Leg d="M-3 12L-4 23H3" colour="#8a5a33" width={2.6} />
    <Leg d="M6 12L7 23H14" colour="#8a5a33" width={2.6} />
    <path d="M-16 0L-38 8L-34 13L-12 10z" fill="#5d432d" />
    <path
      d="M-20 4Q-16-12 4-16Q8-28 20-27Q31-25 30-13Q31 8 10 15Q-14 17-20 4z"
      fill="#7a5a3e"
      stroke="#4d3724"
      strokeWidth="1.6"
    />
    <path d="M30-14Q31 4 14 9Q4 2 10-10Q16-23 28-21z" fill="#d9532c" />
    <path d="M14 9Q8 14-2 14Q2 7 5 2z" fill="#efe4d2" />
    <path d="M30-18L41-15L30-12z" fill="#4d3724" />
    <path
      data-part="wing"
      d="M-22 6Q-14-10 4-8Q6 4-8 8Q-16 10-22 6z"
      fill="#5d432d"
      stroke="#4d3724"
      strokeWidth="1.4"
    />
    <path d="M-14 4q8 0 13-6M-9 7q7-1 11-6" stroke="#a78660" {...line} />
    <Eye x={23} y={-19} />
  </g>
);

const Penguin = () => (
  <g>
    <Leg d="M-6 19L-7 23H2" colour="#e39a2d" />
    <Leg d="M7 19L8 23H17" colour="#e39a2d" />
    <path
      d="M-15 18Q-20-6-6-18Q-2-32 9-31Q19-29 17-17Q22 4 15 19Q0 25-15 18z"
      fill="#33475a"
      stroke="#1d2b38"
      strokeWidth="1.6"
    />
    <path d="M4-13Q18-14 16 3Q17 14 12 18Q2 20-3 14Q-7-4 4-13z" fill="#fff" />
    <path d="M16-24L27-21L16-18z" fill="#e39a2d" />
    <path d="M6-20q5 4 10 1" stroke="#f2c94c" strokeWidth="4" {...line} />
    <path
      data-part="wing"
      d="M-7-9Q-20 2-18 15Q-6 9-2-3z"
      fill="#273847"
      stroke="#1d2b38"
      strokeWidth="1.6"
    />
    <circle cx="11" cy="-25" r="3.6" fill="#fff" />
    <Eye x={11.6} y={-25} r={2} />
  </g>
);

const Bat = () => (
  <g>
    {[-1, 1].map((side) => (
      <g key={side} transform={`scale(${side} 1)`}>
        <path
          data-part="wing"
          d="M6-6Q14-26 28-24Q40-18 42 6Q36-2 30 6Q24-2 18 9Q14 2 6 9z"
          fill="#8a6a5e"
          stroke="#43322b"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M28-24Q28-8 30 6M28-24Q20-10 18 9"
          stroke="#43322b"
          {...line}
        />
        <path d="M2-18L9-32L13-16z" fill="#6a5148" stroke="#43322b" />
        <Leg d="M4 14L5 22L9 23" colour="#43322b" width={2.6} />
      </g>
    ))}
    <ellipse
      cy="2"
      rx="11"
      ry="15"
      fill="#6a5148"
      stroke="#43322b"
      strokeWidth="1.6"
    />
    <path
      d="M-6 2l2 4M0 4l0 4M6 2l-2 4M-4 9l2 3M4 9l-2 3"
      stroke="#a98d80"
      strokeWidth="1.6"
      {...line}
    />
    <circle cy="-14" r="11" fill="#6a5148" stroke="#43322b" strokeWidth="1.6" />
    <ellipse cy="-9" rx="5" ry="4" fill="#a98d80" />
    <path d="M-2-11h4l-2 2z" fill={ink} />
    <Eye x={-5} y={-16} />
    <Eye x={5} y={-16} />
  </g>
);

const Bee = () => (
  <g>
    {[-3, 4, 11].map((x, i) => (
      <Leg
        key={x}
        d={`M${x} 9L${x - 5 + i * 4} 16L${x - 7 + i * 6} 23`}
        colour={ink}
        width={2.4}
      />
    ))}
    {[2, 9].map((x, i) => (
      <Leg
        key={x}
        d={`M${x} 8L${x + 1 + i * 6} 15L${x + 3 + i * 7} 20`}
        colour="#5d6b75"
        width={2}
      />
    ))}
    <Leg d="M-5 8L-13 14L-15 20" colour="#5d6b75" width={2} />
    <path
      d="M-2-7Q-18-8-32 6Q-24 16-8 12Q0 10 2 2z"
      fill="#e0a21b"
      stroke="#5a3d07"
      strokeWidth="1.6"
    />
    <path
      d="M-9-6Q-4 3-9 12M-17-3Q-12 5-16 13M-24 1Q-21 7-23 12"
      stroke={ink}
      strokeWidth="4"
      {...line}
    />
    <circle cx="5" cy="1" r="11" fill="#c98a1d" stroke="#5a3d07" />
    <circle cx="19" cy="1" r="8" fill={ink} />
    <path
      d="M22-6L27-15L33-15M18-7L20-17L26-19"
      stroke={ink}
      strokeWidth="2"
      {...line}
    />
    <ellipse cx="22" cy="0" rx="2.6" ry="4" fill="#f4e2b8" />
    {[
      ['M3-8Q-18-34-26-24Q-24-10 3-8z', '#dcecf5'],
      ['M6-9Q2-34 14-32Q20-22 6-9z', '#eef7fb'],
    ].map(([d, fill]) => (
      <path
        key={d}
        data-part="wing"
        d={d}
        fill={fill}
        fillOpacity=".88"
        stroke="#7d9aab"
        strokeWidth="1.4"
      />
    ))}
  </g>
);

const Ant = () => (
  <g fill="#5a3b30" stroke="#33201a" strokeWidth="1.4">
    {[-1, 1].map((near) =>
      list(3).map((i) => (
        <Leg
          key={`${near}-${i}`}
          d={`M${(i - 1) * 5 + 1} 3L${(i - 1) * 11 + near * 2} ${-6 - near}L${(i - 1) * 15 + near * 4} ${near > 0 ? 23 : 18}`}
          colour={near > 0 ? '#33201a' : '#8a6a5e'}
          width={near > 0 ? 2.6 : 2}
        />
      )),
    )}
    <ellipse cx="-25" cy="0" rx="14" ry="10" />
    <circle cx="-7" cy="2" r="3" />
    <ellipse cx="2" cy="1" rx="8" ry="6" />
    <ellipse cx="19" cy="-3" rx="10" ry="9" />
    <path
      d="M22-11L28-20L37-18M17-12L20-23L28-26"
      strokeWidth="2"
      fill="none"
    />
    <path d="M28-1l5 4M27 3l3 5" strokeWidth="2.4" fill="none" />
    <Eye x={22} y={-5} r={2} />
  </g>
);

const Spider = () => (
  <g>
    {[-1, 1].map((side) =>
      list(4).map((i) => (
        <Leg
          key={`${side}-${i}`}
          d={`M${side * 5} ${-3 + i * 2}L${side * (17 + (i % 3) * 4)} ${-20 + i * 9}L${side * (27 + (i === 1 || i === 2 ? 9 : 0))} ${-6 + i * 9}`}
          colour="#3f3247"
          width={2.8}
        />
      )),
    )}
    <ellipse
      cy="10"
      rx="13"
      ry="13"
      fill="#5b4b63"
      stroke="#3f3247"
      strokeWidth="1.6"
    />
    <path d="M0 2l4 5-4 5-4-5zM0 13l3 3-3 4-3-4z" fill="#a694b0" />
    <circle cy="-8" r="9" fill="#5b4b63" stroke="#3f3247" strokeWidth="1.6" />
    {[-1, 1].map((side) => (
      <g key={side} fill="#fff">
        <circle cx={side * 2.4} cy="-11" r="1.7" />
        <circle cx={side * 6} cy="-10" r="1.2" />
      </g>
    ))}
  </g>
);

const Crab = () => (
  <g>
    {[-1, 1].map((side) => (
      <g key={side} transform={`scale(${side} 1)`}>
        {list(4).map((i) => (
          <Leg
            key={i}
            d={`M${20 - i * 3} ${4 + i * 2}L${35 - i * 6} ${2 + i * 5}L${39 - i * 8} ${13 + i * 3.4}`}
            colour="#a33f2a"
            width={3.4}
          />
        ))}
        {/* The front pair of its ten legs ends in claws. */}
        <Leg d="M17-3L29-9L27-15" colour="#a33f2a" width={5} />
        <path
          d="M23-14Q18-26 28-31Q27-24 31-21Q33-26 37-27Q40-16 30-12z"
          fill="#d9694f"
          stroke="#7c2717"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path d="M6-8L7-17" stroke="#7c2717" strokeWidth="2.6" {...line} />
        <Eye x={7} y={-18} r={3} />
      </g>
    ))}
    <path
      d="M-24 0Q-22-12 0-12Q22-12 24 0Q18 15 0 15Q-18 15-24 0z"
      fill="#c4523a"
      stroke="#7c2717"
      strokeWidth="2"
    />
    <path d="M-14-4q14-6 28 0" stroke="#e8917b" strokeWidth="2.6" {...line} />
    <path d="M-6 8q6 4 12 0" stroke="#7c2717" strokeWidth="1.8" {...line} />
  </g>
);

const Worm = () => {
  const body = 'M-36 14Q-26-12-12 6T12 6Q20-6 33-4';
  return (
    <g>
      <path d={body} stroke="#93564d" strokeWidth="11" {...line} />
      <path d={body} stroke="#d59a90" strokeWidth="8.4" {...line} />
      <path
        d={body}
        stroke="#93564d"
        strokeWidth="8.4"
        strokeDasharray="1.2 4"
        fill="none"
      />
      {/* The smooth band of a full-grown earthworm. */}
      <path
        d="M6 9.4Q11 7 14 3"
        stroke="#e8b9a8"
        strokeWidth="11"
        fill="none"
      />
    </g>
  );
};

const Trout = () => (
  <g>
    <path d="M-22 0L-39-13Q-34 0-39 13z" fill="#41708f" />
    <path d="M-8-11L4-22L13-10zM-4 11L2 20L9 10z" fill="#41708f" />
    <path
      d="M-26 0Q-10-15 12-13Q30-11 35-1Q28 12 10 13Q-10 14-26 0z"
      fill="#5f8fae"
      stroke="#33566d"
      strokeWidth="1.6"
    />
    <path d="M-20 3Q-4 13 12 11Q26 10 33 1Q16 6-20 3z" fill="#dbe9ef" />
    {list(8).map((i) => (
      <path
        key={i}
        d={`M${-16 + i * 4.4}${i % 2 ? -7 : -3}q3 3 0 6`}
        stroke="#33566d"
        strokeWidth="1.4"
        {...line}
      />
    ))}
    <path d="M20-9Q15 0 20 8" stroke="#33566d" strokeWidth="2" {...line} />
    <Eye x={27} y={-4} />
  </g>
);

const Snail = () => (
  <g>
    <path
      d="M-34 21Q-20 12 4 12Q18 12 20-4Q28-10 34-2Q36 20 20 22H-32z"
      fill="#d9b98c"
      stroke="#9a7a4b"
      strokeWidth="1.6"
    />
    <path
      d="M24-5L22-19M31-5L36-18"
      stroke="#b8945f"
      strokeWidth="3"
      {...line}
    />
    <Eye x={22} y={-20} r={2.6} />
    <Eye x={36} y={-19} r={2.6} />
    <circle
      cx="-5"
      cy="-3"
      r="19"
      fill="#a5793f"
      stroke="#6f4c20"
      strokeWidth="2"
    />
    <path
      d="M-5-3a4 4 0 0 1 7 2a8 8 0 0 1-14 5a11 11 0 0 1 8-19a14 14 0 0 1 14 15"
      stroke="#6f4c20"
      strokeWidth="2.6"
      {...line}
    />
    <path d="M30 9q-4 3-8 1" stroke="#9a7a4b" strokeWidth="1.8" {...line} />
  </g>
);

const ANIMALS: Readonly<Record<string, () => ReactNode>> = {
  robin: Robin,
  penguin: Penguin,
  frog: Frog,
  newt: () => <LongBody scaly={false} />,
  lizard: () => <LongBody scaly />,
  snake: Snake,
  trout: Trout,
  fox: Fox,
  bat: Bat,
  bee: Bee,
  ant: Ant,
  spider: Spider,
  snail: Snail,
  crab: Crab,
  worm: Worm,
};

function Plant({ flowers }: { flowers?: boolean }) {
  return (
    <g>
      <path d="M0 20V-14" stroke="#3f8a4d" strokeWidth="4" />
      {flowers ? (
        <>
          <path
            d="M0 10q-16-12-20 2 12 6 20-2zM0 4q16-12 20 2-12 6-20-2z"
            fill="#4b9a4f"
          />
          {list(8).map((i) => (
            <ellipse
              key={i}
              cx="0"
              cy="-27"
              rx="4"
              ry="8"
              fill="#fff"
              stroke="#b8c6d0"
              transform={`rotate(${i * 45} 0 -18)`}
            />
          ))}
          <circle cy="-18" r="6" fill="#f2b01e" />
        </>
      ) : (
        [-1, 1].map((side) =>
          list(5).map((i) => (
            <ellipse
              key={`${side}-${i}`}
              cx={side * (10 - i)}
              cy={14 - i * 8}
              rx={11 - i * 1.6}
              ry="3.4"
              fill="#3f8a4d"
              transform={`rotate(${side * -24} ${side * (10 - i)} ${14 - i * 8})`}
            />
          )),
        )
      )}
    </g>
  );
}

/** Draws a living thing from the features that the rules use. */
export function CreaturePicture({ id }: { id: string }) {
  const Animal = ANIMALS[id];
  return Animal ? <Animal /> : <Plant flowers={CREATURES[id].flowers} />;
}
