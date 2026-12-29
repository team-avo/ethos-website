import type { NextConfig } from "next";
import { oldUrlRedirects } from "./src/data/old-url-redirects";
import { legacyRedirects } from "./src/data/redirects";

const nextConfig: NextConfig = {
  // Live WordPress URLs all end in a trailing slash (pages, /post/<slug>/,
  // archives, team). Match that so links and the 91 legacy redirects line up.
  trailingSlash: true,
  async redirects() {
    return [
      // 91 legacy redirects ported from the WordPress Redirection plugin.
      ...legacyRedirects,
      // Transitional Living was retired at the client's request (Dec 2026).
      {
        source: "/ethos-independent-living/",
        destination: "/ethos-recovery-apartments/",
        permanent: true,
      },
      // WordPress sends /page/1/ to the listing itself.
      { source: "/blog/page/1/", destination: "/blog/", permanent: true },
      {
        source: "/post/:kind(category|tag)/:slug/page/1/",
        destination: "/post/:kind/:slug/",
        permanent: true,
      },
      // Old site URLs that returned 404 after the move.
      ...oldUrlRedirects,
    ];
  },
  async rewrites() {
    // Old WordPress media URLs keep working (Google Images, links from other sites).
    return [{ source: "/wp-content/uploads/:path*", destination: "/images/wp/:path*" }];
  },
};

export default nextConfig;
