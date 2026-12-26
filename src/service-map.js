import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import texasOutline from './data/texas.json';

const COLDSPRING = [30.588, -95.128];

const IMAGERY_TILES = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
const ROAD_TILES = 'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}';
const PLACE_TILES = 'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}';
const ATTRIBUTION = 'Esri, Maxar, Earthstar Geographics, and the GIS User Community';

let mapInstance = null;
let homeMarker = null;
let radiusRing = null;
let texasLayer = null;
let sizeObserver = null;
let sizeTimer = 0;
let isFitting = false;
let visitorMoved = false;
let activeTrade = 'electric';

function accentFor(tradeId) {
  return tradeId === 'construction' ? '#e879f9' : '#facc15';
}

export function serviceMapMarkup(tradeId = 'electric') {
  const electric = tradeId === 'electric';
  return `
    <div class="service-map" data-service-map>
      <div class="service-map__leaflet" data-map-leaflet role="group" aria-label="${electric ? 'Satellite map of Texas and the East Texas residential area' : 'Satellite map of Coldspring and East Texas'}"></div>
      <div class="service-map__tools${electric ? ' service-map__toggle' : ''}"${electric ? ' role="group" aria-label="Map view"' : ''}>
        ${electric
          ? '<button type="button" class="service-map__reset" data-map-texas aria-pressed="true">All of Texas</button><button type="button" class="service-map__reset" data-map-east aria-pressed="false">East Texas</button>'
          : '<button type="button" class="service-map__reset" data-map-reset>Reset view</button>'}
      </div>
    </div>
    ${electric ? `
      <div class="service-map__legend" data-map-legend>
        <p class="service-map__legend-item">
          <span class="service-map__swatch service-map__swatch--residential" aria-hidden="true"></span>
          Residential · East Texas
        </p>
        <p class="service-map__legend-item">
          <span class="service-map__swatch service-map__swatch--commercial" aria-hidden="true"></span>
          Commercial · All of Texas
        </p>
      </div>
    ` : ''}
  `;
}

