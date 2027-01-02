"""Make the small copies that players download. The PNG originals stay as they are.

Run from the repository root after changing a painting the game uses:  python assets/web_copies.py
Needs Pillow. Paintings are saved at high quality, about a seventh of the size. Sprites are saved without any loss.
"""
import re
from pathlib import Path
from PIL import Image

rooms = re.findall(r"file:'(R\d+[^']*)\.webp'", Path("playtest/movement.js").read_text(encoding="utf8"))
paintings = [Path("assets/backgrounds/art", name + ".png") for name in rooms] + sorted(Path("playtest/title").glob("*.png"))
sprites = [Path("prototype/output/Edwin-Winter-Coat-Atlas.png")]

for source in paintings + sprites:
    if not source.exists():
        continue  # the old square and the cellar were delivered as WebP
    copy = source.with_suffix(".webp")
    if copy.exists() and copy.stat().st_mtime >= source.stat().st_mtime:
        continue
    options = {"lossless": True, "method": 4} if source in sprites else {"quality": 90, "method": 5}
    Image.open(source).save(copy, "WEBP", **options)
    print(f"{copy}: {source.stat().st_size // 1000}k to {copy.stat().st_size // 1000}k")
