import { fileURLToPath } from 'node:url';
import { configDefaults, defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    exclude: [...configDefaults.exclude, '.worktrees/**', 'worktrees/**'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      include: [
        'src/domain/**/schemas/*.ts',
        'src/domain/projects/status.ts',
        'src/domain/proposals/status.ts',
        'src/lib/mock/db.ts',
        'src/presentation/lib/accessibility.ts',
        'src/presentation/lib/auth-session.ts',
      ],
      thresholds: {
        branches: 100,
        functions: 100,
        lines: 100,
        statements: 100,
      },
    },
  },
});
