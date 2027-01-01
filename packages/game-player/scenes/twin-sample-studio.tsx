import { useId } from 'react';
import { samples, observation, trials } from '@studytomy/game-engine/twin-sample-studio';
import { Label, wasTested, type SceneProps } from '../scene-kit';

const star = 'M0 -21l6 14 16 1-12 10 4 16-14-9-14 9 4-16-12-10 16-1z';

function Holder({
  x,
  side,
  material,
  trial,
  tested,
}: {
  x: number;
  side: string;
  material: string;
  trial: string;
  tested: boolean;
}) {
  const m = samples[material];
  const see = trial === 'see',
    curve = tested && (trial === 'fold' || trial === 'wrap') && m.fold;
  const drop = trial === 'blot' || trial === 'wrap';
  const samplePath = curve
    ? 'M-62 -8Q0 -74 62 -8L62 11Q0 -49 -62 11Z'
    : 'M-62 -30L62 -30L62 24L-62 24Z';
  const id = useId();
  return (
    <g transform={`translate(${x} 0)`}>
      <Label x={0} y={32} size={16}>
        {side + ' bench'}
      </Label>
      <ellipse cx="0" cy="166" rx="85" ry="10" fill="#326161" opacity=".13" />
      <path
        d="M-78 146h156l9 10-5 8H-82l-5-8z"
        fill="#dd9e60"
        stroke="#38444a"
        strokeWidth="2"
      />
      <g transform="translate(0 112)">
        {see && (
          <path d={star} fill="#f8c854" stroke="#273d50" strokeWidth="4" />
        )}
        {(trial === 'fold' || trial === 'wrap') && (
          <circle
            cx="0"
            cy="8"
            r="25"
            fill="#bb8657"
            stroke="#584834"
            strokeWidth="3"
          />
        )}
        <defs>
          <pattern id={id} patternUnits="userSpaceOnUse" width="10" height="10">
            <rect width="10" height="10" fill={m.colour} />
            {material === 'sponge' ? (
              <circle cx="4" cy="5" r="2" fill="#8f732f" />
            ) : material === 'cloth' || material === 'felt' ? (
              <path
                d={material === 'cloth' ? 'M0 3h10M3 0v10' : 'M1 7l4-3m1 5 3-2'}
                stroke="#694650"
                opacity=".55"
                strokeWidth="1.4"
              />
            ) : (
              <path
                d="M-2 9L9 -2"
                stroke="white"
                opacity=".45"
                strokeWidth="2"
              />
            )}
          </pattern>
        </defs>
        <path
          d={samplePath}
          fill={`url(#${id})`}
          fillOpacity={see && m.see ? 0.3 : 1}
          stroke="#254950"
          strokeWidth="3"
        />
        {drop && (
          <g transform={`translate(0 ${tested && m.blot ? 0 : -44})`}>
            {tested && m.blot ? (
              <ellipse rx="18" ry="6" fill="#285e85" opacity=".72" />
            ) : (
              <path
                d="M0 -14Q-13 0-9 7Q0 19 9 7Q13 0 0 -14Z"
                fill="#4eadd7"
                stroke="#255c80"
                strokeWidth="2"
              />
            )}
          </g>
        )}
      </g>
      <Label x={0} y={189} size={16}>
        {m.name}
      </Label>
      {tested && (
        <Label x={0} y={216} size={15}>
          {observation(material, trial)}
        </Label>
      )}
    </g>
  );
}
export function Scene({ setup, outcome }: SceneProps) {
  const trial = String(setup.trial);
  return (
    <>
      <rect width="480" height="260" fill="#f0f8f3" />
      <path d="M0 60Q110 40 240 60T480 60V0H0Z" fill="#d4e8dc" />
      <path d="M240 46v182" stroke="#86b5a0" strokeDasharray="3 7" />
      <Holder
        x={123}
        side="Left"
        material={String(setup.left)}
        trial={trial}
        tested={wasTested(outcome)}
      />
      <Holder
        x={357}
        side="Right"
        material={String(setup.right)}
        trial={trial}
        tested={wasTested(outcome)}
      />
      <Label x={240} y={248} size={15}>
        {trials[trial as keyof typeof trials]}
      </Label>
    </>
  );
}
