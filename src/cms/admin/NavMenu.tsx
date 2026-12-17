'use client';

import { Link, NavGroup } from '@payloadcms/ui';
import { usePathname } from 'next/navigation';

export type MenuLink = { label: string; href: string };
export type MenuSection = { label: string; links: MenuLink[] };

/** The menu's links: Dashboard on top, then WordPress-style sections, then the website. */
export function NavMenu({ sections }: { sections: MenuSection[] }) {
  const pathname = usePathname().replace(/\/$/, '') || '/';

  // The link for the page you're on: the longest one that matches the address.
  const all = [{ label: 'Dashboard', href: '/admin' }, ...sections.flatMap((s) => s.links)];
  const current = all
    .filter(
      ({ href }) => pathname === href || (href !== '/admin' && pathname.startsWith(`${href}/`)),
    )
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  const item = ({ label, href }: MenuLink, extra?: string) => {
    const content = (
      <>
        {current === href && <div className="nav__link-indicator" />}
        <span className="nav__link-label">{label}</span>
      </>
    );
    const className = `nav__link${extra ? ` ${extra}` : ''}`;
    return pathname === href ? (
      <div className={className} key={href}>
        {content}
      </div>
    ) : (
      <Link className={className} href={href} key={href} prefetch={false}>
        {content}
      </Link>
    );
  };

  return (
    <>
      {item({ label: 'Dashboard', href: '/admin' }, 'ethos-nav__dashboard')}
      {sections.map((section) => (
        <NavGroup key={section.label} label={section.label}>
          {section.links.map((link) => item(link))}
        </NavGroup>
      ))}
      <a className="nav__link ethos-nav__site" href="/" target="_blank" rel="noopener">
        <span className="nav__link-label">View Website ↗</span>
      </a>
    </>
  );
}
