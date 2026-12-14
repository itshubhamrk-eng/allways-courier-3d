import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';

/** Dev server only: lets window.__journey.captureStills() save its nine pictures into public/stills. */
const saveStills = () => ({
  name: 'save-stills',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use('/__stills', (req, res) => {
      const match = /^\/(scene-[1-9]\.jpg)$/.exec(req.url ?? '');
      // the custom header cannot be sent by another site without a CORS preflight, which this server never grants
      if (req.method !== 'POST' || !match || req.headers['x-stills'] !== '1') { res.statusCode = 404; res.end(); return; }
      const chunks = []; let size = 0;
      req.on('data', (c) => { size += c.length; if (size > 3_000_000) req.destroy(); else chunks.push(c); });
      req.on('end', () => {
        const dir = resolve(__dirname, 'public/stills'); mkdirSync(dir, { recursive: true });
        writeFileSync(resolve(dir, match[1]), Buffer.concat(chunks)); res.end('ok');
      });
    });
  },
});

export default defineConfig({
  base: './', // relative paths, so the build works at a domain root or under a sub-path such as GitHub Pages
  plugins: [saveStills()],
  build: { rollupOptions: { input: { main: resolve(__dirname, 'index.html'), garage: resolve(__dirname, 'garage.html') } } },
  test: { environment: 'jsdom', globals: true },
});
