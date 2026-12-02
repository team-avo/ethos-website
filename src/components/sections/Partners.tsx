import { ContentCard } from '@/components/sections/ContentCard';
import { partners } from '@/data/partners';

export function Partners() {
  return (
    <div data-label="front-page/partners" className="max-w-container desktop:px-8 mx-auto px-6">
      <div className="mb-12 text-center">
        <h2 className="text-highlight text-4xl font-semibold">Community Partners</h2>
      </div>
      <div className="tablet:grid-cols-2 grid gap-6">
        {partners.map((p) => (
          <ContentCard
            key={p.href}
            href={p.href}
            title={p.name}
            body={p.blurb}
            image={{ src: p.logoSrc, alt: p.logoAlt }}
          />
        ))}
      </div>
    </div>
  );
}
