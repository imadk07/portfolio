// Unit tests: the project file checks, the quality store and the gate scripts, run in Node.
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: { '@': dirname(fileURLToPath(import.meta.url)) },
  },
  test: {
    environment: 'node',
    include: ['lib/**/*.test.ts', 'world/**/*.test.ts', 'scripts/**/*.test.ts'],
  },
});
