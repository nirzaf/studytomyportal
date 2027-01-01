/** Speech-only expansions. Numeric dates are deliberately left alone when ambiguous. */
const small = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ')
const tens = 'zero ten twenty thirty forty fifty sixty seventy eighty ninety'.split(' ')
function number(n: string): string {
  if (!/^(0|[1-9]\d?)$/.test(n)) return n
  const value = Number(n)
  return small[value] ?? tens[Math.floor(value / 10)] + (value % 10 ? '-' + small[value % 10] : '')
}

export function educationalSpeech(text: string) {
  return text
    // Expand variable terms, keeping dates, year ranges and hyphenated words intact.
    .replace(/\b(\d+(?:\.\d+)?)([xyz])(?=\b|[²³])/gi, '$1 $2')
    .replace(/\b([a-z])\s*[-−]\s*(?=\d)/gi, '$1 minus ')
    .replace(/(^|[\s(])[−-](?=\d)/g, '$1minus ')
    .replace(/\bH₂O(?![A-Za-z₀-₉])/g, 'H two O')
    .replace(/\bCO₂(?![A-Za-z₀-₉])/g, 'carbon dioxide')
    .replace(/\b(\d+(?:\.\d+)?)\s*km\/h\b/g, (_, n) => n + (n === '1' ? ' kilometre' : ' kilometres') + ' per hour')
    .replace(/\b(\d+(?:\.\d+)?)\s*°C\b/g, (_, n) => number(n) + (n === '1' ? ' degree' : ' degrees') + ' Celsius')
    .replace(/\b(\d+)\s*\^\s*([23])\b/g, (_, n, p) => number(n) + (p === '2' ? ' squared' : ' cubed'))
    .replace(/\b([a-z])\^([23])\b/gi, (_, x, p) => x + (p === '2' ? ' squared' : ' cubed'))
    .replace(/\b(\d+)\s*(am|pm)\b/gi, '$1 $2')
    .replace(/\b([01]?\d|2[0-3]):([0-5]\d)\s*(am|pm)\b/gi, (_, h, m, ap) =>
      number(String(Number(h))) + (m === '00' ? '' : ' ' + (m[0] === '0' ? 'oh ' : '') + number(String(Number(m)))) + ' ' + ap.toUpperCase().split('').join(' '))
    .replace(/\b(\d{1,2})\s+(Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\.?\s+(\d{4})\b/g,
      (_, d, m, year) => d + ' ' + new Intl.DateTimeFormat('en-GB', {month:'long',timeZone:'UTC'}).format(new Date(m + ' 1, 2000 UTC')) + ' ' + year)
    .replace(/\bLKR\s*([\d,]+(?:\.\d+)?)/g, '$1 Sri Lankan rupees')
    .replace(/\bapprox\.\s/gi, 'approximately ')
    .replace(/\bi\.e\.\s/gi, 'that is ')
}

export function decimals(text: string) {
  return text.replace(/\b(\d+)\.(\d+)\b(?!\.\d)/g, (_, a, b) => number(a) + ' point ' + [...b].map(number).join(' '))
}
