import { StandardPage } from '@/components/templates/StandardPage';
import { metadataFor } from '@/lib/head';

export const metadata = metadataFor('/interventions/');

export default function InterventionsPage() {
  return <StandardPage slug="interventions" />;
}
