import { ScorecardForm } from '@/components/ScorecardForm';
import { StandardPage } from '@/components/templates/StandardPage';
import { metadataFor } from '@/lib/head';

export const metadata = metadataFor('/sober-living-questions-checklist/');

export default function SoberLivingQuestionsChecklistPage() {
  return (
    <>
      {/* 660 KB of Gravity Forms CSS: only this page needs it, so it stays out of the bundle. */}
      {/* eslint-disable-next-line @next/next/no-css-tags */}
      <link rel="stylesheet" href="/styles/gravity-forms.css" precedence="high" />
      <StandardPage slug="sober-living-questions-checklist" />
      <ScorecardForm />
    </>
  );
}
