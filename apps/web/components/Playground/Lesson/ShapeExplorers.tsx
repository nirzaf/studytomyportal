'use client'

import { useState } from 'react'
import { SOLIDS, SYMMETRY_SHAPES } from './lessonPlaygrounds'
import { project, WIREFRAMES } from './solidGeometry'
import { arcPath, Controls, Figure, Note, polar, Readout, Slider, type ExplorerProps } from './explorerKit'

function angleType(angle: number) {
  if (angle < 90) return 'an acute angle'
  if (angle === 90) return 'a right angle'
  if (angle < 180) return 'an obtuse angle'
  if (angle === 180) return 'a straight angle'
  return 'a reflex angle'
}

function Ray({ cx, cy, angle, length = 120, className = 'stroke-primary' }: { cx: number; cy: number; angle: number; length?: number; className?: string }) {
  const end = polar(cx, cy, length, angle)
  return <line x1={cx} y1={cy} x2={end.x} y2={end.y} className={className} strokeWidth={3} strokeLinecap="round" />
}

function AngleLabel({ cx, cy, from, to, text, radius = 58 }: { cx: number; cy: number; from: number; to: number; text: string; radius?: number }) {
  const sweep = ((to - from) % 360 + 360) % 360
  const at = polar(cx, cy, radius, from + sweep / 2)
  return <text x={at.x} y={at.y} textAnchor="middle" dominantBaseline="middle" className="fill-foreground text-[13px] font-semibold">{text}</text>
}

export function AnglesExplorer({ mode }: ExplorerProps) {
  const [angle, setAngle] = useState(mode === 'types' ? 50 : 65)
  const [second, setSecond] = useState(110)
  const cx = 160
  const cy = mode === 'types' || mode === 'point' ? 110 : 140

  if (mode === 'point') {
    const first = Math.min(angle, 340 - second)
    const third = 360 - first - second
    return (
      <div className="grid gap-4">
        <Figure label={`Three angles around a point: ${first}°, ${second}° and ${third}°`}>
          <path d={arcPath(cx, cy, 40, 0, first)} className="fill-chart-2/60" />
          <path d={arcPath(cx, cy, 34, first, first + second)} className="fill-accent" />
          <path d={arcPath(cx, cy, 28, first + second, 360)} className="fill-chart-1/40" />
          <Ray cx={cx} cy={cy} angle={0} length={90} />
          <Ray cx={cx} cy={cy} angle={first} length={90} />
          <Ray cx={cx} cy={cy} angle={first + second} length={90} />
          <AngleLabel cx={cx} cy={cy} from={0} to={first} text={`${first}°`} />
          <AngleLabel cx={cx} cy={cy} from={first} to={first + second} text={`${second}°`} />
          <AngleLabel cx={cx} cy={cy} from={first + second} to={360} text={`${third}°`} />
        </Figure>
        <Controls>
          <Slider label="First angle" value={first} min={10} max={340 - second} unit="°" onChange={setAngle} />
          <Slider label="Second angle" value={second} min={10} max={340 - first} unit="°" onChange={setSecond} />
        </Controls>
        <Readout>{first}° + {second}° + {third}° = 360°</Readout>
        <Note>However you move the rays, the angles around a point always make one full turn.</Note>
      </div>
    )
  }

  const a = Math.min(Math.max(angle, 1), mode === 'types' ? 359 : 179)

  if (mode === 'line' || mode === 'opposite') {
    return (
      <div className="grid gap-4">
        <Figure label={mode === 'line' ? `Angles of ${a}° and ${180 - a}° on a straight line` : `Two crossing lines make angles of ${a}° and ${180 - a}°, each twice`}>
          <path d={arcPath(cx, cy, 44, 0, a)} className="fill-chart-2/60" />
          <path d={arcPath(cx, cy, 36, a, 180)} className="fill-accent" />
          {mode === 'opposite' && <>
            <path d={arcPath(cx, cy, 44, 180, 180 + a)} className="fill-chart-2/60" />
            <path d={arcPath(cx, cy, 36, 180 + a, 360)} className="fill-accent" />
          </>}
          <line x1={20} y1={cy} x2={300} y2={cy} className="stroke-primary" strokeWidth={3} strokeLinecap="round" />
          <Ray cx={cx} cy={cy} angle={a} length={mode === 'opposite' ? 130 : 120} />
          {mode === 'opposite' && <Ray cx={cx} cy={cy} angle={180 + a} length={130} />}
          <AngleLabel cx={cx} cy={cy} from={0} to={a} text={`${a}°`} radius={66} />
          <AngleLabel cx={cx} cy={cy} from={a} to={180} text={`${180 - a}°`} radius={66} />
          {mode === 'opposite' && <>
            <AngleLabel cx={cx} cy={cy} from={180} to={180 + a} text={`${a}°`} radius={66} />
            <AngleLabel cx={cx} cy={cy} from={180 + a} to={360} text={`${180 - a}°`} radius={66} />
          </>}
        </Figure>
        <Slider label={mode === 'opposite' ? 'Turn the crossing line' : 'Move the ray'} value={a} min={1} max={179} unit="°" onChange={setAngle} />
        <Readout>
          {mode === 'opposite'
            ? `Opposite angles are equal: ${a}° and ${a}°, ${180 - a}° and ${180 - a}°.`
            : `${a}° + ${180 - a}° = 180°`}
        </Readout>
        <Note>{mode === 'opposite'
          ? 'Each angle and its neighbour lie on a straight line, so they add up to 180°. That is why the opposite angles come out equal.'
          : 'Adjacent angles on a straight line always add up to 180°.'}</Note>
      </div>
    )
  }

  return (
    <div className="grid gap-4">
      <Figure label={`An angle of ${a}°, which is ${angleType(a)}`}>
        <path d={arcPath(cx, cy, 46, 0, a)} className="fill-chart-2/60" />
        <Ray cx={cx} cy={cy} angle={0} length={110} />
        <Ray cx={cx} cy={cy} angle={a} length={110} />
        {a === 90 && <rect x={cx} y={cy - 16} width={16} height={16} className="fill-none stroke-primary" strokeWidth={2} />}
        <AngleLabel cx={cx} cy={cy} from={0} to={a} text={`${a}°`} radius={70} />
      </Figure>
      <Slider label="Open the angle" value={a} min={1} max={359} unit="°" onChange={setAngle} />
      <Readout>{a}° is {angleType(a)}.</Readout>
      <ul className="grid gap-2 text-sm sm:grid-cols-2">
        <li className="rounded-md border border-border p-3"><span className="font-semibold">Complement:</span> {a < 90 ? `${90 - a}°, because ${a}° + ${90 - a}° = 90°` : 'none, the angle is not less than 90°'}</li>
        <li className="rounded-md border border-border p-3"><span className="font-semibold">Supplement:</span> {a < 180 ? `${180 - a}°, because ${a}° + ${180 - a}° = 180°` : 'none, the angle is not less than 180°'}</li>
      </ul>
    </div>
  )
}