function homeIcon(accent) {
  return L.divIcon({
    className: 'map-pin is-home',
    html: `<span class="map-pin__pulse" style="--pin:${accent}"></span><span class="map-pin__dot" style="--pin:${accent}"></span><span class="map-pin__pill" style="--pin:${accent}">Coldspring</span>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });
}

function drawHomeMarker(tradeId) {
  if (!mapInstance) return;
  if (homeMarker) homeMarker.remove();
  if (radiusRing) {
    radiusRing.remove();
    radiusRing = null;
  }
  if (texasLayer) {
    texasLayer.remove();
    texasLayer = null;
  }
  const accent = accentFor(tradeId);
  if (tradeId === 'electric') {
    texasLayer = L.geoJSON(texasOutline, {
      interactive: false,
      style: {
        color: '#74E3F1',
        weight: 1.8,
        opacity: 0.78,
        fillColor: '#74E3F1',
        fillOpacity: 0.14,
      },
    }).addTo(mapInstance);
  }
  homeMarker = L.marker(COLDSPRING, {
    icon: homeIcon(accent),
    keyboard: false,
    title: 'Coldspring',
    zIndexOffset: 600,
  }).addTo(mapInstance);
  const electric = tradeId === 'electric';
  radiusRing = L.circle(COLDSPRING, {
    radius: electric ? 120701 : 120700,
    color: electric ? '#F5C518' : accent,
    weight: electric ? 2.4 : 1.5,
    opacity: electric ? 0.95 : 0.72,
    fillColor: electric ? '#F5C518' : accent,
    fillOpacity: electric ? 0.3 : 0.06,
    interactive: false,
  }).addTo(mapInstance);
  if (electric) radiusRing.bringToFront();
}

function setElectricView(view) {
  document.querySelectorAll('[data-map-texas], [data-map-east]').forEach((button) => {
    const active = view === 'texas' ? button.hasAttribute('data-map-texas') : button.hasAttribute('data-map-east');
    if (button.classList.contains('service-map__reset')) button.setAttribute('aria-pressed', String(active));
  });
}

function fitElectricTexas() {
  if (!mapInstance || !texasLayer) return;
  const mobile = window.matchMedia('(max-width: 767px)').matches;
  isFitting = true;
  mapInstance.invalidateSize({ animate: false });
  mapInstance.fitBounds(texasLayer.getBounds(), {
    padding: mobile ? [28, 28] : [18, 18],
    animate: false,
  });
  isFitting = false;
  visitorMoved = false;
  setElectricView('texas');
}

function fitEastTexas() {
  if (!mapInstance || !radiusRing) return;
  const mobile = window.matchMedia('(max-width: 767px)').matches;
  isFitting = true;
  mapInstance.invalidateSize({ animate: false });
  mapInstance.fitBounds(radiusRing.getBounds(), {
    padding: mobile ? [36, 36] : [22, 22],
    animate: false,
    maxZoom: mobile ? 8 : 9,
  });
  isFitting = false;
  visitorMoved = false;
  if (activeTrade === 'electric') setElectricView('east');
}

function resetView() {
  if (activeTrade === 'electric') fitElectricTexas();
  else fitEastTexas();
}

export function unmountServiceMap() {
  sizeObserver?.disconnect();
  sizeObserver = null;
  window.clearTimeout(sizeTimer);
  if (!mapInstance) return;
  mapInstance.remove();
  mapInstance = null;
  homeMarker = null;
  radiusRing = null;
  texasLayer = null;
}

/* Reserves each tile's box and keeps decoding off the main thread. */
function tileLayer(url, options = {}) {
  return L.tileLayer(url, { maxZoom: 16, ...options })
    .on('tileloadstart', ({ tile }) => {
      tile.width = 256;
      tile.height = 256;
      tile.decoding = 'async';
    })
    .addTo(mapInstance);
}

export function mountServiceMap(root, tradeId) {
  const host = root.querySelector('[data-map-leaflet]');
  unmountServiceMap();
  if (!host) return;
  activeTrade = tradeId;

  mapInstance = L.map(host, {
    scrollWheelZoom: false,
    zoomControl: true,
    attributionControl: false,
    zoomSnap: 0.25,
    zoomDelta: 0.5,
    minZoom: tradeId === 'electric' ? 5 : 6,
    maxZoom: 16,
  });

  L.control.attribution({ prefix: false, position: 'bottomright' }).addTo(mapInstance);
  tileLayer(IMAGERY_TILES, { attribution: ATTRIBUTION });
  const attributionNode = mapInstance.attributionControl.getContainer();
  if (attributionNode) attributionNode.title = 'Esri, Maxar, Earthstar Geographics, and the GIS User Community';

  [['roads', 250, ROAD_TILES], ['places', 350, PLACE_TILES]].forEach(([pane, zIndex, url]) => {
    const node = mapInstance.createPane(pane);
    node.style.zIndex = zIndex;
    node.style.pointerEvents = 'none';
    tileLayer(url, { pane });
  });

  // L.circle needs a view before it can report its bounds.
  mapInstance.setView(COLDSPRING, 7.5, { animate: false });
  drawHomeMarker(tradeId);
  resetView();
  mapInstance.on('movestart', () => {
    if (!isFitting) visitorMoved = true;
  });
  const mapRoot = host.closest('[data-service-map]')?.parentElement || host.parentElement;
  const reset = mapRoot.querySelector('[data-map-reset]');
  if (reset) reset.onclick = resetView;
  mapRoot.querySelectorAll('[data-map-east]').forEach((button) => {
    button.onclick = fitEastTexas;
  });
  mapRoot.querySelectorAll('[data-map-texas]').forEach((button) => {
    button.onclick = fitElectricTexas;
  });

  // The map card stretches with the estimate form, so a drawer or photo row changes its height.
  // Refit after the height settles, unless the visitor has moved the map.
  sizeObserver = new ResizeObserver(() => {
    mapInstance.invalidateSize({ animate: false });
    window.clearTimeout(sizeTimer);
    sizeTimer = window.setTimeout(() => {
      if (!visitorMoved) resetView();
    }, 150);
  });
  sizeObserver.observe(host);
}
