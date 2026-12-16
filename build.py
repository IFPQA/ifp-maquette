"""Assemble les pages du site à partir de src/ (partials + pages).

Usage : python build.py

L'adresse du site (https://ifpqa.com) sert aux URL absolues : canonical,
og:url, og:image, données structurées, robots.txt et sitemap.xml.
Ces URL sont sans « .html » (https://ifpqa.com/formations) : c'est la forme
que sert Cloudflare, qui redirige formations.html vers /formations.
Les liens internes gardent « .html » pour que le site marche aussi en local.

src/pages/404.html devient 404.html : la page « introuvable », servie par
Cloudflare pour toute adresse inconnue (voir wrangler.jsonc). Elle n'est ni
indexée ni dans le sitemap.
Pour construire avec une autre adresse (préproduction, par exemple) :
  Windows (PowerShell) : $env:IFPQA_SITE_URL="https://test.ifpqa.com"; python build.py
  macOS / Linux        : IFPQA_SITE_URL=https://test.ifpqa.com python build.py

La feuille assets/css/styles.css (source, commentée) est aussi réduite en
assets/css/styles.min.css, celle que chargent les pages : ne pas modifier
le fichier .min.css à la main.

Chaque page de src/pages commence par un commentaire meta JSON :
<!--meta {"title": "...", "description": "...", "nav": "formations"} -->
"""
import json
import os
import re
from pathlib import Path

ROOT = Path(__file__).parent
SRC = ROOT / "src"
SITE_URL = os.environ.get("IFPQA_SITE_URL", "https://ifpqa.com").rstrip("/")
NAV = ["index", "formations", "admission", "institut", "galerie", "contact"]


def read(name):
    return (SRC / "partials" / f"{name}.html").read_text(encoding="utf-8")


def render(page: Path):
    raw = page.read_text(encoding="utf-8")
    m = re.match(r"\s*<!--meta (\{.*?\}) -->\s*", raw, re.S)
    meta = json.loads(m.group(1))
    body = raw[m.end():]
    slug = page.stem
    out = read("layout")
    out = out.replace("{{sprite}}", read("sprite"))
    out = out.replace("{{header}}", read("header"))
    out = out.replace("{{footer}}", read("footer"))
    out = out.replace("{{main}}", body)
    out = out.replace("{{references}}", read("references"))
    out = out.replace("{{engins}}", read("engins"))
    out = out.replace("{{head_extra}}", meta.get("head_extra", ""))
    out = out.replace("{{site_url}}", SITE_URL)
    for key in ("title", "description"):
        out = out.replace("{{" + key + "}}", meta[key])
    path = "" if slug == "index" else slug
    if slug == "404":
        # Servie à n'importe quelle adresse (/a/b/c) : base « / » pour que les
        # chemins relatifs (assets/…, formations.html) partent de la racine.
        out = out.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n  <base href="/">', 1)
        out = out.replace("  {{canonical}}\n", '  <meta name="robots" content="noindex">\n')
        out = out.replace("  {{og_url}}\n", "")
    if SITE_URL:
        url = f"{SITE_URL}/{path}"
        out = out.replace("{{canonical}}", f'<link rel="canonical" href="{url}">')
        out = out.replace("{{og_url}}", f'<meta property="og:url" content="{url}">')
        out = out.replace("{{og_image}}", f"{SITE_URL}/assets/img/og-image.jpg")
    else:
        # Sans adresse connue : pas d'URL absolue inventée.
        out = out.replace("  {{canonical}}\n", "").replace("  {{og_url}}\n", "")
        out = out.replace("{{og_image}}", "assets/img/og-image.jpg")
    active = meta.get("nav", slug)
    for n in NAV:
        out = out.replace("{{active:" + n + "}}", ' aria-current="page"' if n == active else "")
    # newline="\n" : même résultat sous Windows, macOS et Linux
    with open(ROOT / f"{slug}.html", "w", encoding="utf-8", newline="\n") as f:
        f.write(out)
    print("ok", f"{slug}.html")


def minify_css():
    """Réduit styles.css (commentaires et espaces) : la feuille bloque l'affichage."""
    css = (ROOT / "assets/css/styles.css").read_text(encoding="utf-8")
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    css = re.sub(r"\s+", " ", css)
    css = re.sub(r"\s*([{};,>])\s*", r"\1", css)
    css = css.replace(";}", "}").strip()
    with open(ROOT / "assets/css/styles.min.css", "w", encoding="utf-8", newline="\n") as f:
        f.write(css + "\n")
    print("ok", "assets/css/styles.min.css")


def write_seo_files():
    """robots.txt et sitemap.xml, à la racine du site."""
    if not SITE_URL:
        return
    with open(ROOT / "robots.txt", "w", encoding="utf-8", newline="\n") as f:
        f.write(f"User-agent: *\nAllow: /\n\nSitemap: {SITE_URL}/sitemap.xml\n")
    urls = "".join(
        f"  <url><loc>{SITE_URL}/{'' if n == 'index' else n}</loc></url>\n" for n in NAV
    )
    with open(ROOT / "sitemap.xml", "w", encoding="utf-8", newline="\n") as f:
        f.write('<?xml version="1.0" encoding="UTF-8"?>\n'
                '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls + "</urlset>\n")
    print("ok", "robots.txt, sitemap.xml")


if __name__ == "__main__":
    minify_css()
    if not SITE_URL:
        print("info : IFPQA_SITE_URL vide, URL absolues omises (voir l'en-tête de build.py)")
    for p in sorted((SRC / "pages").glob("*.html")):
        render(p)
    write_seo_files()
