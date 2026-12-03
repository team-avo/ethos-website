import type { Metadata } from 'next';
import { PageShell } from '@/components/layout/PageShell';

export const metadata: Metadata = {
  description: null,
  openGraph: {
    title: 'Page not found – Ethos Recovery | Sober Living Community in Los Angeles',
    type: 'website',
    images: [],
  },
  title: {
    absolute: 'Page not found – Ethos Recovery | Sober Living Community in Los Angeles',
  },
};

/** Port of the live theme's lib/structure/404. */
export default function NotFound() {
  return (
    <PageShell page="404" fullWidth>
      <div
        data-label="404/404"
        className="flex-1 flex flex-col items-center justify-center text-center"
      >
        <h1 className="text-4xl font-bold text-white mb-6">
          This page got lost, but you don&apos;t have to be.
        </h1>
        <p className="text-muted max-w-md mx-auto mb-10">
          The page you&apos;re looking for isn&apos;t here. Let&apos;s get you back on the path to
          recovery.
        </p>
        <a
          href="/"
          data-label="ui/link"
          className="self-start inline-block border-2 border-highlight text-white bg-transparent px-15 py-3 rounded-full font-semibold hover:bg-highlight hover:text-primary transition-[color,background-color] duration-300 mx-auto mt-12"
        >
          Go Back Home
        </a>
      </div>
    </PageShell>
  );
}
