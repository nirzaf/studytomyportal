#!/usr/bin/env node
/** Node 22+, no dependencies. Inspect source text without evaluating the target project. */

import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    help: { type: 'boolean', short: 'h' },
    json: { type: 'boolean' },
    strict: { type: 'boolean' },
    'quiet-warnings': { type: 'boolean' },
  },
});

if (values.help) {
  console.log(`Usage: node check_webgpu.mjs [paths...] [--json] [--strict] [--quiet-warnings]

Scan JS/TS and WGSL sources (default ./src). Detect equal literal smoothstep edges
and zero exponential audio targets. Review warnings for TSL portability, shadow
costs and Three.js r187 migration. This lexical check cannot resolve dynamic
expressions, re-exports, local shadowing or runtime types.

  --json            Emit a machine-readable report
  --strict          Fail on warnings too (opt in to the advisory profile)
  --quiet-warnings  Hide warning details in text mode
  --help            Show this help`);
  process.exit(0);
}

const SOURCE_EXTS = new Set([
  '.ts',
  '.tsx',
  '.js',
  '.jsx',
  '.mjs',
  '.mts',
  '.cts',
  '.cjs',
  '.wgsl',
]);
const IGNORE_DIRS = new Set(['node_modules', 'dist', '.git', '.wrangler', '.agents']);
const files = new Set();
const allFindings = [];

function walk(file) {
  const stat = fs.statSync(file);
  if (stat.isDirectory()) {
    for (const entry of fs.readdirSync(file, { withFileTypes: true })) {
      if (entry.isSymbolicLink() || IGNORE_DIRS.has(entry.name)) continue;
      walk(path.join(file, entry.name));
    }
  } else if (stat.isFile() && SOURCE_EXTS.has(path.extname(file))) {
    files.add(file);
  }
}

