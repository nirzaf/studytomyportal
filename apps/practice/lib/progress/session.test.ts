import { describe, expect, test } from 'bun:test';
import { createPracticeRecordsRequest } from './session';
const records = 'https://lms.studytomy.com/api/practice/records?v=2';
const renewal = 'https://lms.studytomy.com/api/auth/practice-renew';
const device = { 'X-Practice': 'synthetic-device' };
function reply(status: number, profile?: object) {
  return new Response(profile ? JSON.stringify(profile) : null, { status });
}
function fixture(results: (Response | Error | Promise<Response>)[]) {
  let now = 0;
  const calls: { url: string; init?: RequestInit }[] = [];
  const request = createPracticeRecordsRequest(
    (async (url, init) => {
      calls.push({ url: String(url), init });
      const result = results.shift();
      if (!result) throw Error('unexpected network call');
      if (result instanceof Error) throw result;
      return result;
    }) as typeof fetch,
    () => now,
  );
  return {
    request,
    calls,
    advance: (ms: number) => {
      now += ms;
    },
  };
}

describe('Practice same-authority session renewal', () => {
  test('a real 401 read renews once, then reads the account from the protected Records endpoint', async () => {
    const f = fixture([
      reply(401),
      reply(204),
      reply(200, { account: 'A', revision: 4 }),
    ]);
    const result = await f.request('GET', device);
    expect(await result.json()).toEqual({ account: 'A', revision: 4 });
    expect(f.calls.map((c) => [c.url, c.init?.method])).toEqual([
      [records, 'GET'],
      [renewal, 'POST'],
      [records, 'GET'],
    ]);
    expect(f.calls[1].init?.headers).toEqual({ 'X-Practice-Session': 'renew' });
    for (const { init } of f.calls) {
      expect(init?.credentials).toBe('include');
      expect(init?.redirect).toBe('error');
      expect(init?.cache).toBe('no-store');
    }
    expect(f.calls[2].init?.headers).toEqual(device);
  });
  test('a newly signed-in learner is not masked by a previous guest cooldown', async () => {
    const f = fixture([
      reply(401),
      reply(401),
      reply(401),
      reply(200),
      reply(401),
      reply(204),
      reply(200),
    ]);
    expect((await f.request('GET', device)).status).toBe(401);
    expect((await f.request('GET', device)).status).toBe(401);
    expect(f.calls.filter((c) => c.url === renewal)).toHaveLength(1);
    expect((await f.request('GET', device)).status).toBe(200);
    expect((await f.request('GET', device)).status).toBe(200);
    expect(f.calls.filter((c) => c.url === renewal)).toHaveLength(2);
  });
  test('a second Records 401 after renewal fails closed, never loops', async () => {
    const f = fixture([reply(401), reply(204), reply(401)]);
    expect((await f.request('GET', device)).status).toBe(401);
    expect(f.calls).toHaveLength(3);
  });
  test('mutations including stale account bindings are never automatically replayed', async () => {
    const f = fixture([reply(401), reply(403), reply(409)]);
    const headers = { ...device, 'X-Practice-Account': 'synthetic-A' };
    const body = { enable: true, revision: 3, rows: [] };
    expect((await f.request('PUT', headers, body)).status).toBe(401);
    expect((await f.request('DELETE', headers)).status).toBe(403);
    expect((await f.request('PUT', headers, body)).status).toBe(409);
    expect(f.calls.map((c) => [c.url, c.init?.method])).toEqual([
      [records, 'PUT'],
      [records, 'DELETE'],
      [records, 'PUT'],
    ]);
    expect(f.calls[0].init?.headers).toEqual(headers);
    expect(f.calls[0].init?.body).toBe(JSON.stringify(body));
  });
  test('transient renewal failures are bounded and never treated as a successful session', async () => {
    const f = fixture([
      reply(401),
      reply(503),
      reply(401),
      reply(401),
      reply(429),
      reply(401),
      Error('offline'),
      reply(401),
      reply(204),
      reply(200),
    ]);
    await expect(f.request('GET', device)).rejects.toThrow(
      'temporarily unavailable',
    );
    await expect(f.request('GET', device)).rejects.toThrow(
      'temporarily unavailable',
    );
    expect(f.calls.filter((c) => c.url === renewal)).toHaveLength(1);
    f.advance(5001);
    await expect(f.request('GET', device)).rejects.toThrow(
      'temporarily unavailable',
    );
    f.advance(5001);
    await expect(f.request('GET', device)).rejects.toThrow(
      'temporarily unavailable',
    );
    f.advance(5001);
    expect((await f.request('GET', device)).status).toBe(200);
    expect(f.calls.filter((c) => c.url === renewal)).toHaveLength(4);
  });
  test('two simultaneous reads share one renewal and neither trusts a renewal body for identity', async () => {
    let settle!: (r: Response) => void;
    const deferred = new Promise<Response>((r) => {
      settle = r;
    });
    const f = fixture([
      reply(401),
      reply(401),
      deferred,
      reply(200, { account: 'A' }),
      reply(200, { account: 'A' }),
    ]);
    const a = f.request('GET', device),
      b = f.request('GET', device);
    await Promise.resolve();
    await Promise.resolve();
    expect(f.calls.filter((c) => c.url === renewal)).toHaveLength(1);
    settle(reply(204));
    for (const result of await Promise.all([a, b]))
      expect(await result.json()).toEqual({ account: 'A' });
    expect(f.calls.filter((c) => c.url === renewal)).toHaveLength(1);
  });
  test('a late 401 from an old cookie retries a fresh read, not another rotation', async () => {
    let release!: (r: Response) => void;
    const deferred = new Promise<Response>((r) => {
      release = r;
    });
    const f = fixture([
      deferred,
      reply(401),
      reply(204),
      reply(200),
      reply(200),
    ]);
    const old = f.request('GET', device);
    const newResult = await f.request('GET', device);
    expect(newResult.status).toBe(200);
    release(reply(401));
    expect((await old).status).toBe(200);
    expect(f.calls.filter((c) => c.url === renewal)).toHaveLength(1);
  });
});
