"""يبني dist/ (صفحات مكتفية بذاتها، جاهزة للنشر كـartifact) ثم pdf/. شغّله من أي مجلد."""
import base64
from pathlib import Path
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
DOCS = {"problem": "suhail-problem", "mvp": "suhail-mvp-brief", "prd": "suhail-prd"}


def uri(path, mime):
    return f"data:{mime};base64," + base64.b64encode(path.read_bytes()).decode()


fonts = "".join(
    f'@font-face{{font-family:"{fam}";font-weight:{w};src:url({uri(ROOT / "assets/fonts" / f"{f}.woff2", "font/woff2")})}}'
    for fam, w, f in [
        ("Thmanyah Sans", 400, "thmanyahsans-Regular"),
        ("Thmanyah Sans", 700, "thmanyahsans-Bold"),
        ("Thmanyah Serif Display", 700, "thmanyahserifdisplay-Bold"),
    ]
)
style = f"<style>{fonts}{(HERE / 'base.css').read_text(encoding='utf-8')}</style>"
star = uri(ROOT / "demo/img/suhail-star.png", "image/png")

(HERE / "dist").mkdir(exist_ok=True)
(HERE / "pdf").mkdir(exist_ok=True)
with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page()
    for name, out in DOCS.items():
        html = (HERE / f"{name}.html").read_text(encoding="utf-8")
        html = html.replace("<!--BASE-->", style).replace("__STAR__", star)
        for img in (HERE / "img").glob("*.jpg"):
            html = html.replace(f"img/{img.name}", uri(img, "image/jpeg"))
        built = HERE / "dist" / f"{name}.html"
        built.write_text(html, encoding="utf-8")
        page.goto(built.as_uri())
        page.evaluate("document.fonts.ready")
        page.pdf(path=HERE / "pdf" / f"{out}.pdf", prefer_css_page_size=True, print_background=True)
    browser.close()
