import type { ImgHTMLAttributes } from 'react';
import pagesData from '@/content/pages.json';
import teamData from '@/content/team.json';

/** Attributes of an <img>, as the live site renders it (srcset included). */
export type LiveImage = ImgHTMLAttributes<HTMLImageElement>;

export type StandardPage = {
  /** WordPress page id; the landing pages' own CSS targets `.page-id-<id>`. */
  id: number;
  title: string;
  thumb: LiveImage | null;
  html: string;
  css: string;
  lightbox?: { overlay: string; data: string };
  /** Resources guides: shows the author, last updated date and table of contents. */
  guide?: {
    /** Slug from src/data/authors.ts. */
    author: string;
    /** YYYY-MM-DD; change it only when the content changes. */
    updated: string;
  };
};

export type TeamMember = {
  slug: string;
  name: string;
  /** Shown right after the name, e.g. ", CADC-III, CCMI-M". */
  credentials: string;
  role: string;
  photo: LiveImage;
  linkedin?: string;
  html: string;
  css: string;
};

const pages = pagesData as unknown as Record<string, StandardPage>;

export type PageSlug = keyof typeof pagesData;

export function getPage(slug: PageSlug): StandardPage {
  return pages[slug];
}

export const team = teamData as unknown as TeamMember[];
