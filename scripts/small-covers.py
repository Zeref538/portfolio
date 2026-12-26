"""Make the small card copies of the project screenshots.

    python scripts/small-covers.py

Reads public/projects/**.jpg|png, writes 800px-wide WebP to public/projects/sm/.
Run it after adding a screenshot. Until then the card uses the full file.
Skips files whose small copy is already newer. Needs: pip install pillow
"""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent / "public" / "projects"
OUT = ROOT / "sm"


def small(src):
    dst = OUT / src.relative_to(ROOT).with_suffix(".webp")
    if dst.exists() and dst.stat().st_mtime >= src.stat().st_mtime:
        return 0
    dst.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(src) as im:
        im.thumbnail((800, 4000), Image.LANCZOS)
        im.convert("RGBA" if "A" in im.getbands() else "RGB").save(dst, quality=82, method=6)
    return 1


todo = [p for p in ROOT.rglob("*") if OUT not in p.parents and p.suffix.lower() in {".jpg", ".jpeg", ".png"}]
with ThreadPoolExecutor(4) as pool:
    made = sum(pool.map(small, todo))

files = list(OUT.rglob("*.webp"))
print(f"{made} made, {len(files)} total, {sum(f.stat().st_size for f in files) / 1e6:.1f} MB")
