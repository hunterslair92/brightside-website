import { copyText } from './clipboard.js';
import { callActionLabel, headerCallLabel } from './contact.js';
import { tradeById } from './data.js';
import { bindEstimate } from './estimate.js';
import { aboutUsMarkup, footerMarkup, mockLayoutMarkup } from './layouts.js';
import { VIEW_META } from './meta.js';
import { bindRovingKeys, prefersReducedMotion } from './motion.js';
import { scrollToId, settleEstimateScroll } from './scroll.js';
import { mountServiceMap, unmountServiceMap } from './service-map.js';

let mobileBarObserver = null;
let mobileBarRoot = null;
let revealObserver = null;
let activeLayout = 'voltage';
let activeView = 'both';
let slideTimer = 0;

function brandMarkup(both, trade) {
  if (both) return 'Brightside Electric &amp; Construction';
  const short = trade.id === 'electric' ? 'Brightside Electric' : 'Brightside Construction';
  return `<span class="site-brand__full">${trade.name}</span><span class="site-brand__short">${short}</span>`;
}

function tradeSwitch(viewId) {
  return `
    <div class="trade-switch" role="radiogroup" aria-label="Choose electric or construction">
      <span class="trade-switch__thumb" aria-hidden="true"></span>
      <button type="button" role="radio" data-trade="electric" aria-checked="${viewId === 'electric'}">Electric</button>
      <button type="button" role="radio" data-trade="construction" aria-checked="${viewId === 'construction'}">Construction</button>
    </div>
  `;
}

function pageMarkup(trade, layoutId, viewId = activeView) {
  return mockLayoutMarkup(layoutId, trade.id, viewId);
}

export function renderSite(viewId, layoutId = activeLayout) {
  const both = viewId === 'both';
  const trade = tradeById(both ? 'electric' : viewId);
  return `
    <div class="site" data-trade="${trade.id}" data-view="${both ? 'both' : trade.id}" data-layout="${layoutId}">
      <div class="site-layer site-layer--electric" aria-hidden="true"></div>
      <div class="site-layer site-layer--construction" aria-hidden="true"></div>
      <div class="site-grid" aria-hidden="true"></div>
      <div class="site-spot site-spot--electric" aria-hidden="true"></div>
      <div class="site-spot site-spot--construction" aria-hidden="true"></div>
      <header class="site-header">
        ${both ? `
        <div class="site-header__lead">
          <a class="site-brand" href="/" data-show-both data-brand>${brandMarkup(both, trade)}</a>
          <span class="header-place-inline">Coldspring, TX</span>
        </div>` : ''}
        ${both ? '' : tradeSwitch(trade.id)}
        <span class="header-place" data-header-place>Coldspring, TX</span>
        <a class="site-header__call" href="${trade.phoneTel}" data-header-call aria-label="Call ${trade.phoneDisplay}">${headerCallLabel(trade)}</a>
        <span class="scroll-progress" data-scroll-progress aria-hidden="true"><span class="scroll-progress__bar"></span></span>
      </header>
      <main id="main" class="slide-stage" data-slide-stage>
        ${pageMarkup(trade, layoutId, both ? 'both' : trade.id)}
      </main>
      ${aboutUsMarkup()}
      ${footerMarkup(both ? 'both' : trade.id)}
      <div class="mobile-bar" data-mobile-bar aria-hidden="true" inert>
        <a class="btn btn--solid btn--contact" href="${trade.phoneTel}" data-mobile-call aria-label="Call ${trade.phoneDisplay}">${callActionLabel()}</a>
        <a class="btn btn--ghost" href="#estimate">Free estimate</a>
      </div>
    </div>
  `;
}

function readTradeFromLocation() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (path === '/electric' || path.endsWith('/electric')) return 'electric';
  if (path === '/construction' || path.endsWith('/construction')) return 'construction';
  const params = new URLSearchParams(window.location.search);
  const queryTrade = (params.get('trade') || '').toLowerCase();
  if (queryTrade === 'electric' || queryTrade === 'construction') return queryTrade;
  const hash = window.location.hash.replace(/^#/, '').toLowerCase();
  if (hash === 'electric' || hash === 'construction') return hash;
  return 'both';
}

