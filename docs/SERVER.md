# Running the website on its own server

The website, its editor (Payload CMS) and the database run together on one Ubuntu server.
Everything is controlled with one command, `deploy/site`.

```
visitor -> Caddy (HTTPS) -> website + editor (Next.js, Payload) -> Postgres
                                     |-> Cloudflare R2: uploaded images, copies of the backups
```

- Everything restarts by itself after a crash or a reboot.
- A release is built and tried out beside the running site. If anything fails, the old
  version simply keeps running.
- The database is backed up every night and before every release. Once a week the newest
  backup is restored into a scratch database to prove that it works.

## Everyday commands

Log in to the server as `deploy`, then `cd /opt/ethos/site`.

| Command                      | What it does                                                                  |
| ---------------------------- | ----------------------------------------------------------------------------- |
| `deploy/site deploy`         | Release the newest `main` (or a branch, tag or commit: `deploy <it>`)         |
| `deploy/site rollback`       | Go back to the previous release, in seconds                                   |
| `deploy/site status`         | What is running, newest backup, free disk space                               |
| `deploy/site logs`           | Follow the website's log (`logs caddy`, `logs db` for the others)             |
| `deploy/site restart`        | Restart, and pick up changes in `.env.production`                             |
| `deploy/site backup`         | Back up now                                                                   |
| `deploy/site check-backup`   | Prove that the newest backup restores                                         |
| `deploy/site restore <file>` | Replace the database with a backup (asks first, and backs up the current one) |

Editors don't need any of this: publishing in `/admin/` updates the site right away, and
scheduled posts go live within a minute of their time.

## Setting up a new server

You need: a VPS with **Ubuntu 24.04, 8 GB of memory and 50 GB of disk** (building the site
briefly uses about 4 GB), root access to it, and a temporary address such as
`new.ethosrecovery.com`, pointing to the server with an A record.

1. As `root` on the server:

   ```bash
   curl -fsSLO https://raw.githubusercontent.com/team-avo/ethos-website/main/deploy/setup-server.sh
   ```

   ```bash
   bash setup-server.sh new.ethosrecovery.com
   ```

   It installs updates and Docker, turns on the firewall, creates the user `deploy`,
   downloads the code to `/opt/ethos/site`, generates the secrets and schedules the
   backups. Running it again is safe.

2. Fill in `/opt/ethos/site/.env.production`; every setting is explained in the file. Set
   the `R2_` ones **before** anyone uploads images. Use two R2 buckets with one API token
   that can read and write both: one for uploads, one for backups. Keep both private; the
   website hands out the images itself.
3. As `deploy`, in `/opt/ethos/site`: `deploy/site deploy`. The first release also loads
   the imported posts and team profiles.
4. **Straight away**, open `https://new.ethosrecovery.com/admin/` and create the first
   account. Whoever does this first becomes the admin.
5. `deploy/site backup`, then `deploy/site check-backup`. The first should end with
   "Copied to ...", the second with "The newest backup restores."
6. Keep a copy of `.env.production` in the team's password manager. It isn't in the
   backups.

## Launch checklist

Nothing below touches the current website until "Launch day".

### The week before

- [ ] The client has approved the site on the temporary address.
- [ ] Export the full list of DNS records at the domain's provider and save it outside
      this repository, which is public.
- [ ] Lower the TTL of the main A record to 600 seconds, at least a day ahead. Change
      nothing else.
- [ ] Take a full backup of the WordPress site, files and database, and store it outside
      that hosting account.
- [ ] Admin and editor accounts exist, and everyone has logged in once.
- [ ] A password reset email arrives. It mustn't land in spam: if the domain's SPF record
      ends in `-all`, only the senders listed in it may send, so use one of those or have
      the new one added to that record.
- [ ] Upload an image in the CMS, use it in a draft, and see it in the preview.
- [ ] Send the checklist form once, with the client's OK, and see the lead in GoHighLevel.
- [ ] Agree a content freeze: from now on nothing changes in WordPress. Compare its newest
      posts with the CMS and add what is missing.
- [ ] Do one rehearsal of `deploy`, `rollback`, `backup` and `check-backup` on this server.

### Launch day

Choose a quiet hour. The website's address changes with **one record**; `www` follows it.

