import React from 'react'
import { cn } from '@/lib/utils'

/**
 * A close crop of the Studytomy mark: the lobes of the brain and the circuit
 * traces that run through them, in flat brand tokens. Purely decorative.
 */
export default function AuthBrandArt({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 640 400"
      preserveAspectRatio="xMidYMin slice"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={cn('pointer-events-none', className)}
    >
      <g className="fill-chart-2">
        <circle cx="330" cy="236" r="118" />
      </g>
      <g className="fill-primary">
        <circle cx="86" cy="286" r="150" />
        <circle cx="222" cy="352" r="132" />
      </g>
      <g className="fill-chart-1">
        <circle cx="494" cy="214" r="166" />
        <circle cx="610" cy="330" r="150" />
        <circle cx="420" cy="376" r="112" />
      </g>
      <g className="stroke-accent" strokeWidth="11" strokeLinecap="round">
        <path d="M118 214C122 268 58 268 54 324S22 392 -6 404" />
        <path d="M184 270C188 324 124 324 120 372S104 408 96 420" />
        <path d="M252 314C254 356 198 358 194 420" />
        <path d="M392 268C446 330 494 232 556 262S628 326 660 316" />
        <path d="M408 344C462 386 512 306 566 334S620 392 660 388" />
        <path d="M500 128C504 176 566 168 584 204S624 246 660 240" />
      </g>
      <g className="fill-accent">
        <circle cx="118" cy="210" r="16" />
        <circle cx="184" cy="266" r="16" />
        <circle cx="252" cy="310" r="16" />
        <circle cx="389" cy="264" r="16" />
        <circle cx="404" cy="341" r="16" />
        <circle cx="500" cy="124" r="16" />
      </g>
    </svg>
  )
}
