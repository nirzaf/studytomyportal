#!/usr/bin/env node
/**
 * Zero-dependency Node 22+ Chrome CDP capture & health audit CLI for real-time 3D scenes.
 *
 * Captures deterministic lossless screenshots via window.__STAGE__ (or a canvas fallback),
 * collects console / pageerror / WebGPU errors, optionally measures frame-time & WebGPU
 * GPU render-pass p95, and optionally runs a 3x in-SPA mount/unmount memory leak probe.
 *
 * Exit codes: 0 = pass, 1 = runtime/GPU/WebGPU/leak failure, 2 = usage error.
 */

import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { connectCdp } from './cdp.mjs';
import { captureComparison, comparisonPlan, rendererWebGPU, stageSurface } from './comparison.mjs';

const HELP = `Usage: node skills/vitrine-visual-qa/scripts/capture_stage.mjs --url <scene-url> [options]

Capture targeted screenshots and run live technical backstops against a 3D scene
using Chrome CDP (zero npm dependencies, Node 22+).

Options:
  --url <url>             Target scene URL (required)
  --out <dir>             Output directory (default: ./qa-capture)
  --shots <list>          Comma-separated shots to capture (default: hud,wide-hud,1,2,3)
                            hud       = default Shot 1 with HUD at --viewport
                            wide-hud  = default Shot 1 with HUD at --wide-viewport
                            <N>       = clean Shot N via stage.call('setShot', N)
                            <name>    = clean action via stage.call('<name>')
  --viewport <WxH>        Primary viewport size (default: 1920x1080)
  --wide-viewport <WxH>   Wide/short HUD check viewport (default: 1440x700)
  --stage-global <key>    Window key for Stage Protocol (default: __STAGE__)
  --stage-timeout <ms>    Grace wait for Stage Protocol after <canvas> appears (default: 8000)
  --clean-query <query>   Query string for HUD-free mode (default: ?clean=1)
  --format <fmt>          Screenshot format: png | webp | jpeg (default: png)
  --settle-ms <ms>        Real-time settle wait after mount (default: 1400)
  --warmup <n>            Deterministic warm-up stepFrame() calls (default: 6)
  --compare <plan.json>   Capture A, B and a repeat of A into <out>/comparison/ (always PNG)
                          Optional events apply stage actions before numbered steps
                          Skips standard shots unless --shots is also supplied
  --temporal <n>          Also capture <n> consecutive stepped frames into <out>/temporal/
  --hide-particles        Hide particles during --temporal when supported
  --perf                  Measure 120-frame CPU/rAF + WebGPU GPU timestamp p95 & draw stats
  --perf-frames <n>       Frame count for --perf sampling (default: 120)
  --allow-webgl           Collect --perf timings without requiring verified WebGPU
  --remount               Run a 3x in-SPA route mount/unmount memory disposal probe
  --remount-cycles <n>    Cycles for --remount probe (default: 3)
  --remount-route <path>  In-SPA path to navigate away to during --remount (default: /)
  --chrome <path>         Path to Chrome/Chromium binary (or CHROME_BIN env)
  --port <num>            Use WebSocket via this port or CDP_PORT (default: local CDP pipe)
  --headed                Launch visible Chrome instead of --headless=new
  --json                  Print full JSON report to stdout
  -h, --help              Show this help and exit

Examples:
  node skills/vitrine-visual-qa/scripts/capture_stage.mjs --url http://localhost:5173/scenes/my-scene --out /tmp/qa --perf
  node skills/vitrine-visual-qa/scripts/capture_stage.mjs --url http://localhost:5173/scenes/my-scene --shots hud,wide-hud,1,2 --perf --remount
  node skills/vitrine-visual-qa/scripts/capture_stage.mjs --url http://localhost:5173/scenes/my-scene --shots 1 --temporal 60 --hide-particles

Exit codes: 0 pass, 1 console/GPU/WebGPU/leak failure, 2 usage error.
`;

