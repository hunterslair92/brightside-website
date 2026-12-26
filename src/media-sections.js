import { googleReviewsUrl, realWorkPhotos } from './data/media.ts';
import { escapeHtml } from './html.js';

export function RealWorkGallery(tradeId, photos = realWorkPhotos[tradeId]) {
  if (!photos?.length) return '';
  return `
    <section class="real-work reveal" aria-labelledby="real-work-title">
      <h2 id="real-work-title">Recent work</h2>
      <ul class="real-work__grid">
        ${photos.map((photo) => `
          <li>
            <figure>
              <img src="${escapeHtml(photo.src)}" alt="${escapeHtml(photo.alt)}" width="800" height="600" loading="lazy" decoding="async" />
              <figcaption>
                <span class="real-work__scope">${escapeHtml(photo.scope)}</span>
                <span class="real-work__town">${escapeHtml(photo.town)}</span>
                <span class="real-work__caption">${escapeHtml(photo.caption)}</span>
              </figcaption>
            </figure>
          </li>
        `).join('')}
      </ul>
    </section>
  `;
}

export function GoogleReviewsLink(tradeId, url = googleReviewsUrl[tradeId]) {
  if (!url) return '';
  return `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">Google reviews</a>`;
}
