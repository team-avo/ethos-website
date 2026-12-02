import type { MetadataRoute } from 'next';
import { business } from '@/data/business';
import { sitemapEntries } from '@/lib/head';

const base = process.env.NEXT_PUBLIC_SITE_URL || business.url;

export default function sitemap(): MetadataRoute.Sitemap {
  return sitemapEntries().map(({ path, modified }) => ({
    url: `${base}${path}`,
    lastModified: modified,
  }));
}
