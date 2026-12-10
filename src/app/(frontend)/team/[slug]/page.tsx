import { draftMode } from 'next/headers';
import { notFound } from 'next/navigation';
import { DraftPreview } from '@/components/cms/DraftPreview';
import { PageShell } from '@/components/layout/PageShell';
import { headToMetadata } from '@/lib/head';
import { allTeamSlugs, getTeamMember } from '@/lib/team';

// Profiles published in the CMS after a build get their page on first visit; any slug
// that isn't a published profile is a real 404 (notFound below).
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await allTeamSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<'/team/[slug]'>) {
  const { isEnabled: draft } = await draftMode();
  const member = await getTeamMember((await params).slug, { draft });
  return member ? headToMetadata(member.head) : {};
}

/** Port of the live team plugin's single-team_member template. */
export default async function TeamMemberPage({ params }: PageProps<'/team/[slug]'>) {
  const { slug } = await params;
  // Draft mode is only ever on for a logged-in editor (see app/next/preview).
  const { isEnabled: draft } = await draftMode();
  const member = await getTeamMember(slug, { draft });
  if (!member) notFound();

  return (
    <PageShell jsonLd={member.head.jsonLd} postType="team-member" css={member.css}>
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
        <div className="prose max-w-none mt-12" dangerouslySetInnerHTML={{ __html: member.html }} />
      </article>
      {draft && <DraftPreview path={`/team/${slug}/`} />}
    </PageShell>
  );
}
