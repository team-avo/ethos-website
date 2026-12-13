'use client';

import { useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import { RefreshRouteOnSave } from '@payloadcms/live-preview-react';

const noSubscribe = () => () => {};

/**
 * Only rendered in draft preview (never for public visitors): a small bar saying this is
 * a draft, and a listener that re-renders the page each time the editor saves, so the
 * CMS's Live Preview panel follows what's being typed.
 */
export function DraftPreview({ path }: { path: string }) {
  const router = useRouter();
  // This page's own origin (the CMS runs on the same site). null while server-rendering.
  const origin = useSyncExternalStore(noSubscribe, () => window.location.origin, () => null);

  return (
    <>
      {origin && <RefreshRouteOnSave refresh={() => router.refresh()} serverURL={origin} />}
      <div
        role="status"
        style={{
          position: 'fixed',
          bottom: 16,
          left: 16,
          zIndex: 1000,
          background: '#111',
          color: '#fff',
          border: '1px solid rgba(255,255,255,.25)',
          borderRadius: 999,
          padding: '8px 16px',
          font: '600 13px/1.2 system-ui, sans-serif',
        }}
      >
        Draft preview ·{' '}
        <a href={`/next/exit-preview/?path=${encodeURIComponent(path)}`} style={{ color: '#fff', textDecoration: 'underline' }}>
          Exit
        </a>
      </div>
    </>
  );
}
