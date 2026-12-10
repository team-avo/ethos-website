import { StandardPage } from '@/components/templates/StandardPage';
import { metadataFor } from '@/lib/head';

export const metadata = metadataFor('/pulse-tms/');

export default function PulseTmsPage() {
  return <StandardPage slug="pulse-tms" />;
}