function parseViewport(raw, label) {
  const match = /^(\d+)x(\d+)$/i.exec(String(raw ?? '').trim());
  if (!match) throw new Error(`Invalid ${label} "${raw}"; expected WxH (e.g. 1920x1080).`);
  const width = Number(match[1]);
  const height = Number(match[2]);
  if (width < 320 || height < 240) throw new Error(`${label} must be at least 320x240.`);
  return { width, height };
}

function parseIntFlag(raw, label, { min = 0, max = Number.MAX_SAFE_INTEGER } = {}) {
  const str = String(raw ?? '').trim();
  if (!/^-?\d+$/.test(str)) {
    throw new Error(`Invalid ${label} "${raw}"; expected an integer.`);
  }
  const value = Number(str);
  if (!Number.isSafeInteger(value) || value < min || value > max) {
    const range = max < Number.MAX_SAFE_INTEGER ? `[${min}, ${max}]` : `>= ${min}`;
    throw new Error(`Invalid ${label} "${raw}"; expected an integer ${range}.`);
  }
  return value;
}

function detectChrome(explicit) {
  const candidates = [
    explicit,
    process.env.CHROME_BIN,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);
  for (const bin of candidates) {
    if (existsSync(bin)) return bin;
  }
  return candidates[0] ?? 'google-chrome';
}

function withQuery(baseUrl, queryStr) {
  if (!queryStr) return baseUrl;
  const u = new URL(baseUrl);
  const cleaned = queryStr.startsWith('?') ? queryStr.slice(1) : queryStr;
  for (const [k, v] of new URLSearchParams(cleaned)) {
    u.searchParams.set(k, v);
  }
  return u.toString();
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function percentile(values, p) {
  if (!values.length) return null;
  const sorted = values.toSorted((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.floor(sorted.length * p));
  return Number(sorted[idx].toFixed(3));
}

const readSurface = (cdp, stageKey, minWidth = 0) =>
  cdp.evalJs(
    `(${stageSurface})(window[${JSON.stringify(stageKey)}], ${minWidth}, document.querySelector('canvas'))`,
  );

async function waitForSceneReady(cdp, stageKey, minWidth, timeoutMs = 25000, stageGraceMs = 8000) {
  const deadline = Date.now() + Math.max(timeoutMs, stageGraceMs);
  const minW = Math.floor(minWidth * 0.9);
  let canvasFirstSeenAt = null;

  while (Date.now() < deadline) {
    let state = null;
    try {
      state = await readSurface(cdp, stageKey, minW);
    } catch {
      // Transient execution context tear-down during navigation; retry until deadline.
      await sleep(200);
      continue;
    }

    if (state?.canvasReady && state.hasStage) return state;

    if (state?.canvasReady && !state.hasStage) {
      if (canvasFirstSeenAt === null) canvasFirstSeenAt = Date.now();
      if (Date.now() - canvasFirstSeenAt >= stageGraceMs) {
        return state;
      }
    } else canvasFirstSeenAt = null;
    await sleep(200);
  }
  throw new Error(
    `Timed out waiting for a visible canvas (display width >= ${minW}) on stage "${stageKey}"`,
  );
}

async function setViewport(cdp, { width, height }) {
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: false,
  });
}

async function captureToFile(cdp, filePath, format) {
  const params =
    format === 'png'
      ? { format: 'png', fromSurface: true }
      : { format, quality: 98, fromSurface: true };
  const { data } = await cdp.send('Page.captureScreenshot', params);
  writeFileSync(filePath, Buffer.from(data, 'base64'));
}

async function readHeapMB(cdp) {
  try {
    const { usedSize } = await cdp.send('Runtime.getHeapUsage');
    if (Number.isFinite(usedSize)) {
      return Number((usedSize / (1024 * 1024)).toFixed(2));
    }
  } catch {
    // Fallback to performance.memory if Runtime.getHeapUsage is unavailable
  }
  return cdp.evalJs(`(() => (
    performance.memory
      ? Number((performance.memory.usedJSHeapSize / (1024 * 1024)).toFixed(2))
      : null
  ))()`);
}

