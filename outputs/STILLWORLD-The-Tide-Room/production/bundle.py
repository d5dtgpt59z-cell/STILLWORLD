"""Build a single offline edition beside the project folder.

Run python3 production/bundle.py from the room folder, or use --out FILE.
Only the Python standard library is required. Web Audio lives in audio.js.
"""

import argparse
import base64
import json
import mimetypes
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent.parent
SCRIPT = re.compile(r"""<script\s+src=["']([^"']+)["']\s*>\s*</script>""", re.I)
STYLE = re.compile(r"""<link\s+rel=["']stylesheet["']\s+href=["']([^"']+)["']\s*/?>""", re.I)


def bundle(root):
    page = (root / "index.html").read_text(encoding="utf-8")
    images = {}
    for path in sorted((root / "assets").rglob("*")):
        mime = "image/webp" if path.suffix.lower() == ".webp" else mimetypes.guess_type(path.name)[0] or ""
        if not path.is_file() or not mime.startswith("image/"):
            continue
        payload = base64.b64encode(path.read_bytes()).decode("ascii")
        images[path.relative_to(root).as_posix()] = "data:" + mime + ";base64," + payload
    if not images:
        raise ValueError("No runtime images found in assets/")
    packed = json.dumps(images, separators=(",", ":")).replace("<", r"\u003c")
    page = page.replace("</head>", f"<script>window.TidePacked={packed};</script>\n</head>", 1)

    def inline(match):
        path = (root / match[1]).resolve()
        if not path.is_relative_to(root):
            raise ValueError(f"Resource outside room folder: {match[1]}")
        source = path.read_text(encoding="utf-8")
        tag = "script" if match.re is SCRIPT else "style"
        source = re.sub(rf"</{tag}", lambda m: r"<\/" + m[0][2:], source, flags=re.I)
        return f"<{tag}>\n{source}\n</{tag}>"

    page = SCRIPT.sub(inline, STYLE.sub(inline, page))
    if re.search(r"<(?:script|link)\b[^>]*\b(?:src|href)\s*=", page, re.I):
        raise ValueError("An external script or stylesheet remains in index.html")
    return page


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, default=ROOT.parent / "STILLWORLD-The-Tide-Room.html")
    target = parser.parse_args().out
    if target.resolve() == ROOT / "index.html":
        parser.error("Choose a separate file for the offline edition")
    html = bundle(ROOT)
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(html, encoding="utf-8")
    print(f"{target} · {target.stat().st_size:,} bytes")
