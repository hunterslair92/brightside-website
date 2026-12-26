import { defineConfig } from 'vite';
import { routePages } from './build/route-pages.js';

export default defineConfig({
  base: '/',
  plugins: [routePages()],
  build: {
    assetsDir: 'assets',
    sourcemap: false,
  },
});