async function measurePerf(cdp, stageKey, frames) {
  const gpuSampleFrames = Math.min(frames, 30);
  return cdp.evalJs(`(async () => {
    const stage = window[${JSON.stringify(stageKey)}];
    const r = stage?.getRenderer?.();
    const hasGpu = Boolean(navigator.gpu);
    const isWebGPU = (${rendererWebGPU})(r);
    const trackTimestamp = Boolean(r?.backend?.trackTimestamp);
    const frameTimes = [];
    const animationIntervals = [];
    const gpuTimes = [];

    // Pure rAF frame-time sampling (no GPU timestamp await inside the timing loop)
    let prev = 0, lastTimestamp = 0;
    for (let i = 0; i < ${frames}; i++) {
      const timestamp = await new Promise((res) => requestAnimationFrame(res));
      const now = performance.now();
      // rAF timestamps share the animation timeline. Callback arrivals include JS scheduling.
      if (i > 0) {
        frameTimes.push(now - prev);
        animationIntervals.push(timestamp - lastTimestamp);
      }
      lastTimestamp = timestamp;
      prev = now;
    }

    // Only resolve WebGPU timestamps when the renderer actually enabled trackTimestamp
    if (trackTimestamp && typeof r?.resolveTimestampsAsync === 'function') {
      for (let i = 0; i < ${gpuSampleFrames}; i++) {
        await new Promise((res) => requestAnimationFrame(res));
        try {
          const ms = await r.resolveTimestampsAsync('render');
          if (Number.isFinite(ms) && ms > 0) gpuTimes.push(ms);
        } catch {}
      }
    }

    return {
      navigatorGpu: hasGpu,
      isWebGPU,
      trackTimestamp,
      rendererDetected: Boolean(r),
      frameTimes,
      animationIntervals,
      gpuTimes,
      drawCalls: r?.info?.render?.drawCalls ?? r?.info?.render?.calls ?? null,
      triangles: r?.info?.render?.triangles ?? null,
      memory: r?.info?.memory
        ? {
            geometries: r.info.memory.geometries ?? null,
            textures: r.info.memory.textures ?? null,
          }
        : null,
      jsHeapMB: performance.memory
        ? Number((performance.memory.usedJSHeapSize / (1024 * 1024)).toFixed(2))
        : null,
    };
  })()`);
}

