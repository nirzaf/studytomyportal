'use client'

import { useState } from 'react'
import { kgG, ordinal, superscript } from './lessonPlaygrounds'
import { div, formatDecimal, formatRational, gcd, mul, parseNumericAnswer, rational } from './rational'
import { Choice, Controls, Figure, Note, Readout, Slider, type ExplorerProps } from './explorerKit'

const chip = 'inline-flex min-w-9 items-center justify-center rounded-md border px-2 py-1 text-sm font-semibold tabular-nums'

function FractionBar({ top, bottom, label }: { top: number; bottom: number; label: string }) {
  const wholes = Math.max(1, Math.ceil(top / bottom))
  return (
    <div className="grid gap-1" role="img" aria-label={label}>
      {Array.from({ length: wholes }, (_, w) => (
        <div key={w} className="grid h-8 gap-0.5 overflow-hidden rounded" style={{ gridTemplateColumns: `repeat(${bottom}, minmax(0, 1fr))` }}>
          {Array.from({ length: bottom }, (_, i) => (
            <span key={i} aria-hidden="true" className={w * bottom + i < top ? 'bg-primary' : 'bg-muted'} />
          ))}
        </div>
      ))}
    </div>
  )
}

export function FractionsExplorer({ mode }: ExplorerProps) {
  const [a, setA] = useState(mode === 'divide' ? 3 : 2)
  const [b, setB] = useState(mode === 'divide' ? 4 : 3)
  const [c, setC] = useState(mode === 'divide' ? 1 : 3)
  const [d, setD] = useState(mode === 'divide' ? 8 : 4)
  const [k, setK] = useState(2)
  const top = Math.min(a, b * 3)
  const first = rational(top, b)

  if (mode === 'multiply') {
    const p = Math.min(a, b)
    const q = Math.min(c, d)
    const product = mul(rational(p, b), rational(q, d))
    const size = 200
    return (
      <div className="grid gap-4">
        <Figure label={`Area model: ${p}/${b} of the columns and ${q}/${d} of the rows overlap in ${p * q} of ${b * d} cells`} viewBox="0 0 320 220">
          {Array.from({ length: d }, (_, row) => Array.from({ length: b }, (_, col) => {
            const inCols = col < p
            const inRows = row < q
            return <rect key={`${row}-${col}`} x={60 + (col * size) / b} y={10 + (row * size) / d} width={size / b} height={size / d}
              className={inCols && inRows ? 'fill-primary' : inCols ? 'fill-chart-2/60' : inRows ? 'fill-accent' : 'fill-background'}
              stroke="currentColor" strokeWidth={1} />
          }))}
        </Figure>
        <Controls>
          <Slider label="First numerator" value={p} min={1} max={b} onChange={setA} />
          <Slider label="First denominator" value={b} min={2} max={8} onChange={value => { setB(value); setA(x => Math.min(x, value)) }} />
          <Slider label="Second numerator" value={q} min={1} max={d} onChange={setC} />
          <Slider label="Second denominator" value={d} min={2} max={8} onChange={value => { setD(value); setC(x => Math.min(x, value)) }} />
        </Controls>
        <Readout>{p}/{b} × {q}/{d} = {p * q}/{b * d}{formatRational(product) !== `${p * q}/${b * d}` ? ` = ${formatRational(product)} in simplest form` : ''}</Readout>
        <Note>Yellow columns show the first fraction and cream rows the second. The dark overlap is the product: multiply the numerators and the denominators.</Note>
      </div>
    )
  }

  if (mode === 'divide') {
    const divisor = rational(Math.min(c, d * 2), d)
    const quotient = div(first, divisor)
    return (
      <div className="grid gap-4">
        <FractionBar top={top} bottom={b} label={`${formatRational(first, true)} shaded`} />
        <FractionBar top={divisor.n} bottom={divisor.d} label={`${formatRational(divisor, true)} shaded`} />
        <Controls>
          <Slider label="Numerator being divided" value={top} min={1} max={b * 3} onChange={setA} />
          <Slider label="Its denominator" value={b} min={2} max={8} onChange={setB} />
          <Slider label="Divisor numerator" value={Math.min(c, d * 2)} min={1} max={d * 2} onChange={setC} />
          <Slider label="Divisor denominator" value={d} min={2} max={10} onChange={setD} />
        </Controls>
        <Readout>
          {formatRational(first, true)} ÷ {formatRational(divisor, true)} = {formatRational(first)} × {divisor.d}/{divisor.n} = {formatRational(quotient, true)}
        </Readout>
        <Note>Dividing asks how many of the second amount fit into the first. Flip the divisor to its reciprocal and multiply.</Note>
      </div>
    )
  }

  return (
    <div className="grid gap-4">
      <FractionBar top={top} bottom={b} label={`${top}/${b} shaded`} />
      <FractionBar top={top * k} bottom={b * k} label={`${top * k}/${b * k} shaded`} />
      <Controls>
        <Slider label="Numerator" value={top} min={1} max={b * 3} onChange={setA} />
        <Slider label="Denominator" value={b} min={2} max={10} onChange={setB} />
        <Slider label="Multiply top and bottom by" value={k} min={1} max={5} onChange={setK} />
      </Controls>
      <Readout>
        {top}/{b} = {top * k}/{b * k}
        {top > b ? ` = ${formatRational(first, true)} as a mixed number` : ''}
        {first.d !== b ? `, and ${formatRational(first)} in simplest form` : ''}
      </Readout>
      <Note>Both bars cover the same amount: multiplying the numerator and denominator by the same number gives an equivalent fraction.</Note>
    </div>
  )
}

