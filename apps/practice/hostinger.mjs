/* global Bun */
import server from './dist/server/server.js';

const revision = await Bun.file('REVISION')
  .text()
  .catch(() => 'local');
const files = new Map();
for (const path of new Bun.Glob('**/*').scanSync('dist/client')) {
  files.set('/' + path.replaceAll('\\', '/'), Bun.file('dist/client/' + path));
}

Bun.serve({
  port: 3000,
  idleTimeout: 120,
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === '/healthz') {
      return new Response(revision.trim(), {
        headers: { 'cache-control': 'no-store' },
      });
    }
    if (request.method === 'GET' || request.method === 'HEAD') {
      const file = files.get(url.pathname);
      if (file) return new Response(file);
    }
    url.protocol = 'https:';
    url.host = 'practice.studytomy.com';
    url.port = '';
    return server.fetch(new Request(url, request));
  },
});
