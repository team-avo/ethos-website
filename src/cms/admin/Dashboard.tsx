import type { PayloadRequest } from 'payload';
import type { Activity } from '../../payload-types';

/*
  The dashboard's boxes, like WordPress's first screen: Welcome with quick links, At a
  Glance, Drafts in progress and Recent activity. Plain server-rendered HTML, no client
  JavaScript. Registered in payload.config.ts (admin.dashboard).
*/

type Props = { req: PayloadRequest };

const isAdmin = (req: PayloadRequest) => req.user?.role === 'admin';

const ago = (iso: string) => {
  const seconds = (new Date(iso).getTime() - Date.now()) / 1000;
  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  for (const [unit, size] of [
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ] as const) {
    if (Math.abs(seconds) >= size) return rtf.format(Math.round(seconds / size), unit);
  }
  return 'just now';
};

const when = (iso: string) =>
  new Date(iso).toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'America/Los_Angeles',
  }) + ' (LA time)';

export function Welcome({ req }: Props) {
  const name = (typeof req.user?.name === 'string' && req.user.name) || 'there';
  const actions = [
    { label: 'Write a blog post', href: '/admin/collections/posts/create' },
    { label: 'Add a page', href: '/admin/collections/pages/create' },
    { label: 'Upload photos', href: '/admin/collections/media/create' },
    { label: 'Add a team member', href: '/admin/collections/team/create' },
  ];
  return (
    <div className="ethos-box ethos-welcome">
      <h2>Welcome, {name}</h2>
      <p>Here is what you can do on the Ethos Recovery website.</p>
      <div className="ethos-welcome__actions">
        {actions.map((a) => (
          <a key={a.href} href={a.href} className="ethos-button">
            {a.label}
          </a>
        ))}
        <a href="/" target="_blank" rel="noopener" className="ethos-button ethos-button--quiet">
          View the website ↗
        </a>
      </div>
    </div>
  );
}

export async function AtAGlance({ req }: Props) {
  const { payload } = req;
  const count = async (collection: 'pages' | 'posts' | 'team', status?: string) =>
    (
      await payload.count({
        collection,
        where: status ? { _status: { equals: status } } : undefined,
        req,
        overrideAccess: false,
      })
    ).totalDocs;
  const [pages, pageDrafts, posts, postDrafts, team, photos] = await Promise.all([
    count('pages', 'published'),
    count('pages', 'draft'),
    count('posts', 'published'),
    count('posts', 'draft'),
    count('team', 'published'),
    payload.count({ collection: 'media', req, overrideAccess: false }).then((r) => r.totalDocs),
  ]);
  const rows = [
    { n: posts, label: 'Blog posts', drafts: postDrafts, href: '/admin/collections/posts' },
    { n: pages, label: 'Pages', drafts: pageDrafts, href: '/admin/collections/pages' },
    { n: team, label: 'Team members', drafts: 0, href: '/admin/collections/team' },
    { n: photos, label: 'Photos', drafts: 0, href: '/admin/collections/media' },
  ];
  return (
    <div className="ethos-box">
      <h3>At a Glance</h3>
      <ul className="ethos-glance">
        {rows.map((r) => (
          <li key={r.href}>
            <a href={r.href}>
              <strong>{r.n}</strong> {r.label}
            </a>
            {r.drafts > 0 && <span className="ethos-muted"> + {r.drafts} not published</span>}
          </li>
        ))}
      </ul>
      <p className="ethos-muted">Only published items are on the website.</p>
    </div>
  );
}

export async function Drafts({ req }: Props) {
  const { payload } = req;
  const kinds = [
    { collection: 'pages', label: 'Page', title: 'title' },
    { collection: 'posts', label: 'Post', title: 'title' },
    { collection: 'team', label: 'Team member', title: 'name' },
  ] as const;
  // Drafts not published yet, and published items with unpublished changes.
  const found = await Promise.all(
    kinds.map(async (kind) => {
      const { docs } = await payload.findVersions({
        collection: kind.collection,
        where: { and: [{ latest: { equals: true } }, { 'version._status': { equals: 'draft' } }] },
        sort: '-updatedAt',
        limit: 5,
        depth: 0,
        req,
        overrideAccess: false,
      });
      return docs.map((d) => {
        const version = d.version as unknown as Record<string, unknown>;
        return {
          kind: kind.label,
          title: String(version[kind.title] || 'Untitled'),
          href: `/admin/collections/${kind.collection}/${String(d.parent)}`,
          updatedAt: d.updatedAt,
        };
      });
    }),
  );
  const drafts = found
    .flat()
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 6);
  return (
    <div className="ethos-box">
      <h3>Drafts in progress</h3>
      {drafts.length ? (
        <ul className="ethos-list">
          {drafts.map((d) => (
            <li key={d.href}>
              <a href={d.href}>{d.title}</a>
              <span className="ethos-muted">
                {' '}
                {d.kind}, edited {ago(d.updatedAt)}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="ethos-muted">No unpublished changes. Everything is live.</p>
      )}
    </div>
  );
}

export async function RecentActivity({ req }: Props) {
  if (!isAdmin(req)) return null;
  const { docs } = await req.payload.find({
    collection: 'activity',
    sort: '-updatedAt',
    limit: 8,
    depth: 0,
    req,
    overrideAccess: false,
  });
  const verb: Record<Activity['action'], string> = {
    created: 'created',
    edited: 'edited',
    editedDraft: 'edited the draft of',
    published: 'published',
    unpublished: 'unpublished',
    deleted: 'deleted',
    uploaded: 'uploaded',
    loggedIn: 'logged in',
  };
  return (
    <div className="ethos-box">
      <h3>Recent activity</h3>
      {docs.length ? (
        <ul className="ethos-list">
          {docs.map((a) => {
            const item = a.item && typeof a.item === 'object' ? a.item : null;
            const title = a.itemTitle && (
              <>
                {' '}
                {a.area?.toLowerCase()}{' '}
                {item ? (
                  <a href={`/admin/collections/${item.relationTo}/${String(item.value)}`}>
                    {a.itemTitle}
                  </a>
                ) : (
                  <strong>{a.itemTitle}</strong>
                )}
              </>
            );
            return (
              <li key={a.id}>
                <strong>{a.who}</strong> {verb[a.action]}
                {title}
                <span className="ethos-muted" title={when(a.updatedAt)}>
                  {' '}
                  {ago(a.updatedAt)}
                </span>
                {a.changes && <div className="ethos-muted">Changed: {a.changes}</div>}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="ethos-muted">Nothing yet. Changes made in the CMS will show up here.</p>
      )}
      <p>
        <a href="/admin/collections/activity">See the full activity log →</a>
      </p>
    </div>
  );
}
