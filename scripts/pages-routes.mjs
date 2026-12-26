// GitHub Pages serves /electric from electric/index.html, so each route gets its own
// prerendered page (title, share card, structured data) and returns HTTP 200.
import { copyFileSync, mkdirSync, existsSync } from 'node:fs';

for (const route of ['electric', 'construction']) {
  const page = existsSync(`dist/${route}.html`) ? `dist/${route}.html` : 'dist/index.html';
  mkdirSync(`dist/${route}`, { recursive: true });
  copyFileSync(page, `dist/${route}/index.html`);
}
// Unknown paths get the landing page as the app shell.
copyFileSync('dist/index.html', 'dist/404.html');
