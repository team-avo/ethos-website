import { StandardPage } from '@/components/templates/StandardPage';
import { metadataFor } from '@/lib/head';

export const metadata = metadataFor('/sober-living-questions-checklist/');

export default function SoberLivingQuestionsChecklistPage() {
  return <StandardPage slug="sober-living-questions-checklist" />;
}
