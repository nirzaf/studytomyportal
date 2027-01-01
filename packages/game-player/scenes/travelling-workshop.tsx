import { Room } from './backdrops';
import { place, stick, type V3 } from './grade7-props';
import type { ReactNode } from 'react';
import {
  KEY_STEPS,
  MATERIALS,
  MATERIAL_COLOURS,
  OBJECT_NAMES,
  keyEnd,
  pairsOf,
} from '@studytomy/game-engine/travelling-workshop';
import type { Model3D, Solid } from '../three-d/model';
import {
  Label,
  Lines,
  ink,
  list,
  wasTested,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';

const wall = '#fdf3e1';

function Cart({ children }: { children?: ReactNode }) {
  return (
    <>
      <rect width="480" height="260" fill={wall} />
      <rect
        x="20"
        y="30"
        width="440"
        height="180"
        rx="16"
        fill="#f6d7a7"
        stroke="#8a5a2b"
        strokeWidth="5"
      />
      <ellipse cx="240" cy="244" rx="208" ry="8" fill="#784d24" opacity=".14" />
      <path d="M24 206H456v11H24z" fill="#713e32" />
      {[90, 390].map((x) => (
        <g key={x} transform={`translate(${x} 222)`}>
          <circle r="24" fill="#264053" />
          <circle r="17" fill="#be6340" stroke="#f1af51" strokeWidth="3" />
          <path
            d="M-16 0H16M0-16V16M-11-11L11 11M11-11L-11 11"
            stroke="#ffdb8d"
            strokeWidth="3"
          />
          <circle r="6" fill="#264053" />
        </g>
      ))}
      {list(12).map((i) => (
        <path
          key={i}
          d={`M${12 + i * 38} 30l8-23h36l-6 23a19 13 0 0 1-38 0`}
          fill={i % 2 ? '#fff6d8' : '#bd453b'}
          stroke="#8c4735"
          strokeWidth="1.4"
        />
      ))}
      <g transform="translate(240 230)" stroke={ink} strokeWidth="2">
        <path d="M0-11v-11" />
        <circle cy="-21" r="4" fill="#ffbc36" />
        <rect x="-25" y="-14" width="50" height="31" rx="11" fill="#2caeaa" />
        <rect x="-19" y="-10" width="38" height="22" rx="8" fill={ink} />
        {[-9, 9].map((x) => (
          <circle key={x} cx={x} cy="-2" r="3" fill="#b8fff8" stroke="none" />
        ))}
        <path d="M-4 4q4 5 8 0" stroke="#fff" fill="none" />
        {[-31, 31].map((x) => (
          <circle key={x} cx={x} r="6" fill="#ffc351" />
        ))}
      </g>
      {children}
    </>
  );
}

/** A small swatch that shows a material by its look, not only its colour. */
/** What makes each box on the shelf look like its own material. */
function BoxFace({ id, x, y }: { id: string; x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} fill="none">
      {id === 'carton' && (
        <>
          <path d="M34 2h12v24l-3-3-3 3-3-3-3 3z" fill="#e8d3b0" />
          <path d="M2 14H78" stroke="#9c7a4c" strokeWidth="1.5" />
          <path
            d="M60 48V38M56 42l4-5 4 5M70 48V38M66 42l4-5 4 5"
            stroke="#8a6a3f"
            strokeWidth="2"
          />
        </>
      )}
      {id === 'plastic' && (
        <>
          <path
            d="M-3 0H83V9H-3z"
            fill="#7fb0ee"
            stroke={ink}
            strokeWidth="1.5"
          />
          <rect x="28" y="20" width="24" height="8" rx="4" fill="#214f96" />
          <path
            d="M9 18V48"
            stroke="#a9cbf5"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </>
      )}
      {id === 'grey' && (
        <>
          <path d="M2 14H78" stroke="#66727e" strokeWidth="2" />
          <rect
            x="33"
            y="10"
            width="14"
            height="12"
            rx="2"
            fill="#dfe5ea"
            stroke="#66727e"
          />
          <path
            d="M10 48L26 24M20 48L36 30"
            stroke="#c9d1d8"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </>
      )}
      {id === 'crate' && (
        <>
          <path
            d="M2 15H78M2 29H78M2 43H78"
            stroke="#6b4a32"
            strokeWidth="2.5"
          />
          <path
            d="M2 2h9v52H2zM69 2h9v52h-9z"
            fill="#c89256"
            stroke="#6b4a32"
            strokeWidth="1.5"
          />
          <path
            d="M6.500 9v.1M6.500 47v.1M73.500 9v.1M73.500 47v.1"
            stroke={ink}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </>
      )}
    </g>
  );
}