export function trianglePoints(a: number, b: number, exterior = false) {
  // Base AB of length 1 in unit coordinates, C found from the two base angles
  // (law of sines), then the whole triangle is scaled and centred to fit.
  const ra = (a * Math.PI) / 180
  const rb = (b * Math.PI) / 180
  const ac = Math.sin(rb) / Math.sin(ra + rb)
  const unit = { A: [0, 0], B: [1, 0], C: [ac * Math.cos(ra), ac * Math.sin(ra)] }
  // Leave room on the right for the extended side in the exterior-angle view.
  const xs = [0, exterior ? 1.35 : 1, unit.C[0]]
  const ys = [0, unit.C[1]]
  const minX = Math.min(...xs)
  const width = Math.max(...xs) - minX
  const height = Math.max(...ys)
  const scale = Math.min(270 / width, 150 / Math.max(height, 0.0001))
  const left = 160 - (width * scale) / 2 - minX * scale
  const bottom = 100 + (height * scale) / 2 + 8
  const at = ([x, y]: number[]) => ({ x: left + x * scale, y: bottom - y * scale })
  return { A: at(unit.A), B: at(unit.B), C: at(unit.C), extend: left + (exterior ? 1.35 : 1) * scale }
}

function classifyTriangle(a: number, b: number, c: number) {
  const byAngle = a === 90 || b === 90 || c === 90 ? 'right-angled' : a > 90 || b > 90 || c > 90 ? 'obtuse-angled' : 'acute-angled'
  const equalPairs = [a === b, b === c, a === c].filter(Boolean).length
  const bySide = equalPairs === 3 ? 'equilateral' : equalPairs === 1 ? 'isosceles' : 'scalene'
  return `${byAngle} and ${bySide}`
}

