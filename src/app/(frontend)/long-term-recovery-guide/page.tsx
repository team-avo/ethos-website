import { StandardPage } from '@/components/templates/StandardPage';
import { metadataFor } from '@/lib/head';

export const metadata = metadataFor('/long-term-recovery-guide/');

export default function LongTermRecoveryGuidePage() {
  return <StandardPage slug="long-term-recovery-guide" />;
}
