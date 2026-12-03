#!/usr/bin/env python3
"""Generate all site content from the captured live pages.

Input : ../arh-agent-docs/wordpress-export/live/*.html (see crawl_live.py there)
Output: src/content/
  pages.json       standard pages: title, featured image, body HTML, page-specific CSS
  team.json        team profiles
  posts-index.json post cards, newest first
  posts-full.json  article body, hero image, related posts
  listings.json    blog, category and tag listings: post order, intro text, sidebar
  heads.json       <title>, meta, Open Graph and JSON-LD for every URL
  scripts/.media-manifest.json  media files for scripts/download-media.py

Everything is copied as rendered, including the order of posts and each article's
related posts, which WordPress picks with a database shuffle we can't recompute.

Run from the ethos-website directory:  python3 -I scripts/gen-content.py
"""
import html
import json
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
EXPORT = os.path.join(REPO, "..", "arh-agent-docs", "wordpress-export")
LIVE = os.path.join(EXPORT, "live")
CONTENT = os.path.join(REPO, "src", "content")
SITE = "https://www.ethosrecovery.com"

index = json.load(open(os.path.join(LIVE, "index.json"), encoding="utf-8"))
pages_html = {p: open(os.path.join(LIVE, r["file"]), encoding="utf-8").read() for p, r in index.items()}
manifest: dict[str, str] = {}

UPLOAD_RE = re.compile(
    # our own host, or a relative URL; not other sites' /wp-content/uploads/ links
    r"(?:(?:https?:)?//(?:www\.)?ethosrecovery\.com|(?<![\w.\-/]))/wp-content/uploads/([^\s\"'()<>,\\]+)"
)


def text(s):
    # collapse ordinary whitespace only: some titles and excerpts contain non-breaking spaces
    return re.sub(r"[ \t\r\n]+", " ", html.unescape(re.sub(r"<[^>]+>", "", s))).strip(" ")


def localize(s):
    """Media -> /images/wp/..., links to our own pages -> relative."""

    def repl(m):
        sub = html.unescape(m.group(1)).split("?")[0]
        manifest[f"{SITE}/wp-content/uploads/{sub}"] = f"public/images/wp/{sub}"
        return f"/images/wp/{sub}"

    s = UPLOAD_RE.sub(repl, s)
    return re.sub(r"(href|action)=([\"'])https?://(?:www\.)?ethosrecovery\.com/?([^\"']*)\2", r"\1=\2/\3\2", s)


ATTR_NAMES = {"class": "className", "srcset": "srcSet", "fetchpriority": "fetchPriority"}


def img_attrs(tag):
    attrs = {k: html.unescape(v) for k, v in re.findall(r'([a-z-]+)="([^"]*)"', localize(tag))}
    return {ATTR_NAMES.get(k, k): (int(v) if k in ("width", "height") else v) for k, v in attrs.items()}


def main_of(t):
    return t[t.index(">", t.index("<main")) + 1 : t.index("</main>")]


def between(s, start, end):
    i = s.index(start) + len(start)
    return s[i : s.rindex(end)]


def head_of(path, t):
    h = t[: t.index("<body")]
    metas = {}
    for k, v in re.findall(r"<meta (?:name|property)=[\"']([^\"']+)[\"'] content=[\"'](.*?)[\"']\s*/?>", h):
        metas.setdefault(k, []).append(html.unescape(v))
    one = lambda k: metas.get(k, [None])[0]
    head = {
        "title": html.unescape(re.search(r"<title>(.*?)</title>", h, re.S).group(1)).strip(),
        "description": one("description"),
        "ogType": one("og:type"),
        "ogDescription": one("og:description"),
        "ogUrl": one("og:url"),
        "image": one("og:image")
        and {
            "url": one("og:image"),
            "width": int(one("og:image:width")),
            "height": int(one("og:image:height")),
            "alt": one("og:image:alt"),
        },
        "published": one("article:published_time"),
        "modified": one("article:modified_time"),
        "section": one("article:section"),
        "tags": metas.get("article:tag", []),
        "canonical": (re.search(r'<link rel="canonical" href="([^"]+)"', h) or [None, None])[1],
        "noindex": "noindex" in (one("robots") or ""),
    }
    ld = re.findall(r'<script type="application/ld\+json"[^>]*>(.*?)</script>', h, re.S)
    if ld:
        head["jsonLd"] = json.dumps(json.loads(ld[0]), ensure_ascii=False).replace("</", "<\\/")
    if head["image"]:
        localize(head["image"]["url"])  # make sure the social image is downloaded
    return {k: v for k, v in head.items() if v not in (None, [], False)}


BLOCK_CSS = {
    b: open(os.path.join(EXPORT, "theme", f"block-{b}.css"), encoding="utf-8").read()
    for b in ("paragraph", "heading", "table", "group", "details", "embed")
}