function Swatch({
  material,
  x,
  y,
  w = 60,
  h = 40,
}: {
  material: string;
  x: number;
  y: number;
  w?: number;
  h?: number;
}) {
  const fill = MATERIAL_COLOURS[material] ?? '#ccc';
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        width={w}
        height={h}
        rx="6"
        fill={fill}
        stroke={ink}
        strokeWidth="2"
        opacity={material === 'glass' ? 0.6 : 1}
      />
      {material === 'wood' &&
        list(3).map((i) => (
          <path
            key={i}
            d={`M4 ${((i + 1) * h) / 4}q${w / 2} -6 ${w - 8} 0`}
            stroke="#6b4a32"
            fill="none"
          />
        ))}
      {material === 'fabric' &&
        list(4).map((i) => (
          <line
            key={i}
            x1={i * 15 + 6}
            y1="0"
            x2={i * 15 + 6}
            y2={h}
            stroke="#fff"
            opacity="0.6"
          />
        ))}
      {material === 'metal' && (
        <path
          d={`M6 6L${w - 20} ${h - 6}`}
          stroke="#fff"
          strokeWidth="4"
          opacity="0.8"
        />
      )}
      {material === 'stone' &&
        list(4).map((i) => (
          <circle
            key={i}
            cx={10 + i * 13}
            cy={12 + (i % 2) * 14}
            r="3"
            fill="#6b6b6b"
          />
        ))}
      {material === 'glass' && (
        <path d={`M8 ${h - 8}L20 8`} stroke="#fff" strokeWidth="3" />
      )}
    </g>
  );
}

const outlines: Record<string, string> = {
  bucket: 'M-32-15h64l-8 44q-24 9-48 0z',
  tower: 'M-28 34v-47l-7-6v-15h12v9h9v-9h9v9H5v-9h9v9h9v-9h12v15l-7 6v47z',
  scarf: 'M-30-26q35 9 53-4l8 20-13 11 11 30-23 5-10-31-27 7z',
  spade: 'M-13-35h26v11l-9 9V5h16v13L0 36l-20-18V5h16v-20l-9-9z',
};
function Exhibit({ object, material }: { object: string; material?: string }) {
  const fill = material
    ? MATERIAL_COLOURS[material]
    : ((
        {
          toy: '#419953',
          scarf: '#428bd3',
          spade: '#428bd3',
          pebble: '#c5b8ac',
        } as Record<string, string>
      )[object] ?? '#aebccb');
  return (
    <g
      stroke={ink}
      strokeWidth="2.5"
      fill={fill}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {outlines[object] && <path d={outlines[object]} />}
      {(object === 'cutlery' || object === 'spoon') && (
        <g transform={object === 'spoon' ? '' : 'translate(-16 0)'}>
          <rect x="-5" y="-10" width="10" height="47" rx="5" />
          <ellipse cy="-17" rx="13" ry="19" />
          <path
            d="M-8-15q0-11 7-15"
            fill="none"
            stroke="white"
            strokeWidth="4"
          />
          {object === 'cutlery' && (
            <path d="M18-35h5v17h6v-17h5v17h6v-17h5v23l-8 7v36q-5 11-11 0v-36l-8-7z" />
          )}
        </g>
      )}
      {object === 'bucket' && (
        <>
          <path d="M-32-15q5-49 64 0" fill="none" strokeWidth="5" />
          <ellipse cy="-15" rx="33" ry="8" />
          <path d="M-19-1l4 23" stroke="#fff" strokeWidth="4" />
        </>
      )}
      {(object === 'fence' || object === 'shelf') && (
        <>
          {[-15, 16].map((y) => (
            <rect key={y} x="-45" y={y} width="90" height="9" />
          ))}
          {(object === 'fence' ? [-33, -11, 11, 33] : [-37, 37]).map((x) => (
            <g key={x} transform={`translate(${x} 0)`}>
              <path d="M-7 33v-57l7-8 7 8v57z" />
              <circle cy="-11" r="1" />
              <circle cy="20" r="1" />
            </g>
          ))}
        </>
      )}
      {object === 'tower' && (
        <>
          <path d="M-11 34V13a11 11 0 0 1 22 0v21z" fill="#584338" />
          <path d="M-27-11h54M-27-1h54M-16-11v9M9-11v9" fill="none" />
        </>
      )}
      {object === 'window' && (
        <>
          <rect x="-31" y="-34" width="62" height="68" rx="3" />
          <path d="M-31 0h62M0-34v68" strokeWidth="5" />
          <path d="M-24-12l12-13M8 20l10-11" stroke="#fff" strokeWidth="5" />
        </>
      )}
      {(object === 'curtain' || object === 'headscarf') && (
        <>
          {list(6).map((i) => (
            <rect
              key={i}
              x={-36 + i * 12}
              y="-27"
              width="14"
              height="63"
              rx="6"
            />
          ))}
          <path d="M-43-27h86" strokeWidth="6" />
        </>
      )}
      {object === 'toy' && (
        <>
          {[-20, 20].map((x) => (
            <circle key={x} cx={x} cy="-19" r="13" />
          ))}
          <ellipse cy="19" rx="20" ry="17" />
          <circle cy="-6" r="24" />
          <ellipse cy="2" rx="12" ry="8" fill="#f9e2a1" />
          <path d="M-9-10h2M8-10h2M-2 0h4" strokeWidth="5" />
        </>
      )}
      {object === 'pebble' && <ellipse cy="2" rx="35" ry="21" />}
      {object === 'ring' && (
        <circle r="24" fill="none" stroke={fill} strokeWidth="13" />
      )}
      {object === 'scourer' &&
        list(6).map((i) => (
          <ellipse
            key={i}
            rx="34"
            ry="13"
            transform={`rotate(${30 * i})`}
            fill="none"
            stroke="#536777"
            strokeWidth="5"
          />
        ))}
    </g>
  );
}

