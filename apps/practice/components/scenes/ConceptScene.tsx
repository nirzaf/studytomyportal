import React from 'react';
import type {
  InteractiveManipulativeSpec,
  LessonBlock,
  SceneSpec,
  VisualKeyframe,
} from '../../lib/curriculum/types';
import { ManipulativeSvg } from '../manipulatives/registry';

function wrapLines(text: string, maxChars: number): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    if (!current) {
      current = w;
    } else if (current.length + 1 + w.length <= maxChars) {
      current += ` ${w}`;
    } else {
      lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function interpolateSpec(
  a: InteractiveManipulativeSpec,
  b: InteractiveManipulativeSpec,
  t: number,
  reducedMotion: boolean,
): InteractiveManipulativeSpec {
  if (reducedMotion || a.kind !== b.kind || t <= 0) return a;
  if (t >= 1) return b;
  const lerp = (x: number, y: number) => x + (y - x) * t;

  if (a.kind === 'protractor' && b.kind === 'protractor') {
    return {
      ...a,
      baseDeg: lerp(a.baseDeg, b.baseDeg),
      sweepDeg: lerp(a.sweepDeg, b.sweepDeg),
    };
  }
  if (a.kind === 'clock' && b.kind === 'clock') {
    return {
      ...a,
      totalMinutes: Math.round(lerp(a.totalMinutes, b.totalMinutes)),
    };
  }
  if (
    a.kind === 'coordinates' &&
    b.kind === 'coordinates' &&
    a.points.length === b.points.length
  ) {
    return {
      ...a,
      points: a.points.map((pt, idx) => ({
        id: pt.id,
        point: {
          x: Number(lerp(pt.point.x, b.points[idx].point.x).toFixed(3)),
          y: Number(lerp(pt.point.y, b.points[idx].point.y).toFixed(3)),
        },
      })),
    };
  }
  return a;
}

export function resolveVisualKeyframe(
  frames: readonly VisualKeyframe[],
  localMs: number,
  reducedMotion: boolean,
): InteractiveManipulativeSpec | null {
  if (frames.length === 0) return null;
  let idx = 0;
  for (let i = 0; i < frames.length; i += 1) {
    if (frames[i].atMs <= localMs) idx = i;
  }
  const curr = frames[idx];
  const next = frames[idx + 1];
  if (!next || next.atMs <= curr.atMs) return curr.spec;
  const t = Math.max(
    0,
    Math.min(1, (localMs - curr.atMs) / (next.atMs - curr.atMs)),
  );
  return interpolateSpec(curr.spec, next.spec, t, reducedMotion);
}

function blockToLines(block: LessonBlock): string[] {
  switch (block.kind) {
    case 'paragraph':
      return wrapLines(block.text, 44);
    case 'equation':
      return [block.text];
    case 'list':
      return block.items.flatMap((it) => wrapLines(`• ${it}`, 44));
    case 'table':
      return [
        block.data.columnLabels.join(' | '),
        ...block.data.rowLabels.map(
          (r, ri) =>
            `${r}: ${block.data.cells[ri]
              .map((c) =>
                c === null ? '—' : c.d === 1 ? String(c.n) : `${c.n}/${c.d}`,
              )
              .join(' | ')}`,
        ),
      ];
  }
}

export function ConceptScene({
  scene,
  localMs,
  mode,
  idPrefix,
  reducedMotion,
}: {
  scene: SceneSpec;
  localMs: number;
  mode: 'interactive' | 'export';
  idPrefix: string;
  reducedMotion: boolean;
}) {
  if (scene.visual.renderer !== 'manipulative') return null;
  const activeSpec = resolveVisualKeyframe(
    scene.visual.frames,
    localMs,
    reducedMotion,
  );
  const allLines = scene.blocks.flatMap(blockToLines).slice(0, 12);

  return (
    <g data-scene-renderer="concept">
      {activeSpec && (
        <ManipulativeSvg
          spec={activeSpec}
          response={null}
          onChange={() => {}}
          onSpecChange={() => {}}
          disabled={true}
          idPrefix={`${idPrefix}-${scene.id}`}
          viewport={{ x: 40, y: 92, width: 780, height: 500 }}
          reducedMotion={reducedMotion}
          renderMode={mode === 'export' ? 'export' : 'live'}
        />
      )}
      {/* Right-hand instructional teaching card rendered purely in SVG */}
      <rect
        x={844}
        y={96}
        width={400}
        height={492}
        rx={16}
        fill="#FFFFFF"
        stroke="#CBD5E1"
        strokeWidth={1.5}
      />
      <rect x={844} y={96} width={400} height={46} rx={14} fill="#F4EFDA" />
      <text
        x={864}
        y={125}
        fill="#245570"
        fontSize={15}
        fontWeight={800}
        fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
      >
        {scene.role.toUpperCase()} · SCENE {scene.number}
      </text>
      <text
        x={864}
        y={170}
        fill="#2B2E44"
        fontSize={20}
        fontWeight={800}
        fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
      >
        {scene.title.slice(0, 34)}
      </text>
      <text
        x={864}
        y={204}
        fill="#49465B"
        fontSize={16}
        fontWeight={500}
        fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
      >
        {allLines.map((line, idx) => (
          <tspan key={idx} x={864} dy={idx === 0 ? 0 : 24}>
            {line}
          </tspan>
        ))}
      </text>
    </g>
  );
}
