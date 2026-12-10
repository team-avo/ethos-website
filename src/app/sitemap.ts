import type { MetadataRoute } from 'next';
import { business } from '@/data/business';
import { sitemapEntries } from '@/lib/head';
import { postSitemapEntries } from '@/lib/posts';
import { teamSitemapEntries } from '@/lib/team';

const base = process.env.NEXT_PUBLIC_SITE_URL || business.url;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, team] = await Promise.all([postSitemapEntries(), teamSitemapEntries()]);
  return sitemapEntries([...posts, ...team]).map(({ path, modified }) => ({
    url: `${base}${path}`,
    lastModified: modified,
  }));
}