export function Scene({ level, setup, outcome }: SceneProps) {
  const tested = wasTested(outcome);
  const { mode, goal } = level;

  if (mode === 'shelf') {
    const boxes: [string, string, string][] = [
      ['carton', 'Carton', '#c9a676'],
      ['plastic', 'Plastic tub', '#3a7bd5'],
      ['grey', 'Grey box', '#9aa5b1'],
      ['crate', 'Crate', '#b07a43'],
    ];
    return (
      <Cart>
        {boxes.map(([id, name, colour], i) => (
          <g key={id}>
            <rect
              x={40 + i * 104}
              y="60"
              width="80"
              height="56"
              fill={colour}
              stroke={setup.box === id ? '#b54708' : ink}
              strokeWidth={setup.box === id ? 4 : 1.5}
            />
            <BoxFace id={id} x={40 + i * 104} y={60} />
            <Label x={80 + i * 104} y={134} size={12}>
              {name}
            </Label>
          </g>
        ))}
        <rect x="60" y="170" width="16" height="34" fill="#6b4a32" />
        <rect x="400" y="170" width="16" height="34" fill="#6b4a32" />
        {setup.piece === 'board' && (
          <Swatch material="wood" x={60} y={169} w={356} h={16} />
        )}
        {setup.piece === 'log' && (
          <g transform="translate(0 29)" stroke="#4f3319" strokeWidth="2">
            <path
              d="M186 144H290a9 16 0 0 1 0 32H186z"
              fill="#8a5a2b"
              strokeLinejoin="round"
            />
            <path
              d="M206 152h36M222 166h44M256 154h24"
              stroke="#5b3a1c"
              fill="none"
            />
            <ellipse cx="186" cy="160" rx="9" ry="16" fill="#e2b981" />
            <ellipse cx="186" cy="160" rx="4.5" ry="8" fill="none" />
          </g>
        )}
        {setup.piece === 'bark' && (
          <path
            d="M190 200q40 -14 90 0"
            stroke="#5a3a20"
            strokeWidth="8"
            fill="none"
          />
        )}
        {tested && setup.piece === 'board' && (
          <rect
            x="200"
            y="141"
            width="70"
            height="28"
            fill={boxes.find(([id]) => id === setup.box)?.[2]}
            stroke={ink}
          />
        )}
      </Cart>
    );
  }

  if (mode === 'window') {
    const pane = String(setup.pane);
    return (
      <Cart>
        <rect
          x="150"
          y="50"
          width="180"
          height="130"
          fill="#fff"
          stroke="#8a5a2b"
          strokeWidth="8"
        />
        {pane === 'glass' ? (
          <g>
            <rect x="154" y="54" width="172" height="122" fill="#c1e9f1" />
            <path d="M154 152l49-52 30 30 50-40 43 51v35H154" fill="#6fb9ac" />
            <g
              transform="translate(231 116)"
              stroke="#565561"
              strokeWidth="2"
              fill="#fff4dd"
            >
              <path d="M44 12q36 7 29-21t-11 6" strokeWidth="5" fill="none" />
              <ellipse cx="20" cy="13" rx="36" ry="19" />
              {[-10, 5, 33, 45].map((x) => (
                <rect key={x} x={x} y="16" width="11" height="24" rx="4" />
              ))}
              <path
                d="M-20-47q17-10 26 9q19 1 14 19q11 19-10 25q-9 24-30 10q-22 9-27-9q-22-14-7-32q-2-22 20-16z"
                fill="#c1b5ab"
              />
              <circle cx="-20" cy="-16" r="23" />
              <path d="M-32-12q11 17 22 0" fill="none" />
              <path d="M-24-13h8l-4 5z" fill="#574750" />
              {[-29, -12].map((x) => (
                <circle key={x} cx={x} cy="-21" r="2.5" fill="#384159" />
              ))}
            </g>
            <rect
              x="171"
              y="157"
              width="138"
              height="18"
              rx="4"
              fill="#f6eee2"
            />
            <Label x={240} y={170} size={12}>
              Marble lion
            </Label>
            <path
              d="M159 95l34-38M278 119l42-48M305 113l15-17"
              stroke="white"
              strokeWidth="5"
              opacity=".86"
            />
          </g>
        ) : (
          <Swatch material={pane} x={154} y={54} w={172} h={122} />
        )}
        {tested && (
          <Label x={240} y={194} size={13}>
            {pane === 'glass' ? 'Light passes through' : 'The lion is hidden'}
          </Label>
        )}
      </Cart>
    );
  }

  if (mode === 'curtain') {
    const fabric = setup.hang === 'fabric';
    return (
      <Cart>
        <line
          x1="60"
          y1="50"
          x2="420"
          y2="50"
          stroke="#6b4a32"
          strokeWidth="6"
        />
        {fabric ? (
          list(8).map((i) => (
            <path
              key={i}
              d={`M${70 + i * 22} 52q11 70 0 140`}
              stroke="#c2185b"
              strokeWidth="10"
              fill="none"
              opacity={tested ? 0.9 : 0.6}
            />
          ))
        ) : (
          <rect
            x="70"
            y="52"
            width="170"
            height="140"
            fill="#c9a676"
            stroke={ink}
          />
        )}
        <g transform="translate(340 88)">
          {[-38, 38].map((x, i) => (
            <g key={x} transform={`translate(${x} 0)`}>
              {i ? (
                <>
                  <circle r="25" stroke={ink} fill="#e2dae0" />
                  {[-45, -16, 15, 45].map((a) => (
                    <ellipse
                      key={a}
                      rx="21"
                      ry="8"
                      transform={`rotate(${a})`}
                      fill="none"
                      stroke="#8e8191"
                      strokeWidth="2"
                    />
                  ))}
                </>
              ) : (
                <>
                  <path
                    d="M0 25q-19 5-22-24l22 10 22-10q-3 29-22 24z"
                    fill="#6a8d41"
                  />
                  {[
                    [-12, 0],
                    [12, 0],
                    [0, -11],
                  ].map(([cx, cy]) => (
                    <circle
                      key={cx}
                      cx={cx}
                      cy={cy}
                      r="14"
                      stroke="#917d60"
                      fill="#fff"
                    />
                  ))}
                </>
              )}
            </g>
          ))}
          <Label
            x={0}
            y={54}
            size={14}
          >{`Cotton: ${String(setup.cotton)}`}</Label>
          <Label
            x={0}
            y={81}
            size={14}
          >{`Wool: ${setup.wool === 'animals' ? 'sheep, goats' : String(setup.wool)}`}</Label>
        </g>
      </Cart>
    );
  }

  if (mode === 'step') {
    const ridged = setup.top === 'ridged';
    const slide = tested ? (ridged ? 1 : 3) : 0;
    return (
      <Cart>
        <rect
          x="60"
          y="150"
          width="360"
          height="20"
          fill="#3a7bd5"
          stroke={ink}
        />
        {ridged &&
          list(18).map((i) => (
            <rect
              key={i}
              x={64 + i * 20}
              y="144"
              width="8"
              height="6"
              fill="#2a5ea5"
            />
          ))}
        {/* The toe of the sole is the point read against the marks. */}
        <g
          transform={`translate(${100 + slide * 70} 142)`}
          stroke={ink}
          strokeWidth="2"
          strokeLinejoin="round"
        >
          <path
            d="M2-8Q4-19 20-22L36-30Q40-43 44-45L68-47Q72-46 71-38V-8z"
            fill="#e8772e"
          />
          <path d="M2-8Q3-17 16-20Q20-14 19-8z" fill="#fff0d6" />
          <path d="M59-46Q56-26 71-24" fill="none" stroke="#fff0d6" />
          <path
            d="M26-24l7 7M32-28l7 7M37-34l8 6"
            stroke="#fff"
            strokeWidth="2.5"
            fill="none"
          />
          <path d="M0-8H72V-3Q72 0 69 0H4Q0 0 0-4z" fill="#fff" />
        </g>
        {[1, 2, 3].map((n) => (
          <g key={n}>
            <line
              x1={100 + n * 70}
              y1="176"
              x2={100 + n * 70}
              y2="188"
              stroke={ink}
            />
            <Label x={100 + n * 70} y={202} size={11}>
              {String(n)}
            </Label>
          </g>
        ))}
        <Label x={240} y={60} size={14}>
          {ridged ? 'Ridged top' : 'Smooth top'}
        </Label>
        {tested && (
          <Label
            x={240}
            y={84}
            size={13}
          >{`The shoe slid ${slide} mark${slide === 1 ? '' : 's'}`}</Label>
        )}
      </Cart>
    );
  }

  if (mode === 'tool') {
    const spanner = setup.pick === 'spanner';
    return (
      <Cart>
        {/* A nut on a wooden block, held by the jaws of the tool. */}
        <rect
          x="82"
          y="92"
          width="116"
          height="82"
          rx="6"
          fill="#d3a06a"
          stroke="#8a5a2b"
          strokeWidth="2"
        />
        <path
          d="M90 108q30 6 60 0t42 2M88 160q34-6 62 0t42-2"
          stroke="#a8743f"
          strokeWidth="1.6"
          fill="none"
        />
        <g
          transform={spanner && tested ? 'rotate(-8 140 126)' : undefined}
          stroke={ink}
          strokeWidth="2.5"
          strokeLinejoin="round"
        >
          <polygon
            points="126,112 154,112 164,126 154,140 126,140 116,126"
            fill="#f0b63a"
          />
          <circle cx="140" cy="126" r="8" fill="#8d9aa6" />
          {spanner ? (
            <>
              <path
                d="M126 108H154L166 126 154 144H126Q134 158 154 158Q170 156 178 136H330a17 17 0 1 0 0-20H178Q170 96 154 94Q134 94 126 108z"
                fill="#9fb1bf"
              />
              <circle cx="344" cy="126" r="8" fill="#f6d7a7" />
              <path
                d="M186 122H318"
                stroke="#dbe5ec"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </>
          ) : (
            <path
              d={
                tested
                  ? 'M126 106H154L168 122Q196 152 224 132T282 122T344 146L338 158Q300 134 276 140T214 152Q180 154 166 138L154 146H126L118 134L132 138H152L160 126L152 114H132L118 118z'
                  : 'M126 106H154L168 118H344V134H168L154 146H126L118 134L132 138H152L160 126L152 114H132L118 118z'
              }
              fill="#e4eaee"
            />
          )}
        </g>
        {!spanner && (
          <path
            d={
              tested
                ? 'M186 142l12-6M214 146l8-10M246 130l6 8M284 128l-4 9M314 134l-6 9'
                : 'M184 121l8 10M214 121l-6 10M244 121l8 10M278 121l-6 10M310 121l8 10'
            }
            stroke="#a9b6bf"
            strokeWidth="2"
          />
        )}
        <Label x={240} y={60} size={14}>
          {spanner ? 'Metal spanner' : 'Foil shape'}
        </Label>
        {tested && (
          <Label x={240} y={190} size={13}>
            {spanner ? 'It kept its shape' : 'The foil bent'}
          </Label>
        )}
      </Cart>
    );
  }

  if (mode === 'venn') {
    const objects = pairsOf(goal.items).map(([object]) => object);
    return (
      <>
        <Room look="workshop" floor={260} furnished={false} />
        {[137, 343].map((x, i) => (
          <Label key={x} x={x} y={24} size={15}>
            {String(i ? goal.b : goal.a)}
          </Label>
        ))}
        {[173, 307].map((x, i) => (
          <ellipse
            key={x}
            cx={x}
            cy="112"
            rx="158"
            ry="82"
            fill={i ? '#68bce3' : '#ee8d9e'}
            fillOpacity=".38"
            stroke={i ? '#236886' : '#a64452'}
            strokeWidth="2"
          />
        ))}
        {objects.map((object) => {
          const place = setup[object],
            group = objects.filter((o) => setup[o] === place);
          const offset = group.indexOf(object) - (group.length - 1) / 2;
          const x =
            place === 'a'
              ? 99
              : place === 'b'
                ? 381
                : 240 + (place === 'neither' ? offset * 144 : 0);
          const y = place === 'neither' ? 224 : 112 + offset * 42;
          return (
            <g key={object} transform={`translate(${x} ${y})`}>
              <rect
                x="-56"
                y="-20"
                width="112"
                height="40"
                rx="9"
                fill="#fff9ee"
                stroke="#805e4c"
              />
              <g transform="translate(0 -7) scale(.34)">
                <Exhibit object={object} />
              </g>
              <Label x={0} y={15} size={12}>
                {OBJECT_NAMES[object]}
              </Label>
            </g>
          );
        })}
      </>
    );
  }

  if (mode === 'key') {
    const end = keyEnd(setup);
    return (
      <>
        <Room look="workshop" floor={260} furnished={false} />
        <g transform="translate(60 106) scale(1.38)">
          <Exhibit object="spoon" material="metal" />
        </g>
        <Label x={60} y={176} size={12}>
          {OBJECT_NAMES[String(goal.object)]}
        </Label>
        {KEY_STEPS.map(({ key, ask }, i) => (
          <g key={key} transform={`translate(${105 + i * 110} ${40 + i * 50})`}>
            <rect
              width="140"
              height="40"
              rx="8"
              fill="#fff"
              stroke={setup[key] === 'yes' ? '#b54708' : ink}
            />
            <Lines x={70} y={17} text={ask} size={11} width={22} />
          </g>
        ))}
        <Swatch material={end} x={380} y={200} w={80} h={40} />
        <Label x={300} y={226} size={14}>{`Key says: ${MATERIALS[end]}`}</Label>
      </>
    );
  }

  const objects = pairsOf(goal.items);
  return (
    <Cart>
      {objects.map(([object], i) => (
        <g key={object}>
          <g transform={`translate(${110 + i * 135} 103)`}>
            <rect
              x="-55"
              y="-48"
              width="110"
              height="94"
              rx="10"
              fill="#fff4d9"
              stroke="#bf8551"
            />
            <Exhibit object={object} material={String(setup[object])} />
          </g>
          <Lines
            x={110 + i * 135}
            y={164}
            text={OBJECT_NAMES[object]}
            size={13}
            width={14}
          />
          <Label x={110 + i * 135} y={196} size={12}>
            {MATERIALS[String(setup[object])]}
          </Label>
        </g>
      ))}
    </Cart>
  );
}

