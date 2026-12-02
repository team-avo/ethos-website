import type { Metadata } from 'next';
import { PageShell } from '@/components/layout/PageShell';
import { HomeHero, HeroVideoSection } from '@/components/sections/HomeHero';
import { LeadMagnet } from '@/components/sections/LeadMagnet';
import { Partners } from '@/components/sections/Partners';
import { ProgramsGrid } from '@/components/sections/ProgramsGrid';
import { Testimonials } from '@/components/sections/Testimonials';
import { SchemaOrg } from '@/components/seo/SchemaOrg';
import { business } from '@/data/business';

const title = `Sober Living for Men in Los Angeles | ${business.name}`;
const description =
  'Structured sober living for men in Los Angeles. Three levels of support, from our Flagship Program to recovery apartments in Culver City. Talk with our team.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: '/' },
};

export default async function HomePage() {
  'use cache';
  return (
    <PageShell page="home">
      <SchemaOrg
        types={['LocalBusiness', 'WebSite']}
        page={{ url: business.url, title, description }}
      />
      <HomeHero />
      <HeroVideoSection />
      <section
        data-label="front-page/callout"
        className="bg-primary desktop:py-28 desktop:gap-28 flex flex-col gap-20 py-20"
      >
        <ProgramsGrid />
        <LeadMagnet />
        <Partners />
      </section>
      <Testimonials />
    </PageShell>
  );
}
