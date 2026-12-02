import { ListingPage } from '@/components/templates/ListingPage';
import { metadataFor } from '@/lib/head';
import { archiveSlugs, getListing, pageCount } from '@/lib/posts';

type Props = PageProps<'/post/category/[slug]/page/[n]'>;

// Anything else is a real 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return archiveSlugs('category').flatMap((slug) => {
    const total = pageCount(getListing(`post/category/${slug}`)!);
    return Array.from({ length: total - 1 }, (_, i) => ({ slug, n: String(i + 2) }));
  });
}

export async function generateMetadata({ params }: Props) {
  const { slug, n } = await params;
  return metadataFor(`/post/category/${slug}/page/${n}/`);
}

export default async function CategoryListingPage({ params }: Props) {
  const { slug, n } = await params;
  return <ListingPage listing={`post/category/${slug}`} n={Number(n)} />;
}
