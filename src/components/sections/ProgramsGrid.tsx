import { ContentCard } from '@/components/sections/ContentCard';
import { programs } from '@/data/programs';

export function ProgramsGrid() {
  return (
    <div data-label="front-page/programs" className="max-w-container desktop:px-8 mx-auto px-6">
      <div className="mb-12 text-center">
        <h2 className="text-highlight text-4xl font-semibold">
          Structured Support, Balanced Independence, and Community-Focused Recovery Across Los
          Angeles
        </h2>
      </div>
      <div className="tablet:grid-cols-2 desktop:grid-cols-3 grid gap-6">
        {programs.map((p) => (
          <ContentCard key={p.href} href={p.href} title={p.title} body={p.description} />
        ))}
      </div>
    </div>
  );
}
