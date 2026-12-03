/** Home page partner cards. Copy is verbatim from the live site. */
export type Partner = {
  name: string;
  blurb: string;
  href: string;
  logoSrc: string;
  logoAlt: string;
};

export const partners: readonly Partner[] = [
  {
    name: 'Lifestyle Interventions',
    blurb:
      'Lifestyle Interventions (LI) provides a comprehensive suite of concierge case management and mentoring services tailored to support mental health and addiction recovery in Los Angeles. Our approach combines the highest level of individualized care, helping clients navigate their recovery journey with personalized support designed for long-term success.',
    href: '/lifestyle-interventions/',
    logoSrc: '/images/wp/2026/11/final-logo-01-768x323.png',
    logoAlt: 'Lifestyle Interventions',
  },
  {
    name: 'Pulse TMS',
    blurb:
      'Pulse TMS partners with Ethos Recovery to provide cutting-edge transcranial magnetic stimulation and medication management as an additional resource for those struggling with depression and other mood disorders. This collaboration enhances the continuum of care available to Ethos Recovery clients, supporting mental health and well-being at an affordable rate.',
    href: '/pulse-tms/',
    logoSrc: '/images/wp/2026/11/Pulse-Color.png',
    logoAlt: 'Pulse TMS',
  },
];
