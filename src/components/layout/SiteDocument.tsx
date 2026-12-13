import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Script from 'next/script';
// The live site's CSS, unmodified and in the live order (see scripts/gen-css.py).
import '@/styles/live/1-wordpress.css';
import '@/styles/live/2-theme.css';
import '@/styles/live/3-utilities.css';
import '@/styles/globals.css';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { PhoneCtaBar } from '@/components/layout/PhoneCtaBar';
import { business } from '@/data/business';

/*
  The public site's <html> document: live CSS, header, footer, call bar, tracking.
  Shared by app/(frontend)/layout.tsx (every page) and app/global-not-found.tsx (URLs
  that match no route). Both are needed because the CMS admin in app/(payload) has
  its own root layout, so there is no single layout above everything.
*/

// Canonical origin for metadataBase (canonical tags, OpenGraph URLs). Falls back to
// the production domain, never localhost, so an unset env var can't leak
// `http://localhost:3000` canonicals into a deployed build. Same fallback as
// sitemap.ts and robots.ts.
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || business.url;
// Live GTM container id. Unset on preview so preview traffic stays out of
// analytics; set NEXT_PUBLIC_GTM_ID=GTM-PC8G46L8 at go-live (see .env.example).
const gtmId = process.env.NEXT_PUBLIC_GTM_ID;

export const siteMetadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${business.name} | ${business.tagline}`,
    template: `%s | ${business.name}`,
  },
  description: business.description,
  icons: { icon: business.logo.src, apple: business.logo.src },
  openGraph: {
    type: 'website',
    siteName: `${business.name} | ${business.tagline}`,
    url: siteUrl,
    images: [business.heroImage.src],
  },
  twitter: {
    card: 'summary_large_image',
    images: [business.heroImage.src],
  },
  robots: {
    // Still a staging/preview environment until Khush signs off on the
    // rebuild. Flip to true once we're ready to compete with the live
    // WordPress site for the brand's search traffic.
    index: false,
    follow: false,
  },
};

// WordPress shows emoji (including ™) as small images in browsers that lack the newest
// emoji set. Same settings and scripts as the live site, served from public/scripts/wp.
const emojiSettings = JSON.stringify({
  baseUrl: 'https://s.w.org/images/core/emoji/17.0.2/72x72/',
  ext: '.png',
  svgUrl: 'https://s.w.org/images/core/emoji/17.0.2/svg/',
  svgExt: '.svg',
  source: { concatemoji: '/scripts/wp/emoji-release.js' },
});

// Pushes the live site's `lead_magnet_download` event for links marked data-lead-magnet.
const leadMagnetTracking = `(function(){if(window.__ethosLM)return;window.__ethosLM=1;window.dataLayer=window.dataLayer||[];document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[data-lead-magnet]');if(!a)return;window.dataLayer.push({event:'lead_magnet_download',lead_magnet:a.getAttribute('data-lead-magnet'),method:a.getAttribute('data-lm-method')||'page_link',page_path:location.pathname});});})();`;

export function SiteDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="en-US">
      <body className="bg-page flex min-h-dvh flex-col font-sans leading-normal text-white antialiased">
        {gtmId && (
          <>
            <Script id="gtm-init" strategy="afterInteractive">
              {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');`}
            </Script>
            <noscript>
              <iframe
                src={`https://www.googletagmanager.com/ns.html?id=${gtmId}`}
                height="0"
                width="0"
                style={{ display: 'none', visibility: 'hidden' }}
                title="Google Tag Manager"
              />
            </noscript>
          </>
        )}
        <SiteHeader />
        {children}
        <SiteFooter />
        <PhoneCtaBar />
        <Script id="lead-magnet-tracking" strategy="afterInteractive">
          {leadMagnetTracking}
        </Script>
        <script
          id="wp-emoji-settings"
          type="application/json"
          dangerouslySetInnerHTML={{ __html: emojiSettings }}
        />
        <Script src="/scripts/wp/emoji-loader.js" type="module" strategy="afterInteractive" />
        {/* CallRail phone-swap — loads async, no visual impact */}
        <Script
          src="https://cdn.callrail.com/companies/744125446/82cf8ae086c4fb91a656/12/swap.js"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
