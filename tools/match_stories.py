"""One light for the before/after photographs (Paolo, 2026-12-26: a ring for
each person). They were taken on different days, against the same grey wall:
this measures the wall in each one and brings it to the same tone, with one
gain per channel over the whole picture, then takes the colour down a little,
the same for all eight. Nothing else is touched: no shapes, no skin, no marks.

    git show 7ac546f:assets/img/story-1-before.webp > <in>/story-1-before.webp  (and so on)
    python3 tools/match_stories.py <in> assets/img
"""
import pathlib, sys
import numpy as np
from PIL import Image

# A piece of bare wall in each photograph (left, top, right, bottom, in shares).
WALL = {
    "1-before": (.80, .03, .97, .12), "1-after": (.88, .05, .99, .30),
    "2-before": (.82, .05, .98, .40), "2-after": (.78, .05, .97, .50),
    "3-before": (.88, .03, .98, .12), "3-after": (.80, .02, .97, .06),
    "4-before": (.86, .55, .98, .90), "4-after": (.86, .50, .98, .90),
}
TONE = np.array([207, 202, 197.])  # the wall's tone, a little warm like the page
MUCH, COLOUR = .85, .84            # how far to go; how much colour is left
# (These phones had pushed the colour further.)
RICHER = {"2-after": .78, "3-after": .66, "4-after": .72}

src, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
for name, (l, t, r, b) in WALL.items():
    im = np.asarray(Image.open(src / f"story-{name}.webp").convert("RGB")).astype(float)
    h, w = im.shape[:2]
    wall = np.median(im[int(t * h):int(b * h), int(l * w):int(r * w)].reshape(-1, 3), 0)
    lit = im * (1 + (TONE / wall - 1) * MUCH)
    # (Highlights roll off instead of clipping.)
    lit = np.where(lit > 225, 225 + 30 * np.tanh((lit - 225) / 30), lit)
    grey = lit @ np.array([.299, .587, .114])
    lit = grey[..., None] + (lit - grey[..., None]) * RICHER.get(name, COLOUR)
    Image.fromarray(np.clip(lit, 0, 255).round().astype("uint8")).save(out / f"story-{name}.webp", "WEBP", quality=88, method=6)
    print(name, wall.round(), "->", TONE)
