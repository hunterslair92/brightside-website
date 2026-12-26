import { PARTIAL_COUNTIES, PARTIAL_TOWNS, ZIPS } from './data/zips.js';
import { escapeHtml } from './html.js';

export const ELECTRIC_GROUPS = [
  {
    title: 'San Jacinto and Polk counties',
    counties: ['San Jacinto', 'Polk'],
    places: ['Coldspring', 'Shepherd', 'Point Blank', 'Oakhurst', 'Cape Royale', 'Livingston', 'Onalaska', 'Goodrich', 'Corrigan', 'Seven Oaks', 'Cedar Point', 'West Livingston'],
  },
  {
    title: 'Montgomery County',
    counties: ['Montgomery'],
    places: ['Conroe', 'Willis', 'The Woodlands', 'Montgomery', 'Magnolia', 'Splendora', 'New Caney', 'Porter', 'Porter Heights', 'Cut and Shoot', 'Panorama Village', 'Grangerland', 'Shenandoah', 'Oak Ridge North', 'Roman Forest', 'Patton Village', 'Woodbranch', 'Stagecoach', 'Pinehurst'],
  },
  {
    title: 'Walker and Trinity counties',
    counties: ['Walker', 'Trinity'],
    places: ['Huntsville', 'New Waverly', 'Riverside', 'Trinity', 'Groveton', 'Westwood Shores'],
  },
  {
    title: 'Liberty and Chambers counties',
    counties: ['Liberty', 'Chambers'],
    places: ['Cleveland', 'North Cleveland', 'Dayton', 'Liberty', 'Hardin', 'Plum Grove', 'Kenefick', 'Daisetta', 'Hull', 'Devers', 'Ames', 'Mont Belvieu', 'Anahuac', 'Winnie', 'Beach City', 'Baytown'],
  },
  {
    title: 'North and Greater Houston',
    counties: ['Harris', 'Fort Bend', 'Galveston', 'Brazoria'],
    places: ['Kingwood', 'Humble', 'Atascocita', 'Spring', 'Tomball', 'Crosby', 'Aldine', 'Cypress', 'Houston', 'Channelview', 'Highlands', 'Jersey Village', 'Deer Park', 'Pasadena', 'La Porte', 'Katy', 'Pearland', 'Friendswood', 'Webster', 'Seabrook'],
  },
  {
    title: 'East Texas and the Piney Woods',
    counties: ['Tyler', 'Hardin', 'Jasper', 'Jefferson', 'Angelina', 'Houston', 'Cherokee', 'Nacogdoches', 'Orange', 'San Augustine'],
    places: ['Woodville', 'Kountze', 'Silsbee', 'Lumberton', 'Sour Lake', 'Warren', 'Chester', 'Colmesneil', 'Jasper', 'Buna', 'Kirbyville', 'Beaumont', 'Lufkin', 'Diboll', 'Hudson', 'Huntington', 'Zavalla', 'Crockett', 'Lovelady', 'Grapeland'],
  },
  {
    title: 'Grimes, Madison, Waller, and Brazos counties',
    counties: ['Grimes', 'Madison', 'Waller', 'Brazos', 'Leon', 'Washington'],
    places: ['Navasota', 'Anderson', 'Plantersville', 'Richards', 'Bedias', 'Madisonville', 'Midway', 'Normangee', 'Centerville', 'Waller', 'Hempstead', 'Prairie View', 'Brookshire', 'Bryan', 'College Station'],
  },
];

