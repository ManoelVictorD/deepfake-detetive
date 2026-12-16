import { defineConfig } from 'vite';

export default defineConfig({
  // GitHub Pages serve o site em /deepfake-detetive/
  base: '/deepfake-detetive/',
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
  test: {
    coverage: {
      provider: "v8",
      reporter: ["text", "json-summary"],
      include: ["src/engine/**"],
      exclude: ["src/engine/__tests__/**"],
      // Medido 16/12/2026 (onda 5): 65.49/80.13/92.10/64.64 (statements/branches/functions/lines).
      thresholds: { statements: 65, branches: 80, functions: 92, lines: 64 },
    },
  },
});
