import { setTimeout as delay } from 'node:timers/promises';

// Pipes keep large lossless captures out of WebSocket decompression limits.
// Accumulate bytes across reads so a split UTF-8 code point survives intact.
export function pipeReader(receive) {
  const parts = [];
  return (bytes) => {
    let start = 0;
    for (let end = bytes.indexOf(0); end >= 0; end = bytes.indexOf(0, start)) {
      parts.push(bytes.subarray(start, end));
      const frame = parts.length === 1 ? parts[0] : Buffer.concat(parts);
      parts.length = 0;
      if (frame.length) receive(frame.toString('utf8'));
      start = end + 1;
    }
    if (start < bytes.length) parts.push(bytes.subarray(start));
  };
}

async function openSocket(port) {
  for (let i = 0; i < 60; i++) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/json/list`);
      const page = (await response.json()).find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
      if (page) {
        const ws = new WebSocket(page.webSocketDebuggerUrl);
        await new Promise((resolve, reject) => {
          ws.addEventListener('open', resolve, { once: true });
          ws.addEventListener('error', () => reject(new Error('WebSocket connection error')), {
            once: true,
          });
        });
        return ws;
      }
    } catch {
      // Chrome may not have opened its debugging port yet.
    }
    await delay(250);
  }
  throw new Error(`Timed out connecting to Chrome CDP on port ${port}`);
}

export async function connectCdp(chrome, port, onEvent) {
  let nextId = 1;
  let sessionId, write, close, failure;
  const pending = new Map();
  const fail = (error) => {
    failure ??= error;
    for (const { reject } of pending.values()) reject(failure);
    pending.clear();
  };
  const receive = (data) => {
    let msg;
    try {
      msg = JSON.parse(data);
    } catch (err) {
      fail(err);
      return;
    }
    const call = pending.get(msg.id);
    if (call) {
      pending.delete(msg.id);
      if (msg.error) call.reject(new Error(`${msg.error.message} (code ${msg.error.code})`));
      else call.resolve(msg.result);
    } else if (msg.method && msg.sessionId === sessionId) {
      onEvent(msg.method, msg.params);
    }
  };
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      if (failure) return reject(failure);
      const id = nextId++;
      const request = JSON.stringify({ id, method, params, sessionId });
      pending.set(id, { resolve, reject });
      write(request);
    });

  chrome.once('error', fail);
  if (port) {
    const ws = await openSocket(port);
    ws.addEventListener('message', (event) => receive(event.data));
    ws.addEventListener('close', () =>
      fail(
        new Error(
          'CDP WebSocket closed. For large lossless frames, omit --port and unset CDP_PORT to use the local pipe.',
        ),
      ),
    );
    write = (request) => ws.send(request);
    close = () => ws.close();
  } else {
    const output = chrome.stdio[3],
      input = chrome.stdio[4];
    input.on('data', pipeReader(receive));
    input.on('error', fail);
    output.on('error', fail);
    input.once('close', () => fail(new Error('Chrome closed the CDP pipe.')));
    write = (request) => output.write(request + '\0');
    close = () => output.end();

    // The pipe connects to the browser. Use a flattened session for its blank page.
    for (let i = 0; i < 60; i++) {
      const { targetInfos } = await send('Target.getTargets');
      const page = targetInfos.find((t) => t.type === 'page');
      if (page) {
        ({ sessionId } = await send('Target.attachToTarget', {
          targetId: page.targetId,
          flatten: true,
        }));
        break;
      }
      await delay(250);
    }
    if (!sessionId) throw new Error('Timed out attaching to the Chrome page.');
  }

  const evalJs = async (expression, contextId) => {
    const res = await send('Runtime.evaluate', {
      expression,
      contextId,
      awaitPromise: true,
      returnByValue: true,
    });
    if (res.exceptionDetails) {
      const detail =
        res.exceptionDetails.exception?.description ?? res.exceptionDetails.text ?? 'Error';
      throw new Error(`Page eval failed: ${detail}`);
    }
    return res.result?.value;
  };
  return { send, evalJs, close };
}
