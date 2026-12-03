import { StandardPage } from '@/components/templates/StandardPage';
import { metadataFor } from '@/lib/head';

export const metadata = metadataFor('/the-ethos-difference/');

export default function TheEthosDifferencePage() {
  return <StandardPage slug="the-ethos-difference" />;
}
