import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['packages/**/src/**/*.test.ts'],
    exclude: ['packages/**/src/**/*.integration.test.ts'],
    environment: 'node'
  }
});
