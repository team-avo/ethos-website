import { StandardPage } from '@/components/templates/StandardPage';
import { metadataFor } from '@/lib/head';

export const metadata = metadataFor('/mental-health-support/');

export default function MentalHealthSupportPage() {
  return <StandardPage slug="mental-health-support" />;
}
