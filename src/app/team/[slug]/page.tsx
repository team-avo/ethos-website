import { notFound } from 'next/navigation';
import { LinkedInIcon } from '@/components/icons';
import { PageShell } from '@/components/layout/PageShell';
import { metadataFor } from '@/lib/head';
import { team } from '@/lib/pages';

// Anything else is a real 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return team.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<'/team/[slug]'>) {
  return metadataFor(`/team/${(await params).slug}/`);
}

/** Port of the live team plugin's single-team_member template. */
export default async function TeamMemberPage({ params }: PageProps<'/team/[slug]'>) {
  const { slug } = await params;
  const member = team.find((m) => m.slug === slug);
  if (!member) notFound();

  return (
    <PageShell path={`/team/${slug}/`} postType="team-member" css={member.css}>
      <article data-label="team/single-member">
        <figure>
          <img {...member.photo} alt={member.photo.alt ?? ''} />
        </figure>
        <hgroup className="mt-6">
          <div className="flex items-baseline">
            <h1 className="text-3xl tablet:text-4xl font-bold">{member.name}</h1>
            {member.credentials && <p className="text-xl text-neutral-400">{member.credentials}</p>}
          </div>
          {member.role && <p className="text-neutral-400 text-lg">{member.role}</p>}
        </hgroup>
        {member.linkedin && (
          <a
            href={member.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${member.name} on LinkedIn (opens in a new tab)`}
            className="team-linkedin mt-4 font-semibold text-highlight"
          >
            <LinkedInIcon className="w-4 h-4" />
            LinkedIn
          </a>
        )}
        <div className="prose max-w-none mt-12" dangerouslySetInnerHTML={{ __html: member.html }} />
      </article>
    </PageShell>
  );
}
