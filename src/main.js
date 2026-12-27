import './styles/fonts.css';
import './styles/base.css';
import './styles/site.css';
import './styles/layouts.css';
import './styles/variations.css';
import './styles/palettes.css';
import './styles/pass1.css';
import './styles/pass2.css';
import './styles/pass3.css';
import './styles/pass4.css';
import './styles/pass5.css';
import './styles/landing-v2.css';
import './styles/electric-map.css';
import './styles/reviews.css';
import { mountSite } from './site.js';
import { scrollToId } from './scroll.js';

const app = document.querySelector('#app');

async function boot() {
  try {
    await Promise.race([
      Promise.all([
        document.fonts.load('700 28px "Barlow Condensed"'),
        ...[400, 500, 600, 700].map((weight) => document.fonts.load(`${weight} 16px Barlow`)),
      ]),
      new Promise((resolve) => setTimeout(resolve, 1800)),
    ]);
  } catch {
    // Render with fallback fonts if a font file fails to load.
  }
  mountSite(app);
}

boot();

document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (!link) return;
  const href = link.getAttribute('href');
  if (!href || href === '#') return;
  const id = href.slice(1);
  if (id === 'electric' || id === 'construction' || id.startsWith('layout=')) return;
  const target = document.getElementById(id);
  if (!target) return;
  event.preventDefault();
  scrollToId(id);
});
