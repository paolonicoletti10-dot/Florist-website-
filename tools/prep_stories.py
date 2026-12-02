"""The client stories' photos (Paolo, 2026-10-16: Riccardo's before/after
sets, usable on the site). Each set is a WhatsApp collage of two or three
panels side by side; this cuts the panels apart along their seams (found by
edge strength), crops off the collage's white gutters and rounded corners and
the tops where a face shows (blurred or not), and writes each panel as WebP:
assets/stories/<set>-<panel>.webp.

    python3 tools/prep_stories.py <folder with the WhatsApp images> assets/stories
"""
import sys, pathlib
from PIL import Image

# Source file (by its WhatsApp name), output set name, panel boxes
# (left, top, right, bottom) in the source's pixels.
SETS = [
    ("WhatsApp Image 2026-10-13 at 3.12.54 PM (2).jpeg", "fronte",
     [(4, 52, 510, 1100), (516, 52, 1020, 1100)]),
    ("WhatsApp Image 2026-10-13 at 3.12.54 PM.jpeg", "profilo",
     [(0, 0, 402, 858), (406, 0, 751, 858), (755, 0, 1100, 858)]),
    ("WhatsApp Image 2026-10-13 at 3.12.54 PM (1).jpeg", "schiena",
     [(6, 0, 365, 912), (369, 0, 728, 912), (732, 0, 1093, 912)]),
    # Faces blurred in the source: cut off above the shoulders.
    ("WhatsApp Image 2026-10-13 at 3.12.54 PM (6).jpeg", "fianco",
     [(40, 150, 470, 818), (606, 150, 1036, 818)]),
]

src, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
for name, label, boxes in SETS:
    im = Image.open(src / name).convert("RGB")
    for i, box in enumerate(boxes, 1):
        p = im.crop(box)
        dest = out / f"{label}-{i}.webp"
        p.save(dest, "WEBP", quality=84, method=6)
        print(dest, p.size, "aspect %.3f" % (p.width / p.height))
