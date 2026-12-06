"""Assemble les pages du site à partir de src/ (partials + pages).

Usage : python build.py

Pour la mise en ligne, indiquer l'adresse du site afin d'obtenir des URL
absolues (canonical, og:url, og:image) :
  Windows (PowerShell) : $env:IFPQA_SITE_URL="https://exemple.bf"; python build.py
  macOS / Linux        : IFPQA_SITE_URL=https://exemple.bf python build.py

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
SITE_URL = os.environ.get("IFPQA_SITE_URL", "").rstrip("/")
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
    out = out.replace("{{head_extra}}", meta.get("head_extra", ""))
    for key in ("title", "description"):
        out = out.replace("{{" + key + "}}", meta[key])
    path = "" if slug == "index" else f"{slug}.html"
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


if __name__ == "__main__":
    minify_css()
    if not SITE_URL:
        print("info : IFPQA_SITE_URL non défini, canonical et og:url omis (voir l'en-tête de build.py)")
    for p in sorted((SRC / "pages").glob("*.html")):
        render(p)
