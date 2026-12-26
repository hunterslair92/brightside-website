import { copyText } from './clipboard.js';
import { callActionLabel, textActionLabel } from './contact.js';
import { tradeById } from './data.js';
import { escapeHtml } from './html.js';
import { prefersReducedMotion } from './motion.js';
import { bindPhotos, countPhotos, photoFieldMarkup, photosFor } from './photos.js';

const PHONE_RE = /^[\d\s()+.-]{7,}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const CALLBACK_WINDOWS = ['Morning', 'Afternoon', 'Any time'];

/*
 * What the visitor typed, kept in memory for this tab only. Contact details follow them between
 * companies. Services, notes, and photos belong to one company's request.
 */
const contactDraft = { name: '', phone: '', email: '', area: '', callback: 'Any time' };
const jobDrafts = {
  electric: { services: [], details: '' },
  construction: { services: [], details: '' },
};

function bubbleButtons(names) {
  return names.map((name) => {
    const label = escapeHtml(name);
    return `<button class="estimate-bubble" type="button" data-estimate-bubble="${label}" aria-pressed="false">${label}</button>`;
  }).join('');
}

function estimateContactActions(trade) {
  return `
    <a class="btn btn--ghost btn--contact" href="${trade.phoneTel}" aria-label="Call ${trade.phoneDisplay}">${callActionLabel()}</a>
    <a class="btn btn--ghost btn--contact" href="${trade.smsTel}" aria-label="Text ${trade.phoneDisplay}">${textActionLabel()}</a>
  `;
}

export function estimateMarkup(tradeId) {
  const trade = tradeById(tradeId);
  return `
    <section class="estimate" aria-labelledby="estimate-title">
      <div class="estimate__intro">
        <h2 id="estimate-title">Request a free estimate</h2>
      </div>
      <form class="estimate-form" data-estimate-form data-estimate-trade="${trade.id}" novalidate>
        <div class="estimate-fields" data-estimate-fields>
          <div class="estimate-bubbles">
            <p class="estimate-bubbles__label" id="estimate-services-label">Services</p>
            <div class="bubble-row" role="group" aria-labelledby="estimate-services-label" aria-describedby="estimate-services-error" data-estimate-services>
              ${bubbleButtons(trade.services)}
            </div>
            <details class="estimate-details-drawer">
              <summary aria-expanded="false">Add specific job details +</summary>
              <div class="drawer-panel">
                <div class="drawer-body">
                  <p class="estimate-bubbles__label" id="estimate-extras-label">${trade.extrasLabel}</p>
                  <div class="bubble-row" role="group" aria-labelledby="estimate-extras-label">
                    ${bubbleButtons(trade.extras)}
                  </div>
                </div>
              </div>
            </details>
          </div>
          <div class="estimate-picked" data-estimate-picked hidden>
            <div class="estimate-picked__chips" data-estimate-picked-list></div>
            <p class="estimate-picked__count" data-estimate-count>0 selected</p>
            <button class="estimate-clear" type="button" data-estimate-clear>Clear</button>
          </div>
          <p class="field-error" id="estimate-services-error" data-error-for="services"></p>

          <div class="estimate-form__grid">
            <div class="field">
              <label for="estimate-name">Name</label>
              <input id="estimate-name" name="name" type="text" autocomplete="name" required maxlength="80" aria-describedby="estimate-name-error" />
              <p class="field-error" id="estimate-name-error" data-error-for="name"></p>
            </div>
            <div class="field">
              <label for="estimate-phone">Phone</label>
              <input id="estimate-phone" name="phone" type="tel" autocomplete="tel" required maxlength="24" aria-describedby="estimate-phone-error" />
              <p class="field-error" id="estimate-phone-error" data-error-for="phone"></p>
            </div>
            <div class="field">
              <label for="estimate-email">Email (optional)</label>
              <input id="estimate-email" name="email" type="email" autocomplete="email" maxlength="120" aria-describedby="estimate-email-error" />
              <p class="field-error" id="estimate-email-error" data-error-for="email"></p>
            </div>
            <div class="field">
              <label for="estimate-area">Town or ZIP (optional)</label>
              <input id="estimate-area" name="area" type="text" autocomplete="postal-code" maxlength="80" />
            </div>
            <fieldset class="callback field--full">
              <legend>Best time to call you back</legend>
              <div class="callback__options">
                ${CALLBACK_WINDOWS.map((label) => `
                  <label class="callback__option">
                    <input class="visually-hidden" type="radio" name="callback" value="${label}" />
                    <span>${label}</span>
                  </label>
                `).join('')}
              </div>
            </fieldset>
            <div class="field field--full">
              <label for="estimate-details">Project notes (optional)</label>
              <textarea id="estimate-details" name="details" rows="3" maxlength="1200"></textarea>
            </div>
          </div>
          ${photoFieldMarkup(trade.id)}

          <div class="estimate-submit-row">
            <button class="btn btn--solid" type="submit">Request a free estimate</button>
            ${estimateContactActions(trade)}
          </div>
        </div>
        <div class="estimate-done" data-estimate-done hidden></div>
        <p class="estimate-status" data-estimate-status role="status" aria-live="polite"></p>
      </form>
    </section>
  `;
}

