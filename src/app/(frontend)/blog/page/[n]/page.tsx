import { ListingPage } from '@/components/templates/ListingPage';
import { metadataFor } from '@/lib/head';
import { getListing, pageCount } from '@/lib/posts';

// Pages added by newly published posts render on first visit; out-of-range page
// numbers are a real 404 (ListingPage checks).
export const dynamicParams = true;

export async function generateStaticParams() {
  const total = pageCount((await getListing('blog'))!);
  return Array.from({ length: total - 1 }, (_, i) => ({ n: String(i + 2) }));
}

export async function generateMetadata({ params }: PageProps<'/blog/page/[n]'>) {
  return metadataFor(`/blog/page/${(await params).n}/`);
}

export default async function BlogListingPage({ params }: PageProps<'/blog/page/[n]'>) {
  return <ListingPage listing="blog" n={Number((await params).n)} />;
}
