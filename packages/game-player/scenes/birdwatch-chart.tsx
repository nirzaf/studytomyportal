import { Label, ink, list, type SceneProps } from '../scene-kit';
import { Outdoor } from './backdrops';

const BIRD_COLOURS: Record<
  string,
  { body: string; breast: string; label: string }
> = {
  robins: { body: '#8a623d', breast: '#c0392b', label: 'Robins' },
  sparrows: { body: '#a67c44', breast: '#e8dcc3', label: 'Sparrows' },
  blackbirds: { body: '#2b2b30', breast: '#2b2b30', label: 'Blackbirds' },
};

/** A small bird; robins have a red breast, blackbirds a yellow beak. */
function Bird({
  x,
  y,
  species,
  scale = 1,
}: {
  x: number;
  y: number;
  species: string;
  scale?: number;
}) {
  const colours = BIRD_COLOURS[species] ?? BIRD_COLOURS.sparrows;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path
        d="M-12 4l-14 8 16 2z"
        fill={colours.body}
        stroke={ink}
        strokeWidth="1"
      />
      <ellipse
        cx="0"
        cy="0"
        rx="15"
        ry="12"
        fill={colours.body}
        stroke={ink}
        strokeWidth="2"
      />
      <ellipse cx="7" cy="3" rx="8" ry="8" fill={colours.breast} />
      <circle
        cx="13"
        cy="-9"
        r="8"
        fill={colours.body}
        stroke={ink}
        strokeWidth="2"
      />
      <path
        d="M20 -10l10 3-10 4z"
        fill={species === 'blackbirds' ? '#f2b01e' : '#5d3d24'}
      />
      <circle
        cx="15"
        cy="-11"
        r="2"
        fill={species === 'blackbirds' ? '#fff' : ink}
      />
      <path d="M-3 11v7M5 11v7" stroke={ink} strokeWidth="2" />
    </g>
  );
}

/** Fern the fox with binoculars, peeking from the hide. */
function Fern({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d="M-24 -34l6 22M24 -34l-6 22"
        stroke="#c96a2b"
        strokeWidth="12"
        strokeLinecap="round"
      />
      <path
        d="M-26 -38l8 18-14 2zM26 -38l-8 18 14 2z"
        fill="#c96a2b"
        stroke={ink}
        strokeWidth="2"
      />
      <ellipse
        cx="0"
        cy="0"
        rx="27"
        ry="25"
        fill="#e08a3c"
        stroke={ink}
        strokeWidth="2"
      />
      <path d="M-16 8q16 22 32 0q-4 18-16 18t-16-18z" fill="#fff3e0" />
      <circle cx="0" cy="16" r="5" fill={ink} />
      <g>
        <rect x="-30" y="-16" width="24" height="17" rx="4" fill="#2b2b30" />
        <rect x="6" y="-16" width="24" height="17" rx="4" fill="#2b2b30" />
        <circle cx="-18" cy="-8" r="6" fill="#7fb5d9" />
        <circle cx="18" cy="-8" r="6" fill="#7fb5d9" />
      </g>
      <Label x={0} y={52} size={15}>
        Fern
      </Label>
    </g>
  );
}

/** One tally bundle of five, or single marks. */
function TallyMarks({
  bundles,
  singles,
}: {
  bundles: number;
  singles: number;
}) {
  return (
    // Small enough to leave a line of its own for the total.
    <g transform="translate(12 24) scale(0.84)">
      {list(bundles).map((bundle) => (
        <g key={bundle} transform={`translate(${78 + bundle * 58} 150)`}>
          {list(4).map((mark) => (
            <line
              key={mark}
              x1={mark * 11}
              y1="0"
              x2={mark * 11}
              y2="44"
              stroke={ink}
              strokeWidth="5"
              strokeLinecap="round"
            />
          ))}
          <line
            x1="-6"
            y1="38"
            x2="40"
            y2="6"
            stroke="#c0392b"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </g>
      ))}
      {list(singles).map((mark) => (
        <line
          key={mark}
          x1={78 + bundles * 58 + mark * 14}
          y1="150"
          x2={78 + bundles * 58 + mark * 14}
          y2="194"
          stroke={ink}
          strokeWidth="5"
          strokeLinecap="round"
        />
      ))}
    </g>
  );
}

