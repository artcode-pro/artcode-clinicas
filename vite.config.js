import { defineConfig } from 'vite';
export default defineConfig({
  base: './',
  build: {
    outDir: 'docs', // o GitHub Pages publica esta pasta
    emptyOutDir: true,
    assetsInlineLimit: 0,
    modulePreload: { polyfill: false },
    rollupOptions: {
      input: ['index.html', 'como-funciona.html', 'previa.html', 'privacidade.html'],
    },
  },
});
