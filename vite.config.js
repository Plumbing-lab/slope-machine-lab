import { defineConfig } from 'vite';

export default defineConfig({
  // Relative base so the build works on GitHub Pages under /<repo>/ and offline from dist/.
  base: './',
  server: {
    port: 5173,
    strictPort: false,
  },
  preview: {
    port: 4173,
    strictPort: false,
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    target: 'es2020',
    rollupOptions: { output: { manualChunks(id) { if (id.includes('node_modules/three')) return 'three-vendor'; } } },
    chunkSizeWarningLimit: 800,
  },
});
