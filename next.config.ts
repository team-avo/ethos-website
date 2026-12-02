import type { NextConfig } from "next";
import { legacyRedirects } from "./src/data/redirects";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Live WordPress URLs all end in a trailing slash (pages, /post/<slug>/,
  // archives, team). Match that so links and the 91 legacy redirects line up.
  trailingSlash: true,
  async redirects() {
    // 91 legacy redirects ported from the WordPress Redirection plugin.
    return legacyRedirects;
  },
  async rewrites() {
    // Old WordPress media URLs keep working (Google Images, links from other sites).
    return [{ source: "/wp-content/uploads/:path*", destination: "/images/wp/:path*" }];
  },
};

export default nextConfig;
