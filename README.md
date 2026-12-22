# Ethos Recovery — website

An exact, static copy of **ethosrecovery.com** (WordPress) built with Next.js and
hosted on Vercel: the same design, text, URLs and behaviour.

## How it works

- **Next.js 16** (App Router) + **React 19**. Every page is prerendered at build time.
  The only server code is `src/app/api/scorecard/route.ts` (see Environment).
- **Styles are the live site's own CSS**, copied unmodified into `src/styles/live/`.
  There is no Tailwind build, although the classes look like Tailwind's: they come from
  the theme's compiled stylesheet. To style something new, reuse classes that exist
  there or write plain CSS in `src/app/globals.css`.
- **No web font.** Like the live site, text uses Inter if the visitor has it installed
  and the system font otherwise.
- **Links are plain `<a>` tags** on purpose: pages cross-fade with the browser's
  `@view-transition`, and scripts inside page bodies run, only on full page loads.
- `/wp-content/uploads/*` is served from `public/images/wp/*`, so old media links work.

## Where things are

| What | Where |
|---|---|
| Header, menus, footer, call bar | `src/components/layout/`, menu items in `src/data/nav.ts` |
| Home page | `src/app/page.tsx`, text in `src/data/{programs,partners,testimonials}.ts` |
| Phone, address, map | `src/data/business.ts` |
| Contact, 404 | `src/app/contact/page.tsx`, `src/app/not-found.tsx` |
| All other pages | `src/content/pages.json`, rendered by `src/components/templates/StandardPage.tsx` |
| Articles | `src/content/posts-full.json` (text), `posts-index.json` (cards), `src/app/post/[slug]/`; contents list built from the headings by `src/lib/toc.ts` |
| Blog authors | `src/data/authors.ts`, pages in `src/app/author/[slug]/`; set `author` on a post in `posts-full.json` |
| Blog, category and tag lists | `src/content/listings.json` (order of posts), `src/components/templates/ListingPage.tsx` |
| Team profiles | `src/content/team.json` (`linkedin` is optional), `src/app/team/[slug]/` |
| Titles, descriptions, structured data | `src/content/heads.json` |
| Redirects from old URLs | `src/data/redirects.ts` |

## Regenerating content from WordPress

Content comes from captured pages in `../arh-agent-docs/wordpress-export/live/`.
To refresh it while WordPress is still running, delete that folder, run
`python3 -I crawl_live.py` next to it, then from this directory:

```bash
python3 -I scripts/gen-css.py          # src/styles/live, public/styles
python3 -I scripts/gen-content.py      # src/content
python3 -I scripts/download-media.py   # public/images/wp
python3 -I scripts/gen-redirects.py    # src/data/redirects.ts
```

This overwrites manual edits in `src/content/`. Once the domain has moved off
WordPress, edit those files directly instead.

## Commands

```bash
npm ci
npm run dev      # dev server on :3000
npm run build
npm start        # serve the production build
npm run lint
```

## Environment

| Variable | Purpose |
|---|---|
| `GHL_SCORECARD_WEBHOOK_URL` | GoHighLevel inbound webhook for the checklist's "email me my results" form. Without it, visitors still see their results, but the lead isn't sent. |
| `NEXT_PUBLIC_GTM_ID` | Only to override the Google Tag Manager container. Vercel production builds load `GTM-PC8G46L8` by default; previews and local builds load none. |
| `NEXT_PUBLIC_SITE_URL` | Only to override the default `https://www.ethosrecovery.com`. |

## Go-live

Done on 2026-12-17: www.ethosrecovery.com points at Vercel and the site is indexable.
`src/app/robots.txt` is a verbatim copy of the WordPress robots.txt, and the robots
meta tag in `src/app/layout.tsx` matches WordPress. See
[SETUP-WALKTHROUGH.md](./SETUP-WALKTHROUGH.md) for the steps that were followed.
