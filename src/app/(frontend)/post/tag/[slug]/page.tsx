import { ListingPage } from '@/components/templates/ListingPage';
import { metadataFor } from '@/lib/head';
import { archiveSlugs, getListing } from '@/lib/posts';

// Tags created in the CMS after a build render on first visit; unknown slugs are a
// real 404 (ListingPage checks).
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await archiveSlugs('tag')).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<'/post/tag/[slug]'>) {
  const { slug } = await params;
  const listing = await getListing(`post/tag/${slug}`);
  return listing ? metadataFor(`/post/tag/${slug}/`, listing.title) : {};
}

export default async function TagPage({ params }: PageProps<'/post/tag/[slug]'>) {
  return <ListingPage listing={`post/tag/${(await params).slug}`} />;
}