function writeTradeToLocation(viewId, hash = '') {
  const path = viewId === 'electric' || viewId === 'construction' ? `/${viewId}` : '/';
  const nextHash = hash ? `#${hash}` : '';
  window.history.replaceState(null, '', `${path}${nextHash}`);
}

function observeReveals(root) {
  if (revealObserver) revealObserver.disconnect();
  revealObserver = null;
  root.querySelectorAll('.reveal, .estimate, .how-job, .faq, .shop-band, .about-us, .bento-card--estimate').forEach((node) => {
    node.classList.add('is-in');
    node.style.opacity = '1';
    node.style.transform = 'none';
    node.style.willChange = '';
  });
}

/*
 * The open attribute alone decides whether a drawer shows its content. The animation only plays on
 * top, so a missed event can never leave a drawer open and blank.
 */
const drawerAnimations = new WeakMap();

function syncEstimateDrawerLabel(details) {
  if (!details.classList.contains('estimate-details-drawer')) return;
  const summary = details.querySelector('summary');
  const open = summary.getAttribute('aria-expanded') === 'true';
  summary.textContent = open ? 'Hide specific job details −' : 'Add specific job details +';
}

function setDrawerOpen(details, open) {
  const panel = details.querySelector('.drawer-panel');
  details.querySelector('summary').setAttribute('aria-expanded', String(open));
  syncEstimateDrawerLabel(details);
  const startHeight = details.open ? panel.offsetHeight : 0;
  drawerAnimations.get(details)?.cancel();
  if (prefersReducedMotion() || !panel.animate) {
    details.open = open;
    return;
  }
  details.open = true;
  const animation = panel.animate(
    [
      { height: `${startHeight}px`, opacity: open ? 0.2 : 1, overflow: 'hidden' },
      { height: open ? `${panel.offsetHeight}px` : '0px', opacity: open ? 1 : 0, overflow: 'hidden' },
    ],
    { duration: 280, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
  );
  drawerAnimations.set(details, animation);
  animation.onfinish = () => {
    details.open = open;
    drawerAnimations.delete(details);
  };
}

function bindDrawers(scope) {
  scope.querySelectorAll('details').forEach((details) => {
    const summary = details.querySelector('summary');
    summary.addEventListener('click', (event) => {
      event.preventDefault();
      setDrawerOpen(details, summary.getAttribute('aria-expanded') !== 'true');
    });
  });
}

function visibleHeight(node) {
  if (!node) return 0;
  const rect = node.getBoundingClientRect();
  return Math.max(0, Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0));
}

function estimateFieldFocused(root) {
  const active = document.activeElement;
  if (!active || !root.contains(active)) return false;
  return Boolean(active.closest('#estimate') && active.matches('input, textarea, select'));
}

function updateMobileBar(root) {
  const bar = root.querySelector('[data-mobile-bar]');
  if (!bar) return;
  const both = root.querySelector('.site')?.dataset.view === 'both';
  const compact = window.matchMedia('(max-width: 767px)').matches;
  const footerVisible = visibleHeight(root.querySelector('.site-footer')) >= 24;
  const estimateVisible = visibleHeight(root.querySelector('#estimate')) > 0;
  const show = !both && compact && !footerVisible && !estimateVisible && !estimateFieldFocused(root);
  bar.classList.toggle('is-visible', show);
  bar.inert = !show;
  bar.setAttribute('aria-hidden', show ? 'false' : 'true');
}

function observeMobileBar(root) {
  const bar = root.querySelector('[data-mobile-bar]');
  if (!bar) return;
  mobileBarRoot = root;
  if (mobileBarObserver) mobileBarObserver.disconnect();
  mobileBarObserver = new IntersectionObserver(
    () => updateMobileBar(root),
    { threshold: 0 },
  );
  ['.site-footer', '#main', '.about-us', '#estimate'].forEach((selector) => {
    const node = root.querySelector(selector);
    if (node) mobileBarObserver.observe(node);
  });
  if (!root.dataset.mobileResizeBound) {
    root.dataset.mobileResizeBound = 'true';
    window.addEventListener('resize', () => {
      if (mobileBarRoot) updateMobileBar(mobileBarRoot);
    });
    window.addEventListener('scroll', () => {
      if (mobileBarRoot) updateMobileBar(mobileBarRoot);
    }, { passive: true });
    root.addEventListener('focusin', () => {
      if (mobileBarRoot) updateMobileBar(mobileBarRoot);
    });
    root.addEventListener('focusout', () => {
      window.setTimeout(() => {
        if (mobileBarRoot) updateMobileBar(mobileBarRoot);
      }, 0);
    });
  }
  updateMobileBar(root);
}

