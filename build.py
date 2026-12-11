"""Build the single-file, offline edition with Python's standard library."""
import base64
from pathlib import Path

root = Path(__file__).resolve().parent
html = (root / "index.html").read_text()
css = (root / "style.css").read_text()


def data_url(filename, mime):
    encoded = base64.b64encode((root / filename).read_bytes()).decode("ascii")
    return f"data:{mime};base64,{encoded}"

for font in ("assets/cormorant.ttf", "assets/cormorant-italic.ttf"):
    css = css.replace(font, data_url(font, "font/ttf"))
license_text = (root / "assets/FONT-LICENSE.txt").read_text()
html = html.replace('<link rel="stylesheet" href="style.css">', f"<style>\n/* {license_text} */\n{css}\n</style>")
for script in ("party-guests.js", "app.js"):
    js = (root / script).read_text()
    html = html.replace(f'<script src="{script}"></script>', f"<script>\n{js}\n</script>")
html = html.replace("assets/father-christmas.webp", data_url("assets/father-christmas.webp", "image/webp"))
(root / "Santa-list.html").write_text(html)
