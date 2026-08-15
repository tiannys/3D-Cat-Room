import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['src/math/**', 'src/physics/**', 'src/ai/**', 'src/input/**', 'src/world/**', 'src/utils/**'],
      exclude: ['src/types/**', 'src/graphics/**', 'src/ui/**', 'src/main.ts']
    }
  }
});
