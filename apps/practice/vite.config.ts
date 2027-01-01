import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { cloudflare } from '@cloudflare/vite-plugin';
import react from '@vitejs/plugin-react';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import { defineConfig } from 'vite';

import { stageTips } from '../../packages/tomy/stage-tips.cjs';

import { stageCovers } from '../../packages/game-player/stage-covers.cjs';

const publicDir = fileURLToPath(new URL('./public', import.meta.url));
stageTips(publicDir);
stageCovers(publicDir);

const hostinger = process.env.DEPLOY_TARGET === 'hostinger';

// Public files keep their names across releases. Version each size by its bytes
// so a new illustration replaces cached copies without expiring other games.
const covers = new URL('./public/game-covers/', import.meta.url);
const coverVersions = Object.fromEntries(
  readdirSync(covers)
    .filter((name) => name.endsWith('.webp'))
    .sort()
    .map((name) => {
      const bytes = readFileSync(new URL(name, covers));
      return [
        name,
        createHash('sha256').update(bytes).digest('hex').slice(0, 12),
      ];
    }),
);

export default defineConfig({
  define: {
    'import.meta.env.STUDYTOMY_BUILD_REVISION': JSON.stringify(
      /^[a-f0-9]{40}$/.test(process.env.GITHUB_SHA ?? '')
        ? process.env.GITHUB_SHA
        : 'local',
    ),
    'import.meta.env.GAME_COVER_VERSIONS': JSON.stringify(coverVersions),
    'import.meta.env.VITE_PRACTICE_RECORDS': JSON.stringify(hostinger),
  },
  ...(hostinger ? { ssr: { noExternal: true } } : {}),
  plugins: [
    !hostinger && cloudflare({ viteEnvironment: { name: 'ssr' } }),
    tanstackStart(),
    react(),
  ],
  resolve: {
    alias: {
      ...(hostinger
        ? {
            '../../server/tts.server': fileURLToPath(
              new URL('./src/server/tts-hostinger.server.ts', import.meta.url),
            ),
          }
        : {}),
      '@': fileURLToPath(new URL('.', import.meta.url)),
    },
  },
  server: {
    host: '0.0.0.0',
    ...(process.env.DISABLE_HMR === 'true'
      ? { watch: { ignored: ['**'] } }
      : {}),
  },
});
