/**
 * Source-of-truth business facts. Imported everywhere a page needs the address,
 * phone, email, or social accounts. Change once, propagate everywhere.
 */

export const business = {
  name: 'Ethos Recovery',
  legalName: 'Ethos Recovery, LLC',
  tagline: 'Sober Living Community in Los Angeles',
  description:
    'Structured sober living for men in Los Angeles. Three levels of support, from our Flagship Program to recovery apartments in Culver City.',
  url: 'https://www.ethosrecovery.com',
  phone: {
    display: '(323) 942-9996',
    tel: 'tel:+13239429996',
    e164: '+13239429996',
  },
  address: {
    street: '3914 Tuller Ave',
    locality: 'Culver City',
    region: 'CA',
    postalCode: '90230',
    country: 'US',
    mapEmbed:
      'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3304.932253180616!2d-118.39522452426995!3d33.98319122425314!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x80c2b87887232035%3A0x2108235721287a8a!2s3914%20Tuller%20Ave%2C%20Culver%20City%2C%20CA%2090230!5e0!3m2!1sen!2sus!4v1741184400000!5m2!1sen!2sus',
    mapHref: 'https://maps.google.com/?q=3914+Tuller+Ave%2C+Culver+City%2C+CA+90230',
  },
  geo: {
    latitude: 33.98319,
    longitude: -118.39522,
  },
  heroImage: {
    src: '/images/wp/2026/02/hero_image-1.jpg',
    width: 1921,
    height: 1184,
    alt: 'Hero image',
  },
  logo: {
    src: '/images/wp/2026/02/ethos_logo.png',
    alt: 'Ethos Recovery | Sober Living Community in Los Angeles',
    width: 180,
    height: 48,
  },
  vimeoHeroId: '1002119749',
  priceRange: '$$',
} as const;
