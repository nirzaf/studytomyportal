export const HIGHLIGHT_SPEC_LIMIT = 240

type LineRange = [number, number]

function lineRanges(value: unknown): LineRange[] {
  if (typeof value !== 'string' || value.length > HIGHLIGHT_SPEC_LIMIT) return []
  return value.split(',').flatMap(part => {
    const match = /^([1-9]\d{0,5})(?:\s*-\s*([1-9]\d{0,5}))?$/.exec(part.trim())
    if (!match) return []
    const start = Number(match[1])
    const end = match[2] ? Number(match[2]) : start
    return [[Math.min(start, end), Math.max(start, end)] as LineRange]
  })
}

export function highlightSpec(value: unknown): string {
  return lineRanges(value).map(([start, end]) => start === end ? String(start) : `${start}-${end}`).join(',')
}

export function codeLineMarkers(code: string, attrs: { showLineNumbers?: unknown; highlightLines?: unknown }) {
  const numbers = attrs.showLineNumbers === true
  const ranges = lineRanges(attrs.highlightLines)
  if (!numbers && ranges.length === 0) return []
  let offset = 0
  return code.split('\n').map((line, index) => {
    const number = index + 1
    const marker = {
      offset,
      number: numbers ? number : undefined,
      highlight: ranges.some(([start, end]) => start <= number && number <= end),
    }
    offset += line.length + 1
    return marker
  })
}

type HighlightNode = { type: string; value?: string; properties?: { className?: string[] }; children?: HighlightNode[] }
type CodeToken = { text: string; classes: string[] }

export function highlightedCodeLines(tree: HighlightNode): CodeToken[][] {
  const lines: CodeToken[][] = [[]]
  function append(node: HighlightNode, inherited: string[]) {
    const classes = node.properties?.className?.length ? [...inherited, ...node.properties.className] : inherited
    if (node.type === 'text') {
      for (const [index, text] of (node.value ?? '').split('\n').entries()) {
        if (index) lines.push([])
        if (text) lines[lines.length - 1].push({ text, classes })
      }
    } else {
      for (const child of node.children ?? []) append(child, classes)
    }
  }
  append(tree, [])
  return lines
}
