import type { ReactNode } from 'react';

/**
 * The live theme's page wrapper (lib/partials/page-open.php). On WordPress the
 * data attributes sit on <body>; Next shares one <body> across routes, so they go
 * on a box-less wrapper instead. Every page renders its content inside this.
 */
export function PageShell({
  page,
  postType,
  mainClassName = '',
  children,
}: {
  /** WordPress page slug, e.g. "home", "blog", "meet-our-team". */
  page?: string;
  postType?: 'post' | 'page' | 'team_member';
  mainClassName?: string;
  children: ReactNode;
}) {
  return (
    <div className="page-shell" data-page={page} data-post-type={postType}>
      <div id="page-content" className="flex flex-1 flex-col pt-(--ethos-height-header)">
        <main
          id="primary-content"
          tabIndex={-1}
          className={`flex flex-1 flex-col ${mainClassName}`}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
