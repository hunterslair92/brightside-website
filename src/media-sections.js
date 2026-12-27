import { googleReviewsUrl, realWorkPhotos } from './data/media.ts';
import { googleReviews } from './data/reviews.ts';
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

const STAR_PATH = 'M12 2.4l2.94 6.1 6.66.9-4.86 4.66 1.2 6.62L12 17.5l-5.94 3.18 1.2-6.62L2.4 9.4l6.66-.9z';

function starSvg(filled) {
  return `<svg class="review-star${filled ? '' : ' review-star--empty'}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${STAR_PATH}"/></svg>`;
}

export function GoogleReviewsSection(tradeId, data = googleReviews[tradeId]) {
  if (!data?.reviews?.length || !data.url) return '';
  const url = escapeHtml(data.url);
  const countLabel = `${data.count} Google review${data.count === 1 ? '' : 's'}`;
  return `
    <section class="reviews reveal" id="reviews" aria-labelledby="reviews-title">
      <div class="reviews__head">
        <h2 id="reviews-title">Customer reviews</h2>
        <p class="reviews__summary">
          <span class="reviews__star" aria-hidden="true">${starSvg(true)}</span>
          <span class="reviews__rating"><strong>${escapeHtml(data.rating)}</strong> out of 5</span>
          <span class="reviews__sep" aria-hidden="true">·</span>
          <span class="reviews__count">${countLabel}</span>
        </p>
      </div>
      <ul class="reviews__grid">
        ${data.reviews.map((review) => `
          <li class="review-card">
            <span class="review-stars" role="img" aria-label="5 out of 5 stars">${starSvg(true).repeat(5)}</span>
            <blockquote class="review-card__quote"><p>${escapeHtml(review.quote)}</p></blockquote>
            <footer class="review-card__by">
              <span class="review-card__author">${escapeHtml(review.author)}</span>
              <span class="review-card__source">Google review</span>
            </footer>
          </li>
        `).join('')}
      </ul>
      <div class="reviews__actions">
        <div class="reviews__buttons">
          <a class="btn btn--outline" href="${url}" target="_blank" rel="noopener noreferrer">Leave a Google review &amp; photos<span class="visually-hidden"> (opens Google in a new tab)</span></a>
          <a class="btn btn--ghost" href="${url}" target="_blank" rel="noopener noreferrer">Read all on Google<span class="visually-hidden"> (opens Google in a new tab)</span></a>
        </div>
      </div>
    </section>
  `;
}
