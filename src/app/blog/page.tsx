import { ListingPage } from '@/components/templates/ListingPage';
import { metadataFor } from '@/lib/head';

export const metadata = metadataFor('/blog/');

export default function BlogPage() {
  return <ListingPage listing="blog" />;
}
