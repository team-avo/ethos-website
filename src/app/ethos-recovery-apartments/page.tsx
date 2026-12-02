import { StandardPage } from '@/components/templates/StandardPage';
import { metadataFor } from '@/lib/head';

export const metadata = metadataFor('/ethos-recovery-apartments/');

export default function EthosRecoveryApartmentsPage() {
  return <StandardPage slug="ethos-recovery-apartments" />;
}
