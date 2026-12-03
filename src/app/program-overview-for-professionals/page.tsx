import { StandardPage } from '@/components/templates/StandardPage';
import { metadataFor } from '@/lib/head';

export const metadata = metadataFor('/program-overview-for-professionals/');

export default function ProgramOverviewForProfessionalsPage() {
  return <StandardPage slug="program-overview-for-professionals" />;
}
