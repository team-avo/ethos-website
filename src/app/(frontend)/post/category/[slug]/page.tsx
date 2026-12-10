import { ListingPage } from '@/components/templates/ListingPage';
import { metadataFor } from '@/lib/head';
import { archiveSlugs, getListing } from '@/lib/posts';

// Categorys created in the CMS after a build render on first visit; unknown slugs are a
// real 404 (ListingPage checks).
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await archiveSlugs('category')).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<'/post/category/[slug]'>) {
  const { slug } = await params;
  const listing = await getListing(`post/category/${slug}`);
  return listing ? metadataFor(`/post/category/${slug}/`, listing.title) : {};
}

export default async function CategoryPage({ params }: PageProps<'/post/category/[slug]'>) {
  return <ListingPage listing={`post/category/${(await params).slug}`} />;
}