async function handleCopy(button) {
  const status = button.parentElement.querySelector('[data-copy-status]');
  const copied = await copyText(button.dataset.copy);
  status.textContent = copied ? 'Copied' : 'Copy failed';
  window.clearTimeout(Number(button.dataset.timer));
  button.dataset.timer = String(window.setTimeout(() => {
    status.textContent = '';
  }, 2000));
}

function bindCopyButtons(scope) {
  scope.querySelectorAll('[data-copy]').forEach((button) => {
    button.addEventListener('click', () => handleCopy(button));
  });
}

/* Binds freshly painted page content. Call it once per paint. */
function bindPage(root, scope) {
  if (activeView !== 'both') {
    bindEstimate(scope);
  }
  bindTradeView(root, scope);
  bindCopyButtons(scope);
  bindDrawers(scope);
  observeReveals(root);
  observeMobileBar(root);
}

function refreshMap(root) {
  if (activeView === 'both') unmountServiceMap();
  else mountServiceMap(root, activeView);
}

function slidePanel(name) {
  const panel = document.createElement('div');
  panel.className = `slide-panel is-${name}`;
  panel.setAttribute(`data-slide-${name}`, '');
  return panel;
}

function settleSlide(root) {
  const stage = root.querySelector('[data-slide-stage]');
  const incoming = stage.querySelector('[data-slide-in]');
  // Move the live nodes instead of copying their HTML. Copies lose listeners and typed text.
  if (incoming) stage.replaceChildren(...incoming.childNodes);
  stage.classList.remove('is-sliding', 'is-to-construction', 'is-to-electric');
  root.querySelector('.site').classList.remove('is-sweep-right', 'is-sweep-left');
  observeMobileBar(root);
  refreshMap(root);
}

function paintPage(root, { slide = '', scrollTo = '' } = {}) {
  const trade = tradeById(activeView === 'both' ? 'electric' : activeView);
  const site = root.querySelector('.site');
  const main = root.querySelector('#main');
  root.querySelector('.brand-footer').outerHTML = footerMarkup(activeView);
  syncAbout(root);
  syncHeaderLead(root);
  syncTradeSwitch(root);
  bindShowBoth(root);

  window.clearTimeout(slideTimer);
  if (main.querySelector('[data-slide-in]')) settleSlide(root);

  if (!slide || prefersReducedMotion()) {
    main.innerHTML = pageMarkup(trade, activeLayout, activeView);
    bindPage(root, main);
    refreshMap(root);
    if (scrollTo) window.requestAnimationFrame(() => scrollToId(scrollTo));
    return;
  }

  const outgoing = slidePanel('out');
  outgoing.inert = true;
  outgoing.append(...main.childNodes);
  outgoing.querySelectorAll('[id]').forEach((node) => node.removeAttribute('id'));
  outgoing.querySelectorAll('[data-map-leaflet]').forEach((node) => node.removeAttribute('data-map-leaflet'));
  const incoming = slidePanel('in');
  incoming.innerHTML = pageMarkup(trade, activeLayout, activeView);
  main.replaceChildren(outgoing, incoming);
  void main.offsetWidth;
  main.classList.add('is-sliding', slide === 'right' ? 'is-to-construction' : 'is-to-electric');
  site.classList.add(slide === 'right' ? 'is-sweep-right' : 'is-sweep-left');
  bindPage(root, incoming);
  slideTimer = window.setTimeout(() => {
    settleSlide(root);
    if (scrollTo) scrollToId(scrollTo);
  }, 540);
}

function applyChrome(viewId) {
  const color = VIEW_META[viewId].themeColor;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color);
  document.documentElement.style.colorScheme = 'dark';
  document.body.style.background = color;
}

let progressTicking = false;

