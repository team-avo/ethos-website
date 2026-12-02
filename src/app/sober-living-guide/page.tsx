import { StandardPage } from '@/components/templates/StandardPage';
import { metadataFor } from '@/lib/head';

export const metadata = metadataFor('/sober-living-guide/');

export default function SoberLivingGuidePage() {
  return <StandardPage slug="sober-living-guide" />;
}
