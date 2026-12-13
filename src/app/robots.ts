import type { MetadataRoute } from 'next';
import { business } from '@/data/business';
import { allowSearchEngines } from '@/lib/search-engines';

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SITE_URL || business.url;
  return {
    rules: allowSearchEngines
      ? // Uploaded images live under /api/media/.
        { userAgent: '*', allow: ['/', '/api/media/'], disallow: ['/admin/', '/api/', '/next/'] }
      : { userAgent: '*', disallow: '/' },
    sitemap: `${base}/sitemap.xml`,
  };
}
