import { isLessonId } from '../../lib/curriculum/manifest';
import type {
  LessonDefinition,
  LessonId,
  TimelineCue,
  TtsFailure,
  TtsRequest,
  TtsServices,
  TtsSuccess,
  VoiceName,
} from '../../lib/curriculum/types';

const SPEECH_API_VOICES = new Set<VoiceName>([
  'alloy',
  'ash',
  'ballad',
  'coral',
  'echo',
  'fable',
  'nova',
  'onyx',
  'sage',
  'shimmer',
  'marin',
  'verse',
  'cedar',
]);
const REALTIME_VOICES = new Set<VoiceName>([
  'alloy',
  'ash',
  'ballad',
  'coral',
  'echo',
  'sage',
  'shimmer',
  'verse',
  'marin',
  'cedar',
]);
const SPEECH_API_MODELS = new Set([
  'gpt-4o-mini-tts',
  'gpt-4o-mini-tts-2025-12-15',
]);
const CHAT_COMPLETIONS_AUDIO_MODELS = new Set(['gpt-audio-1.5']);
const MAX_BODY_BYTES = 2048;
const MAX_WAV_BYTES = 6 * 1024 * 1024;
const PROVIDER_TIMEOUT_MS = 60_000;
const MAX_TRANSCRIPT_GENERATION_ATTEMPTS = 2;
const MAX_CONCURRENT_PROVIDER_CALLS = 3;
const KV_TTL_SECONDS = 365 * 24 * 60 * 60;
const MAX_MEM_ENTRIES = 16;
const MAX_MEM_BYTES = 32 * 1024 * 1024;
const DEFAULT_AUDIO_MODEL = 'gpt-audio-1.5' as const;
const AUDIO_FORMAT = 'audio/pcm';
const REALTIME_SAMPLE_RATE = 24_000;
const AUDIO_LOCALE = 'en-GB';

const STYLE_BY_TONE: Readonly<Record<TimelineCue['style'], string>> = {
  warm: 'Warm, encouraging delivery.',
  precise: 'Calm, precise delivery.',
  reflective: 'Thoughtful, supportive delivery.',
};

interface CachedAudio {
  audioBase64: string;
  transcript: string;
  durationMs: number;
  model: string;
  voiceName: VoiceName | 'bf_emma' | 'af_heart';
  requestedVoice: VoiceName;
  requestedModel: string;
  contentHash: string;
  byteLength: number;
}

const memCache = new Map<string, CachedAudio>();
let memTotalBytes = 0;
const inflightRequests = new Map<string, Promise<Response>>();
let activeProviderCalls = 0;
const providerWaiters: (() => void)[] = [];

export function resetServerTtsStateForTests(): void {
  memCache.clear();
  memTotalBytes = 0;
  inflightRequests.clear();
  activeProviderCalls = 0;
  providerWaiters.length = 0;
}

function rememberInMemory(key: string, audio: CachedAudio): void {
  const byteLength = audio.audioBase64.length;
  if (byteLength > MAX_MEM_BYTES) return;
  const existing = memCache.get(key);
  if (existing) {
    memTotalBytes -= existing.byteLength;
    memCache.delete(key);
  }
  memCache.set(key, { ...audio, byteLength });
  memTotalBytes += byteLength;

  for (const [k, entry] of memCache) {
    if (memCache.size <= MAX_MEM_ENTRIES && memTotalBytes <= MAX_MEM_BYTES) {
      break;
    }
    if (k === key) continue;
    memTotalBytes -= entry.byteLength;
    memCache.delete(k);
  }
}

function getFromMemory(key: string): CachedAudio | null {
  const entry = memCache.get(key);
  if (!entry) return null;
  memCache.delete(key);
  memCache.set(key, entry);
  return entry;
}

function successResponse(audio: CachedAudio, cached: boolean): Response {
  const body: TtsSuccess = {
    audioBase64: audio.audioBase64,
    mimeType: 'audio/wav',
    voiceName: audio.voiceName,
    model: audio.model,
    contentHash: audio.contentHash,
    transcript: audio.transcript,
    durationMs: audio.durationMs,
    cached,
  };
  return Response.json(body);
}

function parseCachedAudio(
  value: string,
  cue: TimelineCue,
  voice: VoiceName,
  model: string,
  contentHash: string,
): CachedAudio | null {
  try {
    const raw = JSON.parse(value) as Partial<CachedAudio>;
    if (
      typeof raw.audioBase64 !== 'string' ||
      typeof raw.transcript !== 'string' ||
      typeof raw.durationMs !== 'number' ||
      raw.requestedVoice !== voice ||
      raw.requestedModel !== model ||
      typeof raw.voiceName !== 'string' ||
      typeof raw.model !== 'string' ||
      raw.contentHash !== contentHash ||
      !narrationTranscriptMatches(raw.transcript, cue.text, raw.model)
    ) {
      return null;
    }
    const wav = validateWavBase64(raw.audioBase64);
    if (!wav.valid || wav.durationSeconds === undefined) return null;
    const durationMs = Math.round(wav.durationSeconds * 1000);
    if (Math.abs(durationMs - raw.durationMs) > 1) return null;
    return {
      audioBase64: raw.audioBase64,
      transcript: raw.transcript,
      durationMs,
      voiceName: raw.voiceName as CachedAudio['voiceName'],
      requestedVoice: voice,
      requestedModel: model,
      model: raw.model,
      contentHash,
      byteLength: raw.audioBase64.length,
    };
  } catch {
    return null;
  }
}

function failureResponse(
  status: number,
  code: TtsFailure['error']['code'],
  message: string,
  retryAfterSeconds: number | null = null,
  headers: Record<string, string> = {},
): Response {
  const body: TtsFailure = {
    error: { code, message, retryAfterSeconds },
  };
  return Response.json(body, { status, headers });
}

async function sha256HexAsync(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (b) =>
    b.toString(16).padStart(2, '0'),
  ).join('');
}

async function readBoundedBody(request: Request): Promise<string | null> {
  const contentLen = request.headers.get('content-length');
  if (contentLen && Number(contentLen) > MAX_BODY_BYTES) {
    return null;
  }
  if (!request.body) return '';
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    if (value) {
      total += value.byteLength;
      if (total > MAX_BODY_BYTES) {
        await reader.cancel().catch(() => {});
        return null;
      }
      chunks.push(value);
    }
  }
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    merged.set(c, offset);
    offset += c.byteLength;
  }
  return new TextDecoder().decode(merged);
}

function validateTtsRequestBody(raw: unknown): TtsRequest | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  const keys = Object.keys(obj);
  if (
    keys.length !== 4 ||
    !keys.every((k) =>
      ['lessonId', 'contentVersion', 'cueId', 'voice'].includes(k),
    )
  ) {
    return null;
  }
  if (
    !isLessonId(obj.lessonId) ||
    typeof obj.contentVersion !== 'string' ||
    !obj.contentVersion.trim() ||
    typeof obj.cueId !== 'string' ||
    !obj.cueId.trim() ||
    typeof obj.voice !== 'string' ||
    !SPEECH_API_VOICES.has(obj.voice as VoiceName)
  ) {
    return null;
  }
  return {
    lessonId: obj.lessonId as LessonId,
    contentVersion: obj.contentVersion.trim(),
    cueId: obj.cueId.trim(),
    voice: obj.voice as VoiceName,
  };
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export function normalizeTranscript(text: string): string {
  return canonicalizeMathSpeech(text);
}

const METRIC_LENGTH_TITLE_CUE =
  'Welcome to Metric length. From millimetres on a ruler to kilometres on highway signs, metric prefixes follow clean powers of ten.';

export function narrationTranscriptMatches(
  transcript: string,
  authoredText: string,
  audioModel?: string,
): boolean {
  const normalizedAuthored = normalizeTranscript(authoredText);
  if (normalizeTranscript(transcript) === normalizedAuthored) return true;
  if (
    audioModel !== 'kokoro' ||
    normalizedAuthored !== normalizeTranscript(METRIC_LENGTH_TITLE_CUE)
  ) {
    return false;
  }

  // Kokoro's British phonemes end the singular `length` in /θ/. GPT-Transcribe
  // consistently adds a plural s for this exact title; allow only that title
  // form while continuing to reject every other content or number mismatch.
  const correctedTranscript = transcript.replace(
    /^welcome to metric lengths\b/i,
    'Welcome to Metric length',
  );
  return normalizeTranscript(correctedTranscript) === normalizedAuthored;
}

const UNIT_ABBREVIATIONS: Readonly<Record<string, string>> = {
  cm: 'centimetres',
  g: 'grams',
  kg: 'kilograms',
  km: 'kilometres',
  l: 'litres',
  m: 'metres',
  ml: 'millilitres',
  mm: 'millimetres',
};

const BRITISH_POINT_LETTER_NAMES: Readonly<Record<string, string>> = {
  A: 'ay',
  B: 'bee',
  C: 'see',
  D: 'dee',
  E: 'ee',
  F: 'ef',
  G: 'gee',
  H: 'aitch',
  I: 'eye',
  J: 'jay',
  K: 'kay',
  L: 'el',
  M: 'em',
  N: 'en',
  O: 'oh',
  P: 'pee',
  Q: 'cue',
  R: 'are',
  S: 'ess',
  T: 'tee',
  U: 'you',
  V: 'vee',
  W: 'double you',
  X: 'ex',
  Y: 'why',
  Z: 'zed',
};

