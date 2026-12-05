// Vitest config: runs every test in tests/. Panel tests (.tsx) run in jsdom; the rest in Node.
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: { include: ['tests/**/*.test.ts', 'tests/**/*.test.tsx'] },
});
