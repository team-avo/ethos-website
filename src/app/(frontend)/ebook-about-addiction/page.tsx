import { StandardPage } from '@/components/templates/StandardPage';
import { metadataFor } from '@/lib/head';

export const metadata = metadataFor('/ebook-about-addiction/');

export default function EbookAboutAddictionPage() {
  return <StandardPage slug="ebook-about-addiction" />;
}
