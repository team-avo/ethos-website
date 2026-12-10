import { ListingPage } from '@/components/templates/ListingPage';
import { metadataFor } from '@/lib/head';
import { archiveSlugs } from '@/lib/posts';

// Anything else is a real 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return archiveSlugs('tag').map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<'/post/tag/[slug]'>) {
  return metadataFor(`/post/tag/${(await params).slug}/`);
}

export default async function TagPage({ params }: PageProps<'/post/tag/[slug]'>) {
  return <ListingPage listing={`post/tag/${(await params).slug}`} />;
}
