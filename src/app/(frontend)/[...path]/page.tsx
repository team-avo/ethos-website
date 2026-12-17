import { draftMode } from 'next/headers';
import { notFound } from 'next/navigation';
import { Banner, PageSections } from '@/components/blocks/PageSections';
import { DraftPreview } from '@/components/cms/DraftPreview';
import { CONTAINED, PageShell } from '@/components/layout/PageShell';
import { allCmsPageAddresses, getCmsPage } from '@/lib/cms-pages';
import { headToMetadata } from '@/lib/head';
import { mediaImage } from '@/lib/images';

/*
  Every address no other route answers: a page made in the CMS, or a 404. Pages
  published after a build get theirs on the first visit.
*/
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await allCmsPageAddresses()).map((address) => ({ path: address.split('/') }));
}

async function load(params: PageProps<'/[...path]'>['params']) {
  const address = (await params).path.join('/');
  // Draft mode is only ever on for a logged-in editor (see app/next/preview).
  const { isEnabled: draft } = await draftMode();
  return { address, draft, found: await getCmsPage(address, draft) };
}

export async function generateMetadata({ params }: PageProps<'/[...path]'>) {
  const { found } = await load(params);
  // Without a page this is the site's 404, which brings its own head.
  if (!found) notFound();
  return headToMetadata(found.head);
}

export default async function CmsPage({ params }: PageProps<'/[...path]'>) {
  const { address, draft, found } = await load(params);
  if (!found) notFound();
  const { page, head } = found;
  // A draft can still be without sections.
  const sections = page.sections ?? [];
  const banner = sections[0]?.blockType === 'banner' ? sections[0] : null;
  // Same as the theme's featured image (components/templates/StandardPage.tsx).
  const featured = mediaImage(page.featuredPhoto, {
    className: 'w-full h-[400px] object-cover rounded-3xl wp-post-image',
    sizes: '(max-width: 1200px) 100vw, 1200px',
    fetchPriority: 'high',
  });

  return (
    <PageShell page={address} jsonLd={head.jsonLd} fullWidth={Boolean(banner)}>
      {banner && <Banner section={banner} />}
      <article data-label="page/page" className={banner ? CONTAINED : undefined}>
        {!banner && <h1>{page.title}</h1>}
        {!banner && featured && <img {...featured} alt={featured.alt ?? ''} />}
        <div className={`prose max-w-none${banner ? '' : ' mt-12'}`}>
          <PageSections sections={banner ? sections.slice(1) : sections} />
        </div>
      </article>
      {draft && <DraftPreview path={`/${address}/`} />}
    </PageShell>
  );
}