export const CONSTRUCTION_GROUPS = [
  {
    title: 'San Jacinto County',
    counties: ['San Jacinto'],
    places: ['Coldspring', 'Shepherd', 'Point Blank', 'Oakhurst', 'Cape Royale'],
  },
  {
    title: 'Polk County',
    counties: ['Polk'],
    places: ['Livingston', 'Onalaska', 'Goodrich', 'Corrigan', 'Seven Oaks', 'West Livingston'],
  },
  {
    title: 'Walker County',
    counties: ['Walker'],
    places: ['Huntsville', 'New Waverly', 'Riverside'],
  },
  {
    title: 'Montgomery County',
    counties: ['Montgomery'],
    places: ['Conroe', 'Willis', 'The Woodlands', 'Montgomery', 'Magnolia', 'Splendora', 'New Caney', 'Porter', 'Cut and Shoot', 'Shenandoah', 'Oak Ridge North', 'Roman Forest'],
  },
  {
    title: 'Liberty County',
    counties: ['Liberty'],
    places: ['Cleveland', 'Dayton', 'Liberty', 'Hardin', 'Plum Grove', 'Kenefick', 'Daisetta'],
  },
  {
    title: 'Trinity County',
    counties: ['Trinity'],
    places: ['Trinity', 'Groveton', 'Westwood Shores'],
  },
  {
    title: 'Tyler and Hardin counties',
    counties: ['Tyler', 'Hardin'],
    places: ['Woodville', 'Warren', 'Chester', 'Colmesneil', 'Kountze', 'Silsbee', 'Lumberton', 'Sour Lake'],
  },
  {
    title: 'Grimes, Madison, and Houston counties',
    counties: ['Grimes', 'Madison', 'Houston'],
    places: ['Navasota', 'Anderson', 'Plantersville', 'Richards', 'Bedias', 'Madisonville', 'Midway', 'Crockett', 'Lovelady'],
  },
  {
    title: 'North Harris and Angelina counties',
    counties: ['Harris', 'Angelina'],
    places: ['Kingwood', 'Humble', 'Atascocita', 'Spring', 'Tomball', 'Crosby', 'Lufkin', 'Diboll', 'Hudson'],
  },
];

/* Brightside Construction lists only the north side of Harris County, so other Harris ZIP codes get "call to check". */
const NORTH_HARRIS_TOWNS = ['Kingwood', 'Humble', 'Spring', 'Tomball', 'Crosby'];

export function groupsFor(trade) {
  return trade.id === 'electric' ? ELECTRIC_GROUPS : CONSTRUCTION_GROUPS;
}

export function placesFrom(groups) {
  return [...new Set(groups.flatMap((group) => group.places))];
}

function zipTowns(trade) {
  const covered = new Set(groupsFor(trade).flatMap((group) => group.counties));
  return Object.entries(ZIPS)
    .filter(([county]) => covered.has(county))
    .flatMap(([county, towns]) => Object.entries(towns).map(([town, zips]) => ({ county, town, zips: zips.split(' ') })))
    .filter(({ county, town }) => trade.id === 'electric' || county !== 'Harris' || NORTH_HARRIS_TOWNS.includes(town));
}

