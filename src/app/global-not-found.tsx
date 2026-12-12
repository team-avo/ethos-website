import type { Metadata } from 'next';
import { SiteDocument, siteMetadata } from '@/components/layout/SiteDocument';
import NotFound, { metadata as notFoundMetadata } from './(frontend)/not-found';

/*
  404 for URLs that match no route at all. Needed because the site and the CMS admin
  have separate root layouts (app/(frontend), app/(payload)), so there is no single
  layout to wrap a top-level not-found page. Next skips layouts for this file, so it
  renders the same document shell itself and merges the layout + page metadata the
  way Next would (page keys override layout keys).
*/
export const metadata: Metadata = { ...siteMetadata, ...notFoundMetadata };

export default function GlobalNotFound() {
  return (
    <SiteDocument>
      <NotFound />
    </SiteDocument>
  );
}
