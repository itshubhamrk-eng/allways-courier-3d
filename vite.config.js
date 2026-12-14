import { defineConfig } from 'vite';

export default defineConfig({
  base: './', // relative paths, so the build works at a domain root or under a sub-path such as GitHub Pages
  test: { environment: 'jsdom', globals: true },
});
