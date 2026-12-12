import { ListingPage } from '@/components/templates/ListingPage';
import { metadataFor } from '@/lib/head';
import { archiveSlugs, getListing, pageCount } from '@/lib/posts';

type Props = PageProps<'/post/category/[slug]/page/[n]'>;

// See ../../page.tsx: new pages render on first visit, anything out of range is a 404.
export const dynamicParams = true;

export async function generateStaticParams() {
  const params: { slug: string; n: string }[] = [];
  for (const slug of await archiveSlugs('category')) {
    const total = pageCount((await getListing(`post/category/${slug}`))!);
    for (let n = 2; n <= total; n++) params.push({ slug, n: String(n) });
  }
  return params;
}

export async function generateMetadata({ params }: Props) {
  const { slug, n } = await params;
  const listing = await getListing(`post/category/${slug}`);
  return listing ? metadataFor(`/post/category/${slug}/page/${n}/`, listing.title) : {};
}

export default async function CategoryListingPage({ params }: Props) {
  const { slug, n } = await params;
  return <ListingPage listing={`post/category/${slug}`} n={Number(n)} />;
}