function formTrade(form) {
  return tradeById(form.dataset.estimateTrade);
}

function bubbles(form) {
  return [...form.querySelectorAll('[data-estimate-bubble]')];
}

function selectedServices(form) {
  return bubbles(form)
    .filter((button) => button.getAttribute('aria-pressed') === 'true')
    .map((button) => button.dataset.estimateBubble);
}

function readForm(form) {
  const data = new FormData(form);
  const read = (name) => String(data.get(name) || '').trim();
  return {
    trade: formTrade(form),
    services: selectedServices(form),
    name: read('name'),
    phone: read('phone'),
    email: read('email'),
    area: read('area'),
    details: read('details'),
    callback: read('callback') || 'Any time',
    photos: photosFor(formTrade(form).id),
  };
}

function saveDraft(form) {
  const data = new FormData(form);
  Object.keys(contactDraft).forEach((name) => {
    contactDraft[name] = String(data.get(name) || '');
  });
  Object.assign(jobDrafts[formTrade(form).id], {
    services: selectedServices(form),
    details: String(data.get('details') || ''),
  });
}

function restoreDraft(form) {
  const job = jobDrafts[formTrade(form).id];
  ['name', 'phone', 'email', 'area'].forEach((name) => {
    form.elements[name].value = contactDraft[name];
  });
  form.elements.details.value = job.details;
  form.querySelectorAll('[name="callback"]').forEach((radio) => {
    radio.checked = radio.value === contactDraft.callback;
  });
  bubbles(form).forEach((button) => {
    button.setAttribute('aria-pressed', String(job.services.includes(button.dataset.estimateBubble)));
  });
}

function setError(form, name, message) {
  const slot = form.querySelector(`[data-error-for="${name}"]`);
  if (slot) slot.textContent = message;
  if (name === 'services') return;
  const field = form.elements[name];
  if (message) field.setAttribute('aria-invalid', 'true');
  else field.removeAttribute('aria-invalid');
}

function popBubble(button) {
  if (prefersReducedMotion()) return;
  button.classList.remove('is-pop');
  void button.offsetWidth;
  button.classList.add('is-pop');
}

function syncPicked(form) {
  const selected = selectedServices(form);
  const list = form.querySelector('[data-estimate-picked-list]');
  form.querySelector('[data-estimate-picked]').hidden = selected.length === 0;
  form.querySelector('[data-estimate-count]').textContent = `${selected.length} selected`;
  const existing = new Map(
    [...list.querySelectorAll('[data-estimate-remove]')].map((chip) => [chip.dataset.estimateRemove, chip]),
  );
  list.replaceChildren(...selected.map((name) => {
    if (existing.has(name)) return existing.get(name);
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'estimate-chip';
    chip.dataset.estimateRemove = name;
    chip.setAttribute('aria-label', `Remove ${name}`);
    chip.innerHTML = `<span>${escapeHtml(name)}</span><span class="estimate-chip__x" aria-hidden="true">×</span>`;
    if (!prefersReducedMotion()) {
      chip.classList.add('is-entering');
      requestAnimationFrame(() => {
        requestAnimationFrame(() => chip.classList.remove('is-entering'));
      });
    }
    return chip;
  }));
}

