import type { ReactNode } from 'react';
import {
  cards,
  decayPath,
  exhibitObservation,
} from '@studytomy/game-engine/microbe-commons';
import { Arrow, Label, Lines, type SceneProps, wasTested } from '../scene-kit';

const outline = '#17434b';
const palette = {
  wall: '#e2f1ee',
  teal: '#236469',
  warm: '#facb76',
  paper: '#fffaf0',
  rose: '#ad4858',
};
const groupShort: Record<string, string> = {
  bacteria: 'Bacteria',
  fungi: 'Fungi',
  virus: 'Virus',
};
const sourceShort: Record<string, string> = {
  leaf: 'Dead leaf',
  insect: 'Dead insect',
  plastic: 'Plastic token',
};
const processShort: Record<string, string> = {
  food: 'Food production',
  host: 'Host infection',
  spoil: 'Food spoilage',
};
const destinationShort: Record<string, string> = {
  soil: 'Soil nutrients',
  vanish: 'Disappear',
  light: 'Sunlight',
};

function Panel({
  x,
  y,
  width,
  height,
  children,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  children: ReactNode;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        width={width}
        height={height}
        rx="12"
        fill={palette.paper}
        stroke="#78a6a2"
        strokeWidth="2"
      />
      <rect
        x="5"
        y="5"
        width={width - 10}
        height={height - 10}
        rx="9"
        fill="none"
        stroke="#afd0c7"
      />
      {children}
    </g>
  );
}
function Chip({
  x,
  y,
  width,
  name,
  active,
  change,
  token,
}: {
  x: number;
  y: number;
  width: number;
  name: string;
  active: boolean;
  change?: () => void;
  token?: string;
}) {
  return (
    <g
      transform={`translate(${x} ${y})`}
      data-choice={token}
      data-selected={active ? 'yes' : 'no'}
      onClick={change}
      style={{ cursor: change ? 'pointer' : undefined }}
    >
      <rect
        width={width}
        height="31"
        rx="7"
        fill={active ? palette.warm : '#e7eeeb'}
        stroke={active ? outline : '#91aba7'}
        strokeWidth={active ? 3 : 1.5}
      />
      <Label x={width / 2} y={20} size={15}>
        {name}
      </Label>
    </g>
  );
}
function ModelGlyph({
  kind,
  x = 0,
  y = 0,
}: {
  kind: string;
  x?: number;
  y?: number;
}) {
  // These are symbolic drawn exhibit tokens, never scale or diagnostic imagery.
  return (
    <g transform={`translate(${x} ${y})`}>
      {kind === 'bacteria' ? (
        <g fill="#40a5ab" stroke={outline} strokeWidth="2.5">
          {[
            [-22, -8, 18],
            [18, -16, -25],
            [5, 18, 35],
          ].map(([dx, dy, r], i) => (
            <rect
              key={i}
              x="-21"
              y="-9"
              width="42"
              height="18"
              rx="9"
              transform={`translate(${dx} ${dy}) rotate(${r})`}
            />
          ))}
        </g>
      ) : kind === 'fungi' ? (
        <g fill="#dfab5d" stroke="#795323" strokeWidth="2.5">
          <ellipse cx="-13" cy="4" rx="25" ry="22" />
          <ellipse cx="15" cy="-13" rx="16" ry="15" />
          <ellipse cx="26" cy="17" rx="12" ry="12" />
        </g>
      ) : (
        <g fill="#bc667b" stroke="#652c46" strokeWidth="2.5">
          <circle r="24" />
          {Array.from({ length: 9 }, (_, i) => (
            <g key={i} transform={`rotate(${i * 40})`}>
              <path d="M0 -24V-36" strokeWidth="4" />
              <circle cy="-37" r="4" />
            </g>
          ))}
          <path d="M-12 5q12-24 24 0t-24 0" fill="none" stroke="#f7d8dd" />
        </g>
      )}
    </g>
  );
}
function FoodGlyph({ kind }: { kind: string }) {
  if (kind === 'bread')
    return (
      <g>
        <path
          d="M-57 31V4Q-61-36-17-44Q34-56 55-18L58 31Z"
          fill="#e2a047"
          stroke="#815224"
          strokeWidth="3"
        />
        <path
          d="M-33-24l13 10M-8-33L6-22M19-28l14 11"
          fill="none"
          stroke="#fff0c5"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path d="M-47 22H47" stroke="#83562d" strokeWidth="4" />
      </g>
    );
  if (kind === 'yoghurt')
    return (
      <g>
        <path
          d="M-46-27H46L33 34H-33Z"
          fill="#e3ecfb"
          stroke={outline}
          strokeWidth="3"
        />
        <ellipse
          cy="-28"
          rx="48"
          ry="10"
          fill="#fff"
          stroke={outline}
          strokeWidth="3"
        />
        <rect x="-29" y="-3" width="58" height="21" rx="5" fill="#a9c8ec" />
        <path
          d="M2-30L27-62"
          stroke="#8a9da2"
          strokeWidth="8"
          strokeLinecap="round"
        />
      </g>
    );
  if (kind === 'cheese')
    return (
      <g stroke="#aa7534" strokeWidth="3">
        <path d="M-50 25V-10L45-42V25Z" fill="#f4bf52" />
        <path d="M-50-10L45-42 58-18-34 12Z" fill="#ffde8b" />
        <circle cx="-9" cy="11" r="7" fill="#d3933d" />
        <circle cx="30" cy="-7" r="9" fill="#d3933d" />
      </g>
    );
  if (kind === 'mould')
    return (
      <g>
        <path
          d="M-40-13q5-24 23-27 17-4 24 8 18-13 36 4 15 24-1 51-17 31-42 10-23 20-40-8-13-22 0-38"
          fill="#d49b5c"
          stroke="#754625"
          strokeWidth="3"
        />
        <path
          d="M0-38q-7-15 4-24 11 9 6 22"
          stroke="#526b39"
          fill="#8aad4d"
          strokeWidth="3"
        />
        <g fill="#59856e" stroke="#345c50" strokeWidth="2">
          <circle cx="-20" cy="6" r="13" />
          <circle cx="-5" cy="18" r="11" />
          <circle cx="12" cy="4" r="8" />
        </g>
      </g>
    );
  return (
    <g>
      <rect
        x="-50"
        y="-40"
        width="100"
        height="77"
        rx="15"
        fill="#e2e6f1"
        stroke={outline}
        strokeWidth="3"
      />
      <path
        d="M-26-8H26M-19 6H19M-13 20H13"
        stroke="#b0b5d0"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle
        cx="31"
        cy="-25"
        r="15"
        fill="#eeb3bc"
        stroke="#9b455b"
        strokeWidth="3"
      />
      <path d="M31-34v18M22-25h18" stroke="#8f3049" strokeWidth="3" />
    </g>
  );
}
function SourceGlyph({ source }: { source: string }) {
  if (source === 'leaf')
    return (
      <g>
        <path
          d="M-38 22Q-48-29 40-31Q40 28-5 35Z"
          fill="#cda460"
          stroke="#946a39"
          strokeWidth="3"
        />
        <path
          d="M-40 38L31-26M-8 9l-8-17M8-8l18 2"
          stroke="#8e673a"
          strokeWidth="3"
          fill="none"
        />
      </g>
    );
  if (source === 'insect')
    return (
      <g stroke="#6c503a" strokeWidth="3" strokeLinecap="round">
        <ellipse rx="16" ry="29" fill="#b39365" />
        <ellipse cy="-30" rx="12" ry="10" fill="#c1a176" />
        {[-15, 0, 14].map((y, i) => (
          <path key={i} d={`M-12 ${y}l-17 7M12 ${y}l17 7`} fill="none" />
        ))}
        <path d="M-6-38l-12-10M6-38l12-10" />
      </g>
    );
  return (
    <g>
      <rect
        x="-29"
        y="-29"
        width="58"
        height="58"
        rx="8"
        fill="#bfc5d3"
        stroke="#646a80"
        strokeWidth="3"
      />
      <path d="M-20-20L20 20M20-20L-20 20" stroke="#949bb0" strokeWidth="4" />
    </g>
  );
}
function SoilGlyph({
  destination,
  complete,
}: {
  destination: string;
  complete: boolean;
}) {
  if (destination !== 'soil')
    return (
      <g>
        <circle r="33" fill="#f4e1e2" stroke="#ac737d" strokeWidth="3" />
        <Label x={0} y={9} size={29}>
          ?
        </Label>
      </g>
    );
  return (
    <g>
      <path
        d="M-43 4H43L34 41H-34Z"
        fill="#977658"
        stroke="#67452d"
        strokeWidth="3"
      />
      <rect x="-42" y="-2" rx="5" width="84" height="12" fill="#72543b" />
      {complete && (
        <g stroke="#387c4c" strokeWidth="4" fill="#91bf70">
          <path d="M0 0V-43" />
          <path d="M0-27q-36 3-31-22Q-9-51 0-27Z" />
          <path d="M0-18q33 3 30-22Q7-40 0-18Z" />
        </g>
      )}
    </g>
  );
}
function HygieneGlyph({ kind, active }: { kind: string; active: boolean }) {
  const c = active ? '#308b85' : '#b2bac2';
  if (kind === 'hands')
    return (
      <g stroke={outline} strokeWidth="2.5">
        <path
          d="M-26 6V-17q0-8 7-5v18-29q5-8 10 0v25-31q7-7 11 2v27-23q8-4 10 5v24l9-6q7-3 8 5L17 28h-26Z"
          fill="#dcab83"
        />
        {active && (
          <g fill="#acdce5">
            <circle cx="-30" cy="-27" r="6" />
            <circle cx="18" cy="-27" r="5" />
            <circle cx="30" cy="10" r="6" />
          </g>
        )}
      </g>
    );
  if (kind === 'surface')
    return (
      <g>
        <rect
          x="-35"
          y="-25"
          width="70"
          height="49"
          rx="6"
          fill="#d4b083"
          stroke="#795638"
          strokeWidth="3"
        />
        <path
          d="M-28-14H28M-28 0H28M-28 15H28"
          stroke="#efdfc9"
          strokeWidth="3"
        />
        {active && (
          <path
            d="M21-18l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z"
            fill="#fbf0b7"
            stroke="#ad7b25"
          />
        )}
      </g>
    );
  return (
    <g>
      <rect
        x="-23"
        y="-37"
        width="46"
        height="78"
        rx="6"
        fill={c}
        stroke={outline}
        strokeWidth="3"
      />
      <path
        d="M-21-10H21M12-31V-17M12 0V15"
        stroke="#e9f4f4"
        strokeWidth="4"
        strokeLinecap="round"
      />
      {active && (
        <g stroke="#fff" strokeWidth="2.5" strokeLinecap="round">
          <path d="M-8 3V24M-18 13H2M-15 6L-1 20M-1 6L-15 20" />
        </g>
      )}
    </g>
  );
}
const nextValue = (vals: string[], present: string) =>
  vals[(vals.indexOf(present) + 1) % vals.length];

