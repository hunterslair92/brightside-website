import { copyButton, licenseLink, linkFacts, masterLicenseLink, phoneLink } from './contact.js';
import { tradeById } from './data.js';
import { ownerPhoto } from './data/media.ts';
import { estimateMarkup } from './estimate.js';
import { FAQ } from './faq.js';
import { escapeHtml } from './html.js';
import { GoogleReviewsLink, GoogleReviewsSection, RealWorkGallery } from './media-sections.js';
import { serviceAreaIndexMarkup } from './service-areas.js';
import { serviceMapMarkup } from './service-map.js';

export const LAYOUTS = [
  { id: 'twodoors', label: '1. Two Doors ★', pack: 'final' },
  { id: 'rose', label: '2. Rose', pack: 'final' },
  { id: 'violet', label: '3. Violet', pack: 'final' },
  { id: 'steelblue', label: '4. Steel Blue', pack: 'final' },
  { id: 'voltage', label: '5. Voltage Yellow', pack: 'final' },
];

export function layoutById(id) {
  return LAYOUTS.find((layout) => layout.id === id) || LAYOUTS[0];
}

export function readLayoutFromLocation() {
  const hash = window.location.hash.replace(/^#/, '').toLowerCase();
  const match = hash.match(/(?:^|&)layout=([a-z]+)/);
  const id = match ? match[1] : '';
  return LAYOUTS.some((layout) => layout.id === id) ? id : 'twodoors';
}

export function writeLayoutToLocation(layoutId) {
  const url = new URL(window.location.href);
  url.hash = `layout=${layoutId}`;
  window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
}

export function layoutSwitcher(layoutId) {
  return `
    <nav class="layout-switcher" aria-label="Bento variations">
      ${LAYOUTS.map((layout) => `
        <button type="button" data-layout="${layout.id}" aria-pressed="${layout.id === layoutId ? 'true' : 'false'}">${layout.label}</button>
      `).join('')}
    </nav>
  `;
}

const FINAL_LOGOS = {
  'electric.png': [1440, 480],
  'construction.png': [1440, 480],
  'combined.png': [1600, 461],
};

export function finalLogoPlate(file, alt, extraClass = '', { lazy = false } = {}) {
  const [width, height] = FINAL_LOGOS[file];
  const priority = lazy ? 'loading="lazy" decoding="async"' : 'fetchpriority="high"';
  return `
    <div class="logo-crop logo-crop--final ${extraClass}">
      <img src="/logos/final/${file}" alt="${alt}" width="${width}" height="${height}" ${priority} />
    </div>
  `;
}

function facebookLink(trade) {
  return `<a href="${trade.facebook}" target="_blank" rel="noopener noreferrer">Facebook</a>`;
}

export function footerMarkup(viewId = 'both') {
  if (viewId === 'electric' || viewId === 'construction') {
    const trade = tradeById(viewId);
    return `
      <footer class="site-footer brand-footer brand-footer--trade">
        ${finalLogoPlate(`${trade.id}.png`, trade.logoAlt, 'logo-crop--footer', { lazy: true })}
        <p>${trade.name}, Coldspring, TX</p>
        ${trade.license ? `<p>Texas Electrical Contractor ${licenseLink()} · Master Electrician ${masterLicenseLink()}</p>` : ''}
        <p class="brand-footer__phones">${phoneLink(trade)}</p>
        <p class="contact-meta brand-footer__links">
          <a href="mailto:${trade.email}">${trade.email}</a>
          ${facebookLink(trade)}
          ${GoogleReviewsLink(trade.id)}
        </p>
        <a class="brand-footer__both" href="/" data-show-both>Both trades</a>
      </footer>
    `;
  }
  return `
    <footer class="site-footer brand-footer brand-footer--landing">
      <img class="landing-footer__logo" src="/logos/final/brightside-combined-footer-split.png" alt="Brightside Construction &amp; Electric · Building Your Future · Lighting the Way" width="2172" height="536" />
      <p>Coldspring, TX</p>
    </footer>
  `;
}

function mapCard(trade) {
  return `
    <section class="shop-band service-area bento-card reveal" id="service-area" aria-label="Service area">
      ${serviceMapMarkup(trade.id)}
    </section>
  `;
}

function estimateCard(trade) {
  return `<div class="bento-card bento-card--estimate reveal" id="estimate">${estimateMarkup(trade.id)}</div>`;
}

export function aboutUsMarkup() {
  const photo = ownerPhoto
    ? `
      <div class="about-us__photo">
        <img src="${escapeHtml(ownerPhoto.src)}" alt="${escapeHtml(ownerPhoto.alt)}" width="800" height="1000" loading="eager" decoding="async" />
      </div>
    `
    : '';
  return `
    <section class="about-us bento-card reveal${ownerPhoto ? ' about-us--has-photo' : ''}" id="about" aria-labelledby="about-title">
      ${photo}
      <div class="about-us__copy">
        <h2 id="about-title">About Brightside</h2>
        <p class="about-us__note">We're Nicole and Justin West. We run Brightside Electric LLC and Brightside Construction LLC, two connected businesses serving East Texas.</p>
        <p class="about-us__note">Justin started Brightside Electric LLC in 2020. He has more than 20 years of electrical experience and is a Master Electrician. Over those years, we heard from customers who had been scammed or left with bad work from other contractors.</p>
        <p class="about-us__note">I got tired of hearing those stories and said I wish we could get reliable contractors together. That's when the idea of Brightside Construction LLC came, and we started it together so people could get honest, trustworthy work.</p>
        <p class="about-us__note">We're a faith-based family with six kids, and we love the opportunity to fellowship with our customers. We want you to feel like you're working with people who care about your home and your business.</p>
        <p class="about-us__tagline">Lighting the Way · Building Your Future</p>
      </div>
    </section>
  `;
}

function landingHalf(trade) {
  const electric = trade.id === 'electric';
  const logo = electric ? 'brightside-electric-transparent.png' : 'brightside-construction-transparent.png';
  const line = electric
    ? 'East Texas Residential and Statewide Commercial Services'
    : 'East Texas Residential and Commercial Services';
  return `
    <section class="landing-half landing-half--${trade.id}" aria-labelledby="landing-title-${trade.id}">
      <h2 id="landing-title-${trade.id}" class="visually-hidden">${trade.name}</h2>
      <a class="landing-half__hit" href="/${trade.id}" data-open-trade="${trade.id}" aria-label="Enter ${trade.name.replace(' LLC', '')}"></a>
      <div class="landing-logo">
        <img class="landing-logo__img landing-logo__img--${trade.id}" src="/logos/final/${logo}" alt="${trade.logoAlt}" width="1440" height="480" fetchpriority="high" />
      </div>
      <p class="landing-line">${line}</p>
      <span class="landing-enter">Enter ${trade.name.replace(' LLC', '')} <span aria-hidden="true">→</span></span>
      <a class="landing-call" href="${trade.phoneTel}">Call ${trade.ownerFirst} <span class="phone">${trade.phoneDisplay}</span></a>
    </section>
  `;
}

function bothDoorsMarkup() {
  return `
    <div class="layout-mock layout-landing">
      <h1 class="visually-hidden">Brightside Electric &amp; Construction</h1>
      <div class="landing-stage" aria-label="Choose a company">
        ${landingHalf(tradeById('electric'))}
        ${landingHalf(tradeById('construction'))}
      </div>
      <div class="visually-hidden">${serviceAreaIndexMarkup(['electric', 'construction'].map(tradeById))}</div>
    </div>
  `;
}

function tradeTrust(trade) {
  if (trade.id === 'electric') {
    return `
      <div class="trade-identity__trust">
        <p>Licensed and insured</p>
        <p>Texas Electrical Contractor ${licenseLink()}</p>
        <p>Master Electrician ${masterLicenseLink()}</p>
        <p>East Texas residential</p>
        <p>Statewide commercial</p>
      </div>
    `;
  }
  return `
    <div class="trade-identity__trust">
      <p>Residential and commercial</p>
      <p>New construction and remodels</p>
      <p>East Texas and North Houston</p>
    </div>
  `;
}

function tradeIdentity(trade) {
  return `
    <section class="trade-identity door-card door-card--${trade.id}" aria-labelledby="trade-title">
      <div class="trade-identity__logo">
        ${finalLogoPlate(`${trade.id}.png`, trade.logoAlt)}
      </div>
      <div class="trade-identity__copy">
        <h1 id="trade-title">${trade.headline}</h1>
        <p class="door-card__credential">${trade.id === 'electric' ? 'Justin West, Texas Master Electrician' : 'Nicole West, owner'}</p>
        <div class="contact-rows">
          <p class="contact-rows__primary">
            ${phoneLink(trade)}${copyButton(trade.phoneDisplay, 'phone number')}
            <span class="contact-rows__sep" aria-hidden="true">·</span>
            ${facebookLink(trade)}${GoogleReviewsLink(trade.id)}
          </p>
          <p class="contact-rows__email"><a href="mailto:${trade.email}">${trade.email}</a>${copyButton(trade.email, 'email address')}</p>
        </div>
      </div>
      ${tradeTrust(trade)}
    </section>
  `;
}

function howJobMarkup(trade) {
  return `
    <section class="how-job reveal" id="how-job" aria-labelledby="how-job-title">
      <h2 id="how-job-title">How a job works</h2>
      <ol class="how-job__steps">
        <li>
          <h3>Tell us what you need</h3>
          <p>Fill out the estimate form, or call or text ${phoneLink(trade)}.</p>
        </li>
        <li>
          <h3>Talk through the job</h3>
          <p>${trade.ownerFirst} reads your request and calls you to talk about the work.</p>
        </li>
        <li>
          <h3>Schedule the work</h3>
          <p>If the job is a fit, we set a date with you.</p>
        </li>
      </ol>
    </section>
  `;
}

function faqMarkup(trade) {
  return `
    <section class="faq bento-card reveal" id="faq" aria-labelledby="faq-title">
      <h2 id="faq-title">Questions</h2>
      <div class="faq__list">
        ${FAQ[trade.id].map(([question, answer], index) => `
          <details class="faq__item"${index === 0 ? ' open' : ''}>
            <summary aria-expanded="${index === 0 ? 'true' : 'false'}">
              <span>${question}</span>
              <span class="faq__icon" aria-hidden="true"></span>
            </summary>
            <div class="drawer-panel faq__panel">
              <div class="drawer-body faq__answer">
                <p>${linkFacts(answer)}</p>
              </div>
            </div>
          </details>
        `).join('')}
      </div>
    </section>
  `;
}

function singleTradeMarkup(trade) {
  return `
    <div class="layout-mock layout-doors layout-doors--single">
      ${tradeIdentity(trade)}
      <div class="quote-split">
        ${estimateCard(trade)}
        ${mapCard(trade)}
      </div>
      ${RealWorkGallery(trade.id)}
      ${GoogleReviewsSection(trade.id)}
      ${howJobMarkup(trade)}
      ${faqMarkup(trade)}
    </div>
  `;
}

export function mockLayoutMarkup(layoutId, tradeId, view = tradeId) {
  if (view === 'both') return bothDoorsMarkup();
  return singleTradeMarkup(tradeById(tradeId));
}