function projectSummary(request) {
  return [
    `Company: ${request.trade.name}`,
    `Services: ${request.services.join(', ')}`,
    `Name: ${request.name}`,
    `Phone: ${request.phone}`,
    `Best time to call: ${request.callback}`,
    request.email ? `Email: ${request.email}` : '',
    request.area ? `Town or ZIP: ${request.area}` : '',
    request.details ? `Project notes: ${request.details}` : '',
    request.photos.length ? `Photos: ${request.photos.length}` : '',
  ].filter(Boolean).join('\r\n');
}

function mailtoHref(request) {
  const subject = `Free estimate for ${request.trade.name}`;
  return `mailto:${request.trade.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(projectSummary(request))}`;
}

function smsHref(request) {
  // "?&body=" is the form that both iPhone and Android messaging apps read.
  return `${request.trade.smsTel}?&body=${encodeURIComponent(projectSummary(request))}`;
}

function shareData(request) {
  const data = {
    title: `Free estimate for ${request.trade.name}`,
    text: projectSummary(request),
    files: request.photos.map((photo) => photo.file),
  };
  return request.photos.length && navigator.canShare?.(data) ? data : null;
}

function doneMarkup(request) {
  const { trade, services, callback, photos } = request;
  const owner = trade.ownerFirst;
  const count = countPhotos(photos.length);
  const photoNote = shareData(request)
    ? `<p>Tap Share with photos to send your ${count} too.</p>`
    : `<p>Add your ${count} to the message yourself. This page can't attach photos for you.</p>`;
  return `
    <h3 tabindex="-1" data-done-title>Your request is ready to send</h3>
    <p>Send it to ${owner} by email or text, and we will call you to talk about the job.</p>
    <dl class="estimate-done__facts">
      <div>
        <dt>Services</dt>
        <dd data-done-services>${services.map(escapeHtml).join(', ')}</dd>
      </div>
      <div>
        <dt>Best time to call</dt>
        <dd data-done-callback>${escapeHtml(callback)}</dd>
      </div>
      ${photos.length ? `
        <div>
          <dt>Photos</dt>
          <dd data-done-photos>${count}</dd>
        </div>
      ` : ''}
    </dl>
    ${photos.length ? photoNote : ''}
    <div class="estimate-done__send">
      <a class="btn btn--solid" data-estimate-mail href="${escapeHtml(mailtoHref(request))}">Email</a>
      <button class="btn btn--ghost" type="button" data-estimate-copy>Copy request</button>
      ${photos.length && shareData(request) ? '<button class="btn btn--ghost" type="button" data-estimate-share>Share with photos</button>' : ''}
    </div>
    <div class="estimate-done__urgent">
      <p>Need help now? Call or text ${owner}.</p>
      <div>
        <a class="btn btn--ghost btn--contact" data-estimate-call href="${trade.phoneTel}" aria-label="Call ${trade.phoneDisplay}">${callActionLabel()}</a>
        <a class="btn btn--ghost btn--contact" data-estimate-text href="${escapeHtml(smsHref(request))}" aria-label="Text ${trade.phoneDisplay}">${textActionLabel()}</a>
      </div>
    </div>
    <button class="estimate-clear" type="button" data-estimate-edit>Edit request</button>
  `;
}

