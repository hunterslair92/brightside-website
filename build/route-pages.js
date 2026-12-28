import { CONSTRUCTION, ELECTRIC } from '../src/data.js';
import { escapeHtml } from '../src/html.js';
import { VIEW_META } from '../src/meta.js';
import { structuredData } from './structured-data.js';

const NOSCRIPT = {
  both: `Brightside Electric LLC and Brightside Construction LLC, Coldspring, TX 77331. Electric: ${ELECTRIC.phoneDisplay}. Construction: ${CONSTRUCTION.phoneDisplay}.`,
  electric: `${ELECTRIC.name}, Coldspring, TX 77331. Licensed and insured. ${ELECTRIC.licenseLabel} ${ELECTRIC.license}, ${ELECTRIC.masterLicenseLabel} ${ELECTRIC.masterLicense}. Call or text ${ELECTRIC.phoneDisplay}.`,
  construction: `${CONSTRUCTION.name}, Coldspring, TX 77331. General contractor. Call or text ${CONSTRUCTION.phoneDisplay}.`,
};

function noWrapNumbers(html) {
  return html.replace(/936-\d{3}-\d{4}|(?:TECL|TMEL)-\d+/g, '<span style="white-space: nowrap;">$&</span>');
}

function head(viewId) {
  const meta = VIEW_META[viewId];
  const title = escapeHtml(meta.title);
  const description = escapeHtml(meta.description);
  const imageAlt = escapeHtml(meta.imageAlt);
  const json = JSON.stringify(structuredData(viewId)).replace(/</g, '\\u003c');
  return [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    `<link rel="canonical" href="${meta.canonical}" />`,
    `<meta name="theme-color" content="${meta.themeColor}" />`,
    '<meta property="og:type" content="website" />',
    '<meta property="og:locale" content="en_US" />',
    `<meta property="og:url" content="${meta.canonical}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:image" content="${meta.image}" />`,
    '<meta property="og:image:type" content="image/png" />',
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    `<meta property="og:image:alt" content="${imageAlt}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${title}" />`,
    `<meta name="twitter:description" content="${description}" />`,
    `<meta name="twitter:image" content="${meta.image}" />`,
    `<meta name="twitter:image:alt" content="${imageAlt}" />`,
    ...meta.preload.map((href) => `<link rel="preload" as="image" href="${href}" fetchpriority="high" />`),
    `<script type="application/ld+json">${json}</script>`,
  ].join('\n    ');
}

function fill(html, viewId) {
  return html
    .replace('<!--route-head-->', () => head(viewId))
    .replace('<!--route-noscript-->', () => `<noscript><p style="padding: 2rem; font-family: sans-serif;">${noWrapNumbers(escapeHtml(NOSCRIPT[viewId]))}</p></noscript>`);
}

/**
 * Link previews and many crawlers read the HTML without running scripts. The build writes one page
 * per route, so each address carries its own title, share card, and structured data.
 */
export function routePages() {
  return {
    name: 'brightside-route-pages',
    enforce: 'post',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        if (!ctx.server) return html;
        const path = (ctx.originalUrl || '/').split(/[?#]/)[0].replace(/\/+$/, '');
        return fill(html, { '/electric': 'electric', '/construction': 'construction' }[path] || 'both');
      },
    },
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const page = bundle['index.html'];
        if (!page?.source.includes('<!--route-head-->')) this.error('index.html lost its route placeholders.');
        ['electric', 'construction'].forEach((viewId) => {
          this.emitFile({ type: 'asset', fileName: `${viewId}.html`, source: fill(page.source, viewId) });
        });
        page.source = fill(page.source, 'both');
      },
    },
  };
}