function NumberLine({ start, end, label }: { start: number; end: number; label: string }) {
  const x = (n: number) => 20 + ((n + 20) * 280) / 40
  return (
    <Figure label={label} viewBox="0 0 320 90">
      <defs>
        <marker id="lesson-arrow" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" className="fill-chart-1" />
        </marker>
      </defs>
      <line x1={20} y1={60} x2={300} y2={60} className="stroke-primary" strokeWidth={2} />
      {Array.from({ length: 41 }, (_, i) => i - 20).map(n => (
        <g key={n}>
          <line x1={x(n)} y1={n % 5 === 0 ? 52 : 56} x2={x(n)} y2={n % 5 === 0 ? 68 : 64} className="stroke-primary" strokeWidth={n === 0 ? 2 : 1} />
          {n % 5 === 0 && <text x={x(n)} y={82} textAnchor="middle" className="fill-muted-foreground text-[10px]">{n}</text>}
        </g>
      ))}
      <circle cx={x(start)} cy={60} r={5} className="fill-primary" />
      {start !== end && <path d={`M ${x(start)} 48 Q ${(x(start) + x(end)) / 2} 14 ${x(end)} 48`} className="fill-none stroke-chart-1" strokeWidth={2.5} markerEnd="url(#lesson-arrow)" />}
      <circle cx={x(end)} cy={60} r={6} className="fill-chart-1" />
    </Figure>
  )
}

