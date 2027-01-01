import { MATERIALS, materialLabel } from '@studytomy/game-engine/raincoat-workshop';
import { mid } from '@studytomy/game-engine/words';
import { Label, ink, list, wasTested, type SceneProps } from '../scene-kit';
import { Room } from './backdrops';

const colour = (key: unknown) => MATERIALS[String(key)]?.colour ?? '#cccccc';
const absorbent = (key: unknown) => MATERIALS[String(key)]?.absorbent ?? false;

function Duck({
  x,
  y,
  coat,
  lining,
  length = 1,
  soggy,
}: {
  x: number;
  y: number;
  coat?: string;
  lining?: string;
  /** 1 just covers the duck; less leaves the tail bare, more trails behind. */
  length?: number;
  soggy?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse
        cx="0"
        cy="34"
        rx="52"
        ry="34"
        fill="#f7f3e3"
        stroke={ink}
        strokeWidth="3"
      />
      <g
        data-part="coat"
        transform={`translate(52 0) scale(${length} 1) translate(-52 0)`}
      >
        {coat && (
          <path
            d="M-52 30 Q0 -18 52 30 L44 62 Q0 76 -44 62 Z"
            fill={colour(coat)}
            stroke={ink}
            strokeWidth="3"
            vectorEffect="non-scaling-stroke"
            opacity={soggy ? 0.65 : 1}
          />
        )}
        {lining && lining !== 'none' && (
          <path
            d="M-44 58 Q0 72 44 58 L40 68 Q0 80 -40 68 Z"
            fill={colour(lining)}
            stroke={ink}
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
        )}
      </g>
      <circle
        cx="42"
        cy="-8"
        r="26"
        fill="#f7f3e3"
        stroke={ink}
        strokeWidth="3"
      />
      <path
        d="M64 -12 L92 -4 L64 6 Z"
        fill="#f28c28"
        stroke={ink}
        strokeWidth="3"
      />
      <circle cx="48" cy="-14" r="4" fill={ink} />
      <path
        d="M-18 68 L-18 82 M16 68 L16 82"
        stroke="#f28c28"
        strokeWidth="6"
      />
      {soggy &&
        list(5).map((i) => (
          <path
            key={i}
            d={`M${-36 + i * 18} 66 q6 10 0 15 q-6 -5 0 -15z`}
            fill="#2f86bd"
          />
        ))}
    </g>
  );
}

function Shower({
  x,
  tested,
  result,
}: {
  x: number;
  tested: boolean;
  result: string;
}) {
  return (
    <g>
      <rect
        x={x - 70}
        y="18"
        width="140"
        height="16"
        rx="8"
        fill="#7b8a94"
        stroke={ink}
        strokeWidth="3"
      />
      <Label x={x} y={14} size={15}>
        Shower tester
      </Label>
      {list(7).map((i) => (
        <path
          key={i}
          d={`M${x - 60 + i * 20} 40 l-6 26`}
          stroke="#2f86bd"
          strokeWidth="4"
          strokeLinecap="round"
          opacity={tested ? 1 : 0.35}
        />
      ))}
      {tested && (
        <Label x={x} y={248} size={16}>
          {result}
        </Label>
      )}
    </g>
  );
}

/** A frosty morning: the jumper is judged by warmth, not by rain. */
function Frost({
  x,
  tested,
  warm,
}: {
  x: number;
  tested: boolean;
  warm: boolean;
}) {
  return (
    <g>
      <Label x={x} y={26} size={15}>
        Frosty morning, no rain
      </Label>
      {list(8).map((i) => (
        <path
          key={i}
          transform={`translate(${x - 112 + i * 32} ${i % 2 ? 66 : 46})`}
          d="M-6 0h12M-3 -5l6 10M3 -5l-6 10"
          stroke="#5b9fc9"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      ))}
      {tested && (
        <>
          {warm &&
            [-1, 1].map((side) => (
              <path
                key={side}
                d={`M${x + side * 78 - 6} 176q-8 -10 0 -20t0 -20M${x + side * 78 + 8} 176q-8 -10 0 -20t0 -20`}
                fill="none"
                stroke="#d9702b"
                strokeWidth="4"
                strokeLinecap="round"
              />
            ))}
          <Label x={x} y={248} size={16}>
            {warm ? 'Traps warm air: cosy!' : 'Lets the warmth out: chilly!'}
          </Label>
        </>
      )}
    </g>
  );
}