export function PolygonAnglesExplorer({ mode }: ExplorerProps) {
  const [angleA, setAngleA] = useState(60)
  const [angleB, setAngleB] = useState(70)
  const [quad, setQuad] = useState([85, 95, 100])

  if (mode === 'quad-interior' || mode === 'quad-exterior') {
    const fourth = 360 - quad[0] - quad[1] - quad[2]
    const interior = [...quad, fourth]
    const exterior = interior.map(angle => 180 - angle)
    const shown = mode === 'quad-exterior' ? exterior : interior
    const total = 360
    let start = 90
    return (
      <div className="grid gap-4">
        <Figure label={`${mode === 'quad-exterior' ? 'Exterior' : 'Interior'} angles ${shown.map(x => `${x}°`).join(', ')} filling one full turn`}>
          {shown.map((angle, index) => {
            const from = start
            start += (angle / total) * 360
            return <g key={index}>
              <path d={arcPath(160, 100, 80, from, from + (angle / total) * 360)} className={['fill-chart-2/70', 'fill-accent', 'fill-chart-1/40', 'fill-primary/20'][index]} stroke="currentColor" strokeWidth={1.5} />
              <AngleLabel cx={160} cy={100} from={from} to={from + (angle / total) * 360} text={`${angle}°`} radius={52} />
            </g>
          })}
        </Figure>
        <Controls>
          {['Angle A', 'Angle B', 'Angle C'].map((label, index) => {
            const others = quad.reduce((sum, value, i) => (i === index ? sum : sum + value), 0)
            // Keep the fourth angle between 30° and 170° too, so the quadrilateral stays convex.
            return <Slider key={label} label={`Interior ${label.toLowerCase()}`} value={quad[index]} min={Math.max(30, 190 - others)} max={Math.min(170, 330 - others)} unit="°"
              onChange={value => setQuad(current => current.map((old, i) => (i === index ? value : old)))} />
          })}
        </Controls>
        <Readout>
          {mode === 'quad-exterior'
            ? `Exterior angles: ${exterior.map(x => `${x}°`).join(' + ')} = 360°`
            : `Interior angles: ${interior.map(x => `${x}°`).join(' + ')} = 360°. The fourth angle is ${fourth}°.`}
        </Readout>
        <Note>{mode === 'quad-exterior'
          ? 'Each exterior angle is 180° minus its interior angle. One trip around this convex polygon gives a total turn of 360°.'
          : 'A diagonal splits a quadrilateral into two triangles, and 2 × 180° = 360°.'}</Note>
      </div>
    )
  }

  const a = angleA
  const b = Math.min(angleB, 170 - a)
  const c = 180 - a - b
  const exterior = mode === 'triangle-exterior'
  const { A, B, C, extend } = trianglePoints(a, b, exterior)
  return (
    <div className="grid gap-4">
      <Figure label={`Triangle with angles ${a}°, ${b}° and ${c}°${exterior ? `; exterior angle at B ${a + c}°` : ''}`} viewBox="0 0 320 200">
        <polygon points={`${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}`} className="fill-accent stroke-primary" strokeWidth={3} strokeLinejoin="round" />
        {exterior && <line x1={B.x} y1={B.y} x2={extend} y2={B.y} className="stroke-chart-1" strokeWidth={3} strokeDasharray="6 4" />}
        <text x={A.x + 18} y={A.y - 8} className="fill-foreground text-[13px] font-semibold">{a}°</text>
        <text x={B.x - 34} y={B.y - 8} className="fill-foreground text-[13px] font-semibold">{b}°</text>
        <text x={C.x - 12} y={C.y + 26} className="fill-foreground text-[13px] font-semibold">{c}°</text>
        {exterior && <text x={B.x + 14} y={B.y - 12} className="fill-chart-1 text-[13px] font-bold">{a + c}°</text>}
      </Figure>
      <Controls>
        <Slider label="Angle at A" value={a} min={10} max={150} unit="°" onChange={value => { setAngleA(value); setAngleB(current => Math.min(current, 170 - value)) }} />
        <Slider label="Angle at B" value={b} min={10} max={170 - a} unit="°" onChange={setAngleB} />
      </Controls>
      <Readout>
        {exterior
          ? `Exterior angle at B = ${a}° + ${c}° = ${a + c}°`
          : `${a}° + ${b}° + ${c}° = 180°. This triangle is ${classifyTriangle(a, b, c)}.`}
      </Readout>
      <Note>{exterior
        ? 'Extend one side. The exterior angle equals the sum of the two interior angles opposite it.'
        : 'Change two angles and watch the third adjust: the three angles of a triangle always add up to 180°.'}</Note>
    </div>
  )
}

