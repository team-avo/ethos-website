import { PageShell } from '@/components/layout/PageShell';
import { HomeHero, HeroVideoSection } from '@/components/sections/HomeHero';
import { LeadMagnet } from '@/components/sections/LeadMagnet';
import { Partners } from '@/components/sections/Partners';
import { ProgramsGrid } from '@/components/sections/ProgramsGrid';
import { Testimonials } from '@/components/sections/Testimonials';
import { metadataFor } from '@/lib/head';

export const metadata = metadataFor('/');

export default function HomePage() {
  return (
    <PageShell path="/" page="home" fullWidth>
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