/** After the bath: a towel should soak water up. */
function BathTime({
  x,
  tested,
  dries,
}: {
  x: number;
  tested: boolean;
  dries: boolean;
}) {
  const wet = !tested || !dries;
  return (
    <g>
      <Label x={x} y={30} size={15}>
        After the bath
      </Label>
      {wet &&
        list(6).map((i) => (
          <path
            key={i}
            d={`M${x - 82 + i * 20} ${i % 2 ? 76 : 88}q8 12 0 18q-8 -6 0 -18z`}
            fill="#2f86bd"
          />
        ))}
      {tested && (
        <Label x={x} y={248} size={16}>
          {dries ? 'Soaks the water up — dry!' : 'Pushes the water around!'}
        </Label>
      )}
    </g>
  );
}

function Swatches({
  options,
  chosen,
  onPick,
}: {
  options: string[];
  chosen: string;
  onPick: (value: string) => void;
}) {
  return (
    <g>
      <Label x={408} y={34} size={15}>
        Swatches
      </Label>
      {options.map((key, i) => (
        <g key={key}>
          <rect
            x="352"
            y={44 + i * 50}
            width="112"
            height="42"
            rx="8"
            fill={colour(key)}
            stroke={chosen === key ? '#b54708' : ink}
            strokeWidth={chosen === key ? 5 : 2}
          />
          <Label x={408} y={70 + i * 50} size={15}>
            {materialLabel(key)}
          </Label>
          <rect
            className="ls-game-touch"
            x="352"
            y={44 + i * 50}
            width="112"
            height="42"
            fill="transparent"
            onClick={() => onPick(key)}
          />
        </g>
      ))}
    </g>
  );
}

/** One plank on two blocks with its weights. Only wood is stiff enough to stay flat. */
function PlankTest({
  x,
  title,
  material,
  load,
  size,
  tested,
}: {
  x: number;
  title: string;
  material: unknown;
  load: number;
  size: number;
  tested: boolean;
}) {
  const half = size * 1.5;
  const bends = tested && load > 0 && material !== 'wood';
  // The middle of the plank goes down by half of this.
  const sag = bends ? 56 : 0;
  return (
    <g>
      <Label x={x} y={32} size={17}>
        {title}
      </Label>
      {[-1, 1].map((side) => (
        <rect
          key={side}
          x={x + side * (half - 9) - 9}
          y="112"
          width="18"
          height="42"
          rx="3"
          fill="#8d8478"
          stroke={ink}
          strokeWidth="2.5"
        />
      ))}
      <path
        d={`M${x - half} 106 Q${x} ${106 + sag} ${x + half} 106`}
        fill="none"
        stroke={ink}
        strokeWidth="15"
      />
      <path
        d={`M${x - half + 2.5} 106 Q${x} ${106 + sag} ${x + half - 2.5} 106`}
        fill="none"
        stroke={colour(material)}
        strokeWidth="10"
      />
      {/* One block for each kilogram, stacked over the middle. */}
      <g data-count="weight">
        {list(load).map((i) => (
          <rect
            key={i}
            x={x - 13}
            y={86 + sag / 2 - i * 10.5}
            width="26"
            height="9"
            rx="2"
            fill="#4b5a66"
          />
        ))}
      </g>
      <Label x={x} y={176} size={16}>
        {materialLabel(material)}
      </Label>
      <Label x={x} y={198} size={15}>
        {`${load} kg on ${size} cm`}
      </Label>
      {tested && load > 0 && (
        <Label x={x} y={224} size={16}>
          {bends ? 'It bends!' : 'It stays flat'}
        </Label>
      )}
    </g>
  );
}

