const upstream = 'https://ai-studio-applet.quadrate-lk.workers.dev';

export async function handleTtsRequest(request: Request): Promise<Response> {
  const origin = request.headers.get('origin');
  if (origin && origin !== 'https://practice.studytomy.com') {
    return Response.json({ error: 'Invalid origin' }, { status: 400 });
  }
  const headers = new Headers();
  for (const key of [
    'authorization',
    'content-type',
    'x-tts-verify-transcript',
  ]) {
    const value = request.headers.get(key);
    if (value) headers.set(key, value);
  }
  if (origin) headers.set('origin', upstream);
  const response = await fetch(upstream + '/api/tts', {
    method: 'POST',
    body: request.body,
    headers,
    redirect: 'error',
    signal: request.signal,
  });
  const output = new Headers({ 'cache-control': 'no-store' });
  for (const key of ['content-type', 'retry-after']) {
    const value = response.headers.get(key);
    if (value) output.set(key, value);
  }
  return new Response(response.body, {
    status: response.status,
    headers: output,
  });
}
