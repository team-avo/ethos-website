import { StandardPage } from '@/components/templates/StandardPage';
import { metadataFor } from '@/lib/head';

export const metadata = metadataFor('/substance-abuse-support/');

export default function SubstanceAbuseSupportPage() {
  return <StandardPage slug="substance-abuse-support" />;
}
