import { ListingPage } from '@/components/templates/ListingPage';
import { metadataFor } from '@/lib/head';
import { archiveSlugs } from '@/lib/posts';

// Anything else is a real 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return archiveSlugs('category').map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<'/post/category/[slug]'>) {
  return metadataFor(`/post/category/${(await params).slug}/`);
}

export default async function CategoryPage({ params }: PageProps<'/post/category/[slug]'>) {
  return <ListingPage listing={`post/category/${(await params).slug}`} />;
}
