import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Isolated harness: no TanStack route, SSR Worker or live service bindings.
export default defineConfig({ plugins: [react()] });
