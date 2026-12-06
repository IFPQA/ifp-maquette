"""Assemble les pages du site à partir de src/ (partials + pages).

Usage : python build.py
Chaque page de src/pages commence par un commentaire meta JSON :
<!--meta {"title": "...", "description": "...", "nav": "formations"} -->
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).parent
SRC = ROOT / "src"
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
    out = out.replace("{{canonical}}", "" if slug == "index" else f"{slug}.html")
    active = meta.get("nav", slug)
    for n in NAV:
        out = out.replace("{{active:" + n + "}}", ' aria-current="page"' if n == active else "")
    # newline="\n" : même résultat sous Windows, macOS et Linux
    with open(ROOT / f"{slug}.html", "w", encoding="utf-8", newline="\n") as f:
        f.write(out)
    print("ok", f"{slug}.html")


if __name__ == "__main__":
    for p in sorted((SRC / "pages").glob("*.html")):
        render(p)
