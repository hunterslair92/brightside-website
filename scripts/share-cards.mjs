/*
 * Draws the 1200x630 share cards in public/ from the real logos.
 * Playwright is not a project dependency. Install it first with:
 *   npm install --no-save playwright && npx playwright install chromium
 * Then run: node scripts/share-cards.mjs
 */
import { copyFile, readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { CONSTRUCTION, ELECTRIC } from '../src/data.js';

const root = new URL('..', import.meta.url);
const YELLOW = '#facc15';
const ORCHID = '#e879f9';

async function dataUri(path, type) {
  const file = await readFile(new URL(path, root));
  return `data:${type};base64,${file.toString('base64')}`;
}

const logo = (name) => dataUri(`public/logos/final/${name}.png`, 'image/png');

const fontFace = async (family, weight, file) => `@font-face {
  font-family: '${family}'; font-weight: ${weight}; src: url('${await dataUri(`public/fonts/${file}.woff2`, 'font/woff2')}');
}`;

const FONTS = (await Promise.all([
  fontFace('Barlow Condensed', 700, 'barlow-condensed-700'),
  fontFace('Barlow', 500, 'barlow-500'),
  fontFace('Barlow', 600, 'barlow-600'),
])).join('\n');

function page({ background, bar, body }) {
  return `<!doctype html>
    <style>
      ${FONTS}
      * { box-sizing: border-box; margin: 0; }
      body {
        width: 1200px; height: 630px; padding: 14px 72px 0; overflow: hidden;
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        background: ${background}; color: #f8f8f5; text-align: center;
        font-family: Barlow, sans-serif; font-variant-numeric: tabular-nums;
      }
      body::before { content: ''; position: absolute; inset: 0 0 auto; height: 14px; background: ${bar}; }
      img { display: block; }
      h1 { font: 700 68px/1.05 'Barlow Condensed', sans-serif; }
      p { font-size: 32px; line-height: 1.3; font-weight: 500; }
      .phone { font: 700 84px/1 'Barlow Condensed', sans-serif; white-space: nowrap; }
      .pair { display: grid; grid-template-columns: 1fr 1px 1fr; gap: 56px; align-items: center; }
      .pair i { height: 112px; background: rgba(255, 255, 255, 0.22); }
      .pair .phone { font-size: 72px; }
      .pair p { font-weight: 600; margin-bottom: 8px; }
    </style>
    <body>${body}</body>`;
}

const cards = {
  'og-landing': page({
    background: '#0b0d12',
    bar: `linear-gradient(90deg, ${YELLOW} 50%, ${ORCHID} 50%)`,
    body: `
      <img src="${await logo('combined')}" width="940" />
      <h1 style="font-size: 60px; margin: 4px 0 36px">Coldspring, TX</h1>
      <div class="pair">
        <div><p>Electric</p><div class="phone" style="color: ${YELLOW}">${ELECTRIC.phoneDisplay}</div></div>
        <i></i>
        <div><p>Construction</p><div class="phone" style="color: ${ORCHID}">${CONSTRUCTION.phoneDisplay}</div></div>
      </div>`,
  }),
  'og-electric': page({
    background: '#11100a',
    bar: YELLOW,
    body: `
      <img src="${await logo('electric')}" width="650" />
      <h1 style="margin-top: 0">${ELECTRIC.headline}</h1>
      <p style="margin: 12px 0 26px">${ELECTRIC.licenseLabel} ${ELECTRIC.license}</p>
      <div class="phone" style="color: ${YELLOW}">${ELECTRIC.phoneDisplay}</div>`,
  }),
  'og-construction': page({
    background: '#150f1c',
    bar: ORCHID,
    body: `
      <img src="${await logo('construction')}" width="650" />
      <h1 style="margin-top: 0">${CONSTRUCTION.headline}</h1>
      <p style="margin: 12px 0 26px">${CONSTRUCTION.licenseLabel} ${CONSTRUCTION.license}</p>
      <div class="phone" style="color: ${ORCHID}">${CONSTRUCTION.phoneDisplay}</div>`,
  }),
};

const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const [name, html] of Object.entries(cards)) {
  await tab.setContent(html, { waitUntil: 'networkidle' });
  await tab.evaluate(() => document.fonts.ready);
  await tab.screenshot({ path: new URL(`public/${name}.png`, root).pathname });
}
await browser.close();
await copyFile(new URL('public/og-landing.png', root), new URL('public/og-image.png', root));
