import { escapeHtml } from './html.js';
import { icon } from './icons.js';

export const MAX_PHOTOS = 4;

const HELP = {
  electric: `Up to ${MAX_PHOTOS} photos. Show us the breaker panel, meter base, or room.`,
  construction: `Up to ${MAX_PHOTOS} photos. Show us the room, yard, or project area.`,
};

/* Photos stay in this browser tab, per company, so a trade switch does not lose them. */
const photosByTrade = { electric: [], construction: [] };
let nextId = 1;

export function photosFor(tradeId) {
  return photosByTrade[tradeId];
}

export function countPhotos(count) {
  return count === 1 ? '1 photo' : `${count} photos`;
}

export function photoFieldMarkup(tradeId) {
  return `
    <div class="photo-field" data-photo-field>
      <label class="photo-drop" data-photo-drop>
        <input class="visually-hidden" id="estimate-photos" type="file" accept="image/*" multiple aria-describedby="estimate-photos-help" data-photo-input />
        ${icon('camera')}
        <span data-photo-label>Attach job photos (optional)</span>
      </label>
      <p class="photo-field__help" id="estimate-photos-help">${HELP[tradeId]}</p>
      <ul class="photo-list" data-photo-list aria-label="Attached photos"></ul>
      <p class="photo-field__status" role="status" aria-live="polite" data-photo-status></p>
    </div>
  `;
}

function isImage(file) {
  return file.type.startsWith('image/') || /\.(heic|heif)$/i.test(file.name);
}

function isSameFile(a, b) {
  return a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;
}

function renderPhotos(field, tradeId) {
  const photos = photosFor(tradeId);
  const list = field.querySelector('[data-photo-list]');
  list.innerHTML = photos.map((photo, index) => `
    <li class="photo-thumb">
      <img src="${photo.url}" alt="Job photo ${index + 1}, ${escapeHtml(photo.file.name)}" width="160" height="160" decoding="async" />
      <button class="photo-thumb__remove" type="button" data-photo-remove="${photo.id}" aria-label="Remove photo ${index + 1}">&times;</button>
    </li>
  `).join('');
  list.hidden = photos.length === 0;
  list.querySelectorAll('img').forEach((img) => {
    // iPhone HEIC files attach fine, but most desktop browsers cannot draw them.
    img.addEventListener('error', () => {
      const name = document.createElement('span');
      name.className = 'photo-thumb__name';
      name.textContent = img.alt.replace(/^Job photo \d+, /, '');
      img.replaceWith(name);
    }, { once: true });
  });

  const full = photos.length >= MAX_PHOTOS;
  field.querySelector('[data-photo-input]').disabled = full;
  field.querySelector('[data-photo-drop]').classList.toggle('is-full', full);
  field.querySelector('[data-photo-label]').textContent = full
    ? `${MAX_PHOTOS} of ${MAX_PHOTOS} photos attached`
    : photos.length ? `Add another photo (${photos.length} of ${MAX_PHOTOS})` : 'Attach job photos (optional)';
}

function addFiles(field, tradeId, files) {
  const photos = photosFor(tradeId);
  let skippedType = false;
  let skippedCount = false;
  [...files].forEach((file) => {
    if (!isImage(file)) {
      skippedType = true;
      return;
    }
    if (photos.some((photo) => isSameFile(photo.file, file))) return;
    if (photos.length >= MAX_PHOTOS) {
      skippedCount = true;
      return;
    }
    photos.push({ id: String(nextId++), file, url: URL.createObjectURL(file) });
  });
  renderPhotos(field, tradeId);
  field.querySelector('[data-photo-status]').textContent = [
    skippedCount ? `We kept the first ${MAX_PHOTOS} photos.` : '',
    skippedType ? 'You can attach image files only.' : '',
  ].filter(Boolean).join(' ');
}

function removePhoto(field, tradeId, id) {
  const photos = photosFor(tradeId);
  const index = photos.findIndex((photo) => photo.id === id);
  if (index < 0) return;
  URL.revokeObjectURL(photos[index].url);
  photos.splice(index, 1);
  renderPhotos(field, tradeId);
  field.querySelector('[data-photo-status]').textContent = '';
  const buttons = field.querySelectorAll('[data-photo-remove]');
  (buttons[Math.min(index, buttons.length - 1)] || field.querySelector('[data-photo-input]')).focus();
}

export function bindPhotos(form, tradeId) {
  const field = form.querySelector('[data-photo-field]');
  if (!field) return;
  const input = field.querySelector('[data-photo-input]');
  const drop = field.querySelector('[data-photo-drop]');

  input.addEventListener('change', () => {
    addFiles(field, tradeId, input.files);
    // Lets the visitor pick the same photo again after removing it.
    input.value = '';
  });
  field.addEventListener('click', (event) => {
    const button = event.target.closest('[data-photo-remove]');
    if (button) removePhoto(field, tradeId, button.dataset.photoRemove);
  });
  ['dragenter', 'dragover'].forEach((type) => {
    drop.addEventListener(type, (event) => {
      event.preventDefault();
      drop.classList.add('is-over');
    });
  });
  ['dragleave', 'drop'].forEach((type) => {
    drop.addEventListener(type, (event) => {
      event.preventDefault();
      drop.classList.remove('is-over');
    });
  });
  drop.addEventListener('drop', (event) => {
    if (event.dataTransfer?.files.length) addFiles(field, tradeId, event.dataTransfer.files);
  });
  renderPhotos(field, tradeId);
}

window.addEventListener('pagehide', (event) => {
  // A page kept in the back-forward cache still needs its thumbnails.
  if (event.persisted) return;
  Object.values(photosByTrade).flat().forEach((photo) => URL.revokeObjectURL(photo.url));
});
