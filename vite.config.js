import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  build: { rollupOptions: { input: { main: resolve(__dirname, 'index.html'), garage: resolve(__dirname, 'garage.html') } } },
  test: { environment: 'jsdom', globals: true },
});