1. [ ] In `.env.production`, prepare the final settings, but don't restart yet:
       `SITE_HOST=www.ethosrecovery.com`, `REDIRECT_HOST=ethosrecovery.com`,
       `ALLOW_SEARCH_ENGINES=yes`, `NEXT_PUBLIC_GTM_ID=GTM-PC8G46L8`.
2. [ ] At the DNS provider, note the old value of the main A record (`@`), then change it
       to the new server's address. **Leave every other record alone**, above all MX, SPF
       and the other TXT records: they are the client's email. If there is an AAAA record
       for `@`, remove it.
3. [ ] Wait until `dig +short www.ethosrecovery.com @8.8.8.8` shows the new address.
4. [ ] Straight away: `deploy/site restart`. The server now answers on the real address and
       requests its HTTPS certificates. Until it has them, usually within a minute, visitors
       who already reach the new server see a certificate warning.
5. [ ] `deploy/site deploy`. This builds the search engine and analytics settings in.
6. [ ] Check: the home page; a post; `https://ethosrecovery.com` and `http://` both end up
       on `https://www.`; an old address from `src/data/redirects.ts`; the contact form;
       logging in at `/admin/`; `/robots.txt` no longer says `Disallow: /` on its own.
7. [ ] Send an email to and from the client's domain.
8. [ ] In Google Search Console, submit `https://www.ethosrecovery.com/sitemap.xml`.

**Don't use `rollback` on launch day:** the previous release still tells Google to stay
away. If something is wrong, fix it and release again, or undo the launch.

**To undo the launch:** set the A record back to its old value. The WordPress site is
still there, unchanged.

### Afterwards

- [ ] Next day: backups are running (`deploy/site status`), and visits show in Google
      Analytics.
- [ ] For two weeks: watch "Pages" in Search Console for 404s. Keep the WordPress hosting
      for at least this long.
- [ ] Raise the TTL again, and remove the temporary address from DNS.
- [ ] Then cancel the WordPress hosting. Not the domain, and not email if it is there.

### Optional, later: Cloudflare in front of the site

R2 only needs a Cloudflare account, so this can wait, and it is safer not to do it on
launch day: it moves **all** DNS records, including the ones for email.

1. Add the domain in Cloudflare and compare every imported record with the export. Its
   scan misses some. Add the missing ones by hand.
2. Set the website's records to "DNS only" at first. If DNSSEC is on at the registrar, turn
   it off and wait a day. Then change the nameservers at the registrar.
3. Once the site and email work, switch the website's records to "Proxied", with SSL/TLS
   set to **Full (strict)**.
4. Leave "Always Use HTTPS" off (the server does that itself, and renewing certificates
   needs plain http), and don't add a "Cache Everything" rule: published changes would
   show up late.

## When something goes wrong

| Problem                               | What to do                                                                                                                                         |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| The site looks broken after a release | `deploy/site rollback`. Posts and settings are kept                                                                                                |
| A release fails                       | The old version is still running. Read the error above the last line                                                                               |
| The site is down                      | `deploy/site status`, `deploy/site logs`, then `deploy/site restart`                                                                               |
| Posts deleted by mistake              | `ls ../backups`, then `deploy/site restore ../backups/<file>`. Changes made after that backup are lost, so first try the post's own "Versions" tab |
| Certificate warning                   | `deploy/site logs caddy`. Usually DNS doesn't point to this server yet, or port 80 is blocked                                                      |
| The disk is full                      | `docker system df`. Never run `docker system prune --volumes`: the database is a volume                                                            |

`rollback` returns the code, not the database structure. So a change that removes or renames
a field takes two releases: first stop using the field, then remove it.

**The server itself is lost:** set up a new one as above with the saved `.env.production`.
Download the newest file under `database/` in the R2 backup bucket to `/opt/ethos/backups`,
run `deploy/site deploy`, then `deploy/site restore ../backups/<file>`, and point the A record
to the new server. At most a day of edits is lost; the images are safe in R2.

## Using this for another site

`Dockerfile`, `.dockerignore` and `deploy/` work for any Next.js site with Payload and
Postgres. Change the names and addresses in `deploy/env.example`, `IMAGE` in `deploy/site`,
the name in `deploy/compose.yml`, and `REPO` and `HOME_DIR` in `deploy/setup-server.sh`. The
site also needs `src/app/next/health`, `src/app/next/refresh`, `src/lib/internal.ts`, the
`db:prepare` script in `package.json`, and the `jobs` setting in `src/payload.config.ts`.
