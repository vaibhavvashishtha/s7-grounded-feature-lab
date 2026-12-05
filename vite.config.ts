// Vite serves the panel from src/web and forwards /api/ (with the slash: /api.ts is a page module) to the Fastify server (npm run dev starts both).
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  root: 'src/web',
  plugins: [react()],
  server: { port: 5173, proxy: { '/api/': 'http://127.0.0.1:3070' } },
  build: { outDir: '../../dist/web', emptyOutDir: true },
});
