import { useId } from 'react'
import { plankBridge, plankLength } from '@studytomy/game-engine/plank-bridge'
import type { Level, Setup } from '@studytomy/learning-types'
import Pip from './Pip'

const left = 100
const span = 440

function Plank({ x, y, width, pieces, laid }: {
  x: number; y: number; width: number; pieces: number; laid: number
}) {
  const step = width / pieces
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: pieces }, (_, i) => (
        <g key={i} transform={`translate(${i * step} 0)`}>
          {i < laid ? (
            <>
              <rect x="1" y="4" width={step - 2} height="30" rx="4" fill="#8a482c" />
              <rect x="1" width={step - 2} height="27" rx="4" fill="#ffc36e" stroke="#914d2d" strokeWidth="2" />
              <path d={`M6 5H${step - 7}M9 18Q${step * .55} 23 ${step - 8} 16`} stroke="#e59040" strokeWidth="2" fill="none" />
              <circle cx="8" cy="11" r="2" fill="#87492e" />
            </>
          ) : (
            <rect x="2" width={step - 4} height="27" rx="4" fill="#f8ffff" fillOpacity=".7" stroke="#286275" strokeWidth="2" strokeDasharray="5 4" />
          )}
        </g>
      ))}
    </g>
  )
}

function Landscape({ bank }: { bank: number }) {
  const id = useId()
  return (
    <>
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="#cbc1f2" /><stop offset="1" stopColor="#ffeedc" />
        </linearGradient>
        <path id={id + 'pine'} d="M0 0v-28M0-109l-20 41h11l-20 34h13l-20 29h72L17-34h11L10-68h10Z" stroke="currentColor" fill="currentColor" strokeWidth="3" />
      </defs>
      <rect width="640" height="178" fill={`url(#${id})`} />
      <circle cx="437" cy="65" r="39" fill="#fff1c4" />
      <path d="M75 54q0-14 19-14 12-33 40-8 20-5 29 10h22q10 0 10 12zM478 90q3-17 23-16 6-18 31-8 7-10 21 9 16 0 25 15z" fill="white" opacity=".83" />
      <path d="M0 104l104-36 88 47 103-94 92 81 51-22 115 63 87-48v90H0Z" fill="#9894c9" />
      <path d="M241 70l54-49 56 49-41-17-15 13-22-13z" fill="#f9f4ff" />
      <path d="M0 117q135-64 262 15 102 46 236-15 71-28 142-25v90H0" fill="#70ada4" />
      <path d="M0 150q105-34 205 4t190 3q151-68 245-31v56H0" fill="#347c74" />
      <path d="M0 168h640v166H0Z" fill="#5ac4c9" />
      <path d="M0 197q130-10 357 6t283-4v135H0Z" fill="#2495aa" />
      <path d="M0 285q180-61 341-18t299-24v91H0Z" fill="#187691" />
      <path d="M158 251h47m19 0h14m77-18h46m-71 60h75m24-10h15m42 22h46m-359-5h29M270 179h62" fill="none" stroke="#b5f5ea" strokeWidth="5" strokeLinecap="round" />
      {[0, 1].map(side => (
        <g key={side} transform={side ? `translate(${bank + left} 0) scale(-1 1)` : ''}>
          <path d="M-340 184h440v55l-25 23-10 53-130 37h-275Z" fill="#475478" />
          <path d="M-340 189H98l-10 45-42 13-20 38h-366Z" fill="#6b7390" />
          <path d="M-340 176H90q24 0 19 22t-32 17H-340Z" fill="#538853" />
          <path d="M-340 171H86q26 0 24 14t-21 13H-340Z" fill="#b1d977" />
        </g>
      ))}
      {[[18, 175, 1.43], [97, 167, .6], [565, 173, 1.08], [621, 174, 1.52]].map(([x, y, scale]) => (
        <use key={x} href={`#${id}pine`} transform={`translate(${x} ${y}) scale(${scale})`} color={scale > 1.1 ? '#175461' : '#2a736a'} />
      ))}
    </>
  )
}

export default function BridgeScene({ level, setup, solved }: { level: Level; setup: Setup; solved: boolean }) {
  const { goal, mode } = level
  const order = mode === 'order'
  const measured = mode === 'beat' || mode === 'wholes'
  const parts = Number(goal.parts)
  const pieces = Number(setup.cut ?? parts)
  const board = measured ? Number(goal[String(setup.board)]) / Number(goal.long) : 1
  const gap = measured ? Number(goal.beat ?? goal.gap) / Number(goal.long) : Number(goal.above) / parts
  const bank = order ? left + span : left + span * gap
  const steps = Object.values(setup)
  return (
    <figure className="overflow-hidden rounded-2xl bg-secondary text-primary">
      <svg viewBox="0 0 640 330" aria-hidden="true" className="block w-full">
        <Landscape bank={bank} />
        {order ? (
          <g>
            <rect x="113" y="54" width="418" height="239" rx="22" fill="#142f4b" opacity=".91" />
            {steps.map((value, index) => (
              <g key={index} transform={`translate(0 ${77 + index * 54})`}>
                <text x="159" y="22" textAnchor="middle" fontSize="23" fontWeight="bold" fill="white">{value}/{parts}</text>
                <Plank x={198} y={0} width={310} pieces={parts} laid={Number(value)} />
              </g>
            ))}
          </g>
        ) : (
          <>
            <Plank x={left} y={174} width={span * board} pieces={pieces} laid={Number(setup.take)} />
            <path d={`M${bank} 168v52`} stroke="#173450" strokeWidth="3" strokeDasharray="5 3" />
            {mode === 'build' && (
              <path d={`M${left + span * Number(goal.below) / parts} 163v56`} stroke="#a73c44" strokeWidth="5" />
            )}
            <g transform="translate(320 267)">
              <rect x="-65" y="-28" width="130" height="55" rx="27" fill="#0b354f" />
              <text y="10" textAnchor="middle" fontSize="30" fontWeight="bold" fill="white">
                {measured ? `${plankLength(level, setup)} cm` : `${setup.take}/${pieces}`}
              </text>
            </g>
          </>
        )}
        <g className="motion-safe:transition-transform motion-safe:duration-700" style={{ transform: `translate(${solved ? 583 : 60}px, 174px)` }}>
          <Pip />
        </g>
      </svg>
      <figcaption className="sr-only sm:not-sr-only sm:block sm:px-6 sm:py-3 sm:leading-relaxed">
        {plankBridge.describe(level, setup)}
      </figcaption>
    </figure>
  )
}
