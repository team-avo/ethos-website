import { StandardPage } from '@/components/templates/StandardPage';
import { metadataFor } from '@/lib/head';

export const metadata = metadataFor('/terms-and-conditions/');

export default function TermsAndConditionsPage() {
  return <StandardPage slug="terms-and-conditions" />;
}
