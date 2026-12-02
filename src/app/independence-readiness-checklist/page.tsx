import { StandardPage } from '@/components/templates/StandardPage';
import { metadataFor } from '@/lib/head';

export const metadata = metadataFor('/independence-readiness-checklist/');

export default function IndependenceReadinessChecklistPage() {
  return <StandardPage slug="independence-readiness-checklist" />;
}
