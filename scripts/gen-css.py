#!/usr/bin/env python3
"""Vendor the live site's CSS, unmodified, into src/styles/live/.

Order matters and matches the live <head>: WordPress block/global styles, then the
theme stylesheet, then the editor utilities. src/app/layout.tsx imports them in that order.

  1-wordpress.css  union of the inline <style id="wp-*|global-styles-*"> blocks. WordPress only
                   prints the CSS of blocks used on a page, so this collects every captured page.
  2-theme.css      themes/nomadic/dist/css/style.css (the theme's compiled Tailwind v4 build)
  3-utilities.css  plugins/nomadic-css-utilities/utilities.css
  public/styles/gravity-forms.css  form styles, linked from the checklist page only

Block CSS that WordPress linked on single pages is in src/content (see gen-content.py).

Run from the ethos-website directory:  python3 -I scripts/gen-css.py
"""
import glob
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
EXPORT = os.path.join(REPO, "..", "arh-agent-docs", "wordpress-export")
OUT = os.path.join(REPO, "src", "styles", "live")
os.makedirs(OUT, exist_ok=True)

STYLE_RE = re.compile(r"<style[^>]*\bid=['\"]([^'\"]+)['\"][^>]*>(.*?)</style>", re.S)
KEEP_RE = re.compile(r"^(wp-|global-styles)")

files = sorted(glob.glob(os.path.join(EXPORT, "live", "*.html")))
blocks: dict[str, list[str]] = {}
for f in files:
    for sid, css in STYLE_RE.findall(open(f, encoding="utf-8").read()):
        if not KEEP_RE.match(sid):
            continue
        css = re.sub(r"/\*# sourceURL=.*?\*/", "", css).strip()
        css = css.replace('@charset "UTF-8";', "")  # invalid mid-file; browsers ignore it
        variants = blocks.setdefault(sid, [])
        if css and css not in variants:
            variants.append(css)



def superset(variants: list[str]) -> str:
    """Merge variants that only add rules (e.g. column gaps on pages with columns)."""
    merged = max(variants, key=len).split("}")
    for css in variants:
        rules = css.split("}")
        for i, rule in enumerate(rules):
            if rule not in merged:
                merged.insert(merged.index(rules[i - 1]) + 1, rule)
    return "}".join(merged)


# Global styles must come after every block's own CSS, as on the live site.
order = sorted(blocks, key=lambda s: (s.startswith("global-styles"), not s.startswith("wp-img"), s))
with open(os.path.join(OUT, "1-wordpress.css"), "w", encoding="utf-8") as out:
    for sid in order:
        out.write(f"/* {sid} */\n{superset(blocks[sid])}\n")
        print(f"{sid}: {len(blocks[sid])} variant(s), {sum(map(len, blocks[sid]))} bytes")

gf = []
for f in ("reset", "foundation", "framework"):
    gf.append(open(os.path.join(EXPORT, "theme", f"gravity-forms-theme-{f}.min.css"), encoding="utf-8").read())
gf.append(open(os.path.join(EXPORT, "theme", "gravity-forms-orbital-theme.min.css"), encoding="utf-8").read())
# 660 KB, so it is a static file linked from the checklist page only, not part of the bundle.
gf_css = "\n".join(gf).replace("../../../images/", "/images/gravity-forms/")
os.makedirs(os.path.join(REPO, "public", "styles"), exist_ok=True)
open(os.path.join(REPO, "public", "styles", "gravity-forms.css"), "w", encoding="utf-8").write(gf_css)
print("gravity-forms.css", sum(map(len, gf)))

for src, dst in (
    ("themes_nomadic_dist_css_style.css", "2-theme.css"),
    ("plugins_nomadic-css-utilities_utilities.css", "3-utilities.css"),
):
    data = open(os.path.join(EXPORT, "theme", src), encoding="utf-8").read()
    open(os.path.join(OUT, dst), "w", encoding="utf-8").write(data)
    print(dst, len(data))
