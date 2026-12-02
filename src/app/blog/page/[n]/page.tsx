import { ListingPage } from '@/components/templates/ListingPage';
import { metadataFor } from '@/lib/head';
import { getListing, pageCount } from '@/lib/posts';

// Anything else is a real 404.
export const dynamicParams = false;

export function generateStaticParams() {
  const total = pageCount(getListing('blog')!);
  return Array.from({ length: total - 1 }, (_, i) => ({ n: String(i + 2) }));
}

export async function generateMetadata({ params }: PageProps<'/blog/page/[n]'>) {
  return metadataFor(`/blog/page/${(await params).n}/`);
}

export default async function BlogListingPage({ params }: PageProps<'/blog/page/[n]'>) {
  return <ListingPage listing="blog" n={Number((await params).n)} />;
}