def page_css(t):
    """Block CSS that WordPress linked (unlayered, after the theme) on this page only, plus
    its per-page container rules. Kept per page because it cascades differently from the
    inlined copies in src/styles/live/1-wordpress.css."""
    css = [BLOCK_CSS[b] for b in re.findall(r"<link rel='stylesheet' id='wp-block-([a-z]+)-css'", t)]
    m = re.search(r"<style id='core-block-supports-inline-css'[^>]*>(.*?)</style>", t, re.S)
    if m:
        css.append(re.sub(r"/\*# sourceURL=.*?\*/", "", m.group(1)).strip())
    return "\n".join(css)


def page_id(t):
    return int(re.search(r"<body class=\"[^\"]*\b(?:page-id|postid)-(\d+)", t).group(1))


heads = {}
pages, team, posts_full, cards, listings = {}, [], {}, {}, {}

CARD_RE = re.compile(r'<a\s+data-label="card/post"\s+href="([^"]+)".*?</a>', re.S)


def slug_of(url):
    return url.rstrip("/").rsplit("/", 1)[-1]


plain_titles: dict[str, str] = {}
related_cards: dict[str, dict] = {}


def read_cards(s, path, related=False):
    """Listings show typographic titles (What’s); related posts show them as typed (What's)."""
    out = []
    for m in CARD_RE.finditer(s):
        b, slug = m.group(0), slug_of(m.group(1))
        ps = re.findall(r"<p class=\"([^\"]*)\">(.*?)</p>", b, re.S)
        img = re.search(r"<img[^>]*>", b, re.S).group(0)
        card = {
            "slug": slug,
            "title": text(re.search(r"<h2.*?</h2>", b, re.S).group(0)),
            "category": next(text(v) for c, v in ps if "uppercase" in c),
            "date": re.search(r'datetime="([^"]+)"', b).group(1),
            "excerpt": next(text(v) for c, v in ps if "line-clamp" in c),
            "image": img_attrs(img)["src"],
        }
        if related:
            plain_titles[slug] = card.pop("title")
            seen = related_cards.setdefault(slug, card)
        else:
            seen = cards.setdefault(slug, card)
        assert seen == card, (path, slug)
        out.append(slug)
    return out


