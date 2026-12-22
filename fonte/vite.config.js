import { defineConfig } from 'vite';
export default defineConfig({
  base: './',
  build: {
    outDir: '..', // a raiz do repositório é o que o GitHub Pages publica
    emptyOutDir: false,
    assetsInlineLimit: 0,
    modulePreload: { polyfill: false },
    rollupOptions: {
      input: ['index.html', 'como-funciona.html', 'previa.html', 'privacidade.html'],
    },
  },
});
