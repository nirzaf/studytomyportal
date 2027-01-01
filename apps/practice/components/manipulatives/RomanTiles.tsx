import React from 'react';
import {
  tokenizeCanonicalRoman,
  tryDecodeCanonicalRoman,
} from '../../lib/math/number';
import type { ManipulativeProps } from './types';

const TOKEN_VALUES: Readonly<Record<string, number>> = {
  M: 1000,
  CM: 900,
  D: 500,
  CD: 400,
  C: 100,
  XC: 90,
  L: 50,
  XL: 40,
  X: 10,
  IX: 9,
  V: 5,
  IV: 4,
  I: 1,
};

export function RomanTiles({
  spec,
  idPrefix,
  viewport,
  disabled,
  onSpecChange,
}: ManipulativeProps<'roman'>) {
  const decoded = tryDecodeCanonicalRoman(spec.text);
  const tokens = decoded !== null ? tokenizeCanonicalRoman(spec.text) : [];
  const cardW = 86;
  const gap = 16;
  const totalW =
    Math.max(1, tokens.length) * cardW + Math.max(0, tokens.length - 1) * gap;
  const startX = viewport.x + (viewport.width - totalW) / 2;
  const startY = viewport.y + 150;

  return (
    <g data-manipulative="roman">
      <title id={`${idPrefix}-rom-title`}>{spec.label}</title>
      <desc id={`${idPrefix}-rom-desc`}>{spec.instructions}</desc>
      <text
        x={viewport.x + 24}
        y={viewport.y + 34}
        fill="#2B2E44"
        fontSize={22}
        fontWeight={700}
        fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
      >
        {spec.label}
      </text>
      {decoded === null ? (
        <text
          x={viewport.x + viewport.width / 2}
          y={startY + 40}
          textAnchor="middle"
          fill="#DC2626"
          fontSize={22}
          fontWeight={700}
          fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
        >
          Noncanonical Roman numeral: {spec.text}
        </text>
      ) : (
        <g>
          {tokens.map((tok, idx) => {
            const tx = startX + idx * (cardW + gap);
            const selected = spec.selectedTokenIndex === idx;
            const isSubtractive = tok.length === 2;
            return (
              <g
                key={`${tok}-${idx}`}
                onClick={() => {
                  if (!disabled && spec.mode === 'explore') {
                    onSpecChange({ ...spec, selectedTokenIndex: idx });
                  }
                }}
              >
                <rect
                  x={tx}
                  y={startY}
                  width={cardW}
                  height={98}
                  rx={12}
                  fill={
                    selected ? '#245570' : isSubtractive ? '#FEF3C7' : '#FFFFFF'
                  }
                  stroke={isSubtractive ? '#D97706' : '#245570'}
                  strokeWidth={2.5}
                />
                <text
                  x={tx + cardW / 2}
                  y={startY + 56}
                  textAnchor="middle"
                  fill={selected ? '#FFFFFF' : '#2B2E44'}
                  fontSize={30}
                  fontWeight={800}
                  fontFamily="'IBM Plex Mono', monospace"
                >
                  {tok}
                </text>
                {spec.showAnswer && (
                  <text
                    x={tx + cardW / 2}
                    y={startY + 128}
                    textAnchor="middle"
                    fill="#49465B"
                    fontSize={16}
                    fontWeight={700}
                    fontFamily="'IBM Plex Mono', monospace"
                  >
                    {TOKEN_VALUES[tok]}
                  </text>
                )}
              </g>
            );
          })}
          {spec.showAnswer && (
            <text
              x={viewport.x + viewport.width / 2}
              y={startY + 188}
              textAnchor="middle"
              fill="#245570"
              fontSize={24}
              fontWeight={800}
              fontFamily="'IBM Plex Mono', monospace"
            >
              {spec.text.trim().toUpperCase()} = {decoded}
            </text>
          )}
        </g>
      )}
    </g>
  );
}