function shapePoints(id: string): { points: [number, number][]; axes: number[] } {
  const regular = (n: number, start: number) => {
    const points = Array.from({ length: n }, (_, i) => {
      const p = polar(160, 100, 78, start + (360 * i) / n)
      return [p.x, p.y] as [number, number]
    })
    return { points, axes: Array.from({ length: n }, (_, k) => start + (k * 180) / n) }
  }
  switch (id) {
    case 'equilateral': return regular(3, 90)
    case 'square': return regular(4, 45)
    case 'pentagon': return regular(5, 90)
    case 'hexagon': return regular(6, 0)
    case 'octagon': return regular(8, 22.5)
    case 'rectangle': return { points: [[70, 55], [250, 55], [250, 145], [70, 145]], axes: [0, 90] }
    case 'rhombus': return { points: [[160, 20], [250, 100], [160, 180], [70, 100]], axes: [0, 90] }
    case 'parallelogram': return { points: [[95, 55], [265, 55], [225, 145], [55, 145]], axes: [] }
    case 'kite': return { points: [[160, 20], [220, 75], [160, 185], [100, 75]], axes: [90] }
    default: return { points: [[160, 22], [225, 170], [95, 170]], axes: [90] }
  }
}

export function SymmetryExplorer({ mode }: ExplorerProps) {
  const [shapeId, setShapeId] = useState<string>(mode === 'rotational' ? 'parallelogram' : 'rectangle')
  const [showAxes, setShowAxes] = useState(false)
  const [turns, setTurns] = useState(0)
  const shape = SYMMETRY_SHAPES.find(s => s.id === shapeId) ?? SYMMETRY_SHAPES[0]
  const { points, axes } = shapePoints(shape.id)
  const step = 360 / shape.order
  const rotation = turns * step

  return (
    <div className="grid gap-4">
      <label className="grid gap-1 text-sm font-medium text-foreground">
        Choose a shape
        <select value={shape.id} onChange={event => { setShapeId(event.currentTarget.value); setTurns(0); setShowAxes(false) }}
          className="min-h-11 rounded-md border border-border bg-background px-2 text-foreground">
          {SYMMETRY_SHAPES.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </label>
      <Figure label={mode === 'rotational'
        ? `${shape.name} turned through ${rotation % 360}°`
        : `${shape.name}${showAxes ? ` with ${shape.axes} axes of symmetry drawn` : ''}`}>
        {mode === 'rotational' && <polygon points={points.map(p => p.join(',')).join(' ')} className="fill-none stroke-muted-foreground" strokeWidth={2} strokeDasharray="5 5" />}
        <g style={{ transform: `rotate(${-rotation}deg)`, transformOrigin: '160px 100px' }} className="transition-transform duration-700 motion-reduce:transition-none">
          <polygon points={points.map(p => p.join(',')).join(' ')} className="fill-accent stroke-primary" strokeWidth={3} strokeLinejoin="round" />
          {mode === 'rotational' && <circle cx={points[0][0]} cy={points[0][1]} r={7} className="fill-chart-1" />}
        </g>
        {mode !== 'rotational' && showAxes && axes.map(angle => {
          const p = polar(160, 100, 98, angle)
          const q = polar(160, 100, 98, angle + 180)
          return <line key={angle} x1={p.x} y1={p.y} x2={q.x} y2={q.y} className="stroke-chart-1" strokeWidth={2} strokeDasharray="6 4" />
        })}
      </Figure>
      {mode === 'rotational' ? (
        <>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setTurns(value => value + 1)}
              className="min-h-11 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
              Turn {Math.round(step)}°
            </button>
            <button type="button" onClick={() => setTurns(0)}
              className="min-h-11 rounded-md border border-border px-4 text-sm font-semibold text-foreground hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
              Start again
            </button>
          </div>
          <Readout>
            {turns === 0
              ? `Turn the ${shape.name.toLowerCase()} and watch the orange corner.`
              : `${turns} turn${turns === 1 ? '' : 's'} of ${Math.round(step)}°: the shape fits its outline again. ${turns % shape.order === 0 ? `It is back where it started, so the order of rotational symmetry is ${shape.order}.` : ''}`}
          </Readout>
        </>
      ) : (
        <>
          <button type="button" aria-pressed={showAxes} onClick={() => setShowAxes(value => !value)}
            className="min-h-11 w-fit rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
            {showAxes ? 'Hide the axes' : 'Show the axes'}
          </button>
          <Readout>{showAxes ? `This ${shape.name.toLowerCase()} has ${shape.axes === 0 ? 'no' : shape.axes} ${shape.axes === 1 ? 'axis' : 'axes'} of symmetry.` : 'Predict how many fold lines there are, then show them.'}</Readout>
        </>
      )}
    </div>
  )
}

