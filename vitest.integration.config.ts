import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    dedupe: ['firebase', '@firebase/app', '@firebase/firestore', '@orca/firebase']
  },
  test: {
    include: ['packages/**/src/**/*.integration.test.ts'],
    environment: 'node',
    testTimeout: 20000,
    hookTimeout: 20000
  }
});