async function main() {
  let args;
  try {
    ({ values: args } = parseArgs({
      options: {
        url: { type: 'string' },
        out: { type: 'string', default: './qa-capture' },
        shots: { type: 'string' },
        compare: { type: 'string' },
        viewport: { type: 'string', default: '1920x1080' },
        'wide-viewport': { type: 'string', default: '1440x700' },
        'stage-global': { type: 'string', default: '__STAGE__' },
        'stage-timeout': { type: 'string', default: '8000' },
        'clean-query': { type: 'string', default: '?clean=1' },
        format: { type: 'string', default: 'png' },
        'settle-ms': { type: 'string', default: '1400' },
        warmup: { type: 'string', default: '6' },
        temporal: { type: 'string' },
        'hide-particles': { type: 'boolean', default: false },
        perf: { type: 'boolean', default: false },
        'perf-frames': { type: 'string', default: '120' },
        'allow-webgl': { type: 'boolean', default: false },
        remount: { type: 'boolean', default: false },
        'remount-cycles': { type: 'string', default: '3' },
        'remount-route': { type: 'string', default: '/' },
        chrome: { type: 'string' },
        port: { type: 'string', default: process.env.CDP_PORT },
        headed: { type: 'boolean', default: false },
        json: { type: 'boolean', default: false },
        help: { type: 'boolean', short: 'h', default: false },
      },
      strict: true,
    }));
  } catch (err) {
    console.error(`Error: ${err.message}\n`);
    console.error(HELP);
    process.exit(2);
  }

  if (args.help) {
    process.stdout.write(HELP);
    process.exit(0);
  }

  if (!args.url) {
    console.error('Error: --url is required.\n');
    console.error(HELP);
    process.exit(2);
  }

  if (!URL.canParse(args.url)) {
    console.error(`Error: invalid --url "${args.url}".`);
    process.exit(2);
  }

  const format = args.format.toLowerCase();
  if (!['webp', 'png', 'jpeg'].includes(format)) {
    console.error(`Error: --format must be png, webp, or jpeg (got "${args.format}").`);
    process.exit(2);
  }

  let viewport;
  let wideViewport;
  let settleMs;
  let warmup;
  let stageTimeoutMs;
  let comparison;
  let temporalFrames;
  let perfFrames;
  let remountCycles;
  let port;
  try {
    if (args.compare !== undefined)
      comparison = comparisonPlan(JSON.parse(readFileSync(args.compare, 'utf8')));
    viewport = parseViewport(args.viewport, '--viewport');
    wideViewport = parseViewport(args['wide-viewport'], '--wide-viewport');
    settleMs = parseIntFlag(args['settle-ms'], '--settle-ms', { min: 0 });
    warmup = parseIntFlag(args.warmup, '--warmup', { min: 0 });
    stageTimeoutMs = parseIntFlag(args['stage-timeout'], '--stage-timeout', { min: 0 });
    temporalFrames =
      args.temporal !== undefined ? parseIntFlag(args.temporal, '--temporal', { min: 1 }) : 0;
    perfFrames = parseIntFlag(args['perf-frames'], '--perf-frames', { min: 10 });
    remountCycles = parseIntFlag(args['remount-cycles'], '--remount-cycles', { min: 2 });
    if (args.port !== undefined) port = parseIntFlag(args.port, '--port', { min: 1, max: 65535 });
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(2);
  }

  const stageKey = args['stage-global'];
  const outDir = resolve(args.out);
  const shots = (args.shots ?? (comparison ? '' : 'hud,wide-hud,1,2,3'))
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  mkdirSync(outDir, { recursive: true });
  const chromeBin = detectChrome(args.chrome);
  const userDataDir = mkdtempSync(join(tmpdir(), 'vitrine-cdp-'));

  const chromeArgs = [
    ...(args.headed ? [] : ['--headless=new']),
    port ? `--remote-debugging-port=${port}` : '--remote-debugging-pipe',
    `--user-data-dir=${userDataDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--enable-unsafe-webgpu',
    '--ignore-gpu-blocklist',
    '--force-device-scale-factor=1',
    '--hide-scrollbars',
    '--mute-audio',
    `--window-size=${viewport.width},${viewport.height}`,
    'about:blank',
  ];

  const chrome = spawn(chromeBin, chromeArgs, {
    stdio: port ? 'ignore' : ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'],
  });
  const consoleErrors = [];
  const consoleWarnings = [];
  const pageErrors = [];
  const gpuErrors = [];
  const captured = [];
  const loadWaiters = [];

  const waitForNextLoad = (timeoutMs = 15000) =>
    new Promise((resolveLoad) => {
      const timer = setTimeout(() => {
        const idx = loadWaiters.indexOf(onLoad);
        if (idx !== -1) loadWaiters.splice(idx, 1);
        resolveLoad();
      }, timeoutMs);
      const onLoad = () => {
        clearTimeout(timer);
        resolveLoad();
      };
      loadWaiters.push(onLoad);
    });

  try {
    const cdp = await connectCdp(chrome, port, (method, params) => {
      if (method === 'Page.loadEventFired') {
        while (loadWaiters.length) {
          const fn = loadWaiters.shift();
          fn?.();
        }
      } else if (method === 'Runtime.consoleAPICalled') {
        const text = (params.args ?? [])
          .map((a) => a.value ?? a.description ?? a.type)
          .join(' ')
          .trim();
        if (params.type === 'error') {
          consoleErrors.push(text);
          if (/webgpu|gpuvalidation|wgsl|device.*lost/i.test(text)) gpuErrors.push(text);
        } else if (params.type === 'warning') {
          consoleWarnings.push(text);
        }
      } else if (method === 'Runtime.exceptionThrown') {
        const d = params.exceptionDetails;
        pageErrors.push(d?.exception?.description ?? d?.text ?? 'Uncaught exception');
      } else if (method === 'Log.entryAdded' && params.entry?.level === 'error') {
        const text = `${params.entry.source ?? 'log'}: ${params.entry.text ?? ''}`.trim();
        consoleErrors.push(text);
        if (/webgpu|gpuvalidation|wgsl|device.*lost/i.test(text)) gpuErrors.push(text);
      }
    });

    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Log.enable');

    let currentUrl = null;

    const navigateAndWait = async (url, vp) => {
      await setViewport(cdp, vp);
      if (currentUrl === url) {
        // Same URL (e.g. hud -> wide-hud): avoid navigation race; let ResizeObserver commit.
        await cdp.evalJs(
          'new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r))))',
        );
        const ready = await waitForSceneReady(cdp, stageKey, vp.width, 25000, stageTimeoutMs);
        await sleep(Math.min(settleMs, 350));
        return ready;
      }

      const loadDone = waitForNextLoad(15000);
      await cdp.send('Page.navigate', { url });
      await loadDone;
      currentUrl = url;

      let ready = await waitForSceneReady(cdp, stageKey, vp.width, 25000, stageTimeoutMs);
      await sleep(settleMs);
      if (!ready.hasStage) {
        if (await cdp.evalJs(`!!window[${JSON.stringify(stageKey)}]`))
          ready = await waitForSceneReady(cdp, stageKey, vp.width, 25000, stageTimeoutMs);
      }
      return ready;
    };

    const particles = (visible) =>
      cdp.evalJs(`(async () => {
      const s = window[${JSON.stringify(stageKey)}];
      if (s.actions?.().includes('setParticlesVisible')) await s.call('setParticlesVisible', ${visible});
      else await s.setParticlesVisible?.(${visible});
    })()`);
    const stepWarmup = async (hasStage) => {
      if (!hasStage) {
        await sleep(300);
        return;
      }
      await cdp.evalJs(`(async () => {
        const s = window[${JSON.stringify(stageKey)}];
        s.setManualLoop?.(true);
        await s.reset?.();
        for (let i = 0; i < ${warmup}; i++) {
          await s.stepFrame?.(1 / 60);
        }
      })()`);
    };

    let sceneInfo = null;
    const still = async (shot, file, vp) => {
      const { drawingBuffer, displaySize } = await readSurface(cdp, stageKey);
      await captureToFile(cdp, file, format);
      captured.push({
        shot,
        file,
        viewport: `${vp.width}x${vp.height}`,
        drawingBuffer,
        displaySize,
      });
    };

    // 1. HUD shots (default URL without ?clean=1)
    const hudShots = shots.filter((s) => s === 'hud' || s === 'wide-hud');
    const cleanShots = shots.filter((s) => s !== 'hud' && s !== 'wide-hud');

    for (const shot of hudShots) {
      const vp = shot === 'wide-hud' ? wideViewport : viewport;
      sceneInfo = await navigateAndWait(args.url, vp);
      await stepWarmup(sceneInfo.hasStage);
      if (sceneInfo.hasStage) {
        await cdp.evalJs(`(async () => {
          const s = window[${JSON.stringify(stageKey)}];
          s.setHudVisible?.(true);
          s.call?.('setShot', 1);
          await s.stepFrame?.(1 / 60);
        })()`);
      }
      const file = join(outDir, `${shot}_${vp.width}x${vp.height}.${format}`);
      await still(shot, file, vp);
    }

    // 2. Clean shots + perf + temporal
    const cleanUrl = withQuery(args.url, args['clean-query']);
    if (
      cleanShots.length > 0 ||
      args.perf ||
      temporalFrames > 0 ||
      comparison ||
      args.remount ||
      !sceneInfo
    ) {
      sceneInfo = await navigateAndWait(cleanUrl, viewport);
    }

    let perfReport = null;
    if (args.perf) {
      if (sceneInfo.hasStage) {
        await cdp.evalJs(`window[${JSON.stringify(stageKey)}].setManualLoop?.(false)`);
        await sleep(200);
      }
      const rawPerf = await measurePerf(cdp, stageKey, perfFrames);
      const p50 = percentile(rawPerf.frameTimes, 0.5);
      perfReport = {
        navigatorGpu: rawPerf.navigatorGpu,
        isWebGPU: rawPerf.isWebGPU,
        trackTimestamp: rawPerf.trackTimestamp,
        rendererDetected: rawPerf.rendererDetected,
        framesSampled: rawPerf.frameTimes.length,
        frameTimeP50Ms: p50,
        frameTimeP95Ms: percentile(rawPerf.frameTimes, 0.95),
        animationIntervalP95Ms: percentile(rawPerf.animationIntervals, 0.95),
        fpsP50: p50 && p50 > 0 ? Number((1000 / p50).toFixed(1)) : null,
        gpuRenderP95Ms: percentile(rawPerf.gpuTimes, 0.95),
        drawCalls: rawPerf.drawCalls,
        triangles: rawPerf.triangles,
        memory: rawPerf.memory,
        jsHeapMB: rawPerf.jsHeapMB,
      };
    }

    if (cleanShots.length > 0) {
      await stepWarmup(sceneInfo.hasStage);
      for (const shot of cleanShots) {
        if (sceneInfo.hasStage) {
          const isNum = /^\d+$/.test(shot);
          const expr = isNum
            ? `(async () => {
                const s = window[${JSON.stringify(stageKey)}];
                s.setHudVisible?.(false);
                s.call?.('setShot', ${Number(shot)});
                await s.stepFrame?.(1 / 60);
              })()`
            : `(async () => {
                const s = window[${JSON.stringify(stageKey)}];
                s.setHudVisible?.(false);
                s.call?.(${JSON.stringify(shot)});
                await s.stepFrame?.(1 / 60);
              })()`;
          await cdp.evalJs(expr);
        }
        const safeName = shot.replace(/[^a-z0-9_-]/gi, '_');
        const file = join(outDir, `shot_${safeName}.${format}`);
        await still(shot, file, viewport);
      }
    }

    // 3. Optional consecutive stepped temporal capture
    let temporalDir = null;
    if (temporalFrames > 0) {
      temporalDir = join(outDir, 'temporal');
      mkdirSync(temporalDir, { recursive: true });
      await stepWarmup(sceneInfo.hasStage);
      if (sceneInfo.hasStage && args['hide-particles']) {
        await particles(false);
      }
      for (let i = 0; i < temporalFrames; i++) {
        if (sceneInfo.hasStage) {
          await cdp.evalJs(`window[${JSON.stringify(stageKey)}].stepFrame?.(1 / 60)`);
        } else {
          await sleep(16);
        }
        const frameFile = join(temporalDir, `frame_${String(i).padStart(3, '0')}.${format}`);
        await captureToFile(cdp, frameFile, format);
      }
      if (sceneInfo.hasStage && args['hide-particles']) {
        await particles(true);
      }
    }

    const comparisonReport = comparison
      ? await captureComparison({
          cdp,
          stageKey,
          sceneId: sceneInfo.sceneId,
          plan: comparison,
          outDir,
          warmup,
          captureToFile,
        })
      : undefined;

    // 4. Optional in-SPA route mount/unmount memory probe
    let remountReport = null;
    if (args.remount) {
      if (currentUrl !== cleanUrl) {
        sceneInfo = await navigateAndWait(cleanUrl, viewport);
      }
      try {
        await cdp.send('HeapProfiler.enable');
      } catch {
        // Ignore if HeapProfiler is unavailable
      }

      const parsedClean = new URL(cleanUrl);
      const scenePath = `${parsedClean.pathname}${parsedClean.search}${parsedClean.hash}`;
      let awayRoute = args['remount-route'];
      if (awayRoute === parsedClean.pathname) {
        awayRoute = parsedClean.pathname === '/' ? '/__vitrine_remount_probe__' : '/';
      }

      const cycles = [];
      let spaSkippedReason = null;

      for (let c = 0; c < remountCycles; c++) {
        await cdp.evalJs(`(() => {
          const s = window[${JSON.stringify(stageKey)}];
          window.__VITRINE_REMOUNT_PREV_RENDERER__ = s?.getRenderer?.() ?? null;
          history.pushState({}, '', ${JSON.stringify(awayRoute)});
          window.dispatchEvent(new PopStateEvent('popstate'));
        })()`);

        const unmountDeadline = Date.now() + 3000;
        let unmounted = false;
        while (Date.now() < unmountDeadline) {
          unmounted = await cdp.evalJs(
            `!window[${JSON.stringify(stageKey)}] && !document.querySelector('canvas')`,
          );
          if (unmounted) break;
          await sleep(100);
        }

        if (!unmounted) {
          await cdp.evalJs(`(() => {
            delete window.__VITRINE_REMOUNT_PREV_RENDERER__;
            history.replaceState({}, '', ${JSON.stringify(scenePath)});
            window.dispatchEvent(new PopStateEvent('popstate'));
          })()`);
          spaSkippedReason =
            `In-SPA navigation to "${awayRoute}" did not unmount stage/canvas ` +
            '(host page is not an SPA or --remount-route did not leave the scene).';
          break;
        }

        await sleep(250);
        const postDispose = await cdp.evalJs(`(() => {
          const prev = window.__VITRINE_REMOUNT_PREV_RENDERER__;
          const mem = prev?.info?.memory
            ? {
                geometries: prev.info.memory.geometries ?? null,
                textures: prev.info.memory.textures ?? null,
              }
            : null;
          delete window.__VITRINE_REMOUNT_PREV_RENDERER__;
          return mem;
        })()`);

        try {
          await cdp.send('HeapProfiler.collectGarbage');
        } catch {
          // Best-effort GC
        }
        await sleep(100);
        const postUnmountHeapMB = await readHeapMB(cdp);

        await cdp.evalJs(`(() => {
          history.pushState({}, '', ${JSON.stringify(scenePath)});
          window.dispatchEvent(new PopStateEvent('popstate'));
        })()`);

        await waitForSceneReady(cdp, stageKey, viewport.width, 25000, stageTimeoutMs);
        await sleep(settleMs);
        try {
          await cdp.send('HeapProfiler.collectGarbage');
        } catch {
          // Best-effort GC
        }
        const jsHeapMB = await readHeapMB(cdp);
        const snap = await cdp.evalJs(`(() => {
          const r = window[${JSON.stringify(stageKey)}]?.getRenderer?.();
          return {
            geometries: r?.info?.memory?.geometries ?? null,
            textures: r?.info?.memory?.textures ?? null,
            perfMemoryMB: performance.memory
              ? Number((performance.memory.usedJSHeapSize / (1024 * 1024)).toFixed(2))
              : null,
          };
        })()`);
        cycles.push({
          cycle: c + 1,
          ...snap,
          postDisposeGeometries: postDispose?.geometries ?? null,
          postDisposeTextures: postDispose?.textures ?? null,
          postUnmountHeapMB,
          jsHeapMB,
        });
      }

      if (spaSkippedReason) {
        remountReport = {
          mode: 'skipped-non-spa',
          skipped: true,
          remountRoute: awayRoute,
          reason: spaSkippedReason,
          cycles: [],
          geoDelta: null,
          texDelta: null,
          heapDeltaMB: null,
          leaked: false,
        };
      } else {
        const first = cycles[0];
        const last = cycles[cycles.length - 1];
        const geoDelta =
          first?.geometries != null && last?.geometries != null
            ? last.geometries - first.geometries
            : null;
        const texDelta =
          first?.textures != null && last?.textures != null ? last.textures - first.textures : null;
        const heapBaseline =
          cycles.length >= 3 ? cycles[1]?.postUnmountHeapMB : first?.postUnmountHeapMB;
        const heapDeltaMB =
          heapBaseline != null && last?.postUnmountHeapMB != null
            ? Number((last.postUnmountHeapMB - heapBaseline).toFixed(2))
            : null;
        const monotonicHeapGrowth =
          cycles.length >= 3 &&
          cycles.every(
            (cy, idx) =>
              idx === 0 ||
              (cy.postUnmountHeapMB != null &&
                cycles[idx - 1].postUnmountHeapMB != null &&
                cy.postUnmountHeapMB > cycles[idx - 1].postUnmountHeapMB),
          );
        const heapLeaked =
          heapDeltaMB !== null &&
          heapDeltaMB > 8 &&
          (cycles.length < 3 || monotonicHeapGrowth || heapDeltaMB > 16);
        const leaked =
          (geoDelta !== null && geoDelta > 0) || (texDelta !== null && texDelta > 0) || heapLeaked;
        remountReport = {
          mode: 'spa-history',
          skipped: false,
          remountRoute: awayRoute,
          cycles,
          geoDelta,
          texDelta,
          heapDeltaMB,
          leaked,
        };
      }
    }

    cdp.close();

    const webgpuGateFailed = Boolean(perfReport && !args['allow-webgl'] && !perfReport.isWebGPU);
    const passed =
      consoleErrors.length === 0 &&
      pageErrors.length === 0 &&
      gpuErrors.length === 0 &&
      !webgpuGateFailed &&
      !(remountReport && remountReport.leaked);

    const report = {
      passed,
      url: args.url,
      sceneId: sceneInfo?.sceneId ?? null,
      hasStageProtocol: Boolean(sceneInfo?.hasStage),
      captured,
      comparison: comparisonReport,
      temporalDir,
      temporalFrames,
      consoleErrors,
      consoleWarningsCount: consoleWarnings.length,
      pageErrors,
      gpuErrors,
      webgpuGateFailed,
      perf: perfReport,
      remount: remountReport,
    };

    writeFileSync(join(outDir, 'report.json'), `${JSON.stringify(report, null, 2)}\n`);

    if (args.json) {
      process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
    } else {
      console.log(
        `[${passed ? 'PASS' : 'FAIL'}] Captured ${captured.length + (comparisonReport?.images ?? 0)} image(s) to ${outDir}` +
          (temporalFrames ? ` (+ ${temporalFrames} temporal frames)` : ''),
      );
      console.log(
        `  Errors: console=${consoleErrors.length}, page=${pageErrors.length}, gpu=${gpuErrors.length} (warnings=${consoleWarnings.length})`,
      );
      if (comparisonReport)
        console.log(`  Comparison (${comparisonReport.images} images)  ${comparisonReport.file}`);
      if (perfReport) {
        const ms = (value) => (value == null ? 'n/a' : value + 'ms');
        console.log(
          `  Perf: webgpu=${perfReport.isWebGPU}, frameP95=${ms(perfReport.frameTimeP95Ms)}, animationP95=${ms(perfReport.animationIntervalP95Ms)}, ` +
            `gpuP95=${ms(perfReport.gpuRenderP95Ms)}, draws=${perfReport.drawCalls ?? 'n/a'}, tris=${perfReport.triangles ?? 'n/a'}`,
        );
        if (webgpuGateFailed) {
          console.error(
            perfReport.isWebGPU === null
              ? '  ! Cannot verify WebGPU. The stage exposes no recognized renderer backend.'
              : '  ! Renderer reports WebGL. Pass --allow-webgl if WebGPU is optional.',
          );
        }
      }
      if (remountReport) {
        if (remountReport.skipped) {
          console.log(`  Remount: SKIPPED (${remountReport.reason})`);
        } else {
          console.log(
            `  Remount (${remountCycles}x SPA -> ${remountReport.remountRoute}): ` +
              `geoDelta=${remountReport.geoDelta ?? 'n/a'}, texDelta=${remountReport.texDelta ?? 'n/a'}, ` +
              `heapDelta=${remountReport.heapDeltaMB ?? 'n/a'}MB, leaked=${remountReport.leaked}`,
          );
        }
      }
      for (const e of [...pageErrors, ...consoleErrors]) console.error(`  ! ${e}`);
    }

    process.exitCode = passed ? 0 : 1;
  } finally {
    if (chrome.pid && chrome.exitCode === null && chrome.signalCode === null) {
      const exited = new Promise((onExit) => chrome.once('exit', onExit));
      chrome.kill('SIGKILL');
      await exited;
    }
    try {
      rmSync(userDataDir, { recursive: true, force: true, maxRetries: 3 });
    } catch {
      // Ignore transient profile lock on exit
    }
  }
}

main().catch((err) => {
  console.error(`Fatal: ${err.message}`);
  process.exit(1);
});