function updateScrollProgress(root) {
  const bar = root.querySelector('[data-scroll-progress] .scroll-progress__bar');
  const site = root.querySelector('.site');
  if (!bar || !site) return;
  const trade = site.dataset.view !== 'both';
  site.classList.toggle('has-scroll-progress', trade);
  if (!trade) {
    bar.style.transform = 'scaleX(0)';
    return;
  }
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const progress = Math.min(1, Math.max(0, window.scrollY / max));
  bar.style.transform = `scaleX(${progress})`;
}

function bindScrollProgress(root) {
  updateScrollProgress(root);
  if (root.dataset.progressBound === 'true') return;
  root.dataset.progressBound = 'true';
  window.addEventListener('scroll', () => {
    if (progressTicking) return;
    progressTicking = true;
    window.requestAnimationFrame(() => {
      progressTicking = false;
      updateScrollProgress(root);
    });
  }, { passive: true });
}

function syncAbout(root) {
  const existing = root.querySelector('.about-us');
  if (!existing) {
    root.querySelector('.brand-footer')?.insertAdjacentHTML('beforebegin', aboutUsMarkup());
    observeReveals(root);
  }
}

function syncHeaderLead(root) {
  const header = root.querySelector('.site-header');
  if (!header) return;
  const existing = header.querySelector('.site-header__lead');
  if (activeView === 'both') {
    if (existing) return;
    const trade = tradeById('electric');
    header.insertAdjacentHTML('afterbegin', `
      <div class="site-header__lead">
        <a class="site-brand" href="/" data-show-both data-brand>${brandMarkup(true, trade)}</a>
        <span class="header-place-inline">Coldspring, TX</span>
      </div>`);
    return;
  }
  existing?.remove();
}

function syncTradeSwitch(root) {
  const header = root.querySelector('.site-header');
  const existing = header?.querySelector('.trade-switch');
  if (activeView === 'both') {
    existing?.remove();
    return;
  }
  if (!existing && header) {
    header.querySelector('[data-header-place]')?.insertAdjacentHTML('beforebegin', tradeSwitch(activeView));
    bindRovingKeys(header.querySelector('.trade-switch'), '[role="radio"]');
    header.querySelectorAll('.trade-switch [data-trade]').forEach((button) => {
      button.addEventListener('click', () => {
        if (activeView === button.dataset.trade) return;
        applyTrade(root, button.dataset.trade, { scrollTop: true });
      });
    });
  }
}

function syncTradeChrome(root, viewId) {
  const both = viewId === 'both';
  const trade = tradeById(both ? 'electric' : viewId);
  const site = root.querySelector('.site');
  site.dataset.view = both ? 'both' : trade.id;
  site.dataset.trade = trade.id;
  document.body.dataset.trade = trade.id;
  root.querySelectorAll('.trade-switch [data-trade]').forEach((button) => {
    const selected = !both && button.dataset.trade === trade.id;
    button.setAttribute('aria-checked', selected ? 'true' : 'false');
    button.removeAttribute('aria-pressed');
    button.removeAttribute('aria-current');
    if (both && document.activeElement === button) button.blur();
  });
  root.querySelectorAll('[data-show-both].both-reset').forEach((button) => {
    button.hidden = both;
    button.removeAttribute('aria-pressed');
    button.removeAttribute('aria-current');
  });
  const brand = root.querySelector('[data-brand]');
  if (brand) brand.innerHTML = brandMarkup(both, trade);
  const headerCall = root.querySelector('[data-header-call]');
  if (headerCall) {
    headerCall.href = trade.phoneTel;
    headerCall.setAttribute('aria-label', `Call ${trade.phoneDisplay}`);
    headerCall.innerHTML = headerCallLabel(trade);
  }
  const mobileCall = root.querySelector('[data-mobile-call]');
  if (mobileCall) {
    mobileCall.href = trade.phoneTel;
    mobileCall.setAttribute('aria-label', `Call ${trade.phoneDisplay}`);
    mobileCall.innerHTML = callActionLabel();
  }
  const meta = VIEW_META[both ? 'both' : trade.id];
  document.title = meta.title;
  const setMeta = (selector, value) => {
    const node = document.querySelector(selector);
    if (node) node.setAttribute('content', value);
  };
  setMeta('meta[name="description"]', meta.description);
  setMeta('meta[property="og:title"]', meta.title);
  setMeta('meta[property="og:description"]', meta.description);
  setMeta('meta[property="og:url"]', meta.canonical);
  setMeta('meta[property="og:image"]', meta.image);
  setMeta('meta[property="og:image:alt"]', meta.imageAlt);
  setMeta('meta[name="twitter:title"]', meta.title);
  setMeta('meta[name="twitter:description"]', meta.description);
  setMeta('meta[name="twitter:image"]', meta.image);
  setMeta('meta[name="twitter:image:alt"]', meta.imageAlt);
  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical) canonical.setAttribute('href', meta.canonical);
}

