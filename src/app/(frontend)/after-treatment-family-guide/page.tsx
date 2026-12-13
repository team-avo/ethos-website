import { StandardPage } from '@/components/templates/StandardPage';
import { metadataFor } from '@/lib/head';

export const metadata = metadataFor('/after-treatment-family-guide/');

export default function AfterTreatmentFamilyGuidePage() {
  return <StandardPage slug="after-treatment-family-guide" />;
}
