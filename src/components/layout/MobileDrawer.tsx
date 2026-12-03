'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { ChevronIcon } from '@/components/icons';
import { isGroup, primaryNav, type NavGroup } from '@/data/nav';

/** Alpine `x-collapse`: animates height over 250ms, then hides the list. */
function useCollapse(expanded: boolean) {
  const ref = useRef<HTMLUListElement>(null);
  const first = useRef(true);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (first.current) {
      first.current = false;
      return; // server markup already has the closed state
    }
    el.style.overflow = 'hidden';
    el.style.transitionProperty = 'height';
    el.style.transitionDuration = '250ms';
    const from = el.hidden ? 0 : el.getBoundingClientRect().height;
    el.hidden = false;
    el.style.height = 'auto';
    const to = expanded ? el.getBoundingClientRect().height : 0;
    el.style.height = `${from}px`;
    void el.offsetHeight; // commit the start height before animating
    el.style.height = `${to}px`;
    const done = window.setTimeout(() => {
      el.style.height = expanded ? 'auto' : '0px';
      if (expanded) el.style.overflow = '';
      else el.hidden = true;
    }, 250);
    return () => window.clearTimeout(done);
  }, [expanded]);

  return ref;
}

function DrawerGroup({ group }: { group: NavGroup }) {
  const [expanded, setExpanded] = useState(false);
  const list = useCollapse(expanded);
  return (
    <li className="menu-item-has-children relative">
      <div data-menu-parent="">
        <button type="button" aria-expanded={expanded} onClick={() => setExpanded((v) => !v)}>
          <span>{group.label}</span>
          <ChevronIcon
            className={`size-4 shrink-0 transition-transform duration-200 opacity-60 ${
              expanded ? 'rotate-180' : ''
            }`}
          />
        </button>
        <ul ref={list} hidden className="mt-3 space-y-3 pl-4">
          {group.items.map((item) => (
            <li key={item.href} className="relative">
              <a href={item.href} className="block">
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}

export function MobileDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  // Closing the drawer also collapses its groups (live: @drawer-close). Remounting
  // them does that; the count only changes when the drawer opens.
  const [openCount, setOpenCount] = useState(0);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setOpenCount((n) => n + 1);
  }

  return (
    <>
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`desktop:hidden fixed inset-x-0 top-(--ethos-height-header) bottom-0 z-95 bg-black/60 transition-opacity duration-300 ease-in-out ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />
      <nav
        id="mobile-nav"
        data-label="ui/drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
        inert={!open}
        className={`desktop:hidden bg-primary fixed top-(--ethos-height-header) right-0 bottom-0 z-100 w-80 overflow-y-auto px-8 pt-4 pb-12 shadow-2xl transition-transform duration-500 ease-in-out ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <ul key={openCount} data-label="nav/menu" data-variant="drawer" className="space-y-5">
          {primaryNav.map((item) =>
            isGroup(item) ? (
              <DrawerGroup key={item.label} group={item} />
            ) : (
              <li key={item.href} className="relative">
                <a href={item.href} className="block">
                  {item.label}
                </a>
              </li>
            ),
          )}
        </ul>
      </nav>
    </>
  );
}
