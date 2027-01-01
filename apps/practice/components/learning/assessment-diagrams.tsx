import type { PracticeQuestion } from '@/lib/iprimary/viewer';

// Diagram targets use the same IDs as the assessment. Only a learner's choice
// is printed beside the number, so an unanswered diagram never gives the key.
type Kind = 'flower' | 'plant-water' | 'skeleton';
export const hasAssessmentDiagram = (kind: string): kind is Kind =>
  kind === 'flower' || kind === 'plant-water' || kind === 'skeleton';
type Diagram = Extract<PracticeQuestion, { kind: 'diagram_label' }>;
type Target = readonly [x: number, y: number, captionY: number];
const targets: Record<Kind, Record<string, Target>> = {
  flower: {
    petal: [177, 97, 45],
    anther: [215, 130, 141],
    stigma: [283, 58, 53],
    ovary: [305, 205, 202],
    sepal: [210, 232, 249],
  },
  'plant-water': {
    roots: [212, 265, 259],
    stem: [280, 184, 188],
    leaves: [205, 125, 119],
    flower: [294, 46, 46],
  },
  skeleton: {
    skull: [267, 35, 41],
    'rib-cage': [314, 143, 91],
    spine: [280, 212, 216],
    biceps: [360, 161, 210],
  },
};
function Flower() {
  return (
    <g strokeWidth="3" strokeLinejoin="round">
      <path d="M280 320V228" stroke="#377852" strokeWidth="17" />
      <path d="M277 320V239" stroke="#72b474" strokeWidth="5" />
      {[false, true].map((flipped) => (
        <g
          key={String(flipped)}
          transform={flipped ? 'translate(560 0) scale(-1 1)' : undefined}
        >
          <path
            d="M271 228Q134 209 154 62C213 62 225 184 271 228Z"
            fill="#fb9aba"
            stroke="#b12e61"
          />
          <path
            d="M171 81Q176 141 222 181M190 94Q202 157 229 185"
            fill="none"
            stroke="#ffe1eb"
          />
          <path
            d="M256 225Q221 192 216 134"
            stroke="#a46a20"
            strokeWidth="7"
            fill="none"
          />
          <ellipse
            cx="215"
            cy="128"
            rx="12"
            ry="22"
            fill="#ffbf35"
            stroke="#ac6606"
            transform="rotate(-18 215 128)"
          />
          <path d="M211 112l8 32" stroke="#ffea9a" />
          {[
            [195, 106],
            [207, 92],
            [229, 100],
            [199, 121],
          ].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="3.5" fill="#c97a04" />
          ))}
          <path
            d="M279 245Q226 259 179 216Q228 221 266 226Z"
            fill="#7db950"
            stroke="#35674c"
          />
        </g>
      ))}
      <path
        d="M272 62H288V164C345 193 311 244 280 244C249 244 215 193 272 164Z"
        fill="#abda87"
        stroke="#367455"
      />
      <path d="M279 65V220" stroke="#5b9347" />
      <path
        d="M282 48Q300 40 304 56Q300 71 280 66Q260 71 256 56Q259 40 282 48Z"
        fill="#91c34e"
        stroke="#367455"
      />
      {[
        [-12, 192],
        [12, 197],
        [-11, 215],
        [11, 222],
      ].map(([x, y]) => (
        <ellipse
          key={y}
          cx={280 + x}
          cy={y}
          rx="7"
          ry="9"
          stroke="#4b783e"
          fill="#faffd1"
        />
      ))}
    </g>
  );
}
function Plant() {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d="M0 231Q130 222 280 231T560 231V320H0Z" fill="#e4c7a2" />
      <path
        d="M0 231Q130 222 280 231T560 231"
        fill="none"
        stroke="#946842"
        strokeWidth="3"
      />
      <path
        d="M280 230Q281 144 280 52"
        stroke="#377653"
        strokeWidth="13"
        fill="none"
      />
      <path
        d="M280 230Q281 144 280 52"
        stroke="#89c25a"
        strokeWidth="6"
        fill="none"
      />
      {[false, true].map((flipped) => (
        <g
          key={String(flipped)}
          transform={flipped ? 'translate(560 28) scale(-1 1)' : undefined}
        >
          <path
            d="M280 164Q195 180 168 96Q245 81 280 164Z"
            fill={flipped ? '#51a47d' : '#83bd5b'}
            stroke="#217453"
            strokeWidth="3"
          />
          <path
            d="M278 164L182 103M218 127L211 110M242 141L236 122M222 129L200 132M246 144L226 149"
            fill="none"
            stroke="#236c4c"
            strokeWidth="3"
          />
        </g>
      ))}
      <g transform="translate(280 54)">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
          <ellipse
            key={angle}
            rx="13"
            ry="22"
            cy="-25"
            fill="#f994b7"
            stroke="#ae3766"
            strokeWidth="2.5"
            transform={'rotate(' + angle + ')'}
          />
        ))}
        <circle r="18" fill="#ffc345" stroke="#a65f1b" strokeWidth="3" />
      </g>
      <path
        d="M280 226Q273 261 281 305M279 239Q231 249 205 271T169 290M275 260L248 297M280 247Q325 241 378 285M305 252L339 292M223 259L216 286M347 263L373 260"
        stroke="#825638"
        strokeWidth="5"
        fill="none"
      />
    </g>
  );
}
function Skeleton() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d="M280 77V260" stroke="#d4b886" strokeWidth="17" />
      <path
        d="M280 77V260"
        stroke="#fffdf5"
        strokeWidth="11"
        strokeDasharray="6 6"
      />
      <g stroke="#916940" strokeWidth="2.6" fill="#faebcc">
        <path d="M263 72V62C235 36 255 10 280 10C305 10 325 36 297 62V72L290 81H270Z" />
        <path d="M252 242Q270 252 280 240Q290 252 308 242Q327 239 319 257Q315 276 280 283Q245 276 241 257Q233 239 252 242Z" />
        <path d="M268 68H292M274 69V76M286 69V76" fill="none" />
        <path d="M279 51L275 59H285L281 51" fill="#916940" />
      </g>
      {[false, true].map((flipped) => (
        <g
          key={String(flipped)}
          transform={flipped ? 'translate(560 0) scale(-1 1)' : undefined}
        >
          <ellipse cx="267" cy="43" rx="7.6" ry="9" fill="#734937" />
          <path
            d="M280 107Q250 90 219 105"
            fill="none"
            stroke="#8b693d"
            strokeWidth="11"
          />
          <path
            d="M280 107Q250 90 219 105"
            fill="none"
            stroke="#ffe9bf"
            strokeWidth="7"
          />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <g key={i} transform={'translate(0 ' + i * 14 + ')'}>
              <path
                d="M278 115Q237 95 231 132Q235 145 278 130"
                fill="none"
                stroke="#ad855c"
                strokeWidth="8"
              />
              <path
                d="M278 115Q237 95 231 132Q235 145 278 130"
                fill="none"
                stroke="#fff0cd"
                strokeWidth="5"
              />
            </g>
          ))}
          <path
            d="M218 107L196 205L176 292M202 211L187 291M260 276L255 320"
            fill="none"
            stroke="#b4946c"
            strokeWidth="10"
          />
          <path
            d="M218 107L196 205L176 292M202 211L187 291M260 276L255 320"
            fill="none"
            stroke="#fff3d5"
            strokeWidth="6"
          />
          {[107, 205].map((y, i) => (
            <circle
              key={y}
              cx={218 - i * 22}
              cy={y}
              r="9"
              fill="#fde7bf"
              stroke="#ae8252"
              strokeWidth="2"
            />
          ))}
        </g>
      ))}
      <path d="M280 115V193" stroke="#e4c89d" strokeWidth="10" />
      <path
        d="M341 112Q362 146 361 200Q330 157 341 112Z"
        fill="#df6b55"
        stroke="#923e36"
        strokeWidth="2"
      />
      <path
        d="M346 110Q387 144 366 199Q365 162 346 110Z"
        fill="#b44643"
        stroke="#812f2d"
        strokeWidth="2"
      />
    </g>
  );
}
export function AssessmentDiagram({
  kind,
  spots,
  labels,
  prompt,
}: {
  kind: Kind;
  spots: Diagram['hotspots'];
  labels: Readonly<Record<string, string>>;
  prompt: string;
}) {
  return (
    <svg
      viewBox="0 0 560 320"
      className="ls-science-svg"
      role="img"
      aria-label={prompt}
    >
      <rect
        width="560"
        height="320"
        fill={kind === 'skeleton' ? '#edf4ff' : '#edf8f3'}
        rx="12"
      />
      {kind === 'flower' ? (
        <Flower />
      ) : kind === 'plant-water' ? (
        <Plant />
      ) : (
        <Skeleton />
      )}
      {spots.map(({ id }, index) => {
        const target = targets[kind][id];
        if (!target) return null;
        const [x, y, badgeY] = target;
        const onLeft = x < 280 || id === 'spine';
        const left = onLeft ? 6 : 420;
        const lineStart = onLeft ? 140 : 420;
        const elbow = onLeft ? 154 : 406;
        const label = labels[id] ?? '?';
        const words = label.split(' & ');
        return (
          <g
            key={id}
            fill="#123452"
            fontSize="17"
            fontWeight="700"
            textAnchor="middle"
          >
            <path
              d={
                'M' + lineStart + ' ' + badgeY + 'H' + elbow + 'L' + x + ' ' + y
              }
              stroke="#204364"
              strokeWidth="2.5"
              fill="none"
            />
            <circle
              cx={x}
              cy={y}
              r="5"
              fill="#204364"
              stroke="#fff"
              strokeWidth="2"
            />
            <rect
              x={left}
              y={badgeY - 23}
              width="134"
              height="46"
              rx="10"
              fill="#fff"
              stroke="#80a4b8"
              strokeWidth="2"
            />
            <circle cx={left + 18} cy={badgeY} r="14" fill="#21506b" />
            <text x={left + 18} y={badgeY + 6} fill="#fff">
              {index + 1}
            </text>
            <text x={left + 83} y={badgeY + (words.length > 1 ? -3 : 6)}>
              {words[0]}
            </text>
            {words.length > 1 && (
              <text x={left + 83} y={badgeY + 15}>
                {'& ' + words[1]}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
