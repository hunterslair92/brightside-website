import { CONSTRUCTION, ELECTRIC } from '../src/data.js';
import { FAQ } from '../src/faq.js';
import { SITE_ORIGIN } from '../src/meta.js';
import { googleReviews } from '../src/data/reviews.ts';
import { CONSTRUCTION_GROUPS, ELECTRIC_GROUPS, placesFrom } from '../src/service-areas.js';

const ADDRESS = {
  '@type': 'PostalAddress',
  addressLocality: 'Coldspring',
  addressRegion: 'TX',
  postalCode: '77331',
  addressCountry: 'US',
};

const cities = (groups) => placesFrom(groups).map((name) => ({ '@type': 'City', name: `${name}, TX` }));

function company(trade, extra) {
  return {
    '@id': `${SITE_ORIGIN}/#brightside-${trade.id}`,
    name: trade.name,
    telephone: trade.phoneTel.replace('tel:', ''),
    email: trade.email,
    url: `${SITE_ORIGIN}/${trade.id}`,
    sameAs: trade.facebook,
    image: `${SITE_ORIGIN}/logos/final/${trade.id}.png`,
    founder: { '@type': 'Person', name: trade.owner, jobTitle: trade.role },
    address: ADDRESS,
    ...extra,
  };
}

function aggregateRating(tradeId) {
  const data = googleReviews[tradeId];
  return {
    '@type': 'AggregateRating',
    ratingValue: data.rating,
    reviewCount: data.count,
    bestRating: 5,
    worstRating: 1,
  };
}

const electric = company(ELECTRIC, {
  '@type': 'Electrician',
  aggregateRating: aggregateRating('electric'),
  description: 'Residential and commercial electrical contractor in Coldspring, Texas. New construction, remodeling, service calls, and free estimates. Licensed and insured. Texas Electrical Contractor TECL-35939 and Texas Master Electrician TEML-476850.',
  areaServed: [
    {
      '@type': 'GeoCircle',
      geoMidpoint: { '@type': 'GeoCoordinates', latitude: 30.588, longitude: -95.128 },
      geoRadius: 120700,
    },
    { '@type': 'AdministrativeArea', name: 'Texas' },
    ...cities(ELECTRIC_GROUPS),
  ],
  hasCredential: [
    {
      '@type': 'EducationalOccupationalCredential',
      credentialCategory: 'license',
      name: 'Texas Electrical Contractor TECL-35939',
    },
    {
      '@type': 'EducationalOccupationalCredential',
      credentialCategory: 'license',
      name: 'Texas Master Electrician TEML-476850',
    },
  ],
});

const construction = company(CONSTRUCTION, {
  '@type': 'GeneralContractor',
  aggregateRating: aggregateRating('construction'),
  description: 'General contractor in Coldspring, Texas. New construction, remodels, residential, commercial, electrical, HVAC, plumbing, landscaping, concrete, painting, septic, and roofing.',
  areaServed: [
    ...CONSTRUCTION_GROUPS.flatMap((group) => group.counties).map((name) => ({ '@type': 'AdministrativeArea', name: `${name} County, TX` })),
    ...cities(CONSTRUCTION_GROUPS),
  ],
});

function faqPage(trade) {
  return {
    '@type': 'FAQPage',
    '@id': `${SITE_ORIGIN}/${trade.id}#faq`,
    url: `${SITE_ORIGIN}/${trade.id}`,
    mainEntity: FAQ[trade.id].map(([name, text]) => ({
      '@type': 'Question',
      name,
      acceptedAnswer: { '@type': 'Answer', text },
    })),
  };
}

const GRAPHS = {
  both: [
    electric,
    construction,
    {
      '@type': 'WebSite',
      '@id': `${SITE_ORIGIN}/#website`,
      name: 'Brightside Electric and Construction',
      url: `${SITE_ORIGIN}/`,
      inLanguage: 'en-US',
      publisher: [{ '@id': electric['@id'] }, { '@id': construction['@id'] }],
    },
  ],
  electric: [electric, faqPage(ELECTRIC)],
  construction: [construction, faqPage(CONSTRUCTION)],
};

export function structuredData(viewId) {
  return { '@context': 'https://schema.org', '@graph': GRAPHS[viewId] };
}
