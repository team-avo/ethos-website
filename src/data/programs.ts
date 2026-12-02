/** Home page program cards and hero features. Copy is verbatim from the live site. */
export type Program = { title: string; description: string; href: string };

export const programs: readonly Program[] = [
  {
    title: 'Ethos Structured Recovery Community',
    description:
      'Our most flagship program, offering intensive support with a focus on accountability, 12-step integration, and daily routines. Ideal for those in the early stages of recovery and struggling to maintain stability.',
    href: '/ethos-flagship-program/',
  },
  {
    title: 'Ethos Recovery Apartments',
    description:
      'Our mid-level structured living community in Culver City, blending independence with essential recovery services like drug testing, service coordination, and support.',
    href: '/ethos-recovery-apartments/',
  },
  {
    title: 'Ethos Recovery Transitional Living',
    description:
      'For men ready for more autonomy, this community-based residence in West Adams supports long-term recovery with private rooms and a sober, supportive environment.',
    href: '/ethos-independent-living/',
  },
];

export type Feature = {
  icon: 'flagship' | 'peer-support' | 'residences';
  title: string;
  body: string;
};

export const features: readonly Feature[] = [
  {
    icon: 'flagship',
    title: 'Ethos Flagship Program',
    body: 'Our Los Angeles recovery community provides a structured community for men in recovery.',
  },
  {
    icon: 'peer-support',
    title: 'Peer Support Philosophy',
    body: 'Peer support to help young men navigate education, work, and family integration to manifest clinically relevant outcomes.',
  },
  {
    icon: 'residences',
    title: 'Recovery Residences',
    body: 'Ethos Recovery provides three levels of support: Ethos Recovery Community, Ethos Recovery Apartments, and Ethos Recovery Transitional Living, each offering structure and community to support your recovery.',
  },
];
