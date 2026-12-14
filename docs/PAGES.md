# Pages in the CMS

Editors build a page from ready-made sections: Text, Photo and text, Photo, Photo
gallery, Video, Columns, Questions and answers, Highlighted box, Buttons, Banner. They
can add, edit, reorder and remove sections, choose photos, preview a draft and publish.
A new kind of section, or a new look for one, needs a developer.

A page made in the CMS answers at its "Page address" (`about`, or `programs/family`).
Pages that still live in code win over the CMS, so those addresses are refused in the
editor (`src/data/coded-pages.ts`). The home page is still in code.

## Where things are

| What                          | File                                     | On another site         |
| ----------------------------- | ---------------------------------------- | ----------------------- |
| The sections and their fields | `src/cms/blocks/index.ts`                | copy                    |
| The Pages collection          | `src/cms/collections/Pages.ts`           | copy                    |
| Editor fixes, SEO helpers     | `src/cms/editor/`, `src/cms/seo.ts`      | copy, change the domain |
| YouTube and Vimeo addresses   | `src/cms/video.ts`                       | copy                    |
| Reading pages                 | `src/lib/cms-pages.ts`                   | copy                    |
| The route                     | `src/app/(frontend)/[...path]/page.tsx`  | copy, use its layout    |
| **How the sections look**     | `src/components/blocks/PageSections.tsx` | **redraw**              |
| Their styles (`.page-*`)      | `src/styles/globals.css`                 | **redraw**              |
| Addresses answered by code    | `src/data/coded-pages.ts`                | **write its own list**  |
| Moving WordPress pages        | `src/cms/import/htmlToSections.ts`       | only from WordPress     |

Also needed there: the photo helpers in `src/lib/images.ts`, the preview routes in
`src/app/next/`, `src/cms/preview.ts`, `src/cms/access.ts`, `src/cms/hooks/revalidate.ts`,
the sitemap and head entries, and `Pages` in `payload.config.ts`. The `legacyHead` field
only keeps WordPress's old meta tags; leave it out on a site that has none.

## Move another page

1. `CHECK=1 npm run cms:import-pages` lists, for each page, the parts that don't have a
   section yet. An empty list doesn't prove the page looks the same: compare it.
2. Teach `htmlToSections.ts` the missing parts, if any.
3. Add the address to `MOVED` in `scripts/cms/import-pages.ts`, write alt text for its
   photos there, delete its route in `app/(frontend)`, and take it off
   `src/data/coded-pages.ts`.
4. `npm run cms:import-pages`, then compare the page with the old one. The import only
   adds missing pages and never overwrites an editor's work.

## Add a kind of section

Add the block to `src/cms/blocks/index.ts` and its look to `PageSections.tsx`, then run
`npm run generate:types`, `npm run generate:importmap` and
`npm run migrate:create -- <name>`.

## Vercel previews

Every preview branch gets its own database on the preview Postgres server, named after
the branch (`src/cms/preview-database.ts`), so trying something on one branch never
changes another. `feat/payload-cms` keeps the original one. A new branch starts with the
imported content and no users: the first visit to `/admin/` creates the first admin.
Photos uploaded on a preview are kept in that database (`src/cms/storage/`). Databases of
deleted branches have to be dropped by hand.
