import type { CollectionSlug, ServerProps } from 'payload';
import { Logout } from '@payloadcms/ui';
import { NavHamburger, NavWrapper } from '@payloadcms/next/client';
import { NavMenu, type MenuSection } from './NavMenu';

/*
  The CMS menu, laid out like WordPress's so people who know WordPress find their way:
  Dashboard, Posts, Media, Pages, Team, Users, Settings, each with its "All ..." and
  "Add New ..." links. Payload's own wrapper, mobile menu button and log out are kept.
  A person only sees what they're allowed to open.
*/
export function Nav({ permissions, visibleEntities }: ServerProps) {
  const can = (slug: string, what: 'read' | 'create') =>
    Boolean(
      visibleEntities?.collections.includes(slug as CollectionSlug) &&
      permissions?.collections?.[slug as CollectionSlug]?.[what],
    );
  const list = (slug: string, label: string) =>
    can(slug, 'read') ? [{ label, href: `/admin/collections/${slug}` }] : [];
  const add = (slug: string, label: string) =>
    can(slug, 'create') ? [{ label, href: `/admin/collections/${slug}/create` }] : [];

  const sections: MenuSection[] = [
    {
      label: 'Posts',
      links: [
        ...list('posts', 'All Posts'),
        ...add('posts', 'Add New Post'),
        ...list('categories', 'Categories'),
        ...list('tags', 'Tags'),
      ],
    },
    { label: 'Media', links: [...list('media', 'Library'), ...add('media', 'Add New Photo')] },
    { label: 'Pages', links: [...list('pages', 'All Pages'), ...add('pages', 'Add New Page')] },
    {
      label: 'Team',
      links: [...list('team', 'All Team Members'), ...add('team', 'Add New Member')],
    },
    {
      label: 'Users',
      links: [
        ...list('users', 'All Users'),
        ...add('users', 'Add New User'),
        { label: 'Your Profile', href: '/admin/account' },
      ],
    },
    {
      label: 'Settings',
      links: [
        ...(visibleEntities?.globals.includes('blog')
          ? [{ label: 'Blog', href: '/admin/globals/blog' }]
          : []),
        ...list('activity', 'Activity Log'),
      ],
    },
  ];

  return (
    <NavWrapper baseClass="nav">
      <nav className="nav__wrap">
        <NavMenu sections={sections.filter((s) => s.links.length)} />
        <div className="nav__controls">
          <Logout />
        </div>
      </nav>
      <div className="nav__header">
        <div className="nav__header-content">
          <NavHamburger baseClass="nav" />
        </div>
      </div>
    </NavWrapper>
  );
}
