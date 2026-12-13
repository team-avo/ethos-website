import { StandardPage } from '@/components/templates/StandardPage';
import { metadataFor } from '@/lib/head';

export const metadata = metadataFor('/meet-our-team/');

export default function MeetOurTeamPage() {
  return <StandardPage slug="meet-our-team" />;
}