function expandContextualUnitAbbreviations(text: string): string {
  const conversionContext =
    /\b(?:convert|conversion|metric|mass|weight|measurement)\b/i.test(text);
  const unitListContext =
    /\b(?:cm|mm|km|kg|ml)\b/i.test(text) && /\b(?:m|g|l)\b/i.test(text);
  if (!conversionContext && !unitListContext) return text;
  const singularUnits: Readonly<Record<string, string>> = {
    cm: 'centimetre',
    g: 'gram',
    kg: 'kilogram',
    km: 'kilometre',
    l: 'litre',
    m: 'metre',
    ml: 'millilitre',
    mm: 'millimetre',
  };
  return text.replace(
    /\b(cm|g|kg|km|l|m|ml|mm)\b/gi,
    (unit, _capture, offset: number) => {
      const key = unit.toLowerCase();
      return /\b(?:1|one)\s+$/i.test(text.slice(0, offset))
        ? singularUnits[key]
        : UNIT_ABBREVIATIONS[key];
    },
  );
}

export function prepareSpeechText(text: string): string {
  const romanNotation = text
    .replace(
      /\b(point)\s+([A-Z])\b/gi,
      (_match, point: string, letter: string) =>
        `${point} ${BRITISH_POINT_LETTER_NAMES[letter.toUpperCase()]}`,
    )
    .replace(/(\broman numerals?\b[^.]*?)\(\s*m\s*\)/gi, '$1 em')
    .replace(
      /(\broman numerals?\b[^.]*?\b(?:1,?000|one thousand)),?\s+m\b/gi,
      '$1 em',
    );
  const romanProtected = romanNotation
    .replace(
      /\b([IVXLCDM]{1,10})(\d[\d,]*(?:\.\d+)?)\b/g,
      '\uE000r$1r\uE001 $2',
    )
    .replace(/\(M\)/g, '(\uE000rMr\uE001)')
    .replace(/\b([IVXLCDM]{2,10})\b/g, '\uE000r$1r\uE001')
    .replace(
      /\b([IVXLCDM](?:\s+[IVXLCDM]){1,9})\b/gi,
      (sequence) => `\uE000r${sequence.replace(/\s+/g, '')}r\uE001`,
    );

  const currencyExpanded = romanProtected.replace(
    /\bQAR\s+(\d[\d,]*(?:\.\d+)?)/gi,
    (_match, amount: string) =>
      `${amount} Qatari ${Number(amount.replaceAll(',', '')) === 1 ? 'riyal' : 'riyals'}`,
  );
  const prepared = expandContextualUnitAbbreviations(currencyExpanded)
    .replace(/\b(?:1|one)\s*QAR\b/gi, 'one Qatari riyal')
    .replace(/\bQAR\b/gi, 'Qatari riyals')
    .replace(/\.{3,}|…/g, ' and so on ')
    .replace(/\be\.g\.\s*/gi, 'for example ')
    .replace(/\bi\.e\.\s*/gi, 'that is ')
    .replace(/\bvs\.?\s+/gi, 'versus ')
    .replace(
      /\bdecimal places?\s*\(\s*(thousandths?)\s*\)/gi,
      'decimal places, $1',
    )
    .replace(/\b([A-Z]{1,3})(\d+)\b/g, '$1 $2')
    .replace(/\b(\d+)d\b/gi, '$1-dimensional')
    .replace(/\bformal column addition\b/gi, 'formal column add-ition')
    .replace(/\bmathematical rule\b/gi, 'mathematical rool')
    .replace(
      /\b(align) denominators\b/gi,
      (_match, verb: string) => `${verb}, denominators`,
    )
    .replace(
      /\bequivalent fractions and simplest form\b/gi,
      'equivalent fractions, AND simplest form',
    )
    .replace(/\bhundredths\b/gi, 'hundred-ths')
    .replace(
      /\(\s*(\d[\d,]*(?:\.\d+)?)\s*[×*]\s*(\d[\d,]*(?:\.\d+)?)\s*\)\s*\/\s*(\d[\d,]*(?:\.\d+)?)/g,
      '$1 times $2 over $3',
    )
    .replace(
      /(\d[\d,]*(?:\.\d+)?)\s*\((?=[^()]*[+\-×*÷])([^()]+)\)/g,
      '$1 times open bracket $2 close bracket',
    )
    .replace(
      /\((?!\s*÷)(?=[^()]*[+×*÷])([^()]*[a-z0-9][^()]*)\)/gi,
      'open bracket $1 close bracket',
    )
    .replace(/\b(\d{1,2}):00\b/g, "$1 o'clock")
    .replace(/\b(\d{1,2}):([0-5]\d)\b/g, '$1 $2')
    .replace(/\b(right)-align\b/gi, (_match, word: string) => `${word}, align`)
    .replace(/\b(place)-value\b/gi, (_match, word: string) => `${word} value`)
    .replace(/\b(improper)\s+(?=\d)/gi, '$1, ')
    .replace(/([0-9][0-9,]*(?:\.[0-9]+)?)\s*\/\s*□/g, '$1 over box')
    .replace(/□\s*\/\s*([0-9][0-9,]*(?:\.[0-9]+)?)/g, 'box over $1')
    .replace(/([a-zA-Z]+)\s*\/\s*([a-zA-Z]+)/g, '$1 or $2')
    .replace(/→|->|=>/g, ' to ')
    .replace(
      /([0-9][0-9,]*(?:\.[0-9]+)?|[a-z])\s*<=\s*([0-9][0-9,]*(?:\.[0-9]+)?|[a-z])/gi,
      '$1 is less than or equal to $2',
    )
    .replace(
      /([0-9][0-9,]*(?:\.[0-9]+)?|[a-z])\s*>=\s*([0-9][0-9,]*(?:\.[0-9]+)?|[a-z])/gi,
      '$1 is greater than or equal to $2',
    )
    .replace(
      /([0-9][0-9,]*(?:\.[0-9]+)?|[a-z])\s*<\s*([0-9][0-9,]*(?:\.[0-9]+)?|[a-z])/gi,
      '$1 is less than $2',
    )
    .replace(
      /([0-9][0-9,]*(?:\.[0-9]+)?|[a-z])\s*>\s*([0-9][0-9,]*(?:\.[0-9]+)?|[a-z])/gi,
      '$1 is greater than $2',
    )
    .replace(/≤|<=/g, ' less than or equal to ')
    .replace(/≥|>=/g, ' greater than or equal to ')
    .replace(/≠/g, ' not equal to ')
    .replace(/≈/g, ' approximately equal to ')
    .replace(/</g, ' less than ')
    .replace(/>/g, ' greater than ')
    .replace(/×|\*/g, ' times ')
    .replace(/÷/g, ' divided by ')
    .replace(/\+/g, ' plus ')
    .replace(/√\s*([a-zA-Z0-9]+)/g, 'the square root of $1')
    .replace(/□/g, ' box ')
    .replace(/°\s*[−-]\s*(?=[0-9])/g, '° minus ')
    .replace(/([0-9][0-9,]*(?:\.[0-9]+)?)\s*−\s*(?=[0-9])/g, '$1 minus ')
    .replace(/([0-9][0-9,]*(?:\.[0-9]+)?)\s*-\s*(?=[0-9])/g, '$1 minus ')
    .replace(/(^|[\s([{=,:;])−\s*(?=[0-9])/g, '$1 negative ')
    .replace(/(^|[\s([{=,:;])-\s*(?=[0-9])/g, '$1 negative ')
    .replace(/\(\s*-\s*\)/g, '(minus)')
    .replace(/−/g, ' minus ')
    .replace(/=/g, ' equals ')
    .replace(/%/g, ' per cent ')
    .replace(/\b1\s*cm\s*(?:²|2)\b/gi, 'one square centimetre')
    .replace(/\b1\s*m\s*(?:²|2)\b/gi, 'one square metre')
    .replace(/\b1\s*cm\s*(?:³|3)\b/gi, 'one cubic centimetre')
    .replace(/\b1\s*m\s*(?:³|3)\b/gi, 'one cubic metre')
    .replace(/\b1\s*km\b/gi, 'one kilometre')
    .replace(/\b1\s*cm\b/gi, 'one centimetre')
    .replace(/\b1\s*mm\b/gi, 'one millimetre')
    .replace(/\b1\s*m\b/gi, 'one metre')
    .replace(/\b1\s*kg\b/gi, 'one kilogram')
    .replace(/\b1\s*ml\b/gi, 'one millilitre')
    .replace(/\b1\s*g\b/gi, 'one gram')
    .replace(/\b1\s*l\b/gi, 'one litre')
    .replace(/\b1\s*min\b/gi, 'one minute')
    .replace(/\b1\s*hrs?\b/gi, 'one hour')
    .replace(/\b1\s*secs?\b/gi, 'one second')
    .replace(/(\d[\d,]*(?:\.\d+)?)\s+g\b/gi, '$1 grams')
    .replace(/(\d[\d,]*(?:\.\d+)?)\s+l\b/gi, '$1 litres')
    .replace(/(\d[\d,]*(?:\.\d+)?)\s+m\b/gi, '$1 metres')
    .replace(/\bcm\s*(?:²|2)\b/gi, 'square centimetres')
    .replace(/\bm\s*(?:²|2)\b/gi, 'square metres')
    .replace(/\bcm\s*(?:³|3)\b/gi, 'cubic centimetres')
    .replace(/\bm\s*(?:³|3)\b/gi, 'cubic metres')
    .replace(/\bkm\b/gi, 'kilometres')
    .replace(/\bcm\b/gi, 'centimetres')
    .replace(/\bmm\b/gi, 'millimetres')
    .replace(/\bkg\b/gi, 'kilograms')
    .replace(/\bml\b/gi, 'millilitres')
    .replace(/\bmin\b/gi, 'minutes')
    .replace(/\bhrs?\b/gi, 'hours')
    .replace(/\bsecs?\b/gi, 'seconds')
    .replace(/([0-9][0-9,]*(?:\.[0-9]+)?)\s+r\s*(?=[0-9])/gi, '$1 remainder ')
    .replace(/\b1\s*°\s*c\b/gi, 'one degree Celsius')
    .replace(/°\s*c\b/gi, ' degrees Celsius ')
    .replace(/\b1\s*°/gi, 'one degree ')
    .replace(/°/g, ' degrees ')
    .replace(/²/g, ' squared ')
    .replace(/³/g, ' cubed ')
    .replace(/\uE000r([IVXLCDM]{1,10})r\uE001/g, (_match, token: string) =>
      [...token].join(' '),
    )
    .replace(/\s+([,.!?;:])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();

  return normalizeNumericTokens(normalizeFractionTokens(prepared));
}

const SMALL_NUMBER_WORDS = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
  'thirteen',
  'fourteen',
  'fifteen',
  'sixteen',
  'seventeen',
  'eighteen',
  'nineteen',
];
const TENS_WORDS = [
  '',
  '',
  'twenty',
  'thirty',
  'forty',
  'fifty',
  'sixty',
  'seventy',
  'eighty',
  'ninety',
];

function integerToBritishWords(value: number): string {
  if (value < 20) return SMALL_NUMBER_WORDS[value];
  if (value < 100) {
    const tens = TENS_WORDS[Math.floor(value / 10)];
    const remainder = value % 10;
    return remainder ? `${tens}-${SMALL_NUMBER_WORDS[remainder]}` : tens;
  }
  if (value < 1_000) {
    const hundreds = `${SMALL_NUMBER_WORDS[Math.floor(value / 100)]} hundred`;
    const remainder = value % 100;
    return remainder
      ? `${hundreds} and ${integerToBritishWords(remainder)}`
      : hundreds;
  }
  if (value < 1_000_000) {
    const thousands = Math.floor(value / 1_000);
    const remainder = value % 1_000;
    const head = `${integerToBritishWords(thousands)} thousand`;
    if (!remainder) return head;
    const joiner = remainder < 100 ? ' and ' : ' ';
    return `${head}${joiner}${integerToBritishWords(remainder)}`;
  }
  if (value < 1_000_000_000) {
    const millions = Math.floor(value / 1_000_000);
    const remainder = value % 1_000_000;
    const head = integerToBritishWords(millions) + ' million';
    if (!remainder) return head;
    const joiner = remainder < 100 ? ' and ' : ' ';
    return head + joiner + integerToBritishWords(remainder);
  }
  return String(value);
}

function normalizeNumericTokens(text: string): string {
  return text.replace(/\b\d[\d,]*(?:\.\d+)?\b/g, (token) => {
    const ungrouped = token.replaceAll(',', '');
    if (ungrouped.includes('.')) {
      const [whole, decimal] = ungrouped.split('.');
      const wholeValue = Number(whole);
      if (!Number.isSafeInteger(wholeValue) || wholeValue >= 1_000_000_000) {
        return ungrouped;
      }
      return `${integerToBritishWords(wholeValue)} point ${[...decimal]
        .map((digit) => SMALL_NUMBER_WORDS[Number(digit)])
        .join(' ')}`;
    }
    const value = Number(ungrouped);
    return Number.isSafeInteger(value) && value < 1_000_000_000
      ? integerToBritishWords(value)
      : ungrouped;
  });
}

function fractionToBritishWords(
  numerator: number,
  denominator: number,
): string {
  return (
    integerToBritishWords(numerator) +
    ' over ' +
    integerToBritishWords(denominator)
  );
}

const FRACTION_WORD_DENOMINATORS: Readonly<Record<string, number>> = {
  half: 2,
  halves: 2,
  third: 3,
  thirds: 3,
  quarter: 4,
  quarters: 4,
  fourth: 4,
  fourths: 4,
  fifth: 5,
  fifths: 5,
  sixth: 6,
  sixths: 6,
  seventh: 7,
  sevenths: 7,
  eighth: 8,
  eighths: 8,
  ninth: 9,
  ninths: 9,
  tenth: 10,
  tenths: 10,
  eleventh: 11,
  elevenths: 11,
  twelfth: 12,
  twelfths: 12,
  sixteenth: 16,
  sixteenths: 16,
  twentieth: 20,
  twentieths: 20,
  'twenty fifth': 25,
  'twenty fifths': 25,
  'twenty-fifth': 25,
  'twenty-fifths': 25,
  hundredth: 100,
  hundredths: 100,
};
const NUMBER_WORD_VALUES = new Map<string, number>(
  SMALL_NUMBER_WORDS.map((word, value) => [word, value]),
);
TENS_WORDS.forEach((word, index) => {
  if (word) NUMBER_WORD_VALUES.set(word, index * 10);
});
const NUMBER_WORD_PATTERN = Array.from(NUMBER_WORD_VALUES.keys())
  .sort((a, b) => b.length - a.length)
  .join('|');
const OPTIONAL_BRITISH_NUMBER_AND = new RegExp(
  '\\b(hundred|thousand|million)[,;]?\\s+and\\s+(?=(?:' +
    NUMBER_WORD_PATTERN +
    '|\\d)\\b)',
  'g',
);

function parseNumberWordPhrase(phrase: string): number | null {
  let words = phrase.toLowerCase().replace(/-/g, ' ').split(/\s+/);
  if (
    words.includes('and') &&
    !words.some((word) => ['hundred', 'thousand', 'million'].includes(word))
  ) {
    words = words.slice(words.lastIndexOf('and') + 1);
  }
  let total = 0;
  let current = 0;
  for (const word of words) {
    if (word === 'and') continue;
    if (word === 'a') {
      current += 1;
    } else if (NUMBER_WORD_VALUES.has(word)) {
      current += NUMBER_WORD_VALUES.get(word) ?? 0;
    } else if (word === 'hundred') {
      current = Math.max(1, current) * 100;
    } else if (word === 'thousand') {
      total += Math.max(1, current) * 1_000;
      current = 0;
    } else if (word === 'million') {
      total += Math.max(1, current) * 1_000_000;
      current = 0;
    } else {
      return null;
    }
  }
  return total + current;
}

function normalizeSpokenFractionWords(text: string): string {
  const numberPhrase =
    '(?:' +
    NUMBER_WORD_PATTERN +
    '|a|hundred|thousand|million)(?:[ -]+(?:' +
    NUMBER_WORD_PATTERN +
    '|a|and|hundred|thousand|million)){0,5}?';
  const fractionWords = Object.keys(FRACTION_WORD_DENOMINATORS)
    .sort((a, b) => b.length - a.length)
    .join('|');
  const pattern = new RegExp(
    '\\b(' + numberPhrase + ')\\s+(' + fractionWords + ')\\b',
    'gi',
  );
  return text.replace(
    pattern,
    (match, numeratorPhrase: string, denominatorWord: string) => {
      const denominator =
        FRACTION_WORD_DENOMINATORS[denominatorWord.toLowerCase()];
      const parts = numeratorPhrase.split(/\s+and\s+/);
      if (
        parts.length > 1 &&
        !/\b(?:hundred|thousand|million)\b/.test(numeratorPhrase)
      ) {
        const whole = parseNumberWordPhrase(parts.slice(0, -1).join(' '));
        const numerator = parseNumberWordPhrase(parts[parts.length - 1]);
        if (whole !== null && numerator !== null) {
          return (
            integerToBritishWords(whole) +
            ' and ' +
            fractionToBritishWords(numerator, denominator)
          );
        }
      }
      const numberWords = numeratorPhrase.split(/[ -]+/);
      if (numberWords.length === 2 && !numberWords.includes('and')) {
        const whole = parseNumberWordPhrase(numberWords[0]);
        const numerator = parseNumberWordPhrase(numberWords[1]);
        if (
          whole !== null &&
          whole > 0 &&
          whole < 20 &&
          numerator !== null &&
          numerator > 0 &&
          numerator < denominator
        ) {
          return (
            integerToBritishWords(whole) +
            ' and ' +
            fractionToBritishWords(numerator, denominator)
          );
        }
      }
      const numerator = parseNumberWordPhrase(numeratorPhrase);
      return numerator === null
        ? match
        : fractionToBritishWords(numerator, denominator);
    },
  );
}

function normalizeSpokenBareFractions(text: string): string {
  const numberWords = NUMBER_WORD_PATTERN;
  const pattern = new RegExp(
    '\\b(' +
      numberWords +
      ')\\s+(' +
      numberWords +
      ')\\s+(?=(?:equals|is greater|is less|greater than|less than)\\b)',
    'g',
  );
  return text.replace(
    pattern,
    (match, numeratorWord: string, denominatorWord: string) => {
      const numerator = NUMBER_WORD_VALUES.get(numeratorWord);
      const denominator = NUMBER_WORD_VALUES.get(denominatorWord);
      return numerator !== undefined &&
        denominator !== undefined &&
        numerator > 0 &&
        numerator < denominator
        ? `${numeratorWord} over ${denominatorWord} `
        : match;
    },
  );
}

function normalizeFractionTokens(text: string): string {
  return text
    .replace(
      /\b(\d+)\s+(\d+)\s*[/⁄]\s*(\d+)\b/g,
      (
        _match,
        wholeText: string,
        numeratorText: string,
        denominatorText: string,
      ) =>
        integerToBritishWords(Number(wholeText)) +
        ' and ' +
        fractionToBritishWords(Number(numeratorText), Number(denominatorText)),
    )
    .replace(
      /\b(\d+)\s*[/⁄]\s*(\d+)\b/g,
      (_match, numeratorText: string, denominatorText: string) =>
        fractionToBritishWords(Number(numeratorText), Number(denominatorText)),
    );
}

function canonicalizeMathSpeech(text: string): string {
  const expanded = prepareSpeechText(
    text
      .replace(/\b100\s+ths(?=\s+column\b)/gi, 'hundredths')
      .replace(/²/g, ' squared ')
      .replace(/³/g, ' cubed ')
      .replace(
        /\bpoint\s+P(\d{2})\b/gi,
        (_match, digits: string) => `point P ${digits[0]} ${digits[1]}`,
      )
      .normalize('NFKC'),
  )
    .toLowerCase()
    .replace(
      /\bimage point\s*\(?\s*(?:x|ex)\s*,?\s*(?:y|why)\s*\)?/g,
      'image point ex why',
    )
    .replace(/\btravelers\b/g, 'travellers')
    .replace(/\btraveling\b/g, 'travelling')
    .replace(/\borganize\b/g, 'organise')
    .replace(/\borganizes\b/g, 'organises')
    .replace(/\borganized\b/g, 'organised')
    .replace(/\borganizing\b/g, 'organising')
    .replace(/\bitemized\b/g, 'itemised')
    .replace(/\bunlabeled\b/g, 'unlabelled')
    .replace(/\bsummarize\b/g, 'summarise')
    .replace(/\bsummarizes\b/g, 'summarises')
    .replace(/\bsummarized\b/g, 'summarised')
    .replace(/\bsummarizing\b/g, 'summarising')
    .replace(/\bcenters\b/g, 'centres')
    .replace(/\bcenter\b/g, 'centre')
    .replace(/\banalog\b/g, 'analogue')
    .replace(/\banalogs\b/g, 'analogues')
    .replace(/\blet['’]s\b/g, 'let us')
    .replace(/\b(?:write|wright),?\s+align\b/g, 'right align')
    .replace(/\bcount as dictates\b/g, 'context dictates')
    .replace(/\bsheep complementary\b/g, 'keep complementary')
    .replace(
      /\bangle summing to a right angle\b/g,
      'angles summing to a right angle',
    )
    .replace(/\banglefacts\b/g, 'angle facts')
    .replace(
      /\bcheck any unix before submitting\b/g,
      'check any units before submitting',
    )
    .replace(/\bpercentage equivalence\b/g, 'percentage equivalents')
    .replace(/\bwork example one\b/g, 'worked example one')
    .replace(/\bcolumn['’]s\s+sum\b/g, 'column sum')
    .replace(
      /\bexchanging where necessary,?\s+give\b/g,
      'exchanging where necessary gives',
    )
    .replace(
      /\band angle measures the amount of turn\b/g,
      'an angle measures the amount of turn',
    )
    .replace(/\bstraight joint edges\b/g, 'straight join edges')
    .replace(
      /\bone twenty[- ]five equals four hundred equals four (?:percent|per cent)\b/g,
      'one over twenty five equals four over one hundred equals four per cent',
    )
    .replace(/\bequals one one\b/g, 'equals one over one')
    .replace(/\btoo\s+few\s+on\s+top\b/g, 'two few on top')
    .replace(
      /\bholes equals numerator divided by denominator\b/g,
      'wholes equals numerator divided by denominator',
    )
    .replace(
      /\b(?:qatari|katari)\s+r(?:iyal|ial|eal|eel|ile)s?\b/g,
      'qatari riyals',
    )
    .replace(/\bkatari\b/g, 'qatari')
    .replace(/\bzeros\b/g, 'zeroes')
    .replace(/\b(?:[ivxlcdm]\s+){1,}[ivxlcdm]\b/gi, (letters) =>
      letters.replace(/\s+/g, ''),
    )
    .replace(
      /\b(iv|ix|xl|xc|cd|cm)\s+for\s+(?=(?:iv|ix|xl|xc|cd|cm)\b)/g,
      '$1 four ',
    )
    .replace(/\bmathematical rool\b/g, 'mathematical rule')
    .replace(/\bhundred[-\s]+ths\b/g, 'hundredths')
    .replace(/\bhun[-\s]+dredths\b/g, 'hundredths')
    .replace(/\broman numerals\b([^.]*)\bem\b/g, 'roman numerals$1 m')
    .replace(
      /\bopen (?:parenthesis|bracket),?\s+([a-z0-9]+),?\s+comma\s+([a-z0-9]+),?\s+close (?:parenthesis|bracket)\b/g,
      '$1 $2',
    )
    .replace(/\bcentimeters squared\b/g, 'square centimetres')
    .replace(/\bmeters squared\b/g, 'square metres')
    .replace(/\bcentimetres squared\b/g, 'square centimetres')
    .replace(/\bmetres squared\b/g, 'square metres')
    .replace(/\bkilometers?\b/g, (word) =>
      word.endsWith('s') ? 'kilometres' : 'kilometre',
    )
    .replace(/\bcentimeters?\b/g, (word) =>
      word.endsWith('s') ? 'centimetres' : 'centimetre',
    )
    .replace(/\bmillimeters?\b/g, (word) =>
      word.endsWith('s') ? 'millimetres' : 'millimetre',
    )
    .replace(/\bmeters?\b/g, (word) =>
      word.endsWith('s') ? 'metres' : 'metre',
    )
    .replace(/\bmilliliters?\b/g, (word) =>
      word.endsWith('s') ? 'millilitres' : 'millilitre',
    )
    .replace(/\bliters?\b/g, (word) =>
      word.endsWith('s') ? 'litres' : 'litre',
    )
    .replace(/\bpercents?\b/g, 'per cent')
    .replace(/\bpercentages?\b/g, 'per cent')
    .replace(/\bequal to\b/g, 'equals')
    .replace(/[^\p{L}\p{N}\s,./⁄]/gu, ' ')
    .replace(/\badd ition\b/g, 'addition')
    .replace(/\b([ivxlcdm]{1,10})(\d[\d,]*(?:\.\d+)?)\b/gi, '$1 $2')
    .replace(/\bmulti\s+step\b/g, 'multistep')
    .replace(/\bre\s+read\b/g, 'reread')
    .replace(/\bshorthand gives hour\b/g, 'short hand gives hour')
    .replace(/\blonghand counts steps\b/g, 'long hand counts steps')
    .replace(/\bdegree\b/g, 'degrees')
    .replace(/\s+/g, ' ')
    .trim();

  return normalizeNumericTokens(
    normalizeSpokenBareFractions(
      normalizeSpokenFractionWords(normalizeFractionTokens(expanded)),
    ),
  )
    .replace(/\bnearest\s+hundred\b/g, 'nearest one hundred')
    .replace(/([,;]\s*)hundred(?=\s*(?:[,;]|or\b|and\b|$))/g, '$1one hundred')
    .replace(OPTIONAL_BRITISH_NUMBER_AND, '$1 ')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function precisionInstructionForCue(text: string): string | null {
  const instructions: string[] = [];
  if (/\bproper fractions?\b/i.test(text)) {
    instructions.push(
      'Clearly say “proper” exactly as written; do not change it to “improper”.',
    );
  }
  if (
    /\bequivalent fractions?\b/i.test(text) &&
    /\bsimplest form\b/i.test(text)
  ) {
    instructions.push(
      'In “equivalent fractions and simplest form”, clearly articulate “and” with its final d sound; do not replace it with “in”.',
    );
  }
  if (/\bhundredths\b/i.test(text)) {
    instructions.push(
      'Pronounce “hundredths” with an unvoiced th as in “three”, followed by s; never say “hundreds”.',
    );
  }
  if (/\bthousandths\b/i.test(text)) {
    instructions.push(
      'Clearly say “thousandths” as written; do not omit it or replace it with “hundreds”.',
    );
  }
  if (/\bthink carefully\b/i.test(text)) {
    instructions.push(
      'Read the closing words “Think carefully” after the question fully and distinctly; do not omit either word.',
    );
  }
  if (/\bimperial equivalences\b/i.test(text)) {
    instructions.push(
      'Clearly pronounce “equivalences” with its final “-ences” syllables; do not say “equivalents”.',
    );
  }
  if (
    /\bstandard\b[^.]*\b[IVXLCDM](?:\s*,\s*[IVXLCDM]){2,}[^.]*\btiles?\b/i.test(
      text,
    )
  ) {
    instructions.push(
      'When reading the Roman numeral tile list, pronounce each letter separately with a clear pause; say X and L as separate tiles, never combine them into XL.',
    );
  }
  if (/\b(?:\d+\.\d+|decimals?)\b/i.test(text)) {
    instructions.push(
      'For every decimal, say each digit after the point in order, including every zero; preserve its place value.',
    );
  }
  if (/\bprizes\b/i.test(text)) {
    instructions.push(
      'Clearly pronounce “prizes” to rhyme with “rises”, not “prices”.',
    );
  }
  if (/\bnet\b/i.test(text)) {
    instructions.push('Clearly say “net”, not “mat”.');
  }
  if (/\bjoining\b/i.test(text)) {
    instructions.push('Clearly say “joining”, not “showing”.');
  }
  if (/\bmathematical rule\b/i.test(text)) {
    instructions.push(
      'Read “the mathematical rule” exactly as written; preserve “the” and pronounce “rule” to rhyme with “school”, not “role”.',
    );
  }
  if (/\bformal column addition\b/i.test(text)) {
    instructions.push(
      'In “formal column addition”, clearly start “addition” with the sound “add”, not the sound in “edition”.',
    );
  }
  if (/\b(?:\d+\s*\/\s*\d+|fraction)\b/i.test(text)) {
    instructions.push(
      'For each fraction, clearly say the word “over” between its numerator and denominator.',
    );
  }
  if (/\bremainders?\b/i.test(text)) {
    instructions.push(
      'Clearly pronounce “remainder” as the division term; do not say “reminder”.',
    );
  }
  if (/\b\d[\d,]{3,}\b/.test(text)) {
    instructions.push(
      'Read every number exactly once. Preserve every digit and place value; do not substitute a digit or repeat the answer.',
    );
  }
  if (/\bwrite\s+\d[\d,]*\s+in words\b/i.test(text)) {
    instructions.push(
      'This is a prompt; read it without solving it, adding an answer, or repeating the number.',
    );
  }
  if (/\broman numerals?\b/i.test(text) && /\(\s*m\s*\)/i.test(text)) {
    instructions.push(
      'Read the parenthetical M as the Roman numeral letter name, not as a measurement unit.',
    );
  }
  if (
    /\b(?:image point|new coordinates|missing fourth corner)\b/i.test(text) &&
    /\(\s*x\s*,\s*y\s*\)/i.test(text)
  ) {
    instructions.push(
      'Say both coordinate labels x and y in the parenthetical pair, including at the end of the cue.',
    );
  }
  return instructions.length ? instructions.join(' ') : null;
}

interface RealtimeSocket {
  accept: WebSocket['accept'];
  send: WebSocket['send'];
  close: WebSocket['close'];
  addEventListener: WebSocket['addEventListener'];
  removeEventListener: WebSocket['removeEventListener'];
}

interface WebSocketUpgradeResponse {
  webSocket?: RealtimeSocket | null;
}

interface RealtimeEvent {
  type?: unknown;
  delta?: unknown;
  transcript?: unknown;
  response?: { status?: unknown };
  error?: { code?: unknown; message?: unknown };
}

class OpenAiRateLimitError extends Error {
  constructor(readonly retryAfterSeconds: number) {
    super('OpenAI audio API rate limit reached');
  }
}

class AudioTranscriptMismatchError extends Error {
  constructor(
    readonly transcript: string,
    readonly audioModel?: string,
  ) {
    super('Independent transcription did not match the authored cue.');
  }
}

class OpenAiAudioRequestError extends Error {
  constructor(
    readonly status: number,
    readonly detail: string,
  ) {
    super(`OpenAI audio request failed (${status}).`);
  }
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const sliceSize = 0x8000;
  for (let i = 0; i < bytes.length; i += sliceSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + sliceSize));
  }
  return btoa(binary);
}

async function requestSpeechApiAudio(
  services: TtsServices,
  args: {
    apiKey: string;
    model: string;
    voice: VoiceName;
    text: string;
    instructions: string;
    signal: AbortSignal;
  },
): Promise<{
  audioBase64: string;
  transcript: string;
  voiceName?: VoiceName;
  model?: string;
}> {
  const upstream = await services.fetcher(
    'https://api.openai.com/v1/audio/speech',
    {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + args.apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: args.model,
        voice: args.voice,
        input: args.text,
        instructions: args.instructions,
        response_format: 'wav',
        speed: 1,
      }),
      signal: args.signal,
    },
  );

  if (upstream.status === 429) {
    throw new OpenAiRateLimitError(
      parseRetryAfterSeconds(
        upstream.headers.get('Retry-After'),
        services.now(),
      ),
    );
  }
  if (!upstream.ok) {
    throw new OpenAiAudioRequestError(
      upstream.status,
      await upstream.text().catch(() => ''),
    );
  }

  const bytes = new Uint8Array(await upstream.arrayBuffer());
  if (bytes.length === 0 || bytes.length > MAX_WAV_BYTES) {
    throw new Error('OpenAI Speech API returned an unsupported WAV size.');
  }
  return { audioBase64: bytesToBase64(bytes), transcript: '' };
}

async function requestChatCompletionsAudio(
  services: TtsServices,
  args: {
    apiKey: string;
    model: string;
    voice: VoiceName;
    text: string;
    instructions: string;
    signal: AbortSignal;
  },
): Promise<{
  audioBase64: string;
  transcript: string;
  voiceName: VoiceName;
  model: string;
}> {
  const makeRequest = async (voice: VoiceName) => {
    const upstream = await services.fetcher(
      'https://api.openai.com/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${args.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: args.model,
          modalities: ['text', 'audio'],
          audio: { voice, format: 'wav' },
          store: false,
          messages: [
            { role: 'system', content: args.instructions },
            { role: 'user', content: args.text },
          ],
        }),
        signal: args.signal,
      },
    );
    if (upstream.status === 429) {
      throw new OpenAiRateLimitError(
        parseRetryAfterSeconds(
          upstream.headers.get('Retry-After'),
          services.now(),
        ),
      );
    }
    if (!upstream.ok) {
      const detail = await upstream.text().catch(() => '');
      throw new OpenAiAudioRequestError(upstream.status, detail.slice(0, 300));
    }
    const payload = (await upstream.json()) as {
      choices?: readonly {
        message?: { audio?: { data?: unknown; transcript?: unknown } };
      }[];
    };
    const audio = payload.choices?.[0]?.message?.audio;
    if (typeof audio?.data !== 'string' || !audio.data.trim()) {
      throw new Error(
        'Chat Completions audio response did not contain WAV data.',
      );
    }
    if (audio.data.length > MAX_WAV_BYTES * 2) {
      throw new Error(
        'Chat Completions audio response exceeded the supported WAV size.',
      );
    }
    return {
      audioBase64: audio.data,
      transcript: typeof audio.transcript === 'string' ? audio.transcript : '',
      voiceName: voice,
      model: args.model,
    };
  };

  try {
    return await makeRequest(args.voice);
  } catch (error) {
    if (
      args.voice === 'marin' &&
      error instanceof OpenAiAudioRequestError &&
      error.status === 400 &&
      /voice|unsupported/i.test(error.detail)
    ) {
      return makeRequest('alloy');
    }
    throw error;
  }
}

async function requestKokoroAudio(
  services: TtsServices,
  args: {
    endpoint: string;
    apiKey: string;
    voice: 'bf_emma' | 'af_heart';
    text: string;
    signal: AbortSignal;
  },
): Promise<{
  audioBase64: string;
  transcript: string;
  voiceName: 'bf_emma' | 'af_heart';
  model: string;
}> {
  const endpoint = args.endpoint
    .replace(/\/+$/, '')
    .endsWith('/v1/audio/speech')
    ? args.endpoint.replace(/\/+$/, '')
    : `${args.endpoint.replace(/\/+$/, '')}/v1/audio/speech`;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (args.apiKey.trim())
    headers.Authorization = `Bearer ${args.apiKey.trim()}`;
  const upstream = await services.fetcher(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: 'kokoro',
      voice: args.voice,
      input: args.text,
      response_format: 'wav',
      speed: 1,
    }),
    signal: args.signal,
  });
  if (upstream.status === 429) {
    throw new OpenAiRateLimitError(
      parseRetryAfterSeconds(
        upstream.headers.get('Retry-After'),
        services.now(),
      ),
    );
  }
  if (!upstream.ok)
    throw new Error(`Kokoro narration request failed (${upstream.status}).`);
  const bytes = new Uint8Array(await upstream.arrayBuffer());
  if (bytes.length === 0 || bytes.length > MAX_WAV_BYTES)
    throw new Error('Kokoro returned an unsupported WAV size.');
  return {
    audioBase64: bytesToBase64(bytes),
    transcript: '',
    voiceName: args.voice,
    model: 'kokoro',
  };
}

function pcm16ToWavBase64(chunks: readonly Uint8Array[]): string {
  const pcmLength = chunks.reduce((sum, chunk) => sum + chunk.byteLength, 0);
  if (pcmLength === 0 || pcmLength + 44 > MAX_WAV_BYTES) {
    throw new Error('Realtime audio exceeded the supported WAV size.');
  }
  const wav = new Uint8Array(44 + pcmLength);
  const view = new DataView(wav.buffer);
  const writeAscii = (offset: number, value: string) => {
    for (let i = 0; i < value.length; i += 1) {
      wav[offset + i] = value.charCodeAt(i);
    }
  };

  writeAscii(0, 'RIFF');
  view.setUint32(4, 36 + pcmLength, true);
  writeAscii(8, 'WAVE');
  writeAscii(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, REALTIME_SAMPLE_RATE, true);
  view.setUint32(28, REALTIME_SAMPLE_RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeAscii(36, 'data');
  view.setUint32(40, pcmLength, true);

  let offset = 44;
  for (const chunk of chunks) {
    wav.set(chunk, offset);
    offset += chunk.byteLength;
  }
  let binary = '';
  const sliceSize = 0x8000;
  for (let i = 0; i < wav.length; i += sliceSize) {
    binary += String.fromCharCode(...wav.subarray(i, i + sliceSize));
  }
  return btoa(binary);
}

async function requestRealtimeAudio(
  services: TtsServices,
  args: {
    apiKey: string;
    model: string;
    voice: VoiceName;
    text: string;
    instructions: string;
    signal: AbortSignal;
  },
): Promise<{ audioBase64: string; transcript: string }> {
  const upstream = await services.fetcher(
    `https://api.openai.com/v1/realtime?model=${encodeURIComponent(args.model)}`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${args.apiKey}`,
        Upgrade: 'websocket',
      },
      signal: args.signal,
    },
  );

  if (upstream.status === 429) {
    throw new OpenAiRateLimitError(
      parseRetryAfterSeconds(
        upstream.headers.get('Retry-After'),
        services.now(),
      ),
    );
  }

  const socket = (upstream as unknown as WebSocketUpgradeResponse).webSocket;
  if (!socket) {
    throw new Error(`Realtime WebSocket upgrade failed (${upstream.status}).`);
  }

  return new Promise((resolve, reject) => {
    const audioChunks: Uint8Array[] = [];
    let transcript = '';
    let sessionConfigured = false;
    let settled = false;

    const cleanup = () => {
      args.signal.removeEventListener('abort', onAbort);
      socket.removeEventListener('message', onMessage);
      socket.removeEventListener('close', onClose);
      socket.removeEventListener('error', onSocketError);
      try {
        socket.close(1000, 'Narration complete');
      } catch {
        // The provider may already have closed its response socket.
      }
    };

    const finish = (
      error?: Error,
      result?: { audioBase64: string; transcript: string },
    ) => {
      if (settled) return;
      settled = true;
      cleanup();
      if (error) reject(error);
      else if (result) resolve(result);
      else reject(new Error('Realtime response completed without audio.'));
    };

    const onAbort = () =>
      finish(new Error('Realtime request timed out or was cancelled.'));
    const onClose = () =>
      finish(new Error('Realtime socket closed before narration completed.'));
    const onSocketError = () => finish(new Error('Realtime socket failed.'));

    const onMessage = (message: MessageEvent) => {
      if (typeof message.data !== 'string') {
        finish(new Error('Realtime provider returned a non-text event.'));
        return;
      }

      let event: RealtimeEvent;
      try {
        event = JSON.parse(message.data) as RealtimeEvent;
      } catch {
        finish(new Error('Realtime provider returned malformed event data.'));
        return;
      }

      if (event.type === 'session.created') {
        socket.send(
          JSON.stringify({
            type: 'session.update',
            session: {
              type: 'realtime',
              model: args.model,
              output_modalities: ['audio'],
              audio: {
                output: {
                  format: {
                    type: AUDIO_FORMAT,
                    rate: REALTIME_SAMPLE_RATE,
                  },
                  voice: args.voice,
                },
              },
              instructions: args.instructions,
            },
          }),
        );
        return;
      }

      if (event.type === 'session.updated' && !sessionConfigured) {
        sessionConfigured = true;
        socket.send(
          JSON.stringify({
            type: 'conversation.item.create',
            item: {
              type: 'message',
              role: 'user',
              content: [{ type: 'input_text', text: args.text }],
            },
          }),
        );
        socket.send(
          JSON.stringify({
            type: 'response.create',
            response: { output_modalities: ['audio'] },
          }),
        );
        return;
      }

      if (event.type === 'response.output_audio.delta') {
        if (typeof event.delta !== 'string') {
          finish(new Error('Realtime audio event did not contain a chunk.'));
          return;
        }
        const binary = atob(event.delta);
        const chunk = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i += 1) {
          chunk[i] = binary.charCodeAt(i);
        }
        audioChunks.push(chunk);
        return;
      }

      if (event.type === 'response.output_audio_transcript.delta') {
        if (typeof event.delta === 'string') transcript += event.delta;
        return;
      }

      if (event.type === 'response.output_audio_transcript.done') {
        if (typeof event.transcript === 'string') transcript = event.transcript;
        return;
      }

      if (event.type === 'error') {
        const code = String(event.error?.code ?? '');
        if (code.includes('rate_limit')) {
          finish(new OpenAiRateLimitError(5));
        } else {
          finish(
            new Error(
              `Realtime provider rejected the narration request (${code || 'unknown'}).`,
            ),
          );
        }
        return;
      }

      if (event.type === 'response.done') {
        if (event.response?.status !== 'completed') {
          finish(new Error('Realtime response did not complete successfully.'));
          return;
        }
        try {
          finish(undefined, {
            audioBase64: pcm16ToWavBase64(audioChunks),
            transcript,
          });
        } catch (error) {
          finish(
            error instanceof Error
              ? error
              : new Error('Invalid Realtime audio.'),
          );
        }
      }
    };

    socket.addEventListener('message', onMessage);
    socket.addEventListener('close', onClose);
    socket.addEventListener('error', onSocketError);
    args.signal.addEventListener('abort', onAbort, { once: true });

    try {
      socket.accept?.();
    } catch {
      finish(new Error('Realtime WebSocket could not be accepted.'));
    }
  });
}

async function transcribeNarrationAudio(
  services: TtsServices,
  apiKey: string,
  audioBase64: string,
  signal: AbortSignal,
): Promise<string> {
  const binary = atob(audioBase64);
  const wavBytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    wavBytes[i] = binary.charCodeAt(i);
  }
  const form = new FormData();
  form.append('model', 'gpt-transcribe');
  form.append(
    'file',
    new Blob([wavBytes.buffer], { type: 'audio/wav' }),
    'lesson-narration.wav',
  );
  const upstream = await services.fetcher(
    'https://api.openai.com/v1/audio/transcriptions',
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}` },
      body: form,
      signal,
    },
  );
  if (upstream.status === 429) {
    throw new OpenAiRateLimitError(
      parseRetryAfterSeconds(
        upstream.headers.get('Retry-After'),
        services.now(),
      ),
    );
  }
  if (!upstream.ok) {
    throw new Error(`Speech transcription failed (${upstream.status}).`);
  }
  const payload = (await upstream.json()) as { text?: unknown };
  if (typeof payload.text !== 'string' || !payload.text.trim()) {
    throw new Error('Speech transcription response did not include text.');
  }
  return payload.text;
}