function validate(form) {
  const { services, name, phone, email } = readForm(form);
  const errors = {
    services: services.length ? '' : 'Pick at least one service.',
    name: name.length >= 2 ? '' : 'Enter your name.',
    phone: PHONE_RE.test(phone) ? '' : 'Enter a phone number we can call.',
    email: !email || EMAIL_RE.test(email) ? '' : 'Enter an email address, or leave it blank.',
  };
  Object.entries(errors).forEach(([field, message]) => setError(form, field, message));
  return Object.keys(errors).find((field) => errors[field]) || '';
}

function setDone(form, done) {
  form.querySelector('[data-estimate-fields]').hidden = done;
  form.querySelector('[data-estimate-done]').hidden = !done;
}

function showDone(form) {
  const request = readForm(form);
  const panel = form.querySelector('[data-estimate-done]');
  const status = form.querySelector('[data-estimate-status]');
  panel.innerHTML = doneMarkup(request);
  setDone(form, true);
  status.classList.add('visually-hidden');
  status.textContent = `Request ready for ${request.trade.ownerFirst}. ${request.services.length} selected. Best time to call: ${request.callback}.`;

  const title = panel.querySelector('[data-done-title]');
  title.focus({ preventScroll: true });
  const headerBottom = document.querySelector('.site-header')?.getBoundingClientRect().bottom || 0;
  const { top, bottom } = title.getBoundingClientRect();
  if (top < headerBottom || bottom > window.innerHeight) {
    form.closest('#estimate')?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  }

  panel.querySelector('[data-estimate-edit]').addEventListener('click', () => {
    setDone(form, false);
    status.textContent = '';
    form.querySelector('[data-estimate-bubble]').focus();
  });
  const copy = panel.querySelector('[data-estimate-copy]');
  copy.addEventListener('click', async () => {
    const copied = await copyText(projectSummary(request));
    copy.textContent = copied ? 'Copied' : 'Copy failed';
    status.textContent = copied ? 'Request copied.' : 'Copy failed.';
    window.setTimeout(() => {
      copy.textContent = 'Copy request';
    }, 1600);
  });
  panel.querySelector('[data-estimate-share]')?.addEventListener('click', async () => {
    try {
      await navigator.share(shareData(request));
    } catch {
      // The visitor closed the share sheet. Email, text, and call are still on screen.
    }
  });
}

export function bindEstimate(scope) {
  const form = scope.querySelector('[data-estimate-form]');
  if (!form) return;
  restoreDraft(form);
  syncPicked(form);
  bindPhotos(form, formTrade(form).id);

  const pickedChanged = () => {
    saveDraft(form);
    syncPicked(form);
    if (selectedServices(form).length) setError(form, 'services', '');
  };

  form.addEventListener('input', () => saveDraft(form));
  form.addEventListener('change', () => saveDraft(form));

  bubbles(form).forEach((button) => {
    button.addEventListener('click', () => {
      button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
      popBubble(button);
      pickedChanged();
    });
    button.addEventListener('animationend', () => button.classList.remove('is-pop'));
  });

  form.querySelector('[data-estimate-clear]').addEventListener('click', () => {
    bubbles(form).forEach((button) => button.setAttribute('aria-pressed', 'false'));
    pickedChanged();
    form.querySelector('[data-estimate-bubble]').focus();
  });

  form.querySelector('[data-estimate-picked-list]').addEventListener('click', (event) => {
    const chip = event.target.closest('[data-estimate-remove]');
    if (!chip) return;
    const button = bubbles(form).find((item) => item.dataset.estimateBubble === chip.dataset.estimateRemove);
    button.setAttribute('aria-pressed', 'false');
    pickedChanged();
    const next = form.querySelector('[data-estimate-remove]');
    if (next) next.focus();
    else form.querySelector('[data-estimate-bubble]').focus();
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const status = form.querySelector('[data-estimate-status]');
    const invalid = validate(form);
    if (invalid) {
      status.classList.remove('visually-hidden');
      status.textContent = 'Check the marked fields, then try again.';
      if (invalid === 'services') form.querySelector('[data-estimate-bubble]').focus();
      else form.elements[invalid].focus();
      return;
    }
    showDone(form);
  });
}
