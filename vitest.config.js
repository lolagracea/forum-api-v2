import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // windows: v8 coverage maps nothing when the drive letter is lower-cased
  root: fileURLToPath(new URL('.', import.meta.url)).replace(/^([a-z]):/, (_, d) => `${d.toUpperCase()}:`),
  test: {
    globals: true,
    setupFiles: ['dotenv/config'],
    fileParallelism: false,
    coverage: {
      provider: 'v8',
      all: true,
      include: ['src/**/*.js'],
      // env wiring and the http bootstrap hold no business logic
      exclude: ['src/**/_test/**', 'src/app.js', 'src/Commons/config.js', 'src/Infrastructures/database/**'],
      reporter: ['text', 'lcov'],
    },
  },
});
