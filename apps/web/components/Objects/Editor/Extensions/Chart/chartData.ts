export type ChartData = { labels: string[]; series: { name: string; values: number[] }[] }
export type ChartAttrs = { type: 'column' | 'line'; title: string; data: ChartData }

export const DEFAULT_CHART: ChartAttrs = {
  type: 'column',
  title: 'Sample observations',
  data: { labels: ['Trial 1', 'Trial 2', 'Trial 3'], series: [{ name: 'Measurement', values: [2, 4, 3] }] },
}

const MAX_ROWS = 30
const MAX_SERIES = 4

export function validChartLabel(value: unknown, limit = 60): value is string {
  return typeof value === 'string' && value.length <= limit && !!value.trim() && !/[\r\n\t]/.test(value)
}

function distinctLabels(values: unknown[]): values is string[] {
  return values.every((value) => validChartLabel(value))
    && new Set(values.map((value) => (value as string).trim())).size === values.length
}

export function readChart(value: unknown): ChartAttrs | null {
  if (!value || typeof value !== 'object') return null
  const { type, title, data } = value as Partial<ChartAttrs>
  if ((type !== 'line' && type !== 'column') || !validChartLabel(title, 160) || !data) return null
  if (!Array.isArray(data.labels) || data.labels.length < 1 || data.labels.length > MAX_ROWS || !distinctLabels(data.labels)) return null
  if (!Array.isArray(data.series) || data.series.length < 1 || data.series.length > MAX_SERIES) return null
  if (!distinctLabels(data.series.map((item) => item?.name))) return null

  if (data.series.some((item) =>
    !Array.isArray(item.values) || item.values.length !== data.labels.length
    || item.values.some((number) => !Number.isFinite(number) || Math.abs(number) > 1e12)
  )) return null
  return { type, title, data }
}

export function chartToTsv(data: ChartData): string {
  return [
    ['Category', ...data.series.map(({ name }) => name)],
    ...data.labels.map((label, index) => [label, ...data.series.map(({ values }) => values[index])]),
  ].map((row) => row.join('\t')).join('\n')
}

export function chartFromTsv(value: string): ChartData | null {
  if (value.length > 16_000) return null
  const lines = value.trimEnd().split(/\r?\n/).map((line) => line.split('\t').map((field) => field.trim()))
  const [header, ...rows] = lines
  const names = header.slice(1)
  if (names.length < 1 || names.length > MAX_SERIES || rows.length < 1 || rows.length > MAX_ROWS) return null
  if (rows.some((row) => row.length !== header.length)) return null
  const labels = rows.map(([label]) => label)
  const series = names.map((name, column) => ({
    name,
    values: rows.map((row) => {
      const cell = row[column + 1]
      return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(cell) ? Number(cell) : NaN
    }),
  }))
  return readChart({ type: 'column', title: 'Chart', data: { labels, series } })?.data ?? null
}
