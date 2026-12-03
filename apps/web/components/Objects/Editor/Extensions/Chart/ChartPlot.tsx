'use client'

import {
  Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import type { ChartAttrs } from './chartData'

const SERIES_COLORS = ['#0369a1', '#b45309', '#047857', '#7e22ce']

export default function ChartPlot({ chart }: { chart: ChartAttrs }) {
  const data = chart.data.labels.map((label, index) => {
    const row: Record<string, number | string> = { label }
    chart.data.series.forEach(({ values }, series) => { row[`series${series}`] = values[index] })
    return row
  })
  const axes = <>
    <CartesianGrid stroke="#e2e8f0" />
    <XAxis dataKey="label" tick={{ fontSize: 12 }} />
    <YAxis tick={{ fontSize: 12 }} />
    <Tooltip />
    {chart.data.series.length > 1 && <Legend />}
  </>
  return (
    <div aria-hidden="true" className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        {chart.type === 'line' ? (
          <LineChart data={data} accessibilityLayer={false}>
            {axes}
            {chart.data.series.map(({ name }, index) => (
              <Line key={name} dataKey={`series${index}`} name={name} stroke={SERIES_COLORS[index]}
                strokeWidth={2} isAnimationActive={false} />
            ))}
          </LineChart>
        ) : (
          <BarChart data={data} accessibilityLayer={false}>
            {axes}
            {chart.data.series.map(({ name }, index) => (
              <Bar key={name} dataKey={`series${index}`} name={name} fill={SERIES_COLORS[index]} isAnimationActive={false} />
            ))}
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  )
}
