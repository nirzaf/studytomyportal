/** Tomy's recorded voice: which recording says a line, and how to say it. */

export const VOICE_FOLDER = '/audio/tomy';

/** Names a recording after the exact line on screen (32-bit FNV-1a). */
export function clipName(line: string): string {
  let hash = 0x811c9dc5;
  for (const byte of new TextEncoder().encode(line))
    hash = Math.imul(hash ^ byte, 0x01000193) >>> 0;
  return hash.toString(16).padStart(8, '0');
}

export const clipUrl = (line: string) =>
  `${VOICE_FOLDER}/${clipName(line)}.mp3`;

const UNITS: Readonly<Record<string, readonly [string, string]>> = {
  cm2: ['square centimetre', 'square centimetres'],
  cm3: ['cubic centimetre', 'cubic centimetres'],
  mm: ['millimetre', 'millimetres'],
  cm: ['centimetre', 'centimetres'],
  km: ['kilometre', 'kilometres'],
  ml: ['millilitre', 'millilitres'],
  kg: ['kilogram', 'kilograms'],
  m: ['metre', 'metres'],
  g: ['gram', 'grams'],
  l: ['litre', 'litres'],
  N: ['newton', 'newtons'],
};

const PARTS: Readonly<Record<string, readonly [string, string]>> = {
  2: ['half', 'halves'],
  3: ['third', 'thirds'],
  4: ['quarter', 'quarters'],
  5: ['fifth', 'fifths'],
  6: ['sixth', 'sixths'],
  7: ['seventh', 'sevenths'],
  8: ['eighth', 'eighths'],
  9: ['ninth', 'ninths'],
  10: ['tenth', 'tenths'],
  12: ['twelfth', 'twelfths'],
  25: ['twenty-fifth', 'twenty-fifths'],
  100: ['hundredth', 'hundredths'],
  1000: ['thousandth', 'thousandths'],
};

/** Turns symbols and units into the words a teacher would say. */
export function spokenForm(line: string): string {
  return (
    line
      .replace(/\bTomy\b/g, 'Tommy')
      .replace(/√(\d+)/g, 'the square root of $1')
      .replace(/\bkg m\/s\b/g, 'kilogram metres per second')
      .replace(/\bm\/s\b/g, 'metres per second')
      .replace(/\bN s\b/g, 'newton seconds')
      .replace(/\bMPa\b/g, 'megapascals')
      .replace(/\bkJ\b/g, 'kilojoules')
      .replace(/(\d) K\b/g, '$1 kelvin')
      .replace(
        /\bfu\/\(u − f\)/g,
        'f times u divided by the difference between u and f',
      )
      .replace(/(\d)-(?=methyl|ethyl|dimethyl)/g, '$1, ')
      .replace(/H₂O/g, 'two hydrogen atoms and one oxygen atom')
      .replace(/NH₃/g, 'one nitrogen atom and three hydrogen atoms')
      .replace(/CO₂/g, 'one carbon atom and two oxygen atoms')
      .replace(/CH₄/g, 'one carbon atom and four hydrogen atoms')
      .replace(/C₇H₁₆/g, 'seven carbon atoms and sixteen hydrogen atoms')
      .replace(/[“”"]/g, '')
      .replace(/’/g, "'")
      .replace(/, \.\.\./g, ' and so on')
      .replace(/…|\.\.\./g, '.')
      .replace(/e\.g\. /g, 'for example ')
      .replace(/\s*\((?:l|>)\)/g, '')
      .replace(/HH:MM/g, 'hours and minutes in')
      .replace(/QAR ([\d.,]*\d)/g, '$1 riyals')
      .replace(/\b100,000s\b/g, 'hundred thousands')
      .replace(/\b10,000s\b/g, 'ten thousands')
      .replace(/\b1,000s\b/g, 'thousands')
      .replace(/\b20s\b/g, 'twenties')
      .replace(/\b2D\b/g, 'two dimensional')
      .replace(/\bYear (\d)([AB])\b/g, 'Year $1 $2')
      .replace(/\b(?:IV|IX|XL|XC|CD|CM)\b/g, (pair) => pair.split('').join(' '))
      .replace(/(\d),(?=\d{3}\b)/g, '$1')
      .replace(/\b8ths\b/g, 'eighths')
      .replace(/\b6ths\b/g, 'sixths')
      .replace(
        /∠([A-Z]+)/g,
        (_, name: string) => `angle ${[...name].join(' ')}`,
      )
      .replace(/(\d+)\/(\d+)/g, (all, top: string, bottom: string) => {
        const part = PARTS[bottom];
        if (!part) return all;
        return top === '1' ? `a ${part[0]}` : `${top} ${part[1]}`;
      })
      .replace(/([a-z])\/([a-z])/gi, '$1 or $2')
      .replace(/(\d°?)–(?=\d)/g, '$1 to ')
      .replace(/\s*°C\b/g, ' degrees Celsius')
      .replace(/(\d+)°/g, (_, n: string) =>
        n === '1' ? '1 degree' : `${n} degrees`,
      )
      .replace(
        /(\d+) ?(cm2|cm3|mm|cm|km|ml|kg|m|g|l|N)\b/g,
        (_, n: string, unit: string) =>
          `${n} ${UNITS[unit][n === '1' ? 0 : 1]}`,
      )
      .replace(/\bkm\b/g, 'kilometres')
      .replace(/\b(from|to) m\b/g, '$1 metres')
      .replace(/\bcm\b/g, 'centimetres')
      .replace(/\bkeep the unit m\b/g, 'keep metres as the unit')
      .replace(/\bkg unit\b/g, 'kilogram unit')
      // "a 10 centimetre ramp", but "10 centimetres long".
      .replace(
        /(metre|degree|newton)s(?= (?:board|ramp|hole|seed|corner|downward|or \d+ \w+ hole))/g,
        '$1',
      )
      .replace(/%/g, ' percent')
      .replace(/²/g, ' squared')
      .replace(/³/g, ' cubed')
      .replace(/\s*(?:>=)\s*(\S+?)(?=[,.\s])/g, ' is $1 or more')
      .replace(/□/g, 'the blank')
      .replace(/\s*×\s*/g, ' times ')
      .replace(/\s*÷\s*/g, ' divided by ')
      .replace(/\s*=\s*/g, ' equals ')
      .replace(/\s*<\s*/g, ' less than ')
      .replace(/\s*>\s*/g, ' more than ')
      .replace(/\s*→\s*/g, ' to ')
      .replace(/\s*\+\s*(?=[\w(])/g, ' plus ')
      .replace(/\(\+\)/g, '')
      .replace(/\(-\)/g, '')
      .replace(/ − /g, ' minus ')
      .replace(/(^|[\s(])[−-](?=\d)/g, '$1minus ')
      .replace(/\(\s+/g, '(')
      .replace(/\s{2,}/g, ' ')
      .replace(/\s+([.,;:!?)])/g, '$1')
      .trim()
  );
}
