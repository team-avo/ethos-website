import { StandardPage } from '@/components/templates/StandardPage';
import { metadataFor } from '@/lib/head';

export const metadata = metadataFor('/lifestyle-interventions/');

export default function LifestyleInterventionsPage() {
  return <StandardPage slug="lifestyle-interventions" />;
}
