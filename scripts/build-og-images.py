"""Render social preview images (1200x630) and app icons from HTML templates.

Usage: python3 scripts/build-og-images.py
Writes public/og/default.jpg, public/og/<slug>.jpg for every published post,
public/apple-touch-icon.png, public/icon-192.png and public/icon-512.png.
Requires Playwright with Chromium and the Inter font. The outputs are committed,
so the deploy workflow does not need to run this script.
"""
import base64
import html
import json
import pathlib
import subprocess

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
OG_DIR = PUBLIC / "og"

posts = json.loads(subprocess.check_output(
    ["node", "--input-type=module", "-e",
     "import('./src/lib/site.mjs').then(m=>console.log(JSON.stringify(m.posts.map(p=>({slug:p.slug,title:p.title,category:p.category})))))"],
    cwd=ROOT, text=True))

def data_uri(path, mime):
    return "data:" + mime + ";base64," + base64.b64encode(path.read_bytes()).decode()


# Inline assets: pages rendered with set_content cannot load file:// URLs.
PORTRAIT = data_uri(PUBLIC / "mayo-portrait-cropped.webp", "image/webp")
FAVICON = data_uri(PUBLIC / "favicon.svg", "image/svg+xml")

BASE_CSS = """
*{box-sizing:border-box;margin:0}
html,body{width:1200px;height:630px;overflow:hidden}
body{position:relative;background:#191b1e;color:#f4eee6;font-family:Inter,"Segoe UI",Arial,sans-serif;-webkit-font-smoothing:antialiased}
.glow{position:absolute;inset:0;background:
  radial-gradient(620px 420px at 82% 38%,rgba(228,200,160,.16),transparent 70%),
  radial-gradient(520px 380px at 8% 105%,rgba(113,152,173,.14),transparent 70%)}
.grid{position:absolute;inset:0;background-image:linear-gradient(rgba(228,200,160,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(228,200,160,.045) 1px,transparent 1px);background-size:60px 60px;mask-image:linear-gradient(90deg,#000 0,#000 55%,transparent 85%)}
.orbit{position:absolute;border:1.5px solid rgba(228,200,160,.28);border-radius:50%}
.o1{width:560px;height:250px;right:-40px;top:160px;transform:rotate(-22deg)}
.o2{width:470px;height:470px;right:10px;top:70px;border-color:rgba(228,200,160,.14)}
.portrait{position:absolute;right:46px;bottom:0;height:560px;filter:drop-shadow(0 30px 40px rgba(0,0,0,.5))}
.content{position:absolute;left:72px;top:64px;bottom:60px;width:640px;display:flex;flex-direction:column}
.brand{display:flex;align-items:center;gap:14px;font-size:27px;font-weight:760;letter-spacing:-.02em}
.brand img{width:40px;height:40px}
.kicker{margin-top:auto;display:flex;align-items:center;gap:14px;font-size:17px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#e4c8a0}
.kicker:before{content:"";width:38px;height:2px;background:#e4c8a0}
h1{margin-top:20px;font-size:64px;line-height:1.04;font-weight:780;letter-spacing:-.035em}
h1 em{font-style:normal;color:#e4c8a0}
.foot{margin-top:34px;display:flex;align-items:center;gap:16px;font-size:19px;color:#b9b4ad}
.foot b{color:#f4eee6;font-weight:650}
.pill{padding:7px 14px;border:1px solid rgba(228,200,160,.35);border-radius:999px;color:#e4c8a0;font-size:16px;font-weight:650}
"""


def og_page(kicker, title_html, size=64):
    return f"""<!doctype html><html><head><style>{BASE_CSS} h1{{font-size:{size}px}}</style></head><body>
<div class="glow"></div><div class="grid"></div><div class="orbit o2"></div><div class="orbit o1"></div>
<img class="portrait" src="{PORTRAIT}" alt="">
<div class="content"><div class="brand"><img src="{FAVICON}" alt="">Mayo Racek</div>
<div class="kicker">{kicker}</div><h1>{title_html}</h1>
<div class="foot"><b>mayoracek.com</b><span class="pill">Data · Measurement · Applied AI</span></div></div>
</body></html>"""


def title_size(title):
    n = len(title)
    return 64 if n <= 42 else 56 if n <= 60 else 50 if n <= 75 else 44


def icon_page(size, pad):
    return f"""<!doctype html><html><head><style>*{{margin:0}}html,body{{width:{size}px;height:{size}px;background:#191B1F;overflow:hidden}}
img{{display:block;width:{size - 2 * pad}px;height:{size - 2 * pad}px;margin:{pad}px}}</style></head><body><img src="{FAVICON}" alt=""></body></html>"""


def to_jpeg(png_path):
    """Social previews are photographic: JPEG keeps them small without banding."""
    from PIL import Image
    jpg = png_path.with_suffix(".jpg")
    Image.open(png_path).convert("RGB").save(jpg, quality=88, optimize=True, progressive=True)
    png_path.unlink()
    return jpg


def main():
    OG_DIR.mkdir(exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1200, "height": 630})
        jobs = [("default", og_page("Data &amp; AI Solutions Architect", "Engineering data for an <em>AI-driven world.</em>", 66))]
        for post in posts:
            jobs.append((post["slug"], og_page(html.escape(post["category"]), html.escape(post["title"]), title_size(post["title"]))))
        for name, markup in jobs:
            page.set_content(markup, wait_until="networkidle")
            page.screenshot(path=str(OG_DIR / f"{name}.png"))
            print("og/" + to_jpeg(OG_DIR / f"{name}.png").name)
        for name, size, pad in [("apple-touch-icon", 180, 0), ("icon-192", 192, 0), ("icon-512", 512, 0)]:
            icon = browser.new_page(viewport={"width": size, "height": size})
            icon.set_content(icon_page(size, pad), wait_until="networkidle")
            icon.screenshot(path=str(PUBLIC / f"{name}.png"))
            icon.close()
            print(name + ".png")
        browser.close()


if __name__ == "__main__":
    main()
