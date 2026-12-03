import { StandardPage } from '@/components/templates/StandardPage';
import { metadataFor } from '@/lib/head';

export const metadata = metadataFor('/outcomes/');

export default function OutcomesPage() {
  return <StandardPage slug="outcomes" />;
}
