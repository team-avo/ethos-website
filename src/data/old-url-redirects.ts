import type { Redirect } from './redirects';

/**
 * Old site URLs that returned 404 after the move (SEO playbook T-19, tested Dec 29, 2026).
 * Kept apart from redirects.ts, which scripts/gen-redirects.py overwrites.
 */
const oldUrls: [source: string, destination: string][] = [
  ['/utilizing-acute-care-vs-a-social-model/', '/post/utilizing-acute-care-vs-a-social-model/'],
  ['/how-to-choose-sober-living/', '/post/how-to-choose-sober-living/'],
  [
    '/after-withdrawal-seeking-addiction-treatment/',
    '/post/after-withdrawal-seeking-addiction-treatment/',
  ],
  [
    '/parents-guide-to-addiction-is-it-selfish-of-parents-to-take-care-of-themselves/',
    '/post/parents-guide-to-addiction-is-it-selfish-of-parents-to-take-care-of-themselves/',
  ],
  [
    '/riding-the-wave-the-power-of-routine-in-early-sobriety/',
    '/post/riding-the-wave-the-power-of-routine-in-early-sobriety/',
  ],
  [
    '/why-luxury-treatment-may-not-work-for-young-adults-in-recovery/',
    '/post/why-luxury-treatment-may-not-work-for-young-adults-in-recovery/',
  ],
  [
    '/5-best-sobriety-podcasts-you-should-listen-to-in-2023/',
    '/post/5-best-sobriety-podcasts-you-should-listen-to-in-2023/',
  ],
  ['/5-celebrities-lost-drug-addiction/', '/post/5-celebrities-lost-drug-addiction/'],
  ['/can-ai-solve-americas-addiction-problem/', '/post/can-ai-solve-americas-addiction-problem/'],
  [
    '/mindfulness-and-sobriety-a-toolkit-for-young-men/',
    '/post/mindfulness-and-sobriety-a-toolkit-for-young-men/',
  ],
  [
    '/navigating-social-pressure-a-young-mans-guide-to-sobriety/',
    '/post/navigating-social-pressure-a-young-mans-guide-to-sobriety/',
  ],
  [
    '/not-home-for-the-holidays-how-to-create-a-cheerful-sober-living-experience/',
    '/post/not-home-for-the-holidays-how-to-create-a-cheerful-sober-living-experience/',
  ],
  [
    '/parental-self-care-in-crisis-navigating-emergency-situations-in-your-young-adults-addiction-journey/',
    '/post/parental-self-care-in-crisis-navigating-emergency-situations-in-your-young-adults-addiction-journey/',
  ],
  [
    '/sober-trends-in-2023-what-everyone-in-recovery-should-know-in-the-new-year/',
    '/post/sober-trends-in-2023-what-everyone-in-recovery-should-know-in-the-new-year/',
  ],
  ['/the-5-best-sobriety-podcasts-for-men/', '/post/the-5-best-sobriety-podcasts-for-men/'],
  [
    '/what-is-the-johnson-intervention-and-should-i-use-it-for-my-loved-one/',
    '/post/what-is-the-johnson-intervention-and-should-i-use-it-for-my-loved-one/',
  ],
  ['/project/lifestyle-interventions/', '/lifestyle-interventions/'],
  ['/sober-living/mental-health-support/', '/mental-health-support/'],
  ['/long-term-recovery/therapy/', '/long-term-recovery-guide/'],
  ['/post/what-it-is-like-living-in-a-sober-house-a-complete-guide/', '/sober-living-guide/'],
  ['/services/', '/'],
  ['/community-partners/', '/'],
  ['/solutions/', '/'],
  ['/capabilities/', '/'],
  ['/what-we-do/', '/'],
  ['/tags/mental-health/', '/post/category/mental-health/'],
  ['/tags/alcoholism/', '/post/category/alcoholism/'],
  ['/tags/child-addiction/', '/post/category/child-addiction/'],
  ['/tags/recovery/', '/post/category/recovery/'],
  ['/tags/addiction/', '/post/category/addiction/'],
  ['/tags/inspiration/', '/post/category/inspiration/'],
  ['/tags/sober-living/', '/post/category/sober-living/'],
  ['/tags/uncategorized/', '/blog/'],
  ['/tag/bounndaries/', '/blog/'],
];

export const oldUrlRedirects: Redirect[] = oldUrls.map(([source, destination]) => ({
  source,
  destination,
  permanent: true,
}));
