import { CREATURES, GROUPS, caught, trays } from '@studytomy/game-engine/key-keepers';
import { items } from '@studytomy/game-engine/level';
import { Label, ink, wasTested, type SceneProps } from '../scene-kit';
import { Room } from './backdrops';
import { CreaturePicture } from './creatures';

/** A short form of each question, to fit inside the key. */
const short: Readonly<Record<string, string>> = {
  backbone: 'Backbone?',
  feathers: 'Feathers?',
  fur: 'Fur?',
  wings: 'Wings?',
  six: 'Six legs?',
  plant: 'Plant?',
  flowers: 'Flowers?',
  moist: 'Moist skin?',
  shell: 'Hard shell?',
  pretty: 'Pretty?',
};
const asks = (question: unknown) => short[String(question)] ?? 'Question';

const Placed = ({
  id,
  x,
  y,
  size = 1,
  named = false,
}: {
  id: string;
  x: number;
  y: number;
  size?: number;
  named?: boolean;
}) => (
  <g>
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <CreaturePicture id={id} />
    </g>
    {named && (
      <Label x={x} y={y + 58} size={15}>
        {CREATURES[id].name}
      </Label>
    )}
  </g>
);

export function Scene({ level, setup, outcome }: SceneProps) {
  const group = items(level.goal.group);
  const tested = wasTested(outcome);
  if (level.mode === 'label')
    return (
      <>
        <Room look="library" floor={260} />
        <rect
          x="24"
          y="36"
          width="200"
          height="180"
          rx="12"
          fill="#dcebe1"
          stroke="#7b5b36"
          strokeWidth="8"
        />
        <Placed id={group[0]} x={120} y={128} size={2.1} />
        <rect
          x="250"
          y="56"
          width="206"
          height="140"
          rx="8"
          fill="#fff"
          stroke="#b99f77"
          strokeWidth="3"
        />
        <Label x={353} y={88} size={20}>
          {CREATURES[group[0]].name}
        </Label>
        <path d="M270 102H436" stroke="#b99f77" strokeWidth="2" />
        <Label x={353} y={132}>{`Backbone: ${setup.backbone}`}</Label>
        <Label x={353} y={164}>{`${GROUPS[setup.class]}`}</Label>
        {outcome === 'solved' && (
          <Label x={440} y={76} size={24} fill="#1d6b3a">
            ✓
          </Label>
        )}
      </>
    );
  if (level.mode === 'net') {
    const inNet = tested ? caught(level, setup) : [];
    return (
      <>
        <Room look="library" floor={196} />
        <Label x={240} y={32}>
          {tested
            ? 'Yellow circles show what the net collected'
            : 'Which animals will the net collect?'}
        </Label>
        {group.map((id, i) => (
          <g key={id}>
            {inNet.includes(id) && (
              <circle
                cx={50 + i * 95}
                cy="126"
                r="42"
                fill="#ffe08a"
                stroke="#8a5b00"
                strokeWidth="4"
                strokeDasharray="7 5"
              />
            )}
            <Placed id={id} x={50 + i * 95} y={128} size={0.9} named />
          </g>
        ))}
      </>
    );
  }
  const opinion = Object.values(setup).includes('pretty');
  const show = tested && !opinion;
  const out = trays(level, setup);
  const wide = 'yes' in setup;
  // Without a question for the Yes group, that side is a single tray.
  const spots = wide ? [62, 180, 300, 418] : [100, 100, 262, 400];
  return (
    <>
      <Room look="library" floor={260} />
      <path
        d={`M240 78L${wide ? 121 : 100} ${wide ? 122 : 176}M240 78L${wide ? 359 : 331} 122`}
        stroke={ink}
        strokeWidth="3"
      />
      {wide && (
        <path
          d="M121 142L62 176M121 142L180 176"
          stroke={ink}
          strokeWidth="3"
        />
      )}
      <path
        d={`M${wide ? 359 : 331} 142L${spots[2]} 176M${wide ? 359 : 331} 142L${spots[3]} 176`}
        stroke={ink}
        strokeWidth="3"
      />
      {[
        [240, 78, asks(setup.first)],
        ...(wide ? [[121, 132, asks(setup.yes)]] : []),
        [wide ? 359 : 331, 132, asks(setup.no)],
      ].map(([x, y, text], i) => (
        <g key={i}>
          <rect
            x={Number(x) - 52}
            y={Number(y) - 17}
            width="104"
            height="32"
            rx="16"
            fill="#01304c"
          />
          <Label x={Number(x)} y={Number(y) + 5} size={16} fill="#fff">
            {String(text)}
          </Label>
        </g>
      ))}
      <Label x={wide ? 160 : 138} y={98} size={15}>
        Yes
      </Label>
      <Label x={wide ? 320 : 310} y={98} size={15}>
        No
      </Label>
      {spots.map((x, i) =>
        !wide && i === 1 ? null : (
          <g key={i}>
            <rect
              x={x - 55}
              y="178"
              width="110"
              height="74"
              rx="8"
              fill="#fff"
              stroke="#7b5b36"
              strokeWidth="4"
            />
            {show &&
              (wide || i > 1 ? out[i] : [...out[0], ...out[1]]).map(
                (id, n, all) => (
                  <Placed
                    key={id}
                    id={id}
                    x={x + (n - (all.length - 1) / 2) * (92 / all.length)}
                    y={218}
                    size={all.length > 1 ? 0.95 / all.length + 0.08 : 0.95}
                  />
                ),
              )}
          </g>
        ),
      )}
      {!show &&
        group.map((id, i) => (
          <Placed
            key={id}
            id={id}
            x={240 + (i - (group.length - 1) / 2) * 84}
            y={34}
            size={0.72}
          />
        ))}
      {opinion &&
        tested &&
        spots.map((x, i) =>
          !wide && i === 1 ? null : (
            <Label key={i} x={x} y={224} size={26} fill="#a3160f">
              ?
            </Label>
          ),
        )}
    </>
  );
}
