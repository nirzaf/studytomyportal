import React from 'react';
import type { ScienceManipulativeProps } from './science-types';

export interface KeyNode {
  readonly id: string;
  readonly question: string;
  readonly yesTarget: string;
  readonly noTarget: string;
}

export interface KeyTree {
  readonly rootId: string;
  readonly nodes: Readonly<Record<string, KeyNode>>;
  readonly outcomes: Readonly<Record<string, string>>;
}

export const DICHOTOMOUS_TREES: Readonly<
  Record<'animals' | 'plants', KeyTree>
> = {
  animals: {
    rootId: 'has-backbone',
    nodes: {
      'has-backbone': {
        id: 'has-backbone',
        question: 'Does it have a backbone (vertebrate)?',
        yesTarget: 'has-feathers',
        noTarget: 'has-six-legs',
      },
      'has-feathers': {
        id: 'has-feathers',
        question: 'Does it have feathers and wings?',
        yesTarget: 'result-bird',
        noTarget: 'has-gills',
      },
      'has-gills': {
        id: 'has-gills',
        question: 'Does it breathe with gills and have fins?',
        yesTarget: 'result-fish',
        noTarget: 'result-mammal-or-other',
      },
      'has-six-legs': {
        id: 'has-six-legs',
        question: 'Does it have 6 jointed legs and 3 body parts?',
        yesTarget: 'result-insect',
        noTarget: 'result-snail-or-worm',
      },
    },
    outcomes: {
      'result-bird': 'Vertebrate: Bird',
      'result-fish': 'Vertebrate: Fish',
      'result-mammal-or-other': 'Vertebrate: Mammal / Reptile / Amphibian',
      'result-insect': 'Invertebrate: Insect',
      'result-snail-or-worm': 'Invertebrate: Snail, Spider, or Worm',
    },
  },
  plants: {
    rootId: 'produces-flowers',
    nodes: {
      'produces-flowers': {
        id: 'produces-flowers',
        question: 'Does the plant produce flowers and seeds?',
        yesTarget: 'woody-trunk',
        noTarget: 'has-fronds',
      },
      'woody-trunk': {
        id: 'woody-trunk',
        question: 'Does it have a tall woody trunk?',
        yesTarget: 'result-tree',
        noTarget: 'result-grass-herb',
      },
      'has-fronds': {
        id: 'has-fronds',
        question: 'Does it have divided leaves called fronds?',
        yesTarget: 'result-fern',
        noTarget: 'result-moss',
      },
    },
    outcomes: {
      'result-tree': 'Flowering plant: Tree / Shrub',
      'result-grass-herb': 'Flowering plant: Grass / Garden flower',
      'result-fern': 'Non-flowering plant: Fern (spores)',
      'result-moss': 'Non-flowering plant: Moss (spores)',
    },
  },
};

export function stepDichotomousKey(
  tree: KeyTree,
  answers: Readonly<Record<string, 'yes' | 'no'>>,
): {
  readonly trail: readonly {
    readonly nodeId: string;
    readonly question: string;
    readonly answer?: 'yes' | 'no';
  }[];
  readonly currentNode?: KeyNode;
  readonly outcome?: string;
} {
  const trail: { nodeId: string; question: string; answer?: 'yes' | 'no' }[] =
    [];
  let currentId = tree.rootId;
  let guard = 0;
  while (guard < 12) {
    guard += 1;
    if (Object.hasOwn(tree.outcomes, currentId)) {
      return { trail, outcome: tree.outcomes[currentId] };
    }
    const node = tree.nodes[currentId];
    if (!node) return { trail };
    const ans = answers[node.id];
    trail.push({ nodeId: node.id, question: node.question, answer: ans });
    if (!ans) {
      return { trail, currentNode: node };
    }
    currentId = ans === 'yes' ? node.yesTarget : node.noTarget;
  }
  return { trail };
}

export function DichotomousKeyExplorer({
  spec,
  response,
  idPrefix,
  viewport,
}: ScienceManipulativeProps<'dichotomous-key-explorer'>) {
  const tree = DICHOTOMOUS_TREES[spec.domain];
  const mergedAnswers: Record<string, 'yes' | 'no'> = { ...spec.answers };
  if (response) {
    for (const [k, v] of Object.entries(response)) {
      if (v === 'yes' || v === 'no') mergedAnswers[k] = v;
    }
  }
  const state = stepDichotomousKey(tree, mergedAnswers);
  const startX = viewport.x + 60;
  const startY = viewport.y + 80;

  return (
    <g id={`${idPrefix}-dichotomous-key`}>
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
        x={startX}
        y={viewport.y + 44}
        fontSize="20"
        fontWeight="700"
        fill="#0f172a"
        fontFamily="system-ui, sans-serif"
      >
        Dichotomous Key Explorer ({spec.domain})
      </text>

      {state.trail.map((step, index) => {
        const y = startY + index * 96;
        return (
          <g key={step.nodeId} transform={`translate(${startX}, ${y})`}>
            <rect
              x="0"
              y="0"
              width={viewport.width - 120}
              height="74"
              rx="10"
              fill={step.answer ? '#e0f2fe' : '#ffffff'}
              stroke="#0284c7"
              strokeWidth="2"
            />
            <text
              x="20"
              y="32"
              fontSize="16"
              fontWeight="700"
              fill="#0f172a"
              fontFamily="system-ui, sans-serif"
            >
              Step {index + 1}: {step.question}
            </text>
            <text
              x="20"
              y="56"
              fontSize="14"
              fontWeight="600"
              fill="#0369a1"
              fontFamily="system-ui, sans-serif"
            >
              {step.answer
                ? `Answer: ${step.answer.toUpperCase()}`
                : 'Choose Yes or No using the controls below.'}
            </text>
          </g>
        );
      })}

      {state.outcome && (
        <g
          transform={`translate(${startX}, ${startY + state.trail.length * 96})`}
        >
          <rect
            x="0"
            y="0"
            width={viewport.width - 120}
            height="76"
            rx="12"
            fill="#dcfce7"
            stroke="#16a34a"
            strokeWidth="3"
          />
          <text
            x="24"
            y="45"
            fontSize="18"
            fontWeight="700"
            fill="#14532d"
            fontFamily="system-ui, sans-serif"
          >
            Identified: {state.outcome}
          </text>
        </g>
      )}
    </g>
  );
}