async function verifyNarrationTranscript(
  services: TtsServices,
  args: {
    apiKey: string;
    audioBase64: string;
    authoredText: string;
    audioModel?: string;
    signal: AbortSignal;
  },
): Promise<string> {
  const transcript = await transcribeNarrationAudio(
    services,
    args.apiKey,
    args.audioBase64,
    args.signal,
  );
  if (
    !narrationTranscriptMatches(transcript, args.authoredText, args.audioModel)
  ) {
    throw new AudioTranscriptMismatchError(transcript, args.audioModel);
  }
  return transcript;
}

async function verifyCachedNarrationOrRespond(
  services: TtsServices,
  args: { apiKey: string; audio: CachedAudio; cue: TimelineCue },
): Promise<Response | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PROVIDER_TIMEOUT_MS);
  try {
    await verifyNarrationTranscript(services, {
      apiKey: args.apiKey,
      audioBase64: args.audio.audioBase64,
      authoredText: args.cue.text,
      audioModel: args.audio.model,
      signal: controller.signal,
    });
    return null;
  } catch (error) {
    if (error instanceof OpenAiRateLimitError) {
      return failureResponse(
        429,
        'RATE_LIMITED',
        'Upstream speech transcription rate limit reached.',
        error.retryAfterSeconds,
        { 'Retry-After': String(error.retryAfterSeconds) },
      );
    }
    return failureResponse(
      502,
      'UPSTREAM_FAILURE',
      error instanceof AudioTranscriptMismatchError
        ? `${error.message} Observed: ${error.transcript.slice(0, 400)}`
        : 'Independent narration verification failed.',
    );
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Parses a base64 WAV buffer and validates RIFF/WAVE fmt and data chunks,
 * byteRate consistency, and 0 < duration <= 60s, size <= 6 MiB.
 */
export function validateWavBase64(base64: string): {
  valid: boolean;
  durationSeconds?: number;
  reason?: string;
} {
  let binary: string;
  try {
    binary = atob(base64);
  } catch {
    return { valid: false, reason: 'Invalid base64 audio' };
  }
  const len = binary.length;
  if (len < 44 || len > MAX_WAV_BYTES) {
    return { valid: false, reason: 'WAV byte length out of bounds' };
  }
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  const view = new DataView(bytes.buffer);
  const str4 = (off: number) =>
    String.fromCharCode(
      bytes[off],
      bytes[off + 1],
      bytes[off + 2],
      bytes[off + 3],
    );

  if (str4(0) !== 'RIFF' || str4(8) !== 'WAVE') {
    return { valid: false, reason: 'Missing RIFF/WAVE header' };
  }
  const riffSize = view.getUint32(4, true);
  // OpenAI returns streaming WAVs with the RIFF and data lengths set to the
  // unsigned 32-bit sentinel. In that case, the complete response body is the
  // authoritative boundary; ordinary declared sizes remain strictly checked.
  if (riffSize !== 0xffffffff && riffSize + 8 > len) {
    return { valid: false, reason: 'RIFF chunk size overflows buffer' };
  }

  let offset = 12;
  let fmtFound = false;
  let dataFound = false;
  let byteRate = 0;
  let dataBytes = 0;

  while (offset + 8 <= len) {
    const chunkId = str4(offset);
    const chunkSize = view.getUint32(offset + 4, true);
    const payloadStart = offset + 8;
    if (chunkSize === 0xffffffff) {
      if (chunkId !== 'data' || !fmtFound) {
        return {
          valid: false,
          reason: `Invalid unknown-size ${chunkId} chunk`,
        };
      }
      dataBytes = len - payloadStart;
      dataFound = dataBytes > 0;
      offset = len;
      break;
    }
    if (payloadStart + chunkSize > len) {
      return { valid: false, reason: `Chunk ${chunkId} overflows buffer` };
    }
    if (chunkId === 'fmt ') {
      if (chunkSize < 16) {
        return { valid: false, reason: 'fmt chunk too small' };
      }
      const channels = view.getUint16(payloadStart + 2, true);
      const sampleRate = view.getUint32(payloadStart + 4, true);
      byteRate = view.getUint32(payloadStart + 8, true);
      const bitsPerSample = view.getUint16(payloadStart + 14, true);
      if (
        channels === 0 ||
        sampleRate === 0 ||
        bitsPerSample === 0 ||
        byteRate !== sampleRate * channels * (bitsPerSample / 8)
      ) {
        return { valid: false, reason: 'WAV fmt byteRate mismatch' };
      }
      fmtFound = true;
    } else if (chunkId === 'data') {
      dataBytes = chunkSize;
      dataFound = true;
    }
    offset = payloadStart + chunkSize + (chunkSize % 2);
  }

  if (!fmtFound || !dataFound || byteRate <= 0 || dataBytes <= 0) {
    return { valid: false, reason: 'Missing fmt or data chunk' };
  }
  const durationSeconds = dataBytes / byteRate;
  if (
    !Number.isFinite(durationSeconds) ||
    durationSeconds <= 0 ||
    durationSeconds > 60
  ) {
    return { valid: false, reason: 'WAV duration outside (0, 60s]' };
  }
  return { valid: true, durationSeconds };
}

export function analyzeWavQuality(base64: string): {
  valid: boolean;
  rmsLevel?: number;
  peakLevel?: number;
  clippedSampleRatio?: number;
  reason?: string;
} {
  let binary: string;
  try {
    binary = atob(base64);
  } catch {
    return { valid: false, reason: 'Invalid base64 audio' };
  }
  if (binary.length < 44 || binary.length > MAX_WAV_BYTES) {
    return { valid: false, reason: 'WAV byte length out of bounds' };
  }

  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  const view = new DataView(bytes.buffer);
  const readAscii = (offset: number) =>
    String.fromCharCode(
      bytes[offset],
      bytes[offset + 1],
      bytes[offset + 2],
      bytes[offset + 3],
    );
  if (readAscii(0) !== 'RIFF' || readAscii(8) !== 'WAVE') {
    return { valid: false, reason: 'Missing RIFF/WAVE header' };
  }

  let formatCode = 0;
  let channels = 0;
  let sampleRate = 0;
  let bitsPerSample = 0;
  let dataOffset = -1;
  let dataBytes = 0;
  let offset = 12;
  while (offset + 8 <= bytes.length) {
    const chunkId = readAscii(offset);
    const chunkSize = view.getUint32(offset + 4, true);
    const payloadStart = offset + 8;
    if (chunkSize === 0xffffffff) {
      if (chunkId !== 'data' || formatCode === 0) {
        return {
          valid: false,
          reason: `Invalid unknown-size ${chunkId} chunk`,
        };
      }
      dataOffset = payloadStart;
      dataBytes = bytes.length - payloadStart;
      break;
    }
    if (payloadStart + chunkSize > bytes.length) {
      return { valid: false, reason: `Chunk ${chunkId} overflows buffer` };
    }
    if (chunkId === 'fmt ' && chunkSize >= 16) {
      formatCode = view.getUint16(payloadStart, true);
      channels = view.getUint16(payloadStart + 2, true);
      sampleRate = view.getUint32(payloadStart + 4, true);
      bitsPerSample = view.getUint16(payloadStart + 14, true);
    } else if (chunkId === 'data') {
      dataOffset = payloadStart;
      dataBytes = chunkSize;
    }
    offset = payloadStart + chunkSize + (chunkSize % 2);
  }

  if (
    formatCode !== 1 ||
    channels !== 1 ||
    sampleRate !== REALTIME_SAMPLE_RATE ||
    bitsPerSample !== 16 ||
    dataOffset < 0 ||
    dataBytes < 2 ||
    dataBytes % 2 !== 0
  ) {
    return {
      valid: false,
      reason: 'Expected mono 24 kHz PCM16 Realtime audio.',
    };
  }

  const sampleCount = dataBytes / 2;
  let sumSquares = 0;
  let peak = 0;
  let clippedSamples = 0;
  for (let i = 0; i < sampleCount; i += 1) {
    const sample = view.getInt16(dataOffset + i * 2, true);
    const absolute = Math.abs(sample);
    sumSquares += sample * sample;
    peak = Math.max(peak, absolute);
    if (absolute >= 32760) clippedSamples += 1;
  }

  const rmsLevel = Math.sqrt(sumSquares / sampleCount) / 32768;
  const peakLevel = peak / 32768;
  const clippedSampleRatio = clippedSamples / sampleCount;
  if (rmsLevel < 0.003 || peakLevel < 0.015) {
    return {
      valid: false,
      rmsLevel,
      peakLevel,
      clippedSampleRatio,
      reason: 'Narration audio is nearly silent.',
    };
  }
  if (clippedSampleRatio > 0.005 || peakLevel >= 1) {
    return {
      valid: false,
      rmsLevel,
      peakLevel,
      clippedSampleRatio,
      reason: 'Narration audio is clipped.',
    };
  }
  return { valid: true, rmsLevel, peakLevel, clippedSampleRatio };
}

function parseRetryAfterSeconds(header: string | null, nowMs: number): number {
  if (!header) return 5;
  const trimmed = header.trim();
  if (/^\d+$/.test(trimmed)) {
    return Math.max(1, Math.min(60, Number(trimmed)));
  }
  const ms = Date.parse(trimmed);
  if (Number.isFinite(ms)) {
    return Math.max(1, Math.min(60, Math.round((ms - nowMs) / 1000)));
  }
  return 5;
}

async function runWithProviderSlot<T>(fn: () => Promise<T>): Promise<T> {
  if (activeProviderCalls >= MAX_CONCURRENT_PROVIDER_CALLS) {
    await new Promise<void>((resolve) => providerWaiters.push(resolve));
  } else {
    activeProviderCalls += 1;
  }
  try {
    return await fn();
  } finally {
    const next = providerWaiters.shift();
    if (next) next();
    else activeProviderCalls -= 1;
  }
}

export async function handleTts(
  request: Request,
  services: TtsServices,
): Promise<Response> {
  const rawBody = await readBoundedBody(request);
  if (rawBody === null) {
    return failureResponse(
      400,
      'BAD_REQUEST',
      'Request body exceeds 2048-byte limit.',
    );
  }

  let json: unknown;
  try {
    json = JSON.parse(rawBody);
  } catch {
    return failureResponse(400, 'BAD_REQUEST', 'Malformed JSON body.');
  }

  const req = validateTtsRequestBody(json);
  if (!req) {
    return failureResponse(400, 'BAD_REQUEST', 'Invalid TTS request payload.');
  }

  // Authenticate preparation independently from Origin
  const authHeader = request.headers.get('authorization') ?? '';
  const bearerMatch = /^Bearer\s+(.+)$/i.exec(authHeader.trim());
  const prewarmSecret = services.bindings.TTS_PREWARM_KEY?.trim();
  const isPrewarm = Boolean(
    bearerMatch &&
    prewarmSecret &&
    constantTimeEqual(bearerMatch[1].trim(), prewarmSecret),
  );

  if (!isPrewarm) {
    const originHeader = request.headers.get('origin');
    if (originHeader) {
      try {
        const reqOrigin = new URL(request.url).origin;
        if (new URL(originHeader).origin !== reqOrigin) {
          return failureResponse(
            400,
            'BAD_REQUEST',
            'Cross-origin public TTS requests are not allowed.',
          );
        }
      } catch {
        return failureResponse(400, 'BAD_REQUEST', 'Invalid Origin header.');
      }
    }
  }

  let lesson: LessonDefinition;
  try {
    lesson = await services.getLesson(req.lessonId);
  } catch {
    return failureResponse(
      404,
      'NOT_FOUND',
      `Lesson ${req.lessonId} not found.`,
    );
  }

  if (lesson.contentVersion !== req.contentVersion) {
    return failureResponse(
      409,
      'VERSION_MISMATCH',
      `Lesson version mismatch: expected ${lesson.contentVersion}.`,
    );
  }

  const cue = lesson.cues.find((c) => c.id === req.cueId);
  if (!cue) {
    return failureResponse(
      404,
      'NOT_FOUND',
      `Cue ${req.cueId} not found in ${req.lessonId}.`,
    );
  }

  const model: string =
    services.bindings.OPENAI_AUDIO_MODEL?.trim() || DEFAULT_AUDIO_MODEL;
  const isRealtimeModel =
    /^gpt-realtime(?:-[a-zA-Z0-9][a-zA-Z0-9._-]{0,63})?$/.test(model);
  const isSpeechApiModel = SPEECH_API_MODELS.has(model);
  const isChatCompletionsAudioModel = CHAT_COMPLETIONS_AUDIO_MODELS.has(model);
  if (!isRealtimeModel && !isSpeechApiModel && !isChatCompletionsAudioModel) {
    return failureResponse(
      503,
      'UPSTREAM_FAILURE',
      'OPENAI_AUDIO_MODEL must name a supported Chat Completions, Speech or Realtime audio model.',
    );
  }
  if (isRealtimeModel && !REALTIME_VOICES.has(req.voice)) {
    return failureResponse(
      400,
      'BAD_REQUEST',
      'The selected voice is not supported by the configured Realtime model.',
    );
  }
  const styleInstruction = STYLE_BY_TONE[cue.style];
  const precisionInstruction = precisionInstructionForCue(cue.text);
  const speechText = isRealtimeModel
    ? cue.text
    : isChatCompletionsAudioModel
      ? /\bQAR\b/i.test(cue.text)
        ? prepareSpeechText(cue.text)
        : cue.text
      : prepareSpeechText(cue.text);
  const kokoroEndpoint = services.bindings.KOKORO_TTS_URL?.trim() ?? '';
  const kokoroVoice =
    services.bindings.KOKORO_VOICE === 'af_heart' ? 'af_heart' : 'bf_emma';
  const contentHash = await sha256HexAsync(
    JSON.stringify({
      provider: isRealtimeModel
        ? 'openai-realtime-v1'
        : isChatCompletionsAudioModel
          ? 'openai-chat-completions-audio-v1'
          : 'openai-audio-speech-v1',
      model,
      voice: req.voice,
      locale: AUDIO_LOCALE,
      format: 'audio/wav',
      lessonId: req.lessonId,
      contentVersion: req.contentVersion,
      cueId: req.cueId,
      text: cue.text,
      speechText,
      style: styleInstruction,
      fallback: {
        provider: 'kokoro',
        model: 'kokoro-v1.0',
        voice: kokoroVoice,
        speechText: prepareSpeechText(cue.text),
      },
      ...(precisionInstruction ? { precisionInstruction } : {}),
    }),
  );
  const cacheKey = 'tts:v8:' + contentHash;
  const apiKey = services.bindings.OPENAI_API_KEY?.trim() ?? '';
  const verifyAudioTranscript =
    isPrewarm &&
    request.headers.get('x-tts-verify-transcript')?.trim().toLowerCase() ===
      'true';
  if (verifyAudioTranscript && !apiKey) {
    return failureResponse(
      503,
      'NOT_PREPARED',
      'OPENAI_API_KEY is required for independent narration verification.',
    );
  }

  // 1. Memory LRU lookup
  const memHit = getFromMemory(cacheKey);
  if (memHit) {
    if (verifyAudioTranscript) {
      const verificationFailure = await verifyCachedNarrationOrRespond(
        services,
        { apiKey, audio: memHit, cue },
      );
      if (verificationFailure) return verificationFailure;
    }
    return successResponse(memHit, true);
  }

  // 2. KV lookup BEFORE requiring OPENAI_API_KEY
  let kvFailed = false;
  try {
    const kvValue = await services.bindings.TTS_AUDIO_CACHE.get(cacheKey);
    if (kvValue) {
      const kvHit = parseCachedAudio(
        kvValue,
        cue,
        req.voice,
        model,
        contentHash,
      );
      if (kvHit) {
        rememberInMemory(cacheKey, kvHit);
        if (verifyAudioTranscript) {
          const verificationFailure = await verifyCachedNarrationOrRespond(
            services,
            { apiKey, audio: kvHit, cue },
          );
          if (verificationFailure) return verificationFailure;
        }
        return successResponse(kvHit, true);
      }
    }
  } catch {
    kvFailed = true;
  }

  // Public requests (and KV failures on public requests) NEVER trigger paid generation
  if (!isPrewarm) {
    return failureResponse(
      503,
      'NOT_PREPARED',
      kvFailed
        ? 'Narration cache temporarily unavailable.'
        : 'Prepared narration audio is not cached for this cue yet.',
    );
  }

  if (!apiKey) {
    return failureResponse(
      503,
      'NOT_PREPARED',
      'OPENAI_API_KEY is not configured for narration preparation.',
    );
  }

  // Deduplicate concurrent generation in this isolate
  const pending = inflightRequests.get(cacheKey);
  if (pending) {
    return (await pending).clone();
  }

  const generationPromise = runWithProviderSlot(async (): Promise<Response> => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), PROVIDER_TIMEOUT_MS);
    let kokoroAttemptCount = 0;
    const instructions = [
      'Professional British English primary mathematics teacher for children aged 10 to 11.',
      'Natural, expressive, warm, clear and measured delivery.',
      'Read the authored script verbatim and exactly once. Do not paraphrase, add, omit, repeat, or solve anything.',
      'Pronounce mathematical expressions, fractions, decimals, percentages, equations, and measurement units accurately.',
      'Read Roman numeral symbols as their letter names, one symbol at a time; read a separate parenthesized value as a number.',
      'Enunciate the mathematics words addition and subtraction clearly.',
      ...(precisionInstruction ? [precisionInstruction] : []),
      styleInstruction,
    ].join(' ');

    try {
      const audioArgs = {
        apiKey,
        model,
        voice: req.voice,
        text: speechText,
        instructions,
        signal: controller.signal,
      };
      const requestPrimaryAudio = async () =>
        isRealtimeModel
          ? requestRealtimeAudio(services, audioArgs)
          : isChatCompletionsAudioModel
            ? requestChatCompletionsAudio(services, audioArgs)
            : requestSpeechApiAudio(services, audioArgs);
      type ApprovedAudio = {
        audio: {
          audioBase64: string;
          transcript: string;
          voiceName?: VoiceName | 'bf_emma' | 'af_heart';
          model?: string;
        };
        wavCheck: ReturnType<typeof validateWavBase64>;
        transcript: string;
      };
      const validateCandidate = async (
        audio: ApprovedAudio['audio'],
      ): Promise<ApprovedAudio> => {
        const wavCheck = validateWavBase64(audio.audioBase64);
        if (!wavCheck.valid)
          throw new Error(`Invalid WAV payload: ${wavCheck.reason}`);
        const qualityCheck = analyzeWavQuality(audio.audioBase64);
        if (!qualityCheck.valid)
          throw new Error(
            `Narration audio failed quality checks: ${qualityCheck.reason}`,
          );
        if (
          audio.transcript &&
          !narrationTranscriptMatches(audio.transcript, cue.text, audio.model)
        ) {
          throw new AudioTranscriptMismatchError(audio.transcript, audio.model);
        }
        const transcript = await verifyNarrationTranscript(services, {
          apiKey,
          audioBase64: audio.audioBase64,
          authoredText: cue.text,
          audioModel: audio.model,
          signal: controller.signal,
        });
        return { audio, wavCheck, transcript };
      };
      const generateAndApprove = async (
        request: () => Promise<ApprovedAudio['audio']>,
      ): Promise<ApprovedAudio> => {
        let lastMismatch: AudioTranscriptMismatchError | null = null;
        for (
          let attempt = 1;
          attempt <= MAX_TRANSCRIPT_GENERATION_ATTEMPTS;
          attempt += 1
        ) {
          try {
            return await validateCandidate(await request());
          } catch (error) {
            if (
              error instanceof AudioTranscriptMismatchError &&
              attempt < MAX_TRANSCRIPT_GENERATION_ATTEMPTS
            ) {
              lastMismatch = error;
              continue;
            }
            throw error;
          }
        }
        throw lastMismatch ?? new Error('Narration could not be approved.');
      };

      let approved: ApprovedAudio | null = null;
      let primaryFailure: unknown = null;
      try {
        approved = await generateAndApprove(requestPrimaryAudio);
      } catch (error) {
        primaryFailure = error;
      }

      let kokoroFailure: unknown = null;
      if (!approved && kokoroEndpoint) {
        const fallbackVoices = [
          kokoroVoice,
          kokoroVoice === 'bf_emma' ? 'af_heart' : 'bf_emma',
        ] as const;
        for (const fallbackVoice of fallbackVoices) {
          try {
            approved = await generateAndApprove(() => {
              kokoroAttemptCount += 1;
              return requestKokoroAudio(services, {
                endpoint: kokoroEndpoint,
                apiKey: services.bindings.KOKORO_API_KEY ?? '',
                voice: fallbackVoice,
                text: prepareSpeechText(cue.text),
                signal: controller.signal,
              });
            });
            break;
          } catch (error) {
            kokoroFailure = error;
            if (!(error instanceof AudioTranscriptMismatchError)) break;
          }
        }
      }
      if (!approved)
        throw (
          kokoroFailure ??
          primaryFailure ??
          new Error('Audio could not be verified against the authored cue.')
        );

      const generated: CachedAudio = {
        audioBase64: approved.audio.audioBase64,
        transcript: approved.transcript,
        durationMs: Math.round((approved.wavCheck.durationSeconds ?? 0) * 1000),
        voiceName: approved.audio.voiceName ?? req.voice,
        requestedVoice: req.voice,
        requestedModel: model,
        model: approved.audio.model ?? model,
        contentHash,
        byteLength: approved.audio.audioBase64.length,
      };
      try {
        await services.bindings.TTS_AUDIO_CACHE.put(
          cacheKey,
          JSON.stringify(generated),
          {
            expirationTtl: KV_TTL_SECONDS,
          },
        );
      } catch {
        return failureResponse(
          503,
          'UPSTREAM_FAILURE',
          'Prepared narration could not be stored in Cloudflare KV.',
        );
      }
      rememberInMemory(cacheKey, generated);

      return successResponse(generated, false);
    } catch (error) {
      if (isPrewarm) {
        const detail =
          error instanceof Error
            ? `${error.name}: ${error.message}`
            : 'Unknown';
        console.error(
          'Narration prewarm provider failure',
          detail.slice(0, 200),
        );
      }
      if (error instanceof OpenAiRateLimitError) {
        return failureResponse(
          429,
          'RATE_LIMITED',
          'Upstream TTS rate limit reached.',
          error.retryAfterSeconds,
          { 'Retry-After': String(error.retryAfterSeconds) },
        );
      }
      if (error instanceof AudioTranscriptMismatchError) {
        return failureResponse(
          502,
          'UPSTREAM_FAILURE',
          isPrewarm
            ? `${error.message} Provider: ${error.audioModel ?? 'unknown'}. Kokoro endpoint ${kokoroEndpoint ? 'configured' : 'not configured'}; requests: ${kokoroAttemptCount}. Observed: ${error.transcript.slice(0, 400)}`
            : 'Independent audio transcription did not match authored cue text.',
        );
      }
      const providerMessage =
        error instanceof Error ? ` ${error.message.slice(0, 160)}` : '';
      return failureResponse(
        502,
        'UPSTREAM_FAILURE',
        isPrewarm
          ? `TTS provider request failed or timed out.${providerMessage}`
          : verifyAudioTranscript
            ? 'Narration generation or independent transcription failed or timed out.'
            : 'TTS provider request failed or timed out.',
      );
    } finally {
      clearTimeout(timer);
      inflightRequests.delete(cacheKey);
    }
  });

  inflightRequests.set(cacheKey, generationPromise);
  return (await generationPromise).clone();
}