const block = (
  at: Solid['at'],
  size: Solid['size'],
  material: string,
  extra: Partial<Solid> = {},
): Solid => ({
  shape: 'box',
  at,
  size,
  color: MATERIAL_COLOURS[material] ?? material,
  metal: material === 'metal',
  clear: material === 'glass' ? 0.6 : 0,
  ...extra,
});

const round = (
  at: V3,
  size: V3,
  material: string,
  extra: Partial<Solid> = {},
): Solid => block(at, size, material, { shape: 'sphere', ...extra });
const metal = '#53677a';
function exhibit(object: string, m: string): Solid[] {
  switch (object) {
    case 'cutlery':
      return [
        ...place(exhibit('spoon', m), [-0.21, 0, 0]),
        block([0.2, 0.33, 0], [0.084, 0.64, 0.08], m),
        block([0.2, 0.66, 0], [0.29, 0.12, 0.062], m),
        ...list(4).map((i) =>
          block([0.08 + 0.08 * i, 0.855, 0], [0.043, 0.29, 0.04], m),
        ),
      ];
    case 'spoon':
      return [
        round([0, 0.37, 0], [0.11, 0.74, 0.08], m),
        round([0, 0.78, 0], [0.33, 0.49, 0.11], m),
        round([-0.067, 0.84, 0.047], [0.046, 0.17, 0.01], '#ffffff'),
      ];
    case 'bucket':
      return [
        block([0, 0.365, 0], [0.53, 0.73, 0.53], m, {
          shape: 'cylinder',
          taper: 1.29,
          rough: 0.32,
        }),
        block([0, 0.726, 0], [0.78, 0.067, 0.78], m, { shape: 'torus' }),
        block([0, 0.735, 0], [0.639, 0.016, 0.639], '#164a63', {
          shape: 'cylinder',
        }),
        block([0, 0.7, 0], [0.73, 0.047, 0.73], metal, {
          shape: 'torus',
          metal: true,
          turn: [0, 90],
        }),
      ];
    case 'fence':
    case 'shelf':
      return [
        ...[0.24, 0.63].map((y) =>
          block([0, y, 0], [1.02, 0.095, object === 'shelf' ? 0.48 : 0.074], m),
        ),
        ...(object === 'shelf'
          ? [-0.41, 0.41]
          : [-0.39, -0.13, 0.13, 0.39]
        ).flatMap((x) => [
          block([x, 0.41, 0.08], [0.163, 0.82, 0.08], m),
          block([x, 0.863, 0.08], [0.212, 0.12, 0.11], m, {
            shape: 'cone',
            sides: 4,
            turn: [45, 0],
          }),
          ...[0.24, 0.63].map((y) =>
            round([x, y, 0.124], [0.038, 0.038, 0.03], metal),
          ),
        ]),
      ];
    case 'tower':
      return [
        ...list(4).map((i) =>
          block(
            [0, 0.11 + 0.208 * i, 0],
            [0.758 - 0.036 * i, 0.2, 0.758 - 0.036 * i],
            m,
            { shape: 'cylinder', sides: 8 },
          ),
        ),
        ...list(8).map((i) =>
          block(
            [
              0.302 * Math.sin((i * Math.PI) / 4),
              0.873,
              0.302 * Math.cos((i * Math.PI) / 4),
            ],
            [0.14, 0.15, 0.12],
            m,
            { turn: [i * 45, 0] },
          ),
        ),
        block([0, 0.214, 0.346], [0.22, 0.39, 0.075], ink, {
          shape: 'capsule',
        }),
      ];
    case 'window':
      return [
        block([0, 0.5, 0], [0.88, 0.9, 0.049], m),
        ...[-1, 0, 1].flatMap((i) => [
          block([i * 0.45, 0.5, 0.031], [0.054, 0.96, 0.06], '#784432'),
          block([0, 0.5 + 0.45 * i, 0.031], [0.94, 0.05, 0.057], '#824630'),
        ]),
      ];
    case 'headscarf':
    case 'curtain':
    case 'scarf':
      return [
        ...list(7).map((i) =>
          block(
            [-0.36 + i * 0.12, 0.47, 0],
            [
              0.156,
              object === 'curtain' ? 0.89 : 0.93 - Math.abs(i - 3) * 0.07,
              0.132,
            ],
            m,
            { shape: 'capsule', turn: [i % 2 ? 20 : -20, 0] },
          ),
        ),
        block(
          [0, 0.88, 0.041],
          [0.888, 0.064, 0.11],
          object === 'curtain' ? metal : m,
        ),
      ];
    case 'toy':
      return [
        round([0, 0.307, 0], [0.586, 0.617, 0.43], m),
        round([0, 0.671, 0], [0.644, 0.58, 0.43], m),
        ...[-1, 1].flatMap((k) => [
          round([k * 0.267, 0.89, 0], [0.244, 0.25, 0.23], m),
          round([k * 0.12, 0.72, 0.19], [0.076, 0.09, 0.05], ink),
          round([k * 0.24, 0.1, 0.15], [0.26, 0.24, 0.28], m),
        ]),
        round([0, 0.552, 0.19], [0.31, 0.22, 0.158], '#fae4ab'),
        round([0, 0.58, 0.268], [0.097, 0.07, 0.058], ink),
      ];
    case 'spade':
      return [
        block([0, 0.201, 0], [0.48, 0.42, 0.1], m, {
          shape: 'cylinder',
          taper: 1.2,
          sides: 5,
        }),
        block([0, 0.62, 0], [0.09, 0.54, 0.069], m),
        block([0, 0.925, 0], [0.324, 0.08, 0.31], m, {
          shape: 'torus',
          turn: [0, 90],
        }),
      ];
    case 'ring':
    case 'scourer':
      return list(object === 'ring' ? 1 : 7).map((i) =>
        block([0, 0.47, 0], [0.82, 0.121, 0.82], m, {
          shape: 'torus',
          turn: [i * 29, 90 - i * 9],
        }),
      );
    default:
      return [round([0, 0.35, 0], [0.77, 0.54, 0.5], '#a4937f')];
  }
}

