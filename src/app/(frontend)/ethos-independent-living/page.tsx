import { StandardPage } from '@/components/templates/StandardPage';
import { metadataFor } from '@/lib/head';

export const metadata = metadataFor('/ethos-independent-living/');

export default function EthosIndependentLivingPage() {
  return <StandardPage slug="ethos-independent-living" />;
}
