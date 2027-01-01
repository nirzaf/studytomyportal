import React from 'react';
import type { ScienceManipulativeProps } from './science-types';

export interface FoodWebNode {
  readonly id: string;
  readonly label: string;
  readonly role: 'sun' | 'producer' | 'herbivore' | 'predator';
  readonly x: number;
  readonly y: number;
}

export const FOOD_WEB_NODES: readonly FoodWebNode[] = [
  { id: 'sun', label: 'Sun', role: 'sun', x: 110, y: 240 },
  { id: 'grass', label: 'Grass (Producer)', role: 'producer', x: 320, y: 150 },
  {
    id: 'clover',
    label: 'Clover (Producer)',
    role: 'producer',
    x: 320,
    y: 330,
  },
  {
    id: 'rabbit',
    label: 'Rabbit (Herbivore)',
    role: 'herbivore',
    x: 600,
    y: 150,
  },
  {
    id: 'snail',
    label: 'Snail (Herbivore)',
    role: 'herbivore',
    x: 600,
    y: 330,
  },
  { id: 'fox', label: 'Fox (Predator)', role: 'predator', x: 870, y: 240 },
];

export function simulateFoodWebRipple(
  links: readonly { readonly fromId: string; readonly toId: string }[],
  removedId: string | null,
): { readonly declinedIds: readonly string[] } {
  if (!removedId) return { declinedIds: [] };
  const declined = new Set<string>([removedId]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const node of FOOD_WEB_NODES) {
      if (declined.has(node.id) || node.role === 'sun') continue;
      const feeders = links.filter((l) => l.toId === node.id);
      if (feeders.length > 0 && feeders.every((l) => declined.has(l.fromId))) {
        declined.add(node.id);
        changed = true;
      }
    }
  }
  return { declinedIds: [...declined] };
}

const ROLE_COLORS: Readonly<Record<FoodWebNode['role'], string>> = {
  sun: '#fef08a',
  producer: '#bbf7d0',
  herbivore: '#bae6fd',
  predator: '#fecaca',
};

export function FoodWebBuilder({
  spec,
  response,
  idPrefix,
  viewport,
}: ScienceManipulativeProps<'food-web-builder'>) {
  const removedId = response?.removedId ?? spec.removedId;
  const ripple = simulateFoodWebRipple(spec.links, removedId);
  const nodeMap = new Map(FOOD_WEB_NODES.map((n) => [n.id, n]));

  return (
    <g id={`${idPrefix}-food-web`}>
      <rect
        x={viewport.x}
        y={viewport.y}
        width={viewport.width}
        height={viewport.height}
        rx="16"
        fill="#f8fafc"
        stroke="#cbd5e1"
        strokeWidth="2"
      />
      <text
        x={viewport.x + 40}
        y={viewport.y + 42}
        fontSize="20"
        fontWeight="700"
        fill="#0f172a"
        fontFamily="system-ui, sans-serif"
      >
        Food Web & Energy Transfer Arrows (
        {removedId ? `Removed: ${removedId}` : 'All populations stable'})
      </text>

      {spec.links.map((link, idx) => {
        const from = nodeMap.get(link.fromId);
        const to = nodeMap.get(link.toId);
        if (!from || !to) return null;
        const fx = viewport.x + from.x + 65;
        const fy = viewport.y + from.y + 25;
        const tx = viewport.x + to.x - 65;
        const ty = viewport.y + to.y + 25;
        return (
          <g key={`${link.fromId}-${link.toId}-${idx}`}>
            <line
              x1={fx}
              y1={fy}
              x2={tx}
              y2={ty}
              stroke="#0f172a"
              strokeWidth="3"
            />
            <circle cx={tx} cy={ty} r="5" fill="#0f172a" />
          </g>
        );
      })}

      {FOOD_WEB_NODES.map((node) => {
        const affected = ripple.declinedIds.includes(node.id);
        return (
          <g
            key={node.id}
            transform={`translate(${viewport.x + node.x - 75}, ${viewport.y + node.y - 5})`}
          >
            <rect
              x="0"
              y="0"
              width="150"
              height="60"
              rx="10"
              fill={affected ? '#f1f5f9' : ROLE_COLORS[node.role]}
              stroke={affected ? '#dc2626' : '#334155'}
              strokeWidth={affected ? 3 : 2}
              strokeDasharray={affected ? '5 4' : undefined}
            />
            <text
              x="75"
              y="35"
              textAnchor="middle"
              fontSize="13"
              fontWeight="700"
              fill={affected ? '#991b1b' : '#0f172a'}
              fontFamily="system-ui, sans-serif"
            >
              {node.label}
            </text>
          </g>
        );
      })}
    </g>
  );
}
