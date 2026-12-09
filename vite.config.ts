import { defineConfig } from 'vite';

export default defineConfig({
  // GitHub Pages serve o site em /deepfake-detetive/
  base: '/deepfake-detetive/',
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
});