export function Scene({ level, setup, outcome, onSet, readOnly }: SceneProps) {
  const tested = wasTested(outcome),
    observation = tested ? exhibitObservation(level, setup) : null;
  const onChange = (key: string, value: string) =>
    readOnly ? undefined : () => onSet(key, value);
  const label =
    level.mode === 'classify'
      ? 'Gallery 1 · Exhibit records'
      : level.mode === 'recycle'
        ? 'Gallery 3 · Nutrient route'
        : 'Gallery 2 · Food-hygiene models';
  const correct = level.mode === 'recycle' && tested && decayPath(setup);
  return (
    <>
      <rect width="480" height="260" fill={palette.wall} />
      <rect width="480" height="39" fill={palette.teal} />
      <Label x={240} y={25} size={17} fill="#fff">
        {label}
      </Label>
      {level.mode === 'classify' ? (
        <>
          <Panel x={12} y={50} width={175} height={156}>
            <Lines
              x={87.5}
              y={25}
              text={cards[String(level.goal.card)]!.title}
              width={17}
              size={17}
            />
            <g transform="translate(87.5 95)">
              <FoodGlyph kind={String(level.goal.card)} />
            </g>
            <Label x={87.5} y={147} size={14}>
              Read the record
            </Label>
          </Panel>
          <Panel x={196} y={50} width={272} height={156}>
            <Label x={136} y={23} size={15}>
              Proposed microbe group
            </Label>
            {['bacteria', 'fungi', 'virus'].map((g, i) => (
              <g key={g}>
                <g transform={`translate(${51 + 85 * i} 56) scale(.66)`}>
                  <ModelGlyph kind={g} />
                </g>
                <Chip
                  x={10 + i * 85}
                  y={82}
                  width={80}
                  name={groupShort[g]!}
                  active={setup.group === g}
                  change={onChange('group', g)}
                  token={'group-' + g}
                />
              </g>
            ))}
            <Chip
              x={12}
              y={121}
              width={116}
              name="Useful here"
              active={setup.role === 'help'}
              change={onChange('role', 'help')}
              token="role-help"
            />
            <Chip
              x={139}
              y={121}
              width={119}
              name="Harmful here"
              active={setup.role === 'harm'}
              change={onChange('role', 'harm')}
              token="role-harm"
            />
          </Panel>
        </>
      ) : level.mode === 'hygiene' ? (
        <>
          {(['hands', 'surface', 'storage'] as const).map((key, i) => {
            const active =
              key === 'hands'
                ? setup.hands === 'wash'
                : key === 'surface'
                  ? setup.bench === 'clean'
                  : setup.store === 'chill';
            return (
              <Panel key={key} x={12 + 154 * i} y={50} width={148} height={152}>
                <Label x={74} y={23} size={17}>
                  {key === 'hands'
                    ? 'Hands'
                    : key === 'surface'
                      ? 'Surface'
                      : 'Storage'}
                </Label>
                <g transform="translate(74 78)">
                  <HygieneGlyph kind={key} active={active} />
                </g>
                <Chip
                  x={9}
                  y={111}
                  width={130}
                  name={
                    active
                      ? key === 'hands'
                        ? 'Wash'
                        : key === 'surface'
                          ? 'Clean'
                          : 'Refrigerate'
                      : key === 'storage'
                        ? 'Looks only'
                        : 'Skip'
                  }
                  active={active}
                  token={'hygiene-' + key}
                  change={onChange(
                    key === 'surface'
                      ? 'bench'
                      : key === 'storage'
                        ? 'store'
                        : 'hands',
                    active
                      ? key === 'storage'
                        ? 'look'
                        : 'skip'
                      : key === 'hands'
                        ? 'wash'
                        : key === 'surface'
                          ? 'clean'
                          : 'chill',
                  )}
                />
              </Panel>
            );
          })}
          <Label x={240} y={224} size={14}>
            Choose a reason using the controls
          </Label>
        </>
      ) : level.mode === 'risk' ? (
        <>
          <Panel x={12} y={50} width={170} height={156}>
            <Label x={85} y={25} size={17}>
              Model lunchbox
            </Label>
            <g transform="translate(85 91)">
              <rect
                x="-57"
                y="-31"
                width="114"
                height="65"
                rx="12"
                fill="#e1af71"
                stroke="#80582d"
                strokeWidth="3"
              />
              <path
                d="M-50-32L-38-51H38L50-32"
                fill="#f1d7ab"
                stroke="#80582d"
                strokeWidth="3"
              />
              <rect
                x="-16"
                y="-33"
                width="32"
                height="13"
                rx="4"
                fill="#9f804f"
              />
              <circle
                cx="28"
                cy="-2"
                r="30"
                fill="#e1f0f0"
                stroke={outline}
                strokeWidth="5"
              />
              <path
                d="M49 19l17 17"
                stroke={outline}
                strokeWidth="10"
                strokeLinecap="round"
              />
              <Label x={28} y={8} size={30}>
                ?
              </Label>
            </g>
            <Label x={85} y={147} size={14}>
              Storage unknown
            </Label>
          </Panel>
          <Panel x={192} y={50} width={276} height={156}>
            <Label x={138} y={26} size={17}>
              Proposed evidence
            </Label>
            <Lines
              x={138}
              y={51}
              text={
                setup.evidence === 'multiply'
                  ? 'Bacteria may multiply'
                  : setup.evidence === 'virus'
                    ? 'Viruses multiply on food'
                    : 'Appearance proves safety'
              }
              size={16}
              width={24}
            />
            <path d="M18 87H258" stroke="#b4cdc5" strokeDasharray="4 4" />
            <Label x={138} y={109} size={16}>
              Next decision
            </Label>
            <Chip
              x={12}
              y={117}
              width={123}
              name="Ask an adult"
              active={setup.decision === 'adult'}
              change={onChange('decision', 'adult')}
              token="decision-adult"
            />
            <Chip
              x={142}
              y={117}
              width={122}
              name="Taste it"
              active={setup.decision === 'taste'}
              change={onChange('decision', 'taste')}
              token="decision-taste"
            />
          </Panel>
        </>
      ) : (
        <>
          <Panel x={9} y={51} width={138} height={154}>
            <Label x={69} y={25} size={16}>
              Source
            </Label>
            <g transform="translate(69 85)">
              <SourceGlyph source={String(setup.source)} />
            </g>
            <Chip
              x={5}
              y={116}
              width={128}
              name={sourceShort[String(setup.source)]!}
              active
              change={onChange(
                'source',
                nextValue(['leaf', 'insect', 'plastic'], String(setup.source)),
              )}
              token="cycle-source"
            />
          </Panel>
          <Panel x={171} y={51} width={138} height={154}>
            <Label x={69} y={25} size={16}>
              Decomposer
            </Label>
            <g transform="translate(69 83)">
              <ModelGlyph kind={String(setup.group)} />
            </g>
            <Chip
              x={5}
              y={116}
              width={128}
              name={groupShort[String(setup.group)]!}
              active
              change={onChange(
                'group',
                nextValue(['bacteria', 'fungi', 'virus'], String(setup.group)),
              )}
              token="cycle-group"
            />
          </Panel>
          <Panel x={333} y={51} width={138} height={154}>
            <Label x={69} y={25} size={16}>
              Destination
            </Label>
            <g transform="translate(69 84)">
              <SoilGlyph
                destination={String(setup.destination)}
                complete={correct}
              />
            </g>
            <Chip
              x={5}
              y={116}
              width={128}
              name={destinationShort[String(setup.destination)]!}
              active
              change={onChange(
                'destination',
                nextValue(
                  ['soil', 'vanish', 'light'],
                  String(setup.destination),
                ),
              )}
              token="cycle-destination"
            />
          </Panel>
          <g data-path={correct ? 'confirmed' : 'proposed'}>
            <Arrow
              from={[148, 126]}
              to={[164, 126]}
              color={correct ? '#307b50' : '#657e84'}
              dashed={!correct}
            />
            <Arrow
              from={[310, 126]}
              to={[326, 126]}
              color={correct ? '#307b50' : '#657e84'}
              dashed={!correct}
            />
          </g>
          <Label x={240} y={224} size={14}>
            {`Plant uptake: ${setup.uptake === 'roots' ? 'Roots absorb nutrients' : 'Roots create nutrients'}`}
          </Label>
        </>
      )}
      {level.mode === 'classify' && (
        <Label x={240} y={224} size={14}>
          {`Process: ${processShort[String(setup.process)]}`}
        </Label>
      )}
      {level.mode === 'risk' && (
        <Label x={240} y={224} size={14}>
          {`Missing: ${setup.history === 'history' ? 'Storage / handling record' : 'Photo'}`}
        </Label>
      )}
      <g data-observation={observation?.label}>
        <rect
          x="8"
          y="231"
          width="464"
          height="24"
          rx="10"
          fill={tested ? '#d0e5d9' : '#e8e1d0'}
        />
        <Label x={240} y={248} size={16}>
          {observation?.label ?? 'Choose, predict, then check'}
        </Label>
      </g>
    </>
  );
}
