import { defineConfig } from 'vite';
import { resolve } from 'node:path';

const page = (name) => resolve(__dirname, `${name}.html`);

export default defineConfig({
  base: './', // relative paths, so the build works at a domain root or under a sub-path
  build: { rollupOptions: { input: { index: page('index'), about: page('about'), services: page('services'), contact: page('contact') } } },
  test: { environment: 'jsdom', globals: true },
});
