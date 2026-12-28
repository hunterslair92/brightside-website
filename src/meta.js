export const SITE_ORIGIN = 'https://brightsideservicestx.com';

export const VIEW_META = {
  both: {
    title: 'Brightside Electric and Construction in Coldspring, TX',
    description: 'Brightside Electric LLC and Brightside Construction LLC in Coldspring, TX. Justin West is a Texas Master Electrician. Nicole West is a general contractor. Call 936-689-9547 for electrical work or 936-648-0576 for construction.',
    canonical: `${SITE_ORIGIN}/`,
    image: `${SITE_ORIGIN}/og-landing.png`,
    imageAlt: 'Brightside Electric and Brightside Construction logo, Coldspring, TX',
    themeColor: '#0b0d12',
    preload: ['/logos/final/brightside-electric-transparent.png', '/logos/final/brightside-construction-transparent.png'],
  },
  electric: {
    title: 'Licensed electrician in Coldspring, TX | Brightside Electric LLC',
    description: 'Brightside Electric LLC is a licensed and insured electrician in Coldspring, TX. Justin West is a Texas Master Electrician, license TMEL-476850. Call or text 936-689-9547 for a free estimate.',
    canonical: `${SITE_ORIGIN}/electric`,
    image: `${SITE_ORIGIN}/og-electric.png`,
    imageAlt: 'Brightside Electric logo, licensed electrician in Coldspring, TX, TMEL-476850, 936-689-9547',
    themeColor: '#11100a',
    preload: ['/logos/final/electric.png'],
  },
  construction: {
    title: 'General contractor in Coldspring, TX | Brightside Construction LLC',
    description: 'Brightside Construction LLC is a general contractor in Coldspring, TX, license TECL-35939. We handle new construction, remodels, and residential and commercial work. Call or text 936-648-0576 for a free estimate.',
    canonical: `${SITE_ORIGIN}/construction`,
    image: `${SITE_ORIGIN}/og-construction.png`,
    imageAlt: 'Brightside Construction logo, general contractor in Coldspring, TX, TECL-35939, 936-648-0576',
    themeColor: '#150f1c',
    preload: ['/logos/final/construction.png'],
  },
};
