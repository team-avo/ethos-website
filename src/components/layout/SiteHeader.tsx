'use client';

import { useEffect, useState } from 'react';
import { EbookIcon } from '@/components/icons';
import { MobileDrawer } from '@/components/layout/MobileDrawer';
import { NavDropdown } from '@/components/layout/NavDropdown';
import { business } from '@/data/business';
import { isGroup, primaryNav } from '@/data/nav';

/** Port of the live theme's lib/structure/header (markup and classes unchanged). */
export function SiteHeader() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.scrollLock = String(open);
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <div>
      <header
        data-label="header/header"
        className="bg-primary fixed top-0 z-100 flex w-full flex-col items-center shadow-[0px_2px_45px_var(--color-banner)]"
      >
        <div
          data-label="cta/banner"
          className="bg-banner flex h-8 w-full items-center justify-center text-sm text-white"
        >
          <a href="/ebook-about-addiction/" className="flex items-center justify-center gap-2">
            <span aria-hidden="true">
              <EbookIcon className="size-5" />
            </span>
            <span>Download our FREE quick-start pack</span>
          </a>
        </div>

        <div className="w-full py-2">
          <div className="max-w-container tablet:px-6 desktop:px-8 mx-auto w-full px-4">
            <div className="flex items-center justify-between">
              <a href="/" aria-label={`${business.logo.alt} — Home`}>
                <img src={business.logo.src} alt={business.logo.alt} className="h-15 w-auto" />
              </a>

              <nav className="desktop:flex ml-auto hidden" aria-label="Primary navigation">
                <ul
                  data-label="nav/menu"
                  data-variant="inline"
                  className="mb-0 flex items-center gap-6 text-base font-medium text-white"
                >
                  {primaryNav.map((item) =>
                    isGroup(item) ? (
                      <li key={item.label} className="menu-item-has-children relative">
                        <NavDropdown group={item} />
                      </li>
                    ) : (
                      <li key={item.href} className="relative">
                        <a href={item.href} className="block whitespace-nowrap transition-colors">
                          {item.label}
                        </a>
                      </li>
                    ),
                  )}
                </ul>
              </nav>

              <button
                type="button"
                data-label="ui/hamburger"
                className="desktop:hidden hover:text-highlight focus-visible:ring-highlight ml-auto flex size-11 items-center justify-center rounded-md text-white transition focus:outline-none focus-visible:ring-2"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                aria-controls="mobile-nav"
                aria-label="Toggle menu"
              >
                <svg
                  className="size-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    className="x-show"
                    data-open={!open}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                  <path
                    className="x-show"
                    data-open={open}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      <MobileDrawer open={open} onClose={() => setOpen(false)} />
    </div>
  );
}
