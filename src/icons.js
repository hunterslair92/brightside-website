const paths = {
  home: '<path d="M4 11.5 12 4l8 7.5"/><path d="M7 10.5V20h10v-9.5"/>',
  building: '<path d="M5 20V6h9v14"/><path d="M14 10h5v10"/><path d="M8 9h2M8 12h2M8 15h2"/>',
  plus: '<path d="M4 20V10l8-6 8 6v10"/><path d="M9 20v-6h6v6"/><path d="M16 4v4M14 6h4"/>',
  remodel: '<path d="M4 20h16"/><path d="M7 20V9l5-4 5 4v11"/><path d="M10 20v-5h4v5"/>',
  wrench: '<path d="M14.7 6.3a3.4 3.4 0 0 0-4.6 4.1L4.8 15.7 8.3 19.2l5.3-5.3a3.4 3.4 0 0 0 4.1-4.6L15.4 11.6 12.4 8.6z"/>',
  note: '<path d="M7 4h7l4 4v12H7z"/><path d="M14 4v4h4"/><path d="M9 12h6M9 15h4"/>',
  bolt: '<path d="M13 3 6 13h6l-1 8 7-10h-6z"/>',
  hvac: '<path d="M12 4v16"/><path d="M5 8.5c2.5 1.5 4.5 1.5 7 0s4.5-1.5 7 0"/><path d="M5 15.5c2.5 1.5 4.5 1.5 7 0s4.5-1.5 7 0"/>',
  drop: '<path d="M12 4c3.5 4.2 6 7.1 6 10a6 6 0 1 1-12 0c0-2.9 2.5-5.8 6-10z"/>',
  leaf: '<path d="M5 19c8 0 14-6 14-14-8 0-14 6-14 14z"/><path d="M5 19c3-4 7-7 12-9"/>',
  slab: '<path d="M4 15h16v4H4z"/><path d="M6 15 8 8h8l2 7"/>',
  brush: '<path d="M14 4h4v5l-6 6"/><path d="M12 15c0 2.2-1.3 4-3.5 4S5 17.8 5 16.2 7 14 9 14h3z"/>',
  septic: '<path d="M4 10h16v8H4z"/><path d="M7 10V7h10v3"/><path d="M8 14h8"/><path d="M12 18v2"/>',
  roof: '<path d="M3 12 12 5l9 7"/><path d="M6 11.5V19h12v-7.5"/>',
  phone: '<path d="M7 4h3l1.5 4-2 1.5a12 12 0 0 0 5 5L16 13l4 1.5V18a2 2 0 0 1-2 2A14 14 0 0 1 4 6a2 2 0 0 1 2-2z"/>',
  pin: '<path d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10z"/><circle cx="12" cy="11" r="2"/>',
  mail: '<path d="M4 7h16v10H4z"/><path d="m4 7 8 6 8-6"/>',
  clock: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4.5L15 15"/>',
  badge: '<path d="M12 3 14.5 8l5.5.5-4 3.8 1.2 5.4L12 15.5 6.8 17.7 8 12.3 4 8.5 9.5 8z"/>',
  facebook: '<path d="M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H8v3h2v7h3v-7h2.2L16 12h-3v-2c0-.6.4-1 1-1z"/>',
  copy: '<rect x="8" y="8" width="11" height="11" rx="1.5"/><path d="M5 16V5.5A1.5 1.5 0 0 1 6.5 4H16"/>',
  check: '<path d="M5 12.5 9.5 17 19 7.5"/>',
  camera: '<path d="M4 8h3l1.5-2h7L17 8h3v11H4z"/><circle cx="12" cy="13.5" r="3.2"/>',
};

export function icon(name) {
  const body = paths[name] || paths.note;
  return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
}
