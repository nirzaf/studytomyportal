import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export function comparisonPlan(input) {
  const invalid = (reason) => {
    throw new Error('Invalid comparison plan. ' + reason);
  };
  if (!input || typeof input !== 'object' || Array.isArray(input))
    invalid('Expected a JSON object.');
  const {
    setup = [],
    a,
    b,
    events = [],
    frames = [0],
    stepSeconds = 1 / 60,
    observe = [],
    regions = {},
    ...extra
  } = input;
  if (Object.keys(extra).length) invalid('Unknown option ' + Object.keys(extra)[0]);
  const name = (value) => typeof value === 'string' && value.trim().length > 0;
  const checkCalls = (key, calls) => {
    if (!Array.isArray(calls) || calls.some((call) => !Array.isArray(call) || !name(call[0]))) {
      invalid(key + ' must be an array of [action, ...arguments] calls.');
    }
  };
  for (const [key, calls] of Object.entries({ setup, a, b })) checkCalls(key, calls);
  if (!Array.isArray(observe) || !observe.every(name)) invalid('Expected action names in observe.');
  if (!Number.isFinite(stepSeconds) || stepSeconds < 0 || stepSeconds > 0.1) {
    invalid('stepSeconds must be nonnegative and at most 0.1 to avoid a clamped time step.');
  }
  if (
    !Array.isArray(frames) ||
    !frames.length ||
    frames.some((f, i) => !Number.isSafeInteger(f) || f < 0 || (i > 0 && f <= frames[i - 1]))
  ) {
    invalid('Expected increasing, nonnegative integer frames.');
  }
  if (!Array.isArray(events)) invalid('Expected an array of events.');
  let last = 0;
  for (const event of events) {
    if (!event || typeof event !== 'object' || Array.isArray(event))
      invalid('Expected an event with a frame and calls for a or b.');
    const { frame, a: left = [], b: right = [], ...unknown } = event;
    if (Object.keys(unknown).length) invalid('Unknown event key ' + Object.keys(unknown)[0]);
    if (!Number.isSafeInteger(frame) || frame <= last || frame > frames.at(-1))
      invalid('Event frames must increase from 1 through the last sample. Use a or b for frame 0.');
    checkCalls('Event ' + frame + ' a', left);
    checkCalls('Event ' + frame + ' b', right);
    if (!left.length && !right.length) invalid('Empty event at frame ' + frame + '.');
    last = frame;
  }
  if (!regions || typeof regions !== 'object' || Array.isArray(regions))
    invalid('Expected named regions.');
  for (const [key, area] of Object.entries(regions)) {
    if (!name(key) || key === 'full') invalid('Use a region name other than full.');
    const rects = Array.isArray(area?.[0]) ? area : null;
    if (rects && rects.length !== frames.length)
      invalid('Provide one rectangle per frame for ' + key + '.');
    for (const rect of rects ?? [area]) {
      if (!Array.isArray(rect) || rect.length !== 4 || !rect.every(Number.isFinite)) {
        invalid('Use a normalized [x, y, width, height] for ' + key + '.');
      }
      const [x, y, w, h] = rect;
      if (x < 0 || y < 0 || w <= 0 || h <= 0 || x + w > 1 || y + h > 1)
        invalid('Region outside the picture or empty (' + key + ').');
    }
  }
  return { setup, a, b, events, frames, stepSeconds, observe, regions };
}

// A frame number identifies the draw that first sees the input, even between screenshots.
export function takePlan(plan, key) {
  const side = key === 'b' ? 'b' : 'a';
  const other = side === 'a' ? 'b' : 'a';
  const events = plan.events ?? [];
  let next = 0,
    start = 0;
  const intervals = plan.frames.map((end) => {
    const changes = [];
    while (next < events.length && events[next].frame <= end) {
      const event = events[next++];
      if (event[side]?.length) changes.push([event.frame, event[side]]);
    }
    const interval = { start, steps: end - start, changes };
    start = end;
    return interval;
  });
  return {
    calls: plan.setup.concat(plan[side]),
    check: plan[other].concat(events.flatMap(({ a = [], b = [] }) => a.concat(b))),
    intervals,
  };
}

export function regionsAt(regions, index) {
  return Object.fromEntries(
    Object.entries(regions).map(([key, area]) => [
      key,
      Array.isArray(area[0]) ? area[index] : area,
    ]),
  );
}