/** A little striped street cart. Keep the display straight on at the initial camera angle. */
export function model({ level, setup, outcome }: ModelProps): Model3D {
  const tested = wasTested(outcome),
    { mode, goal } = level;
  const s: Solid[] = [
    block([0, -0.11, 0], [3.84, 0.22, 1.29], '#834632'),
    block([0, -0.035, 0.645], [3.84, 0.076, 0.036], '#ffc378'),
    ...list(8).map((i) =>
      block(
        [0, 0.103 + i * 0.202, -0.538],
        [3.75, 0.199, 0.083],
        i % 2 ? '#eac391' : '#f3d5a8',
      ),
    ),
    ...list(12).flatMap((i) => {
      const x = -1.804 + i * 0.328,
        c = i % 2 ? '#fff2cb' : '#ce4641';
      return [
        block([x, 1.697, -0.232], [0.327, 0.08, 0.914], c, { turn: [0, 16] }),
        round([x, 1.54, 0.188], [0.332, 0.268, 0.133], c),
      ];
    }),
  ];
  for (const sign of [-1, 1]) {
    const x = sign * 1.32;
    s.push(
      block([sign * 1.816, 0.841, -0.416], [0.104, 1.706, 0.132], '#8a4a38'),
      block([x, -0.336, 0.579], [0.633, 0.11, 0.633], ink, {
        shape: 'torus',
        turn: [0, 90],
      }),
      block([x, -0.336, 0.578], [0.48, 0.102, 0.48], '#c84d3e', {
        shape: 'cylinder',
        turn: [0, 90],
      }),
      round([x, -0.336, 0.661], [0.189, 0.189, 0.085], '#ffbe57', {
        metal: true,
      }),
    );
    for (const turn of [0, 45, 90, 135])
      s.push(
        block([x, -0.336, 0.639], [0.46, 0.033, 0.03], '#ffc875', {
          turn: [0, 0, turn],
        }),
      );
  }
  if (mode === 'match') {
    pairsOf(goal.items).forEach(([id], i) => {
      const x = (i - 1) * 1.129;
      s.push(
        block([x, 0.062, 0], [1.032, 0.12, 0.797], '#a46644', {
          shape: 'cylinder',
          sides: 8,
        }),
        ...place(exhibit(id, String(setup[id])), [x, 0.122, 0], -9, 0.93),
      );
    });
  } else if (mode === 'venn') {
    const ids = pairsOf(goal.items).map(([id]) => id);
    for (const k of [-1, 1])
      s.push(
        block(
          [0.548 * k, 0.864, -0.32],
          [2.02, 0.052, 1.502],
          k > 0 ? '#2377a0' : '#be4664',
          { shape: 'torus', turn: [0, 90] },
        ),
      );
    for (const id of ids) {
      const region = setup[id],
        group = ids.filter((item) => setup[item] === region),
        offset = group.indexOf(id) - (group.length - 1) / 2;
      const x =
        region === 'neither'
          ? offset * 0.68
          : region === 'a'
            ? -0.993
            : region === 'b'
              ? 0.993
              : 0;
      const y = region === 'neither' ? 0.012 : 0.947 + offset * 0.339;
      const m = ['ring', 'scourer'].includes(id)
        ? 'metal'
        : id === 'toy'
          ? '#449150'
          : '#367ed1';
      const scale = group.length === 1 ? 0.54 : 0.299;
      s.push(
        ...place(
          exhibit(id, m),
          [
            x,
            region === 'neither' ? y : y - 0.5 * scale,
            region === 'neither' ? 0.551 : -0.247,
          ],
          0,
          scale,
        ),
      );
    }
  } else if (mode === 'window') {
    const stone = '#fff0db',
      mane = '#c2a998';
    s.push(
      block([0, 0.074, -0.075], [1.615, 0.135, 0.62], '#ceb495'),
      round([0.16, 0.489, -0.085], [0.98, 0.522, 0.457], stone),
      round([-0.379, 0.743, 0.009], [0.722, 0.715, 0.412], mane),
      round([-0.37, 0.728, 0.195], [0.524, 0.527, 0.277], stone),
      round([-0.38, 0.659, 0.331], [0.224, 0.139, 0.103], mane),
      round([-0.38, 0.706, 0.38], [0.081, 0.064, 0.025], ink),
    );
    for (const k of [-1, 1]) {
      s.push(
        round([-0.372 + k * 0.198, 0.966, 0.118], [0.184, 0.18, 0.117], stone),
        round([-0.372 + k * 0.095, 0.784, 0.322], [0.053, 0.069, 0.034], ink),
        block([k * 0.932, 0.708, 0.396], [0.084, 1.351, 0.098], 'wood'),
        block([0, 0.699 + k * 0.661, 0.397], [1.941, 0.086, 0.113], 'wood'),
      );
      for (const z of [-0.2, 0.042])
        s.push(
          block([0.122 + k * 0.363, 0.305, z], [0.175, 0.382, 0.144], stone, {
            shape: 'capsule',
          }),
        );
    }
    s.push(
      block([0, 0.708, 0.391], [1.81, 1.273, 0.041], String(setup.pane), {
        clear: setup.pane === 'glass' ? 0.81 : 0,
      }),
    );
  } else if (mode === 'step') {
    const ridged = setup.top === 'ridged',
      x = -1.117 + (tested ? (ridged ? 0.624 : 1.872) : 0);
    s.push(block([0, 0.266, 0], [2.97, 0.476, 0.736], 'plastic'));
    if (ridged)
      for (const i of list(19))
        s.push(
          block(
            [-1.404 + i * 0.156, 0.527, 0],
            [0.065, 0.05, 0.736],
            '#225a9c',
          ),
        );
    for (const i of [0, 1, 2, 3])
      s.push(
        block(
          [-1.117 + i * 0.624, 0.334, 0.373],
          [0.034, 0.23, 0.027],
          '#ffefbc',
        ),
      );
    const y = ridged ? 0.556 : 0.51;
    s.push(
      block([x, y + 0.051, 0], [0.67, 0.102, 0.361], ink),
      round([x, y + 0.163, 0], [0.684, 0.257, 0.342], '#e36027'),
      block([x + 0.173, y + 0.268, 0], [0.337, 0.355, 0.299], '#e36027'),
      block([x + 0.173, y + 0.459, 0], [0.37, 0.076, 0.322], '#ffca4d'),
    );
  } else if (mode === 'curtain') {
    s.push(stick([-1.63, 1.289, 0], [1.63, 1.289, 0], 0.065, metal));
    if (setup.hang === 'fabric')
      s.push(
        ...place(exhibit('curtain', 'fabric'), [-0.811, 0.074, 0.029], 0, 1.36),
      );
    else s.push(block([-0.811, 0.684, 0.03], [1.16, 1.21, 0.15], 'wood'));
    for (const x of [0.364, 1.138]) {
      s.push(
        block([x, 0.332, 0.031], [0.381, 0.589, 0.381], '#f1dab7', {
          shape: 'cylinder',
        }),
      );
      for (const i of list(8))
        s.push(
          block(
            [x, 0.156 + i * 0.055, 0.031],
            [0.498, 0.069, 0.498],
            x < 1 ? '#fffaf2' : '#c1c9d3',
            { shape: 'torus' },
          ),
        );
    }
  } else if (mode === 'tool') {
    s.push(
      block([-0.79, 0.704, 0.05], [0.363, 0.218, 0.363], 'metal', {
        shape: 'cylinder',
        sides: 6,
        turn: [0, 90],
      }),
      block([-0.79, 0.704, 0.173], [0.141, 0.065, 0.141], ink, {
        shape: 'cylinder',
        turn: [0, 90],
      }),
    );
    if (setup.pick === 'spanner') {
      const turn = tested ? 16 : 0;
      s.push(
        block([-0.79, 0.704, 0.086], [0.512, 0.092, 0.512], 'metal', {
          shape: 'torus',
          turn: [0, 90],
        }),
        stick(
          [-0.63, 0.704, 0.086],
          [1.08, tested ? 1.16 : 0.704, 0.086],
          0.159,
          '#99aebf',
          { metal: true },
        ),
        block(
          [1.165, tested ? 1.177 : 0.704, 0.086],
          [0.307, 0.076, 0.307],
          'metal',
          { shape: 'torus', turn: [0, 90, turn] },
        ),
      );
    } else
      for (const i of list(14))
        s.push(
          block(
            [
              -0.69 + i * 0.144,
              0.703 + (tested ? 0.136 * Math.sin(i * 1.174) : 0),
              0.212,
            ],
            [0.204, 0.126, 0.046],
            '#d7e2ec',
            {
              metal: true,
              turn: [0, 0, tested ? 41 * Math.cos(i * 1.174) : 0],
            },
          ),
        );
  } else if (mode === 'key') {
    s.push(
      ...place(exhibit('spoon', 'metal'), [-0.695, 0.025, 0.046], -23, 1.179),
      ...place(
        exhibit('spoon', keyEnd(setup)),
        [0.695, 0.025, 0.046],
        23,
        1.179,
      ),
    );
  } else {
    const wood = setup.piece === 'board',
      crate = setup.box === 'crate',
      material = crate
        ? 'wood'
        : setup.box === 'plastic'
          ? 'plastic'
          : setup.box === 'grey'
            ? '#93a1ac'
            : '#cd9d64';
    for (const x of [-1.145, 1.145])
      s.push(block([x, 0.22, 0], [0.13, 0.445, 0.572], 'wood'));
    s.push(
      block(
        [0, 0.49, 0],
        wood
          ? [2.674, 0.105, 0.748]
          : setup.piece === 'log'
            ? [0.248, 2.718, 0.248]
            : [2.611, 0.065, 0.251],
        wood ? 'wood' : '#683e2d',
        wood || setup.piece === 'bark'
          ? {}
          : { shape: 'cylinder', turn: [0, 0, 90] },
      ),
    );
    s.push(block([0, 0.89, 0], [1.096, 0.611, 0.666], material));
    if (crate)
      for (const i of list(3))
        s.push(
          block([0, 0.686 + 0.198 * i, 0.36], [1.162, 0.17, 0.058], '#cd8a45'),
        );
    else s.push(block([0, 1.181, 0], [1.172, 0.098, 0.727], material));
  }
  return {
    solids: place(s, [0, 0, 0], 25),
    focus: [0, 0.604, 0],
    distance: 4.31,
    sky: '#acdfe6',
    horizon: '#ffe3bc',
    lighting: 'studio',
    sun: [-2, 4, 3],
  };
}