function applyTrade(root, tradeId, { updateUrl = true, scrollTop = false, scrollTo = '' } = {}) {
  const previous = activeView;
  const direction = tradeId === 'construction' || (tradeId === 'both' && previous === 'construction') ? 'right' : 'left';
  activeView = tradeId;
  syncTradeChrome(root, tradeId);
  const fromLanding = previous === 'both' && tradeId !== 'both';
  const slide = previous === tradeId || fromLanding ? '' : direction;
  root.querySelector('.site')?.classList.toggle('is-rising', fromLanding && !prefersReducedMotion());
  paintPage(root, { slide, scrollTo });
  applyChrome(tradeId);
  if (updateUrl) writeTradeToLocation(tradeId, scrollTo === 'estimate' ? 'estimate' : '');
  if (scrollTop && !scrollTo) window.scrollTo(0, 0);
  updateScrollProgress(root);
  if (fromLanding) {
    window.setTimeout(() => root.querySelector('.site')?.classList.remove('is-rising'), 700);
  }
}

function bindShowBoth(root) {
  root.querySelectorAll('[data-show-both]').forEach((control) => {
    if (control.dataset.bothBound === 'true') return;
    control.dataset.bothBound = 'true';
    control.addEventListener('click', (event) => {
      event.preventDefault();
      showBoth(root);
    });
  });
}

function showBoth(root, { updateUrl = true } = {}) {
  if (activeView === 'both') return;
  applyTrade(root, 'both', { updateUrl, scrollTop: true });
}

function bindTradeView(root, scope) {
  scope.querySelectorAll('[data-view-services]').forEach((button) => {
    button.addEventListener('click', () => {
      applyTrade(root, button.dataset.viewServices, { scrollTo: 'estimate' });
    });
  });

  scope.querySelectorAll('[data-open-trade]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      applyTrade(root, link.dataset.openTrade, { scrollTop: true });
    });
  });

  scope.querySelectorAll('[data-door]').forEach((card) => {
    card.addEventListener('click', (event) => {
      if (event.target.closest('a, button')) return;
      applyTrade(root, card.dataset.door, { scrollTop: true });
    });
  });
}

export function mountSite(root) {
  const viewId = readTradeFromLocation();
  activeView = viewId;
  activeLayout = 'voltage';
  root.innerHTML = renderSite(viewId, activeLayout);
  syncTradeChrome(root, viewId);
  applyChrome(viewId);

  bindRovingKeys(root.querySelector('.trade-switch'), '[role="radio"]');
  root.querySelectorAll('.trade-switch [data-trade]').forEach((button) => {
    button.addEventListener('click', () => {
      if (activeView === button.dataset.trade) return;
      applyTrade(root, button.dataset.trade, { scrollTop: true });
    });
  });
  bindShowBoth(root);
  bindPage(root, root.querySelector('#main'));
  refreshMap(root);

  writeTradeToLocation(viewId, window.location.hash === '#estimate' ? 'estimate' : '');
  bindScrollProgress(root);

  const syncFromLocation = () => {
    const nextTrade = readTradeFromLocation();
    if (nextTrade !== activeView) {
      applyTrade(root, nextTrade, { updateUrl: false });
    }
    if (window.location.hash === '#estimate') settleEstimateScroll();
  };

  window.addEventListener('popstate', syncFromLocation);
  window.addEventListener('hashchange', syncFromLocation);

  const hash = window.location.hash.replace(/^#/, '');
  if (hash === 'estimate') settleEstimateScroll();
  else if (hash && hash !== 'electric' && hash !== 'construction' && !hash.startsWith('layout=')) scrollToId(hash);
}
