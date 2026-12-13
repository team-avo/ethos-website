import { StandardPage } from '@/components/templates/StandardPage';
import { metadataFor } from '@/lib/head';

export const metadata = metadataFor('/ethos-flagship-program/');

export default function EthosFlagshipProgramPage() {
  return <StandardPage slug="ethos-flagship-program" />;
}