for path, t in pages_html.items():
    if "does-not-exist" in path:
        continue
    heads[path] = head_of(path, t)
    m = main_of(t)
    listing = re.match(r"^/(blog|post/(?:category|tag)/[a-z0-9-]+)/(?:page/(\d+)/)?$", path)
    if listing:
        key, n = listing.group(1), int(listing.group(2) or 1)
        entry = listings.setdefault(key, {"pages": {}})
        entry["pages"][n] = read_cards(m, path)
        if n == 1:
            entry["title"] = text(re.search(r"<h1.*?</h1>", m, re.S).group(0))
            intro = re.search(r'<div class="prose mt-6" style="max-width:48rem">(.*?)</div>', m, re.S)
            if intro:
                entry["intro"] = localize(intro.group(1))
        if path == "/blog/":
            aside = m[m.index("<aside") :]
            links = lambda s: [
                {"label": text(b), "href": localize(f'href="{a}"')[6:-1]}
                for a, b in re.findall(r'<a[^>]*href="([^"]+)"[^>]*>(.*?)</a>', s, re.S)
            ]
            split = aside.index("wp-block-categories-list")
            sidebar = {"recent": links(aside[:split]), "categories": links(aside[split:])}
    elif path.startswith("/post/"):
        hero = re.search(r'<figure class="mb-8 full-bleed">\s*(<img[^>]*>)', m, re.S)
        body_m = m[m.index("<article") :]
        article = body_m[: body_m.index("</article>")]
        rest = body_m[body_m.index("</article>") :]
        split = rest.index('class="desktop:hidden"')
        for url, t_ in re.findall(
            r'<li>\s*<a href="([^"]+)".*?<p class="text-sm font-semibold text-white[^>]*>(.*?)</p>', rest[:split], re.S
        ):
            plain_titles[slug_of(url)] = text(t_)
        posts_full[slug_of(path)] = {
            "title": text(re.search(r"<h1.*?</h1>", article, re.S).group(0)),
            "date": re.search(r'datetime="([^"]+)"', article).group(1),
            "hero": img_attrs(hero.group(1)) if hero else None,
            "html": localize(between(article, '<div class="prose mt-12">', "</div>").strip()),
            "css": page_css(t),
            "relatedSidebar": [slug_of(u) for u in re.findall(r'<li>\s*<a href="([^"]+)"', rest[:split])],
            "relatedGrid": read_cards(rest[split:], path, related=True),
        }
    elif path.startswith("/team/"):
        ps = re.findall(r"<p class=\"([^\"]*)\">(.*?)</p>", m[: m.index('<div class="prose')], re.S)
        team.append(
            {
                "slug": slug_of(path),
                "name": text(re.search(r"<h1.*?</h1>", m, re.S).group(0)),
                "credentials": next((text(v) for c, v in ps if "text-xl" in c), ""),
                "role": next((text(v) for c, v in ps if "text-lg" in c), ""),
                "photo": img_attrs(re.search(r"<img[^>]*>", m, re.S).group(0)),
                "html": localize(between(m[: m.index("</article>")], '<div class="prose max-w-none mt-12">', "</div>").strip()),
                "css": page_css(t),
            }
        )
    elif path not in ("/", "/contact/"):
        a = between(m, '<article data-label="page/page">', "</article>")
        split = a.index('<div class="prose max-w-none mt-12">')
        thumb = re.search(r"<img[^>]*>", a[:split], re.S)
        body = localize(between(a[split:], '<div class="prose max-w-none mt-12">', "</div>").strip())
        # WordPress puts page-id-N on <body>; here it is on the page wrapper.
        body = re.sub(r"body\.page-id-", ".page-id-", body)
        if "gform_wrapper_3" in body:  # the scorecard form is handled by ScorecardForm.tsx
            body = re.sub(r"<script[^>]*>\s*(?:/[*/].*?\n\s*)?gform\.initializeOnLoaded.*?</script>", "", body, flags=re.S)
            body = re.sub(r"<iframe[^>]*gform_ajax_frame_3.*?</iframe>", "", body, flags=re.S)
            body = body.replace(" target='gform_ajax_frame_3'", "")
            # WordPress's own bookkeeping fields (nonces and settings)
            body = re.sub(r"<input type='hidden'[^>]*\bname='(?:gform_|is_submit_|state_)[^>]*>\s*", "", body)
            body = re.sub(r"\s(?:onclick|onkeypress)=(?:'[^']*gform[^']*'|\"[^\"]*gform[^\"]*\")", "", body)
        pages[slug_of(path)] = {
            "id": page_id(t),
            "title": text(re.search(r"<h1.*?</h1>", a, re.S).group(0)),
            "thumb": img_attrs(thumb.group(0)) if thumb else None,
            "html": body,
            "css": page_css(t),
        }
        overlay = re.search(r'<div\s+class="wp-lightbox-overlay zoom".*?<div class="scrim"[^>]*></div>\s*</div>', t, re.S)
        if overlay:  # click-to-zoom images: WordPress's own lightbox markup and data
            data = re.search(
                r'<script type="application/json" id="wp-script-module-data-@wordpress/interactivity">(.*?)</script>', t, re.S
            )
            pages[slug_of(path)]["lightbox"] = {"overlay": overlay.group(0), "data": localize(data.group(1).strip())}

# flatten listing pages in order
for key, entry in listings.items():
    entry["posts"] = [s for n in sorted(entry["pages"]) for s in entry["pages"][n]]
    sizes = [len(entry["pages"][n]) for n in sorted(entry["pages"])]
    assert all(x == 24 for x in sizes[:-1]) and len(set(entry["posts"])) == len(entry["posts"]), (key, sizes)
    del entry["pages"]
listings["sidebar"] = sidebar

order = listings["blog"]["posts"]
assert set(order) == set(posts_full) == set(cards), "posts in listings and articles differ"


for slug, card in related_cards.items():
    assert card == {k: v for k, v in cards[slug].items() if k != "title"}, slug
for slug, title in plain_titles.items():
    if title != cards[slug]["title"]:
        cards[slug]["plainTitle"] = title
# the sidebar list on articles uses the same plain titles; check nothing is missing one
for slug, p in posts_full.items():
    for r in p["relatedSidebar"]:
        assert r in cards, (slug, r)


def dump(name, data, **kw):
    with open(os.path.join(CONTENT, name), "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, **kw)


dump("pages.json", pages, indent=1)
dump("team.json", team, indent=1)
dump("posts-index.json", [cards[s] for s in order], indent=1)
dump("posts-full.json", posts_full, indent=0)
dump("listings.json", listings, indent=1)
dump("heads.json", heads, indent=0)
with open(os.path.join(HERE, ".media-manifest.json"), "w", encoding="utf-8") as f:
    json.dump(dict(sorted(manifest.items())), f, ensure_ascii=False, indent=0)
print(
    f"pages {len(pages)}, team {len(team)}, posts {len(posts_full)}, "
    f"listings {len(listings) - 1}, heads {len(heads)}, media {len(manifest)}"
)
print("no hero:", [s for s, p in posts_full.items() if not p["hero"]])
