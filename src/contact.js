import { CONSTRUCTION, ELECTRIC } from './data.js';
import { escapeHtml } from './html.js';
import { icon } from './icons.js';

const LICENSE_URL = 'https://www.tdlr.texas.gov/LicenseSearch/';

export function licenseLink() {
  return `<a class="license" href="${LICENSE_URL}" target="_blank" rel="noopener noreferrer" aria-label="Verify ${ELECTRIC.licenseLabel} license ${ELECTRIC.license} on TDLR">${ELECTRIC.license}</a>`;
}

export function masterLicenseLink() {
  return `<a class="license" href="${LICENSE_URL}" target="_blank" rel="noopener noreferrer" aria-label="Verify ${ELECTRIC.masterLicenseLabel} license ${ELECTRIC.masterLicense} on TDLR">${ELECTRIC.masterLicense}</a>`;
}

export function phoneLink(trade) {
  return `<a class="phone" href="${trade.phoneTel}">${trade.phoneDisplay}</a>`;
}

/* Turns the license number and both phone numbers in plain copy into links that never split at a hyphen. */
export function linkFacts(text) {
  return escapeHtml(text)
    .replaceAll(ELECTRIC.license, licenseLink())
    .replaceAll(ELECTRIC.masterLicense, masterLicenseLink())
    .replaceAll(ELECTRIC.phoneDisplay, phoneLink(ELECTRIC))
    .replaceAll(CONSTRUCTION.phoneDisplay, phoneLink(CONSTRUCTION));
}

const CONTACT_ICON_PATHS = {
  call: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>',
  text: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
};

export function contactIcon(kind) {
  return `<svg class="contact-icon" viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${CONTACT_ICON_PATHS[kind]}</svg>`;
}

export function callActionLabel(text = 'Call') {
  return `${contactIcon('call')}<span>${text}</span>`;
}

export function textActionLabel(text = 'Text') {
  return `${contactIcon('text')}<span>${text}</span>`;
}

export function headerCallLabel(trade) {
  return `${contactIcon('call')}<span>Call</span><span class="phone">${trade.phoneDisplay}</span>`;
}

export function copyButton(value, what) {
  return `
    <span class="copy">
      <button class="copy__button" type="button" data-copy="${value}" aria-label="Copy ${what}">${icon('copy')}</button>
      <span class="copy__status" data-copy-status aria-live="polite"></span>
    </span>
  `;
}
