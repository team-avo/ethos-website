'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { ChevronIcon } from '@/components/icons';
import type { NavGroup } from '@/data/nav';

/** Set when a press closed an open menu, so the same click doesn't open another. */
let swallowClick = false;

/**
 * Desktop dropdown. Same behaviour as the live site's Alpine `x-menu`: opens on
 * click (not hover), closes on outside click, Escape or Tab; arrow keys, Home, End
 * and typing a letter move the highlight; the highlight follows the mouse. Clicking
 * another menu's button while one is open only closes the open one.
 */
export function NavDropdown({ group }: { group: NavGroup }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const id = useId();
  const last = group.items.length - 1;

  useEffect(() => {
    if (!open) return;
    list.current?.focus({ preventScroll: true });
    const onPointerDown = (e: PointerEvent) => {
      if (root.current?.contains(e.target as Node)) return;
      setOpen(false);
      setActive(-1);
      swallowClick = (e.target as Element).closest('[data-nav-button]') !== null;
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  function show(index: number) {
    setActive(index);
    setOpen(true);
  }

  function close() {
    setOpen(false);
    setActive(-1);
    button.current?.focus({ preventScroll: true });
  }

  function onButtonClick() {
    if (swallowClick) {
      swallowClick = false;
      return;
    }
    if (open) close();
    else show(-1);
  }

  function onButtonKeyDown(e: KeyboardEvent) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      show(-1);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      show(0);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      show(last);
    }
  }

  function onListKeyDown(e: KeyboardEvent) {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setActive((i) => Math.min(i + 1, last));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setActive((i) => (i < 0 ? last : Math.max(i - 1, 0)));
        break;
      case 'Home':
      case 'PageUp':
        e.preventDefault();
        setActive(0);
        break;
      case 'End':
      case 'PageDown':
        e.preventDefault();
        setActive(last);
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (active >= 0) list.current?.querySelectorAll('a')[active]?.click();
        close();
        break;
      case 'Escape':
        e.preventDefault();
        close();
        break;
      case 'Tab':
        setOpen(false);
        setActive(-1);
        break;
      default:
        if (e.key.length === 1) {
          const match = group.items.findIndex((item) =>
            item.label.toLowerCase().startsWith(e.key.toLowerCase()),
          );
          if (match >= 0) setActive(match);
        }
    }
  }

  return (
    <div ref={root} className="relative">
      <button
        ref={button}
        type="button"
        id={`${id}-button`}
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={`${id}-items`}
        data-nav-button=""
        onClick={onButtonClick}
        onKeyDown={onButtonKeyDown}
        className="flex items-center gap-1.5 whitespace-nowrap"
      >
        {group.label}
        <ChevronIcon className="size-4 shrink-0 transition-transform duration-200" />
      </button>
      <ul
        ref={list}
        id={`${id}-items`}
        role="menu"
        tabIndex={-1}
        aria-labelledby={`${id}-button`}
        aria-activedescendant={open && active >= 0 ? `${id}-item-${active}` : undefined}
        data-open={open}
        onKeyDown={onListKeyDown}
        className="x-show x-show-top-left bg-primary absolute top-full left-0 z-10 mt-2 w-max rounded-lg border border-white/10 py-1 shadow-lg outline-none"
      >
        {group.items.map((item, i) => (
          <li key={item.href} className="relative" role="none">
            <a
              id={`${id}-item-${i}`}
              role="menuitem"
              tabIndex={-1}
              href={item.href}
              onMouseMove={() => setActive(i)}
              onMouseLeave={() => setActive(-1)}
              className={`block px-4 py-2 text-white transition-colors focus:outline-none ${
                active === i ? 'bg-white/10' : ''
              }`}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
