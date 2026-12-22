import { SITE_URL, resort } from '@/content/site';
const data = {
  '@context': 'https://schema.org', '@type': 'Resort', '@id': `${SITE_URL}/#resort`, name: resort.name, url: SITE_URL, description: resort.description,
  telephone: `+${resort.phone}`, image: `${SITE_URL}/opengraph-image.jpg`, priceRange: 'From ₹2,500 per person', currenciesAccepted: 'INR',
  address: { '@type': 'PostalAddress', streetAddress: 'Jogiyana, Ghattu Ghat, Mohan Chatti, Neelkanth Temple Road', addressLocality: 'Rishikesh', addressRegion: 'Uttarakhand', postalCode: '249304', addressCountry: 'IN' },
  amenityFeature: ['Swimming pool', 'Air conditioning', 'Free Wi-Fi', 'Free parking', 'Buffet meals', 'Bonfire'].map(name => ({ '@type': 'LocationFeatureSpecification', name, value: true })),
};
export default function SchemaOrg() { return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />; }