function normalize(text) {
  return text
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\b(tx|texas)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function startsAWord(name, query) {
  const words = normalize(name);
  const joined = words.replace(/ /g, '');
  return ` ${words}`.includes(` ${query}`) || joined.startsWith(query.replace(/ /g, ''));
}

function listNames(names) {
  if (names.length < 3) return names.join(' and ');
  return `${names.slice(0, -1).join(', ')}, and ${names.at(-1)}`;
}

/**
 * Answers one search. `groups` maps a group index to the places to show in it, and `marks` holds the names to highlight.
 * A null `groups` means "show the full list".
 */
export function checkServiceArea(trade, rawQuery) {
  const groups = groupsFor(trade);
  const all = { groups: null, marks: new Set(), status: '' };
  const miss = { groups: new Map(), marks: new Set(), status: 'miss' };
  const typed = normalize(rawQuery);
  if (!typed) return all;

  const inCounties = (counties) => new Map(
    groups.flatMap((group, index) => (group.counties.some((county) => counties.includes(county)) ? [[index, group.places]] : [])),
  );

  const digits = typed.match(/\b\d+\b/)?.[0];
  if (digits) {
    if (digits.length < 5) return { ...all, status: 'Enter all 5 digits of the ZIP code.' };
    const hits = zipTowns(trade).filter(({ zips }) => zips.includes(digits.slice(0, 5)));
    if (!hits.length) return miss;
    return {
      groups: inCounties(hits.map((hit) => hit.county)),
      marks: new Set([digits, ...hits.map((hit) => hit.town)]),
      status: `Yes, we serve ${digits.slice(0, 5)} in ${hits[0].town}.`,
    };
  }

  const wantsCounty = / (county|counties)$/.test(typed);
  const query = typed.replace(/ (c|co|cou|coun|count|counti|countie|county|counties)$/, '');
  const counties = [...new Set(groups.flatMap((group) => group.counties))].filter((county) => startsAWord(county, query));
  const listed = wantsCounty ? [] : placesFrom(groups).filter((place) => startsAWord(place, query));
  const nearby = wantsCounty
    ? []
    : zipTowns(trade).filter(({ town }) => startsAWord(town, query) && !listed.includes(town) && !PARTIAL_TOWNS.includes(town));
  const places = [...new Set([...listed, ...nearby.map(({ town }) => town)])];

  const shown = inCounties([...counties, ...nearby.map(({ county }) => county)]);
  groups.forEach((group, index) => {
    const matches = group.places.filter((place) => listed.includes(place));
    if (matches.length && !shown.has(index)) shown.set(index, matches);
  });
  const marks = new Set([...places, ...counties]);
  const result = (status) => ({ groups: shown, marks, status });

  const exactPlace = places.find((place) => normalize(place) === query);
  const exactCounty = counties.find((county) => normalize(county) === query);
  if (exactPlace) return result(`Yes, we serve ${exactPlace}.`);
  if (exactCounty === 'Houston' && trade.id === 'construction' && !wantsCounty) {
    return result('We serve Houston County and towns north of Houston. Enter your town or ZIP to check.');
  }
  const county = exactCounty || (places.length === 0 && counties.length === 1 ? counties[0] : '');
  if (county) {
    if (trade.id === 'construction' && county === 'Harris') return result('We serve north Harris County. Enter your town or ZIP to check.');
    if (trade.id === 'electric' && PARTIAL_COUNTIES.includes(county)) return result(`We serve part of ${county} County. Enter your town or ZIP to check.`);
    return result(`Yes, we serve ${county} County.`);
  }
  const names = [...places, ...counties.map((name) => `${name} County`)];
  if (!names.length) return miss;
  if (names.length <= 3) return result(`Yes, we serve ${listNames(names)}.`);
  return result(`${names.length} places match. Keep typing.`);
}

function markNames(text, marks) {
  const names = [...marks].filter((name) => text.includes(name)).sort((a, b) => b.length - a.length);
  if (!names.length) return escapeHtml(text);
  const pattern = new RegExp(`\\b(${names.map((name) => name.replace(/[^\w\s]/g, '\\$&')).join('|')})\\b`, 'g');
  return escapeHtml(text).replace(pattern, '<mark>$1</mark>');
}

function groupsMarkup(trade, { groups: shown, marks } = { groups: null, marks: new Set() }) {
  return groupsFor(trade).map((group, index) => {
    if (shown && !shown.has(index)) return '';
    const places = shown ? shown.get(index) : group.places;
    return `
      <section class="service-areas__group">
        <p class="service-areas__group-name">${markNames(group.title, marks)}</p>
        <p class="service-areas__places">${places.map((place) => (marks.has(place) ? `<mark>${escapeHtml(place)}</mark>` : escapeHtml(place))).join(', ')}</p>
      </section>
    `;
  }).join('');
}

/* The landing page has no map, so screen readers and search engines get the city lists here as plain text. */
export function serviceAreaIndexMarkup(trades) {
  return trades.map((trade) => `
    <section>
      <h2>Where ${trade.name} works</h2>
      ${groupsMarkup(trade)}
    </section>
  `).join('');
}