// Keep offsets for diagnostics. Quoted text is opaque until identified as shader source.
function tokens(source, wgsl = false) {
  const parts = [];
  const token =
    /\s+|\/\/[^\n\r]*|\/\*|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|`(?:\\[\s\S]|[^`\\])*`|[a-zA-Z_$][\w$]*|(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?[fh]?|[^\s]/gy;
  for (let match; (match = token.exec(source));) {
    const text = match[0];
    if (text.startsWith('//') || /^\s/.test(text)) continue;
    if (text === '/*') {
      const delimiters = /\/\*|\*\//g;
      delimiters.lastIndex = token.lastIndex;
      let depth = 1;
      while (depth > 0) {
        const boundary = delimiters.exec(source);
        if (!boundary) return parts;
        if (boundary[0] === '*/') depth--;
        else if (wgsl) depth++;
      }
      token.lastIndex = delimiters.lastIndex;
      continue;
    }
    if (!wgsl && text === '/' && /^(?:=|\(|,|:|return|!|\[)$/.test(parts.at(-1)?.text)) {
      const regex = /(?:\\.|[^/\\\n\r[]|\[(?:\\.|[^\]\\\n\r])*\])+\/[a-z]*/y;
      regex.lastIndex = token.lastIndex;
      if (regex.test(source)) {
        token.lastIndex = regex.lastIndex;
        continue;
      }
    }
    parts.push({ text, index: match.index });
  }
  return parts;
}

function imports(words) {
  const bindings = new Map();
  for (let i = 0; i < words.length; i++) {
    if (words[i] !== 'from' || !/^['"]three(?:\/(?:webgpu|tsl))?['"]$/.test(words[i + 1])) continue;
    const scope = words[i + 1].slice(1, -1) === 'three/tsl' ? 'TSL' : 'THREE';
    if (words[i - 3] === '*' && words[i - 2] === 'as' && words[i - 4] === 'import') {
      bindings.set(words[i - 1], scope);
    } else if (words[i - 1] === '}') {
      const start = words.lastIndexOf('{', i - 1);
      if (words[start - 1] !== 'import') continue;
      for (let j = start + 1; j < i - 1; j++) {
        if (words[j] === ',') continue;
        if (words[j] === 'type') {
          while (j < i - 1 && words[j] !== ',') j++;
          continue;
        }
        const name = words[j];
        if (words[j + 1] === 'as') j += 2;
        const alias = words[j];
        bindings.set(alias, scope === 'THREE' && name === 'TSL' ? 'TSL' : scope + '.' + name);
      }
    }
  }
  return bindings;
}

function references(words) {
  const bindings = imports(words);
  return words.map((word, i) => {
    if (words[i - 1] !== '.') return bindings.get(word);
    if (words[i - 3] === '.') {
      if (words[i - 2] === 'TSL' && bindings.get(words[i - 4]) === 'THREE') return 'TSL.' + word;
      return;
    }
    const scope = bindings.get(words[i - 2]);
    if (scope === 'TSL' || scope === 'THREE') return scope + '.' + word;
  });
}

// Follow calls and swizzles rooted in an imported TSL expression. Arbitrary objects
// can have a .smoothstep method with a different signature.
function tslExpressions(words, names) {
  const nodes = names.map((name) => name?.startsWith('TSL.'));
  const calls = [];
  for (let i = 0; i < words.length; i++) {
    if (words[i] === '(') calls.push(nodes[i - 1]);
    if (words[i] === ')') nodes[i] = calls.pop();
    if (words[i - 1] === '.' && nodes[i - 2]) nodes[i] = true;
  }
  return nodes;
}

// Read one literal argument only. A partial match in e.g. "1 - width" is inconclusive.
function literal(words, names, i, wgsl, end = ',') {
  if (!wgsl) {
    if (words[i + 1] === '.' && words[i + 3] === '.' && names[i + 4] === 'TSL.float') i += 4;
    else if (words[i + 1] === '.' && names[i + 2] === 'TSL.float') i += 2;
  }
  const wrap = wgsl ? words[i] === 'f32' : names[i] === 'TSL.float';
  if (wrap) {
    if (words[++i] !== '(') return;
    i++;
  }
  const sign = words[i] === '-' ? -1 : 1;
  if (words[i] === '-' || words[i] === '+') i++;
  const raw = words[i++];
  if (!raw || !/^[\d.]/.test(raw)) return;
  const value = sign * Number(wgsl ? raw.replace(/[fh]$/, '') : raw);
  if (!Number.isFinite(value) || (wrap && words[i++] !== ')')) return;
  if (end === ')' && words[i] === ',' && words[i + 1] === ')') i++;
  if (words[i] !== end) return;
  return { value, next: i + 1 };
}

const PROFILE = {
  'THREE.PostProcessing': [
    'three-post-processing-class',
    'Use RenderPipeline in place of PostProcessing.',
  ],
  'THREE.PCFSoftShadowMap': ['three-pcf-soft-shadow', 'Check PCFShadowMap and shadow.radius.'],
  'TSL.timerLocal': ['tsl-timer-legacy', 'Check time or a shared simulation uniform.'],
  'TSL.timerGlobal': ['tsl-timer-legacy', 'Check time or a shared simulation uniform.'],
  'TSL.storageObject': ['tsl-storage-object', 'Check instancedArray and storage layout.'],
  'TSL.directionToFaceDirection': ['tsl-direction-legacy', 'Check negateOnBackSide.'],
  'TSL.directionToColor': ['tsl-direction-legacy', 'Check packNormalToRGB.'],
  'TSL.colorToDirection': ['tsl-direction-legacy', 'Check unpackRGBToNormal.'],
};

function checkFile(file) {
  const source = fs.readFileSync(file, 'utf8');
  const rel = path.relative(process.cwd(), file);

  function report(index, severity, rule, message) {
    const line = source.slice(0, index).split('\n').length;
    allFindings.push({ file: rel, line, severity, rule, message });
  }

  function inspect(text, offset, wgsl) {
    const parts = tokens(text, wgsl);
    const words = parts.map((p) => p.text);
    const names = wgsl ? [] : references(words);
    const usesThree = names.some(Boolean);
    const nodes = usesThree ? tslExpressions(words, names) : [];
    const points = new Set();
    const cached = new Set();

    for (let i = 0; i < words.length; i++) {
      if (names[i] === 'THREE.PointLight') {
        const start = words[i - 1] === '.' ? i - 2 : i;
        if (words[start - 1] === 'new' && words[start - 2] === '=') points.add(words[start - 3]);
      }
      if (
        words[i] === 'autoUpdate' &&
        words[i - 2] === 'shadow' &&
        words[i + 1] === '=' &&
        words[i + 2] === 'false'
      )
        cached.add(words[i - 4]);
    }

    for (let i = 0; i < parts.length; i++) {
      const { text: word, index } = parts[i];
      const at = offset + index;
      const call = words[i + 1] === '(';
      const chained = word === 'smoothstep' && words[i - 1] === '.' && nodes[i - 2];
      if (call && (wgsl ? word === 'smoothstep' : chained || names[i] === 'TSL.smoothstep')) {
        const a = literal(words, names, i + 2, wgsl);
        const b = a && literal(words, names, a.next, wgsl, chained ? ')' : ',');
        if (b && a.value === b.value) {
          report(
            at,
            'error',
            'wgsl-smoothstep-order',
            'Equal constant smoothstep edges. Separate the edges or use step for a hard transition.',
          );
        } else if (b && a.value > b.value && !wgsl) {
          report(
            at,
            'warn',
            'tsl-smoothstep-portability',
            'Descending edges are valid in WGSL. For a GLSL fallback use increasing edges and invert the result.',
          );
        }
      }
      if (wgsl) continue;

      if (/^['"`]/.test(word)) {
        const body = word.slice(1, -1);
        const embedded = names[i - 2] === 'TSL.wgslFn' && words[i - 1] === '(';
        if (embedded || (word.startsWith('`') && /\bfn\s+\w+\s*\([^)]*\)\s*(?:->|\{)/.test(body))) {
          inspect(body, at + 1, true);
        }
      }

      if (
        word === 'exponentialRampToValueAtTime' &&
        words[i - 1] === '.' &&
        call &&
        literal(words, [], i + 2, false)?.value === 0
      ) {
        report(
          at,
          'error',
          'webaudio-exp-ramp-zero',
          'AudioParam exponential ramps reject zero targets. Fade to a positive floor and mute separately.',
        );
      }
      if (!usesThree) continue;

      const legacy = PROFILE[names[i]];
      if (legacy && (call || word === 'PCFSoftShadowMap')) {
        report(at, 'warn', legacy[0], 'Three.js r187: ' + legacy[1]);
      }
      if (words[i - 1] === '.' && call && /^(render|hasFeature|initTexture)Async$/.test(word)) {
        const id = word.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
        report(
          at,
          'warn',
          'three-' + id,
          'For a Three.js r187 renderer, await init() once and use ' + word.slice(0, -5) + '().',
        );
      }
      const light = words[i - 2];
      if (
        word === 'castShadow' &&
        words[i - 1] === '.' &&
        words[i + 1] === '=' &&
        words[i + 2] === 'true' &&
        points.has(light) &&
        !cached.has(light)
      ) {
        report(
          at,
          'warn',
          'webgpu-pointlight-shadow',
          'A point shadow can render six faces per refresh. Measure refresh frequency and GPU cost on the target.',
        );
      }
      if (names[i] === 'TSL.bumpMap' && call) {
        let depth = 0;
        let position = false;
        let uvDependent = false;
        for (let j = i + 2; j < words.length; j++) {
          if (!depth && [',', ')'].includes(words[j])) break;
          if (words[j] === '(') depth++;
          if (words[j] === ')') depth--;
          if (names[j]?.startsWith('TSL.position')) position = true;
          if (/^TSL\.(texture|uv)/.test(names[j])) uvDependent = true;
        }
        if (position && !uvDependent) {
          report(
            at,
            'warn',
            'tsl-procedural-bumpmap',
            'Three.js r187 bumpMap offsets UVs. Check whether the height varies under that offset.',
          );
        }
      }
    }
  }
  inspect(source, 0, path.extname(file) === '.wgsl');
}