export function SolidsExplorer({ mode }: ExplorerProps) {
  const [solidId, setSolidId] = useState<string>(mode === 'euler' ? 'dodecahedron' : 'cube')
  const [yaw, setYaw] = useState(30)
  const [revealed, setRevealed] = useState(false)
  const solid = SOLIDS.find(s => s.id === solidId) ?? SOLIDS[0]
  const frame = WIREFRAMES[solid.id]
  const points = project(frame.vertices, yaw)
  const maxDepth = Math.max(...points.map(p => p.depth))
  const minDepth = Math.min(...points.map(p => p.depth))
  const at = (i: number) => ({ x: 160 + points[i].x * 75, y: 100 + points[i].y * 75 })
  const near = (i: number) => (points[i].depth - minDepth) / Math.max(maxDepth - minDepth, 0.001)

  return (
    <div className="grid gap-4">
      <label className="grid gap-1 text-sm font-medium text-foreground">
        Choose a solid
        <select value={solid.id} onChange={event => { setSolidId(event.currentTarget.value); setRevealed(false) }}
          className="min-h-11 rounded-md border border-border bg-background px-2 text-foreground">
          {SOLIDS.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </label>
      <Figure label={`A wireframe ${solid.name.toLowerCase()}, turned ${yaw}°`}>
        {frame.edges.map(([i, j]) => {
          const p = at(i)
          const q = at(j)
          const front = (near(i) + near(j)) / 2 > 0.45
          return <line key={`${i}-${j}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} className={front ? 'stroke-primary' : 'stroke-muted-foreground'}
            strokeWidth={front ? 2.5 : 1.5} strokeDasharray={front ? undefined : '4 4'} strokeLinecap="round" />
        })}
        {points.map((_, i) => <circle key={i} cx={at(i).x} cy={at(i).y} r={3.5} className="fill-chart-1" />)}
      </Figure>
      <Slider label="Turn the solid" value={yaw} min={0} max={360} step={5} unit="°" onChange={setYaw} />
      <p className="text-sm text-muted-foreground">Faces: {solid.faceShape}.</p>
      {mode === 'euler' ? (
        <Readout>F + V − E = {solid.faces} + {solid.vertices} − {solid.edges} = {solid.faces + solid.vertices - solid.edges}{solid.platonic ? '. It is a Platonic solid: every face is the same regular polygon and the same number of faces meet at every vertex.' : '. It is not a Platonic solid.'}</Readout>
      ) : revealed ? (
        <Readout>{solid.faces} faces, {solid.vertices} vertices and {solid.edges} edges.</Readout>
      ) : (
        <button type="button" onClick={() => setRevealed(true)}
          className="min-h-11 w-fit rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
          Count, then check
        </button>
      )}
      <Note>Orange dots are vertices. Solid lines are edges at the front; dashed lines are hidden at the back.</Note>
    </div>
  )
}

export function PerimeterExplorer({ mode }: ExplorerProps) {
  const [width, setWidth] = useState(mode === 'composite' ? 10 : 7)
  const [height, setHeight] = useState(mode === 'composite' ? 7 : 4)
  const [cutW, setCutW] = useState(4)
  const [cutH, setCutH] = useState(3)
  const unit = Math.min(240 / width, 150 / height)
  const left = 160 - (width * unit) / 2
  const top = 100 - (height * unit) / 2
  const right = left + width * unit
  const bottom = top + height * unit

  if (mode === 'composite') {
    const cw = Math.min(cutW, width - 1)
    const ch = Math.min(cutH, height - 1)
    const sides = [width, height - ch, cw, ch, width - cw, height]
    const notchX = right - cw * unit
    const notchY = top + ch * unit
    return (
      <div className="grid gap-4">
        <Figure label={`An L-shape from a ${width} by ${height} rectangle with a ${cw} by ${ch} corner removed. Perimeter ${2 * (width + height)} cm.`}>
          <polygon points={`${left},${bottom} ${left},${top} ${notchX},${top} ${notchX},${notchY} ${right},${notchY} ${right},${bottom}`}
            className="fill-accent stroke-primary" strokeWidth={3} strokeLinejoin="round" />
          <rect x={notchX} y={top} width={cw * unit} height={ch * unit} className="fill-none stroke-muted-foreground" strokeDasharray="4 4" />
          <text x={(left + right) / 2} y={bottom + 16} textAnchor="middle" className="fill-foreground text-[12px] font-semibold">{width} cm</text>
          <text x={left - 6} y={(top + bottom) / 2} textAnchor="end" className="fill-foreground text-[12px] font-semibold">{height} cm</text>
          <text x={(left + notchX) / 2} y={top - 6} textAnchor="middle" className="fill-foreground text-[12px] font-semibold">{width - cw} cm</text>
          <text x={notchX - 4} y={(top + notchY) / 2} textAnchor="end" className="fill-chart-1 text-[12px] font-bold">{ch} cm</text>
          <text x={(notchX + right) / 2} y={notchY - 6} textAnchor="middle" className="fill-chart-1 text-[12px] font-bold">{cw} cm</text>
          <text x={right + 6} y={(notchY + bottom) / 2} className="fill-foreground text-[12px] font-semibold">{height - ch} cm</text>
        </Figure>
        <Controls>
          <Slider label="Full width" value={width} min={4} max={16} unit=" cm" onChange={setWidth} />
          <Slider label="Full height" value={height} min={4} max={12} unit=" cm" onChange={setHeight} />
          <Slider label="Corner cut width" value={cw} min={1} max={width - 1} unit=" cm" onChange={setCutW} />
          <Slider label="Corner cut height" value={ch} min={1} max={height - 1} unit=" cm" onChange={setCutH} />
        </Controls>
        <Readout>Perimeter = {sides.join(' + ')} = {2 * (width + height)} cm</Readout>
        <Note>Change the corner cut: the two orange sides just replace the parts of the rectangle that were cut away, so the perimeter stays the same.</Note>
      </div>
    )
  }

  return (
    <div className="grid gap-4">
      <Figure label={`A rectangle ${width} cm by ${height} cm with perimeter ${2 * (width + height)} cm`}>
        <rect x={left} y={top} width={width * unit} height={height * unit} className="fill-accent stroke-primary" strokeWidth={3} />
        <text x={(left + right) / 2} y={top - 6} textAnchor="middle" className="fill-foreground text-[12px] font-semibold">{width} cm</text>
        <text x={(left + right) / 2} y={bottom + 16} textAnchor="middle" className="fill-foreground text-[12px] font-semibold">{width} cm</text>
        <text x={left - 6} y={(top + bottom) / 2} textAnchor="end" className="fill-foreground text-[12px] font-semibold">{height} cm</text>
        <text x={right + 6} y={(top + bottom) / 2} className="fill-foreground text-[12px] font-semibold">{height} cm</text>
      </Figure>
      <Controls>
        <Slider label="Length" value={width} min={1} max={16} unit=" cm" onChange={setWidth} />
        <Slider label="Width" value={height} min={1} max={12} unit=" cm" onChange={setHeight} />
      </Controls>
      <Readout>Perimeter = {width} + {height} + {width} + {height} = 2 × ({width} + {height}) = {2 * (width + height)} cm{width === height ? '. Equal sides: this is a square, so 4 × ' + width + ' works too.' : ''}</Readout>
    </div>
  )
}
