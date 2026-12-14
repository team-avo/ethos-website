import { legacyRedirects } from './redirects';

/**
 * Addresses that the website's code answers, so a page made in the CMS can't have them.
 * When a page moves into the CMS, delete its route in app/(frontend) and its line here.
 */
const CODED_PAGES = [
  'blog',
  'contact',
  // Standard pages, still in src/content/pages.json.
  'a-parents-guide-to-addiction',
  'after-treatment-family-guide',
  'ebook-about-addiction',
  'ethos-flagship-program',
  'ethos-independent-living',
  'ethos-recovery-apartments',
  'independence-readiness-checklist',
  'interventions',
  'lifestyle-interventions',
  'long-term-recovery-guide',
  'meet-our-team',
  'mental-health-support',
  'outcomes',
  'privacy-policy',
  'program-overview-for-professionals',
  'pulse-tms',
  'sober-living-guide',
  'sober-living-questions-checklist',
  'substance-abuse-support',
  'terms-and-conditions',
];

/** Everything below these belongs to the website or the CMS itself. */
const SYSTEM = [
  'admin',
  'api',
  'next',
  'post',
  'team',
  'images',
  'scripts',
  'styles',
  'wp-content',
];

/** Is this page (an address without slashes around it) already taken by the code? */
export function isCodedPage(address: string): boolean {
  const first = address.split('/')[0];
  return (
    CODED_PAGES.includes(address) || SYSTEM.includes(first) || /^blog\/page(\/|$)/.test(address)
  );
}

/** Old WordPress addresses that are forwarded elsewhere before any page is looked up. */
export function isRedirected(address: string): boolean {
  return legacyRedirects.some((r) => r.source.replace(/^\/|\/$/g, '') === address);
}