export function Scene({ level, setup, onSet }: SceneProps) {
  const background = (
    <>
      <Outdoor look="meadow" horizon={228} sun={[442, 34]} />
      <Fern x={428} y={168} />
    </>
  );
  if (level.mode === 'tally') {
    const count = Number(level.goal.count) || 0;
    const species = String(level.goal.species);
    const bundles = Math.max(0, Math.min(4, Number(setup.bundles) || 0));
    const singles = Math.max(0, Math.min(4, Number(setup.singles) || 0));
    return (
      <>
        {background}
        <path
          d="M14 90q160 -20 362 -6"
          stroke="#7b5233"
          strokeWidth="10"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d={`M14 90q8 -30 22 -${count > 9 ? 42 : 14}${count > 9 ? 'q160 -18 330 -2' : 'M330 82q16 -14 34 -14'}`}
          stroke="#7b5233"
          strokeWidth="6"
          fill="none"
          strokeLinecap="round"
        />
        <g data-count="bird">
          {list(count).map((i) => (
            <Bird
              key={i}
              x={42 + (i % 9) * 38}
              y={67 - Math.floor(i / 9) * 38 + (i % 9 === 0 ? 4 : 0)}
              species={species}
              scale={0.66}
            />
          ))}
        </g>
        <rect
          x="48"
          y="122"
          width="320"
          height="96"
          rx="10"
          fill="#fff8ec"
          stroke="#7b5233"
          strokeWidth="3"
        />
        <Label x={208} y={144} size={16}>
          {`Tally board — ${BIRD_COLOURS[species]?.label ?? 'Birds'}`}
        </Label>
        <TallyMarks bundles={bundles} singles={singles} />
        <Label x={330} y={208} size={17}>
          {`Total: ${setup.total}`}
        </Label>
        <rect
          className="ls-game-touch"
          x="48"
          y="122"
          width="320"
          height="96"
          fill="transparent"
          onClick={() => onSet('singles', singles >= 4 ? 0 : singles + 1)}
        />
      </>
    );
  }
  if (level.mode === 'chart') {
    const rows: [string, number][] = [
      ['robins', Number(setup.robinPics) || 0],
      ['sparrows', Number(setup.sparrowPics) || 0],
    ];
    if ('blackbirdPics' in setup)
      rows.push(['blackbirds', Number(setup.blackbirdPics) || 0]);
    const blocks = level.goal.kind === 'blocks';
    return (
      <>
        {background}
        <rect
          x="24"
          y="30"
          width="362"
          height="196"
          rx="10"
          fill="#fff8ec"
          stroke="#7b5233"
          strokeWidth="3"
        />
        <Label x={210} y={58} size={17}>
          {blocks ? 'Block chart' : 'Pictogram'}
        </Label>
        {/* The numbers count pictures. The key says how many birds they mean. */}
        <Label x={376} y={74} size={13} anchor="end">
          {blocks ? 'Blocks' : 'Pictures'}
        </Label>
        {rows.map(([species, pics], row) => (
          <g key={species}>
            <Label x={112} y={103 + row * 48} size={15} anchor="end">
              {BIRD_COLOURS[species].label}
            </Label>
            <g data-count="picture">
              {list(Math.min(10, Math.max(0, pics))).map((i) =>
                blocks ? (
                  <rect
                    key={i}
                    x={118 + i * 23}
                    y={82 + row * 48}
                    width="20"
                    height="30"
                    fill={species === 'robins' ? '#e88ca0' : '#7fb5b5'}
                    stroke={ink}
                    strokeWidth="2"
                  />
                ) : (
                  <Bird
                    key={i}
                    x={129 + i * 23.5}
                    y={98 + row * 48}
                    species={species}
                    scale={0.4}
                  />
                ),
              )}
            </g>
            <Label x={372} y={104 + row * 48} size={15} anchor="end">
              {`${pics}`}
            </Label>
          </g>
        ))}
        <Label x={210} y={248} size={17}>
          {`Key: 1 ${blocks ? 'block' : 'picture'} = ${setup.scale} ${setup.scale === '1' ? 'bird' : 'birds'}`}
        </Label>
        <rect
          className="ls-game-touch"
          x="110"
          y="66"
          width="270"
          height="44"
          fill="transparent"
          onClick={() => onSet('robinPics', Math.min(10, rows[0][1] + 1))}
        />
        <rect
          className="ls-game-touch"
          x="110"
          y="114"
          width="270"
          height="44"
          fill="transparent"
          onClick={() => onSet('sparrowPics', Math.min(10, rows[1][1] + 1))}
        />
      </>
    );
  }
  const scale = Number(level.goal.scale) || 1;
  const data: [string, number][] = [
    ['robins', Number(level.goal.robins) || 0],
    ['sparrows', Number(level.goal.sparrows) || 0],
    ['blackbirds', Number(level.goal.blackbirds) || 0],
  ];
  return (
    <>
      {background}
      <rect
        x="34"
        y="26"
        width="352"
        height="188"
        rx="10"
        fill="#fff8ec"
        stroke="#7b5233"
        strokeWidth="3"
      />
      <Label x={210} y={54} size={17}>
        {`Feeder chart · 1 picture = ${scale} ${scale === 1 ? 'bird' : 'birds'}`}
      </Label>
      {data.map(([species, value], row) => (
        <g key={species}>
          <Label x={124} y={96 + row * 44} size={15} anchor="end">
            {BIRD_COLOURS[species].label}
          </Label>
          {/* The hints compare bars, so each row of birds sits on one. */}
          <rect
            data-part="bar"
            x="130"
            y={74 + row * 44}
            width={(value / scale) * 24}
            height="32"
            rx="6"
            fill="#f3d9a4"
            stroke="#b98a3e"
            strokeWidth="2"
          />
          <g data-count="picture">
            {list(Math.round(value / scale)).map((i) => (
              <Bird
                key={i}
                x={144 + i * 24}
                y={90 + row * 44}
                species={species}
                scale={0.41}
              />
            ))}
          </g>
        </g>
      ))}
      <Label x={210} y={240} size={16}>
        {'least' in setup
          ? `Most: ${setup.most} · Least: ${setup.least} · More: ${setup.more}`
          : `Most: ${setup.most} · More: ${setup.more} · Total: ${setup.total}`}
      </Label>
    </>
  );
}
