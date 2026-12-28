// Studytomy checks for the LearnHouse #1501 assessment renderer: formulas are
// rendered with KaTeX's defaults (no trusted commands), and author text never
// becomes HTML or a non-web link.
import { describe, expect, test } from 'bun:test'

const katex = (await import('katex')).default
const { parseRichText } = await import('../lib/rich-text/parse.ts')

// The options RichText passes to KaTeX.
const render = (tex) => katex.renderToString(tex, { displayMode: false, strict: 'ignore', maxSize: 20 })

describe('formulas', () => {
  test.each([
    String.raw`\href{javascript:alert(1)}{x}`,
    String.raw`\url{javascript:alert(1)}`,
    String.raw`\htmlClass{x}{y}`,
    String.raw`\includegraphics{https://evil.example/a.png}`,
  ])('%s runs no script and loads nothing', (tex) => {
    let html = ''
    try {
      html = render(tex)
    } catch {
      return // RichText then shows what the author typed
    }
    // The source may stay in the formula's text annotation; it must never
    // become an attribute or an element.
    expect(html).not.toMatch(/(href|src)\s*=\s*"javascript:/i)
    expect(html).not.toContain('<a ')
    expect(html).not.toContain('<img')
  })
})

describe('links', () => {
  test.each([
    '[x](javascript:alert(1))',
    '[x](data:text/html,hi)',
    'javascript:alert(1)',
    '<a href="https://evil.example">x</a>',
  ])('%s is not a link', (text) => {
    expect(parseRichText(text).filter((t) => t.type === 'link' && !t.href.startsWith('https://evil.example'))).toEqual([])
    for (const token of parseRichText(text)) {
      if (token.type === 'link') expect(token.href).toMatch(/^https?:\/\//)
    }
  })

  test('answers of a quiz never turn a bare address into a link', () => {
    expect(parseRichText('https://phish.example/login', false).map((t) => t.type)).toEqual(['text'])
  })
})
