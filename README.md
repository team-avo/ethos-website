# Ethos Recovery — website

An exact copy of **ethosrecovery.com** (WordPress) built with Next.js and Payload CMS:
the same design, text, URLs and behaviour. It runs on its own server; see
[docs/SERVER.md](./docs/SERVER.md).

## How it works

- **Next.js 16** (App Router) + **React 19**. Every page is prerendered at build time.
- **Payload CMS 3** runs inside the same app: the editor is at `/admin/`, its API at
  `/api/`, data in **Postgres**, uploads in **Cloudflare R2** (local disk in development).
  Blog posts, categories, tags, team profiles and the blog title are edited there; the
  other pages still come from `src/content/`. Publishing in the CMS refreshes the public
  pages on their next visit (`src/cms/hooks/revalidate.ts`).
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

| What                                      | Where                                                                                                  |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Header, menus, footer, call bar           | `src/components/layout/`, menu items in `src/data/nav.ts`                                              |
| Home page                                 | `src/app/page.tsx`, text in `src/data/{programs,partners,testimonials}.ts`                             |
| Phone, address, map                       | `src/data/business.ts`                                                                                 |
| Contact, 404                              | `src/app/contact/page.tsx`, `src/app/not-found.tsx`                                                    |
| All other pages                           | `src/content/pages.json`, rendered by `src/components/templates/StandardPage.tsx`                      |
| Articles, categories, tags, team profiles | **the CMS** (`/admin/`); content model in `src/cms/`, read by `src/lib/posts.ts` and `src/lib/team.ts` |
| Blog, category and tag lists              | `src/components/templates/ListingPage.tsx` (newest first, from the CMS)                                |
| Article body HTML                         | `src/lib/richtext-html.ts` (CMS rich text, rendered with WordPress's markup)                           |
| Titles, descriptions, structured data     | `src/content/heads.json`                                                                               |
| Redirects from old URLs                   | `src/data/redirects.ts`                                                                                |

## CMS (local development)

```bash
docker run -d --name ethos-website-cms-pg -e POSTGRES_USER=ethos_cms \
  -e POSTGRES_PASSWORD=<password> -e POSTGRES_DB=ethos_cms \
  -p 127.0.0.1:5462:5432 postgres:17-alpine      # then set DATABASE_URL in .env.local
npm run dev                                      # creates the tables on first start
npx payload run scripts/cms/import-wordpress.ts --use-swc   # load posts, team, categories, tags
```

The import is safe to re-run (it matches by slug). It runs outside the website, so it
can't refresh pages that are already cached: after importing into a running site,
redeploy or publish any item in `/admin/` to refresh everything.
`scripts/cms/check-roundtrip.ts` converts every post WordPress HTML -> CMS -> HTML
without writing anything and reports differences.

After changing anything in `src/cms/`, run `npm run generate:types` and
`npm run generate:importmap`. (The Payload CLI runs with `--use-swc`; its default
loader crashes under Node 24.)

### Database changes (production)

Development creates and alters tables automatically. Production doesn't: the schema
lives in `src/cms/migrations`. After changing the content model, run
`npm run migrate:create <name>` and commit the new file. Releases run
`npm run db:prepare` before the build: it applies the migrations, and loads the imported
content if the database is empty.

### Editing features

- **Drafts and autosave:** editors' changes stay private until they press Publish.
- **Live preview:** the eye icon in the editor opens the page beside the form and
  updates on every autosave. It goes through `/next/preview/`, which only works for a
  logged-in editor and turns on Next's draft mode for that browser
  (`src/app/next/preview`, `src/cms/preview.ts`). Public visitors always get the
  published, prebuilt pages. Draft-mode cookies are `Secure`, so preview needs HTTPS
  in production (over plain http it only works with `next dev`).
- **Scheduled publishing:** posts can be set to go live later. Something has to run the
  due jobs: on the server `deploy/server.mjs` does, every minute. Vercel previews and
  `npm start` don't, so nothing is published by itself there.
- **Password reset emails:** sent over SMTP when `SMTP_HOST` is set (see
  Environment), otherwise printed to the server log. Set `PAYLOAD_SERVER_URL`, or
  reset links won't have the site address in them.
- **Roles** (`src/cms/access.ts`): _editors_ write, edit, publish and unpublish, and can
  change their own name and password. _Admins_ can also delete and manage people (Users
  in `/admin/`). New people are editors unless an admin picks otherwise; the first
  account on a new site is always an admin. Admins can't demote or delete themselves, so
  there is always one left.
- **Security:** with `PAYLOAD_SERVER_URL` set, Payload only accepts the login cookie
  on requests from the site itself (CSRF protection). Accounts lock for 10 minutes
  after 5 wrong passwords.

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
WordPress, edit those files directly instead. Posts and team profiles are now edited in
the CMS; their JSON files are only the source for the one-off import.

## Commands

```bash
npm ci
npm run dev      # dev server on :3000
npm run build
npm start        # serve the production build
npm run lint
```

## Environment

| Variable                                                                                    | Purpose                                                                                                                                            |
| ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`                                                                              | Postgres for the CMS. Needed at build time too (pages are prerendered from it).                                                                    |
| `PAYLOAD_SECRET`                                                                            | Long random string; signs CMS login sessions.                                                                                                      |
| `R2_BUCKET`, `R2_ENDPOINT`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`                      | Cloudflare R2 for CMS uploads. Unset = uploads go to local disk (development only).                                                                |
| `PAYLOAD_SERVER_URL`                                                                        | Public address, e.g. `https://www.ethosrecovery.com`. Used for links in emails and live preview.                                                   |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM_ADDRESS`, `EMAIL_FROM_NAME` | Email for password resets. Unset = printed to the server log.                                                                                      |
| `GHL_SCORECARD_WEBHOOK_URL`                                                                 | GoHighLevel inbound webhook for the checklist's "email me my results" form. Without it, visitors still see their results, but the lead isn't sent. |
| `ALLOW_SEARCH_ENGINES`                                                                      | `yes` lets Google list the site. Only for the real site, at go-live. Read at build time.                                                           |
| `NEXT_PUBLIC_GTM_ID`                                                                        | Google Tag Manager. Leave unset until go-live, then `GTM-PC8G46L8`.                                                                                |
| `NEXT_PUBLIC_SITE_URL`                                                                      | Only to override the default `https://www.ethosrecovery.com`.                                                                                      |

## Server and go-live

See [docs/SERVER.md](./docs/SERVER.md): setting up the server, releases, backups and the
launch checklist. The site is hidden from search engines until `ALLOW_SEARCH_ENGINES=yes`
is set (`src/lib/search-engines.ts`).