export function DirectedNumbersExplorer({ mode }: ExplorerProps) {
  const [a, setA] = useState(mode === 'multiply' ? -3 : -4)
  const [b, setB] = useState(mode === 'multiply' ? 4 : 7)
  const [op, setOp] = useState<'×' | '÷'>('×')
  const s = (n: number) => (n < 0 ? `(${n})` : `${n}`)

  if (mode === 'multiply') {
    const x = b === 0 && op === '÷' ? 1 : b
    const product = a * x
    return (
      <div className="grid gap-4">
        <Choice label="Operation" value={op} options={[{ value: '×', label: 'Multiply' }, { value: '÷', label: 'Divide' }] as const} onChange={setOp} />
        <Controls>
          <Slider label="First number" value={a} min={-9} max={9} onChange={setA} />
          <Slider label="Second number" value={x} min={-9} max={9} onChange={value => setB(op === '÷' && value === 0 ? 1 : value)} />
        </Controls>
        <Readout>
          {op === '×' ? `${s(a)} × ${s(x)} = ${product}` : `${s(product)} ÷ ${s(x)} = ${a}`}
        </Readout>
        <div className="grid grid-cols-3 gap-1 text-center text-sm" role="table" aria-label="Sign rules">
          {[['', '+', '−'], ['+', '+', '−'], ['−', '−', '+']].map((row, r) => row.map((cell, col) => {
            const signA = op === '×' ? a : product
            const active = r > 0 && col > 0 && (r === 1) === (signA >= 0) && (col === 1) === (x >= 0)
            return <span key={`${r}-${col}`} role="cell" className={`rounded py-2 font-semibold ${r === 0 || col === 0 ? 'text-muted-foreground' : active ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>{cell}</span>
          }))}
        </div>
        <Note>Work with the magnitudes first, then use the signs: same signs give a positive answer, different signs give a negative answer.</Note>
      </div>
    )
  }

  const result = mode === 'subtract' ? a - b : a + b
  return (
    <div className="grid gap-4">
      <NumberLine start={a} end={result} label={`Start at ${a} and move ${Math.abs(result - a)} ${result >= a ? 'right' : 'left'} to ${result}`} />
      <Controls>
        <Slider label="Start at" value={a} min={-10} max={10} onChange={setA} />
        <Slider label={mode === 'subtract' ? 'Subtract' : 'Add'} value={b} min={-10} max={10} onChange={setB} />
      </Controls>
      <Readout>
        {mode === 'subtract' ? `${s(a)} − ${s(b)} = ${s(a)} + ${s(-b)} = ${result}` : `${s(a)} + ${s(b)} = ${result}`}
      </Readout>
      <Note>{mode === 'subtract'
        ? 'Subtracting a number is the same as adding its additive inverse, so the arrow turns round when you subtract a negative number.'
        : 'Adding a positive number moves right; adding a negative number moves left. The arrow is as long as the magnitude.'}</Note>
    </div>
  )
}

function term(coefficient: number, letter: string, first: boolean) {
  if (coefficient === 0) return ''
  const sign = coefficient < 0 ? (first ? '−' : ' − ') : first ? '' : ' + '
  const size = Math.abs(coefficient)
  return `${sign}${size === 1 && letter ? '' : size}${letter}`
}

function expression(terms: [number, string][]) {
  let first = true
  let out = ''
  for (const [coefficient, letter] of terms) {
    if (!coefficient) continue
    out += term(coefficient, letter, first)
    first = false
  }
  return out || '0'
}

export function AlgebraExplorer({ mode }: ExplorerProps) {
  const [a, setA] = useState(3)
  const [b, setB] = useState(mode === 'expression' ? 2 : -4)
  const [c, setC] = useState(mode === 'collect' ? -1 : 5)
  const [d, setD] = useState(3)
  const [k, setK] = useState(-2)
  const [x, setX] = useState(2)
  const [y, setY] = useState(-1)
  const [z, setZ] = useState(3)
  const s = (n: number) => (n < 0 ? `(${n})` : `${n}`)

  if (mode === 'substitute') {
    const value = 2 * x + 3 * y - z
    return (
      <div className="grid gap-4">
        <p className="text-lg font-semibold text-foreground">2x + 3y − z</p>
        <Controls>
          <Slider label="x" value={x} min={-6} max={6} onChange={setX} />
          <Slider label="y" value={y} min={-6} max={6} onChange={setY} />
          <Slider label="z" value={z} min={-6} max={6} onChange={setZ} />
        </Controls>
        <Readout>2 × {s(x)} + 3 × {s(y)} − {s(z)} = {2 * x} + {s(3 * y)} − {s(z)} = {value}</Readout>
        <Note>Put each value in brackets before you multiply, so the signs stay correct.</Note>
      </div>
    )
  }

  if (mode === 'expand') {
    const kk = k === 0 ? 1 : k
    const left = kk * (a * x + b)
    return (
      <div className="grid gap-4">
        <Controls>
          <Slider label="Number outside the brackets" value={kk} min={-6} max={6} onChange={value => setK(value === 0 ? 1 : value)} />
          <Slider label="Coefficient of x" value={a} min={1} max={6} onChange={setA} />
          <Slider label="Constant inside" value={b} min={-6} max={6} onChange={setB} />
          <Slider label="Test with x =" value={x} min={-5} max={5} onChange={setX} />
        </Controls>
        <Readout>{s(kk)}({expression([[a, 'x'], [b, '']])}) = {expression([[kk * a, 'x'], [kk * b, '']])}</Readout>
        <p className="text-sm text-foreground">Check with x = {x}: {s(kk)} × ({a} × {s(x)} {b < 0 ? '−' : '+'} {Math.abs(b)}) = {left}, and {kk * a} × {s(x)} {kk * b < 0 ? '−' : '+'} {Math.abs(kk * b)} = {kk * a * x + kk * b}.</p>
        <Note>Multiply every term inside the brackets by the number outside. A negative number outside changes every sign inside.</Note>
      </div>
    )
  }

  if (mode === 'collect') {
    return (
      <div className="grid gap-4">
        <Controls>
          <Slider label="First x coefficient" value={a} min={-6} max={6} onChange={setA} />
          <Slider label="First y coefficient" value={b} min={-6} max={6} onChange={setB} />
          <Slider label="Second x coefficient" value={c} min={-6} max={6} onChange={setC} />
          <Slider label="Second y coefficient" value={d} min={-6} max={6} onChange={setD} />
        </Controls>
        <Readout>({expression([[a, 'x'], [b, 'y']])}) + ({expression([[c, 'x'], [d, 'y']])}) = {expression([[a + c, 'x'], [b + d, 'y']])}</Readout>
        <div className="flex flex-wrap gap-2" aria-hidden="true">
          {[[a, 'x'], [c, 'x'], [b, 'y'], [d, 'y']].map(([n, letter], i) => (
            <span key={i} className={`${chip} ${letter === 'x' ? 'border-primary bg-primary/10' : 'border-chart-1 bg-chart-1/10'}`}>{term(Number(n), String(letter), true) || `0${letter}`}</span>
          ))}
        </div>
        <Note>Only like terms combine: x terms with x terms and y terms with y terms.</Note>
      </div>
    )
  }

  return (
    <div className="grid gap-4">
      <Controls>
        <Slider label="Coefficient of x" value={a} min={-9} max={9} onChange={setA} />
        <Slider label="Coefficient of y" value={b} min={-9} max={9} onChange={setB} />
        <Slider label="Constant term" value={c} min={-9} max={9} onChange={setC} />
      </Controls>
      <Readout>{expression([[a, 'x'], [b, 'y'], [c, '']])}</Readout>
      <ul className="grid gap-2 text-sm sm:grid-cols-3">
        <li className="rounded-md border border-border p-3">Coefficient of x: <span className="font-semibold">{a}</span></li>
        <li className="rounded-md border border-border p-3">Coefficient of y: <span className="font-semibold">{b}</span></li>
        <li className="rounded-md border border-border p-3">Constant term: <span className="font-semibold">{c}</span></li>
      </ul>
      <Note>x and y are variables: they can stand for different numbers. A coefficient keeps its sign, so in 5 − 2y the coefficient of y is −2.</Note>
    </div>
  )
}

function factorsOf(n: number) {
  return Array.from({ length: n }, (_, i) => i + 1).filter(i => n % i === 0)
}

export function FactorsExplorer({ mode }: ExplorerProps) {
  const [a, setA] = useState(18)
  const [b, setB] = useState(24)
  const [k, setK] = useState(-4)
  const [p, setP] = useState(3)
  const [q, setQ] = useState(-5)
  const [taken, setTaken] = useState<number | null>(null)

  if (mode === 'factorise') {
    const kk = k === 0 ? 2 : k
    const qq = q === 0 ? 1 : q
    const left = kk * p
    const right = kk * qq
    const hcf = gcd(left, right)
    const options = factorsOf(hcf).flatMap(f => [f, -f]).filter(f => f !== 1)
    return (
      <div className="grid gap-4">
        <Controls>
          <Slider label="Common factor to hide" value={kk} min={-6} max={6} onChange={value => { setK(value === 0 ? 2 : value); setTaken(null) }} />
          <Slider label="Coefficient of x inside" value={p} min={1} max={6} onChange={value => { setP(value); setTaken(null) }} />
          <Slider label="Constant inside" value={qq} min={-6} max={6} onChange={value => { setQ(value === 0 ? 1 : value); setTaken(null) }} />
        </Controls>
        <p className="text-lg font-semibold text-foreground">Factorise {expression([[left, 'x'], [right, '']])}</p>
        <fieldset className="grid gap-1.5">
          <legend className="mb-1 text-sm font-medium text-foreground">Take out a common factor</legend>
          <div className="flex flex-wrap gap-2">
            {options.map(f => (
              <button key={f} type="button" aria-pressed={taken === f} onClick={() => setTaken(f)}
                className={`${chip} min-h-11 border-border hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground`}>{f}</button>
            ))}
          </div>
        </fieldset>
        <Readout>
          {taken === null
            ? 'Pick a factor that divides both terms.'
            : `${expression([[left, 'x'], [right, '']])} = ${taken < 0 ? `(${taken})` : taken}(${expression([[left / taken, 'x'], [right / taken, '']])})${Math.abs(taken) === hcf ? '. Fully factorised: nothing else divides both terms.' : `. Not finished: ${hcf / Math.abs(taken)} still divides both terms.`}`}
        </Readout>
        <Note>Taking out a negative factor changes the sign of every term inside the brackets. Expand your answer to check it.</Note>
      </div>
    )
  }

  const fa = factorsOf(a)
  const fb = factorsOf(b)
  const hcf = gcd(a, b)
  const list = (values: number[], other: number[]) => (
    <div className="flex flex-wrap gap-1.5">
      {values.map(v => <span key={v} className={`${chip} ${v === hcf ? 'border-chart-1 bg-chart-1 text-white' : other.includes(v) ? 'border-primary bg-primary/10' : 'border-border text-muted-foreground'}`}>{v}</span>)}
    </div>
  )
  return (
    <div className="grid gap-4">
      <Controls>
        <Slider label="First number" value={a} min={2} max={72} onChange={setA} />
        <Slider label="Second number" value={b} min={2} max={72} onChange={setB} />
      </Controls>
      <div className="grid gap-3">
        <div><p className="mb-1 text-sm font-medium">Factors of {a}</p>{list(fa, fb)}</div>
        <div><p className="mb-1 text-sm font-medium">Factors of {b}</p>{list(fb, fa)}</div>
      </div>
      <Readout>Common factors: {fa.filter(v => fb.includes(v)).join(', ')}. The highest common factor of {a} and {b} is {hcf}.</Readout>
      <Note>For algebraic terms, take the HCF of the numbers and every letter that is in all the terms, such as 4a from 8a and 12ab.</Note>
    </div>
  )
}

function primeFactors(n: number) {
  const out: number[] = []
  let rest = n
  for (let p = 2; p * p <= rest; p++) while (rest % p === 0) { out.push(p); rest /= p }
  if (rest > 1) out.push(rest)
  return out
}

export function SquareRootsExplorer({ mode }: ExplorerProps) {
  const [n, setN] = useState(mode === 'observation' ? 24 : 12)
  const square = n * n

  if (mode === 'prime-factors') {
    const primes = primeFactors(square)
    const pairs: number[] = []
    for (let i = 0; i < primes.length; i += 2) pairs.push(primes[i])
    return (
      <div className="grid gap-4">
        <Slider label="Choose the root" value={n} min={2} max={40} onChange={setN} />
        <p className="text-lg font-semibold text-foreground">{square} = {primes.join(' × ')}</p>
        <div className="flex flex-wrap gap-2" aria-hidden="true">
          {pairs.map((p, i) => <span key={i} className={`${chip} border-primary bg-accent`}>{p} × {p}</span>)}
        </div>
        <Readout>√{square} = {pairs.join(' × ')} = {n}</Readout>
        <Note>Group equal prime factors into pairs. Take one factor from each pair and multiply them to get the square root.</Note>
      </div>
    )
  }

  if (mode === 'observation') {
    const tens = Math.floor(n / 10) * 10
    const digits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(dg => (dg * dg) % 10 === square % 10)
    return (
      <div className="grid gap-4">
        <Slider label="Hidden root" value={n} min={11} max={39} onChange={setN} />
        <p className="text-lg font-semibold text-foreground">Find √{square} by observation</p>
        <ol className="grid gap-2 text-sm">
          <li className="rounded-md border border-border p-3">{tens}² = {tens * tens} and {tens + 10}² = {(tens + 10) ** 2}, so the root is between {tens} and {tens + 10}.</li>
          <li className="rounded-md border border-border p-3">{square} ends in {square % 10}, so the root ends in {digits.join(' or ')}.</li>
          <li className="rounded-md border border-border p-3">Try {digits.map(dg => tens + dg).filter(v => v > tens && v < tens + 10).map(v => `${v}² = ${v * v}`).join(' and ')}.</li>
        </ol>
        <Readout>√{square} = {n}</Readout>
      </div>
    )
  }

  const shown = Math.min(n, 20)
  return (
    <div className="grid gap-4">
      <Slider label="Number to square" value={n} min={1} max={40} onChange={setN} />
      <div className="mx-auto grid w-fit gap-px" style={{ gridTemplateColumns: `repeat(${shown}, 0.6rem)` }} aria-hidden="true">
        {Array.from({ length: shown * shown }, (_, i) => <span key={i} className="aspect-square bg-primary" />)}
      </div>
      <Readout>{n}² = {n} × {n} = {square}. Its units digit is {square % 10}, the same as the units digit of {n % 10}² = {(n % 10) ** 2}.</Readout>
      <Note>A perfect square can only end in 0, 1, 4, 5, 6 or 9. A number ending in 2, 3, 7 or 8 cannot be a perfect square.{n > 20 ? ' The picture shows up to 20 by 20.' : ''}</Note>
    </div>
  )
}

const UNITS = ['mg', 'g', 'kg', 't'] as const

export function MassExplorer({ mode }: ExplorerProps) {
  const [text, setText] = useState('2.035')
  const [unit, setUnit] = useState<(typeof UNITS)[number]>('t')
  const [first, setFirst] = useState(2350)
  const [second, setSecond] = useState(1875)
  const [k, setK] = useState(3)
  const [op, setOp] = useState<'+' | '−' | '×' | '÷'>(mode === 'multiply' ? '×' : '+')

  if (mode === 'convert') {
    const value = parseNumericAnswer(text)
    const index = UNITS.indexOf(unit)
    const rows = value ? UNITS.map((u, i) => {
      const shift = index - i
      const converted = shift >= 0 ? mul(value, rational(1000 ** shift)) : div(value, rational(1000 ** -shift))
      return { u, text: formatDecimal(converted) }
    }) : []
    const kg = value ? (index === 3 ? mul(value, rational(1000)) : index === 2 ? value : null) : null
    return (
      <div className="grid gap-4">
        <div className="flex flex-wrap items-end gap-2">
          <label className="grid gap-1 text-sm font-medium text-foreground">
            Mass
            <input value={text} inputMode="decimal" maxLength={12} onChange={event => setText(event.currentTarget.value)}
              className="min-h-11 w-36 rounded-md border border-border bg-background px-3 text-foreground" />
          </label>
          <label className="grid gap-1 text-sm font-medium text-foreground">
            Unit
            <select value={unit} onChange={event => setUnit(event.currentTarget.value as (typeof UNITS)[number])}
              className="min-h-11 rounded-md border border-border bg-background px-2 text-foreground">
              {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
            </select>
          </label>
        </div>
        {value ? (
          <>
            <ul className="grid gap-2 sm:grid-cols-4">
              {rows.map(row => <li key={row.u} className={`rounded-md border p-3 text-sm ${row.u === unit ? 'border-primary bg-accent' : 'border-border'}`}><span className="block font-semibold tabular-nums">{row.text}</span>{row.u}</li>)}
            </ul>
            <Readout>
              {kg && kg.d === 1 && kg.n >= 1000 ? `${Math.floor(kg.n / 1000)} t ${kg.n % 1000} kg. ` : ''}
              Each step between mg, g, kg and t is × 1000 or ÷ 1000.
            </Readout>
          </>
        ) : <p role="status" className="text-sm text-muted-foreground">Type a number such as 2.035 or 4275.</p>}
      </div>
    )
  }

  const secondMass = op === '−' ? Math.min(second, first) : second
  const total = op === '+' ? first + secondMass : op === '−' ? first - secondMass : op === '×' ? first * k : first / k
  const operations: readonly { value: string; label: string }[] = mode === 'multiply'
    ? [{ value: '×', label: 'Multiply' }, { value: '÷', label: 'Divide' }]
    : [{ value: '+', label: 'Add' }, { value: '−', label: 'Subtract' }]
  return (
    <div className="grid gap-4">
      <Choice label="Operation" value={op} options={operations} onChange={value => setOp(value as typeof op)} />
      <Controls>
        <Slider label={`First mass (${kgG(first)})`} value={first} min={50} max={9950} step={25} unit=" g" onChange={setFirst} />
        {mode === 'multiply'
          ? <Slider label={op === '×' ? 'Multiply by' : 'Share between'} value={k} min={2} max={8} onChange={setK} />
          : <Slider label={`Second mass (${kgG(secondMass)})`} value={secondMass} min={50} max={op === '−' ? first : 9950} step={25} unit=" g" onChange={setSecond} />}
      </Controls>
      <Readout>
        {mode === 'multiply'
          ? `${kgG(first)} ${op} ${k} = ${Number.isInteger(total) ? kgG(total) : `${formatDecimal(rational(first, k))} g`}`
          : `${kgG(first)} ${op} ${kgG(secondMass)} = ${total === 0 ? '0 g' : kgG(total)}`}
      </Readout>
      <Note>{mode === 'multiply'
        ? 'Change to grammes, multiply or divide, then write the answer in kilogrammes and grammes again.'
        : 'Add or subtract the grammes first. 1000 g make 1 kg, so carry or borrow a kilogramme when you need to.'}</Note>
    </div>
  )
}

export function IndicesExplorer({ mode }: ExplorerProps) {
  const [base, setBase] = useState(mode === 'negative' ? -2 : 2)
  const [m, setM] = useState(3)
  const [n, setN] = useState(2)
  const [view, setView] = useState<'same' | 'product'>('same')
  const s = (x: number) => (x < 0 ? `(${x})` : `${x}`)

  if (mode === 'negative') {
    const b = Math.min(base, -1)
    const value = b ** m
    return (
      <div className="grid gap-4">
        <Controls>
          <Slider label="Negative base" value={b} min={-6} max={-1} onChange={setBase} />
          <Slider label="Index" value={m} min={1} max={8} onChange={setM} />
        </Controls>
        <p className="break-words text-lg font-semibold text-foreground">({b}){superscript(m)} = {Array.from({ length: m }, () => s(b)).join(' × ')}</p>
        <Readout>({b}){superscript(m)} = {value}. The index {m} is {m % 2 === 0 ? 'even, so the answer is positive' : 'odd, so the answer is negative'}.</Readout>
        <Note>Negative factors pair up to make positives. One left over makes the answer negative. Without brackets, −{-b}{superscript(m)} means −({-b}{superscript(m)}).</Note>
      </div>
    )
  }

  const b = Math.max(base, 2)
  return (
    <div className="grid gap-4">
      <Choice label="Rule" value={view} options={[{ value: 'same', label: 'Product of powers' }, { value: 'product', label: 'Power of a product' }] as const} onChange={setView} />
      <Controls>
        <Slider label="Base" value={b} min={2} max={6} onChange={setBase} />
        <Slider label={view === 'same' ? 'First index' : 'Second factor'} value={m} min={1} max={view === 'same' ? 5 : 6} onChange={setM} />
        <Slider label={view === 'same' ? 'Second index' : 'Index'} value={n} min={1} max={4} onChange={setN} />
      </Controls>
      {view === 'same' ? (
        <>
          <p className="break-words text-lg font-semibold text-foreground">{b}{superscript(m)} × {b}{superscript(n)} = ({Array.from({ length: m }, () => b).join(' × ')}) × ({Array.from({ length: n }, () => b).join(' × ')})</p>
          <Readout>{b}{superscript(m)} × {b}{superscript(n)} = {b}{superscript(m + n)} = {b ** (m + n)}</Readout>
          <Note>Count the factors: {m} and {n} make {m + n}. With the same base, add the indices.</Note>
        </>
      ) : (
        <>
          <p className="break-words text-lg font-semibold text-foreground">({b} × {m}){superscript(n)} = {Array.from({ length: n }, () => `(${b} × ${m})`).join(' × ')}</p>
          <Readout>({b} × {m}){superscript(n)} = {b}{superscript(n)} × {m}{superscript(n)} = {b ** n} × {m ** n} = {(b * m) ** n}</Readout>
          <Note>Each factor inside the brackets is raised to the index, as in (2x)³ = 8x³.</Note>
        </>
      )}
    </div>
  )
}

export function NumberPatternsExplorer({ mode }: ExplorerProps) {
  const [k, setK] = useState(mode === 'general' ? 6 : 3)
  const [c, setC] = useState(mode === 'general' ? 0 : 1)
  const [n, setN] = useState(5)
  const [kind, setKind] = useState<'square' | 'triangular' | 'odd' | 'even'>(mode === 'odd-even' ? 'odd' : 'square')

  if (mode === 'shapes' || mode === 'odd-even') {
    const options = mode === 'shapes'
      ? [{ value: 'square', label: 'Square numbers' }, { value: 'triangular', label: 'Triangular numbers' }] as const
      : [{ value: 'odd', label: 'Odd numbers' }, { value: 'even', label: 'Even numbers' }] as const
    const current = options.some(o => o.value === kind) ? kind : options[0].value
    const size = Math.min(n, 12)
    const value = current === 'square' ? n * n : current === 'triangular' ? (n * (n + 1)) / 2 : current === 'even' ? 2 * n : 2 * n - 1
    const dots: [number, number][] = current === 'square'
      ? Array.from({ length: size * size }, (_, i) => [i % size, Math.floor(i / size)])
      : current === 'triangular'
        ? Array.from({ length: size }, (_, row) => Array.from({ length: row + 1 }, (_, col) => [col + (size - row - 1) / 2, row] as [number, number])).flat()
        : Array.from({ length: current === 'even' ? 2 * size : 2 * size - 1 }, (_, i) => [Math.floor(i / 2), i % 2])
    const cols = current === 'square' || current === 'triangular' ? size : size
    const rows = current === 'square' || current === 'triangular' ? size : 2
    const gap = Math.min(280 / Math.max(cols, 1), 170 / Math.max(rows, 1), 26)
    return (
      <div className="grid gap-4">
        <Choice label="Pattern" value={current} options={options} onChange={value => setKind(value)} />
        <Figure label={`${current} number ${n}: ${value} dots`}>
          {dots.map(([x, y], i) => (
            <circle key={i} cx={160 + (x - (cols - 1) / 2) * gap} cy={100 + (y - (rows - 1) / 2) * gap} r={Math.max(gap * 0.32, 2.5)}
              className={current === 'odd' && i === dots.length - 1 ? 'fill-chart-1' : 'fill-primary'} />
          ))}
        </Figure>
        <Slider label="Term number n" value={n} min={1} max={12} onChange={setN} />
        <Readout>
          The {ordinal(n)} {current} number is {value}.{' '}
          {current === 'square' ? `Tₙ = n² = ${n} × ${n}.` : current === 'triangular' ? `Tₙ = n(n + 1) ÷ 2 = ${n} × ${n + 1} ÷ 2.` : current === 'even' ? `Tₙ = 2n = 2 × ${n}.` : `Tₙ = 2n − 1 = 2 × ${n} − 1.`}
        </Readout>
        <Note>{current === 'odd' ? 'An odd number of dots always leaves one without a partner.' : current === 'even' ? 'An even number of dots pairs up exactly.' : current === 'triangular' ? 'Each new row adds one more dot than the row above.' : 'Each new square adds an L-shaped border of 2n − 1 dots.'}</Note>
      </div>
    )
  }

  const step = mode === 'general' ? Math.max(k, 1) : k
  const add = mode === 'general' ? 0 : c
  const terms = Array.from({ length: 6 }, (_, i) => step * (i + 1) + add)
  return (
    <div className="grid gap-4">
      <Controls>
        <Slider label={mode === 'general' ? 'Multiples of' : 'Goes up by'} value={step} min={mode === 'general' ? 1 : -5} max={12} onChange={setK} />
        {mode !== 'general' && <Slider label="Then add" value={add} min={-9} max={9} onChange={setC} />}
        <Slider label="Find term number n" value={n} min={1} max={30} onChange={setN} />
      </Controls>
      <div className="flex flex-wrap gap-2" aria-label="The first six terms">
        {terms.map((t, i) => <span key={i} className={`${chip} ${i + 1 === n ? 'border-chart-1 bg-chart-1 text-white' : 'border-primary bg-accent'}`}>{t}</span>)}
        <span className="self-center text-muted-foreground">…</span>
      </div>
      <Readout>Tₙ = {expression([[step, 'n'], [add, '']])}, so T{subscript(n)} = {step} × {n}{add ? ` ${add < 0 ? '−' : '+'} ${Math.abs(add)}` : ''} = {step * n + add}</Readout>
      <Note>The general term turns a position into a value. To test whether a number belongs, solve Tₙ = number and check that n is a positive whole number.</Note>
    </div>
  )
}

function subscript(n: number) {
  return String(n).split('').map(ch => '₀₁₂₃₄₅₆₇₈₉'[Number(ch)]).join('')
}
