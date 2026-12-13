import { StandardPage } from '@/components/templates/StandardPage';
import { metadataFor } from '@/lib/head';

export const metadata = metadataFor('/privacy-policy/');

export default function PrivacyPolicyPage() {
  return <StandardPage slug="privacy-policy" />;
}
