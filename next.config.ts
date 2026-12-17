import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";
import { previewDatabaseName } from "./src/cms/preview-database";
import { legacyRedirects } from "./src/data/redirects";

const nextConfig: NextConfig = {
  // Vercel previews: which database this build belongs to, fixed for as long as it runs.
  env: { PREVIEW_DATABASE: previewDatabaseName() ?? "" },
  // Live WordPress URLs all end in a trailing slash (pages, /post/<slug>/,
  // archives, team). Match that so links and the 91 legacy redirects line up.
  trailingSlash: true,
  // The site and the CMS admin have separate root layouts, so URLs that match no
  // route get app/global-not-found.tsx (same markup as the site 404).
  experimental: { globalNotFound: true },
  async redirects() {
    return [
      // 91 legacy redirects ported from the WordPress Redirection plugin.
      ...legacyRedirects,
      // WordPress sends /page/1/ to the listing itself.
      { source: "/blog/page/1/", destination: "/blog/", permanent: true },
      {
        source: "/post/:kind(category|tag)/:slug/page/1/",
        destination: "/post/:kind/:slug/",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    // Old WordPress media URLs keep working (Google Images, links from other sites).
    return [{ source: "/wp-content/uploads/:path*", destination: "/images/wp/:path*" }];
  },
};

export default withPayload(nextConfig, { devBundleServerPackages: false });
