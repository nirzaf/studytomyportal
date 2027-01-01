import { useId } from 'react';
import type { GuideMood } from './pose';
import { berry, circuits, citrus, nodes, orangeLobe } from './tomy-art';

/** The same markings and proportions while WebGL loads or is unavailable. */
export function TomySvg({
  mood,
  dir,
  muted = false,
}: {
  mood: GuideMood;
  dir: -1 | 1;
  muted?: boolean;
}) {
  const id = useId().replace(/:/g, '');
  const url = (name: string) => 'url(#' + id + name + ')';
  return (
    <svg
      viewBox="0 0 100 100"
      className="tg-svg"
      data-mood={mood}
      data-dir={dir}
      data-muted={muted}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={id + 'berry'} x1="5%" y1="26%" x2="58%" y2="78%">
          {berry.map((stopColor, i) => (
            <stop key={stopColor} offset={i / 3} stopColor={stopColor} />
          ))}
        </linearGradient>
        <linearGradient id={id + 'orange'} x1="0%" x2="85%">
          {citrus.map((stopColor, i) => (
            <stop key={stopColor} offset={i / 2} stopColor={stopColor} />
          ))}
        </linearGradient>
        <radialGradient id={id + 'shine'} cx=".4" cy=".2" r=".83">
          <stop stopColor="white" stopOpacity=".22" />
          <stop offset=".57" stopColor="white" stopOpacity="0" />
          <stop offset="1" stopColor="#160f39" stopOpacity=".3" />
        </radialGradient>
        <linearGradient id={id + 'tape'} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop stopColor="#e7e9eb" />
          <stop offset=".7" stopColor="#d4d6d9" />
          <stop offset="1" stopColor="#b9bdc2" />
        </linearGradient>
        <clipPath id={id + 'clip'}>
          <path d="M9 43 Q2 28 16 24 Q19 12 30 13 Q39 0 54 10 Q71 0 80 15 Q89 16 90 28 Q100 40 87 51 Q84 66 67 62 Q53 66 41 62 Q20 66 10 58 Q4 52 9 43Z" />
        </clipPath>
      </defs>
      <g className="tg-svg-body" fill="#023651">
        <path
          d="M45 61L48 87 58 59"
          fill="none"
          stroke="#01324b"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {[-1, 1].map((side) => (
          <g key={side}>
            <g className={'tg-svg-arm tg-svg-arm-' + (side < 0 ? 'l' : 'r')}>
              <path
                d={side < 0 ? 'M45 68 Q39 74 34 80' : 'M55 68 Q61 74 66 80'}
                fill="none"
                stroke="#01324b"
                strokeLinecap="round"
                strokeWidth="4.4"
              />
              <circle cx={50 + side * 16} cy="80" r="4.1" />
            </g>
            <g className="tg-svg-shoe" data-side={side < 0 ? 'left' : 'right'}>
              <ellipse
                cx={48 + side * 6}
                cy="90.7"
                rx="5.8"
                ry="3.8"
                fill="#f46b26"
              />
              <ellipse cx={48 + side * 6} cy="89.4" rx="5.9" ry="3.6" />
            </g>
          </g>
        ))}
        <g clipPath={url('clip')}>
          <rect width="100" height="70" fill={url('berry')} />
          <path
            fill={url('orange')}
            d={orangeLobe}
            stroke="#fffdf4"
            strokeWidth="1.9"
          />
          <path
            d={circuits.join(' ')}
            fill="none"
            stroke="#fffdf4"
            strokeWidth="1.9"
          />
          {nodes.map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="2.35" fill="#fffdf4" />
          ))}
          <rect width="100" height="70" fill={url('shine')} />
        </g>
        {[-1, 1].map((side) => (
          <g key={side}>
            <ellipse
              cx={50 + side * 18.3}
              cy="48"
              rx="3.8"
              ry="2.1"
              fill="#ff826b"
            />
            <g className="tg-svg-eyes" data-eye={side === 1 ? 'right' : 'left'}>
              <ellipse
                cx={50 + side * 10.6}
                cy="39"
                rx="8.1"
                ry="9.1"
                fill="white"
                stroke="#05172d"
                strokeWidth="1.1"
              />
              <circle cx={50 + side * 9.9} cy="39.6" r="6.2" fill="#056285" />
              <circle cx={50 + side * 9.9} cy="39" r="5.6" fill="#02132b" />
              <circle cx={48 + side * 9.9} cy="37" r="1.9" fill="white" />
              <circle cx={52 + side * 9.9} cy="41" r=".85" fill="white" />
            </g>
          </g>
        ))}
        <g className="tg-svg-mouth">
          <path d="M42 49 Q50 51 58 49 Q50 63 42 49" fill="#07091d" />
          <path d="M44 50 Q50 51 56 50 Q50 54 44 50" fill="white" />
          <path d="M46 54 Q50 52 54 54 Q50 57 46 54" fill="#fc636c" />
        </g>
        {/* A tiny torn strip, inside the same bobbing face group. */}
        <g className="tg-svg-tape" opacity={muted ? 1 : 0}>
          <path
            d="M40.5 49 L59.5 49 L58.9 51.2 L59.8 53.4 L58.9 55.6 L59.5 58 L40.5 58 L41.1 55.6 L40.2 53.4 L41.1 51.2 Z"
            fill={url('tape')}
            stroke="#626971"
            strokeWidth=".55"
            strokeLinejoin="round"
          />
          <path
            d="M42.1 50.2 H57.9"
            stroke="#f6f7f8"
            strokeWidth=".65"
            opacity=".8"
            strokeLinecap="round"
          />
        </g>
      </g>
    </svg>
  );
}