export function Scene({ level, setup, outcome, onSet }: SceneProps) {
  const tested = wasTested(outcome);
  const bg = (
    <>
      <Room look="workshop" floor={216} furnished={false} />
    </>
  );

  if (level.goal.amountUnit === ' kg')
    return (
      <>
        {bg}
        <PlankTest
          x={128}
          title="Tray A"
          material={level.goal.trayA}
          load={Number(level.solution.amount)}
          size={Number(level.solution.size)}
          tested={tested}
        />
        <PlankTest
          x={352}
          title="Tray B"
          material={setup.material}
          load={Number(setup.amount)}
          size={Number(setup.size)}
          tested={tested}
        />
      </>
    );

  if (level.mode === 'test' || level.mode === 'final') {
    const tray = (
      x: number,
      title: string,
      material: unknown,
      amount: number,
      unit: string,
      size: number,
    ) => {
      // Four units for each centimetre, so a 10 cm square is half a 20 cm one.
      const side = size * 4;
      const wet = tested && amount > 0;
      const drops = Math.min(8, Math.round(amount / 5));
      const gap = Math.min(14, side / Math.max(1, drops));
      return (
        <g key={title}>
          <Label x={x} y={40} size={17}>
            {title}
          </Label>
          <rect
            x={x - 78}
            y="54"
            width="156"
            height="96"
            rx="10"
            fill="#fff"
            stroke={ink}
            strokeWidth="3"
          />
          <rect
            data-part="square"
            x={x - side / 2}
            y={102 - side / 2}
            width={side}
            height={side}
            rx={3}
            fill={colour(material)}
            stroke={ink}
            strokeWidth="3"
            opacity={wet && absorbent(material) ? 0.6 : 1}
          />
          {list(drops).map((i) => (
            <path
              key={i}
              d={`M${x + (i - (drops - 1) / 2) * gap} 94 q6 10 0 15 q-6 -5 0 -15z`}
              fill="#2f86bd"
            />
          ))}
          <Label x={x} y={170} size={16}>
            {materialLabel(material)}
          </Label>
          <Label x={x} y={194} size={16}>
            {`${amount}${unit}`}
          </Label>
          {tested && (
            <Label x={x} y={218} size={15}>
              {!wet
                ? 'No water added'
                : absorbent(material)
                  ? 'Soaked up'
                  : 'Runs off'}
            </Label>
          )}
        </g>
      );
    };
    const unit = String(level.goal.amountUnit ?? ' ml');
    return (
      <>
        {bg}
        {tray(
          128,
          'Tray A',
          level.goal.trayA,
          Number(level.solution.amount),
          unit,
          Number(level.goal.fixedSize ?? level.solution.size),
        )}
        {tray(
          352,
          'Tray B',
          setup.material,
          Number(setup.amount),
          unit,
          Number(level.goal.fixedSize ?? setup.size),
        )}
        {level.mode === 'test' && (
          <Label x={240} y={240} size={16}>
            {`Tray B size: ${setup.size} cm across`}
          </Label>
        )}
        {level.mode === 'final' && (
          <g>
            <path
              d="M190 238 Q240 196 290 238 Q265 224 240 238 Q215 224 190 238Z"
              fill={colour(setup.winner)}
              stroke={ink}
              strokeWidth="3"
            />
            <path d="M240 216 V248" stroke={ink} strokeWidth="5" />
            <Label x={240} y={24} size={15}>
              {`Umbrella: ${materialLabel(setup.winner)}`}
            </Label>
          </g>
        )}
      </>
    );
  }

  const job = String(level.goal.job ?? '');
  const mainMaterial = level.mode === 'improve' ? setup.part1 : setup.material;
  const options = String(
    level.mode === 'improve' ? level.goal.mats1 : level.goal.mats,
  ).split(',');
  const pickKey = level.mode === 'improve' ? 'part1' : 'material';
  const through = absorbent(mainMaterial);

  // How long this one is, compared with the length that just fits.
  const chosen = Number(setup.size ?? setup.qty);
  const fit = chosen / Number(level.solution.size ?? level.solution.qty);
  const bends = mainMaterial !== 'wood' && mainMaterial !== 'metal';
  // The bridge plank, 3 units for each centimetre.
  const half = Number(setup.size) * 1.5;
  const sags = tested && bends && Number(setup.size) >= 80;

  // What the shower shows: the first thing that would go wrong in real rain.
  const weak = level.goal.part2Job === 'strong' && setup.part2 !== 'wood';
  const chilly = level.goal.part2Job === 'warm' && setup.part2 !== 'wool';
  const flops = tested && weak;
  const stiff = job === 'coat' && mainMaterial === 'glass';
  const soaked = tested && (through || weak || fit < 1);
  const result = through
    ? 'Water soaks through!'
    : stiff
      ? 'Dry, but too stiff!'
      : weak
        ? job === 'shelter'
          ? 'The supports bend!'
          : 'The handle bends!'
        : fit < 1
          ? 'Too small: rain gets in!'
          : chilly
            ? 'Dry, but chilly!'
            : fit > 1
              ? 'Dry, but too big!'
              : 'Water runs off — dry!';
  return (
    <>
      {bg}
      <Swatches
        options={options}
        chosen={String(mainMaterial)}
        onPick={(value) => onSet(pickKey, value)}
      />
      {job === 'window' ? (
        <g>
          {/* The opening is 40 cm across, at 3.5 units for each centimetre. */}
          <rect
            x="86"
            y="54"
            width="168"
            height="146"
            fill="#8a5a33"
            stroke={ink}
            strokeWidth="4"
          />
          <rect x="100" y="68" width="140" height="118" fill="#dff1fb" />
          <circle cx="146" cy="104" r="18" fill="#ffc933" />
          <path d="M100 186v-22q36-22 72-6t68-4v32z" fill="#8fbf6a" />
          <rect
            data-part="opening"
            x="100"
            y="68"
            width="140"
            height="118"
            fill="none"
            stroke={ink}
            strokeWidth="2"
          />
          <rect
            data-part="pane"
            x={170 - Number(setup.size) * 1.75}
            y="68"
            width={Number(setup.size) * 3.5}
            height="118"
            fill={colour(mainMaterial)}
            stroke={ink}
            strokeWidth="3"
            opacity={mainMaterial === 'glass' ? 0.45 : 1}
          />
          <Label x={170} y={232} size={16}>
            {`${materialLabel(mainMaterial)} pane, ${setup.size} cm`}
          </Label>
        </g>
      ) : job === 'bridge plank' ? (
        <g>
          {/* Stream and plank share one scale: 3 units for each centimetre. */}
          <path
            d="M8 176h52v52H8zM300 176h46v52h-46z"
            fill="#8fbf6a"
            stroke={ink}
            strokeWidth="2"
          />
          <rect
            data-part="stream"
            x="60"
            y="184"
            width="240"
            height="44"
            fill="#7fc4e8"
          />
          <Label x={180} y={248} size={15}>
            Stream, 80 cm wide
          </Label>
          <g
            transform={Number(setup.size) < 80 ? 'translate(0 18)' : undefined}
          >
            {sags ? (
              <g data-part="sagging-plank" fill="none">
                {[ink, colour(mainMaterial)].map((stroke, layer) => (
                  <path
                    key={stroke}
                    d={`M${180 - half} 166Q180 230 ${180 + half} 166`}
                    stroke={stroke}
                    strokeWidth={layer ? 14 : 20}
                    strokeLinecap="round"
                  />
                ))}
              </g>
            ) : (
              <rect
                data-part="plank"
                x={180 - half}
                y="158"
                width={half * 2}
                height="18"
                rx="6"
                fill={colour(mainMaterial)}
                stroke={ink}
                strokeWidth="3"
              />
            )}
            <g transform={`translate(176 ${sags ? 122 : 92}) scale(0.8)`}>
              <Duck
                x={0}
                y={0}
                soggy={tested && (bends || Number(setup.size) < 80)}
              />
            </g>
          </g>
          <Label x={180} y={44} size={16}>
            {`${materialLabel(mainMaterial)} plank, ${setup.size} cm`}
          </Label>
        </g>
      ) : job === 'shelter' ? (
        <g>
          <Shower x={144} tested={tested} result={result} />
          {[66, 208].map((left, side) =>
            flops ? (
              <g key={left} data-part="bent" fill="none">
                {[ink, colour(setup.part2)].map((stroke, layer) => (
                  <path
                    key={stroke}
                    d={`M${left + 7} ${side ? 118 : 106}q${side ? 26 : -26} ${side ? 38 : 44} 0 ${side ? 74 : 86}`}
                    stroke={stroke}
                    strokeWidth={layer ? 11 : 17}
                  />
                ))}
              </g>
            ) : (
              <rect
                key={left}
                x={left}
                y="108"
                width="14"
                height="86"
                fill={colour(setup.part2)}
                stroke={ink}
                strokeWidth="3"
              />
            ),
          )}
          <g transform={flops ? 'rotate(4.5 73 100)' : undefined}>
            {list(Number(setup.qty)).map((i) => (
              <rect
                key={i}
                x={60 + i * 57}
                y="92"
                width="54"
                height="16"
                rx="6"
                fill={colour(mainMaterial)}
                stroke={ink}
                strokeWidth="3"
              />
            ))}
          </g>
          {/* Small enough to stand under the roof. */}
          <g transform="translate(136 146) scale(0.75)">
            <Duck x={0} y={0} soggy={soaked} />
          </g>
          <Label x={144} y={222} size={15}>
            {`${setup.qty} panels, ${mid(materialLabel(setup.part2))} supports`}
          </Label>
        </g>
      ) : job === 'umbrella' ? (
        <g>
          <Shower x={170} tested={tested} result={result} />
          <g transform="translate(17 8.6) scale(0.9)">
            <g
              data-part="cover"
              transform={`${flops ? 'rotate(9 170 88) ' : ''}translate(170 0) scale(${fit} 1) translate(-170 0)`}
            >
              <path
                d="M60 128 Q170 48 280 128 Q225 104 170 128 Q115 104 60 128Z"
                fill={colour(mainMaterial)}
                stroke={ink}
                strokeWidth="4"
                vectorEffect="non-scaling-stroke"
                opacity={tested && through ? 0.65 : 1}
              />
            </g>
            <g data-part={flops ? 'bent' : undefined} fill="none">
              {[ink, colour(setup.part2)].map((stroke, layer) => (
                <path
                  key={stroke}
                  d={flops ? 'M170 88 Q122 124 108 200' : 'M170 88 V196'}
                  stroke={stroke}
                  strokeWidth={layer ? 9 : 14}
                />
              ))}
            </g>
            <Duck x={170} y={140} soggy={soaked} />
          </g>
          <Label x={170} y={224} size={15}>
            {`${materialLabel(mainMaterial)} cover, ${chosen} cm across`}
          </Label>
        </g>
      ) : (
        <g>
          {job === 'jumper' ? (
            <Frost x={170} tested={tested} warm={mainMaterial === 'wool'} />
          ) : job === 'towel' ? (
            <BathTime x={170} tested={tested} dries={through} />
          ) : (
            <Shower x={170} tested={tested} result={result} />
          )}
          <Duck
            x={170}
            y={118}
            coat={String(mainMaterial)}
            length={fit}
            lining={level.mode === 'improve' ? String(setup.part2) : undefined}
            soggy={soaked && job !== 'jumper' && job !== 'towel'}
          />
          <Label x={170} y={222} size={15}>
            {level.mode === 'improve'
              ? `${materialLabel(mainMaterial)}, ${setup.part2 === 'none' ? 'no' : mid(materialLabel(setup.part2))} lining, ${chosen} cm`
              : `${materialLabel(mainMaterial)} ${job}, ${setup.size} cm`}
          </Label>
        </g>
      )}
    </>
  );
}