// A full-size view may use a smaller backing store. An explicit null provider
// means the stage is still preparing, even when there is a canvas in the DOM.
export function stageSurface(stage, minWidth, fallback) {
  const canvas = typeof stage?.getCanvas === 'function' ? stage.getCanvas() : fallback;
  const box = canvas?.getBoundingClientRect?.();
  const canvasReady = Boolean(
    canvas?.width > 0 &&
    canvas.height > 0 &&
    (box?.width ?? canvas.width) >= minWidth &&
    (box?.height ?? canvas.height) > 0,
  );
  return {
    hasStage: Boolean(stage),
    sceneId: stage?.sceneId ?? null,
    canvasReady,
    drawingBuffer: canvas ? [canvas.width, canvas.height] : null,
    displaySize: box ? [box.width, box.height] : null,
  };
}

// These functions also run in Chrome. Keep the inputs explicit so comparisons use the
// exact composited PNGs a person can inspect, including any dropped or stale frames.
export function comparePixels(images, regions) {
  const [{ width, height, data: a }, { data: b }, { data: again }] = images;
  if (
    images.some(
      (img) =>
        img.width !== width || img.height !== height || img.data.length !== width * height * 4,
    )
  ) {
    throw new Error('Comparison frames have different dimensions.');
  }
  const lut = Array.from({ length: 256 }, (_, i) => {
    const s = i / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  const luminance = (p, i) => 0.2126 * lut[p[i]] + 0.7152 * lut[p[i + 1]] + 0.0722 * lut[p[i + 2]];
  const distance = (p, i) =>
    Math.abs(p[i] - a[i]) + Math.abs(p[i + 1] - a[i + 1]) + Math.abs(p[i + 2] - a[i + 2]);
  // Decimal normalized bounds can miss a pixel edge by an ulp (e.g. 0.7 * 720).
  const edge = (value) => {
    const nearest = Math.round(value);
    return Math.abs(value - nearest) <= Number.EPSILON * 2 * Math.max(1, value) ? nearest : value;
  };
  const measure = ([x, y, w, h]) => {
    const x0 = Math.floor(edge(x * width)),
      y0 = Math.floor(edge(y * height));
    const x1 = Math.ceil(edge((x + w) * width)),
      y1 = Math.ceil(edge((y + h) * height));
    if (x0 >= x1 || y0 >= y1) throw new Error('Empty comparison region at this size.');
    const pixels = (x1 - x0) * (y1 - y0);
    let aY = 0,
      bY = 0,
      repeatY = 0,
      change = 0,
      drift = 0;
    for (let row = y0; row < y1; row++) {
      for (let i = 4 * (row * width + x0), end = 4 * (row * width + x1); i < end; i += 4) {
        aY += luminance(a, i);
        bY += luminance(b, i);
        repeatY += luminance(again, i);
        change += distance(b, i);
        drift += distance(again, i);
      }
    }
    return {
      rect: [x0, y0, x1 - x0, y1 - y0],
      aY: aY / pixels,
      bY: bY / pixels,
      repeatY: repeatY / pixels,
      changeRGB: change / (3 * pixels),
      driftRGB: drift / (3 * pixels),
    };
  };
  return Object.fromEntries(
    Object.entries({ full: [0, 0, 1, 1], ...regions }).map(([k, rect]) => [k, measure(rect)]),
  );
}

async function decodeFrames(encoded, regions, compare) {
  const images = [];
  for (const text of encoded) {
    const bytes = Uint8Array.fromBase64
      ? Uint8Array.fromBase64(text)
      : Uint8Array.from(atob(text), (c) => c.charCodeAt(0));
    const img = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
    const { width, height } = img;
    const ctx = new OffscreenCanvas(width, height).getContext('2d', { colorSpace: 'srgb' });
    ctx.drawImage(img, 0, 0);
    img.close();
    images.push(ctx.getImageData(0, 0, width, height));
  }
  return compare(images, regions);
}

export async function beginTake(s, calls, observe, warmup, otherCalls = []) {
  for (const method of ['actions', 'call', 'setManualLoop', 'reset', 'stepFrame']) {
    if (typeof s?.[method] !== 'function')
      throw new Error('Comparison needs stage.' + method + '().');
  }
  if (typeof s.getCanvas === 'function' && !s.getCanvas())
    throw new Error('Stage canvas is not ready for comparison.');
  const available = new Set(s.actions());
  for (const action of [...calls.concat(otherCalls).map(([key]) => key), ...observe]) {
    if (!available.has(action))
      throw new Error(
        'Stage does not expose ' +
          action +
          '. Available actions include ' +
          [...available].join(', '),
      );
  }
  s.setManualLoop(true);
  await s.reset();
  s.setPaused?.(false);
  s.setTimeScale?.(1);
  s.setControlsOpen?.(false);
  s.setHudVisible?.(false);
  const results = [];
  for (const [key, ...args] of calls) results.push(await s.call(key, ...args));
  // Time zero must be drawn even when the caller requests no additional warm-up.
  for (let i = 0; i <= warmup; i++) await s.stepFrame(0);
  return results;
}

export function rendererWebGPU(renderer) {
  if (renderer?.backend?.isWebGPUBackend === true) return true;
  if (renderer?.backend?.isWebGLBackend === true || renderer?.isWebGLRenderer === true)
    return false;
  return null;
}

export async function sampleTake(s, steps, dt, observe, start = 0, changes = []) {
  const schedule = new Map(changes);
  const applied = [];
  for (let i = 1; i <= steps; i++) {
    const frame = start + i;
    const calls = schedule.get(frame);
    if (calls) {
      const results = [];
      for (const [key, ...args] of calls) results.push(await s.call(key, ...args));
      applied.push({ frame, results });
    }
    await s.stepFrame(dt);
  }
  const readings = [];
  for (const key of observe) readings.push([key, await s.call(key)]);
  const canvas = s.getCanvas?.(),
    r = s.getRenderer?.();
  return {
    ...(applied.length ? { applied } : {}),
    drawingBuffer: canvas ? [canvas.width, canvas.height] : null,
    webgpu: rendererWebGPU(r),
    exposure: r?.toneMappingExposure ?? null,
    readings: Object.fromEntries(readings),
  };
}

export function reviewPage(report) {
  const template = readFileSync(new URL('./comparison.html', import.meta.url), 'utf8');
  return template.replace('/*REPORT*/', () => JSON.stringify(report).replaceAll('<', '\\u003c'));
}

export async function captureComparison({
  cdp,
  stageKey,
  sceneId,
  plan,
  outDir,
  warmup,
  captureToFile,
}) {
  const dir = join(outDir, 'comparison');
  mkdirSync(dir, { recursive: true });
  const stage = 'window[' + JSON.stringify(stageKey) + ']';
  const onStage = (fn, ...args) => {
    const data = JSON.stringify(JSON.stringify(args));
    return cdp.evalJs(
      `((rendererWebGPU) => (${fn})(${stage}, ...JSON.parse(${data})))(${rendererWebGPU})`,
    );
  };
  const samples = plan.frames.map((frame) => ({
    frame,
    seconds: frame * plan.stepSeconds,
    takes: {},
  }));
  const results = {};
  for (const key of ['a', 'b', 'repeat']) {
    const { calls, check, intervals } = takePlan(plan, key);
    results[key] = await onStage(beginTake, calls, plan.observe, warmup, check);
    for (const [index, sample] of samples.entries()) {
      const { start, steps, changes } = intervals[index];
      const state = await onStage(
        sampleTake,
        steps,
        plan.stepSeconds,
        plan.observe,
        start,
        changes,
      );
      const image = key + '-' + String(sample.frame).padStart(4, '0') + '.png';
      await captureToFile(cdp, join(dir, image), 'png');
      sample.takes[key] = { image, ...state };
    }
  }
  // Isolate pixel decoding from the renderer and from page-defined JavaScript.
  const { frameTree } = await cdp.send('Page.getFrameTree');
  const { executionContextId } = await cdp.send('Page.createIsolatedWorld', {
    frameId: frameTree.frame.id,
    worldName: 'vitrine-comparison',
  });
  for (const [index, sample] of samples.entries()) {
    const png = ['a', 'b', 'repeat'].map((k) =>
      readFileSync(join(dir, sample.takes[k].image), 'base64'),
    );
    const config = JSON.stringify([png, regionsAt(plan.regions, index)]);
    sample.regions = await cdp.evalJs(
      '(' + decodeFrames + ')(...JSON.parse(' + JSON.stringify(config) + '),' + comparePixels + ')',
      executionContextId,
    );
  }
  const report = { sceneId, plan, warmup, results, samples };
  writeFileSync(join(dir, 'comparison.json'), JSON.stringify(report, null, 2) + '\n');
  const file = join(dir, 'index.html');
  writeFileSync(file, reviewPage(report));
  return { file, frames: plan.frames, images: samples.length * 3 };
}