for (const target of positionals.length ? positionals : ['src']) {
  try {
    walk(path.resolve(target));
  } catch (error) {
    allFindings.push({
      file: target,
      line: 1,
      severity: 'error',
      rule: 'unreadable-path',
      message: error.message,
    });
  }
}
for (const file of Array.from(files).toSorted()) {
  try {
    checkFile(file);
  } catch (error) {
    if (!error.code) throw error;
    allFindings.push({
      file,
      line: 1,
      severity: 'error',
      rule: 'unreadable-path',
      message: error.message,
    });
  }
}
if (!files.size && !allFindings.length) {
  allFindings.push({
    file: positionals.join(', ') || 'src',
    line: 1,
    severity: 'error',
    rule: 'no-sources',
    message: 'No JS, TS or WGSL sources found.',
  });
}

const errors = allFindings.filter((f) => f.severity === 'error');
const warnings = allFindings.filter((f) => f.severity === 'warn');
const failed = errors.length > 0 || (values.strict === true && warnings.length > 0);

if (values.json) {
  console.log(
    JSON.stringify(
      {
        checkedFiles: files.size,
        errors: errors.length,
        warnings: warnings.length,
        passed: !failed,
        findings: allFindings,
      },
      null,
      2,
    ),
  );
} else {
  for (const f of allFindings) {
    if (values['quiet-warnings'] && f.severity === 'warn') continue;
    const tag = f.severity === 'error' ? 'ERROR' : 'WARN ';
    console.log(`[${tag}] ${f.file}:${f.line} (${f.rule}) — ${f.message}`);
  }
  console.log(
    `[check_webgpu] Scanned ${files.size} files: ${errors.length} error(s), ${warnings.length} warning(s).`,
  );
}

process.exitCode = failed ? 1 : 0;
