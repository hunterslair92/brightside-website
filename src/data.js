export const ELECTRIC = {
  id: 'electric',
  name: 'Brightside Electric LLC',
  owner: 'Justin West',
  ownerFirst: 'Justin',
  role: 'Master Electrician',
  license: 'TECL-35939',
  licenseLabel: 'Texas Electrical Contractor',
  masterLicense: 'TMEL-476850',
  masterLicenseLabel: 'Texas Master Electrician',
  phoneDisplay: '936-689-9547',
  phoneTel: 'tel:+19366899547',
  smsTel: 'sms:+19366899547',
  email: 'justin@brightsideelectric.net',
  facebook: 'https://www.facebook.com/share/1MAidi6idw/',
  logoAlt: 'Brightside Electric logo, Lighting the Way',
  headline: 'Licensed electrician in Coldspring, TX',
  services: ['Residential electrical', 'Commercial electrical', 'New construction', 'Remodeling', 'Service calls'],
  doorServices: ['Residential', 'Commercial', 'New construction', 'Remodeling'],
  extrasLabel: 'Common reasons',
  extras: ['Panel upgrade', 'Lighting & ceiling fans', 'Outlets & circuits', 'Generator hookup', 'Troubleshooting', 'Outdoor / shop power', 'Other'],
};

export const CONSTRUCTION = {
  id: 'construction',
  name: 'Brightside Construction LLC',
  owner: 'Nicole West',
  ownerFirst: 'Nicole',
  role: 'General Contractor',
  phoneDisplay: '936-648-0576',
  phoneTel: 'tel:+19366480576',
  smsTel: 'sms:+19366480576',
  email: 'nicole@brightsideconstructionllc.com',
  facebook: 'https://www.facebook.com/people/Brightside-Construction-LLC/61561108154819/',
  logoAlt: 'Brightside Construction LLC logo, Building Your Future',
  headline: 'General contractor in Coldspring, TX',
  services: ['New construction', 'Remodels', 'Residential', 'Commercial'],
  doorServices: ['New construction', 'Remodels', 'Residential', 'Commercial'],
  extrasLabel: 'More services',
  extras: ['Electrical', 'HVAC', 'Plumbing', 'Landscaping', 'Concrete', 'Painting', 'Septic', 'Roofing', 'Other'],
};

export function tradeById(id) {
  return id === 'construction' ? CONSTRUCTION : ELECTRIC;
}
